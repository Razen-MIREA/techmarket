import { useStoredState } from './useStoredState'
import { seedReviews } from '../reviewsSeed'

// Отзывы товара и средняя оценка. Одно хранилище для карточек и страницы товара.
export function useProductReviews(id) {
  const [stored, setReviews] = useStoredState(`shop:reviews:${id}`, seedReviews[id] ?? [])
  const reviews = Array.isArray(stored) ? stored : []
  const count = reviews.length
  const average = count ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0
  return { reviews, setReviews, count, average }
}

export const formatRating = (value) => value.toFixed(1).replace('.', ',')
