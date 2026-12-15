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

I also recommend disabling ICMP redirects. The Mac and the other devices sit on the same subnet, so with forwarding enabled the Mac sends redirects telling clients that "the main router is closer", which can make some traffic bypass the proxy:

```bash
# One-off
sudo sysctl -w net.inet.ip.redirect=0
# Persistent
sudo sh -c 'echo "net.inet.ip.redirect=0" >> /etc/sysctl.conf'
```

After running these commands, the Mac can forward network traffic. Next, change the network settings: open System Settings -> Network -> Advanced -> TCP/IP, switch the configuration to Manual, set the IP address to the Mac's current IP address, **set Router to your home router's address**, and **set the DNS server to your home router's** address. That completes the setup on the Mac.

At this point, other devices on the LAN can already use the Mac Mini's proxy. Just **set the gateway to the Mac Mini's IP address and the DNS to `198.18.0.2`** in each device's network settings, and all its network requests will be forwarded through the proxy app on the Mac Mini.

The DNS can't be the Mac Mini's IP, because Shadowrocket doesn't serve DNS on port 53 of the LAN. `198.18.0.2` is the DNS address inside Shadowrocket's tunnel (the Fake IP range defaults to `198.18.0.0/15`, see Settings -> Tunnel). Since the device's gateway is the Mac Mini, DNS queries to this address are forwarded into the tunnel and resolved by Shadowrocket according to its rules, so both domestic and overseas domains get correct answers.

Don't take the shortcut of using a domestic DNS such as `223.5.5.5` or `119.29.29.29` either. Domestic sites will be fast, but overseas domains like Google and YouTube get resolved to unreachable IPs, and those sites won't open.

However, this is still not very convenient: you have to configure every device one by one, which gets tedious if you have many devices at home. To let every device on the LAN use the Mac Mini's proxy, you need to configure it on the router.

Log in to the router's admin page, find the DHCP settings, and **set the gateway to the Mac Mini's IP address and the DNS to `198.18.0.2`**. Every device that connects to the router will then automatically use the Mac Mini as its gateway and Shadowrocket as its DNS, giving you a whole-home proxy. Devices need to reconnect to Wi-Fi to pick up the new settings.

> [!warning]
> Some routers (ASUS, for example) automatically append their own address as a secondary DNS, with no option to turn it off. When a device occasionally falls back to it, overseas domains may resolve incorrectly. If a particular device sometimes can't open overseas sites, give it a dedicated DNS of `198.18.0.2` in the manually assigned IP (DHCP reservation) list.

The network topology of both approaches is shown below. Use the buttons in the top-right corner of the diagram to switch between them:

<BypassRouterDiagram />

## Pitfall: P2P Downloads Slowing Down the Whole Network

After setting everything up, I noticed pages often stalled for 2–4 seconds before loading, even Baidu. It turned out that qBittorrent on a Raspberry Pi in the LAN was opening outbound connections like crazy. Shadowrocket constantly had dozens of connections waiting for a response, so new requests had to queue.

After temporarily stopping qBittorrent, latency dropped from about 3 seconds to 40 ms right away. Limiting how many new connections qBittorrent opens per second fixed it for good:

```ini
[BitTorrent]
Session\ConnectionSpeed=2
```

If your LAN has BT/PT clients, PCDN services, or anything else that opens lots of connections, limit their connection rate, or point those devices' gateway directly at the main router so they bypass the bypass router.
