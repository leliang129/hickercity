---
title: 数据卷与容器网络
description: Docker 数据持久化方案（Volume 与 Bind mount）以及容器网络模型详解。
sidebar_label: 数据卷与网络
sidebar_position: 1
slug: /cloud-native/docker/volume-network/
---

# 数据卷与容器网络

## 数据卷

容器默认是"有状态写入层"的生命周期与容器绑定——容器删除后，修改过的数据也随之消失。为了让数据持久化并在容器间共享，Docker 提供了三种挂载方式。

---

### 三种挂载方式对比

| 特性 | 命名卷（Named Volume） | 匿名卷（Anonymous Volume） | 绑定挂载（Bind Mount） |
|------|------------------------|---------------------------|------------------------|
| 存储位置 | `/var/lib/docker/volumes/` | `/var/lib/docker/volumes/` | 宿主机任意路径 |
| 由 Docker 管理 | ✅ | ✅ | ❌ |
| 可指定宿主机路径 | ❌ | ❌ | ✅ |
| 跨容器共享 | ✅ | ✅ | ✅ |
| 备份迁移 | 方便 | 不方便 | 取决于路径 |
| 使用场景 | 数据库、持久数据 | 临时数据（少见） | 开发热重载、配置注入 |

---

### 命名卷（推荐）

```bash
# 创建卷
docker volume create my-data

# 挂载到容器
docker run -v my-data:/var/lib/postgresql/data postgres:16-alpine

# 查看卷信息
docker volume inspect my-data

# 列出卷
docker volume ls

# 清理未使用的卷
docker volume prune
```

在 Docker Compose 中：

```yaml
services:
  db:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:       # 声明命名卷
```

---

### 绑定挂载

将宿主机的文件或目录直接映射到容器中。

```bash
# 挂载代码目录（开发热重载）
docker run -v $(pwd)/src:/app/src node:20-alpine node app.js

# 挂载配置文件
docker run -v $(pwd)/nginx.conf:/etc/nginx/nginx.conf:ro nginx:alpine

# 挂载日志目录
docker run -v $(pwd)/logs:/var/log/app app:latest
```

:::caution
绑定挂载绕过 Docker 存储驱动，**对宿主机的文件系统有直接依赖**。生产环境优先使用命名卷，绑定挂载更适合开发和配置注入场景。
:::

---

### 临时挂载（tmpfs）

数据只存在内存中，容器停止后自动清除：

```bash
docker run --tmpfs /tmp node:20-alpine
```

适用于临时文件、敏感数据处理。

---

### 数据卷管理命令速查

```bash
docker volume create <name>          # 创建卷
docker volume ls                     # 列出卷
docker volume inspect <name>         # 查看详情
docker volume rm <name>              # 删除卷
docker volume prune                  # 清理未使用的卷
```

---

### 数据卷实践：备份与恢复

**备份：**

```bash
docker run --rm -v my-data:/source -v $(pwd):/backup alpine \
  tar czf /backup/my-data-backup.tar.gz -C /source .
```

**恢复：**

```bash
docker run --rm -v my-data:/target -v $(pwd):/backup alpine \
  tar xzf /backup/my-data-backup.tar.gz -C /target
```

---

## 容器网络

Docker 为容器提供网络隔离，并支持多种网络驱动来满足不同通信需求。

---

### 网络驱动

```bash
docker network ls
```

| 驱动 | 适用场景 | 隔离性 | 跨宿主机 |
|------|---------|--------|---------|
| **bridge**（默认） | 单机容器间通信 | 每容器独立网络栈 | ❌ |
| **host** | 性能敏感场景，容器直接使用宿主机网络 | 无隔离 | ❌ |
| **none** | 完全隔离，无需网络 | 最高 | ❌ |
| **overlay** | Swarm 多机集群 | 容器间加密通信 | ✅ |
| **macvlan** | 容器需要独立 MAC 地址 | 容器有独立 IP | ✅ |

---

### Bridge 网络（默认）

默认每个 Docker 宿主机有一个 `docker0` 网桥。容器创建时连接到此网桥，通过 IP 互相通信。

