---
title: Ad-hoc 命令与基础模块
description: 用一次性命令和常用模块完成主机探测、文件分发、服务控制与基础批量操作。
sidebar_position: 4
slug: /devops/ansible/ad-hoc-and-basic-modules/
---

# Ad-hoc 命令与基础模块

## 什么时候应该先用 Ad-hoc

Ad-hoc 命令适合这些场景：

- 连通性检查
- 一次性状态查询
- 小范围试探性操作
- 在写 playbook 前先验证模块行为

它适合“先确认问题和目标”，不适合长期承载复杂流程。因为当一组命令需要被重复执行、组合执行、按环境区分执行时，它就已经开始逼近 playbook 的边界了。

## 第一批最常用的模块

刚开始最值得熟悉的不是模块数量，而是模块边界。下面这些已经覆盖了大量日常主机运维动作：

```bash
ansible web -i inventory.ini -m ping
ansible web -i inventory.ini -b -m package -a "name=nginx state=present"
ansible web -i inventory.ini -b -m service -a "name=nginx state=started enabled=true"
ansible web -i inventory.ini -m copy -a "src=motd dest=/tmp/motd"
ansible web -i inventory.ini -b -m user -a "name=deploy shell=/bin/bash"
```

值得先记住的模块包括：

- `ping`：连通性和基础可执行性检查
- `package`：跨发行版的包管理抽象
- `service`：服务状态控制
- `copy`：文件分发
- `file`：目录、权限、软链等文件属性管理
- `user`：用户管理
- `command`：执行命令，但不经过 shell
- `shell`：需要 shell 特性的命令执行

## `command`、`shell` 和模块边界

很多人一上来就习惯 `shell`，因为最直接。但从长期维护看，模块通常更稳：

- 模块更接近“我要什么状态”
- shell 更接近“我要执行什么命令”

举个例子，安装 Nginx 时：

- 用 `package`，你表达的是“确保 nginx 已安装”
- 用 `shell: yum install -y nginx`，你表达的是“执行一条安装命令”

前者更容易复跑、更容易检查状态，也更容易跨环境迁移。只有当模块表达不了你的意图时，再退回 `command` 或 `shell`。

## 一些常见批量操作场景

### 探测所有 Web 节点是否在线

```bash
ansible web -i inventory.ini -m ping
```

### 批量查看磁盘空间

```bash
ansible prod -i inventory.ini -m command -a "df -h"
```

### 批量确保一个目录存在

```bash
ansible web -i inventory.ini -b -m file -a "path=/data/app state=directory owner=deploy group=deploy mode=0755"
```

### 小范围重启某类服务

```bash
ansible web -i inventory.ini -b -m service -a "name=nginx state=restarted" --limit web-01
```

最后这个例子里，真正重要的不是重启语法，而是你先把范围缩到了单机。

## 小结

Ad-hoc 命令最适合做探测、验证和一次性动作，模块则是把主机状态表达清楚的基础积木。下一篇会进入 playbook 与变量组织，开始把零散动作沉淀成可持续维护的执行流程。
