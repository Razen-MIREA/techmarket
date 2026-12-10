import { products } from '../products'
import { seedReviews } from '../reviewsSeed'

// Все отзывы по всем товарам (из localStorage, а если пусто — начальные).
// Нужны для блока «Отзывы наших клиентов» на главной.
export function readAllReviews() {
  const all = []
  for (const product of products) {
    let list = seedReviews[product.id] ?? []
    try {
      const raw = window.localStorage.getItem(`shop:reviews:${product.id}`)
      if (raw !== null) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) list = parsed
      }
    } catch {
      /* используем начальные */
    }
    for (const review of list) all.push({ ...review, product })
  }
  return all
}
