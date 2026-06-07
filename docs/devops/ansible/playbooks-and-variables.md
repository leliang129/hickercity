---
title: Playbook 与变量组织
description: 把一次性命令沉淀成可读、可维护、可选择性执行的 Ansible 任务编排。
sidebar_position: 5
slug: /devops/ansible/playbooks-and-variables/
---

# Playbook 与变量组织

## 为什么“能跑”不等于“可维护”

很多 Ansible 仓库一开始都能跑，但过一阵子就会变得很难改。原因通常不是 YAML 本身，而是这些问题：

- 任务顺序靠猜
- 变量来源过多
- 条件和循环散在各处
- 临时需求直接堆进主流程

所以 playbook 的目标，不只是把任务串起来，更是把执行顺序、目标范围和变量边界讲清楚。

## 一个最小 Playbook 示例

```yaml
- hosts: web
  become: true
  tasks:
    - name: Install nginx
      package:
        name: nginx
        state: present
```

这个例子已经说明了一个 playbook 最基本的三层结构：

- 打哪些主机
- 是否需要提权
- 在这些主机上执行哪些任务

如果你连这三层边界都没固定住，后面越写只会越难维护。

## 变量从哪里来

Ansible 变量来源很多，但真正落地时，重点不是把所有优先级背下来，而是建立团队规则。通常至少会遇到这些来源：

- `inventory` 中的主机变量
- `group_vars`
- `host_vars`
- playbook 内部变量
- 命令行 `-e`

实践上更重要的是：

- 常规环境配置放 `group_vars`
- 个别机器差异放 `host_vars`
- 临时覆盖要谨慎使用 `-e`

如果一个仓库越来越依赖命令行注入变量，通常说明静态结构已经不够清楚。

## `when`、`loop`、`tags` 怎么用才不乱

这三种能力都很常用，但也很容易把 playbook 写乱。

### 条件执行

```yaml
- name: Install nginx on Debian family
  package:
    name: nginx
    state: present
  when: ansible_os_family == "Debian"
```

条件的关键不是会不会写，而是不要让同一条流程埋太多分支逻辑。

### 循环

```yaml
- name: Create application directories
  file:
    path: "{{ item }}"
    state: directory
    mode: "0755"
  loop:
    - /data/app
    - /data/logs
```

循环适合表达结构化重复，不适合把几十种不相关动作塞进一个任务。

### 标签

标签很适合做按需执行：

```yaml
- name: Render nginx config
  template:
    src: nginx.conf.j2
    dest: /etc/nginx/nginx.conf
  tags:
    - nginx
    - config
```

但如果标签体系没有规则，最后只会变成另一个难以理解的执行入口。

## Playbook 可读性的关键

一个可维护的 playbook，通常会做到这些事：

- 任务名能说明目的，不只是描述动作
- 同一类逻辑保持顺序一致
- 变量来源尽量稳定
- 环境差异有明确位置，不靠临时覆盖到处补

你需要优化的不是 YAML 长度，而是别人拿到这份 playbook 后，能不能判断：

- 它会改什么
- 它会打到谁
- 它失败时该看哪里

## 小结

Playbook 是把零散操作变成可维护自动化的第一步，但真正决定长期质量的，往往是变量边界和流程可读性。下一篇会进入模板、handler 与幂等性，讲清楚配置下发和服务重启为什么必须被谨慎组织。
