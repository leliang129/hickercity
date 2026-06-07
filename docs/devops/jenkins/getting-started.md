---
title: Jenkins 与持续交付入门
description: 理解 Jenkins 的控制器、Agent、Pipeline 与交付编排边界。
sidebar_position: 2
slug: /devops/jenkins/getting-started/
---

# Jenkins 与持续交付入门

## 为什么很多团队把 Jenkins 用成了中央脚本机

Jenkins 很容易起步，因为你很快就能新建一个任务、填几条命令、点一下构建按钮，然后看到结果。但这也是它最危险的地方。很多团队早期积累下来的 Jenkins，最后会变成：

- 大量不可复用的 freestyle 任务
- 高权限的构建节点
- 分散在不同 job 里的脚本逻辑
- 谁也说不清的凭据和参数

真正的问题不是 Jenkins 能不能跑，而是它是否还能被团队持续治理。

## Jenkins 在链路里负责什么

把边界分清楚：

- `GitLab` 或其他代码平台负责变更入口和基础协作
- `Jenkins` 负责复杂流水线编排、跨系统步骤串联和参数化交付
- `Ansible` 负责主机侧自动化和配置收敛
- `ArgoCD` 负责 Kubernetes 场景下的状态同步

Jenkins 最适合的场景，通常是“需要把多个构建、测试、制品、审批或部署步骤组织成一条可执行流水线”。

## 先把几个核心概念理顺

至少要先理清这些概念：

- `Controller`：Jenkins 控制器，负责调度、配置和状态管理
- `Agent`：实际执行流水线步骤的节点
- `Job`：一个构建任务入口
- `Pipeline`：以代码形式描述的流水线
- `Workspace`：构建时使用的工作目录
- `Credentials`：构建和部署需要的凭据

这里最关键的认知是：**Jenkins 不是单机工具，而是一个执行控制面**。如果控制器、Agent 和凭据边界不清，平台风险会迅速放大。

## 一个最小可用的 Pipeline 认知

一个很小的 Declarative Pipeline 例子：

```groovy
pipeline {
  agent any
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh 'npm test'
      }
    }
  }
}
```

这个例子至少表达了三件事：

- 流水线在什么节点跑
- 流程有哪些阶段
- 每个阶段执行哪些步骤

理解这三层，比先记住多少 Jenkins UI 按钮更重要。

## Jenkins 不擅长解决什么

Jenkins 很强，但也不适合所有问题。它通常不应该承担：

- 持续状态同步型运行时控制
- 大规模主机配置收敛
- 云资源基础设施建模

如果团队把所有自动化都塞进 Jenkins，最后常见的结果是平台越来越重，故障定位越来越慢。

## 小结

Jenkins 的价值不在于“能触发构建”，而在于把复杂交付步骤组织成可复用、可治理的执行平台。下一篇会进入安装与初始化，先把一个最小可用的 Jenkins 平台边界讲清楚。
