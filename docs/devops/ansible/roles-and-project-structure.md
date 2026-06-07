---
title: Role 与项目结构
description: 用 Role、目录边界和变量层次把 Ansible 仓库从能跑演进到可协作、可复用。
sidebar_position: 7
slug: /devops/ansible/roles-and-project-structure/
---

# Role 与项目结构

## 为什么 Playbook 多起来之后一定会乱

当 Ansible 只管一两台机器时，很多结构问题还不明显。但一旦开始覆盖：

- 多类服务
- 多个环境
- 多位维护者

你很快就会遇到这些现象：

- 同样的任务在多个 playbook 里重复出现
- 变量命名风格不一致
- 配置模板到处散落
- 谁负责重启服务说不清楚

Role 的出现，就是为了把这些边界沉淀成可复用结构。

## 一个基础 Role 结构长什么样

```text
roles/
  nginx/
    defaults/
    files/
    handlers/
    tasks/
    templates/
    vars/
```

可以把它理解成：围绕某一个明确职责，把它需要的变量、任务、模板和 handler 放进一个有边界的单元里。

## `defaults` 和 `vars` 不要混着用

这是很多仓库后面会变乱的根源之一。

- `defaults`：更适合放可覆盖的默认值
- `vars`：更适合放不希望轻易改写的强约束变量

如果这两个边界不清，后面的人往往只会记住“改这里有用”，却不知道为什么变量会在这里生效。

## 怎样拆 task 文件更清楚

不要把所有任务都塞进一个巨大的 `tasks/main.yml`。更稳的方式通常是按职责拆分：

```yaml
# tasks/main.yml
- import_tasks: install.yml
- import_tasks: config.yml
- import_tasks: service.yml
```

这种拆法的好处是：

- 阅读路径清楚
- 调试时容易定位
- 未来增量改动不容易把主流程写坏

## 一个中小团队仓库可以怎么组织

一个比较实用的结构通常是：

```text
inventory/
group_vars/
host_vars/
roles/
playbooks/
```

这里最重要的不是目录名本身，而是让团队形成稳定约定：

- inventory 放哪里
- 变量怎么分层
- 通用能力抽成哪些 role
- 临时任务和正式 playbook 怎么区分

如果这些没有规则，Role 只会变成另一层更深的混乱。

## 小结

Role 的价值，不是把目录分得更细，而是把主机自动化边界拆清楚。下一篇会进入 Vault 与敏感信息管理，讲清楚团队在密码、密钥和敏感配置上该怎么建立基本治理。
