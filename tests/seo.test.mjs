import assert from 'node:assert/strict'
import { test } from 'node:test'
import { excerptText, pageUrl, rssXml } from '../docs/.vitepress/seo.mts'

test('pageUrl maps rewritten paths to canonical www URLs', () => {
  assert.equal(pageUrl('index.md'), 'https://www.fatpandac.com/')
  assert.equal(pageUrl('en/index.md'), 'https://www.fatpandac.com/en/')
  assert.equal(pageUrl('2025/11/local_domain.md'), 'https://www.fatpandac.com/2025/11/local_domain')
})

test('excerptText returns plain text before <!-- more -->', () => {
  const src = `---\ntitle: t\n---\n\n> [!info]\n> auto translated\n\n在学校的时候用 **脚本**\n实现的，见 [链接](https://x.y) ![img](/a.png)\n\n<!-- more -->\n\nbody`
  assert.equal(excerptText(src), '在学校的时候用 脚本实现的，见 链接')
  assert.equal(excerptText('a '.repeat(200), 10).length, 10)
  assert.equal(excerptText('"Metroid Dread," arrived :tada:!'), '“Metroid Dread,” arrived !')
  assert.equal(excerptText('<script setup>\nimport X from "x.vue"\n</script>\n\nhi'), 'hi')
})

test('rssXml escapes content', () => {
  const xml = rssXml({ title: "A's", link: 'l', self: 's', lang: 'en' }, [{ title: '<b>&', url: 'u', date: '2025-01-01', description: 'd' }])
  assert.match(xml, /<title>&lt;b&gt;&amp;<\/title>/)
  assert.match(xml, /A&apos;s/)
})
