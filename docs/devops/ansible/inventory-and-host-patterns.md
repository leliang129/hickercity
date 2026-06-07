---
title: Inventory 与主机模式
description: 组织主机分组、变量和执行范围，避免批量操作在错误目标上放大风险。
sidebar_position: 3
slug: /devops/ansible/inventory-and-host-patterns/
---

# Inventory 与主机模式

## 为什么 Inventory 设计决定了后面的风险

很多 Ansible 问题，表面上看像“模块没生效”或者“变量取错了”，本质上却是 inventory 设计太乱。因为 Ansible 的第一层风险，从来不是任务本身，而是**任务到底打到了谁**。

如果 inventory 只是一份没人维护的主机列表，后面会很快出现这些问题：

- 开发、测试、生产主机混在一起
- 同一台机器同时属于多个语义不清的组
- 变量覆盖关系没人说得清
- 想做灰度，却只能全量执行

所以 inventory 不只是“记录有哪些机器”，它更像自动化边界模型。

## Inventory 不只是主机列表

一个好的 inventory，至少要同时表达三件事：

- 主机是谁
- 主机属于哪些角色或环境
- 针对这些边界，变量该怎么继承

最常见的切分方式通常是：

- 按职责分组：`web`、`db`、`cache`
- 按环境分组：`dev`、`test`、`prod`
- 按区域或机房分组：`idc-a`、`idc-b`

关键不是分得越细越好，而是能让人快速判断某次执行的作用范围。

## 静态 Inventory 的一个基础示例

```ini
[web]
web-01 ansible_host=10.0.1.11
web-02 ansible_host=10.0.1.12

[db]
db-01 ansible_host=10.0.2.21

[prod:children]
web
db
```

这个示例表达的是：

- `web` 和 `db` 是职责组
- `prod` 是更高一层的环境组
- 同一套任务既可以只打 `web`，也可以打整个 `prod`

这种分层比简单把所有机器平铺到一个列表里更容易控制范围。

## group_vars、host_vars 和环境边界

变量组织通常和 inventory 一起设计。最常见的目录结构是：

```text
inventory/
  prod.ini
group_vars/
  web.yml
  db.yml
  prod.yml
host_vars/
  web-01.yml
```

这里的基本原则是：

- 共性配置优先放 `group_vars`
- 特殊主机再用 `host_vars`
- 环境差异要能一眼看出，不要把 `prod` 变量悄悄藏进业务组里

如果 `host_vars` 越写越多，通常说明你的分组方式开始失衡了。

## 主机模式与 `--limit` 为什么重要

很多事故不是因为 playbook 有 bug，而是因为执行范围太大。Ansible 的主机模式和 `--limit` 就是在控制这个风险：

```bash
ansible web -i inventory.ini -m ping
ansible prod -i inventory.ini -m shell -a "uptime"
ansible-playbook -i inventory.ini site.yml --limit web-01
```

其中 `--limit` 很关键，尤其适合这些场景：

- 先对单台机器试跑
- 先做小范围灰度
- 只对某个临时故障节点执行修复

如果你已经知道一次变更有风险，却还习惯直接打整个大组，这不是工具问题，而是执行习惯问题。

## 常见设计误区

### 误区一：按机器名堆起来就够了

不够。这样做的结果是能连上，但无法表达环境、职责和执行边界。

### 误区二：一个组同时承担职责和环境语义

例如 `prod-web-shanghai-blue` 这种名字看起来信息很多，实际却会让变量和选择逻辑越来越难读。职责、环境、区域最好分层表达。

### 误区三：变量覆盖关系不写规则

变量不是越灵活越好。没有清晰规则时，后面的人很容易只知道“改这里能生效”，却不知道为什么。

## 小结

Inventory 是 Ansible 批量操作的第一道边界。主机分组、变量继承和执行范围一旦设计清楚，后面的 playbook 和 role 才容易稳定。下一篇会进入 ad-hoc 命令与基础模块，先把一次性运维动作和模块边界建立起来。
