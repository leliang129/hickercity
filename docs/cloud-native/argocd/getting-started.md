---
title: GitOps 与 ArgoCD 基础
description: 理解 GitOps 的目标、ArgoCD 的核心组件，以及它和传统发布方式的差异。
sidebar_position: 2
slug: /cloud-native/argocd/getting-started/
---

# GitOps 与 ArgoCD 基础

## 为什么需要 ArgoCD

很多 Kubernetes 团队一开始的交付路径其实很原始：本地改 YAML，执行 `kubectl apply`，上线后再靠经验确认是否成功。这种方式在项目少、环境少的时候还能勉强维持，但一旦涉及多人协作、多环境发布、回滚审计和配置漂移，它就会迅速失控。

GitOps 的核心思想很简单：把集群的期望状态放进 Git，由控制器持续对比 Git 和集群的差异，并把集群拉回到声明式状态。ArgoCD 就是专门做这件事的控制平面。

## GitOps 在 ArgoCD 里意味着什么

在 ArgoCD 的语境里，至少有三层状态需要分清：

- Git 中的配置：团队认为“应该如此”的期望状态
- 集群中的资源：当前真实运行状态
- ArgoCD 的观察结果：它如何判断二者是否一致、是否健康

当这三层状态被统一起来后，变更流程会变成：

1. 改 Git 仓库
2. 合并变更
3. ArgoCD 发现新提交
4. ArgoCD 执行同步
5. 集群状态收敛到新版本

这比“谁有 kubeconfig 谁就能改”的模式稳定得多。

## ArgoCD 的核心组件

理解以下组件就足够入门：

- `argocd-server`：提供 UI、API 和登录入口
- `argocd-application-controller`：真正负责对比期望状态和实际状态，并触发同步
- `argocd-repo-server`：拉取 Git 仓库，渲染 Helm、Kustomize 等配置源
- `argocd-dex-server`：可选的身份认证组件，常用于 SSO
- `redis`：缓存与状态辅助组件

一个简化的安装命令通常是：

```bash
kubectl create namespace argocd
kubectl apply -n argocd \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```

这一步只是把控制平面部署起来，还没有真正管理任何业务应用。

## 它和传统方式有什么不同

以 Helm 为例，很多团队会直接这样发布：

```bash
helm upgrade --install payments ./charts/payments \
  --namespace payments \
  --values values-prod.yaml
```

这样做不是不能用，问题在于：

- 发布入口分散在人的终端里
- 回滚依赖操作者经验
- 很难统一审计“到底是谁改了集群”
- 配置漂移后，缺少一个持续收敛机制

而在 ArgoCD 里，你更倾向于把仓库作为唯一入口：

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: payments
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/example/platform-config.git
    path: apps/payments/overlays/prod
    targetRevision: main
  destination:
    server: https://kubernetes.default.svc
    namespace: payments
```

这里真正被审计和发布的是 Git 仓库内容，而不是某个人临时敲下的一条命令。

## ArgoCD 和 Flux 的区别

两者都属于 GitOps 控制器，但侧重点不同：

- ArgoCD 更强调可视化管理、Application 模型和人机操作界面
- Flux 更偏向组件化控制器组合，CLI 和声明式体验更浓

如果你的团队希望尽快获得一个“看得见状态、点得开应用、容易讲清楚给团队”的 GitOps 平台，ArgoCD 往往更容易落地。

## 常见误区

### 误区一：装上 ArgoCD 就算完成 GitOps

不对。真正的 GitOps 不是“有个控制器”，而是“以 Git 为唯一可信入口，并让环境持续收敛”。如果业务变更仍然绕过 Git 直接改集群，ArgoCD 只是一个旁观者。

### 误区二：ArgoCD 会替代 CI

ArgoCD 管的是部署状态，不负责源码编译、单测或镜像构建。CI 负责产出制品，ArgoCD 负责把制品对应的声明式配置同步到集群。

### 误区三：所有资源都要一次性接管

实际迁移时通常先从少量服务开始。先选一个边界清晰、依赖简单的应用，把仓库结构、同步策略和回滚路径跑通，再逐步扩大范围。

## 小结

ArgoCD 的价值不在于“替你执行 apply”，而在于它把 Git、集群状态和交付流程绑成了一个长期可治理的系统。下一篇会进入实际安装与初始化，把控制平面真正跑起来。
