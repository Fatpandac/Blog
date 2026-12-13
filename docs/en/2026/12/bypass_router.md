---
title: Turning a Mac Mini into a Bypass Router for Whole-Home Proxy
date: 2026-12-12
tags:
  - Proxy
categories:
  - Tech
---

<script setup>
import BypassRouterDiagram from '../../../.vitepress/theme/components/Atoms/BypassRouterDiagram.vue'
</script>

> [!info]
> This article was auto-translated using Claude.

I recently replaced the M1 Pro MacBook Pro I had used for more than five years with a Mac Mini M6. Since this Mac Mini stays at home and runs 24/7,
I thought: why not use it as a bypass router? That makes better use of the Mac Mini and also gives the whole home a proxy, saving battery on other devices.
So I started researching and got it working.

<!-- more -->

First, install a proxy app on the Mac. I chose Shadowrocket, but any other proxy app works too. After installing it, configure your nodes and make sure the connection works. Then run the following commands in the Mac terminal to enable IP forwarding:

```bash
# One-off, lost after reboot
sudo sysctl -w net.inet.ip.forwarding=1
# Persistent
sudo sh -c 'echo "net.inet.ip.forwarding=1" >> /etc/sysctl.conf' && sudo sysctl net.inet.ip.forwarding=1
```

After running these commands, the Mac can forward network traffic. Next, change the network settings: open System Settings -> Network -> Advanced -> TCP/IP, switch the configuration to Manual, set the IP address to the Mac's current IP address, **set Router to your home router's address**, and **set the DNS server to your home router's** address. That completes the setup on the Mac.

At this point, other devices on the LAN can already use the Mac Mini's proxy. Just set the gateway and DNS in each device's network settings to the Mac Mini's IP address, and all its network requests will be forwarded through the proxy app on the Mac Mini.

However, this is still not very convenient: you have to configure every device one by one, which gets tedious if you have many devices at home. To let every device on the LAN use the Mac Mini's proxy, you need to configure it on the router.

Log in to the router's admin page, find the DHCP settings, and set the gateway and DNS to the Mac Mini's IP address. Every device that connects to the router will then automatically get the Mac Mini's IP address as its gateway and DNS, giving you a whole-home proxy.

The network topology of both approaches is shown below. Use the buttons in the top-right corner of the diagram to switch between them:

<BypassRouterDiagram />
