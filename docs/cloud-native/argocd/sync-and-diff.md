---
title: 同步、Diff 与自愈
description: 理解手动同步、自动同步、prune、自愈和差异检测在 ArgoCD 中的实际行为。
sidebar_position: 5
slug: /cloud-native/argocd/sync-and-diff/
---

# 同步、Diff 与自愈

## 为什么同步机制决定 GitOps 能不能落地

很多团队装好 ArgoCD 后，最先遇到的问题不是“不会建 Application”，而是“为什么 Git 改了集群没变”或者“为什么集群又被改回去了”。这本质上都和同步、Diff、自愈三件事有关。

## 手动同步与自动同步

最基础的差别是：

- 手动同步：ArgoCD 只告诉你 `OutOfSync`，要由人触发发布
- 自动同步：发现 Git 有变化后，由控制器自动执行同步

CLI 触发一次手动同步：

```bash
argocd app sync orders-prod
```

查看状态：

```bash
argocd app get orders-prod
```

如果启用自动同步，配置里通常会这样写：

```yaml
syncPolicy:
  automated:
    prune: true
    selfHeal: true
```

这意味着变更不再依赖人点击按钮，而是依赖 Git 提交和控制器轮询。

## Diff：ArgoCD 在比对什么

ArgoCD 的 Diff 不是简单做文本比较，而是把 Git 渲染出的期望资源和集群中的实际资源做对象级对比。只要字段不一致，就可能进入 `OutOfSync`。

常见触发源包括：

- Git 中资源定义被修改
- 集群里有人手工改了 Deployment、副本数或注解
- 某些控制器会自动写回字段，导致看起来像“漂移”

查看差异的常用命令：

```bash
argocd app diff orders-prod
```

这个命令在排查“到底是 Git 变了，还是集群被人动了”时非常有用。

## prune：是否删除多余资源

`prune: true` 表示 Git 中已经删掉的资源，ArgoCD 同步时也要从集群中删掉。

```yaml
syncPolicy:
  automated:
    prune: true
```

它能避免“历史资源残留”，但风险也很直接：如果有人错误地从仓库删掉了关键对象，同步时也会把线上资源删掉。因此：

- 开启前先确保变更审查可靠
- 对关键环境做强约束
- 对共享资源保持更细粒度边界

## selfHeal：是否自动纠正漂移

`selfHeal: true` 表示当集群状态偏离 Git 时，ArgoCD 会主动纠正，而不是只提示异常。

```yaml
syncPolicy:
  automated:
    selfHeal: true
```

这是 GitOps 最核心的治理能力之一，但也意味着手工热修会被覆盖。所以团队要提前约定：如果线上紧急变更必须直接改集群，事后需要同步回 Git，否则 ArgoCD 会把它改回去。

## 健康状态与同步状态不是一回事

同步成功不等于业务健康。最常见的误解是看到 `Synced` 就认为发布完成了。

你还需要看：

- `Healthy`：资源达到预期运行状态
- `Progressing`：资源仍在滚动或等待完成
- `Degraded`：资源存在失败或异常

如果 Deployment 镜像拉取失败，ArgoCD 可能已经成功把配置同步到了集群，但应用本身依然是坏的。

## 回滚与变更追踪

ArgoCD 的回滚依赖它记录的同步历史。常见操作：

```bash
argocd app history orders-prod
argocd app rollback orders-prod <id>
```

不过要注意，真正可解释的回滚仍然应该以 Git 提交为中心。CLI 回滚可以作为应急手段，但长期最好还是把回滚动作体现在仓库变更里。

## 常见故障排查

### Git 更新了但应用没有同步

先按顺序排查：

- Application 是否启用了 `automated`
- `targetRevision` 指向的分支是否真的收到了新提交
- Repo Server 是否能成功拉取仓库
- 是否存在渲染错误导致无法生成期望资源

### 应用一直 OutOfSync

最常见原因有两类：

- 集群中有控制器持续改写某些字段
- 仓库结构或 values 渲染结果与预期不一致

这时候应先用 `argocd app diff` 看具体差异，而不是先点重试。

### 应用 Synced 但不 Healthy

说明“配置已经下发”，但“资源没有正常运行”。这类问题要切到 Kubernetes 视角排查：

```bash
kubectl get pods -n orders
kubectl describe deploy orders -n orders
kubectl logs deploy/orders -n orders
```

## 小结

同步、Diff、自愈和健康状态一起定义了 ArgoCD 的真实行为。只有把这几层关系讲清楚，团队才知道什么时候该让控制器自动收敛，什么时候该保留人工确认。
