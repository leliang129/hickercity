---
title: 安装与初始化
description: 在 Kubernetes 中部署 ArgoCD，完成首次登录、CLI 接入、仓库注册和基础验证。
sidebar_position: 3
slug: /cloud-native/argocd/installation-and-bootstrap/
---

# 安装与初始化

## 适用场景

这一篇针对的是“还没装过 ArgoCD”或者“装过但流程零散”的场景。目标不是做高度定制化安装，而是用一套尽量标准的步骤把最小可用环境跑通。

## 安装前置条件

在开始之前，建议先确认以下条件：

- 已有一个可访问的 Kubernetes 集群
- 本地具备 `kubectl`，并且当前上下文正确
- 能访问一个 Git 仓库用于存放声明式配置
- 如需 CLI 操作，准备好 `argocd` 命令行工具

先检查集群连通性：

```bash
kubectl config current-context
kubectl get nodes
```

如果这两步都不稳定，先不要急着装 ArgoCD，因为后续所有同步、排障都会依赖这个基础。

## 安装控制平面

官方安装方式足够适合第一版环境：

```bash
kubectl create namespace argocd
kubectl apply -n argocd \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```

安装后先看核心 Pod 是否起来：

```bash
kubectl get pods -n argocd
kubectl get svc -n argocd
```

如果 `argocd-application-controller`、`argocd-repo-server`、`argocd-server` 长时间不是 `Running`，后面所有步骤都没有意义，应该先看事件和日志。

## 首次登录

开发环境常见做法是先端口转发：

```bash
kubectl port-forward svc/argocd-server -n argocd 8080:443
```

默认管理员账号是 `admin`。初始密码通常来自 Secret：

```bash
kubectl -n argocd get secret argocd-initial-admin-secret \
  -o jsonpath="{.data.password}" | base64 --decode && echo
```

然后访问 `https://localhost:8080` 完成首次登录。登录后第一件事通常是修改密码，避免后续多人共用默认凭据。

## 接入 CLI

CLI 更适合做检查和排障：

```bash
argocd login localhost:8080 \
  --username admin \
  --password '<initial-password>' \
  --insecure
```

登录成功后可以看当前控制平面状态：

```bash
argocd account get-user-info
argocd cluster list
argocd repo list
```

## 注册 Git 仓库

如果你的业务配置放在 Git 仓库里，需要先把仓库注册进 ArgoCD：

```bash
argocd repo add https://github.com/example/platform-config.git \
  --username git-user \
  --password '<token-or-password>'
```

如果你用的是 SSH 仓库，更常见的是：

```bash
argocd repo add git@github.com:example/platform-config.git \
  --ssh-private-key-path ~/.ssh/id_rsa
```

实际生产里要优先考虑机器人账号、最小权限 Token 和密钥轮换，而不是直接绑定个人凭据。

## 注册目标集群

如果 ArgoCD 和业务集群不是同一个集群，需要显式注册：

```bash
argocd cluster add my-cluster-context
```

然后确认它在 ArgoCD 里可见：

```bash
argocd cluster list
```

这个阶段至少要搞清楚两件事：

- ArgoCD 被授权管理哪些命名空间
- 它的 ServiceAccount 是否有足够的读写权限

## 做一次基础验证

建议尽快创建一个最小 `Application` 验证闭环：

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: guestbook
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/argoproj/argocd-example-apps.git
    targetRevision: HEAD
    path: guestbook
  destination:
    server: https://kubernetes.default.svc
    namespace: guestbook
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
```

应用它：

```bash
kubectl apply -f guestbook-application.yaml
argocd app get guestbook
```

如果这里能完成同步并看到资源健康状态，说明你的控制平面、仓库访问和目标集群链路基本成立。

## 常见问题

### 页面打不开或证书报错

开发环境走端口转发时很常见。先确认 `port-forward` 是否仍然保持连接，其次确认是不是访问了 `https://` 而不是 `http://`。

### CLI 登录失败

先看三件事：

- 端口是否真的映射到了 `argocd-server`
- 用户名和初始密码是否正确
- 是否需要显式加 `--insecure`

### 仓库添加失败

最常见的问题不是 ArgoCD 本身，而是凭据不对、仓库地址不对、企业代理网络不通或 SSH 主机指纹未信任。

## 小结

完成安装与初始化后，ArgoCD 才算具备“可用控制平面”的最低条件。下一篇会进入它最核心的对象模型，也就是 `Application` 究竟描述了什么。
