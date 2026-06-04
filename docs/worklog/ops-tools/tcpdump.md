---
title: tcpdump 抓包指南
description: tcpdump 命令行抓包工具的使用技巧与实战案例
sidebar_position: 3
---

## 什么是 tcpdump

`tcpdump` 是 Linux / Unix 下最经典的网络抓包工具，基于 **libpcap** 库，可以将经过网卡的数据包截获并展示。它是运维排查网络问题、安全审计、协议分析的必备利器。

### 适用场景

- 🔍 **服务连通性排查** — 请求是否到达目标机器
- 📡 **协议分析** — 分析 TCP 握手、HTTP 头、DNS 查询
- 🐛 **应用故障定位** — 排查超时、丢包、重传
- 🛡️ **安全审计** — 检测异常流量、未授权访问
- 📊 **流量统计** — 统计连接数、请求频率

---

## 基本语法

```bash
tcpdump [选项] [过滤表达式]
```

### 常用选项

| 选项 | 说明 |
|------|------|
| `-i <接口>` | 指定网卡（`eth0`、`any` 等） |
| `-n` | 不解析主机名（避免 DNS 反向查询延迟） |
| `-nn` | 不解析主机名和端口名 |
| `-v` / `-vv` / `-vvv` | 详细输出，越多越详细 |
| `-c <数量>` | 抓取指定数量包后退出 |
| `-w <文件>` | 写入 pcap 文件 |
| `-r <文件>` | 读取 pcap 文件 |
| `-s <长度>` | 抓包截断长度，`0` 表示完整包 |
| `-A` | 以 ASCII 显示包内容 |
| `-X` | 以 Hex + ASCII 显示包内容 |
| `-t` | 不显示时间戳 |
| `-q` | 安静模式，减少输出 |
| `-l` | 行缓冲模式，适合管道 |

---

## 过滤器语法

tcpdump 使用 **BPF（Berkeley Packet Filter）** 语法。

### 主机过滤

```bash
# 指定源 IP
tcpdump src 192.168.1.100

# 指定目标 IP
tcpdump dst 10.0.0.1

# 指定 IP（源或目标）
tcpdump host 192.168.1.100

# 排除某个 IP
tcpdump not host 192.168.1.100

# IP 范围
tcpdump net 192.168.1.0/24

# 多个条件
tcpdump src 192.168.1.100 and dst 10.0.0.1
tcpdump host 192.168.1.100 or host 192.168.1.200
```

### 端口过滤

```bash
# 指定端口
tcpdump port 80
tcpdump port 443

# 端口范围
tcpdump portrange 8000-9000

# 源端口 / 目标端口
tcpdump src port 8080
tcpdump dst port 3306

# 排除端口
tcpdump not port 22
```

### 协议过滤

```bash
tcpdump tcp
tcpdump udp
tcpdump icmp
tcpdump arp

# 组合
tcpdump tcp and port 80
tcpdump udp and port 53
```

### TCP 标志位过滤

```bash
# SYN（建立连接）
tcpdump 'tcp[tcpflags] & (tcp-syn) != 0'

# SYN-ACK
tcpdump 'tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn|tcp-ack'

# RST（连接重置）
tcpdump 'tcp[tcpflags] & (tcp-rst) != 0'

# FIN
tcpdump 'tcp[tcpflags] & (tcp-fin) != 0'
```

### 高级过滤

```bash
# 包大小过滤
tcpdump greater 1000        # 大于 1000 字节
tcpdump less 64             # 小于 64 字节

# 特定 HTTP 方法（请求行包含 GET）
tcpdump -A -s 0 'tcp port 80 and (tcp[((tcp[12:1] & 0xf0) >> 2):4] = 0x47455420)'
```

---

## 输出解读

```text
14:32:15.123456 IP 192.168.1.100.54321 > 10.0.0.1.80: Flags [S], seq 123456789, win 65535, length 0
```

| 字段 | 含义 |
|------|------|
| `14:32:15.123456` | 时间戳（时:分:秒.微秒） |
| `IP` | 协议类型 |
| `192.168.1.100.54321` | 源 IP + 源端口 |
| `>` | 方向 |
| `10.0.0.1.80` | 目标 IP + 目标端口 |
| `Flags [S]` | TCP 标志（S=SYN, A=ACK, F=FIN, R=RST, P=PSH, .=无标志） |
| `seq` | 序列号 |
| `win` | 窗口大小 |
| `length` | 数据长度 |

### 常见标志组合

| 标志 | 含义 | 阶段 |
|------|------|------|
| `[S]` | SYN | 三次握手第一步 |
| `[S.]` | SYN-ACK | 三次握手第二步 |
| `[.]` | ACK | 确认应答 |
| `[P.]` | PSH-ACK | 推送数据 |
| `[F.]` | FIN-ACK | 断开连接 |
| `[R]` | RST | 连接重置（异常） |

