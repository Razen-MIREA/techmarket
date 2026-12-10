import { useEffect } from 'react'
import { site } from '../siteConfig'

// Создаёт тег в <head>, если его ещё нет, и обновляет его значение.
function upsert(selector, tag, attrs, valueAttr, value) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement(tag)
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v))
    document.head.appendChild(el)
  }
  el.setAttribute(valueAttr, value)
}

// SEO-данные страницы: заголовок вкладки, description, canonical, robots и Open Graph.
//   usePageTitle('Каталог', { description: '…' })
//   usePageTitle('Корзина', { noindex: true })   // служебные страницы
// Без аргументов — для главной.
export function usePageTitle(title, { description, noindex = false } = {}) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} — ${site.name}`
      : `${site.name} — ${site.tagline}`
    const text = description || site.description
    // Путь без базовой папки (/techmarket на GitHub Pages), иначе canonical задвоится
    const base = (import.meta.env?.BASE_URL ?? '/').replace(/\/$/, '')
    const appPath = window.location.pathname.startsWith(base) ? window.location.pathname.slice(base.length) || '/' : window.location.pathname
    const url = `${site.url}${appPath}`

    document.title = fullTitle
    upsert('meta[name="description"]', 'meta', { name: 'description' }, 'content', text)
    upsert('meta[name="robots"]', 'meta', { name: 'robots' }, 'content', noindex ? 'noindex, follow' : 'index, follow')
    upsert('link[rel="canonical"]', 'link', { rel: 'canonical' }, 'href', url)
    upsert('meta[property="og:title"]', 'meta', { property: 'og:title' }, 'content', fullTitle)
    upsert('meta[property="og:description"]', 'meta', { property: 'og:description' }, 'content', text)
    upsert('meta[property="og:url"]', 'meta', { property: 'og:url' }, 'content', url)
  }, [title, description, noindex])
}
