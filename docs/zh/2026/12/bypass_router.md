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

执行完命令之后 Mac 就可以转发网络了，接下来就是要修改网络设置了，打开系统设置 -> 网络 -> 高级 -> TCP/IP，修改配置为手动，IP 地址设置为当前的 Mac 的 IP 地址就好，**路由器就设置为你家里路由器的地址**，然后 **DNS 服务器设置为你家里路由器**的地址，这样就完成了在 Mac 上的设置了。

完成了上面的步骤你其实就已经可以在其他局域网内的设备上使用 Mac Mini 的代理了，你只要在对应设备的网络设置里面把网关和 DNS 设置为 Mac Mini 的 IP 地址就可以了，这样所有的网络请求都会经过 Mac Mini 的代理软件进行转发。

不过这样还是不够方便，你需要在每一个设备上都去这么设置一遍，如果你家里有很多设备的话就会很麻烦。如果要局域网内所有设备都可以使用 Mac Mini 的代理软件的话就需要在路由器上面设置了。

登录路由器的管理界面，找到 DHCP 设置，把网关和 DNS 设置为 Mac Mini 的 IP 地址，这样所有连接到路由器的设备都会自动获取到 Mac Mini 的 IP 地址作为网关和 DNS，这样就可以实现全屋代理了。

两种方式的网络拓扑如下，可以点击图中右上角的按钮切换：

<BypassRouterDiagram />
