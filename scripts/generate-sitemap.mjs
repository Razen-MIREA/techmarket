// Создаёт public/sitemap.xml и public/robots.txt из siteConfig и products.
// Запуск после смены домена или списка товаров:  node scripts/generate-sitemap.mjs
import { writeFileSync } from 'node:fs'
import { site } from '../src/siteConfig.js'
import { products } from '../src/products.js'

const pages = [
  { path: '/', priority: '1.0' },
  { path: '/catalog', priority: '0.9' },
  { path: '/contacts', priority: '0.6' },
  ...products.map((p) => ({ path: `/product/${p.id}`, priority: '0.8' })),
]
const today = new Date().toISOString().slice(0, 10)

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map((p) => `  <url><loc>${site.url}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`)
  .join('\n')}
</urlset>
`
const robots = `User-agent: *
Allow: /
Disallow: /cart
Disallow: /orders
Disallow: /compare
Disallow: /account

Sitemap: ${site.url}/sitemap.xml
`
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml)
writeFileSync(new URL('../public/robots.txt', import.meta.url), robots)
console.log(`sitemap.xml: ${pages.length} адресов, robots.txt готов`)
