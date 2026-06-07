---
title: 运维与故障排查
description: 从 SSH、提权、变量、facts 到 dry-run 结果，建立 Ansible 执行失败时的分层排查视角。
sidebar_position: 9
slug: /devops/ansible/operations-and-troubleshooting/
---

# 运维与故障排查

## 为什么 Ansible 出错时不能只看最后一行红字

很多人看 Ansible 报错，只盯着最后一行失败提示。但 Ansible 的问题经常来自不同层次：

- 连不上主机
- 连上了但提不了权
- 提权成功但环境不一致
- 变量解析不符合预期
- 模块执行没错，但业务服务状态仍然不对

如果不先分层，排障就会陷入“把 playbook 反复跑几次看看”这种低效方式。

## 先分清是哪一层的问题

遇到问题时，先判断大类：

- 连接层：SSH、端口、账号、密钥
- 权限层：`become`、sudo 权限、命令路径
- 环境层：Python、软件包管理器、facts
- 目标层：Inventory 和 `--limit` 是否正确
- 逻辑层：变量、条件、模板、handler 是否符合预期

这个顺序很重要。不要在连接都没通的时候就急着怀疑模板。

## 连接、提权和 Python 运行时问题

最常见的第一批检查通常是：

```bash
ansible web -i inventory.ini -m ping
ansible web -i inventory.ini -b -m ping
ansible web -i inventory.ini -m setup
```

它们分别在验证：

- 基础连通性
- 提权后是否可执行
- facts 和 Python 环境是否正常

如果 `ping` 都不稳定，后面的大部分自动化结果都不值得信任。

## Inventory 和变量为什么经常把人带偏

很多“模块异常”最后查出来其实是：

- 打到了错误主机组
- 变量从别的地方覆盖了
- `--limit` 没有按预期生效
- 以为是 `prod`，实际用了 `test` inventory

所以排障时要同时确认：

- 当前 inventory 是哪份
- 目标主机集合是谁
- 当前变量到底从哪里来

## check mode 和 diff mode 能帮你什么，不能帮你什么

```bash
ansible-playbook -i inventory.ini site.yml --check --diff --limit web-01
```

这组参数很适合做这些事：

- 先看本次会改哪些内容
- 先在单机上评估变更范围
- 先确认模板渲染方向是否合理

但也要清楚它的边界：

- 不是所有模块都完整支持 check mode
- 某些运行时结果只有真实执行后才能验证
- “显示无变更”不等于业务一定正常

所以 dry-run 是很有价值的风险降低手段，但不是正确性的最终证明。

## 常见故障场景

### 场景一：任务成功，但服务没起来

先区分是：

- 包装好了但配置错了
- handler 没触发
- 服务本身启动失败

### 场景二：同一个 playbook 在不同机器结果不同

优先检查：

- 发行版差异
- 软件源差异
- 变量覆盖差异
- 机器历史漂移

### 场景三：每次都显示 changed

这通常意味着幂等性设计有问题，或者你用了不稳定的 shell 逻辑。

## 小结

Ansible 排障最重要的不是记更多命令，而是先把问题归到正确层次。下一篇会用一个端到端主机初始化案例，把 inventory、role、模板、handler 和 Vault 串成一条完整落地路径。
