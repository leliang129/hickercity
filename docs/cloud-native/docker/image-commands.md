---
title: 镜像基础操作
description: Docker 镜像的拉取、查看、标记、推送、导出导入与清理，覆盖所有常用镜像管理命令。
sidebar_label: 镜像基础操作
sidebar_position: 2
slug: /cloud-native/docker/image-commands/
---

# 镜像基础操作

## 搜索镜像

```bash
# 搜索 Docker Hub 上的镜像
docker search nginx

# 搜索并限制结果数
docker search --limit 10 nginx

# 只搜索官方镜像
docker search --filter is-official=true nginx

# 只搜索有星标的镜像
docker search --filter stars=1000 nginx
```

`docker search` 查询的是 Docker Hub 公开镜像，无法搜索私有仓库。搜索到镜像后，用 `docker pull` 拉取。

---

## 拉取镜像

```bash
# 拉取指定标签
docker pull nginx:alpine

# 拉取 latest 标签
docker pull nginx

# 从第三方仓库拉取
docker pull quay.io/prometheus/node-exporter:v1.8.0

# 从私有仓库拉取
docker pull registry.example.com/my-app:1.0.0

# 拉取所有架构的镜像（多架构清单）
docker pull --platform linux/amd64 nginx:alpine
```

### 镜像命名规则

```
[仓库地址/][用户名/]镜像名[:标签]
```

| 示例 | 说明 |
|------|------|
| `nginx` | Docker Hub 官方镜像，latest 标签 |
| `nginx:alpine` | 指定标签 |
| `library/nginx` | 官方镜像完整写法 |
| `username/my-app:v1` | 用户个人镜像 |
| `registry.example.com/my-app:1.0` | 私有仓库 |
| `quay.io/prometheus/node-exporter` | 第三方仓库 |

---

## 列出镜像

```bash
# 列出所有镜像
docker images

# 列出镜像 ID（简洁模式）
docker images -q

# 列出特定仓库的镜像
docker images nginx

# 列出悬空镜像（dangling image）
docker images --filter dangling=true

# 格式化为自定义输出
docker images --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"

# 以树形显示依赖关系（需要第三方工具 docktree）
```

`docker images` 的字段含义：

| 字段 | 说明 |
|------|------|
| `REPOSITORY` | 镜像仓库名 |
| `TAG` | 镜像标签 |
| `IMAGE ID` | 镜像唯一 ID（SHA256 前 12 位） |
| `CREATED` | 创建时间 |
| `SIZE` | 虚拟大小（含共享层） |

---

## 查看镜像详情

```bash
# 查看镜像的完整元数据
docker inspect nginx:alpine

# 查看镜像的构建历史（分层记录）
docker history nginx:alpine

# 限制 history 的输出行数
docker history --no-trunc nginx:alpine
```

`docker inspect` 返回的是 JSON 格式的完整元数据，包括：

- 镜像的架构和操作系统
- 各层的 SHA256 摘要
- 容器默认配置（CMD、ENV、EXPOSE、ENTRYPOINT 等）
- 镜像的创建时间和版本历史

`docker history` 展示的是构建每层时执行的 Dockerfile 指令：

```
IMAGE          CREATED       CREATED BY                                      SIZE
b2e2f3...   2 weeks ago   CMD ["node" "server.js"]                          0B
a1c4e7...   2 weeks ago   COPY . .                                          5.2MB
9f8d2b...   2 weeks ago   RUN npm ci --only=production                      42MB
...
```

---

## 标记镜像

```bash
# 给镜像添加一个新标签
docker tag my-app:latest my-app:1.0.0

# 为推送私有仓库做准备
docker tag my-app:latest registry.example.com/my-app:1.0.0

# 覆盖标签（如果已有则重新标记）
docker tag my-app:latest my-app:stable
```

:::tip
`docker tag` 不会复制镜像数据，只是给同一个镜像添加别名（类似硬链接）。多个标签指向同一个 IMAGE ID。
:::

---

## 推送镜像

```bash
# 登录仓库
docker login
docker login registry.example.com

# 推送镜像到仓库
docker push my-app:1.0.0

# 推送到私有仓库
docker push registry.example.com/my-app:1.0.0

# 推送所有标签
docker push --all-tags registry.example.com/my-app
```

推送前需要先用 `docker tag` 打上包含仓库地址的标签。

---

## 删除镜像

```bash
# 删除指定镜像（通过名称:标签）
docker rmi nginx:alpine

# 删除指定镜像（通过 IMAGE ID）
docker rmi abc123def456

# 强制删除（即使有容器依赖）
docker rmi -f nginx:alpine

# 删除多个镜像
docker rmi image1:tag image2:tag image3:tag

# 一次性删除所有悬空镜像
docker image prune

# 一次性删除所有未被使用的镜像
docker image prune -a
```

### 删除失败的常见原因

| 错误 | 原因 | 解决 |
|------|------|------|
| `image is being used by running container` | 镜像被运行中的容器引用 | 先 `docker stop` + `docker rm` 容器 |
| `image is referenced in multiple repositories` | 有多个标签指向同一镜像 | 用 IMAGE ID 删除或先删其他标签 |
| `permission denied` | 镜像受保护 | 检查是否有依赖，或用 `-f` |

