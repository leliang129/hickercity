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

test('kafka index becomes a series overview page', () => {
  const html = readBuiltFile('middleware/kafka/index.html');

  assert.match(html, /Kafka 学习地图/);
  assert.match(html, /安装与初始化/);
  assert.match(html, /常用命令与 CLI 工具/);
  assert.match(html, /Topic/);
  assert.match(html, /端到端消息链路案例/);
});

test('kafka series routes build successfully', () => {
  const routes = [
    'middleware/kafka/getting-started/index.html',
    'middleware/kafka/installation-and-bootstrap/index.html',
    'middleware/kafka/common-commands-and-cli-tools/index.html',
    'middleware/kafka/topic-partition-and-replication/index.html',
    'middleware/kafka/producers-consumers-and-offsets/index.html',
    'middleware/kafka/reliability-and-delivery-semantics/index.html',
    'middleware/kafka/operations-and-troubleshooting/index.html',
    'middleware/kafka/performance-and-capacity-planning/index.html',
    'middleware/kafka/end-to-end-message-flow-case/index.html',
  ];

  routes.forEach((route) => {
    const html = readBuiltFile(route);
    assert.match(html, /Kafka|Topic|Partition|Producer|Consumer|Offset|可靠性|消息|Broker/i);
  });
});

test('kafka docs sidebar expands the generated series items', () => {
  const html = readBuiltFile('middleware/kafka/index.html');
  const sidebar = extractSidebarMarkup(html);

  assert.match(sidebar, /Kafka/);
  assert.match(sidebar, /Kafka 与事件流入门/);
  assert.match(sidebar, /安装与初始化/);
  assert.match(sidebar, /常用命令与 CLI 工具/);
  assert.match(sidebar, /Topic、Partition 与副本机制/);
  assert.match(sidebar, /生产者、消费者与位点管理/);
  assert.match(sidebar, /可靠性与交付语义/);
  assert.match(sidebar, /运维与故障排查/);
  assert.match(sidebar, /性能调优与容量规划/);
  assert.match(sidebar, /端到端消息链路案例/);
});

test('elasticsearch index becomes a series overview page', () => {
  const html = readBuiltFile('middleware/elasticsearch/index.html');

  assert.match(html, /Elasticsearch 学习地图/);
  assert.match(html, /安装与初始化/);
  assert.match(html, /Mapping/);
  assert.match(html, /端到端搜索链路案例/);
});

test('elasticsearch series routes build successfully', () => {
  const routes = [
    'middleware/elasticsearch/getting-started/index.html',
    'middleware/elasticsearch/installation-and-bootstrap/index.html',
    'middleware/elasticsearch/shards-replicas-and-cluster-model/index.html',
    'middleware/elasticsearch/mappings-fields-and-index-templates/index.html',
    'middleware/elasticsearch/query-dsl-and-aggregations/index.html',
    'middleware/elasticsearch/operations-and-troubleshooting/index.html',
    'middleware/elasticsearch/performance-and-capacity-planning/index.html',
    'middleware/elasticsearch/end-to-end-search-case/index.html',
  ];

  routes.forEach((route) => {
    const html = readBuiltFile(route);
    assert.match(html, /Elasticsearch|Index|Shard|Replica|Mapping|Query|聚合|搜索|cluster/i);
  });
});

test('elasticsearch docs sidebar expands the generated series items', () => {
  const html = readBuiltFile('middleware/elasticsearch/index.html');
  const sidebar = extractSidebarMarkup(html);

  assert.match(sidebar, /Elasticsearch/);
  assert.match(sidebar, /Elasticsearch 与搜索分析入门/);
  assert.match(sidebar, /安装与初始化/);
  assert.match(sidebar, /分片、副本与集群模型/);
  assert.match(sidebar, /Mapping、字段与索引模板/);
  assert.match(sidebar, /Query DSL 与聚合分析/);
  assert.match(sidebar, /运维与故障排查/);
  assert.match(sidebar, /性能调优与容量规划/);
  assert.match(sidebar, /端到端搜索链路案例/);
});

