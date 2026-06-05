---
title: Dockerfile 与镜像构建
description: Dockerfile 核心指令详解、镜像分层原理、构建缓存优化与多阶段构建。
sidebar_label: Dockerfile 与构建
sidebar_position: 1
slug: /cloud-native/docker/image-build/
---

# Dockerfile 与镜像构建

## 理解镜像分层

Docker 镜像由一组只读层（layer）叠加而成，每一层对应 Dockerfile 中的一条指令。层可以被缓存和复用——这是 Docker 构建高效的基石。

```dockerfile
FROM node:20-alpine        # 层 1：基础镜像
WORKDIR /app               # 层 2：工作目录
COPY package*.json ./      # 层 3：依赖清单
RUN npm ci                 # 层 4：安装依赖
COPY . .                   # 层 5：应用代码
CMD ["node", "server.js"]  # 层 6：启动命令（元数据层）
```

:::tip
镜像分层意味着：**如果上层未变，Docker 会复用缓存层**。因此，把不常变化的指令（如安装依赖）放在前面，频繁变化的指令（如复制源码）放在后面，能大幅加速构建。
:::

查看镜像分层：

```bash
docker history <image-name>
```

---

## Dockerfile 核心指令

### FROM — 指定基础镜像

```dockerfile
FROM node:20-alpine
```

- 尽可能选择体积小的基础镜像（`alpine`、`slim`、`distroless`）
- 固定标签版本（不用 `latest`），保证可复现构建

### WORKDIR — 设置工作目录

```dockerfile
WORKDIR /app
```

- 如果目录不存在会自动创建
- 后续的 `COPY`、`RUN`、`CMD`、`ENTRYPOINT` 都以此路径为当前目录

### COPY 与 ADD

```dockerfile
COPY package*.json ./
COPY . .
```

- `COPY`：将构建上下文中的文件复制到镜像
- `ADD`：功能类似，额外支持自动解压 tar 和远程 URL（**不推荐**用 ADD 下载远程文件，应使用 `curl` 或 `wget`）

### RUN — 执行命令

```dockerfile
RUN npm ci --only=production
```

每个 `RUN` 指令会创建一层。**将多个 shell 命令用 `&&` 合并**，减少层数：

```dockerfile
# 不推荐
RUN apt update
RUN apt install -y curl
RUN rm -rf /var/lib/apt/lists/*

# 推荐
RUN apt update && \
    apt install -y curl && \
    rm -rf /var/lib/apt/lists/*
```

### CMD 与 ENTRYPOINT

```dockerfile
CMD ["node", "server.js"]
ENTRYPOINT ["docker-entrypoint.sh"]
```

| 指令 | 作用 | 是否可被覆盖 |
|------|------|-------------|
| `CMD` | 提供默认命令或参数 | `docker run` 后可覆盖 |
| `ENTRYPOINT` | 容器的主程序入口 | `--entrypoint` 覆盖 |
| 两者配合 | ENTRYPOINT 固定程序，CMD 提供默认参数 | 常见于官方镜像 |

```dockerfile
ENTRYPOINT ["nginx"]
CMD ["-g", "daemon off;"]
# docker run nginx -g "daemon off;"  可省略 CMD
```

### ENV 与 ARG

```dockerfile
ENV NODE_ENV=production      # 运行时环境变量
ARG VERSION=1.0.0            # 构建时变量（不会留在镜像中）
LABEL version=${VERSION}
```

- `ENV` 的值在容器运行时也存在
- `ARG` 只在构建过程中有效，`docker build --build-arg VERSION=2.0.0` 可覆盖

### EXPOSE

```dockerfile
EXPOSE 3000
```

- 文档性质，**不实际开放端口**
- 实际端口映射仍需 `docker run -p` 或 `docker compose` 指定

### USER — 安全实践

```dockerfile
RUN addgroup -S app && adduser -S app -G app
USER app
```

- **不要以 root 运行容器**，创建专用用户
- 在构建的最后阶段切换用户

### LABEL

```dockerfile
LABEL maintainer="team@example.com" \
      version="1.0.0" \
      description="My application"
```

- 为镜像添加元数据，便于管理和自动化

---

