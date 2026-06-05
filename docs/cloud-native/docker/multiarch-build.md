---
title: 多架构镜像构建与推送
description: 使用 Docker Buildx 构建 linux/amd64 和 linux/arm64 双架构镜像并推送至阿里云镜像仓库的完整实战。
sidebar_label: 多架构构建
sidebar_position: 2
slug: /cloud-native/docker/multiarch-build/
---

# 多架构镜像构建与推送

## 场景说明

应用需要在 x86_64 服务器和 ARM64 服务器（如 Apple Silicon Mac、华为鲲鹏、AWS Graviton）上都能运行。传统做法是为每个架构分别构建并打不同标签，手动管理。**多架构镜像（Multi-Architecture Image）** 用一个标签搞定：Docker 会根据拉取平台的架构自动下载对应版本。

---

## 1. 前置条件

- macOS 操作系统（Intel 或 Apple Silicon 均可）
- Docker Desktop 已安装并正常运行（版本 ≥ 19.03，推荐最新版）
- 已注册阿里云账号并创建了命名空间
- 已登录阿里云镜像仓库

```bash
docker login --username=你的账号 registry.cn-beijing.aliyuncs.com
```

---

## 2. 理解问题

在 macOS 上直接执行多架构构建：

```bash
docker buildx build --platform=linux/amd64,linux/arm64 -t your-image --push .
```

会报错：

```
ERROR: multiple platforms feature is currently not supported for docker driver.
```

**原因**：Docker 默认的 buildx 驱动名为 `docker`，它仅支持单一平台构建。要同时构建多个架构，需要切换到 `docker-container` 驱动，该驱动利用 QEMU 模拟非本地架构。

---

## 3. 完整解决步骤

### 3.1 检查当前 builder 状态

```bash
docker buildx ls
```

输出示例：

```
NAME/NODE    DRIVER/ENDPOINT   STATUS   BUILDKIT   PLATFORMS
default      docker            default  v0.11.7    linux/arm64
```

如果 `default` 节点的 `DRIVER` 为 `docker`，且 `PLATFORMS` 仅包含当前 Mac 的架构（如 `linux/arm64`），则说明不支持多平台。

### 3.2 创建新的 builder 实例

```bash
docker buildx create --use --name multiarch-builder
```

| 参数 | 作用 |
|------|------|
| `--use` | 自动切换到新创建的 builder |
| `--name` | 自定义名称，方便管理 |

该命令会自动使用 `docker-container` 驱动，这是多平台支持所需的关键。

### 3.3 启动并检查支持的平台

```bash
docker buildx inspect --bootstrap
```

`--bootstrap` 会启动构建器容器，并输出详细信息。你应该看到类似：

```
Name:   multiarch-builder
Driver: docker-container
...
Platforms: linux/amd64, linux/arm64, linux/arm/v7, linux/arm/v6, linux/386, linux/ppc64le, linux/s390x
```

确保列表中包含 `linux/amd64` 和 `linux/arm64`。如果没有，运行以下命令注册 QEMU 模拟器（Docker Desktop 通常已内置，但可手动更新）：

```bash
docker run --privileged --rm tonistiigi/binfmt --install all
```

### 3.4 确认当前活跃的 builder

再次运行 `docker buildx ls`，看到 `multiarch-builder` 前有 `*` 标记，表示已激活：

```
NAME/NODE              DRIVER/ENDPOINT   STATUS   BUILDKIT   PLATFORMS
* multiarch-builder    docker-container  running  v0.12.5    linux/amd64, linux/arm64, ...
  default              docker            default  v0.11.7    linux/arm64
```

### 3.5 构建并推送多架构镜像

假设你的项目根目录包含 Dockerfile，执行：

```bash
docker buildx build \
  --platform=linux/amd64,linux/arm64 \
  -t registry.cn-beijing.aliyuncs.com/deanmr/deantech:guac-gateway \
  --push .
```

| 参数 | 作用 |
|------|------|
| `--platform` | 指定目标架构列表（用逗号分隔） |
| `-t` | 镜像标签，使用你的仓库地址 |
| `--push` | 构建成功后直接推送到远程仓库 |

