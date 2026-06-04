# CloudOps Hub Docs

云原生技术文档与实践 —— 基于 Docusaurus 3 构建的中文技术文档网站。

## 概览

CloudOps Hub 是一个面向云原生技术栈的中文文档项目，涵盖容器编排、监控告警、中间件运维、CI/CD 等领域的实践笔记与知识整理。

## 内容模块

| 模块 | 说明 |
|------|------|
| **云原生** | Docker、Kubernetes、Prometheus、Grafana、ArgoCD、Argo Rollouts、Alertmanager |
| **中间件** | Redis、Kafka、MySQL、Elasticsearch |
| **DevOps** | GitLab、Jenkins |
| **工作日志** | 运维工具记录、故障处理记录 |
| **快速开始** | 项目简介与安装指南 |
| **指南** | 配置说明与基本使用 |

## 技术栈

- **框架**: [Docusaurus](https://docusaurus.io/) 3.10+
- **语言**: TypeScript
- **前端**: React 19, MDX
- **样式**: 自定义 CSS + Google Fonts (Manrope, Noto Sans SC)
- **搜索**: Pagefind 全文搜索
- **测试**: Node.js 原生 Test Runner

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务（默认 http://localhost:4325）
npm start

# 构建静态站点
npm run build

# 本地预览构建产物
npm run serve

# 清理构建缓存
npm run clear
```

## 测试

使用 Node.js 内置 Test Runner 运行集成测试：

```bash
node --test tests/*.test.mjs
```

测试覆盖：
- 构建产物完整性检查
- 文档路由可访问性
- 侧边栏作用域隔离
- 导航栏链接正确性

## 项目结构

```
astrobuild/
├── docs/                    # Markdown 文档源文件
│   ├── about/               # 关于我
│   ├── cloud-native/        # 云原生 (Docker, K8s, Prometheus 等)
│   ├── devops/              # DevOps (GitLab, Jenkins)
│   ├── getting-started/     # 快速开始
│   ├── guides/              # 使用指南
│   ├── middleware/          # 中间件 (Redis, Kafka, MySQL, ES)
│   ├── superpowers/         # 扩展能力
│   └── worklog/             # 工作日志
├── src/                     # 主题与组件
│   ├── components/          # React 组件
│   ├── css/                 # 自定义样式
│   ├── data/                # 数据文件
│   ├── pages/               # 自定义页面
│   └── styles/              # 样式配置
├── static/                  # 静态资源
├── tests/                   # 集成测试
├── docusaurus.config.ts     # Docusaurus 配置
├── sidebars.ts              # 侧边栏配置
└── package.json
```

## 部署

构建后生成 `build/` 目录，可直接部署到任意静态托管服务（如 Nginx、Vercel、Cloudflare Pages 等）。

## 许可

本项目为个人知识库，仅供学习参考。
