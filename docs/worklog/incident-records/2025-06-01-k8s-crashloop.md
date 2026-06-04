---
title: "故障记录：Kubernetes Pod CrashLoopBackOff 排查"
description: 生产环境微服务 Pod 频繁重启，导致服务间歇性不可用的完整排查过程
---

## 故障概述

| 项目 | 内容 |
|------|------|
| **故障时间** | 2025-06-01 14:32 — 15:10（持续约 38 分钟） |
| **影响范围** | 订单服务 3 个副本，约 30% 请求失败 |
| **严重等级** | P1 — 核心业务受损 |
| **发现方式** | Prometheus 告警：PodRestartRateHigh |

---

## 故障现象

- 🔴 订单服务 Pod 反复重启，状态在 Running → CrashLoopBackOff 之间循环
- 🔴 Grafana 面板显示 5xx 错误率飙升至 30%
- 🟡 Prometheus `kube_pod_container_status_restarts_total` 指标持续增长
- 🟡 部分用户反馈下单失败、页面报错

---

## 时间线

| 时间 | 事件 |
|------|------|
| 14:28 | CI/CD 流水线发布订单服务 v2.4.1，替换旧版本 Deployment |
| 14:30 | 新 Pod 启动，健康检查通过 |
| 14:32 | Pod 开始报 CrashLoopBackOff，Prometheus 触发告警 |
| 14:35 | 值班工程师接入排查 |
| 14:42 | 查看 Pod 日志发现 OOMKilled |
| 14:48 | 确认新版本中引入了大对象缓存逻辑，内存占用飙升 |
| 14:52 | **紧急回滚**到上一版本 v2.4.0 |
| 15:00 | 旧版本 Pod 全部 Running，服务恢复正常 |
| 15:10 | 告警解除，团队复盘 |

---

## 根因分析

### 直接原因

新版本 `v2.4.1` 在订单查询接口中引入了**全量 SKU 信息预加载缓存**逻辑：

```go
// v2.4.1 引入的代码（问题代码）
func (s *OrderService) PreloadSKUCache(ctx context.Context) error {
    // ❌ 一次性加载全部 50 万 SKU 到内存
    skus, err := s.skuRepo.FindAll(ctx)
    if err != nil {
        return err
    }
    for _, sku := range skus {
        s.skuCache.Set(sku.ID, sku)  // 每个 SKU 对象约 8KB
    }
    return nil
}
```

**内存计算：** 50 万 SKU × 8KB ≈ **4GB**，而 Pod 内存限制为 2GB。

### 触发链路

```
新版本发布 → PreloadSKUCache 启动时执行
  → 内存占用瞬间达到 2GB limit
    → OOMKiller 杀死进程
      → kubelet 重启容器
        → 重启后再次执行 PreloadSKUCache
          → 再次 OOM → CrashLoopBackOff 循环
```

### 为什么测试环境没发现

- 测试环境 SKU 数据仅 200 条，内存占用不到 2MB
- 预生产环境未配置与生产一致的数据量
- 缺少内存压力测试

---

## 解决方案

### 紧急处理（已执行）

```bash
# 1. 立即回滚到上一版本
kubectl rollout undo deployment/order-service -n production

# 2. 验证回滚成功
kubectl rollout status deployment/order-service -n production

# 3. 手动缩容旧版残留 Pod
kubectl scale deployment/order-service --replicas=0 -n production
kubectl scale deployment/order-service --replicas=3 -n production
```

### 长期修复

1. **改为分页加载 + LRU 淘汰**，避免一次性加载全部数据：

```go
// 修复后
func (s *OrderService) PreloadSKUCache(ctx context.Context) error {
    // ✅ 使用 LRU 缓存，最大 1 万条，按需加载
    cache, err := lru.New[string, *SKU](10000)
    if err != nil {
        return err
    }
    s.skuCache = cache
    return nil
}

func (s *OrderService) GetSKU(ctx context.Context, id string) (*SKU, error) {
    if sku, ok := s.skuCache.Get(id); ok {
        return sku, nil
    }
    sku, err := s.skuRepo.FindByID(ctx, id)
    if err != nil {
        return nil, err
    }
    s.skuCache.Add(id, sku)
    return sku, nil
}
```

2. **增加 Pod 内存 Limit 到 4GB** 作为缓冲
3. **添加内存监控告警** — 当内存使用率超过 80% 提前预警

---

## 预防措施

| 措施 | 说明 | 负责人 |
|------|------|--------|
| 🔬 预生产数据对齐 | 定期从生产脱敏同步数据到预生产环境 | DevOps |
| 📊 内存压测 | CI 流程中加入内存占用压测（至少 10 万条数据） | 后端 |
| 🚨 渐进式发布 | 使用 Argo Rollouts 金丝雀发布，先 10% 流量观察 | DevOps |
| 📈 内存告警 | Pod 内存 > 80% 触发 Warning，> 90% 触发 Critical | SRE |
| 🧪 资源限制验证 | 预生产环境添加与生产一致的 ResourceQuota | DevOps |
| 📋 发布检查清单 | 发布前确认：内存压测通过、大数据量场景覆盖 | 后端 |

---

## 经验总结

:::tip[关键教训]
**测试环境数据量必须接近生产环境**，否则无法发现内存问题。本故障中测试环境 200 条数据和生产的 50 万条天差地别，导致问题在发布后才暴露。
:::

1. **OOMKilled 不一定是内存泄漏** — 也可能是设计缺陷导致的一次性内存暴涨
2. **回滚是应急第一选择** — 不要在现场改代码，先恢复服务再找原因
3. **渐进式发布能降低影响范围** — 如果灰度 10%，影响将减少 90%
4. **资源 Limit 不是摆设** — 合理设置并监控它，Limit 之上要有告警
