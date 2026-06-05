---
title: Application 资源模型
description: 讲清 Application、Project、Source、Destination 和同步策略在 ArgoCD 中的职责边界。
sidebar_position: 4
slug: /cloud-native/argocd/application-model/
---

# Application 资源模型

## 为什么这一层最关键

ArgoCD 的学习难点不在安装，而在于你是否真正理解 `Application`。它不是一个随便填几个字段的 CRD，而是 GitOps 发布模型本身：应用从哪里来、要发到哪里、允许做什么、什么时候同步，都是在这里被声明的。

## 一个最小 Application 长什么样

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: orders-prod
  namespace: argocd
spec:
  project: ecommerce
  source:
    repoURL: https://github.com/example/platform-config.git
    targetRevision: main
    path: apps/orders/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: orders
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
```

这个对象至少回答了四个问题：

- 这个应用属于哪个项目边界
- 配置从哪个仓库和哪个目录读取
- 目标集群和命名空间在哪里
- 是否开启自动同步、删除多余资源和自愈

## source：应用配置从哪里来

`source` 定义的是配置来源。常见字段包括：

- `repoURL`：Git 仓库地址
- `targetRevision`：分支、Tag 或提交号
- `path`：仓库中的子目录

如果来源是 Helm，还可能看到：

```yaml
source:
  repoURL: https://github.com/example/charts.git
  targetRevision: main
  path: charts/orders
  helm:
    valueFiles:
      - values-prod.yaml
```

这里的重点不是 YAML 写法，而是“发布输入必须清晰可追踪”。一旦一个应用的真实输入散落在多个看不见的外部动作里，后续同步与回滚就会变得不可解释。

## destination：要发到哪里

`destination` 决定资源最终落到哪个集群、哪个命名空间：

```yaml
destination:
  server: https://kubernetes.default.svc
  namespace: orders
```

这里常见的错误是把“部署逻辑”和“环境边界”混在一起。例如把同一个应用同时发往多个环境，却只靠手工切换分支或 patch 来区分，这会让 GitOps 失去可读性。

## project：平台边界和授权入口

`Project` 经常被忽略，但它非常重要。它定义了一个应用允许访问哪些仓库、哪些集群、哪些命名空间，以及哪些资源种类可被管理。

一个精简示例：

```yaml
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: ecommerce
  namespace: argocd
spec:
  sourceRepos:
    - https://github.com/example/platform-config.git
  destinations:
    - namespace: orders
      server: https://kubernetes.default.svc
  clusterResourceWhitelist:
    - group: '*'
      kind: '*'
```

生产环境里不要所有应用都丢进 `default`。`Project` 是权限边界和治理入口，不做这一层，后面做多团队协作会很痛苦。

## syncPolicy：什么时候以及如何收敛

同步策略决定 ArgoCD 是“只报告差异”还是“主动改回去”。

```yaml
syncPolicy:
  automated:
    prune: true
    selfHeal: true
  syncOptions:
    - CreateNamespace=true
```

这几个选项分别意味着：

- `automated`：发现新版本后自动同步
- `prune`：Git 中已经删除的资源，集群里也删掉
- `selfHeal`：集群状态被人工改动后，自动纠正回 Git 定义

默认不应无脑全开。特别是 `prune`，如果团队还没建立好审查和环境边界，误删成本很高。

## 期望状态与实际状态

ArgoCD 的 UI 和 CLI 都会反复出现两个词：

- `Synced / OutOfSync`
- `Healthy / Degraded / Progressing`

前者是“配置是否一致”，后者是“资源运行是否健康”。两者不要混淆。一个应用可能已经 `Synced`，但 Pod 一直 CrashLoop，因此仍然不健康。

## 常见问题

### 一个 Application 应该对应一个服务还是一整套系统

没有绝对答案，但初期建议“一份应用边界对应一个清晰交付单元”。如果一个 `Application` 同时包了几十个互相独立的服务，排障会非常粗糙。

### targetRevision 要不要直接指向主分支

很多团队会这么做，因为 GitOps 的常见流程就是“主分支代表当前期望状态”。但如果你需要更严格的发布控制，也可以让主分支只接收已审核配置，或者显式使用 Tag。

### 为什么 Application 创建成功却不工作

先看这几类问题：

- `repoURL` 或 `path` 不存在
- `Project` 不允许这个仓库或目标环境
- 目标命名空间没有权限
- 渲染输出本身就有错误

## 小结

只要把 `Application`、`Project`、`source`、`destination` 和 `syncPolicy` 理清楚，ArgoCD 就不再只是一个“可视化面板”，而是一套可推理的发布模型。下一篇继续进入同步、Diff 和自愈机制。
