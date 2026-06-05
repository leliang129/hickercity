---
title: 容器基础操作
description: Docker 容器的完整生命周期管理——创建运行、查看状态、停止删除、日志调试与资源监控。
sidebar_label: 容器基础操作
sidebar_position: 3
slug: /cloud-native/docker/container-commands/
---

# 容器基础操作

## 容器生命周期

一个容器的典型生命周期：

```
创建（create）→ 启动（start）→ 运行中（running）→ 停止（stop）→ 删除（rm）
                         ↓
                     暂停/恢复（pause/unpause）
                         ↓
                     重启（restart）
```

---

## 创建并启动容器

### docker run — 最核心的命令

```bash
# 最简单的运行方式
docker run nginx:alpine

# 后台运行（detached 模式）
docker run -d nginx:alpine

# 映射端口（宿主机:容器）
docker run -d -p 8080:80 nginx:alpine

# 挂载数据卷
docker run -d -v my-data:/data my-app

# 绑定挂载宿主机目录
docker run -d -v $(pwd)/config:/app/config:ro my-app

# 设置环境变量
docker run -d -e NODE_ENV=production -e DB_HOST=db my-app

# 限制内存和 CPU
docker run -d -m 512m --cpus 1.5 my-app

# 指定容器名称
docker run -d --name my-nginx nginx:alpine

# 加入网络
docker run -d --network my-net my-app

# 自动重启
docker run -d --restart unless-stopped my-app

# 指定用户运行
docker run -d --user 1000:1000 my-app

# 交互式运行（进入容器 shell）
docker run -it alpine sh

# 运行并自动删除（适合临时任务）
docker run --rm alpine echo "Hello"

# 后台运行 + 端口 + 命名 + 重启 —— 最常用的组合
docker run -d -p 3000:3000 --name my-app --restart unless-stopped my-app:latest
```

### docker run 的完整参数

| 参数 | 简写 | 作用 |
|------|------|------|
| `--detach` | `-d` | 后台运行 |
| `--publish` | `-p` | 端口映射 `宿主机:容器` |
| `--publish-all` | `-P` | 随机映射所有暴露的端口 |
| `--volume` | `-v` | 挂载卷或目录 |
| `--env` | `-e` | 设置环境变量 |
| `--env-file` | — | 从文件加载环境变量 |
| `--name` | — | 指定容器名称 |
| `--network` | — | 加入网络 |
| `--restart` | — | 重启策略 |
| `--memory` / `--cpus` | `-m` | 资源限制 |
| `--user` | — | 运行用户 |
| `--rm` | — | 退出时自动删除 |
| `--interactive` | `-i` | 保持 STDIN 开放 |
| `--tty` | `-t` | 分配伪终端 |
| `--workdir` | `-w` | 指定工作目录 |
| `--entrypoint` | — | 覆盖镜像的 ENTRYPOINT |
| `--add-host` | — | 添加 hosts 映射 |
| `--label` | `-l` | 添加元数据标签 |

### docker create — 只创建不启动

```bash
# 创建容器但不启动
docker create --name my-nginx nginx:alpine

# 之后手动启动
docker start my-nginx
```

`docker create` 和 `docker run` 参数相同，区别在于 `create` 不立即启动，适合预配置后统一启动。

---

## 列出容器

```bash
# 列出运行中的容器
docker ps

# 列出所有容器（含已停止的）
docker ps -a

# 列出最近创建的 N 个容器
docker ps -a -n 5

# 仅列出容器 ID
docker ps -a -q

# 按状态过滤
docker ps --filter status=running
docker ps --filter status=exited
docker ps --filter status=created

# 按名称过滤
docker ps --filter name=my-app

# 自定义输出格式
docker ps --format "table {{.ID}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"

# 显示容器大小
docker ps -s
```

`docker ps` 输出字段：

| 字段 | 说明 |
|------|------|
| `CONTAINER ID` | 容器唯一 ID（12 位十六进制） |
| `IMAGE` | 创建容器的镜像 |
| `COMMAND` | 容器启动时执行的命令 |
| `CREATED` | 创建时间 |
| `STATUS` | 当前状态（Up / Exited / Paused） |
| `PORTS` | 端口映射信息 |
| `NAMES` | 容器名称 |

---

## 停止与启动容器

```bash
# 停止一个容器（发送 SIGTERM，10 秒后 SIGKILL）
docker stop my-nginx

# 指定停止前等待时间（秒）
docker stop --time 30 my-nginx

# 强制停止（立即 SIGKILL）
docker kill my-nginx

# 启动已停止的容器
docker start my-nginx

# 重启（stop + start）
docker restart my-nginx

# 暂停（冻结进程）
docker pause my-nginx

# 恢复暂停的容器
docker unpause my-nginx
```

