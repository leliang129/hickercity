---
title: Dashboard 设计基础
description: 从目标、分层和布局出发，设计真正能服务排障和值班的 Grafana Dashboard。
sidebar_position: 3
slug: /cloud-native/grafana/dashboard-foundations/
---

# Dashboard 设计基础

## 为什么很多 Dashboard 看起来很满却没有用

问题通常不在 Grafana，而在设计思路。很多看板是按“我能采到什么”组织的，而不是按“我要回答什么问题”组织的。结果就是图很多，但没有阅读顺序，也没有判断路径。

## 先定义使用场景

做 Dashboard 前，先回答两个问题：

1. 这页是给谁看的
2. 他们打开这页想判断什么

常见场景包括：

- 值班页：快速判断是否异常、异常在哪一层
- 服务页：看吞吐、错误率、延迟和依赖状态
- 发布页：看版本切换前后指标是否变化
- 容量页：看资源趋势和扩容边界

## 常见布局方法

一个服务级 Dashboard 可以按从上到下的阅读顺序组织：

1. 顶部摘要：请求量、错误率、P95 延迟、版本信息
2. 中间细节：接口维度、实例维度、依赖维度
3. 底部上下文：资源利用率、日志跳转、告警状态

这样当人进入页面时，先看全局信号，再进入局部诊断。

## Dashboard as Code

如果你不想靠手工维护看板，应该尽早把它纳入版本管理。Grafana 支持通过 JSON Provisioning 导入 Dashboard：

```yaml
apiVersion: 1
providers:
  - name: default
    orgId: 1
    folder: Services
    type: file
    disableDeletion: false
    options:
      path: /var/lib/grafana/dashboards
```

这意味着你可以把 Dashboard JSON 放进 Git，再通过容器挂载或配置管理统一下发。

## 命名与分层建议

建议至少保持三层清晰度：

- Folder：按团队、业务域或平台层面划分
- Dashboard：按场景或服务划分
- Panel：按一个明确问题划分

例如：

- Folder：`Platform`
- Dashboard：`orders-service overview`
- Panel：`HTTP 5xx rate`

## 不要把 Panel 当装饰品

每个 Panel 最好都能回答一个问题，例如：

- 当前错误率是否超过正常区间
- 某实例是否异常偏离其他实例
- 某接口的 P99 延迟是否正在恶化

如果一个 Panel 只是“看起来有数据”，但没有明确判断意义，那它很可能只是在消耗阅读注意力。

## 常见坑

### 同一页塞太多图

这会让人失去主次感。值班时最怕的不是图太少，而是关键图被噪声淹没。

### 页面完全按技术组件分组

比如先 CPU、再内存、再磁盘、再网络。这样的页面更像主机巡检，不像业务观察入口。

### 缺少标题和单位

Panel 标题如果只是 `latency`、`usage`，团队半年后几乎一定会读错。标题、单位、时间范围、维度说明都应该尽量明确。

## 小结

好的 Dashboard 不是把图排整齐，而是把判断路径排清楚。下一篇会进入 Panel 与查询实践，讲清楚图表究竟该怎么取数、怎么选图和怎么解释。
