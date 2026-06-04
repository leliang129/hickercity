---
title: 基本用法
description: 了解如何编写和组织文档内容
---

## 文档组织

所有文档内容存放在项目根目录的 `docs/` 目录中。文件结构直接映射为 URL 路径。

```
docs/
├── index.md                    # 首页 → /
├── getting-started/
│   ├── introduction.md         # → /getting-started/introduction/
│   └── installation.md         # → /getting-started/installation/
└── guides/
    ├── basic-usage.md          # → /guides/basic-usage/
    └── configuration.md        # → /guides/configuration/
```

## Markdown 语法

Starlight 支持完整的 Markdown 语法，并扩展了以下功能：

### 代码块

```python
def hello():
    print("Hello, AstroBuild!")
```
