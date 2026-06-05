---
title: ArgoCD 学习地图
description: 从 GitOps 基础到生产落地，系统梳理 ArgoCD 的核心概念、安装方式、同步机制和多环境实践。
sidebar_label: ArgoCD
sidebar_position: 1
slug: /cloud-native/argocd/
---

# ArgoCD 学习地图

ArgoCD 是 Kubernetes 场景里最常见的 GitOps 控制平面之一。它把“期望状态放在 Git 中”这件事真正落到了日常交付流程里：谁改了配置、改动何时生效、集群为什么漂移、是否需要回滚，都能在一个统一模型下被追踪。

如果你现在还处在下面这些状态，这组文档就是为你准备的：

- 已经在用 Kubernetes，但部署方式仍然依赖手工 `kubectl apply`
- 已经接触过 Helm 或 Kustomize，但缺少统一的发布与审计入口
- 团队开始做多环境、多命名空间或多集群管理，希望把配置治理拉回 Git
- 想把 ArgoCD 用起来，但不想只停留在“能装起来”的阶段

## 这组系列会覆盖什么

- GitOps 到底解决了什么问题，为什么 ArgoCD 会成为常见选择
- ArgoCD 的组件、资源模型和同步机制分别负责什么
- 如何安装、初始化、登录并完成第一轮仓库与集群接入
- 如何管理 `Application`、`Project`、同步策略和健康状态
- 如何把 Helm、Kustomize、多环境目录结构和 App of Apps 串起来
- 生产环境下常见的 RBAC、升级、备份、排障与回滚路径

## 推荐阅读顺序

1. [GitOps 与 ArgoCD 基础](/cloud-native/argocd/getting-started/)
2. [安装与初始化](/cloud-native/argocd/installation-and-bootstrap/)
3. [Application 资源模型](/cloud-native/argocd/application-model/)
4. [同步、Diff 与自愈](/cloud-native/argocd/sync-and-diff/)
5. [Helm 与 Kustomize 管理方式](/cloud-native/argocd/helm-and-kustomize/)
6. [App of Apps 与多环境组织](/cloud-native/argocd/app-of-apps-and-multi-env/)
7. [运维与故障排查](/cloud-native/argocd/operations-and-troubleshooting/)
8. [端到端 GitOps 落地案例](/cloud-native/argocd/end-to-end-gitops-case/)

## 怎么读更有效

如果你是第一次接触 ArgoCD，建议按顺序通读前四篇。这样可以先把 GitOps、安装流程、`Application` 结构和同步机制建立起来，再进入多环境与运维话题。

如果你已经装过 ArgoCD，只是想把目录结构和交付模式梳理清楚，可以先看：

- [Application 资源模型](/cloud-native/argocd/application-model/)
- [Helm 与 Kustomize 管理方式](/cloud-native/argocd/helm-and-kustomize/)
- [App of Apps 与多环境组织](/cloud-native/argocd/app-of-apps-and-multi-env/)

如果你关心的是生产化治理、权限边界和排障，则重点看：

- [同步、Diff 与自愈](/cloud-native/argocd/sync-and-diff/)
- [运维与故障排查](/cloud-native/argocd/operations-and-troubleshooting/)
- [端到端 GitOps 落地案例](/cloud-native/argocd/end-to-end-gitops-case/)

## 学完之后应该能做到什么

完成这一轮学习后，你应该可以独立回答下面这些问题：

- 一个 ArgoCD `Application` 到底在追踪什么
- 为什么某次变更没有同步到集群，应该去哪里查
- 什么时候该开自动同步、`prune` 和 `selfHeal`
- Helm 与 Kustomize 在 ArgoCD 里分别适合什么边界
- 一个中小团队该如何组织多环境和多项目 GitOps 仓库

## 开始阅读

从 [GitOps 与 ArgoCD 基础](/cloud-native/argocd/getting-started/) 开始，先把心智模型建立起来，再逐步进入安装、资源建模和实际交付。
