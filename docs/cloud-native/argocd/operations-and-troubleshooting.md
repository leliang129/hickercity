---
title: 运维与故障排查
description: 聚焦 ArgoCD 的 RBAC、备份、升级、HA 和常见故障模式，建立生产化运维视角。
sidebar_position: 8
slug: /cloud-native/argocd/operations-and-troubleshooting/
---

# 运维与故障排查

## 为什么要单独写运维篇

很多团队把 ArgoCD 当作“装完就放着”的工具，直到某天同步全部失败、仓库拉不下来、权限配错或者升级后控制面异常，才意识到它本身也是生产系统。既然它掌握了应用发布入口，就必须被按关键控制面来运维。

## RBAC 和身份接入

生产环境里不要长期依赖 `admin` 本地账号。更合理的方式是接入 SSO，并用 RBAC 控制不同团队的操作范围。

ArgoCD 的 RBAC 配置通常通过 `argocd-rbac-cm` 管理，例如：

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-rbac-cm
  namespace: argocd
data:
  policy.csv: |
    p, role:readonly, applications, get, */*, allow
    p, role:deployer, applications, sync, ecommerce/*, allow
    g, team-platform, role:deployer
```

至少要做到：

- 只给需要的人开放同步或删除权限
- 把“只读观察”和“可执行发布”分开
- 用组而不是个人账号做授权

## 备份什么才有意义

ArgoCD 的核心数据主要有两类：

- Kubernetes 中的 ArgoCD 自身配置与 CRD 资源
- 外部 Git 仓库中的期望状态

也就是说，真正需要保护的是：

- `Application`、`AppProject` 等声明对象
- `argocd-cm`、`argocd-rbac-cm`、Repository 凭据等配置
- SSO 与访问控制相关配置

最简单的备份思路是定期导出命名空间关键资源：

```bash
kubectl get all,cm,secret,application,appproject -n argocd -o yaml > argocd-backup.yaml
```

这不是最终形态，但至少比没有恢复素材强。

## 升级时关注什么

升级 ArgoCD 前，先做三件事：

1. 看目标版本的 breaking changes
2. 备份关键配置与资源
3. 在非生产环境先验证仓库接入、同步与 UI 登录

常见升级方式依然是更新官方 manifest 或 Helm chart，但不要只看 Pod 是否启动，还要验证：

- Repo Server 是否还能渲染旧仓库
- 现有 `Application` 是否仍能正常同步
- RBAC 与 SSO 配置是否保持兼容

## HA 和可用性

是否做高可用，取决于你把 ArgoCD 放在多核心的位置上。如果它已经是主发布入口，就应该考虑：

- 控制平面 Pod 副本数
- 持久化与缓存策略
- Ingress / 负载均衡入口的可用性

不过要分清楚：ArgoCD 临时不可用，和业务应用立刻不可用不是一回事。它主要影响的是“发布与状态收敛能力”，而不是已经运行的业务流量。

## 常见故障模式

### 仓库拉取失败

优先检查：

- 凭据是否过期
- SSH key 或 Token 是否被吊销
- 出口网络是否阻断
- Repo Server 日志里是否有认证错误

```bash
kubectl logs deploy/argocd-repo-server -n argocd
```

### 应用普遍无法同步

要区分是单应用问题还是控制面问题。若所有应用同时失败，优先看：

- `argocd-application-controller` 是否异常
- Kubernetes API 是否连通
- 是否最近改过 RBAC、证书或集群凭据

```bash
kubectl logs deploy/argocd-application-controller -n argocd
```

### UI 正常但状态异常

说明 `argocd-server` 只是显示层，真正的问题大概率在 Repo Server、Application Controller 或目标集群权限链路。

## 日常检查清单

建议把下面这些项纳入例行巡检：

- 是否存在长期 `OutOfSync` 的核心应用
- 是否存在 `Degraded` 且未处理的服务
- 仓库凭据、证书或访问令牌是否临近过期
- 最近是否有升级、权限调整或网络策略变更
- ArgoCD 组件日志里是否有持续性错误

## 小结

把 ArgoCD 当成控制平面来对待，而不是把它当成一个“附带页面”的部署工具。权限、备份、升级和排障路径清楚之后，GitOps 才能真正稳定下来。
