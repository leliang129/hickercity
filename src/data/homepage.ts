import {siteNavItems} from './siteNavigation';

export {siteNavItems};

export const heroStats = [
  {icon: 'file', value: '128', label: '文章总数'},
  {icon: 'folder', value: '15', label: '分类'},
  {icon: 'eye', value: '25K+', label: '访问量'},
  {icon: 'share', value: '120', label: '分享数'},
] as const;

export const techItems = [
  {label: 'Kubernetes', href: '/cloud-native/kubernetes/', icon: 'https://cdn.simpleicons.org/kubernetes/326CE5'},
  {label: 'Prometheus', href: '/cloud-native/prometheus/', icon: 'https://cdn.simpleicons.org/prometheus/E6522C'},
  {label: 'Grafana', href: '/cloud-native/grafana/', icon: 'https://cdn.simpleicons.org/grafana/F46800'},
  {label: 'Alertmanager', href: '/cloud-native/alertmanager/', icon: 'https://cdn.simpleicons.org/prometheus/F43F5E'},
  {label: 'Docker', href: '/cloud-native/docker/', icon: 'https://cdn.simpleicons.org/docker/2496ED'},
  {label: 'ArgoCD', href: '/cloud-native/argocd/', icon: 'https://cdn.simpleicons.org/argo/EF7B4D'},
  {label: 'Argo Rollouts', href: '/cloud-native/argo-rollouts/', icon: 'https://cdn.simpleicons.org/argo/3B82F6'},
  {label: 'MySQL', href: '/middleware/mysql/', icon: 'https://cdn.simpleicons.org/mysql/4479A1'},
  {label: 'Elasticsearch', href: '/middleware/elasticsearch/', icon: 'https://cdn.simpleicons.org/elasticsearch/FFCC00'},
  {label: 'Redis', href: '/middleware/redis/', icon: 'https://cdn.simpleicons.org/redis/DC382D'},
  {label: 'Kafka', href: '/middleware/kafka/', icon: 'https://cdn.simpleicons.org/apachekafka/111827'},
  {label: 'GitLab', href: '/devops/gitlab/', icon: 'https://cdn.simpleicons.org/gitlab/FC6D26'},
  {label: 'Jenkins', href: '/devops/jenkins/', icon: 'https://cdn.simpleicons.org/jenkins/D24939'},
] as const;

export const hotArticles = [
  {rank: 1, title: 'Kubernetes Pod 创建流程详解', href: '/cloud-native/kubernetes/', tag: 'Kubernetes', tagClass: 'tag-blue', views: '3.2K'},
  {rank: 2, title: 'Prometheus 监控实战：从入门到精通', href: '/cloud-native/prometheus/', tag: 'Prometheus', tagClass: 'tag-orange', views: '2.1K'},
  {rank: 3, title: 'Grafana 可视化最佳实践', href: '/cloud-native/grafana/', tag: 'Grafana', tagClass: 'tag-orange', views: '1.8K'},
  {rank: 4, title: 'Docker 镜像构建与优化指南', href: '/cloud-native/docker/', tag: 'Docker', tagClass: 'tag-blue', views: '1.5K'},
  {rank: 5, title: 'ArgoCD 实现 GitOps 自动化部署', href: '/cloud-native/argocd/', tag: 'ArgoCD', tagClass: 'tag-green', views: '1.2K'},
] as const;

export const latestArticles = [
  {
    title: '使用 Argo Rollouts 实现 Kubernetes 灰度发布',
    excerpt: '详细如何使用 Argo Rollouts 实现蓝绿部署、金丝雀发布等高级发布策略。',
    tags: [
      {label: 'Argo Rollouts', className: 'tag-green'},
      {label: 'Kubernetes', className: 'tag-blue'},
    ],
    date: '2024-05-20',
    views: '892',
    thumbClass: 'thumb-rollouts',
    href: '/cloud-native/argo-rollouts/',
  },
  {
    title: 'MySQL 索引原理与优化实践',
    excerpt: '深入剖析 MySQL 索引原理，结合实际案例讲解索引优化技巧。',
    tags: [
      {label: 'MySQL', className: 'tag-blue'},
      {label: '数据库', className: 'tag-green'},
    ],
    date: '2024-05-18',
    views: '756',
    thumbClass: 'thumb-mysql',
    href: '/middleware/mysql/',
  },
  {
    title: 'Elasticsearch 集群搭建与性能调优',
    excerpt: '从零搭建 ES 集群，详解分片、副本、性能调优等核心知识点。',
    tags: [
      {label: 'Elasticsearch', className: 'tag-green'},
      {label: '搜索引擎', className: 'tag-violet'},
    ],
    date: '2024-05-16',
    views: '623',
    thumbClass: 'thumb-elastic',
    href: '/middleware/elasticsearch/',
  },
] as const;

export const updates = [
  {title: '使用 Argo Rollouts 实现灰度发布', href: '/cloud-native/argo-rollouts/', date: '2024-05-20'},
  {title: 'MySQL 索引原理与优化实践', href: '/middleware/mysql/', date: '2024-05-18'},
  {title: 'Elasticsearch 集群搭建与调优', href: '/middleware/elasticsearch/', date: '2024-05-16'},
  {title: 'Redis 持久化机制详解', href: '/middleware/redis/', date: '2024-05-14'},
  {title: 'Kafka 消息可靠性保证机制', href: '/middleware/kafka/', date: '2024-05-12'},
] as const;

export const socialLinks = [
  {label: 'GitHub', icon: 'github', href: 'https://github.com'},
  {label: '微信群', icon: 'message', href: '#'},
  {label: '邮箱', icon: 'mail', href: 'mailto:hello@example.com'},
  {label: 'RSS', icon: 'rss', href: '#'},
] as const;

export const values = [
  {icon: 'target', iconClass: 'blue', title: '实践导向', copy: '注重实际应用与最佳实践'},
  {icon: 'refresh', iconClass: 'green', title: '持续更新', copy: '保持内容的时效性与质量'},
  {icon: 'shareNodes', iconClass: 'violet', title: '开源分享', copy: '知识共享，共同进步'},
  {icon: 'messages', iconClass: 'orange', title: '交流学习', copy: '欢迎交流与讨论'},
] as const;
