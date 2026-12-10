import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import OrderDialog from '../components/OrderDialog'
import {
  useShop,
  DELIVERY_PRICE,
  FREE_DELIVERY_FROM,
} from '../context/ShopContext'
import { formatPrice } from '../products'
import { usePageTitle } from '../hooks/usePageTitle'
import { onImageError } from '../components/ProductImage'

export default function Cart() {
  usePageTitle('Корзина', { noindex: true })
  const {
    cartItems,
    cartCount,
    subtotal,
    delivery,
    total,
    discount,
    deliveryDiscount,
    appliedPromo,
    applyPromoCode,
    clearPromoCode,
    changeQty,
    removeFromCart,
    clearCart,
    placeOrder,
  } = useShop()

  const [orderOpen, setOrderOpen] = useState(false)
  const [lastOrder, setLastOrder] = useState(null)
  const [promoInput, setPromoInput] = useState(appliedPromo?.code ?? '')
  const [promoFeedback, setPromoFeedback] = useState('')
  const [promoFeedbackType, setPromoFeedbackType] = useState('')

  useEffect(() => {
    setPromoInput(appliedPromo?.code ?? '')
  }, [appliedPromo?.code])

  const toFreeDelivery = Math.max(FREE_DELIVERY_FROM - subtotal, 0)
  const progress = Math.min((subtotal / FREE_DELIVERY_FROM) * 100, 100)

  const orderSummary = [
    `Заказ из корзины: ${cartItems
      .map((i) => `${i.product.name} × ${i.qty}`)
      .join(', ')}`,
    appliedPromo ? `Промокод: ${appliedPromo.code}` : '',
    discount > 0 ? `Скидка: ${formatPrice(discount)}` : '',
    deliveryDiscount > 0 ? 'Доставка: бесплатно по промокоду' : '',
    `К оплате: ${formatPrice(total)}`,
  ].filter(Boolean).join('\n')

  const handlePromoSubmit = (event) => {
    event.preventDefault()
    const result = applyPromoCode(promoInput)
    setPromoFeedback(result.message)
    setPromoFeedbackType(result.success ? 'success' : 'error')
    if (result.success) setPromoInput(result.code)
  }

  const handlePromoRemove = () => {
    clearPromoCode()
    setPromoInput('')
    setPromoFeedback('Промокод удалён.')
    setPromoFeedbackType('success')
  }

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">
          Главная
        </Link>
        <span className="breadcrumbs__current" aria-current="page">
          Корзина
        </span>
      </nav>

      <section className="section">
        <h1>Корзина</h1>
      </section>

      {cartItems.length === 0 ? (
        lastOrder ? (
          <div className="success-message" role="status">
            <p>
              Заявка <strong>{lastOrder}</strong> оформлена. Менеджер свяжется с вами для подтверждения.
            </p>
            <Link className="button button--secondary" to="/orders">
              Мои заказы
            </Link>
          </div>
        ) : (
          <div className="empty-state">
            <h2>В корзине пока пусто</h2>
            <p>Добавьте товары из каталога — они появятся здесь.</p>
            <Link className="button button--primary" to="/catalog">
              Перейти в каталог
            </Link>
          </div>
        )
      ) : (
        <div className="cart-layout">
          <ul className="cart-list">
            {cartItems.map(({ id, qty, product }) => (
              <li className="cart-item" key={id}>
                {/* Название рядом уже есть ссылкой, поэтому у картинки alt пустой */}
                <div className="cart-item__media">
                  <img src={product.image} alt="" width="96" height="72" loading="lazy" onError={onImageError} />
                </div>

                <div className="cart-item__info">
                  <p className="cart-item__title">
                    <Link to={`/product/${id}`}>{product.name}</Link>
                  </p>
                  <p className="cart-item__price">{formatPrice(product.price)} за шт.</p>
                </div>

                <div className="qty" role="group" aria-label={`Количество: ${product.name}`}>
                  <button
                    className="qty__button"
                    type="button"
                    onClick={() => changeQty(id, -1)}
                    disabled={qty <= 1}
                    aria-label="Уменьшить количество"
                  >
                    −
                  </button>
                  <span className="qty__value" aria-live="polite">
                    {qty}
                  </span>
                  <button
                    className="qty__button"
                    type="button"
                    onClick={() => changeQty(id, 1)}
                    aria-label="Увеличить количество"
                  >
                    +
                  </button>
                </div>

                <p className="cart-item__sum">{formatPrice(product.price * qty)}</p>

                <button
                  className="button button--ghost cart-item__remove"
                  type="button"
                  onClick={() => removeFromCart(id)}
                  aria-label={`Удалить «${product.name}» из корзины`}
                >
                  Удалить
                </button>
              </li>
            ))}
          </ul>

          <aside className="cart-summary" aria-labelledby="cart-summary-title">
            <h2 id="cart-summary-title">Итого</h2>

            <dl className="cart-summary__list">
              <div className="cart-summary__row">
                <dt>Товары ({cartCount} шт.)</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div className="cart-summary__row">
                <dt>Доставка</dt>
                <dd>{deliveryDiscount > 0 ? 'Бесплатно по промокоду' : delivery === 0 ? 'Бесплатно' : formatPrice(delivery)}</dd>
              </div>
            </dl>

            <form className="promo-form" onSubmit={handlePromoSubmit}>
              <label className="promo-form__label" htmlFor="cart-promo-code">
                Промокод или сертификат
              </label>
              <div className="promo-form__controls">
                <input
                  className="promo-form__input"
                  id="cart-promo-code"
                  name="promoCode"
                  type="text"
                  autoComplete="off"
                  placeholder="Промокод"
                  value={promoInput}
                  onChange={(event) => {
                    setPromoInput(event.target.value)
                    if (promoFeedback) {
                      setPromoFeedback('')
                      setPromoFeedbackType('')
                    }
                  }}
                  aria-describedby="promo-feedback"
                  aria-invalid={promoFeedbackType === 'error'}
                />
                <button className="button button--secondary" type="submit">
                  Применить
                </button>
              </div>
              <p
                className={`promo-form__feedback promo-form__feedback--${promoFeedbackType}`}
                id="promo-feedback"
                role="status"
                aria-live="polite"
              >
                {promoFeedback}
              </p>
              {appliedPromo && (
                <div className="promo-form__applied">
                  <span>
                    Применён <strong>{appliedPromo.code}</strong> — {appliedPromo.description}
                  </span>
                  <button type="button" className="promo-form__remove" onClick={handlePromoRemove}>
                    Удалить
                  </button>
                </div>
              )}
              <p className="promo-form__hint">
                Например: WELCOME10, TECH5, FREESHIP.
              </p>
            </form>

            <dl className="cart-summary__list cart-summary__list--final">
              {discount > 0 && (
                <div className="cart-summary__row cart-summary__row--discount">
                  <dt>Скидка по промокоду</dt>
                  <dd>−{formatPrice(discount)}</dd>
                </div>
              )}
              {deliveryDiscount > 0 && (
                <div className="cart-summary__row cart-summary__row--discount">
                  <dt>Скидка на доставку</dt>
                  <dd>−{formatPrice(deliveryDiscount)}</dd>
                </div>
              )}
              <div className="cart-summary__row cart-summary__row--total">
                <dt>К оплате</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            <div
              className="progress"
              role="progressbar"
              aria-label="Прогресс до бесплатной доставки"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
            >
              <div className="progress__bar" style={{ width: `${progress}%` }} />
            </div>
            <p className="cart-summary__hint">
              {toFreeDelivery > 0
                ? `Добавьте товаров ещё на ${formatPrice(toFreeDelivery)} — и доставка будет бесплатной (сейчас ${formatPrice(DELIVERY_PRICE)}).`
                : 'Доставка для вашего заказа бесплатная.'}
            </p>

            <div className="cart-summary__actions">
              <button
                className="button button--primary"
                type="button"
                onClick={() => {
                  setLastOrder(null)
                  setOrderOpen(true)
                }}
              >
                Оформить заказ
              </button>
              <button className="button button--ghost" type="button" onClick={clearCart}>
                Очистить корзину
              </button>
            </div>
          </aside>
        </div>
      )}

      <OrderDialog
        isOpen={orderOpen}
        productName={orderSummary}
        onClose={() => setOrderOpen(false)}
        onSuccess={(customer) => {
          const order = placeOrder(customer)
          clearCart()
          setLastOrder(order?.id ?? '')
        }}
      />
    </>
  )
}
