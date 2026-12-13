import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

// Run after `pnpm build` to check the actual VitePress locale rendering.
for (const [language, path, expected] of [
  ['Chinese', '2026/12/bypass_router.html', ['单设备手动配置', 'DHCP 全屋代理', '局域网设备', 'DHCP 下发', '主路由器通过 DHCP']],
  ['English', 'en/2026/12/bypass_router.html', ['Per-device', 'Whole-home', 'LAN Devices', 'DHCP lease', 'The main router points']],
]) {
  test(`bypass router diagram renders in ${language}`, () => {
    const html = readFileSync(new URL(`../public/${path}`, import.meta.url), 'utf8')
    const figure = html.match(/<figure\b[^>]*class="bypass-router-diagram[^>]*>[\s\S]*?<\/figure>/)?.[0]
    assert.ok(figure, 'The built article must include the diagram')
    for (const text of expected) assert.ok(figure.includes(text), `Missing translation: ${text}`)
    assert.match(figure, /<title\b[^>]*>[^<]+<\/title>/)
    assert.match(figure, /<desc\b[^>]*>[^<]+<\/desc>/)
    assert.equal(figure.match(/role="button"/g)?.length, 2, 'Both mode toggles must render inside the SVG')
    assert.match(figure, /aria-pressed="true"[^>]*>[\s\S]*?(DHCP 全屋代理|Whole-home)/)
    if (language === 'English') assert.doesNotMatch(figure, /\p{Script=Han}/u)
  })
}
