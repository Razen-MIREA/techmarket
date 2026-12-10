import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useShop, FREE_DELIVERY_FROM } from '../context/ShopContext'
import { formatPrice } from '../products'
import { onImageError } from './ProductImage'

// Мини-корзина: выезжает справа по клику на иконку корзины в шапке.
export default function CartDrawer() {
  const {
    cartOpen, closeCart, cartItems, cartCount, subtotal, delivery,
    changeQty, removeFromCart,
  } = useShop()
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (cartOpen && !dialog.open) dialog.showModal()
    if (!cartOpen && dialog.open) dialog.close()
  }, [cartOpen])

  const toFree = Math.max(FREE_DELIVERY_FROM - subtotal, 0)

  return (
    <dialog
      className="cart-drawer"
      ref={dialogRef}
      aria-labelledby="cart-drawer-title"
      onCancel={(event) => { event.preventDefault(); closeCart() }}
      onClick={(event) => { if (event.target === dialogRef.current) closeCart() }}
    >
      <header className="cart-drawer__header">
        <h2 id="cart-drawer-title">Корзина{cartCount > 0 && ` (${cartCount})`}</h2>
        <button className="order-dialog__close" type="button" onClick={closeCart} aria-label="Закрыть корзину">×</button>
      </header>

      {cartItems.length === 0 ? (
        <div className="cart-drawer__empty">
          <p>В корзине пока пусто.</p>
          <Link className="button button--primary" to="/catalog" onClick={closeCart}>
            Перейти в каталог
          </Link>
        </div>
      ) : (
        <>
          <ul className="cart-drawer__list">
            {cartItems.map(({ id, qty, product }) => (
              <li className="drawer-item" key={id}>
                <img src={product.image} alt="" width="64" height="48" loading="lazy" onError={onImageError} />
                <div className="drawer-item__info">
                  <Link className="drawer-item__name" to={`/product/${id}`} onClick={closeCart}>
                    {product.name}
                  </Link>
                  <span className="drawer-item__sum">{formatPrice(product.price * qty)}</span>
                  <div className="qty" role="group" aria-label={`Количество: ${product.name}`}>
                    <button className="qty__button" type="button" onClick={() => changeQty(id, -1)} disabled={qty <= 1} aria-label="Уменьшить количество">−</button>
                    <span className="qty__value">{qty}</span>
                    <button className="qty__button" type="button" onClick={() => changeQty(id, 1)} aria-label="Увеличить количество">+</button>
                  </div>
                </div>
                <button
                  className="drawer-item__remove"
                  type="button"
                  onClick={() => removeFromCart(id)}
                  aria-label={`Удалить «${product.name}» из корзины`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>

          <footer className="cart-drawer__footer">
            <p className="cart-drawer__hint">
              {toFree > 0
                ? `До бесплатной доставки: ${formatPrice(toFree)}`
                : 'Доставка бесплатная'}
            </p>
            <dl className="cart-drawer__totals">
              <div><dt>Товары</dt><dd>{formatPrice(subtotal)}</dd></div>
              <div><dt>Доставка</dt><dd>{delivery === 0 ? 'Бесплатно' : formatPrice(delivery)}</dd></div>
            </dl>
            <Link className="button button--primary" to="/cart" onClick={closeCart}>
              Перейти в корзину
            </Link>
            <button className="button button--ghost" type="button" onClick={closeCart}>
              Продолжить покупки
            </button>
          </footer>
        </>
      )}
    </dialog>
  )
}