---

## 实战案例

### 案例一：排查 HTTP 服务是否收到请求

**问题：** 客户端反馈访问 Nginx 没响应，判断请求是否到达服务器。

```bash
# 抓取 80 端口的 HTTP 请求
tcpdump -i eth0 -nn -A port 80

# 输出示例：
# GET /api/users HTTP/1.1
# Host: example.com
# User-Agent: curl/7.68.0
```

```bash
# 仅查看请求行，减少噪音
tcpdump -i eth0 -nn -A 'tcp port 80' 2>/dev/null | grep -E 'GET|POST|Host:'
```

**分析思路：**
- 看不到请求 → 防火墙/安全组/路由问题，请求未到达
- 看到请求但无响应 → 服务未监听或负载过高
- 看到请求和响应 → 问题在客户端或反向代理

---

### 案例二：跟踪 TCP 三次握手

**问题：** 连接超时频繁发生，判断是握手问题还是应用层问题。

```bash
# 只抓 TCP 握手包（SYN / SYN-ACK / ACK）
tcpdump -i eth0 -nn 'tcp[tcpflags] & (tcp-syn|tcp-fin) != 0' and host 192.168.1.100

# 输出：
# 14:32:15.123 IP 192.168.1.100.52134 > 10.0.0.1.3306: Flags [S]       ← 客户端发起 SYN
# 14:32:18.124 IP 192.168.1.100.52134 > 10.0.0.1.3306: Flags [S]       ← 3 秒后重传，无响应！
```

**分析思路：**

| 现象 | 原因 |
|------|------|
| 只有 SYN 无回包 | 目标端口未监听 / 防火墙丢弃 |
| SYN 后收到 RST | 端口未开放，服务未启动 |
| 握手时间 > 100ms | 网络延迟高或服务端负载大 |
| 多次 SYN 重传 | 丢包严重或服务端 SYN 队列满 |

---

### 案例三：调试 DNS 解析问题

**问题：** 容器内 DNS 解析失败，确认 DNS 查询是否发出。

```bash
# 抓取 DNS 查询和响应
tcpdump -i any -nn port 53

# 输出示例：
# 14:35:01.234 IP 10.0.0.5.45678 > 10.0.0.2.53: 12345+ A? api.example.com. (33)
# 14:35:01.256 IP 10.0.0.2.53 > 10.0.0.5.45678: 12345 NXDomain 0/1/0 (33)
```

**关键字段解读：**
- `A?` — 查询 A 记录
- `NXDomain` — 域名不存在（DNS 返回无此域名）
- `1/0/0` — 返回 1 条记录
- 只有查询无响应 → DNS 服务器不可达
- 返回 SERVFAIL → DNS 服务器内部错误

```bash
# 抓取 DNS 请求并写入文件供后续分析
tcpdump -i any -nn port 53 -w dns-debug.pcap
```

---

### 案例四：排查 MySQL 连接失败

**问题：** 应用连接 MySQL 报错 `Connection refused`。

```bash
# 抓取 MySQL 3306 端口流量
tcpdump -i eth0 -nn port 3306 -c 20

# 正常握手：
# 10.0.0.5.54321 > 10.0.0.3.3306: Flags [S]        ← 客户端 SYN
# 10.0.0.3.3306 > 10.0.0.5.54321: Flags [S.]       ← 服务端 SYN-ACK ✅ 正常
```

```bash
# 被拒绝：
# 10.0.0.5.54321 > 10.0.0.3.3306: Flags [S]
# 10.0.0.3.3306 > 10.0.0.5.54321: Flags [R.]       ← 服务端 RST ❌ 端口未开放
```

```bash
# 查看 MySQL 握手协议信息
tcpdump -i eth0 -nn -X port 3306 -c 5
```

**快速诊断清单：**

| 抓包现象 | 原因 | 解决 |
|----------|------|------|
| `[S]` 无回应 | 防火墙拦截 / MySQL 未监听 | 检查安全组和 bind-address |
| `[R.]` | MySQL 拒绝了连接 | 检查 `max_connections` / 用户权限 |
| `[S.]` 后无数据 | SSL 握手失败 | 检查 SSL 配置 |
| 正常握手但随后 FIN | 认证失败 | 检查用户密码 |

---

### 案例五：抓取 HTTP 响应内容定位应用错误

**问题：** API 返回 502，需查看上游服务实际返回内容。

```bash
# 抓取完整 HTTP 请求和响应
tcpdump -i any -A -s 0 'tcp port 8080' | grep -A 50 'HTTP/'

# 输出示例：
# HTTP/1.1 502 Bad Gateway
# Server: nginx
# Content-Length: 0
# Connection: keep-alive
```

