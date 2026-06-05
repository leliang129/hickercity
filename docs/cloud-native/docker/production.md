---
title: 生产化最佳实践
description: Docker 生产环境实践——安全配置、资源限制、健康检查、日志管理与镜像安全扫描。
sidebar_label: 生产化最佳实践
sidebar_position: 1
slug: /cloud-native/docker/production/
---

# 生产化最佳实践

## 多阶段构建进阶

基础的多阶段构建已在 [镜像构建](/cloud-native/docker/image-build/) 中介绍，这里补充更高级的模式。

### 分离构建工具链

当项目使用多个语言或工具时，每个阶段只安装需要的工具：

```dockerfile
# 阶段 1：前端构建
FROM node:20-alpine AS frontend
WORKDIR /build
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

# 阶段 2：后端构建
FROM golang:1.22-alpine AS backend
WORKDIR /build
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ .
RUN CGO_ENABLED=0 go build -o /app/api .

# 阶段 3：运行
FROM alpine:3.20
RUN apk add --no-cache nginx && \
    addgroup -S app && adduser -S app -G app
COPY --from=frontend /build/dist /usr/share/nginx/html
COPY --from=backend /app/api /usr/local/bin/api
COPY nginx.conf /etc/nginx/nginx.conf
USER app
EXPOSE 80
CMD ["/bin/sh", "-c", "api & nginx -g 'daemon off;'"]
```

### 使用 Distroless 镜像

"Distroless" 镜像仅包含应用及其运行时依赖，没有 shell、包管理器和其他系统工具：

```dockerfile
FROM golang:1.22-alpine AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /app/server .

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=builder /app/server /server
EXPOSE 8080
ENTRYPOINT ["/server"]
```

优势：
- 攻击面更小（无 shell、无包管理器）
- 体积更小（仅包含运行必须文件）
- 更严格的合规性

:::caution
Distroless 镜像没有 shell，无法 `docker exec` 进入调试。可保留一个 slim 版本用于开发，生产用 distroless。
:::

---

## 安全最佳实践

### 不以 root 运行

```dockerfile
RUN addgroup -S app && adduser -S app -G app
USER app
```

几乎所有应用都不需要 root 权限。非 root 用户能显著限制容器被攻破后的影响范围。

### 固定基础镜像版本

```dockerfile
# ❌ 不推荐
FROM node:20

# ✅ 推荐
FROM node:20.12.0-alpine3.20
```

使用具体标签而非 `latest` 或 `20`，保证构建可复现，避免意外更新引入不兼容。

### 定期扫描镜像漏洞

```bash
# Docker Scout（内置）
docker scout quickview my-app:latest
docker scout cves my-app:latest

# Trivy（开源）
trivy image my-app:latest

# 在 CI 中断构建
trivy image --exit-code 1 --severity CRITICAL my-app:latest
```

### 最小化镜像内容

每个被包含的文件都可能成为攻击向量：

```dockerfile
# 使用 --no-cache 避免包管理器缓存
RUN apk add --no-cache curl

# 多阶段构建只拷贝必要文件
COPY --from=builder /app/server /server
```

---

## 资源限制

容器默认可以耗尽宿主机的所有资源。生产环境必须设置限制。

### 内存限制

```bash
# 硬限制（超过则 OOM 被杀）
docker run -m 512m my-app

# 软限制（尽力不超，可超过）
docker run --memory-reservation 256m my-app
```

### CPU 限制

```bash
# 限制为 1.5 个核心
docker run --cpus 1.5 my-app

# 限制 CPU 份额（默认 1024），相对权重
docker run --cpu-shares 512 my-app
```

### 在 Compose 中设置

```yaml
services:
  app:
    image: my-app:latest
    deploy:
      resources:
        limits:
          cpus: "0.5"
          memory: "256M"
        reservations:
          cpus: "0.25"
          memory: "128M"
```

:::note
`deploy.resources` 在 `docker compose` 下生效（Swarm 模式也生效）。`docker run` 使用 `-m` 和 `--cpus` 参数。
:::

### 运行时检查

```bash
# 查看容器资源使用
docker stats

# 查看单个容器详细信息
docker inspect <container> | jq '.[0].HostConfig.Memory'
```

---

## 健康检查

Docker 可以定期检查容器是否正常工作，不健康时自动重启或通知编排系统。