## .dockerignore

与 `.gitignore` 类似，排除不必要文件进入构建上下文，加速构建并减小镜像体积：

```gitignore
node_modules
.git
.gitignore
*.md
.env
.env.local
dist
.cache
```

:::tip
即使忽略的文件不直接用于镜像，它们仍会发送到 Docker daemon 作为构建上下文。一个干净的 `.dockerignore` 能让构建快一个数量级。
:::

---

## 构建上下文

```bash
docker build -t my-app:latest .
```

- `-t`：给镜像打标签
- `.`：构建上下文的路径
- 构建上下文中的所有文件（未在 `.dockerignore` 中排除）都会发送到 Docker daemon

**大上下文问题**：不要在项目根目录放大型数据集或二进制文件，否则每次构建都发送巨大数据。

---

## 多阶段构建

多阶段构建用一个 Dockerfile 定义多个 `FROM` 阶段，只有最后一个阶段会成为最终镜像。这是缩小镜像体积最有效的手段。

### 基本模式

```dockerfile
# 阶段 1：构建阶段
FROM golang:1.22-alpine AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /app/server .

# 阶段 2：运行阶段
FROM alpine:3.20
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder /app/server /server
USER app
EXPOSE 8080
CMD ["/server"]
```

最终镜像仅包含运行阶段的内容——alpine（~5 MB）+ 编译后的二进制（~10 MB），总共 < 20 MB，而 `golang:1.22-alpine` 约 300 MB。

### 多阶段构建的常见模式

```dockerfile
# 阶段 1：依赖安装
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# 阶段 2：构建
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# 阶段 3：运行
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=deps /app/node_modules ./node_modules
EXPOSE 3000
USER node
CMD ["node", "dist/server.js"]
```

### 从其他镜像复制文件

```dockerfile
COPY --from=nginx:alpine /etc/nginx/nginx.conf /etc/nginx/nginx.conf
```

可以从任意镜像复制文件——不限于构建阶段定义的 `FROM`。

---

## 构建缓存优化

### 利用层缓存

Docker 按 Dockerfile 指令顺序逐层构建，如果某层的上下文和之前一致，则复用缓存：

```dockerfile
# 先拷贝 package.json（变化频率低），安装依赖
COPY package*.json ./
RUN npm ci

# 后拷贝源码（变化频率高）
COPY . .
```

这样源码变化时不会使 `npm ci` 缓存失效，大幅加速迭代构建。

### 在 CI 中利用缓存

```bash
# 使用 --cache-from 复用远程缓存
docker build --cache-from my-app:latest -t my-app:latest .
```

### 常用缓存清理

```bash
docker builder prune          # 清理构建缓存
docker system prune -a        # 清理所有无用的镜像、容器、网络
```

---

## 镜像体积优化清单

| 做法 | 效果 |
|------|------|
| 使用 Alpine 或 distroless 基础镜像 | 从 ~150 MB 降到 ~5 MB |
| 多阶段构建分离构建时和运行时 | 从 ~300 MB 降到 ~20 MB |
| 合并 RUN 指令减少层数 | 减少 10-20 层 |
| 清理包管理器的缓存文件 | 每层减少 10-50 MB |
| 使用 `.dockerignore` | 减少构建上下文传输量 |
| 固定基础镜像版本标签 | 保证可复现构建 |

---

## 常用命令速查

```bash
# 构建镜像
docker build -t my-app:latest .

# 构建时指定平台
docker build --platform linux/amd64 -t my-app:latest .

# 查看镜像分层
docker history my-app:latest

# 查看镜像详情（配置、层信息）
docker inspect my-app:latest

# 标记并推送
docker tag my-app:latest registry.example.com/my-app:latest
docker push registry.example.com/my-app:latest

# 保存与加载（传输离线镜像）
docker save my-app:latest -o my-app.tar
docker load -i my-app.tar
```

## 参考资料

- [Dockerfile 参考文档](https://docs.docker.com/reference/dockerfile/)
- [Dockerfile 最佳实践](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
- [多阶段构建](https://docs.docker.com/build/building/multi-stage/)
- [Dive - 镜像分层分析工具](https://github.com/wagoodman/dive)
