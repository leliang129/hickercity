---
title: App of Apps 与多环境组织
description: 用 App of Apps、Project 和环境目录规范，把 ArgoCD 从单应用提升到可治理的平台结构。
sidebar_position: 7
slug: /cloud-native/argocd/app-of-apps-and-multi-env/
---

# App of Apps 与多环境组织

## 从单个 Application 到一整套系统

当团队只维护一两个应用时，一个个创建 `Application` 还不算痛苦。但一旦进入多环境、多服务、多命名空间阶段，你需要一个能组织整体结构的办法。App of Apps 就是在这种背景下最常见的模式之一。

## 什么是 App of Apps

它的思路并不复杂：用一个父 `Application` 去管理一组子 `Application`。也就是说，Git 仓库里不仅放业务资源，还放应用清单本身。

一个简化示例：

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: platform-prod
  namespace: argocd
spec:
  project: platform
  source:
    repoURL: https://github.com/example/platform-config.git
    targetRevision: main
    path: bootstrap/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: argocd
```

而 `bootstrap/prod` 目录里放的是多个子应用定义，例如：

```text
bootstrap/prod/
  orders.yaml
  payments.yaml
  ingress.yaml
```

这样一来，平台初始化和应用集合本身也进入 GitOps 管理。

## 多环境目录如何组织

对中小团队来说，一个可维护的结构通常比“理论最优”更重要。下面是一种足够实用的方式：

```text
bootstrap/
  dev/
  staging/
  prod/

apps/
  orders/
    base/
    overlays/
      dev/
      staging/
      prod/
  payments/
    base/
    overlays/
      dev/
      staging/
      prod/
```

这个结构的优点是：

- 环境边界一眼可见
- 单服务配置可以独立演进
- 父应用与业务应用职责分离

## Project 应该怎么划边界

不要把所有东西都放进 `default`。更合理的做法是按团队、业务域或平台边界创建 `Project`，至少限制：

- 允许访问的仓库
- 允许部署的目标集群
- 允许落地的命名空间

例如：

```yaml
spec:
  sourceRepos:
    - https://github.com/example/platform-config.git
  destinations:
    - server: https://kubernetes.default.svc
      namespace: orders
    - server: https://kubernetes.default.svc
      namespace: payments
```

这能避免“一个误配置的 Application 能改整个集群”。

## 命名约定建议

命名要解决的是可读性，而不是好不好看。建议至少体现三层信息：

- 服务名
- 环境名
- 如有必要，再加区域或集群名

例如：

- `orders-dev`
- `orders-staging`
- `orders-prod`
- `orders-prod-hz`

不要混用太多缩写，否则半年后没人记得 `ord-prd-a` 到底是什么意思。

## 常见问题

### 父应用是否会把复杂度进一步放大

如果父应用只是机械地引用一堆无边界的子应用，确实会放大混乱。App of Apps 的前提是你的目录和命名已经有基本秩序，它不是救火工具。

### 一个仓库放所有环境会不会太重

这取决于团队规模。中小团队完全可以先用单仓库，重点把目录边界做清楚。等到访问控制、变更频率或合规要求变得明显，再考虑拆仓。

### 需要为每个环境建一个独立 ArgoCD 吗

不是必须。很多团队会先用一个 ArgoCD 管多个环境，再通过 `Project`、命名空间和仓库权限做隔离。是否拆控制平面，更多取决于风险承受能力和组织结构。

## 小结

App of Apps 的价值在于让“应用集合本身”也进入声明式管理。配合清晰的多环境目录和 `Project` 边界，ArgoCD 才能从单个工具上升到团队级交付系统。