```bash
# 写入文件然后在 Wireshark 中分析
tcpdump -i any -s 0 -w http-debug.pcap port 8080
```

---

### 案例六：检测 SYN Flood 攻击

**问题：** 服务器响应变慢，怀疑遭受 SYN Flood。

```bash
# 统计每秒 SYN 包数量
tcpdump -i eth0 -nn 'tcp[tcpflags] & tcp-syn != 0' | pv -l -i 1 > /dev/null

# 统计各 IP 的 SYN 包数量（Top 10）
tcpdump -i eth0 -nn 'tcp[tcpflags] & tcp-syn != 0' -c 1000 2>/dev/null \
  | awk '{print $3}' | cut -d. -f1-4 | sort | uniq -c | sort -rn | head -10
```

---

### 案例七：监控容器间通信

**问题：** 微服务间调用异常，确认流量是否到达目标容器。

```bash
# 在 Docker 宿主机抓容器的 veth 流量
# 先找到容器网卡
docker inspect --format '{{.NetworkSettings.SandboxKey}}' my-container

# 或直接用 any 接口
tcpdump -i any -nn host 172.17.0.3 and port 3000

# 结合 nsenter 在容器网络空间中抓包
PID=$(docker inspect --format '{{.State.Pid}}' my-container)
nsenter -t $PID -n tcpdump -nn port 3000
```

---

### 案例八：抓取特定来源的 TCP 重传

**问题：** 客户端反馈偶尔请求很慢，怀疑网络丢包。

```bash
# 抓取含重传标志的包
tcpdump -i eth0 -nn 'tcp[tcpflags] & (tcp-syn|tcp-fin|tcp-rst) == 0 and host 10.0.0.5'

# 更精确：抓重传包（序列号重复）
tcpdump -i eth0 -nn -v 'tcp port 80' 2>&1 | grep -i retrans
```

---

## 实用技巧

### 1. 环形缓冲写入（防止磁盘写满）

```bash
# 创建 5 个 100MB 的文件循环写入
tcpdump -i eth0 -w capture.pcap -W 5 -C 100
```

### 2. 后台抓包

```bash
# 后台运行，不中断终端
nohup tcpdump -i eth0 -w /tmp/capture.pcap port 80 &
```

### 3. 过滤 SSH 自身流量

```bash
# 避免抓到自己的 SSH 会话
tcpdump -i eth0 not port 22
```

### 4. 实时统计流量

```bash
# 每 5 秒统计包数
tcpdump -i eth0 -nn -q 2>&1 | awk '{print NR}' &
```

### 5. 显示 MAC 地址

```bash
tcpdump -i eth0 -e -nn
```

---

## 常用命令速查

```bash
# ---- 端口相关 ----
tcpdump -i any -nn port 80                        # 抓取 HTTP 流量
tcpdump -i any -nn port 443                       # 抓取 HTTPS 流量
tcpdump -i any -nn port 3306                      # 抓取 MySQL 流量
tcpdump -i any -nn port 6379                      # 抓取 Redis 流量
tcpdump -i any -nn port 53                        # 抓取 DNS 流量

# ---- IP 相关 ----
tcpdump -i any -nn host 10.0.0.5                  # 指定 IP
tcpdump -i any -nn src 10.0.0.5                   # 来源 IP
tcpdump -i any -nn dst 10.0.0.5                   # 目标 IP
tcpdump -i any -nn net 10.0.0.0/24               # 指定网段

# ---- 协议相关 ----
tcpdump -i any -nn icmp                            # ICMP
tcpdump -i any -nn 'tcp[tcpflags] & tcp-syn != 0'  # SYN 包
tcpdump -i any -nn 'tcp[tcpflags] & tcp-rst != 0'  # RST 包

# ---- 读写文件 ----
tcpdump -i any -nn -w capture.pcap                 # 写入文件
tcpdump -r capture.pcap -nn                        # 读取文件
tcpdump -r capture.pcap -nn 'port 80'              # 从文件过滤
```

---

## 注意事项

:::caution
- ⚠️ `tcpdump` 需要 **root 权限** 或 `CAP_NET_RAW` capability
- 📦 高流量场景使用 `-c` 限制包数量，避免影响性能
- 🔒 抓取的内容可能包含敏感数据，注意保管 pcap 文件
- 🐳 容器环境可能需要 `--cap-add NET_RAW` 或在宿主机运行
- 💡 生产环境优先用 `-w` 写文件，再用 Wireshark / tshark 分析
:::

---

## 参考链接

- [tcpdump 官方文档](https://www.tcpdump.org/manpages/tcpdump.1.html)
- [BPF 过滤器语法](https://biot.com/capstats/bpf.html)
- [Wireshark Display Filters](https://wiki.wireshark.org/DisplayFilters)
