---
title: 配置
description: AstroBuild 的配置选项说明
---

## astro.config.mjs

AstroBuild 的配置文件为 `astro.config.mjs`，基于 Astro 配置并扩展了 Starlight 选项。

### 基本配置

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  integrations: [
    starlight({
      title: "我的文档",
      sidebar: [
        {
          label: "快速开始",
          items: [
            { label: "简介", slug: "getting-started/introduction" },
          ],
        },
      ],
    }),
  ],
});
```

### 侧边栏配置

侧边栏通过 `sidebar` 选项配置，支持分组和自动生成。

### 多语言支持

Starlight 内置国际化支持，通过 `locales` 选项配置多语言站点。