:::note
必须使用 `--push`，因为多架构镜像清单（manifest list）无法通过 `--load` 加载到本地 Docker 引擎——`--load` 只支持单架构。
:::

### 3.6 观察构建过程

构建过程中你会看到：

1. 同时拉取两个架构的基础镜像
2. 分别为 `linux/arm64` 和 `linux/amd64` 执行构建步骤（FROM、RUN、COPY 等）
3. 最后导出 manifest list（镜像清单）并推送

如果出现类似以下警告，可忽略（不影响最终产物）：

```
WARN: Requested platforms linux/arm64 do not match result platforms linux/amd64,linux/arm64
```

### 3.7 验证结果

**方法一：查看 manifest 信息**

```bash
docker manifest inspect registry.cn-beijing.aliyuncs.com/deanmr/deantech:guac-gateway
```

输出中 `manifests` 数组应包含两个条目，分别对应 `"architecture": "amd64"` 和 `"architecture": "arm64"`。

**方法二：拉取测试**

在 amd64 机器上执行：

```bash
docker pull registry.cn-beijing.aliyuncs.com/deanmr/deantech:guac-gateway
docker inspect <镜像ID> | grep Architecture
# 应显示 amd64
```

在 arm64 机器（如 Apple Silicon Mac）上拉取则显示 `arm64`。

---

## 4. 日常使用与管理

### 4.1 切换 builder

```bash
# 切换回默认的 default builder
docker buildx use default

# 再次切换到 multiarch-builder
docker buildx use multiarch-builder
```

### 4.2 删除 builder（不再需要时）

```bash
docker buildx rm multiarch-builder
```

### 4.3 仅构建单架构（不推送）

若只需构建当前架构的镜像并加载到本地：

```bash
docker buildx build --platform=linux/amd64 -t myapp:amd64 --load .
```

---

## 5. 常见问题与故障排查

| 问题 | 解决方法 |
|------|----------|
| 创建 builder 后构建依然报错 `multiple platforms...` | 检查是否确实切换了 builder：`docker buildx ls`，确保 `*` 在 `multiarch-builder` 上 |
| 构建时卡在 pulling base image | 网络问题，配置镜像加速器，或换用其他基础镜像源如 `docker.m.daocloud.io` |
| 推送失败，权限错误 | 确保已登录：`docker login --username=你的用户名 registry.cn-beijing.aliyuncs.com`，检查仓库命名空间是否存在 |
| Apple Silicon Mac 上构建 amd64 镜像非常慢 | QEMU 模拟有性能开销，属正常现象。可考虑使用 GitHub Actions 等 CI 平台并行构建 |
| 警告 `Requested platforms ... do not match` | 忽略，不影响最终产物，属于 buildx 内部检查的边界情况 |

---

## 6. 核心命令速查

```bash
# 创建多架构 builder
docker buildx create --use --name multiarch-builder

# 启动并查看支持平台
docker buildx inspect --bootstrap

# 构建并推送多架构镜像
docker buildx build \
  --platform=linux/amd64,linux/arm64 \
  -t your-registry/image:tag \
  --push .

# 查看镜像清单
docker manifest inspect your-registry/image:tag

# 切换 builder
docker buildx use <name>

# 删除 builder
docker buildx rm <name>
```

---

## 7. 总结

通过切换至 `docker-container` 驱动的 builder，你可以在 macOS 上一键构建并推送多架构镜像（`linux/amd64`, `linux/arm64`）。之后任何架构的服务器拉取该镜像时，Docker 会自动选择匹配的版本，极大简化了多平台应用的分发流程。

> 本文内容整理自微信公众号"院长技术"的实战分享，结合 Docker 官方 buildx 文档补充而成。

## 参考资料

- [Docker Buildx 官方文档](https://docs.docker.com/build/building/multi-platform/)
- [Docker 多架构镜像](https://docs.docker.com/build/building/multi-platform/)
- [tonistiigi/binfmt - QEMU 模拟器安装器](https://github.com/tonistiigi/binfmt)
