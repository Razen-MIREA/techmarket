import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ORDER_CANCELLED, useShop } from '../context/ShopContext'
import { formatPrice } from '../products'
import { usePageTitle } from '../hooks/usePageTitle'
import { onImageError } from '../components/ProductImage'

// Карточка одного заказа: отмена и (после отмены) удаление с подтверждением
function OrderCard({ order }) {
  const { cancelOrder, deleteOrder } = useShop()
  const [ask, setAsk] = useState('') // '', 'cancel' или 'delete'
  const cancelled = order.status === ORDER_CANCELLED

  return (
    <article className={`order-card${cancelled ? ' order-card--cancelled' : ''}`}>
      <header className="order-card__header">
        <div>
          <p className="order-card__label">Номер заказа</p>
          <h2>{order.id}</h2>
          <time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleString('ru-RU')}</time>
        </div>
        <span className={`order-status${cancelled ? ' order-status--cancelled' : ''}`}>
          {order.status || 'Заявка принята'}
        </span>
      </header>

      <div className="order-card__items">
        {order.items.map((item) => (
          <div className="order-history-item" key={`${order.id}-${item.id}`}>
            <img src={item.image} alt="" width="64" height="48" loading="lazy" onError={onImageError} />
            <div className="order-history-item__info">
              <strong>{item.name}</strong>
              <span>{item.specs}</span>
              <small>{item.qty} × {formatPrice(item.price)}</small>
            </div>
            <strong>{formatPrice(item.qty * item.price)}</strong>
          </div>
        ))}
      </div>

      <footer className="order-card__footer">
        <div className="order-card__meta">
          {order.promoCode && <span>Промокод: <strong>{order.promoCode}</strong></span>}
          {order.totalDiscount > 0 && <span>Скидка: −{formatPrice(order.totalDiscount)}</span>}
          {order.customer?.name && <span>Получатель: {order.customer.name}</span>}
          {order.customer?.phone && <span>Телефон: {order.customer.phone}</span>}
          {cancelled && order.cancelledAt && (
            <span>Отменён: {new Date(order.cancelledAt).toLocaleString('ru-RU')}</span>
          )}
        </div>
        <div className="order-card__total">
          <span>Итого</span>
          <strong>{formatPrice(order.total)}</strong>
        </div>
      </footer>

      <div className="order-card__actions">
        {ask ? (
          <>
            <span className="order-card__question" role="alert">
              {ask === 'cancel'
                ? 'Отменить этот заказ?'
                : 'Удалить заказ из истории навсегда? Восстановить его будет нельзя.'}
            </span>
            <button
              className="button button--danger"
              type="button"
              onClick={() => {
                if (ask === 'cancel') cancelOrder(order.id)
                else deleteOrder(order.id)
                setAsk('') // вопрос исчезает, остаётся кнопка «Удалить из истории»
              }}
            >
              {ask === 'cancel' ? 'Да, отменить' : 'Да, удалить'}
            </button>
            <button className="button button--ghost" type="button" onClick={() => setAsk('')}>
              Нет
            </button>
          </>
        ) : cancelled ? (
          <button className="button button--ghost" type="button" onClick={() => setAsk('delete')}>
            Удалить из истории
          </button>
        ) : (
          <button className="button button--ghost" type="button" onClick={() => setAsk('cancel')}>
            Отменить заказ
          </button>
        )}
      </div>
    </article>
  )
}

export default function Orders() {
  usePageTitle('Мои заказы', { noindex: true })
  const { orders } = useShop()

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <Link className="breadcrumbs__link" to="/account">Личный кабинет</Link>
        <span className="breadcrumbs__current" aria-current="page">Мои заказы</span>
      </nav>

      <section className="section">
        <h1>Мои заказы</h1>
        <p>Заказы, оформленные в этом браузере. Активный заказ можно отменить, а отменённый — удалить из истории.</p>
      </section>

      {orders.length === 0 ? (
        <div className="empty-state">
          <h2>Заказов пока нет</h2>
          <p>Когда вы оформите заказ, он появится здесь вместе с составом и суммой.</p>
          <Link className="button button--primary" to="/catalog">Перейти в каталог</Link>
        </div>
      ) : (
        <section className="section orders-list" aria-label="История заказов">
          {orders.map((order) => (
            <OrderCard order={order} key={order.id} />
          ))}
          <p className="orders-note">История заказов хранится в этом браузере.</p>
        </section>
      )}
    </>
  )
}
