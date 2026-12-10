import { useEffect, useRef } from 'react'
import { useShop } from '../context/ShopContext'

// «В корзину», а если товар уже в корзине — переключатель «− N +» (как в самой корзине).
// Минус при количестве 1 убирает товар, и снова появляется «В корзину».
export default function CartButton({ product, className = '' }) {
  const { cartItems, addToCart, changeQty, removeFromCart } = useShop()
  const item = cartItems.find((i) => i.id === product.id)
  // Предыдущее количество: нужно, чтобы понять направление анимации числа
  const prevQty = useRef(null)
  useEffect(() => {
    prevQty.current = item ? item.qty : null
  })

  if (!item) {
    return (
      <button
        className={`button button--primary ${className}`.trim()}
        type="button"
        onClick={() => addToCart(product.id)}
      >
        В корзину
      </button>
    )
  }

  const { qty } = item
  // Увеличение — число уезжает влево, уменьшение — вправо
  const before = prevQty.current
  const direction = before == null || before === qty ? '' : qty > before ? ' qty__value--inc' : ' qty__value--dec'

  return (
    <div className={`qty qty--cart ${className}`.trim()} role="group" aria-label={`В корзине: ${product.name}`}>
      <button
        className="qty__button"
        type="button"
        aria-label={qty <= 1 ? 'Убрать из корзины' : 'Уменьшить количество'}
        onClick={() => (qty <= 1 ? removeFromCart(product.id) : changeQty(product.id, -1))}
      >
        −
      </button>
      <span key={qty} className={`qty__value qty__value--tick${direction}`} aria-live="polite">{qty}</span>
      <button
        className="qty__button"
        type="button"
        aria-label="Увеличить количество"
        onClick={() => changeQty(product.id, 1)}
      >
        +
      </button>
    </div>
  )
}
