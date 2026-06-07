---
title: 常用命令与 CLI 工具
description: 用 Kafka 自带命令行工具完成 Topic 管理、生产消费验证、消费组检查和基础配置查看。
sidebar_position: 4
slug: /middleware/kafka/common-commands-and-cli-tools/
---

# 常用命令与 CLI 工具

## 为什么 Kafka 命令不能只记一两个

很多团队第一次接触 Kafka，会先学两条命令：

- 建 Topic
- 收发消息

这当然是开始，但远远不够。真正到了日常使用和排障阶段，你至少还要能回答这些问题：

- 这个 Topic 长什么样
- 这个消费者组现在读到哪里
- 这个 Topic 有没有被单独改过配置
- 集群元数据是否正常初始化

Kafka 自带的 CLI 工具就是拿来回答这些问题的。

## 先记住最常用的几类工具

学习阶段最常碰到的通常是：

- `kafka-topics.sh`：Topic 创建、查看、删除、描述
- `kafka-console-producer.sh`：命令行生产消息
- `kafka-console-consumer.sh`：命令行消费消息
- `kafka-consumer-groups.sh`：查看消费组和 Lag
- `kafka-configs.sh`：查看或修改 Topic 等对象的配置
- `kafka-storage.sh`：初始化 KRaft 存储和集群 ID

这些工具都在发行包的 `bin/` 目录下，而且官方文档也明确提到：直接不带参数运行，可以看到各自完整帮助信息。

## Topic 基础操作

### 创建 Topic

```bash
bin/kafka-topics.sh \
  --bootstrap-server localhost:9092 \
  --create \
  --topic orders-created \
  --partitions 3 \
  --replication-factor 1
```

### 查看 Topic 列表

```bash
bin/kafka-topics.sh --bootstrap-server localhost:9092 --list
```

### 查看 Topic 详情

```bash
bin/kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic orders-created
```

这里真正重要的不是“会不会创建”，而是会不会看 `partitions`、`replication-factor`、Leader 和 ISR 这些信息。

## 命令行生产与消费

### 发送测试消息

```bash
bin/kafka-console-producer.sh \
  --bootstrap-server localhost:9092 \
  --topic orders-created
```

### 从头消费

```bash
bin/kafka-console-consumer.sh \
  --bootstrap-server localhost:9092 \
  --topic orders-created \
  --from-beginning
```

这两条命令很适合做最小链路验证，也适合在排障时快速判断：

- 消息能不能写进去
- Topic 能不能被读出来

## 消费组和 Lag 检查

查看消费者组状态时，最常用的是：

```bash
bin/kafka-consumer-groups.sh \
  --bootstrap-server localhost:9092 \
  --describe \
  --group orders-service
```

这类信息通常能帮助你判断：

- 每个分区当前分给了谁
- 当前位点落后多少
- 是否有明显积压

如果你只会看 Topic，不会看消费组，很多“消息堆积”问题就很难真正定位。

## 查看和修改 Topic 配置

查看 Topic 上的覆盖配置：

```bash
bin/kafka-configs.sh \
  --bootstrap-server localhost:9092 \
  --entity-type topics \
  --entity-name orders-created \
  --describe
```

修改某个 Topic 的单项配置：

```bash
bin/kafka-configs.sh \
  --bootstrap-server localhost:9092 \
  --entity-type topics \
  --entity-name orders-created \
  --alter \
  --add-config retention.ms=86400000
```

这类命令最适合回答“这个 Topic 有没有被单独改过规则”。

## KRaft 初始化相关命令

在现代 `KRaft` 路线里，最常见的两个命令是：

```bash
bin/kafka-storage.sh random-uuid
bin/kafka-storage.sh format --standalone -t <cluster-id> -c config/kraft/local-kraft.properties
```

它们负责：

- 生成集群 ID
- 初始化日志目录和元数据

如果这一步没做明白，后面很多“服务起不来”问题都很难解释。

## 小结

Kafka 的 CLI 工具不是附带小脚本，而是日常验证和排障的重要入口。下一篇会进入 Topic、Partition 与副本机制，把这些命令背后的消息组织模型真正讲清楚。