### stop vs kill

| 命令 | 信号 | 行为 |
|------|------|------|
| `docker stop` | SIGTERM → 等待 → SIGKILL | 优雅停止，给进程清理时间 |
| `docker kill` | SIGKILL（或指定信号） | 立即终止 |

```bash
# 发送自定义信号
docker kill -s HUP my-nginx
```

---

## 删除容器

```bash
# 删除已停止的容器
docker rm my-nginx

# 强制删除运行中的容器
docker rm -f my-nginx

# 删除多个容器
docker rm container1 container2 container3

# 删除所有已停止的容器
docker container prune

# 删除所有容器（阿里云系常用，含运行的）
docker rm -f $(docker ps -aq)

# 清理所有已退出的容器
docker container prune --filter until=24h
```

容器被删除后，其数据写入层（可写层）也一并丢失。需要持久化的数据请使用数据卷。

---

## 进入容器

### docker exec — 在运行容器中执行命令

```bash
# 进入容器的 shell
docker exec -it my-nginx sh

# 执行一条命令
docker exec my-nginx cat /etc/nginx/nginx.conf

# 以 root 用户执行（容器默认用户非 root）
docker exec -u root my-nginx apt update

# 在指定工作目录执行
docker exec -w /var/log my-nginx ls

# 设置环境变量再执行
docker exec -e DEBUG=true my-nginx node app.js
```

### docker attach — 附加到容器主进程

```bash
# 附加到容器的标准输入/输出
docker attach my-nginx
```

:::caution
`docker attach` 连接到容器的主进程（PID 1）。如果主进程是交互式 shell，退出 shell 会导致容器停止。日常调试优先用 `docker exec`。
:::

---

## 查看容器日志

```bash
# 查看全部日志
docker logs my-nginx

# 实时跟踪日志（类似 tail -f）
docker logs -f my-nginx

# 查看最后 N 行
docker logs --tail 100 my-nginx

# 显示时间戳
docker logs -t my-nginx

# 查看最近 5 分钟的日志
docker logs --since 5m my-nginx

# 查看指定时间之后的日志
docker logs --since "2025-01-01T00:00:00" my-nginx

# 组合使用
docker logs -f --tail 50 my-nginx
```

:::tip
`docker logs` 只能查看容器 stdout/stderr 的输出。应用的日志文件写入到容器内部文件系统时，需要用 `docker exec` 或数据卷挂载来查看。
:::

---

## 查看容器详情

```bash
# 查看容器的完整 JSON 元数据
docker inspect my-nginx

# 按路径筛选特定字段
docker inspect my-nginx --format='{{.State.Status}}'
docker inspect my-nginx --format='{{.NetworkSettings.IPAddress}}'
docker inspect my-nginx --format='{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'

# 查看容器进程
docker top my-nginx

# 查看容器资源使用（实时）
docker stats
docker stats my-nginx
docker stats --no-stream my-nginx   # 只输出一次

# 查看容器端口映射
docker port my-nginx
```

### docker inspect 常用字段

```bash
# 容器状态
docker inspect -f '{{.State.Status}}' my-nginx
docker inspect -f '{{.State.StartedAt}}' my-nginx
docker inspect -f '{{.State.Health.Status}}' my-nginx

# 网络 IP
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' my-nginx

# 挂载的卷
docker inspect -f '{{json .Mounts}}' my-nginx | jq .

# 端口映射
docker inspect -f '{{json .NetworkSettings.Ports}}' my-nginx | jq .
```

---

## 在容器和宿主机之间复制文件

```bash
# 从容器复制到宿主机
docker cp my-nginx:/etc/nginx/nginx.conf ./nginx.conf

# 从宿主机复制到容器
docker cp ./my-config.json my-nginx:/app/config.json

# 复制目录
docker cp my-nginx:/var/log/nginx/ ./logs/
```

:::note
`docker cp` 不要求容器处于运行状态，已停止的容器也能复制文件。但如果路径中有符号链接（symlink），默认会跟随链接，需要用 `--follow-link=false` 关闭。
:::

---

## 从容器创建镜像

### docker commit

将容器的当前状态保存为一个新镜像：

```bash
# 基础用法
docker commit my-nginx my-nginx-custom:latest

# 添加作者信息和提交消息
docker commit -a "author@example.com" -m "added custom config" my-nginx my-nginx-custom:v1

# 暂停容器再提交（保证一致性）
docker commit --pause=true my-nginx my-nginx-custom:latest
```