```bash
# 创建自定义 bridge 网络
docker network create my-net

# 指定网络运行容器
docker run -d --name web --network my-net nginx:alpine
docker run -d --name db --network my-net postgres:16-alpine

# 容器间可通过容器名 DNS 解析
docker exec web ping db
```

:::tip
使用**自定义 bridge 网络**而非默认，因为自定义网络提供：
- 自动 DNS 解析（通过容器名通信）
- 更好的隔离（只有加入同一网络的容器才能通信）
- 动态加入和退出
:::

---

### Host 网络

容器直接使用宿主机网络栈，没有网络隔离。

```bash
docker run --network host nginx:alpine
```

- 性能最佳，适合高吞吐场景（如反向代理）
- 容器端口直接绑定到宿主机（无需 `-p`）
- **安全性较低**，容器可能干扰宿主机网络

---

### None 网络

```bash
docker run --network none alpine
```

容器只有 loopback 接口，完全隔离。适合安全性要求极高或不需要网络的场景。

---

### 端口映射

```bash
# 将宿主机 8080 映射到容器 80
docker run -p 8080:80 nginx:alpine

# 只绑定到特定 IP
docker run -p 127.0.0.1:8080:80 nginx:alpine

# 随机映射（宿主机自动分配端口）
docker run -P nginx:alpine
```

检查端口映射：

```bash
docker port <container>
```

---

### 容器间通信

#### 同一自定义网络

```yaml
services:
  web:
    image: nginx:alpine
    networks:
      - frontend
  api:
    image: my-api:latest
    networks:
      - frontend
      - backend
  db:
    image: postgres:16-alpine
    networks:
      - backend

networks:
  frontend:
  backend:
```

- `api` 可以通过 `web`、`db` 的容器名访问它们
- `web` 无法直接访问 `db`（不在同一网络）
- 实现了**分层隔离**

#### 不同宿主机间的容器通信

单机场景用 bridge + 端口映射即可。跨宿主机场景需要：

- **Docker Swarm** + overlay 网络
- **Kubernetes** + CNI 插件（Calico、Flannel 等）

---

### 网络管理命令速查

```bash
docker network create <name>         # 创建网络
docker network ls                    # 列出网络
docker network inspect <name>        # 查看网络详情
docker network connect <net> <cont>  # 将容器连接到网络
docker network disconnect <net> <cont> # 断开网络
docker network rm <name>             # 删除网络
docker network prune                 # 清理未使用的网络
```

---

## 典型场景配置

### 开发环境：代码热重载 + 数据库持久化

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - ./src:/app/src           # 绑定挂载，代码热重载
      - /app/node_modules        # 匿名卷，覆盖避免覆盖 node_modules
    environment:
      - DB_HOST=db
    depends_on:
      - db
    networks:
      - dev-net

  db:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data   # 命名卷持久化
    environment:
      POSTGRES_PASSWORD: secret
    networks:
      - dev-net

volumes:
  pgdata:

networks:
  dev-net:
```

### 配置文件注入

```bash
# 将宿主机的 nginx 配置注入到容器
docker run -v $(pwd)/nginx.conf:/etc/nginx/nginx.conf:ro nginx:alpine
```

`:ro` 表示只读挂载，容器内无法修改宿主机文件。

---

## 最佳实践清单

| 实践 | 说明 |
|------|------|
| 优先使用命名卷 | 由 Docker 管理，可备份、可迁移 |
| 绑定挂载用于开发和配置 | 生产环境慎用 |
| 使用自定义 bridge 网络 | 自动 DNS 解析，隔离性好 |
| 按网络分层隔离 | 前端无法直接访问数据库网络 |
| `:ro` 只读挂载配置文件 | 防止容器意外修改配置 |
| 定期清理未用卷 `prune` | 避免磁盘空间浪费 |

## 参考资料

- [Docker Volumes](https://docs.docker.com/storage/volumes/)
- [Docker Bind Mounts](https://docs.docker.com/storage/bind-mounts/)
- [Docker Network 概述](https://docs.docker.com/network/)
- [Docker Compose Networking](https://docs.docker.com/compose/networking/)
