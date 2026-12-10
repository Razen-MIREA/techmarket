import { useCallback } from 'react'
import { useStoredState } from './useStoredState'

const LIMIT = 8

// История просмотров: id товаров, самые свежие первыми, хранится в localStorage.
export function useRecentlyViewed() {
  const [stored, setStored] = useStoredState('shop:recent', [])
  const recent = Array.isArray(stored) ? stored : []

  // Открытый товар встаёт в начало списка, повтор не дублируется
  const push = useCallback(
    (id) =>
      setStored((list) => {
        const prev = Array.isArray(list) ? list : []
        return [id, ...prev.filter((x) => x !== id)].slice(0, LIMIT)
      }),
    [setStored],
  )

  const clear = useCallback(() => setStored([]), [setStored])

  return { recent, push, clear }
}
