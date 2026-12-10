import { useShop } from '../context/ShopContext'

// «В корзину», а если товар уже в корзине — переключатель «− N +» (как в самой корзине).
// Минус при количестве 1 убирает товар, и снова появляется «В корзину».
export default function CartButton({ product, className = '' }) {
  const { cartItems, addToCart, changeQty, removeFromCart } = useShop()
  const item = cartItems.find((i) => i.id === product.id)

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
      <span className="qty__value" aria-live="polite">{qty}</span>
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
