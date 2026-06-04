---
title: 安装
description: 如何安装和配置 AstroBuild
---

## 环境要求

- **Node.js** 18 或更高版本
- **npm** / **pnpm** / **yarn** 包管理器

## 安装步骤

### 1. 克隆项目

```bash
git clone <your-repo-url>
cd astrobuild
```

### 2. 安装依赖

```bash
npm install
```

### 3. 启动开发服务器

```bash
npm run dev
```

开发服务器将在 `http://localhost:4321` 启动。

### 4. 构建生产版本

```bash
npm run build
```

构建产物输出到 `dist/` 目录。
