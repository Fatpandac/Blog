<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLang } from '../../Composables/useLang'


const locales = {
  'zh-CN': {
    switchLabel: '切换配置方式',
    manualTab: '单设备手动配置',
    dhcpTab: 'DHCP 全屋代理',
    host: '旁路由 · 7x24 在线',
    traffic: '流量',
    egress: '出口流量',
    forward: 'IP 转发',
    proxy: '代理 / 分流',
    proxyDetail: '按规则选择节点',
    uplink: '手动 IP',
    gateway: '网关 → 主路由器',
    dns: 'DNS → 主路由器',
    router: '主路由器',
    internetDetail: '代理节点 / 直连',
    legendTraffic: '上网流量',
    legendProxy: '代理处理',
    others: '其他设备',
    othersDetail: '默认网关 · 主路由器',
    manual: {
      title: 'Mac Mini 旁路由网络拓扑（单设备手动配置）',
      description: '只有手动把网关设置为 Mac Mini IP、DNS 设置为 198.18.0.2 的设备，流量才会发往 Mac Mini，经 IP 转发后由 Shadowrocket 代理分流，再通过主路由器访问互联网。其他设备仍以主路由器为网关直连上网。',
      clients: '已配置设备',
      clientsDetail: '手动改网关 / DNS',
      routerDetail: '默认网关',
      dashed: '直连 · 不走代理',
      legendDashed: '直连流量',
      caption: '只有手动把网关改成 Mac Mini、DNS 改成 198.18.0.2 的设备才会走代理，其他设备仍以主路由器为网关直连上网。',
    },
    dhcp: {
      title: 'Mac Mini 旁路由网络拓扑（DHCP 全屋代理）',
      description: '主路由器通过 DHCP 把网关下发为 Mac Mini 的 IP，DNS 下发为 Shadowrocket 的 198.18.0.2。局域网设备的流量先发往 Mac Mini，经 IP 转发后由 Shadowrocket 代理分流，再通过 Mac Mini 手动配置的上游网关（主路由器）访问互联网。',
      clients: '局域网设备',
      clientsDetail: '手机 / 电脑 / 电视',
      routerDetail: 'DHCP 服务',
      dashed: 'DHCP：网关 Mac Mini · DNS 198.18.0.2',
      legendDashed: 'DHCP 下发',
      caption: '主路由器通过 DHCP 把网关指向 Mac Mini、DNS 指向 198.18.0.2，局域网设备的流量先经 Mac Mini 转发并由 Shadowrocket 代理，再通过主路由器访问互联网。',
    },
  },
  'en-US': {
    switchLabel: 'Switch setup mode',
    manualTab: 'Per-device',
    dhcpTab: 'Whole-home',
    host: 'Bypass router · 24/7',
    traffic: 'LAN',
    egress: 'Egress',
    forward: 'IP Forward',
    proxy: 'Proxy / Rules',
    proxyDetail: 'Pick node by rules',
    uplink: 'Static IP',
    gateway: 'Gateway → Router',
    dns: 'DNS → Router',
    router: 'Main Router',
    internetDetail: 'Proxy node / Direct',
    legendTraffic: 'Traffic',
    legendProxy: 'Proxy',
    others: 'Other Devices',
    othersDetail: 'Gateway · Router',
    manual: {
      title: 'Mac Mini Bypass Router Topology (Per-device Manual Setup)',
      description: 'Only devices whose gateway is manually set to the Mac Mini IP and DNS to 198.18.0.2 send traffic to the Mac Mini, where it is forwarded and proxied by Shadowrocket before reaching the Internet through the main router. Other devices still use the main router as gateway and connect directly.',
      clients: 'Configured',
      clientsDetail: 'Manual GW / DNS',
      routerDetail: 'Default gateway',
      dashed: 'Direct · no proxy',
      legendDashed: 'Direct traffic',
      caption: 'Only devices with gateway manually set to the Mac Mini and DNS to 198.18.0.2 go through the proxy; other devices still use the main router as gateway and connect directly.',
    },
    dhcp: {
      title: 'Mac Mini Bypass Router Topology (DHCP Whole-home Proxy)',
      description: 'The main router hands out the Mac Mini IP as gateway and Shadowrocket\'s 198.18.0.2 as DNS via DHCP. Traffic from LAN devices goes to the Mac Mini, is forwarded and proxied by Shadowrocket, then reaches the Internet through the Mac Mini\'s manually configured upstream gateway, the main router.',
      clients: 'LAN Devices',
      clientsDetail: 'Phone / PC / TV',
      routerDetail: 'DHCP server',
      dashed: 'DHCP: GW Mac Mini · DNS 198.18.0.2',
      legendDashed: 'DHCP lease',
      caption: 'The main router points the gateway to the Mac Mini and DNS to 198.18.0.2 via DHCP. LAN traffic is forwarded by the Mac Mini, proxied by Shadowrocket, and then goes out to the Internet through the main router.',
    },
  },
}

