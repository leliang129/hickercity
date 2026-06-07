---
title: Kafka 学习地图
description: 从安装、消息模型到可靠性、运维和性能调优，系统梳理 Kafka 的核心实践。
sidebar_label: Kafka
sidebar_position: 1
slug: /middleware/kafka/
---

# Kafka 学习地图

Kafka 最容易被误解成“一个高性能消息队列”。这当然没错，但如果只停留在这个层面，你很快就会把它用成一个只能堆消息、出了问题又很难解释的黑盒。Kafka 真正重要的地方，在于它把事件流、持久化日志、生产消费关系和位点管理组织成了一套可扩展、可回放、可观测的消息平台。

如果你正在遇到下面这些情况，这组文档就是为你准备的：

- 需要引入消息中间件，但还没建立 Kafka 的基本心智模型
- Topic、Partition、副本、消费者组这些概念总是混在一起
- 已经跑起来了，但消息积压、重复消费、位点异常时不知道先看哪里
- 想把 Kafka 从“能收能发”提升到“能稳定运行、能扩容、能排障”

## 这组系列会覆盖什么

- Kafka 在系统链路中的角色，以及它和数据库、缓存、任务队列的分工
- Kafka 的安装与初始化方式，重点覆盖现代 `KRaft` 路线
- 常见 CLI 工具和日常管理命令
- Topic、Partition、副本、Leader 与 ISR 的核心模型
- Producer、Consumer、Consumer Group 和 Offset 管理
- 幂等生产、ACK、重试、事务和交付语义
- 常见的积压、重平衡、位点、磁盘和副本异常排查
- 吞吐、分区数、批量发送、压缩和容量规划思路

## 推荐阅读顺序

1. [Kafka 与事件流入门](/middleware/kafka/getting-started/)
2. [安装与初始化](/middleware/kafka/installation-and-bootstrap/)
3. [常用命令与 CLI 工具](/middleware/kafka/common-commands-and-cli-tools/)
4. [Topic、Partition 与副本机制](/middleware/kafka/topic-partition-and-replication/)
5. [生产者、消费者与位点管理](/middleware/kafka/producers-consumers-and-offsets/)
6. [可靠性与交付语义](/middleware/kafka/reliability-and-delivery-semantics/)
7. [运维与故障排查](/middleware/kafka/operations-and-troubleshooting/)
8. [性能调优与容量规划](/middleware/kafka/performance-and-capacity-planning/)
9. [端到端消息链路案例](/middleware/kafka/end-to-end-message-flow-case/)

## 怎么读更有效

如果你是第一次系统学习 Kafka，建议按顺序先读前六篇，把安装、CLI 基础、消息模型、生产消费和可靠性基本盘建立起来，再进入运维和性能。

如果你已经在使用 Kafka，但集群问题越来越多，优先看：

- [Topic、Partition 与副本机制](/middleware/kafka/topic-partition-and-replication/)
- [生产者、消费者与位点管理](/middleware/kafka/producers-consumers-and-offsets/)
- [运维与故障排查](/middleware/kafka/operations-and-troubleshooting/)

如果你更关心吞吐和扩容，重点看：

- [可靠性与交付语义](/middleware/kafka/reliability-and-delivery-semantics/)
- [性能调优与容量规划](/middleware/kafka/performance-and-capacity-planning/)
- [端到端消息链路案例](/middleware/kafka/end-to-end-message-flow-case/)

## 学完之后应该能做到什么

完成这组文档后，你应该可以独立回答下面这些问题：

- 为什么 Kafka 不只是“另一个 MQ”
- 为什么分区数、副本数和消费者组会直接影响吞吐与可用性
- 消息重复、积压、乱序和位点异常通常应该怎么拆开看
- 什么时候应该优先调生产者、消费者，什么时候应该看 Broker 本身
- 一个中小团队应该怎样用更稳的方式把 Kafka 落到业务链路里

## 开始阅读

从 [Kafka 与事件流入门](/middleware/kafka/getting-started/) 开始，先把它在系统链路里的角色理清楚，再进入安装、常用命令、消息模型和生产消费。