### Dockerfile 中添加

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1
```

参数说明：

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `--interval` | 30s | 检查间隔 |
| `--timeout` | 30s | 单次检查超时 |
| `--start-period` | 0s | 容器启动后等待再开始检查 |
| `--retries` | 3 | 连续失败次数标记为 unhealthy |

### 在 Compose 中定义

```yaml
services:
  web:
    image: nginx:alpine
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost"]
      interval: 30s
      timeout: 3s
      retries: 3
      start_period: 10s
```

### 查看健康状态

```bash
docker ps
# STATUS 列显示 (healthy) 或 (unhealthy)

docker inspect --format='{{.State.Health.Status}}' <container>
```

---

## 日志管理

容器默认将 stdout/stderr 写入 JSON 文件，长时间运行可能占用大量磁盘。

### 限制日志大小

```bash
# 单容器限制
docker run --log-opt max-size=10m --log-opt max-file=3 my-app
```

### 全局配置

在 `/etc/docker/daemon.json` 中：

```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```

修改后重启 Docker：

```bash
sudo systemctl restart docker
```

### 使用其他日志驱动

```yaml
services:
  app:
    image: my-app:latest
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

常见日志驱动：

| 驱动 | 说明 |
|------|------|
| `json-file` | 默认，写入 JSON 文件 |
| `local` | 自定义格式，性能更好 |
| `syslog` | 发送到 syslog 服务 |
| `journald` | 与 systemd journal 集成 |
| `gelf` | 发送到 Graylog / Logstash |
| `awslogs` | 发送到 Amazon CloudWatch |
| `fluentd` | 发送到 Fluentd |

### 清理历史日志

```bash
# 查看单个容器日志文件大小
docker inspect --format='{{.LogPath}}' <container>

# 清理（需要先停止容器）
truncate -s 0 $(docker inspect --format='{{.LogPath}}' <container>)
```

---

## 重启策略

| 策略 | 作用 |
|------|------|
| `no` | 容器退出后不自动重启（默认） |
| `always` | 容器退出后总是重启（包括 Docker daemon 重启后） |
| `unless-stopped` | 类似 always，但手动停止后不会随 daemon 启动 |
| `on-failure[:max-retries]` | 仅在异常退出时重启 |

```bash
docker run --restart always my-app
```

在 Compose 中：

```yaml
services:
  app:
    image: my-app:latest
    restart: unless-stopped
```

---

## 镜像标签策略

| 环境 | 标签策略 | 示例 |
|------|---------|------|
| 开发 | `dev-$(git sha)` | `my-app:dev-a1b2c3d` |
| 测试 | `sha-$(git sha)` | `my-app:sha-a1b2c3d` |
| 预发布 | `rc-$(version)` | `my-app:rc-1.2.0` |
| 生产 | `$(semver)` | `my-app:1.2.0` |
| 最新（附加） | `latest` | 指向当前稳定版本 |

:::tip
生产环境避免使用 `latest` 标签，因为无法一眼知道当前运行的是哪个版本。总是使用语义化版本标签。
:::

---

## 生产环境 Dockerfile 模板

### Node.js 应用

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup -S app && adduser -S app -G app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

USER app
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["node", "dist/main.js"]
```

### Go 应用

```dockerfile
FROM golang:1.22-alpine AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -ldflags="-s -w" -o /app/server .

FROM scratch
COPY --from=builder /app/server /server
EXPOSE 8080
ENTRYPOINT ["/server"]
```

使用 `scratch` 基础镜像最终仅包含一个二进制文件（~10 MB），零外部依赖。

---

## 生产检查清单

| 类别 | 检查项 |
|------|--------|
| 安全 | □ 不以 root 运行 □ 使用特定版本标签 |
| 安全 | □ 多阶段构建最小化镜像 □ 定期扫描漏洞 |
| 资源 | □ 设置内存限制 □ 设置 CPU 限制 |
| 可观测 | □ 添加健康检查 □ 限制日志大小 |
| 可靠 | □ 设置重启策略 □ 使用数据卷而非容器内写文件 |
| 构建 | □ 使用 .dockerignore □ 固定基础镜像版本 |
| 部署 | □ 使用语义化版本标签 □ 检查镜像是否正常工作才上线 |

## 参考资料

- [Docker 安全最佳实践](https://docs.docker.com/engine/security/)
- [Docker 资源限制](https://docs.docker.com/config/containers/resource_constraints/)
- [Docker 健康检查](https://docs.docker.com/engine/reference/builder/#healthcheck)
- [Docker 日志配置](https://docs.docker.com/config/containers/logging/)
- [Docker Scout](https://docs.docker.com/scout/)
- [Trivy](https://github.com/aquasecurity/trivy)
