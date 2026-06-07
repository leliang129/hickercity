---
title: Grafana 与可观测化入门
description: 理解 Grafana 的角色、常见数据源，以及它在团队可观测化链路中的定位。
sidebar_position: 2
slug: /cloud-native/grafana/getting-started/
---

# Grafana 与可观测化入门

## 为什么先讲定位而不是先点界面

很多团队第一次接触 Grafana，是因为“需要做个监控大盘”。结果往往是把 CPU、内存、磁盘和几个业务指标拼在一页上，看起来很多，真正出问题时却仍然不知道该先看什么。

Grafana 不是“图表工具”这么简单。它真正解决的是：如何把分散的数据源组织成一套可读、可协作、可排障的观察界面。

## Grafana 在体系里负责什么

把职责分清楚很重要：

- Prometheus 负责采集和存储时序指标
- Loki 或 Elasticsearch 负责日志查询
- Tempo 或 Jaeger 负责调用链
- Grafana 负责把这些信息组织成 Dashboard、告警视图和共享入口

也就是说，Grafana 本身通常不生产数据，它负责消费并表达数据。

## 常见数据源

最常见的数据源组合包括：

- `Prometheus`：指标与 PromQL 查询
- `Loki`：日志聚合与 LogQL 查询
- `Elasticsearch`：日志或检索型数据
- `MySQL / PostgreSQL`：业务分析或运营报表
- `CloudWatch / Stackdriver`：云平台指标

一个最小的数据源 Provisioning 配置通常长这样：

```yaml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus.monitoring.svc:9090
    isDefault: true
```

这比手工在页面里点出来更适合长期维护和环境复制。

## 快速跑起一个本地 Grafana

如果只是本地体验，最常见方式是直接用 Docker：

```bash
docker run -d \
  --name grafana \
  -p 3000:3000 \
  grafana/grafana:latest
```

启动后访问 `http://localhost:3000`，默认账号通常是 `admin / admin`。登录后先做两件事：

- 修改默认密码
- 增加一个最基本的数据源，例如 Prometheus

如果你不想用容器，也可以直接用二进制包部署，适合放在单机 Linux 主机上做轻量运行或接入现有 systemd 管理。官方入口放这里：

- [Grafana OSS Linux 下载页](https://grafana.com/grafana/download?edition=oss&platform=linux)

如果你已经确认了目标版本，再按版本号下载对应的 `tar.gz` 包：

```bash
export GRAFANA_VERSION=<your-version>
wget https://dl.grafana.com/oss/release/grafana-${GRAFANA_VERSION}.linux-amd64.tar.gz
tar -xzf grafana-${GRAFANA_VERSION}.linux-amd64.tar.gz

sudo useradd --system --no-create-home --shell /sbin/nologin grafana
sudo mkdir -p /opt/grafana /etc/grafana /var/lib/grafana /var/log/grafana
sudo cp -r grafana-${GRAFANA_VERSION}/* /opt/grafana/
sudo cp /opt/grafana/conf/sample.ini /etc/grafana/grafana.ini
sudo chown -R grafana:grafana /opt/grafana /etc/grafana /var/lib/grafana /var/log/grafana
```

最少要把配置、数据和日志目录分清楚，避免所有内容都堆在解压目录里。比如在 `/etc/grafana/grafana.ini` 里明确这些路径：

```ini
[paths]
data = /var/lib/grafana
logs = /var/log/grafana
plugins = /var/lib/grafana/plugins
provisioning = /opt/grafana/conf/provisioning
```

然后为它补一个 `systemd` 服务：

```ini
[Unit]
Description=Grafana OSS
After=network.target

[Service]
User=grafana
Group=grafana
Type=simple
WorkingDirectory=/opt/grafana
ExecStart=/opt/grafana/bin/grafana server \
  --config=/etc/grafana/grafana.ini \
  --homepath=/opt/grafana
Restart=on-failure
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
```

保存到 `/etc/systemd/system/grafana.service` 后执行：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now grafana
sudo systemctl status grafana
```

如果服务正常，仍然默认监听 `3000` 端口。可以先用下面几个动作确认它已经跑起来：

- `ss -lntp | grep 3000`
- `curl -I http://127.0.0.1:3000`
- `journalctl -u grafana -n 50 --no-pager`

二进制部署的好处是目录和升级过程更可控，尤其适合已经有统一主机基线、日志采集和 systemd 管理规范的环境；代价是你需要自己处理升级、备份和权限细节。

## Dashboard 不是越多越好

一个健康的 Grafana 体系里，Dashboard 应该服务于明确场景，例如：

- 值班排障
- 发布观察
- 容量评估
- 管理层视图
- 服务级 SLI/SLO

如果一个 Dashboard 同时想做所有事，它最后通常什么都做不好。

## 常见误区

### 误区一：Grafana 等于监控系统

不对。Grafana 只是观察层，不负责完整的数据采集、存储与治理。没有稳定的数据源，Grafana 做得再漂亮也只是空壳。

### 误区二：先做大盘，后面再管结构

这会导致团队很快出现“谁都能建、谁都找不到、谁也不敢删”的情况。Dashboard、Folder 和命名规范最好一开始就有基本边界。

### 误区三：只看基础资源指标就够了

CPU 和内存很重要，但真正能支撑业务判断的，通常是延迟、错误率、吞吐量、队列深度、发布版本和上游依赖状态。

## 小结

Grafana 的价值不在于图表本身，而在于把多个数据源组织成团队的观察入口。下一篇会进入 Dashboard 设计基础，讲清楚一个看板到底该如何分层和布局。
