---
title: Panel 与查询实践
description: 结合 Prometheus 等常见数据源，编写可读、可验证的查询，并选择合适的 Grafana Panel 展示方式。
sidebar_position: 4
slug: /cloud-native/grafana/panels-and-queries/
---

# Panel 与查询实践

## 图表做得好不好，核心在查询

Grafana 本身不会替你理解业务含义。一个 Panel 的质量，首先取决于查询是否真的在描述问题，其次才是图表样式是否好看。

## 先让查询表达业务含义

以 Prometheus 为例，很多人一上来就把原始指标直接画出来，但值班时真正关心的通常不是“总量”，而是“变化率”“异常率”或“分位延迟”。

例如请求速率：

```promql
sum(rate(http_requests_total{job="orders"}[5m]))
```

例如 5xx 错误率：

```promql
sum(rate(http_requests_total{job="orders", status=~"5.."}[5m]))
/
sum(rate(http_requests_total{job="orders"}[5m]))
```

例如 P95 延迟：

```promql
histogram_quantile(
  0.95,
  sum(rate(http_request_duration_seconds_bucket{job="orders"}[5m])) by (le)
)
```

这些查询才更接近运维和业务真正要判断的内容。

## 图表类型怎么选

可以粗略按问题类型来选：

- `Time series`：趋势变化、波动和峰值
- `Stat`：单一核心数值，例如当前错误率
- `Table`：实例、接口、租户等维度明细
- `Bar gauge`：资源利用率对比
- `Heatmap`：延迟分布、热点聚集

不要因为某种图“酷炫”就滥用。图表类型应该服务于判断效率。

## 处理高基数和慢查询

Grafana 页面慢，很多时候并不是 Grafana 本身慢，而是查询本身代价太高。常见问题包括：

- 一次性查询过多标签组合
- 时间范围太大
- 在 Dashboard 刷新频率较高时做昂贵聚合

如果你发现某个 Panel 总是卡顿，先回头看查询表达式是否过于宽泛，再看 Prometheus 端是否已经吃紧。

## SQL 数据源示例

如果数据源是 MySQL 或 PostgreSQL，也要注意时间序列语义，例如：

```sql
SELECT
  $__timeGroupAlias(created_at, '5m'),
  count(*) AS orders
FROM orders
WHERE $__timeFilter(created_at)
GROUP BY 1
ORDER BY 1
```

这里 `__timeFilter` 和 `__timeGroupAlias` 是 Grafana 常见的时间宏，能让查询跟随面板时间范围联动。

## 如何验证 Panel 结果

一个 Panel 做完后，至少问自己三件事：

- 数据单位和量纲是否正确
- 如果时间范围切换到 5 分钟、1 小时、24 小时，趋势是否合理
- 查询结果是否能被其他工具交叉验证

比如 PromQL 查询，可以用 Prometheus 自带表达式浏览器做一次交叉确认。

## 常见坑

### 直接画原始 Counter

Counter 往往只会持续增长，直接画出来意义有限。通常应先做 `rate()` 或 `increase()`。

### 把太多维度塞进一个图例

图例一旦过多，面板就会失去可读性。应先按目标做聚合，再提供 drill-down 页面，而不是一张图展示全部维度。

### 没有说明阈值

一个错误率图即使查对了，如果没有阈值或常识上下文，团队仍然不知道什么算异常。

## 小结

Panel 不是画图动作，而是把一个查询问题表达成可以快速读懂的界面。下一篇继续进入变量与交互，把 Dashboard 从静态页面升级成可切换、可联动的工作界面。
