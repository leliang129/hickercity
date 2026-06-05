---
title: Helm 与 Kustomize 管理方式
description: 在 ArgoCD 中组织 Helm 和 Kustomize 配置，建立更清晰的目录结构与环境边界。
sidebar_position: 6
slug: /cloud-native/argocd/helm-and-kustomize/
---

# Helm 与 Kustomize 管理方式

## 为什么这一篇很重要

ArgoCD 本身不替你设计仓库结构，它只消费你给它的配置源。真正决定后续维护成本的，往往不是“有没有 ArgoCD”，而是你到底怎样组织 Helm chart、Kustomize overlay 和环境目录。

## ArgoCD 如何消费 Helm

对于 Helm，ArgoCD 的角色更接近“拉取 chart 并渲染模板”，而不是传统 Helm CLI 那样维护 release 历史。

一个典型 `Application` 示例：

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
    path: charts/orders
    helm:
      valueFiles:
        - values-prod.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: orders
```

在这个模式下，Git 仓库里真正重要的是 chart 内容和 values 文件，而不是某次本地 `helm upgrade` 命令。

## ArgoCD 如何消费 Kustomize

Kustomize 更适合基于同一套基础资源做环境叠加：

```yaml
spec:
  source:
    repoURL: https://github.com/example/platform-config.git
    targetRevision: main
    path: apps/orders/overlays/prod
```

对应目录常见长这样：

```text
apps/orders/
  base/
    deployment.yaml
    service.yaml
    kustomization.yaml
  overlays/
    dev/
      kustomization.yaml
      patch-replicas.yaml
    prod/
      kustomization.yaml
      patch-resources.yaml
```

这种结构非常适合“基础资源统一，环境差异少量 patch”的场景。

## 什么时候选 Helm

更适合下面这些场景：

- 需要模板能力，参数组合较多
- 组件本身就是 chart 生态的一部分
- 团队已经有稳定的 chart 交付习惯

但要注意，Helm 模板能力越强，values 层级越复杂，后续排障越容易变得抽象。不要把 chart 写成一个高度编程化的模板系统。

## 什么时候选 Kustomize

更适合下面这些场景：

- 基础对象相对固定，只需要少量差异化 patch
- 团队希望目录结构比模板语言更直观
- 目标是控制环境差异，而不是制造参数矩阵

Kustomize 的优势在于简单直接，但如果 patch 层数过多、overlay 互相拷贝，也会变得混乱。

## 一个中等复杂度团队的建议

可以采用这样的分工：

- 第三方组件或标准平台组件优先用 Helm
- 自研业务服务优先用 Kustomize
- 不要为了“统一”而强行让所有东西都只用一种方式

关键不是工具统一，而是每个目录的边界和意图足够清晰。

## 常见目录误区

### 把所有环境 values 都堆进一个目录

这样短期看方便，长期会让不同服务、不同环境的边界消失。随着服务数量变多，审核和排障都会变难。

### 同时混用过多层模板和 patch

例如 chart 里已经做了大量环境判断，外面再套多层 Kustomize patch，最后没有人能快速判断某个字段到底从哪里来的。

### 把密钥直接放进仓库

不论是 Helm 还是 Kustomize，敏感信息都不应该明文落仓。通常要配合 External Secrets、Sealed Secrets 或其他密钥管理方案。

## 调试建议

当你怀疑渲染结果不对时，先回到“最终生成了什么”这个问题。ArgoCD 里看到的只是结果，仓库里真正的渲染路径才是关键。

对 Helm：

```bash
helm template orders ./charts/orders -f values-prod.yaml
```

对 Kustomize：

```bash
kubectl kustomize apps/orders/overlays/prod
```

先在本地还原渲染结果，再回头看 ArgoCD Diff，排障效率会高很多。

## 小结

Helm 和 Kustomize 没有绝对高下，重点是不要把两者混成一个难以解释的黑箱。ArgoCD 负责持续收敛，你负责把输入组织得足够清楚。
