---
title: Compose 多容器编排
description: 使用 Docker Compose 定义和运行多容器应用，管理服务依赖、环境配置与扩缩容。
sidebar_label: Compose 编排
sidebar_position: 2
slug: /cloud-native/docker/compose/
---

# Compose 多容器编排

## 为什么需要 Compose

`docker run` 适合单个容器，但真实应用通常由多个服务组成——Web 服务 + 数据库 + 缓存 + 消息队列。每次都用 `docker run` 逐一启动并正确配置网络和数据卷，繁琐且容易出错。

**Docker Compose** 让你用 YAML 文件一次性定义所有服务，一条命令启动整个应用栈。

---

## 安装

Docker Desktop 已内置 Compose。Linux 上若通过 [install.md](/cloud-native/docker/install/) 的脚本安装，通常已包含 `docker compose` 插件：

```bash
docker compose version
```

如果未安装：

```bash
sudo apt install docker-compose-plugin
```

---

## Compose 文件结构

```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./html:/usr/share/nginx/html
    networks:
      - frontend

  app:
    build:
      context: .
      dockerfile: Dockerfile
    environment:
      - DB_HOST=db
      - DB_PORT=5432
    depends_on:
      - db
    networks:
      - frontend
      - backend

  db:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
    environment:
      POSTGRES_PASSWORD: secret
    networks:
      - backend

volumes:
  pgdata:

networks:
  frontend:
  backend:
```

### 顶层元素

| 字段 | 作用 |
|------|------|
| `services` | 定义所有容器服务 |
| `volumes` | 声明数据卷（命名卷） |
| `networks` | 声明自定义网络 |
| `configs` | 声明配置（Swarm 模式） |
| `secrets` | 声明敏感数据（Swarm 模式） |

### 服务级字段

| 字段 | 示例 | 作用 |
|------|------|------|
| `image` | `nginx:alpine` | 使用的镜像 |
| `build` | `{ context: ., dockerfile: Dockerfile }` | 从 Dockerfile 构建 |
| `ports` | `"80:80"` | 端口映射 |
| `volumes` | `./data:/data` | 挂载数据卷 |
| `environment` | `DB_HOST=db` | 环境变量 |
| `env_file` | `.env` | 从文件加载环境变量 |
| `depends_on` | `[db, redis]` | 启动顺序依赖 |
| `command` | `["node", "app.js"]` | 覆盖 CMD |
| `restart` | `always` | 重启策略 |
| `networks` | `[frontend]` | 加入的网络 |
| `healthcheck` | `{ test: ... }` | 健康检查 |

---

## 常用命令

```bash
# 启动所有服务（前台，显示日志）
docker compose up

# 后台启动
docker compose up -d

# 查看运行中的服务
docker compose ps

# 查看日志
docker compose logs
docker compose logs -f web     # 实时跟踪 web 服务日志

# 进入容器
docker compose exec web sh

# 停止并移除容器、网络
docker compose down

# 停止并同时删除数据卷（⚠️ 数据会丢失）
docker compose down -v

# 重新构建镜像并启动
docker compose up -d --build

# 查看正在运行的进程
docker compose top

# 查看资源使用
docker compose stats
```

---

## 环境变量与 .env

### 方式一：直接在 YAML 中写

```yaml
services:
  app:
    environment:
      - NODE_ENV=production
      - DEBUG=false
```

### 方式二：使用 env_file

```yaml
services:
  app:
    env_file: .env
```

`.env` 文件：

```bash
DB_HOST=localhost
DB_PORT=5432
DB_USER=admin
DB_PASSWORD=secret
```

### 方式三：在 Compose 文件中引用变量

```yaml
services:
  app:
    image: my-app:${TAG:-latest}
    ports:
      - "${PORT:-3000}:3000"
```

Docker Compose 会自动读取同目录下的 `.env` 文件，将其中的变量注入到 YAML 中。

---

## 启动顺序与健康等待

`depends_on` 只控制启动顺序，**不等待服务就绪**。数据库容器启动了，但 PostgreSQL 可能还没完成初始化。

### depends_on + condition

```yaml
services:
  app:
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:16-alpine
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 5
```

### 使用 wait-for-it 脚本

```dockerfile
# Dockerfile 中添加
COPY --from=ghcr.io/vishnubob/wait-for-it /wait-for-it.sh /wait-for-it.sh
```

```yaml
services:
  app:
    command: ["./wait-for-it.sh", "db:5432", "--", "node", "app.js"]
```

---

## 扩缩容

```bash
# 将 web 服务扩展到 3 个实例
docker compose up -d --scale web=3
```

使用 `--scale` 时注意：
- 服务不能使用固定端口映射（`"80:80"`），否则端口冲突
- 应移除 `ports` 或使用随机端口（`"80"`）
- 前面加负载均衡器（如 Nginx）分发流量

---

## 完整示例：Web + Redis + PostgreSQL

```yaml
services:
  web:
    build:
      context: ./web
      dockerfile: Dockerfile
    ports:
      - "8080:3000"
    environment:
      - REDIS_URL=redis://redis:6379
      - DATABASE_URL=postgres://user:secret@db:5432/app
    depends_on:
      redis:
        condition: service_started
      db:
        condition: service_healthy
    restart: unless-stopped
    networks:
      - app-net

  redis:
    image: redis:7-alpine
    volumes:
      - redis-data:/data
    restart: unless-stopped
    networks:
      - app-net

  db:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: app
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d app"]
      interval: 5s
      timeout: 3s
      retries: 5
    restart: unless-stopped
    networks:
      - app-net

volumes:
  redis-data:
  pgdata:

networks:
  app-net:
```

启动：

```bash
docker compose up -d
docker compose ps
docker compose logs -f
```

---

## 多环境配置

Compose 支持合并多个文件，覆盖配置：

```yaml
# docker-compose.override.yml（默认自动加载，开发环境）
services:
  web:
    volumes:
      - ./src:/app/src    # 开发时挂载源码实现热重载
    environment:
      - DEBUG=true
```

```yaml
# docker-compose.prod.yml（生产环境覆盖）
services:
  web:
    restart: always
    deploy:
      resources:
        limits:
          memory: 512M
```

使用：

```bash
# 开发环境（override 文件自动合并）
docker compose up -d

# 生产环境
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

---

## 最佳实践清单

| 做法 | 说明 |
|------|------|
| 使用命名卷而非匿名卷 | 便于管理 `docker volume ls` |
| 为服务设置 `restart` 策略 | 保证容器崩溃后自动恢复 |
| 添加健康检查 | 让 Compose / 编排系统感知服务状态 |
| 用 `.env` 管理配置差异 | 不同环境使用不同 `.env` |
| 固定镜像标签 | 避免意外更新导致不兼容 |
| `down -v` 谨慎使用 | 会删除命名卷中的数据 |

## 参考资料

- [Docker Compose 官方文档](https://docs.docker.com/compose/)
- [Compose 文件参考](https://docs.docker.com/compose/compose-file/)
- [多文件合并配置](https://docs.docker.com/compose/multiple-compose-files/)
