---
title: 告警与通知
description: 设计 Grafana Alerting 规则、通知链路和上下文信息，避免把告警做成新的噪声源。
sidebar_position: 6
slug: /cloud-native/grafana/alerting-and-notifications/
---

# 告警与通知

## 为什么告警不只是“阈值 + 发消息”

Grafana Alerting 的真正难点不在按钮怎么点，而在于你是否能把“异常判断”“通知对象”“排障上下文”这三件事连起来。做不好，告警只会变成新的噪声源。

## 告警应该回答什么

一个有效告警，至少要回答：

- 什么指标出了问题
- 严重程度如何
- 影响范围在哪
- 收到的人下一步该看什么

如果只发“CPU 高了”这种消息，值班同学还是得重新打开页面、重新找服务、重新确定时间范围，告警效率会很低。

## 一个简单的规则示例

下面是一个基于错误率的规则示例：

```yaml
apiVersion: 1
groups:
  - orgId: 1
    name: orders-alerts
    folder: Services
    interval: 1m
    rules:
      - uid: orders-5xx
        title: Orders 5xx rate high
        condition: C
        data:
          - refId: A
            datasourceUid: prometheus
            model:
              expr: sum(rate(http_requests_total{job="orders", status=~"5.."}[5m])) / sum(rate(http_requests_total{job="orders"}[5m]))
          - refId: C
            datasourceUid: __expr__
            model:
              expression: A > 0.05
        for: 5m
```

这个规则表达的是：`orders` 服务近 5 分钟 5xx 错误率超过 5%，并持续 5 分钟。

## 通知链路怎么设计

通知对象至少要区分：

- 值班通道
- 团队群通知
- 高优先级升级路径

Grafana 通常会配合 Contact point 和 Notification policy 组织这些路径。关键不是通道数量，而是分发规则是否清晰，避免所有告警都发到同一个地方。

## 给告警附上下文

Grafana 告警比单纯文本更有优势的一点，是可以附带 Dashboard 链接和标签上下文。理想状态下，收到告警的人点进去就能看到：

- 当前时间窗口
- 关联服务
- 相关 Panel
- 必要的标签信息

如果告警和 Dashboard 是脱节的，Grafana 的优势就被浪费了。

## 常见误区

### 把所有可见指标都配告警

这会迅速制造告警噪声。不是所有指标都值得告警，真正值得告警的是“会影响用户或会导致团队必须动作”的信号。

### 没有 `for` 持续时间

瞬时抖动经常会触发伪告警。多数规则都应该有一个最短持续时间，而不是一碰阈值就立刻响。

### 告警名没有业务语义

像 `high_cpu_alert_1` 这种名字几乎没有价值。告警标题应该能直接告诉接收者问题发生在哪里。

## 小结

Grafana Alerting 的重点不是增加消息数量，而是提高异常判断和处置效率。下一篇会进入目录、权限与分享，讲清楚怎样把看板和规则从个人配置变成团队资产。
