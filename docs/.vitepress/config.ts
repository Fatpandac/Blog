import { createContentLoader, defineConfig, type HeadConfig } from 'vitepress'
import UnoCSS from 'unocss/vite'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { SITE, pageUrl, excerptText, rssXml } from './seo.mts'

const SITE_TITLE = "Fatpandac's blog"

export default defineConfig({
  transformPageData(pageData, { siteConfig }) {
    if (pageData.description || !pageData.frontmatter.date) return
    pageData.description = excerptText(readFileSync(join(siteConfig.srcDir, pageData.filePath), 'utf-8'))
  },
  transformHead({ pageData, description }) {
    if (pageData.isNotFound) return []
    const { relativePath, frontmatter: { author = 'Fatpandac', title, date, tags = [] } } = pageData
    const url = pageUrl(relativePath)
    const isEn = relativePath.startsWith('en/')
    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: url }],
      ['link', { rel: 'alternate', type: 'application/rss+xml', title: SITE_TITLE, href: isEn ? '/en/feed.xml' : '/feed.xml' }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:locale', content: isEn ? 'en_US' : 'zh_CN' }],
    ]
    if (!title || !date) {
      return [
        ...head,
        ['meta', { property: 'og:type', content: 'website' }],
        ['meta', { property: 'og:title', content: title || SITE_TITLE }],
        ['meta', { property: 'og:image', content: `${SITE}/avatar.png` }],
        ['meta', { name: 'twitter:card', content: 'summary' }],
      ]
    }

    const day = new Date(date).toISOString().split('T')[0]
    const imgUrl = `https://ogimg.fatpandac.com/?title=${encodeURIComponent(title)}&author=${encodeURIComponent(author)}&date=${day}`
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: title,
      description,
      image: imgUrl,
      url,
      mainEntityOfPage: url,
      inLanguage: isEn ? 'en-US' : 'zh-CN',
      datePublished: day,
      ...(pageData.lastUpdated && { dateModified: new Date(pageData.lastUpdated).toISOString() }),
      keywords: tags.join(', '),
      author: { '@type': 'Person', name: author, url: SITE },
    }

    return [
      ...head,
      ['meta', { name: 'keywords', content: tags.join(', ') }],
      ['meta', { property: 'og:type', content: 'article' }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:image', content: imgUrl }],
      ['meta', { property: 'article:author', content: author }],
      ['meta', { property: 'article:published_time', content: day }],
      ...tags.map((tag: string): HeadConfig => ['meta', { property: 'article:tag', content: tag }]),
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:image', content: imgUrl }],
      // JSON is embedded in <script>; escape '<' so content can't close the tag
      ['script', { type: 'application/ld+json' }, JSON.stringify(jsonLd).replace(/</g, '\\u003c')],
    ]
  },
  async buildEnd(siteConfig) {
    for (const [dir, prefix, lang] of [['zh', '', 'zh-CN'], ['en', 'en/', 'en-US']]) {
      const posts = await createContentLoader(`${dir}/**/*.md`, { includeSrc: true }).load()
      const items = posts
        .filter(p => p.frontmatter.date && p.frontmatter.categories)
        .sort((a, b) => +new Date(b.frontmatter.date) - +new Date(a.frontmatter.date))
        .map(p => ({
          title: p.frontmatter.title,
          url: SITE + p.url.replace(/^\/zh\//, '/'),
          date: p.frontmatter.date,
          description: p.frontmatter.description || excerptText(p.src!),
        }))
      mkdirSync(join(siteConfig.outDir, prefix), { recursive: true })
      writeFileSync(
        join(siteConfig.outDir, prefix, 'feed.xml'),
        rssXml({ title: SITE_TITLE, link: `${SITE}/${prefix}`, self: `${SITE}/${prefix}feed.xml`, lang }, items),
      )
    }
  },
  title: "Fatpandac's blog",
  description: "Fatpandac's blog",
  lastUpdated: true,
  lang: 'zh-CN',
  outDir: '../public',
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/',
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
    },
  },
  themeConfig: {
    logo: '',
    siteTitle: false,
    aside: false,
    nav: [
    ]
  },
  head: [
    ['meta', { property: 'og:site_name', content: "Fatpandac's blog" }],
    ['meta', { name: 'author', content: 'Fatpandac' }],
    [
      "script",
      {
        async: "",
        src: "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9193612170661714",
        crossorigin: "anonymous",
      },
    ],
    [
      "meta",
      { name: "google-adsense-account", content: "ca-pub-9193612170661714" },
    ],
    ["link", { rel: "icon", href: "/favicon.png" }],
    [
      "script",
      {
        async: "",
        src: "https://www.googletagmanager.com/gtag/js?id=G-10D6YDNQ9J",
      },
    ],
    [
      "script",
      {},
      `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-10D6YDNQ9J');
            `,
    ],
  ],
  markdown: {
    image: { lazyLoading: true },
  },
  vite: {
    plugins: [
      UnoCSS()
    ],
    build: {
      minify: 'terser',
    },
  },
  sitemap: {
    hostname: 'https://www.fatpandac.com',
  },
  cleanUrls: true,
  rewrites: {
    'zh/:path+': ':path+',
  },
})
