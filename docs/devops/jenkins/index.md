---
title: Jenkins 学习地图
description: 从控制器、Pipeline 到 Agent、共享库与治理，系统梳理 Jenkins 在持续集成与交付链路中的核心实践。
sidebar_label: Jenkins
sidebar_position: 1
slug: /devops/jenkins/
---

# Jenkins 学习地图

Jenkins 最容易被误解成“一个能跑构建脚本的网页工具”。它当然能做这件事，但如果只停留在这个层面，Jenkins 很快就会变成一个高权限、难维护、难审计的中央脚本执行器。Jenkins 真正的价值，在于它能把构建、测试、制品处理、参数化执行和跨系统流水线编排组织成一套可复用的持续交付平台。

如果你正在遇到下面这些情况，这组文档就是为你准备的：

- Jenkins 已经在跑，但任务数量一多就越来越难维护
- Pipeline 很多，`Jenkinsfile` 和脚本到处重复
- Agent、凭据、工具链和插件边界越来越乱
- 想把 Jenkins 从“构建机入口”升级成“可治理的交付控制面”

## 这组系列会覆盖什么

- Jenkins 在交付链路中的角色，以及它和 GitLab CI、Ansible、制品仓库的分工
- 控制器、Agent、Job、Pipeline、Workspace 和凭据模型
- Jenkins 安装初始化、最小可用配置与基础安全边界
- Declarative Pipeline、`Jenkinsfile` 和阶段设计方法
- Agent、工具链、Workspace 与执行环境治理
- Shared Library、复用方式和仓库结构
- 凭据、参数化执行和发布输入控制
- 插件、控制器治理、备份升级和常见故障排查

## 推荐阅读顺序

1. [Jenkins 与持续交付入门](/devops/jenkins/getting-started/)
2. [安装与初始化](/devops/jenkins/installation-and-bootstrap/)
3. [Pipeline 与 Jenkinsfile](/devops/jenkins/pipeline-and-jenkinsfile/)
4. [Agent、工具链与 Workspace](/devops/jenkins/agents-tools-and-workspace/)
5. [共享库与流水线复用](/devops/jenkins/shared-library-and-reuse/)
6. [凭据与参数化执行](/devops/jenkins/credentials-and-parameterization/)
7. [插件与控制器治理](/devops/jenkins/plugin-and-controller-governance/)
8. [运维与故障排查](/devops/jenkins/operations-and-troubleshooting/)
9. [端到端流水线案例](/devops/jenkins/end-to-end-pipeline-case/)

## 怎么读更有效

如果你是第一次系统整理 Jenkins，建议先读前四篇，把控制器、Agent、Pipeline 和执行环境的基本盘搭起来，再进入共享库、凭据和治理。

如果你已经在用 Jenkins，但流水线越来越难维护，优先看：

- [Pipeline 与 Jenkinsfile](/devops/jenkins/pipeline-and-jenkinsfile/)
- [Agent、工具链与 Workspace](/devops/jenkins/agents-tools-and-workspace/)
- [共享库与流水线复用](/devops/jenkins/shared-library-and-reuse/)

如果你更关心平台治理和稳定性，重点看：

- [凭据与参数化执行](/devops/jenkins/credentials-and-parameterization/)
- [插件与控制器治理](/devops/jenkins/plugin-and-controller-governance/)
- [运维与故障排查](/devops/jenkins/operations-and-troubleshooting/)

## 学完之后应该能做到什么

完成这组文档后，你应该可以独立回答下面这些问题：

- Jenkins 到底适合承接什么类型的交付编排
- 为什么控制器、Agent 和 Workspace 的边界会直接影响平台稳定性
- 怎样把 `Jenkinsfile` 从“能跑”整理成“可复用、可维护”
- 为什么共享库、凭据和插件治理是 Jenkins 长期可用的关键
- 平台升级、插件变更和流水线失败应该从哪里开始排查

## 开始阅读

从 [Jenkins 与持续交付入门](/devops/jenkins/getting-started/) 开始，先把它在持续集成和交付链路中的角色理清楚，再进入安装、Pipeline 和平台治理。
