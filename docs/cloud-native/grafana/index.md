---
title: Grafana 学习地图
description: 从可观测化入门到生产化运维，系统梳理 Grafana 的 Dashboard、变量、告警、权限与排障实践。
sidebar_label: Grafana
sidebar_position: 1
slug: /cloud-native/grafana/
---

# Grafana 学习地图

Grafana 往往是很多团队真正“看见系统状态”的第一层界面。Prometheus、Loki、Elasticsearch、MySQL、CloudWatch 这些数据源本身各有职责，但真正把指标、日志、告警和排障路径组织成可读信息的，通常是 Grafana。

如果你正在经历下面这些情况，这组文档就是为你准备的：

- 指标已经采上来了，但 Dashboard 还是东拼西凑、难以复用
- 团队会加 Panel，却讲不清查询、变量、联动和权限边界
- 已经开始用 Grafana Alerting，但规则、通知和值班链路不稳定
- 需要把 Dashboard 从“个人收藏”升级成“团队资产”

## 这组系列会覆盖什么

- Grafana 在可观测化体系里的角色，以及它和 Prometheus 等数据源的关系
- Dashboard、Panel、查询、变量和交互的核心设计方法
- 告警规则、通知策略和告警上下文呈现方式
- 目录、权限、分享、Provisioning 和团队治理方式
- 常见的性能问题、数据缺失、权限异常和排障路径

## 推荐阅读顺序

1. [Grafana 与可观测化入门](/cloud-native/grafana/getting-started/)
2. [Dashboard 设计基础](/cloud-native/grafana/dashboard-foundations/)
3. [Panel 与查询实践](/cloud-native/grafana/panels-and-queries/)
4. [变量与交互](/cloud-native/grafana/variables-and-interactions/)
5. [告警与通知](/cloud-native/grafana/alerting-and-notifications/)
6. [目录、权限与分享](/cloud-native/grafana/folders-permissions-and-sharing/)
7. [运维与故障排查](/cloud-native/grafana/operations-and-troubleshooting/)
8. [端到端可观测化案例](/cloud-native/grafana/end-to-end-observability-case/)

## 怎么读更有效

如果你是第一次系统整理 Grafana，建议先读前四篇，先把 Dashboard、Panel、查询和变量这几个基本盘搭起来，再进入告警和治理。

如果你已经会配图表，但团队协作越来越混乱，优先看：

- [告警与通知](/cloud-native/grafana/alerting-and-notifications/)
- [目录、权限与分享](/cloud-native/grafana/folders-permissions-and-sharing/)
- [运维与故障排查](/cloud-native/grafana/operations-and-troubleshooting/)

如果你的目标是做一套能支撑排障和值班的完整看板体系，建议最后再看 [端到端可观测化案例](/cloud-native/grafana/end-to-end-observability-case/)，把前面的概念串成一条实际落地链路。

## 学完之后应该能做到什么

完成这组文档后，你应该能独立回答下面这些问题：

- 一个 Dashboard 应该怎样按业务目标而不是按组件堆图
- 为什么某个 Panel 查不出数据，是查询问题还是数据源问题
- 什么时候该用变量，怎样避免变量把看板做成复杂入口机
- Grafana Alerting 和数据源规则之间应该怎样分工
- 怎样把 Dashboard、Folder 和权限体系从个人习惯沉淀为团队规范

## 开始阅读

从 [Grafana 与可观测化入门](/cloud-native/grafana/getting-started/) 开始，先把它在整个可观测化链路里的角色理清楚，再逐步进入 Dashboard 设计和团队化治理。
