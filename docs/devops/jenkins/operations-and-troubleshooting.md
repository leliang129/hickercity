---
title: 运维与故障排查
description: 从控制器、Agent、Workspace、凭据到插件依赖，建立 Jenkins 异常时的分层排查视角。
sidebar_position: 9
slug: /devops/jenkins/operations-and-troubleshooting/
---

# 运维与故障排查

## 为什么 Jenkins 问题不能只看控制台日志最后几行

很多 Jenkins 异常，表面上看像某条 shell 命令失败，但实际根因可能在更早的层次：

- Job 没被正确调度
- Agent 环境不一致
- Workspace 污染
- 凭据注入失败
- 插件行为变化

如果只盯着控制台输出最后一段，常常会错过真正的根因。

## 先分清是哪一层的问题

遇到问题时，先判断大类：

- 控制器层：队列、配置、插件、系统负载
- Agent 层：连通性、标签、工具链、权限
- Pipeline 层：阶段逻辑、条件、参数
- Workspace 层：残留文件、缓存、磁盘
- 凭据层：作用域、注入方式、权限

先把问题归层，再决定是改 Jenkinsfile、改节点环境，还是改平台配置。

## Agent 和 Workspace 经常是高频问题源

常见现象包括：

- 同一流水线在一个 Agent 成功、另一个失败
- 清理 Workspace 后问题消失
- 同样的代码在新节点和旧节点表现不同

这类问题说明你需要先回到执行环境，而不是一味修改业务脚本。

## 插件和升级带来的隐性变化

Jenkins 平台上的很多故障都发生在：

- 插件升级后
- 新增插件后
- 控制器迁移后

这时如果没有变更记录和恢复路径，排查就会很痛苦。

## 小结

Jenkins 排障的重点，不是记住更多零散命令，而是把问题归到控制器、Agent、Workspace、Pipeline 或凭据这一类正确层次。下一篇会用一个端到端流水线案例，把前面的能力串成完整交付路径。
