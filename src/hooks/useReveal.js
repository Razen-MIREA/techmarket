import { useLayoutEffect } from 'react'

// Блоки, которые мягко проявляются при прокрутке
const SELECTOR = [
  '.hero__content',
  '.hero__product',
  '.section-head',
  'main section > h2',
  '.category-grid > li',
  '.product-card',
  '.features__item',
  '.steps__item',
  '.review-card',
  '.contact-card',
  '.cta',
].join(',')

// key — обычно адрес страницы: при переходе анимация запускается заново.
// Если у пользователя включено «уменьшить движение», ничего не делаем.
export function useReveal(key) {
  useLayoutEffect(() => {
    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined
    }

    const nodes = [...document.querySelectorAll(SELECTOR)]
    const timers = []
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const el = entry.target
          observer.unobserve(el)
          el.classList.add('reveal--in')
          // После появления возвращаем элементу обычные стили (наведение и т.п.)
          timers.push(setTimeout(() => el.classList.remove('reveal', 'reveal--in'), 1000))
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    )

    nodes.forEach((el) => {
      const index = Array.prototype.indexOf.call(el.parentElement.children, el)
      el.style.setProperty('--reveal-delay', `${(index % 4) * 70}ms`)
      el.classList.add('reveal')
      observer.observe(el)
    })

    return () => {
      observer.disconnect()
      timers.forEach(clearTimeout)
      nodes.forEach((el) => el.classList.remove('reveal', 'reveal--in'))
    }
  }, [key])
}
