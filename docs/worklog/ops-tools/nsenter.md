---
title: nsenter 使用指南
description: 使用 nsenter 进入 Linux 命名空间调试容器与进程
sidebar_position: 2
---

## 什么是 nsenter

`nsenter` 是 Linux 下的一个命令行工具，用于**进入目标进程的命名空间（namespace）**。它允许你在不依赖 Docker、Podman 等容器运行时的情况下，直接进入容器内部执行命令。

### 为什么需要 nsenter

| 场景 | 说明 |
|------|------|
| 🔧 **容器无 shell** | 精简镜像（如 `scratch`、`distroless`）没有 `/bin/sh`，docker exec 无效 |
| 🚨 **容器崩溃** | 容器已停止但进程残留，docker exec 无法连接 |
| 🐛 **宿主机调试** | 从宿主机直接进入容器网络/挂载命名空间排查问题 |
| ⚡ **最小依赖** | 不依赖 Docker CLI，Linux 自带，紧急场景可用 |
| 🔐 **权限精细** | 可以只进入特定命名空间（仅网络、仅挂载等） |

---

## 基本语法

```bash
nsenter [选项] [命令 [参数...]]
```

### 常用选项

| 选项 | 别名 | 说明 |
|------|------|------|
| `--target <PID>` | `-t` | 目标进程 PID（**必填**） |
| `--mount` | `-m` | 进入挂载命名空间 |
| `--uts` | `-u` | 进入 UTS 命名空间（主机名） |
| `--ipc` | `-i` | 进入 IPC 命名空间 |
| `--net` | `-n` | 进入网络命名空间 |
| `--pid` | `-p` | 进入 PID 命名空间 |
| `--user` | `-U` | 进入用户命名空间 |
| `--cgroup` | `-C` | 进入 cgroup 命名空间 |
| `--all` | `-a` | 进入所有命名空间 |
| `--root` | `-R` | 设置根目录（配合 `-m` 使用） |
| `--wd` | `-w` | 设置工作目录 |

---

## 查找容器 PID

使用 nsenter 前，需要先获取容器内进程的 PID。

### 方法一：docker inspect

```bash
# 获取容器主进程 PID
docker inspect --format '{{.State.Pid}}' <容器名>

# 示例
docker inspect --format '{{.State.Pid}}' nginx
# 输出: 12345
```

### 方法二：docker top

```bash
docker top <容器名>

# 或结合 awk 直接取 PID
docker top nginx | awk 'NR>1 {print $2}' | head -1
```

### 方法三：crictl（Kubernetes containerd 环境）

```bash
# 列出 Pod 的容器 ID
crictl ps | grep <pod名>

# 获取容器内进程 PID
crictl inspect <container-id> | jq '.info.pid'
```

### 方法四：pgrep / ps（宿主机）

```bash
# 查找目标进程
ps aux | grep <进程关键字>

# 或使用 pgrep
pgrep -f nginx
```

---

## 实用示例

### 1. 进入容器执行命令（最常用）

```bash
# 一键进入容器
nsenter -t $(docker inspect --format '{{.State.Pid}}' nginx) -a /bin/bash

# 或将上面封装为函数
docker-enter() {
  local pid=$(docker inspect --format '{{.State.Pid}}' "$1")
  nsenter -t "$pid" -m -u -i -n -p /bin/bash
}

docker-enter nginx
```

### 2. 调试无 shell 的容器

```bash
# distroless 镜像没有 bash，但可以从宿主机进入其命名空间
PID=$(docker inspect --format '{{.State.Pid}}' my-distroless-app)

# 用宿主机的 bash 进入容器的文件系统
nsenter -t $PID -m -p /bin/bash

# 现在可以在容器文件系统内操作了
ls /
cat /etc/os-release 2>/dev/null || echo "可能没有此文件"
```

### 3. 仅进入网络命名空间调试

```bash
PID=$(docker inspect --format '{{.State.Pid}}' my-app)

# 只进入网络命名空间，使用宿主机其他环境
nsenter -t $PID -n

# 查看容器内的网络配置
ip addr
ss -tlnp
ip route
netstat -tlnp
```

### 4. 使用宿主机工具排查容器网络

```bash
# 场景：容器内没有 tcpdump，宿主机有
PID=$(docker inspect --format '{{.State.Pid}}' my-app)

# 在容器的网络空间中用宿主机 tcpdump 抓包
nsenter -t $PID -n tcpdump -i eth0 port 80
```

