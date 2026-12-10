import { useEffect } from 'react'

// Структурированные данные schema.org для поисковиков.
// id нужен, чтобы при смене страницы старый блок заменялся, а не копился.
export function useJsonLd(id, data) {
  const json = JSON.stringify(data)
  useEffect(() => {
    const el = document.createElement('script')
    el.type = 'application/ld+json'
    el.dataset.jsonld = id
    el.textContent = json
    document.head.appendChild(el)
    return () => el.remove()
  }, [id, json])
}
