---
title: NVM 安装与使用
description: Node Version Manager (nvm) 的完整安装指南与常用操作
sidebar_position: 1
---

## 什么是 NVM

NVM（Node Version Manager）是 Node.js 的版本管理工具，允许你在同一台机器上安装和切换多个 Node.js 版本。

### 为什么需要 NVM

- 🔄 **多版本共存** — 不同项目可能需要不同的 Node.js 版本
- 🧪 **快速切换** — 一条命令即可切换 Node 版本
- 🛡️ **隔离环境** — 全局 npm 包按版本隔离，互不干扰
- 📦 **便捷安装** — 无需 sudo 权限，安装到用户目录

---

## 安装 NVM

### macOS / Linux

#### 方式一：curl 安装（推荐）

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.2/install.sh | bash
```

#### 方式二：wget 安装

```bash
wget -qO- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.2/install.sh | bash
```

:::tip
安装脚本会自动将 nvm 配置添加到 shell 配置文件（`~/.bashrc`、`~/.zshrc` 或 `~/.profile`）。
:::

#### 手动加载 NVM

如果安装后 `nvm` 命令不可用，手动添加以下内容到 `~/.zshrc`：

```bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"  # 加载 nvm
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/bash_completion"  # 加载 nvm bash_completion
```

然后重新加载配置：

```bash
source ~/.zshrc
```

#### 验证安装

```bash
nvm --version
# 输出示例：0.40.2
```

### Windows

Windows 用户使用 [nvm-windows](https://github.com/coreybutler/nvm-windows/releases)：

1. 下载 `nvm-setup.exe`
2. 运行安装程序，按提示完成安装
3. 打开终端验证：

```powershell
nvm version
```

:::caution
nvm-windows 与 nvm（Unix 版）语法略有差异，请参考[官方文档](https://github.com/coreybutler/nvm-windows#usage)。
:::

---

## 常用命令

### 安装 Node.js

```bash
# 安装最新的 LTS 版本
nvm install --lts

# 安装指定版本
nvm install 20.11.0

# 安装最新的稳定版
nvm install node

# 安装最新的 LTS 版本并迁移全局包
nvm install --lts --reinstall-packages-from=current
```

### 查看版本

```bash
# 列出所有已安装的版本
nvm ls

# 列出所有可用的 LTS 版本
nvm ls-remote --lts

# 查看当前使用的版本
nvm current
```

### 切换版本

```bash
# 切换到指定版本
nvm use 20

# 切换到 LTS 版本
nvm use --lts

# 切换回系统默认版本
nvm use system
```

### 设置默认版本

```bash
# 设置默认 Node 版本（新终端自动使用）
nvm alias default 20

# 设置默认版本为最新 LTS
nvm alias default lts/*
```

### 卸载版本

```bash
# 卸载指定版本
nvm uninstall 18.15.0
```

### 其他实用命令

```bash
# 在当前版本下运行特定命令
nvm exec 18 npm run build

# 查看 nvm 配置
nvm which 20

# 查看帮助
nvm --help
```

---

## .nvmrc 文件

在项目根目录创建 `.nvmrc` 文件，指定项目所需的 Node 版本：

```bash
echo "20" > .nvmrc
```

之后在项目目录中运行 `nvm use` 即可自动切换到指定版本：

```bash
cd my-project
nvm use
# Found '/path/to/project/.nvmrc' with version <20>
# Now using node v20.11.0
```

### 自动切换（可选）

在 `~/.zshrc` 中添加以下脚本，实现进入目录时自动切换：

```bash
# 进入目录时自动读取 .nvmrc 并切换 Node 版本
autoload -U add-zsh-hook
load-nvmrc() {
  if [[ -f .nvmrc && -r .nvmrc ]]; then
    nvm use
  fi
}
add-zsh-hook chpwd load-nvmrc
load-nvmrc
```

---

## 国内镜像加速

如果下载 Node.js 速度慢，可以配置淘宝镜像：

```bash
# 设置镜像源
export NVM_NODEJS_ORG_MIRROR=https://npmmirror.com/mirrors/node

# 建议写入 shell 配置文件
echo 'export NVM_NODEJS_ORG_MIRROR=https://npmmirror.com/mirrors/node' >> ~/.zshrc
```

---

## 常见问题

### 1. 安装后 nvm 命令找不到

确保 shell 配置文件中已加载 nvm：

```bash
source ~/.bashrc   # 或 source ~/.zshrc
```

如果仍然无效，关闭终端重新打开。

### 2. nvm use 切换版本不生效

检查是否在 `.zshrc` 或 `.bashrc` 中正确加载了 nvm，确保加载脚本在文件末尾。

### 3. 全局 npm 包丢失

切换版本后全局包不会自动迁移。安装新版本时使用 `--reinstall-packages-from` 参数：

```bash
nvm install 20 --reinstall-packages-from=18
```

### 4. macOS 上权限错误

nvm 安装到 `$HOME/.nvm`，不需要 sudo。如果之前使用 sudo 安装了 Node，先卸载：

```bash
sudo rm -rf /usr/local/{lib/node{,/.npm,_modules},bin,share/man}/{npm*,node*,man1/node*}
```

### 5. 卸载 NVM

```bash
# 移除 nvm 目录
rm -rf "$NVM_DIR"

# 删除 shell 配置中的 nvm 相关内容
# 编辑 ~/.zshrc 或 ~/.bashrc，删除 nvm 相关行
```

---

## 最佳实践

| 场景 | 建议 |
|------|------|
| 生产项目 | 使用 `.nvmrc` 锁定版本，团队成员统一 |
| CI/CD | 在构建脚本中指定 `nvm use` 确保版本一致 |
| 多项目开发 | 使用 `nvm alias default lts/*` 保持默认版本为最新 LTS |
| 尝鲜新特性 | 使用 `nvm install node` 安装最新版测试 |
| 长期维护 | 定期运行 `nvm ls-remote --lts` 查看新 LTS 版本 |

---

## 参考链接

- [NVM 官方仓库](https://github.com/nvm-sh/nvm)
- [NVM Windows](https://github.com/coreybutler/nvm-windows)
- [Node.js 官网](https://nodejs.org/)
- [npm 中文镜像](https://npmmirror.com/)
