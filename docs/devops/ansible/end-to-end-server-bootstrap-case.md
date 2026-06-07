---
title: 端到端主机初始化案例
description: 用一个 Linux 主机初始化案例把 inventory、playbook、role、模板、handler 和 Vault 串成一条可执行路径。
sidebar_position: 10
slug: /devops/ansible/end-to-end-server-bootstrap-case/
---

# 端到端主机初始化案例

## 场景定义

假设你要初始化一组新的 Linux Web 主机，目标不是“把命令跑一遍”，而是把这些机器收敛到可长期维护的基线状态。最小目标包括：

- 建立 Inventory 和环境分组
- 安装基础软件包
- 创建部署用户和目录
- 下发应用或代理配置
- 用 handler 控制服务重启
- 把敏感变量单独管理

这个案例不是为了展示 Ansible 所有语法，而是为了把前面几篇文章的边界串起来。

## 目标目录结构

```text
inventory/
  prod.ini
group_vars/
  web.yml
  prod/
    vault.yml
roles/
  nginx/
    tasks/
    handlers/
    templates/
site.yml
```

这个结构表达的是：

- 主机和环境边界由 inventory 决定
- 普通变量和敏感变量分层放置
- 服务能力用 role 收敛
- 整体执行入口由 `site.yml` 统一组织

## 第一步：准备 Inventory 和变量

一个最小 inventory 可能长这样：

```ini
[web]
web-01 ansible_host=10.0.1.11
web-02 ansible_host=10.0.1.12

[prod:children]
web
```

`group_vars/web.yml` 里可以放这类常规变量：

```yaml
nginx_listen_port: 80
deploy_user: deploy
app_root: /srv/example
```

这一步的目标不是把所有东西一次定义完，而是先让机器、职责和环境边界可读。

## 第二步：用 Role 安装基础组件

`roles/nginx/tasks/main.yml` 可以先从很小的范围开始：

```yaml
- name: Install nginx
  package:
    name: nginx
    state: present

- name: Ensure app directory exists
  file:
    path: "{{ app_root }}"
    state: directory
    owner: "{{ deploy_user }}"
    group: "{{ deploy_user }}"
    mode: "0755"
```

关键不在于任务数量，而在于这个 role 是否只承担一类明确职责。

## 第三步：下发配置并通过 Handler 控制重启

配置任务：

```yaml
- name: Render nginx config
  template:
    src: nginx.conf.j2
    dest: /etc/nginx/nginx.conf
  notify: Restart nginx
```

对应的 handler：

```yaml
- name: Restart nginx
  service:
    name: nginx
    state: restarted
```

这里真正重要的是：配置变化和服务重启被拆开管理，执行结果更容易判断。

## 第四步：处理敏感信息

如果某些配置依赖认证信息，例如上游私有仓库 token 或应用密钥，就不要把它们直接写进普通变量文件。更合理的方式是：

- 普通参数放 `group_vars`
- 敏感值放 Vault 文件
- 执行时明确凭据注入方式

这样做的重点不是“看起来更专业”，而是避免后面仓库协作时把敏感信息和普通配置混成一层。

## 第五步：执行、验证和回滚意识

第一次执行时，通常不要直接全量跑：

```bash
ansible-playbook -i inventory/prod.ini site.yml --check --diff --limit web-01
ansible-playbook -i inventory/prod.ini site.yml --limit web-01
ansible-playbook -i inventory/prod.ini site.yml --limit web
```

这个顺序体现的是：

- 先看改单机会发生什么
- 再对单机真实执行
- 最后再扩到主机组

这类渐进式执行习惯，比“工具本身多高级”更能决定上线风险。

## 小结

端到端案例的意义，不是把目录摆出来，而是把 Inventory、变量、Role、模板、Handler 和 Vault 串成一条能实际落地的主机自动化链路。做到这一点后，Ansible 才算真正从“会写命令”进入“会做可维护自动化”。
