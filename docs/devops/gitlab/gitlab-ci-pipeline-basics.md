---
title: GitLab CI 与流水线基础
description: 理解 GitLab CI 的执行模型、阶段设计和基本门禁思路，避免把流水线写成难维护脚本集合。
sidebar_position: 6
slug: /devops/gitlab/gitlab-ci-pipeline-basics/
---

# GitLab CI 与流水线基础

## 为什么很多流水线越写越难维护

GitLab CI 的问题很多时候不在语法，而在设计方式。常见症状包括：

- 所有逻辑都堆在一个 job 里
- 分支规则越来越多，没人能解释
- 环境变量和脚本耦合得很深
- 失败后不知道该看配置、Runner 还是代码本身

所以学习 `.gitlab-ci.yml`，重点不是把关键字背下来，而是理解它的执行模型。

## GitLab CI 的最小执行模型

一个非常基础的流水线通常长这样：

```yaml
stages:
  - test
  - build

unit_test:
  stage: test
  script:
    - npm ci
    - npm test

build_image:
  stage: build
  script:
    - docker build -t example/app:$CI_COMMIT_SHA .
```

这里最重要的是三层结构：

- 流水线由多个 `job` 组成
- job 被放到不同 `stage`
- job 最终由 Runner 执行

如果你把这些层次混成一团，后面就很难拆责任和定位失败点。

## 阶段设计到底在保护什么

阶段的意义不是排版整齐，而是尽早失败、尽早阻断。一个更健康的顺序通常是：

- 先跑轻量检查
- 再跑构建
- 最后才跑需要更多资源或更高风险的动作

这样做可以降低资源浪费，也能让失败信号更清楚。

## `rules`、触发条件和分支边界

GitLab CI 很灵活，但灵活也意味着容易写乱。最常见的问题是：

- 不同分支触发逻辑层层叠加
- MR 和 push 触发规则互相打架
- 临时条件越加越多

所以实践上最好先明确：

- 哪些 job 是所有变更都要跑的
- 哪些只在 MR 跑
- 哪些只在主干或 tag 跑

如果这一层不清楚，流水线行为就很难预测。

## 小结

GitLab CI 的关键不在于语法数量，而在于把验证、构建和交付动作拆成可理解的执行模型。下一篇会进入 Runner、变量与制品管理，讲清楚 job 真正跑在哪里、依赖怎么传递、环境如何治理。
