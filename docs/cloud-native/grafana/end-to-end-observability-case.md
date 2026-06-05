---
title: 端到端可观测化案例
description: 以一个在线服务为例，把 Grafana 的 Dashboard、变量、告警与分享链路串成完整落地方案。
sidebar_position: 9
slug: /cloud-native/grafana/end-to-end-observability-case/
---

# 端到端可观测化案例

## 场景设定

假设你要为一个名为 `orders` 的服务补齐一套值班可用的 Grafana 观测入口。目标是：

- 能快速看服务是否健康
- 能按环境和实例切换
- 能在错误率异常时触发告警
- 告警能直接跳回对应 Dashboard

这个案例的重点不是做最漂亮的页面，而是做一条完整、可执行的观察链路。

## 第一步：准备数据源

假设你的指标来自 Prometheus，先把数据源配置好：

```yaml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus.monitoring.svc:9090
    isDefault: true
```

这一步的验收标准很简单：在 Grafana 里能跑通基础查询，例如：

```promql
up{job="orders"}
```

## 第二步：做一个服务总览 Dashboard

首页先只放四类核心信号：

- 请求速率
- 5xx 错误率
- P95 延迟
- 实例存活状态

例如错误率查询：

```promql
sum(rate(http_requests_total{job="orders", status=~"5.."}[5m]))
/
sum(rate(http_requests_total{job="orders"}[5m]))
```

这样的页面比单纯展示 CPU 和内存更接近业务可用性。

## 第三步：加环境和实例变量

定义两个变量：

- `env`
- `instance`

然后让查询跟变量联动：

```promql
sum(rate(http_requests_total{job="orders", env="$env", instance=~"$instance"}[5m]))
```

这样同一张 Dashboard 就能服务多个环境，而不用复制多份页面。

## 第四步：增加 drill-down

在服务总览页的错误率 Panel 上加跳转，进入实例明细页或日志页面：

```text
/d/orders-instance/orders-instance?var-env=${env}&var-instance=${__field.labels.instance}&from=${__from}&to=${__to}
```

这一步的价值在于：告警来了之后，值班同学不需要重新建立上下文。

## 第五步：配置告警

给错误率加一条规则：

```yaml
apiVersion: 1
groups:
  - orgId: 1
    name: orders
    folder: Services
    interval: 1m
    rules:
      - uid: orders-5xx
        title: Orders 5xx rate high
        condition: C
        for: 5m
```

配合通知链路，把这条规则发到服务值班通道。

## 第六步：做一次演练

真正上线前，建议做一轮最小演练：

1. 人工制造一次可控错误率上升
2. 确认 Dashboard 指标变化
3. 确认告警触发
4. 确认通知里的链接能直接回到对应页面
5. 确认值班同学能沿着 Dashboard 继续往下钻

只有这五步都成立，Grafana 才不只是“有页面”，而是真正能支撑处置。

## 常见失败点

### 指标有了，但业务判断仍然很弱

说明页面结构只是在展示技术指标，没有建立业务视角，比如错误率、延迟和版本关联。

### 变量做得太复杂

如果值班同学需要先调一堆下拉框才能看懂异常，说明 Dashboard 还没有把默认路径设计好。

### 告警能发，但无法快速回到上下文

这是最常见的问题之一。告警与 Dashboard 链接断开后，团队仍然要手工搜索和切时间范围。

## 小结

Grafana 最有价值的不是单个图表，而是把“发现异常、定位问题、共享上下文”串成一条最短路径。这也是一套生产可用可观测化入口的核心标准。
