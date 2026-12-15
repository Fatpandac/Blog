---
title: 通过 Mac Mini 设置旁路由实现全屋代理
date: 2026-12-12
tags:
  - Proxy
categories:
  - 技文
---

<script setup>
import BypassRouterDiagram from '../../../.vitepress/theme/components/Atoms/BypassRouterDiagram.vue'
</script>

最近更换了用了五年多的 M1Pro MacBook Pro，换成了 Mac Mini M6。这台 Mac Mini 会一直放在家里 24h 开机，所以我想着既然这样
那何不干脆把它当作旁路由来使用呢？这样可以提高 Mac Mini 的利用率，同时也能全屋代理节省其他设备的电量消耗。于是我就开始
查找资料并实现了这个能力。

<!-- more -->

首先需要在 Mac 上面安装一个代理软件，我选择的是 shadowrocket，当然也可以选择其他的代理软件。安装完成之后配置节点连接确认可以正常使用就行，之后在 Mac 终端上执行以下命令开启网络转发功能：

```bash
# 这个是一次性的重启失效
sudo sysctl -w net.inet.ip.forwarding=1
# 这个是永久生效的
sudo sh -c 'echo "net.inet.ip.forwarding=1" >> /etc/sysctl.conf' && sudo sysctl net.inet.ip.forwarding=1
```

另外建议关闭 ICMP 重定向。Mac 和其他设备在同一个网段，开启转发后 Mac 会给客户端发送重定向，告诉它们「直接找主路由器更近」，可能导致部分流量绕过代理：

```bash
# 一次性
sudo sysctl -w net.inet.ip.redirect=0
# 永久生效
sudo sh -c 'echo "net.inet.ip.redirect=0" >> /etc/sysctl.conf'
```

执行完命令之后 Mac 就可以转发网络了，接下来就是要修改网络设置了，打开系统设置 -> 网络 -> 高级 -> TCP/IP，修改配置为手动，IP 地址设置为当前的 Mac 的 IP 地址就好，**路由器就设置为你家里路由器的地址**，然后 **DNS 服务器设置为你家里路由器**的地址，这样就完成了在 Mac 上的设置了。

完成了上面的步骤你其实就已经可以在其他局域网内的设备上使用 Mac Mini 的代理了，你只要在对应设备的网络设置里面把**网关设置为 Mac Mini 的 IP 地址，DNS 设置为 `198.18.0.2`** 就可以了，这样所有的网络请求都会经过 Mac Mini 的代理软件进行转发。

这里 DNS 不能填 Mac Mini 的 IP，因为 shadowrocket 并不会在局域网的 53 端口提供 DNS 服务。`198.18.0.2` 是 shadowrocket 隧道内的 DNS 地址（Fake IP 范围默认是 `198.18.0.0/15`，可以在 设置 -> 隧道 里查看）。由于设备的网关是 Mac Mini，发往这个地址的 DNS 请求会被 Mac 转发进隧道，由 shadowrocket 按规则分流解析，国内和国外的域名都能拿到正确的结果。

也不要图省事填 `223.5.5.5`、`119.29.29.29` 这类国内 DNS。国内网站会很快，但 Google、YouTube 这些境外域名会被解析成无法访问的 IP，导致外网打不开。

不过这样还是不够方便，你需要在每一个设备上都去这么设置一遍，如果你家里有很多设备的话就会很麻烦。如果要局域网内所有设备都可以使用 Mac Mini 的代理软件的话就需要在路由器上面设置了。

登录路由器的管理界面，找到 DHCP 设置，把**网关设置为 Mac Mini 的 IP 地址，DNS 设置为 `198.18.0.2`**，这样所有连接到路由器的设备都会自动以 Mac Mini 为网关、以 shadowrocket 为 DNS，这样就可以实现全屋代理了。设备需要断开 Wi-Fi 重连才会拿到新的配置。

> [!warning]
> 部分路由器（比如华硕）会自动把自己的地址追加为备用 DNS，并且没有选项关闭。设备偶尔用到这个备用 DNS 时，境外域名可能解析错误。遇到个别设备外网偶尔打不开，可以在「手动指定 IP 的 DHCP 列表」里给它单独指定 DNS 为 `198.18.0.2`。

两种方式的网络拓扑如下，可以点击图中右上角的按钮切换：

<BypassRouterDiagram />

## 踩坑：P2P 下载拖慢全屋网络

设置好之后，我发现打开网页时经常要卡 2～4 秒，连百度都是这样。排查后发现，是局域网里一台树莓派上的 qBittorrent 在疯狂向外发起连接，shadowrocket 里一直挂着几十个等待对方响应的连接，新请求只能排队。

临时停掉 qBittorrent 后，延迟立刻从 3 秒左右降到了 40ms。最后在 qBittorrent 的配置里限制每秒新建的连接数就解决了：

```ini
[BitTorrent]
Session\ConnectionSpeed=2
```

如果局域网里有 BT、PT 下载器或者 PCDN 之类会大量建立连接的服务，记得限制它们的连接速率，或者让这些设备的网关直接指向主路由器，不经过旁路由。
