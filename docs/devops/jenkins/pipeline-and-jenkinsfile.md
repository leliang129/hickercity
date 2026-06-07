---
title: Pipeline 与 Jenkinsfile
description: 用 Jenkinsfile 把构建、测试和交付流程代码化，避免任务逻辑长期散落在网页配置里。
sidebar_position: 4
slug: /devops/jenkins/pipeline-and-jenkinsfile/
---

# Pipeline 与 Jenkinsfile

## 为什么 Pipeline 比 Freestyle 更适合长期维护

Freestyle 任务的优点是起步快，但随着流程复杂度增加，它的缺点也很明显：

- 配置分散在网页里
- 难以代码评审
- 复用成本高
- 多环境或多项目维护会迅速失控

Jenkinsfile 的核心价值，不只是“把配置写成代码”，而是让交付流程可以被版本化、评审和回溯。

## 一个最小 Jenkinsfile 长什么样

```groovy
pipeline {
  agent any
  stages {
    stage('Build') {
      steps {
        sh 'npm ci'
        sh 'npm run build'
      }
    }
  }
}
```

这里最重要的是三层边界：

- 在哪里执行
- 分成哪些阶段
- 每个阶段做哪些动作

先把这三层讲清楚，再谈高级语法才有意义。

## 阶段设计到底在保护什么

阶段的意义不是好看，而是把交付流程拆成可理解、可阻断、可定位的节点。通常更健康的顺序是：

- 先做轻量检查
- 再做构建
- 最后再做高风险步骤，例如发布或部署

这样做可以更早暴露失败，也更方便判断问题属于哪一段。

## Declarative 与 Scripted 的取舍

多数团队先用 Declarative Pipeline 更稳，因为：

- 结构更清楚
- 约束更多
- 新成员更容易读懂

Scripted Pipeline 更灵活，但如果团队还没有明确复用边界，过早追求灵活通常会把可读性拉低。

## 小结

Jenkinsfile 是把交付流程从网页配置拉回工程实践的关键一步。下一篇会进入 Agent、工具链与 Workspace，讲清楚流水线真正跑在哪里，以及执行环境为什么决定平台稳定性。
