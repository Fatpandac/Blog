export const SITE = 'https://www.fatpandac.com'

// 'index.md' -> https://www.fatpandac.com/, 'en/2025/11/a.md' -> https://www.fatpandac.com/en/2025/11/a
export const pageUrl = (relativePath: string) =>
  `${SITE}/${relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`

// Plain-text summary from the markdown before `<!-- more -->`
export function excerptText(src: string, max = 160) {
  const text = src
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
    .split('<!-- more -->')[0]
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/^:::[\s\S]*?^:::\s*$/gm, '')
    .replace(/^>.*$/gm, '')
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/:[a-z0-9_+-]+:/g, '')
    .replace(/[*_`#~]/g, '')
    // VitePress writes <meta name="description"> without escaping, so avoid raw double quotes
    .replace(/"([^"]*)"/g, '“$1”')
    .replace(/"/g, '”')
    // prettier hard-wraps CJK lines; don't turn those breaks into spaces
    .replace(/([^\x00-\xff])[ \t]*\r?\n\s*(?=[^\x00-\xff])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!)

export type FeedItem = { title: string, url: string, date: string, description: string }

export function rssXml(channel: { title: string, link: string, self: string, lang: string }, items: FeedItem[]) {
  const body = items
    .map(i => `<item><title>${esc(i.title)}</title><link>${esc(i.url)}</link><guid>${esc(i.url)}</guid><pubDate>${new Date(i.date).toUTCString()}</pubDate><description>${esc(i.description)}</description></item>`)
    .join('')
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(channel.title)}</title><link>${esc(channel.link)}</link><description>${esc(channel.title)}</description><language>${channel.lang}</language><atom:link href="${esc(channel.self)}" rel="self" type="application/rss+xml"/>${body}</channel></rss>`
}
