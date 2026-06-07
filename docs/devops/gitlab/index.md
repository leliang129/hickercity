---
title: GitLab 学习地图
description: 从仓库协作到 CI 流水线与权限治理，系统梳理 GitLab 在团队交付链路中的核心实践。
sidebar_label: GitLab
sidebar_position: 1
slug: /devops/gitlab/
---

# GitLab 学习地图

很多团队第一次接触 GitLab，是因为“公司代码都放这里”。但如果只把它理解成代码托管平台，就会低估它在协作、审计、CI、权限和交付节奏上的真实作用。GitLab 真正重要的地方，不只是存代码，而是把“谁改了什么、如何评审、如何验证、如何交付”这些动作拉回到同一条工程链路里。

如果你正在遇到下面这些情况，这组文档就是为你准备的：

- 仓库越来越多，但分支模型和权限边界越来越混乱
- Merge Request 很频繁，但评审标准、合入策略和回滚意识不稳定
- 已经在用 GitLab CI，但 pipeline 越写越长、变量和 Runner 越来越难管
- 想把代码仓库从“文件存储位置”变成“交付治理入口”

## 这组系列会覆盖什么

- GitLab 在团队协作链路中的角色，以及它和 Jenkins、制品仓库、部署系统的分工
- GitLab 自建实例的安装方式、初始化步骤和最小可用平台边界
- 仓库组织、分支策略、保护分支和发布节奏设计
- Merge Request、评审流程、审批规则和合入质量控制
- GitLab CI 的基本执行模型、阶段设计和失败定位方式
- Runner、变量、Artifacts、Caches 和执行环境治理
- 项目权限、成员角色、Group 结构和审计边界
- 常见的 CI 故障、Runner 异常和仓库治理问题

## 推荐阅读顺序

1. [GitLab 与团队协作入门](/devops/gitlab/getting-started/)
2. [安装与初始化](/devops/gitlab/installation-and-bootstrap/)
3. [仓库组织与分支策略](/devops/gitlab/repository-and-branch-strategy/)
4. [Merge Request 与代码评审](/devops/gitlab/merge-request-and-code-review/)
5. [GitLab CI 与流水线基础](/devops/gitlab/gitlab-ci-pipeline-basics/)
6. [Runner、变量与制品管理](/devops/gitlab/runners-variables-and-artifacts/)
7. [权限治理与项目管理](/devops/gitlab/permissions-and-project-governance/)
8. [运维与故障排查](/devops/gitlab/operations-and-troubleshooting/)
9. [端到端交付案例](/devops/gitlab/end-to-end-delivery-case/)

## 怎么读更有效

如果你是第一次系统整理 GitLab，建议按顺序先读前六篇，把协作模型、平台初始化、MR 和 CI 基本盘建立起来，再进入权限和运维治理。

如果你已经在用 GitLab，但流程越来越乱，优先看：

- [仓库组织与分支策略](/devops/gitlab/repository-and-branch-strategy/)
- [Merge Request 与代码评审](/devops/gitlab/merge-request-and-code-review/)
- [权限治理与项目管理](/devops/gitlab/permissions-and-project-governance/)

如果你更关心 CI 稳定性和执行环境，重点看：

- [GitLab CI 与流水线基础](/devops/gitlab/gitlab-ci-pipeline-basics/)
- [Runner、变量与制品管理](/devops/gitlab/runners-variables-and-artifacts/)
- [运维与故障排查](/devops/gitlab/operations-and-troubleshooting/)

## 学完之后应该能做到什么

完成这组文档后，你应该可以独立回答下面这些问题：

- GitLab 应该怎样承接团队的仓库、评审和流水线治理
- 为什么分支策略和保护分支会直接影响交付风险
- MR 到底该承担代码讨论、质量门禁和审计中的哪些职责
- GitLab CI 的变量、Artifacts 和 Runner 应该怎样设计才不至于失控
- 权限、Group 和项目边界应该怎样组织才方便协作又可审计

## 开始阅读

从 [GitLab 与团队协作入门](/devops/gitlab/getting-started/) 开始，先把它在协作与交付链路中的角色理清楚，再进入安装初始化、分支策略、MR 和 CI。
