---
title: 运维与故障排查
description: 聚焦 Grafana 的配置、性能、权限和数据问题，建立生产环境下的排障与运维视角。
sidebar_position: 8
slug: /cloud-native/grafana/operations-and-troubleshooting/
---

# 运维与故障排查

## 为什么 Grafana 也需要运维视角

Grafana 常常被当成“展示层”，因此很多团队忽略了它本身也是一个生产组件。直到出现页面打不开、查询超时、权限异常或告警不发送，才意识到它同样需要配置管理、升级策略和排障路径。

## 先分清问题在哪一层

Grafana 出问题时，先判断是这几层中的哪一层：

- 页面层：登录、权限、Folder、Panel 配置
- 查询层：PromQL、SQL、变量、时间范围
- 数据源层：Prometheus、Loki、数据库本身
- 基础设施层：网络、磁盘、容器、Ingress

如果层次没分清，排障会很慢。

## 常见运维检查

建议日常关注这些项：

- 数据源健康状态是否正常
- Dashboard 加载时间是否异常增长
- 告警规则评估是否持续失败
- 用户登录、SSO 或权限同步是否异常
- 升级后插件和 Provisioning 是否兼容

## 查看日志和配置

如果是容器化部署，第一步通常先看日志：

```bash
kubectl logs deploy/grafana -n monitoring
```

或者 Docker 场景：

```bash
docker logs grafana
```

同时也要看核心配置，例如：

```ini
[server]
domain = grafana.example.com

[security]
admin_user = admin

[auth]
disable_login_form = false
```

## 常见故障模式

### 页面能打开，但 Panel 没数据

优先检查：

- 数据源连接是否正常
- 查询表达式是否写错
- 时间范围是否过窄或过宽
- 变量值是否导致查询结果为空

### 页面很慢

通常有三类原因：

- Dashboard 上 Panel 太多
- 查询本身过重
- 数据源响应慢

不要一开始就怪 Grafana UI，先用查询视角把问题拆开。

### 告警不发

先分三步看：

- 规则有没有成功评估
- Notification policy 是否命中了正确路由
- Contact point 是否可用

### 登录或权限异常

如果接了 SSO，优先确认：

- 用户组映射是否正确
- 组织和 Folder 权限是否同步到了预期状态
- 升级后认证配置是否有字段变化

## 升级建议

升级 Grafana 前，至少做这些事情：

1. 备份配置和 Provisioning 文件
2. 记录插件版本
3. 在测试环境验证关键 Dashboard 和告警
4. 验证登录与权限链路

尤其是依赖插件或外部认证的环境，升级风险往往不在主程序本身，而在兼容性边界。

## 小结

Grafana 的问题很多时候看起来是“图没出来”，本质上可能是查询、权限或数据源问题。分层排查会比在页面里反复刷新有效得多。
