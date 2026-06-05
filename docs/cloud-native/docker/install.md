---
title: Docker 安装与环境初始化
description: 基于官方文档整理 Docker 在 macOS、Windows 与 Ubuntu 上的安装步骤与初始化检查项。
sidebar_label: 安装与初始化
sidebar_position: 1
slug: /cloud-native/docker/install/
---

这篇文档整理本地开发和常见 Linux 主机上的 Docker 安装流程。

## 选择安装方式

- macOS：优先安装 Docker Desktop
- Windows：优先安装 Docker Desktop，并使用 WSL 2 后端
- Ubuntu：服务器或开发机优先安装 Docker Engine

## macOS 安装 Docker Desktop

适用场景：

- 本地开发
- 需要图形界面管理容器、镜像和卷

安装前检查：

- 使用受支持的 macOS 版本
- 至少 4 GB 内存
- Apple Silicon 和 Intel 选择对应安装包
- 有些命令行工具仍建议安装 Rosetta 2

```bash
softwareupdate --install-rosetta
```

安装步骤：

1. 从 [Docker Desktop for Mac](https://docs.docker.com/desktop/setup/install/mac-install/) 下载对应芯片版本的安装包。
2. 双击 `Docker.dmg`。
3. 将 `Docker.app` 拖到 `Applications`。
4. 打开 `Applications/Docker.app`。
5. 接受许可协议并完成首次初始化。

## Windows 安装 Docker Desktop

适用场景：

- 本地开发
- 主要运行 Linux 容器

安装前检查：

- Windows 10 22H2 或 Windows 11 23H2 及以上
- 建议使用 WSL 2 后端
- WSL 版本建议 2.1.5 或更高
- BIOS/UEFI 已开启虚拟化

先检查 WSL：

```powershell
wsl --version
```

安装步骤：

1. 从 [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/) 下载安装程序。
2. 运行 `Docker Desktop Installer.exe`。
3. 选择 `Use WSL 2 instead of Hyper-V`。
4. 完成安装后启动 Docker Desktop。
5. 首次启动时接受许可协议。

命令行安装：

```powershell
Start-Process 'Docker Desktop Installer.exe' -Wait -ArgumentList 'install', '--user'
```

说明：

- `--user` 是单用户安装模式，适合个人开发机
- 需要 Windows 容器时，通常使用全用户安装模式

## Linux 一键安装脚本

官方提供了便捷脚本，一行命令完成安装：

```bash
curl -fsSL https://get.docker.com | bash -s docker
# 可指定镜像源: curl -fsSL https://get.docker.com | bash -s docker --mirror Aliyun
sudo systemctl enable --now docker
sudo docker run --rm hello-world
```

:::caution
一键脚本适合快速验证和开发环境。生产环境建议走[官方仓库安装](#ubuntu-安装-docker-engine)，便于版本管理和安全审计。
:::

## Ubuntu 安装 Docker Engine

适用场景：

- 云主机
- 服务器
- 本地 Linux 开发环境

安装前检查：

- 建议使用受支持的 Ubuntu 版本，例如 22.04 LTS 或 24.04 LTS
- 先卸载系统里可能冲突的旧包

卸载冲突包：

```bash
for pkg in docker.io docker-doc docker-compose docker-compose-v2 podman-docker containerd runc; do
  sudo apt remove -y $pkg
done
```

配置官方仓库：

```bash
sudo apt update
sudo apt install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
```

安装 Docker：

```bash
sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

启动并检查服务：

```bash
sudo systemctl status docker
sudo systemctl start docker
```

把当前用户加入 `docker` 组，避免每次都用 `sudo`：

```bash
sudo usermod -aG docker $USER
newgrp docker
```

## 安装后验证

先检查版本：

```bash
docker version
docker compose version
```

再运行测试容器：

```bash
docker run hello-world
```

继续检查运行时状态：

```bash
docker info
```

## 常见初始化动作

- 登录镜像仓库：`docker login`
- 配置国内或企业镜像加速
- 为项目准备 `.dockerignore`
- 开始使用 `docker compose` 管理本地依赖

## 常见问题

### Linux 上执行 `docker` 提示 permission denied

通常是当前用户还没加入 `docker` 组，或者终端会话还没刷新。

```bash
sudo usermod -aG docker $USER
newgrp docker
```

### Windows 上 Docker Desktop 启动失败

优先检查：

- `wsl --version` 是否满足要求
- WSL 2 是否启用
- BIOS 虚拟化是否开启

### Ubuntu 上安装后服务没起来

先手动启动，再看状态：

```bash
sudo systemctl start docker
sudo systemctl status docker
```

## 参考资料

- [Install Docker Desktop on Mac](https://docs.docker.com/desktop/setup/install/mac-install/)
- [Install Docker Desktop on Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
- [Install Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/)