test('gitlab index becomes a series overview page', () => {
  const html = readBuiltFile('devops/gitlab/index.html');

  assert.match(html, /GitLab 学习地图/);
  assert.match(html, /安装与初始化/);
  assert.match(html, /Merge Request/);
  assert.match(html, /GitLab CI/);
  assert.match(html, /端到端交付案例/);
});

test('gitlab series routes build successfully', () => {
  const routes = [
    'devops/gitlab/getting-started/index.html',
    'devops/gitlab/installation-and-bootstrap/index.html',
    'devops/gitlab/repository-and-branch-strategy/index.html',
    'devops/gitlab/merge-request-and-code-review/index.html',
    'devops/gitlab/gitlab-ci-pipeline-basics/index.html',
    'devops/gitlab/runners-variables-and-artifacts/index.html',
    'devops/gitlab/permissions-and-project-governance/index.html',
    'devops/gitlab/operations-and-troubleshooting/index.html',
    'devops/gitlab/end-to-end-delivery-case/index.html',
  ];

  routes.forEach((route) => {
    const html = readBuiltFile(route);
    assert.match(html, /GitLab|MR|Merge Request|CI|Runner|权限|交付|pipeline/i);
  });
});

test('gitlab docs sidebar expands the generated series items', () => {
  const html = readBuiltFile('devops/gitlab/index.html');
  const sidebar = extractSidebarMarkup(html);

  assert.match(sidebar, /GitLab/);
  assert.match(sidebar, /GitLab 与团队协作入门/);
  assert.match(sidebar, /安装与初始化/);
  assert.match(sidebar, /仓库组织与分支策略/);
  assert.match(sidebar, /Merge Request 与代码评审/);
  assert.match(sidebar, /GitLab CI 与流水线基础/);
  assert.match(sidebar, /Runner、变量与制品管理/);
  assert.match(sidebar, /权限治理与项目管理/);
  assert.match(sidebar, /运维与故障排查/);
  assert.match(sidebar, /端到端交付案例/);
});

test('jenkins index becomes a series overview page', () => {
  const html = readBuiltFile('devops/jenkins/index.html');

  assert.match(html, /Jenkins 学习地图/);
  assert.match(html, /Pipeline/);
  assert.match(html, /共享库/);
  assert.match(html, /端到端流水线案例/);
});

test('jenkins series routes build successfully', () => {
  const routes = [
    'devops/jenkins/getting-started/index.html',
    'devops/jenkins/installation-and-bootstrap/index.html',
    'devops/jenkins/pipeline-and-jenkinsfile/index.html',
    'devops/jenkins/agents-tools-and-workspace/index.html',
    'devops/jenkins/shared-library-and-reuse/index.html',
    'devops/jenkins/credentials-and-parameterization/index.html',
    'devops/jenkins/plugin-and-controller-governance/index.html',
    'devops/jenkins/operations-and-troubleshooting/index.html',
    'devops/jenkins/end-to-end-pipeline-case/index.html',
  ];

  routes.forEach((route) => {
    const html = readBuiltFile(route);
    assert.match(html, /Jenkins|Pipeline|Agent|Workspace|凭据|插件|控制器|流水线/i);
  });
});

test('jenkins docs sidebar expands the generated series items', () => {
  const html = readBuiltFile('devops/jenkins/index.html');
  const sidebar = extractSidebarMarkup(html);

  assert.match(sidebar, /Jenkins/);
  assert.match(sidebar, /Jenkins 与持续交付入门/);
  assert.match(sidebar, /安装与初始化/);
  assert.match(sidebar, /Pipeline 与 Jenkinsfile/);
  assert.match(sidebar, /Agent、工具链与 Workspace/);
  assert.match(sidebar, /共享库与流水线复用/);
  assert.match(sidebar, /凭据与参数化执行/);
  assert.match(sidebar, /插件与控制器治理/);
  assert.match(sidebar, /运维与故障排查/);
  assert.match(sidebar, /端到端流水线案例/);
});
