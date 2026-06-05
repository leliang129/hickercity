---
title: Docker 学习地图
description: Docker 的核心概念、学习路径、分组导航与延伸方向。
sidebar_position: 1
---

# Docker 学习地图

## 什么是 Docker

Docker 是一个开源的容器化平台，让开发者能够将应用及其依赖打包到一个轻量级、可移植的容器中，然后发布到任何 Linux 或 Windows 机器上运行。

容器与虚拟机最大的区别在于：**容器共享宿主操作系统内核**，无需为每个应用单独运行一个完整的操作系统，因此启动快（秒级）、资源占用小、密度高。

| 特性 | 容器 | 虚拟机 |
|------|------|--------|
| 启动时间 | 毫秒～秒级 | 分钟级 |
| 镜像大小 | MB～GB | GB～TB |
| 内核 | 共享宿主机内核 | 独立内核 |
| 性能损耗 | 几乎无 | 有一定 Hypervisor 开销 |
| 隔离性 | 进程级（namespace） | 硬件级隔离 |

## 为什么用 Docker

- **环境一致性** —"在我机器上能跑"成为过去式，开发、测试、生产使用同一镜像
- **快速交付** — 镜像构建完成后，任何地方都能一致地运行
- **微服务友好** — 每个服务独立容器，独立扩缩容、独立部署
- **资源利用率高** — 相比虚拟机，同样硬件可运行更多实例
- **生态丰富** — Docker Hub 上有数百万现成镜像，无需从头造轮子

## 核心概念

| 概念 | 一句话 |
|------|--------|
| **镜像（Image）** | 一个只读的模板，包含运行应用所需的代码、运行时、库、环境变量和配置文件 |
| **容器（Container）** | 镜像的运行实例，是一个独立的进程，有自己的文件系统、网络和进程空间 |
| **Dockerfile** | 描述如何构建镜像的脚本，每一条指令生成一层只读层 |
| **数据卷（Volume）** | 持久化容器产生的数据，独立于容器生命周期 |
| **网络（Network）** | 容器之间、容器与宿主机之间的通信方式 |
| **Compose** | 用 YAML 定义和运行多容器应用的工具 |

---

## 分组导航

### 入门与基础操作

- [安装 Docker](/cloud-native/docker/install/)：完成 macOS、Windows、Ubuntu 上的安装、初始化和基础验证
- [镜像基础操作](/cloud-native/docker/image-commands/)：掌握拉取、查看、标记、推送与清理镜像的常见命令
- [容器基础操作](/cloud-native/docker/container-commands/)：掌握运行、停止、调试和清理容器的基本流程

### 镜像构建与发布

- [Dockerfile 与镜像构建](/cloud-native/docker/image-build/)：理解镜像分层、构建缓存、多阶段构建与 Dockerfile 最佳实践
- [多架构镜像构建与推送](/cloud-native/docker/multiarch-build/)：使用 Buildx 构建 amd64 和 arm64 双架构镜像并推送仓库

### 运行时与多容器编排

- [数据卷与容器网络](/cloud-native/docker/volume-network/)：掌握持久化、Bind mount、bridge 网络与容器间通信
- [Compose 多容器编排](/cloud-native/docker/compose/)：用 Compose 管理服务依赖、环境变量和本地应用栈

### 生产实践与交付

- [生产化最佳实践](/cloud-native/docker/production/)：覆盖安全基线、资源限制、健康检查、日志和漏洞扫描

---

# Docker 学习路线

按学习阶段逐步深入，每个阶段都直接对应左侧侧边栏中的一组文档。

## 第一阶段：入门与基础操作

**目标**：能安装 Docker、拉取运行镜像、理解容器的基本生命周期。

**前置**：熟悉命令行操作。

**文档**：[安装 Docker](/cloud-native/docker/install/) · [镜像基础操作](/cloud-native/docker/image-commands/) · [容器基础操作](/cloud-native/docker/container-commands/)

| 步骤 | 内容 |
|------|------|
| 1 | [安装 Docker](/cloud-native/docker/install/) — 根据你的操作系统完成安装 |
| 2 | `docker run hello-world` — 跑通第一个容器 |
| 3 | `docker pull` / `docker run` / `docker ps` / `docker stop` / `docker rm` — 掌握容器生命周期 |
| 4 | `docker images` / `docker rmi` — 管理本地镜像 |
| 5 | `docker exec -it <container> sh` — 进入运行中的容器 |
| 6 | `docker logs` / `docker inspect` — 查看容器日志和元信息 |

**验收**：能拉取一个 Nginx 镜像并运行，访问 `http://localhost:80` 看到欢迎页。

```bash
docker run -d -p 80:80 --name my-nginx nginx:alpine
docker logs my-nginx
docker exec -it my-nginx sh
docker stop my-nginx && docker rm my-nginx
```

