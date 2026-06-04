---
title: "故障记录：Redis 内存耗尽导致缓存雪崩"
description: Redis 实例内存满触发 key 淘汰，大量请求穿透至数据库，导致数据库负载飙升的完整排查过程
---

## 故障概述

| 项目 | 内容 |
|------|------|
| **故障时间** | 2025-03-15 09:15 — 10:05（持续约 50 分钟） |
| **影响范围** | 商品详情页、用户会话、推荐接口全链路受影响 |
| **严重等级** | P0 — 全站核心功能不可用 |
| **发现方式** | 用户投诉 + 数据库 CPU 100% 告警 |

---

## 故障现象

- 🔴 商品详情页加载超时，用户无法浏览商品
- 🔴 用户登录状态丢失，频繁跳转登录页
- 🔴 MySQL CPU 飙升至 100%，大量慢查询堆积
- 🔴 Redis 连接数暴涨至 5000+（正常 200）
- 🟡 部分接口返回 503 Service Unavailable

---

## 背景

系统架构为典型的**缓存旁路（Cache-Aside）**模式：

```
客户端 → Nginx → 应用服务 → Redis（缓存层）
                              ↓ 缓存未命中
                           MySQL（持久层）
```

- Redis 实例规格：8GB 内存，`maxmemory-policy` 为 `allkeys-lru`
- 缓存命中率日常为 95%+
- 热点数据：商品详情（约 3GB）、用户 Session（约 1GB）、推荐结果（约 2GB）

---

## 时间线

| 时间 | 事件 |
|------|------|
| 09:10 | 运营团队上传批量商品导入任务（一次性导入 20 万商品） |
| 09:12 | 商品缓存 key 数量激增，Redis 内存使用率从 70% → 92% |
| 09:15 | Redis 内存达到 `maxmemory` 上限，触发 LRU 淘汰 |
| 09:16 | 大量热点商品缓存被淘汰，请求穿透至 MySQL |
| 09:18 | MySQL CPU 飙升至 95%，慢查询堆积 |
| 09:20 | 用户反馈页面打不开，运维接到电话 |
| 09:22 | 排查确认 Redis 内存满 + MySQL 过载 |
| 09:25 | **应急措施 1**：扩容 Redis 实例至 16GB |
| 09:28 | Redis 扩容完成，内存压力缓解，但热点数据仍缺失 |
| 09:30 | MySQL 仍在处理积压请求，CPU 维持 90%+ |
| 09:35 | **应急措施 2**：暂停批量导入任务 |
| 09:40 | **应急措施 3**：手动预热热点缓存（商品 Top 1000） |
| 09:45 | 缓存命中率逐步回升至 60% |
| 09:50 | MySQL CPU 降至 60%，慢查询开始消化 |
| 10:00 | 缓存命中率恢复至 90%+ |
| 10:05 | 所有服务恢复正常，告警解除 |

---

## 根因分析

### 直接原因

批量导入 20 万商品时，导入脚本为每个商品写入了缓存：

```python
# 批量导入脚本（问题代码）
def batch_import_products(products):
    for product in products:
        # 1. 写入数据库
        db.insert(product)
        # 2. 写入缓存 — 20万条直接撑爆 Redis
        redis.set(f"product:{product.id}", json.dumps(product))  # ❌
```

导入的 20 万商品全量写入 Redis，每个商品缓存约 50KB：

**20 万 × 50KB ≈ 10GB**，而 Redis 仅 8GB 内存。

### 雪崩链路

```
批量导入 20 万商品缓存
  → Redis 内存达到 8GB 上限
    → allkeys-lru 开始淘汰 key
      → 热门商品缓存被冷数据"挤出"
        → 大量请求缓存 miss，穿透至 MySQL
          → MySQL 连接数暴涨、CPU 100%
            → 慢查询堆积，数据库响应超时
              → 应用层超时重试，加剧压力
                → 💥 缓存雪崩，全站不可用
```