const currentLang = useLang()
const mode = ref<'manual' | 'dhcp'>('dhcp')
const text = computed(() => ({ ...locales[currentLang.value], ...locales[currentLang.value][mode.value] }))
const id = 'bypass-router'
</script>

<template>
  <figure class="bypass-router-diagram not-prose">
    <svg viewBox="0 0 840 566" xmlns="http://www.w3.org/2000/svg" role="group" :aria-labelledby="`${id}-title ${id}-desc`">
      <title :id="`${id}-title`">{{ text.title }}</title>
      <desc :id="`${id}-desc`">{{ text.description }}</desc>
      <defs>
        <pattern :id="`${id}-dots`" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" class="dot" />
        </pattern>
        <marker :id="`${id}-arrow`" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9" fill="none" class="arrow" />
        </marker>
      </defs>

      <rect width="840" height="566" class="background" />
      <rect width="840" height="566" :fill="`url(#${id}-dots)`" opacity="0.45" />
      <text x="32" y="40" class="heading">Bypass Router</text>
      <g role="group" :aria-label="text.switchLabel">
        <g
          v-for="(m, i) in (['manual', 'dhcp'] as const)"
          :key="m"
          class="mode-option"
          :class="{ active: mode === m }"
          role="button"
          tabindex="0"
          :aria-pressed="mode === m"
          @click="mode = m"
          @keydown.enter.prevent="mode = m"
          @keydown.space.prevent="mode = m"
        >
          <rect :x="548 + i * 132" y="20" width="128" height="28" rx="6" />
          <text :x="612 + i * 132" y="38" text-anchor="middle" class="small">{{ m === 'manual' ? text.manualTab : text.dhcpTab }}</text>
        </g>
      </g>

      <rect x="204" y="88" width="612" height="232" rx="6" class="host" />
      <text x="224" y="118" class="heading brand">Mac Mini M6</text>
      <text x="794" y="118" text-anchor="end" class="label muted">{{ text.host }}</text>

      <g class="connections" :marker-end="`url(#${id}-arrow)`">
        <path d="M 176 228 H 224" />
        <path d="M 394 228 H 424" />
        <path d="M 594 228 H 624" />
        <path d="M 709 296 V 350 H 509 V 384" />
        <path d="M 594 434 H 624" />
        <path v-if="mode === 'dhcp'" d="M 424 434 H 104 V 284" stroke-dasharray="5 5" />
        <path v-else d="M 176 434 H 424" stroke-dasharray="5 5" />
      </g>
      <text x="200" y="212" text-anchor="middle" class="small muted">{{ text.traffic }}</text>
      <text x="609" y="342" text-anchor="middle" class="small muted">{{ text.egress }}</text>
      <text :x="mode === 'dhcp' ? 264 : 300" y="424" text-anchor="middle" class="small brand">{{ text.dashed }}</text>

      <rect x="32" y="172" width="144" height="112" rx="6" class="node" />
      <text x="48" y="196" class="label muted">CLIENTS</text>
      <text x="104" y="228" text-anchor="middle" class="heading">{{ text.clients }}</text>
      <text x="104" y="258" text-anchor="middle" class="small muted">{{ text.clientsDetail }}</text>

      <template v-if="mode === 'manual'">
        <rect x="32" y="384" width="144" height="100" rx="6" class="node" />
        <text x="48" y="408" class="label muted">OTHERS</text>
        <text x="104" y="438" text-anchor="middle" class="heading">{{ text.others }}</text>
        <text x="104" y="464" text-anchor="middle" class="small muted">{{ text.othersDetail }}</text>
      </template>

      <rect x="224" y="160" width="170" height="136" rx="6" class="node" />
      <text x="240" y="184" class="label muted">01 / FORWARD</text>
      <text x="309" y="217" text-anchor="middle" class="heading">{{ text.forward }}</text>
      <text x="309" y="246" text-anchor="middle" class="body">sysctl</text>
      <text x="309" y="270" text-anchor="middle" class="small muted">ip.forwarding=1</text>

      <rect x="424" y="160" width="170" height="136" rx="6" class="node focal" />
      <text x="440" y="184" class="label brand">02 / PROXY</text>
      <text x="509" y="217" text-anchor="middle" class="heading brand">Shadowrocket</text>
      <text x="509" y="246" text-anchor="middle" class="body">{{ text.proxy }}</text>
      <text x="509" y="270" text-anchor="middle" class="small muted">{{ text.proxyDetail }}</text>

      <rect x="624" y="160" width="170" height="136" rx="6" class="node" />
      <text x="640" y="184" class="label muted">03 / UPLINK</text>
      <text x="709" y="217" text-anchor="middle" class="heading">{{ text.uplink }}</text>
      <text x="709" y="246" text-anchor="middle" class="small">{{ text.gateway }}</text>
      <text x="709" y="270" text-anchor="middle" class="small muted">{{ text.dns }}</text>

      <rect x="424" y="384" width="170" height="100" rx="6" class="node" />
      <text x="440" y="408" class="label muted">04 / ROUTER</text>
      <text x="509" y="438" text-anchor="middle" class="heading">{{ text.router }}</text>
      <text x="509" y="464" text-anchor="middle" class="small muted">{{ text.routerDetail }}</text>

      <rect x="624" y="384" width="170" height="100" rx="6" class="node" />
      <text x="640" y="408" class="label muted">05 / INTERNET</text>
      <text x="709" y="438" text-anchor="middle" class="heading">Internet</text>
      <text x="709" y="464" text-anchor="middle" class="small muted">{{ text.internetDetail }}</text>

      <line x1="32" y1="516" x2="808" y2="516" class="divider" />
      <text x="32" y="540" class="label muted">LEGEND</text>
      <line x1="118" y1="536" x2="150" y2="536" class="legend-line" />
      <text x="160" y="540" class="small muted">{{ text.legendTraffic }}</text>
      <line x1="292" y1="536" x2="324" y2="536" class="legend-line" stroke-dasharray="5 5" />
      <text x="334" y="540" class="small muted">{{ text.legendDashed }}</text>
      <rect x="460" y="529" width="14" height="14" rx="2" class="node focal" />
      <text x="484" y="540" class="small muted">{{ text.legendProxy }}</text>
    </svg>
    <figcaption>{{ text.caption }}</figcaption>
  </figure>
