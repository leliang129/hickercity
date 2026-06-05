import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';

const readBuiltFile = (relativePath) => {
  const filePath = join(process.cwd(), 'build', relativePath);
  assert.equal(existsSync(filePath), true, `Missing build artifact: ${relativePath}`);
  return readFileSync(filePath, 'utf8');
};

const extractSidebarMarkup = (html) => {
  const match = html.match(/aria-label="文档侧边栏"[\s\S]*?<\/nav>/);
  assert.ok(match, 'Expected docs sidebar markup to be present');
  return match[0];
};

test('homepage build artifact exists', () => {
  const html = readBuiltFile('index.html');
  assert.match(html, /CloudOps Hub/);
});

test('existing doc routes still build', () => {
  const aboutHtml = readBuiltFile('about/index.html');
  const kubeHtml = readBuiltFile('cloud-native/kubernetes/index.html');

  assert.match(aboutHtml, /关于本站/);
  assert.match(kubeHtml, /Kubernetes/);
});

test('cloud-native docs sidebar is scoped to cloud-native content', () => {
  const html = readBuiltFile('cloud-native/index.html');
  const sidebar = extractSidebarMarkup(html);

  assert.match(sidebar, /云原生/);
  assert.match(sidebar, /Kubernetes/);
  assert.doesNotMatch(sidebar, /中间件/);
  assert.doesNotMatch(sidebar, /DevOps/);
  assert.doesNotMatch(sidebar, /worklog/);
});

test('middleware docs sidebar is scoped to middleware content', () => {
  const html = readBuiltFile('middleware/index.html');
  const sidebar = extractSidebarMarkup(html);

  assert.match(sidebar, /href="\/middleware\/"/);
  assert.match(sidebar, /MySQL/);
  assert.doesNotMatch(sidebar, /云原生/);
  assert.doesNotMatch(sidebar, /DevOps/);
  assert.doesNotMatch(sidebar, /worklog/);
});

test('docs navbar links section labels to their landing docs', () => {
  const html = readBuiltFile('cloud-native/index.html');

  assert.match(html, /<a[^>]+href="\/cloud-native\/"[^>]*>云原生<\/a>/);
  assert.match(html, /<a[^>]+href="\/middleware\/"[^>]*>中间件<\/a>/);
  assert.match(html, /<a[^>]+href="\/devops\/"[^>]*>DevOps<\/a>/);
  assert.match(html, /<a[^>]+href="\/about\/?"[^>]*>关于我<\/a>/);
});

test('docker docs sidebar is a flat article list under docker', () => {
  const html = readBuiltFile('cloud-native/docker/index.html');
  const sidebar = extractSidebarMarkup(html);

  assert.match(sidebar, /安装与初始化/);
  assert.match(sidebar, /镜像基础操作/);
  assert.match(sidebar, /容器基础操作/);
  assert.match(sidebar, /Dockerfile 与构建/);
  assert.match(sidebar, /多架构构建/);
  assert.match(sidebar, /数据卷与网络/);
  assert.match(sidebar, /Compose 编排/);
  assert.match(sidebar, /生产化最佳实践/);
  assert.doesNotMatch(sidebar, /入门与基础操作/);
  assert.doesNotMatch(sidebar, /镜像构建与发布/);
  assert.doesNotMatch(sidebar, /运行时与多容器编排/);
  assert.doesNotMatch(sidebar, /生产实践与交付/);
});

test('legacy docker routes remain buildable after the reorganization', () => {
  const installHtml = readBuiltFile('cloud-native/docker/install/index.html');
  const imageCommandsHtml = readBuiltFile('cloud-native/docker/image-commands/index.html');
  const containerCommandsHtml = readBuiltFile('cloud-native/docker/container-commands/index.html');
  const composeHtml = readBuiltFile('cloud-native/docker/compose/index.html');

  assert.match(installHtml, /安装 Docker/);
  assert.match(imageCommandsHtml, /镜像/);
  assert.match(containerCommandsHtml, /容器/);
  assert.match(composeHtml, /Docker Compose/);
});

test('argocd index becomes a series overview page', () => {
  const html = readBuiltFile('cloud-native/argocd/index.html');

  assert.match(html, /ArgoCD 学习地图/);
  assert.match(html, /GitOps/);
  assert.match(html, /安装与初始化/);
  assert.match(html, /端到端 GitOps 落地案例/);
});

test('argocd series routes build successfully', () => {
  const routes = [
    'cloud-native/argocd/getting-started/index.html',
    'cloud-native/argocd/installation-and-bootstrap/index.html',
    'cloud-native/argocd/application-model/index.html',
    'cloud-native/argocd/sync-and-diff/index.html',
    'cloud-native/argocd/helm-and-kustomize/index.html',
    'cloud-native/argocd/app-of-apps-and-multi-env/index.html',
    'cloud-native/argocd/operations-and-troubleshooting/index.html',
    'cloud-native/argocd/end-to-end-gitops-case/index.html',
  ];

  routes.forEach((route) => {
    const html = readBuiltFile(route);
    assert.match(html, /ArgoCD|GitOps|Application|sync|Helm|Kustomize|Project/i);
  });
});

test('argocd docs sidebar expands the generated series items', () => {
  const html = readBuiltFile('cloud-native/argocd/index.html');
  const sidebar = extractSidebarMarkup(html);

  assert.match(sidebar, /ArgoCD/);
  assert.match(sidebar, /GitOps 与 ArgoCD 基础/);
  assert.match(sidebar, /安装与初始化/);
  assert.match(sidebar, /Application 资源模型/);
  assert.match(sidebar, /同步、Diff 与自愈/);
  assert.match(sidebar, /Helm 与 Kustomize 管理方式/);
  assert.match(sidebar, /App of Apps 与多环境组织/);
  assert.match(sidebar, /运维与故障排查/);
  assert.match(sidebar, /端到端 GitOps 落地案例/);
});

test('grafana index becomes a series overview page', () => {
  const html = readBuiltFile('cloud-native/grafana/index.html');

  assert.match(html, /Grafana 学习地图/);
  assert.match(html, /Dashboard/);
  assert.match(html, /变量与交互/);
  assert.match(html, /告警与通知/);
});

test('grafana series routes build successfully', () => {
  const routes = [
    'cloud-native/grafana/getting-started/index.html',
    'cloud-native/grafana/dashboard-foundations/index.html',
    'cloud-native/grafana/panels-and-queries/index.html',
    'cloud-native/grafana/variables-and-interactions/index.html',
    'cloud-native/grafana/alerting-and-notifications/index.html',
    'cloud-native/grafana/folders-permissions-and-sharing/index.html',
    'cloud-native/grafana/operations-and-troubleshooting/index.html',
    'cloud-native/grafana/end-to-end-observability-case/index.html',
  ];

  routes.forEach((route) => {
    const html = readBuiltFile(route);
    assert.match(html, /Grafana|Dashboard|Panel|Prometheus|alert|folder|query/i);
  });
});

test('grafana docs sidebar expands the generated series items', () => {
  const html = readBuiltFile('cloud-native/grafana/index.html');
  const sidebar = extractSidebarMarkup(html);

  assert.match(sidebar, /Grafana/);
  assert.match(sidebar, /Grafana 与可观测化入门/);
  assert.match(sidebar, /Dashboard 设计基础/);
  assert.match(sidebar, /Panel 与查询实践/);
  assert.match(sidebar, /变量与交互/);
  assert.match(sidebar, /告警与通知/);
  assert.match(sidebar, /目录、权限与分享/);
  assert.match(sidebar, /运维与故障排查/);
  assert.match(sidebar, /端到端可观测化案例/);
});