### 为什么 allkeys-lru 没防住

- LRU 按**最近访问时间**淘汰，新导入的 20 万商品虽然没人访问，但因为刚写入所以"最近被访问"，不会被淘汰
- 真正需要保留的热点缓存（商品 Top 1000）因较久未被写入而被优先淘汰
- 冷数据挤出热数据，形成**缓存污染**

---

## 解决方案

### 应急处理（已执行）

```bash
# 1. 扩容 Redis（控制台操作，5 分钟完成）
# 阿里云 Redis 8GB → 16GB

# 2. 暂停导入任务
# 通知运营团队停止批量导入

# 3. 手动预热热点缓存
redis-cli --scan --pattern 'product:top*' | head -1000 | while read key; do
  redis-cli OBJECT IDLETIME "$key"  # 查看空闲时间
done

# 4. 使用脚本批量预热
cat << 'EOF' > warmup.sh
#!/bin/bash
# 从 MySQL 查询访问量 Top 1000 的商品并写入缓存
mysql -uapp -p'xxx' -hdb-internal products -N \
  -e "SELECT id FROM products ORDER BY pv DESC LIMIT 1000" \
  | while read id; do
      redis-cli SET "product:${id}" "$(mysql -uapp -p'xxx' -hdb-internal products -N -e "SELECT JSON_OBJECT('id', id, 'name', name, 'price', price) FROM products WHERE id=${id}")" EX 3600
    done
EOF

chmod +x warmup.sh && ./warmup.sh
```

### 长期修复

1. **批量导入不写入缓存** — 让缓存自然通过读请求预热：

```python
# 修复后的导入脚本
def batch_import_products(products):
    for product in products:
        db.insert(product)
        # ✅ 不写缓存！等待用户访问时自然缓存
```

2. **缓存 TTL 分级策略**：

| 数据类型 | TTL | 说明 |
|----------|-----|------|
| 热点商品 | 1 小时 | 访问量大，定期刷新 |
| 普通商品 | 30 分钟 | 正常过期淘汰 |
| 用户 Session | 2 小时 | 登录态保持 |
| 冷数据 | **不缓存** | 直接查库 |

3. **布隆过滤器防穿透**：

```go
// 防止不存在的 key 穿透查库
func GetProduct(ctx context.Context, id string) (*Product, error) {
    if !bloomFilter.MightContain(id) {
        return nil, ErrProductNotFound  // 直接拒绝，不查库
    }
    // 查缓存 → 查库
}
```

---

## 预防措施

| 措施 | 说明 |
|------|------|
| 📊 **缓存内存监控** | Redis 内存 > 70% Warning，> 85% Critical |
| 🔑 **大 Key 检测** | 定期扫描 > 10MB 的 key 并告警 |
| ⏱️ **写入限流** | 限制批量操作写入缓存的速率 |
| 🛡️ **熔断降级** | 数据库压力过大时自动熔断缓存写入，降级返回静态数据 |
| 📋 **运维操作审批** | 批量导入等大数据操作需 DBA 审批 |
| 🔄 **读写分离** | 大批量导入走只读副本，不冲击主库 |
| 🧪 **故障演练** | 每季度模拟缓存雪崩，验证恢复流程 |

---

## 经验总结

:::tip[关键教训]
**缓存不是数据库的垃圾桶。** 不要因为是缓存就无脑往里塞数据。缓存的核心价值在于**用有限的内存保护数据库**——有限的资源应该留给热点数据。
:::

1. **导入 ≠ 缓存** — 批量导入不要写缓存，让自然流量预热
2. **LRU 不防冷数据污染** — 新写入的数据会挤出真正的热点
3. **扩容是最快的止血手段** — 内存不够先扩容，再找根因
4. **熔断比超时好** — 与其让 MySQL 被打死，不如主动返回降级数据
5. **运维操作要有护栏** — 批量任务的资源影响难以预估，需要审批 + 灰度