</template>

<style scoped>
.bypass-router-diagram {
  margin: 1.5rem 0;
}

.bypass-router-diagram svg {
  display: block;
  width: 100%;
  height: auto;
  font-family: 'JetBrains Mono', monospace;
}

.background { fill: var(--vp-c-bg); }
.dot { fill: var(--vp-c-border); }
.host { fill: var(--vp-c-bg-soft); stroke: var(--vp-c-brand-1); stroke-width: 1.2; }
.node { fill: var(--vp-c-bg); stroke: var(--vp-c-text-3); stroke-width: 1; }
.focal { fill: var(--vp-c-brand-soft); stroke: var(--vp-c-brand-1); stroke-width: 1.3; }
text { fill: var(--vp-c-text-1); }
.heading { font-size: 17px; font-weight: 500; }
.label { font-size: 11px; letter-spacing: 0.8px; }
.body { font-size: 13px; }
.small { font-size: 12px; }
.muted { fill: var(--vp-c-text-2); }
.brand { fill: var(--vp-c-brand-1); }
.connections { fill: none; stroke: var(--vp-c-brand-1); stroke-width: 1.2; stroke-linejoin: round; }
.arrow { stroke: var(--vp-c-brand-1); stroke-width: 1.2; }
.divider { stroke: var(--vp-c-divider); stroke-width: 0.8; }
.legend-line { stroke: var(--vp-c-brand-1); stroke-width: 1.2; }
.mode-option { cursor: pointer; outline: none; }
.mode-option rect { fill: var(--vp-c-bg); stroke: var(--vp-c-text-3); stroke-width: 1; transition: fill 0.2s, stroke 0.2s; }
.mode-option text { fill: var(--vp-c-text-2); transition: fill 0.2s; }
.mode-option:hover text { fill: var(--vp-c-brand-1); }
.mode-option.active rect { fill: var(--vp-c-brand-soft); stroke: var(--vp-c-brand-1); stroke-width: 1.3; }
.mode-option.active text { fill: var(--vp-c-brand-1); }
.mode-option:focus-visible rect { stroke: var(--vp-c-brand-1); stroke-width: 2; }

.bypass-router-diagram figcaption {
  margin-top: 0.5rem;
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-base);
  font-size: 0.875rem;
  line-height: 1.7;
  text-align: center;
}
</style>
