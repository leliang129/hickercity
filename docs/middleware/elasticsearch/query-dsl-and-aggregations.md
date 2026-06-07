---
title: Query DSL 与聚合分析
description: 用 Query DSL 组织搜索、过滤与聚合分析，理解查询行为和执行成本之间的关系。
sidebar_position: 6
slug: /middleware/elasticsearch/query-dsl-and-aggregations/
---

# Query DSL 与聚合分析

## 为什么 Elasticsearch 查询不能只看“有没有结果”

很多团队最初写 Elasticsearch 查询，只关心能不能查到数据。但到了真实场景里，更重要的问题通常是：

- 结果为什么是这些
- 查询为什么慢
- 聚合为什么代价高
- 同样的数据，为什么过滤和全文检索行为不一样

Query DSL 的价值，不只是给你更多写法，而是让你明确表达搜索、过滤和分析意图。

## Query 和 Filter 解决的是不同问题

在 Elasticsearch 里，这两类条件的重点不同：

- `query` 更关注相关性和评分
- `filter` 更关注精确匹配和筛选

如果把所有条件都混在同一层，你会很难判断：

- 哪部分在参与打分
- 哪部分只是缩小候选范围

这不仅影响结果解释，也影响性能。

## 一个最小的搜索示例

```json
GET products/_search
{
  "query": {
    "bool": {
      "must": [
        { "match": { "title": "wireless mouse" } }
      ],
      "filter": [
        { "term": { "brand.keyword": "Logi" } }
      ]
    }
  }
}
```

这个查询表达的是：

- 标题参与全文匹配
- 品牌只作为精确过滤条件

真正重要的不是 JSON 格式，而是你有没有把“相关性条件”和“过滤条件”拆清楚。

## 聚合不是附带功能，而是分析主力

Elastic 官方文档也明确强调，聚合是 Elasticsearch 做分析时的主力工具。很多业务上常见的：

- 计数分布
- top N 维度
- 时间趋势
- 数值统计

本质上都依赖聚合来完成。

## 查询成本为什么和分片模型强相关

Elasticsearch 查询不是在一个单体索引上完成的，而是经常需要跨多个分片执行再汇总。这意味着：

- 分片数越多，不一定越快
- 聚合越重，跨分片汇总成本越明显
- 路由和并发参数会影响最终表现

所以查询优化往往不能只从 DSL 语法本身看，还要回到分片和数据布局。

## 小结

Elasticsearch 查询的关键，不只是“会写 DSL”，而是会区分搜索、过滤和聚合的不同意图，并理解它们在分布式执行下的成本。下一篇会进入运维与故障排查，把红黄集群、慢查询和恢复异常这些问题分层讲清楚。