---

## 导出与导入镜像

适合离线环境传输镜像：

```bash
# 将镜像保存为 tar 文件
docker save my-app:1.0.0 -o my-app.tar

# 保存多个镜像到同一文件
docker save my-app:1.0.0 nginx:alpine -o images.tar

# 从 tar 文件加载镜像
docker load -i my-app.tar

# 加载并显示详细输出
docker load -i my-app.tar --quiet
```

### save/load vs export/import

| 操作 | 保留历史层 | 保留元数据 | 文件大小 | 推荐场景 |
|------|-----------|-----------|---------|---------|
| `docker save` + `load` | ✅ | ✅ | 较大 | 传输整个镜像 |
| `docker export` + `import` | ❌ 扁平化 | ❌ | 较小 | 从容器快照创建镜像 |

见 [容器管理命令](/cloud-native/docker/container-commands/) 中的 `export`/`import` 说明。

---

## 清理镜像

```bash
# 清理悬空镜像（无标签且无用的镜像层）
docker image prune

# 清理所有未被使用的镜像（含已打标签的）
docker image prune -a

# 强制清理不提示确认
docker image prune -a -f

# 限制只清理 24 小时前的镜像
docker image prune -a --filter until=24h
```

### 各类清理命令对比

| 命令 | 清理内容 | 风险 |
|------|---------|------|
| `docker image prune` | 悬空镜像（dangling） | 低 |
| `docker image prune -a` | 所有未被使用的镜像 | 中——可能需要重新拉取 |
| `docker system prune` | 容器、网络、悬空镜像、构建缓存 | 中 |
| `docker system prune -a --volumes` | 全部 + 卷 | ⚠️ 高——卷数据永久删除 |

---

## 构建镜像

基础 `docker build` 命令（详细用法见 [镜像构建与 Dockerfile 最佳实践](/cloud-native/docker/image-build/)）：

```bash
# 从 Dockerfile 构建
docker build -t my-app:latest .

# 指定 Dockerfile 路径
docker build -f deploy/Dockerfile.prod -t my-app:latest .

# 构建时不使用缓存
docker build --no-cache -t my-app:latest .

# 指定平台
docker build --platform linux/amd64 -t my-app:latest .
```

---

## 登录与登出仓库

```bash
# 登录 Docker Hub
docker login

# 登录私有仓库
docker login registry.example.com

# 以交互方式登录（指定用户名）
docker login -u myuser

# 登出
docker logout
docker logout registry.example.com

# 查看当前登录状态
cat ~/.docker/config.json
```

登录信息存储在 `~/.docker/config.json` 中（base64 编码的密码或令牌）。

---

## 多架构镜像

```bash
# 查看镜像支持的平台
docker buildx imagetools inspect nginx:alpine

# 创建新的构建器实例
docker buildx create --name mybuilder --use

# 构建并推送多架构镜像
docker buildx build --platform linux/amd64,linux/arm64 -t my-app:latest --push .
```

多架构镜像让同一个标签在不同 CPU 架构（x86_64、ARM64）上自动拉取对应平台的镜像。

---

## 命令速查

```bash
docker search           # 搜索镜像
docker pull             # 拉取镜像
docker images           # 列出镜像
docker images -q        # 仅列出镜像 ID
docker inspect          # 查看镜像元数据
docker history          # 查看镜像分层历史
docker tag              # 标记镜像
docker push             # 推送镜像
docker rmi              # 删除镜像
docker image prune      # 清理悬空镜像
docker image prune -a   # 清理所有未使用镜像
docker save -o file     # 导出镜像到文件
docker load -i file     # 从文件导入镜像
docker build -t         # 构建镜像
docker login            # 登录仓库
docker logout           # 登出仓库
docker buildx           # 多架构构建工具
```

---

## 常见问题

### 磁盘空间被镜像占满

```bash
# 查看各镜像大小
docker system df

# 清理所有无用的镜像、容器、构建缓存
docker system prune -a -f
```

### 拉取镜像太慢

- 配置镜像加速器（华为云、阿里云、中科大等国内镜像源）
- 使用 `--platform` 避免拉取不必要的架构版本
- 在 `/etc/docker/daemon.json` 中配置 `registry-mirrors`

### 为什么同一个镜像显示多个标签

```bash
docker images nginx
REPOSITORY   TAG        IMAGE ID       SIZE
nginx        alpine     b2e2f3...      42MB
nginx        latest     b2e2f3...      42MB    # 同一个 IMAGE ID
nginx        1.25       b2e2f3...      42MB    # 还是同一个
```

多个标签可以指向同一个镜像（同一份数据），不会重复占用磁盘。

## 参考资料

- [Docker CLI 参考 — image](https://docs.docker.com/engine/reference/commandline/image/)
- [Docker 镜像存储](https://docs.docker.com/storage/storagedriver/)
- [多架构镜像](https://docs.docker.com/build/building/multi-platform/)
- [Docker Hub 镜像加速](https://docs.docker.com/desktop/settings/mac/#registry-mirrors)