### docker export / import

```bash
# 将容器文件系统导出为 tar
docker export my-nginx -o my-nginx.tar

# 从 tar 文件导入为镜像（不保留历史层）
docker import my-nginx.tar my-nginx-imported:latest
```

### commit vs export 对比

| 操作 | 保留镜像历史层 | 保留元数据 | 还原方式 | 场景 |
|------|--------------|-----------|---------|------|
| `docker commit` | ✅ | ✅（扩展） | `docker run` | 调试后快照、手动修复后保存 |
| `docker export` + `import` | ❌ 扁平化 | ❌ | `docker import` | 迁移容器内容到其他系统 |

:::caution
`docker commit` 是**反模式**——它绕过了 Dockerfile 的可复现构建流程。只有调试场景（如临时修复后生成镜像继续测试）才应使用。
:::

---

## 重命名容器

```bash
docker rename old-name new-name
```

容器重命名不会影响其运行状态、网络连接或数据。

---

## 等待容器退出

```bash
# 阻塞直到容器退出，返回退出码
docker wait my-nginx

# 等待多个容器
docker wait container1 container2
```

常用于脚本编排：启动一个依赖任务，等待它完成后执行下一步。

---

## 更新容器配置

```bash
# 更新重启策略
docker update --restart always my-nginx

# 更新资源限制（无需重启）
docker update -m 512m --cpus 2 my-nginx

# 同时更新多个容器
docker update -m 256m --cpus 1 container1 container2
```

:::tip
`docker update` 可以动态调整运行中容器的资源限制，无需停止容器。
:::

---

## 容器与宿主机之间的文件差异

```bash
# 查看容器文件系统与镜像的差异
docker diff my-nginx
```

输出中的每行前缀含义：

| 前缀 | 含义 |
|------|------|
| `A` | 新增文件或目录 |
| `C` | 修改的文件或目录 |
| `D` | 删除的文件或目录 |

---

## 命令速查

按使用频率排序：

```bash
docker run          # 创建并启动容器
docker ps           # 列出容器
docker ps -a        # 列出所有容器（含已停止）
docker stop         # 优雅停止容器
docker start        # 启动已停止的容器
docker restart      # 重启容器
docker kill         # 强制终止容器
docker rm           # 删除容器
docker exec -it     # 进入运行容器
docker logs         # 查看日志
docker logs -f      # 实时跟踪日志
docker inspect      # 查看容器详情
docker stats        # 查看资源使用
docker top          # 查看容器内进程
docker cp           # 复制文件
docker commit       # 从容器创建镜像
docker export       # 导出容器文件系统
docker import       # 导入为镜像
docker rename       # 重命名容器
docker pause        # 暂停容器
docker unpause      # 恢复容器
docker wait         # 等待容器退出
docker port         # 查看端口映射
docker diff         # 查看文件差异
docker update       # 更新容器配置
docker container prune  # 清理所有已停止容器
```

---

## 常见问题

### 容器启动后立即退出

容器的主进程（PID 1）退出时，容器也随之退出。常见原因：

```bash
# 查看退出原因
docker logs my-app

# 检查退出码
docker inspect my-app --format='{{.State.ExitCode}}'

# — 退出码 0：正常退出
# — 退出码 1：应用错误
# — 退出码 137：SIGKILL（OOM 被杀）
# — 退出码 139：SIGSEGV（段错误）
```

### 端口映射不生效

```bash
# 检查端口映射是否正确
docker port my-nginx

# 检查端口是否被占用
lsof -i :8080
```

### 容器内无法连接网络

```bash
# 检查容器网络模式
docker inspect my-app --format='{{.HostConfig.NetworkMode}}'

# 如果是 bridge 模式，确保端口映射正确
# 如果在自定义网络，确保容器在同一网络
# 检查 DNS 配置
docker inspect my-app --format='{{.HostConfig.DNS}}'
```

### 如何清理所有容器

```bash
# 停止所有运行中的容器
docker stop $(docker ps -q)

# 删除所有容器（含运行中）
docker rm -f $(docker ps -aq)

# 清理已退出的容器（安全）
docker container prune
```

## 参考资料

- [Docker CLI 参考 — container](https://docs.docker.com/engine/reference/commandline/container/)
- [Docker run 参考](https://docs.docker.com/engine/reference/run/)
- [Docker 容器生命周期](https://docs.docker.com/engine/containers/)