---

## 第二阶段：镜像构建与发布

**目标**：能编写 Dockerfile 构建自己的镜像，理解镜像分层原理。

**前置**：第一阶段内容。

**文档**：[Dockerfile 与镜像构建](/cloud-native/docker/image-build/) · [多架构镜像构建与推送](/cloud-native/docker/multiarch-build/)

| 步骤 | 内容 |
|------|------|
| 1 | 学习 `FROM` / `WORKDIR` / `COPY` / `RUN` / `CMD` / `ENTRYPOINT` 指令 |
| 2 | 理解镜像分层与缓存机制 |
| 3 | 优化 `.dockerignore` 减少构建上下文 |
| 4 | 使用 `docker build -t` 构建并打标签 |
| 5 | 推送到注册表：`docker tag` + `docker push` |

**验收**：为一个 Node.js 或 Python 应用编写 Dockerfile，构建后本地运行无误。

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

---

## 第三阶段：运行时与多容器编排

**目标**：能用 Docker Compose 编排多个容器，理解数据卷和网络。

**前置**：第二阶段内容。

**文档**：[Docker Compose 多容器编排](/cloud-native/docker/compose/) · [数据卷与容器网络](/cloud-native/docker/volume-network/)

| 步骤 | 内容 |
|------|------|
| 1 | 学习 `docker-compose.yml` 结构（`services` / `volumes` / `networks`） |
| 2 | 用 Compose 运行 Web + 数据库的组合（如 Nginx + PostgreSQL） |
| 3 | 理解命名卷（named volume）与绑定挂载（bind mount）的区别 |
| 4 | 学习容器网络模型（bridge / host / none / overlay） |
| 5 | 使用 `docker compose up -d` / `down` / `logs` / `exec` |

**验收**：写一个 Compose 文件启动 WordPress + MySQL，数据持久化，重启后数据不丢。

```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./html:/usr/share/nginx/html
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata:
```

---

## 第四阶段：生产实践与交付

**目标**：能编写生产级 Dockerfile，做多阶段构建、安全扫描和资源限制。

**前置**：第三阶段内容。

**文档**：[生产化最佳实践](/cloud-native/docker/production/)

| 步骤 | 内容 |
|------|------|
| 1 | 多阶段构建（multi-stage build）减少镜像体积 |
| 2 | 使用 `distroless` 或 `scratch` 作为最终阶段基础镜像 |
| 3 | 设置资源限制：`--memory` / `--cpus` |
| 4 | 安全实践：不以 root 运行、定期扫描镜像漏洞 |
| 5 | 健康检查：`HEALTHCHECK` 指令 |
| 6 | 日志管理：限制容器日志大小 |

**验收**：为一个 Go 或 Rust 应用做多阶段构建，最终镜像小于 20 MB。

```dockerfile
# 构建阶段
FROM golang:1.22-alpine AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /app/server .

# 运行阶段
FROM alpine:3.20
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder /app/server /server
USER app
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:8080/health || exit 1
CMD ["/server"]
```

---

## 延伸方向：容器编排入门

**目标**：在掌握 Docker 单机能力后，理解为什么还需要 Kubernetes 这类编排系统。

**前置**：第四阶段内容。

| 步骤 | 内容 |
|------|------|
| 1 | 理解编排要解决的问题（自动调度、服务发现、滚动更新、自愈） |
| 2 | 用 Docker Swarm 做简单集群（选学） |
| 3 | 学习 Kubernetes 核心概念（Pod / Deployment / Service / Ingress） |
| 4 | 本地环境安装 minikube 或 kind |
| 5 | 用 k8s 部署一个无状态应用 |

**说明**：这一阶段是 Docker 之外的延伸方向，因此不再单独拆成本栏目下的新文档。

---

## 推荐学习资源

- [官方文档（Docker Docs）](https://docs.docker.com/) — 最权威、最新
- [Docker 实战（Docker in Action）](https://www.manning.com/books/docker-in-action) — 深入原理
- [Play with Docker](https://labs.play-with-docker.com/) — 在线实验环境，无需安装
- [Dockerfile 最佳实践](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
- [Dive](https://github.com/wagoodman/dive) — 镜像分层分析工具

---

## 学习建议

1. **动手 > 阅读** — 每个知识点看完就敲一遍命令，光看不练很难真正理解
2. **先跑起来** — 第一阶段跑通 `hello-world` 和 Nginx，成就感会驱动你继续
3. **遇到问题用 docker logs、docker inspect、docker exec 调试** — 这三个命令能帮你解决 90% 的问题
4. **从 Alpine 镜像开始** — 体积小、速度快，适合学习和日常使用
5. **循序渐进到 Kubernetes** — Docker 是基石，Kubernetes 是容器编排的业界标准，但不建议跳过 Docker 直接学 k8s
