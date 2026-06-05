---
title: 端到端 GitOps 落地案例
description: 从仓库结构、Application 定义到自动同步与回滚验证，串起一条完整的 ArgoCD 交付链路。
sidebar_position: 9
slug: /cloud-native/argocd/end-to-end-gitops-case/
---

# 端到端 GitOps 落地案例

## 场景设定

假设你要把一个名为 `orders` 的服务纳入 ArgoCD 管理，目标是：

- 配置全部进入 Git
- 由 ArgoCD 自动同步到 `prod` 环境
- 配置漂移能被发现
- 需要时可以快速回滚

这个案例不是为了展示最复杂的企业结构，而是把前面几篇的核心动作串成一条完整链路。

## 第一步：准备仓库结构

这里用 Kustomize 作为示例：

```text
apps/orders/
  base/
    deployment.yaml
    service.yaml
    kustomization.yaml
  overlays/
    prod/
      kustomization.yaml
      patch-image.yaml
      patch-resources.yaml
```

`base/deployment.yaml` 可以是一个最小部署：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders
spec:
  replicas: 2
  selector:
    matchLabels:
      app: orders
  template:
    metadata:
      labels:
        app: orders
    spec:
      containers:
        - name: orders
          image: registry.example.com/orders:1.0.0
          ports:
            - containerPort: 8080
```

而 `overlays/prod/patch-image.yaml` 可以只负责覆盖生产镜像版本。

## 第二步：创建 Application

把这个服务注册进 ArgoCD：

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

应用它：

```bash
kubectl apply -f orders-prod.yaml
argocd app get orders-prod
```

如果这里进入 `Synced` 且 `Healthy`，说明最基础的 GitOps 闭环已经打通。

## 第三步：通过 Git 触发一次变更

假设你要把镜像从 `1.0.0` 升到 `1.1.0`，正确做法不是手工改 Deployment，而是修改仓库里的 patch 或 values：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders
spec:
  template:
    spec:
      containers:
        - name: orders
          image: registry.example.com/orders:1.1.0
```

提交并合并后，ArgoCD 会发现新提交并执行同步。此时可验证：

```bash
argocd app history orders-prod
argocd app get orders-prod
kubectl get deploy orders -n orders -o yaml | grep image:
```

## 第四步：模拟配置漂移

为了验证 `selfHeal` 是否生效，可以临时直接改集群：

```bash
kubectl scale deploy/orders -n orders --replicas=5
```

如果 `Application` 启用了 `selfHeal`，一段时间后 ArgoCD 会把副本数改回 Git 中定义的值。这个实验非常适合让团队理解“Git 才是最终真相源”的含义。

## 第五步：验证回滚路径

如果新版本有问题，不要第一反应直接在集群里热修。优先做两种回滚方式之一：

- 回滚 Git 提交，让期望状态回到旧版本
- 在应急情况下使用 ArgoCD 历史记录回滚，再尽快把结果同步回 Git

查看历史并回滚：

```bash
argocd app history orders-prod
argocd app rollback orders-prod <history-id>
```

更稳妥的长期做法仍然是 Git 回滚，因为它能保留最完整的审计线索。

## 这个案例里的关键观察点

完成这条链路后，你应该重点确认：

- 应用是否始终从 Git 目录渲染，而不是依赖人工命令
- 同步后 Deployment 镜像版本是否准确更新
- 集群手工漂移后是否被自动纠正
- 回滚后状态是否重新恢复为 `Healthy`

## 常见失败点

### 应用建出来了，但目录路径不对

这通常会导致 Repo Server 渲染失败。先检查 `path` 是否准确指向 overlay 目录。

### 自动同步没有发生

先确认：

- `automated` 是否启用
- Git 提交是否真的进入 `targetRevision`
- ArgoCD 是否能访问对应仓库

### 回滚后仍然异常

这意味着问题可能不只是配置版本，还可能是镜像本身、外部依赖或数据库状态。ArgoCD 能帮助恢复声明式资源，但它不能替你修复所有业务层故障。

## 小结

一个完整的 ArgoCD 交付链路，核心不在 UI 上点了几次同步，而在于你是否真的把“变更入口、环境状态、漂移修复和回滚路径”都收回到了 GitOps 模型里。这也是这组系列文档真正想帮助你建立的能力。