### 5. 挂载容器文件系统到宿主机

```bash
# 查看容器的挂载信息
cat /proc/<PID>/mounts

# 进入挂载命名空间后操作容器文件
PID=$(docker inspect --format '{{.State.Pid}}' my-container)
nsenter -t $PID -m cat /etc/hosts
```

### 6. 调试已停止但残留的容器

```bash
# 有时候 Docker 进程残留，容器已停但进程还在
ps aux | grep my-crashed-app

# 直接用 PID 进入
nsenter -t <残留PID> -a /bin/bash
```

### 7. Kubernetes 节点调试

```bash
# 在 K8s 节点上找到容器 PID
CONTAINER_ID=$(crictl ps | grep my-pod | awk '{print $1}')
PID=$(crictl inspect $CONTAINER_ID | jq '.info.pid')

# 进入容器命名空间
nsenter -t $PID -a /bin/bash
```

---

## 封装脚本

将以下脚本保存为 `/usr/local/bin/docker-nsenter`：

```bash
#!/bin/bash
# docker-nsenter — 使用 nsenter 进入 Docker 容器

set -euo pipefail

CONTAINER="$1"
SHELL="${2:-/bin/bash}"

if [ -z "$CONTAINER" ]; then
    echo "用法: docker-nsenter <容器名|容器ID> [shell路径]"
    echo "示例: docker-nsenter nginx"
    echo "示例: docker-nsenter nginx /bin/sh"
    exit 1
fi

PID=$(docker inspect --format '{{.State.Pid}}' "$CONTAINER" 2>/dev/null)

if [ -z "$PID" ] || [ "$PID" = "0" ]; then
    echo "❌ 容器 '$CONTAINER' 未运行或不存在"
    exit 1
fi

echo "🔗 进入容器 $CONTAINER（PID: $PID）..."
nsenter -t "$PID" -m -u -i -n -p "$SHELL"
```

赋予执行权限：

```bash
chmod +x /usr/local/bin/docker-nsenter
```

---

## docker exec 与 nsenter 对比

| 特性 | docker exec | nsenter |
|------|-------------|---------|
| 依赖 | 需要 Docker 守护进程 | 仅需 Linux 内核支持 |
| 目标 | 运行的容器 | 任意进程 PID |
| shell 要求 | 容器内需有 shell | 使用宿主机 shell |
| 停止容器 | ❌ 不可用 | ✅ 残留进程可用 |
| 权限控制 | Docker 组权限 | 需 root 或 CAP_SYS_ADMIN |
| 命名空间选择 | 全部或通过参数 | 精确控制进入哪些空间 |
| 易用性 | 简单友好 | 需要理解 Linux 命名空间 |

---

## 常见问题

### 1. 权限不足

```bash
# nsenter 需要 root 权限
sudo nsenter -t $PID -a /bin/bash

# 或通过 capabilities
sudo setcap cap_sys_admin+eip /usr/bin/nsenter
```

### 2. 进入后环境变量缺失

```bash
# 手工加载容器的环境变量
export $(cat /proc/$PID/environ | xargs -0)
```

### 3. 文件系统看起来没变

单独使用 `-m` 不会自动切换根目录，需要显式指定：

```bash
# 完整切换文件系统根目录
nsenter -t $PID -m -p chroot /proc/$PID/root /bin/bash

# 或等价写法
nsenter -t $PID -m -R /proc/$PID/root -p /bin/bash
```

### 4. systemd-nspawn 容器

```bash
# systemd 管理的容器可以用 machinectl
machinectl list
machinectl shell my-container

# 或用 nsenter 直接操作
nsenter -t $(machinectl show --property=Leader my-container | cut -d= -f2) -a
```

---

## 安全注意事项

:::caution
`nsenter` 允许绕过容器的安全隔离机制，使用时请注意：

- 🛡️ **权限控制** — 仅授权管理员使用，限制 sudo 访问
- 📋 **操作审计** — 生产环境操作应记录日志
- ⚠️ **风险意识** — 进入命名空间后可直接修改容器文件系统和网络
- 🔒 **最小权限** — 按需进入单一命名空间，避免使用 `-a`
:::

---

## 参考链接

- [nsenter 手册页](https://man7.org/linux/man-pages/man1/nsenter.1.html)
- [Linux Namespaces 概述](https://man7.org/linux/man-pages/man7/namespaces.7.html)
- [Docker 底层技术剖析](https://docs.docker.com/engine/security/security/)
