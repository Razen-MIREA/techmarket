import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ORDER_CANCELLED, useShop } from '../context/ShopContext'
import { useStoredState } from '../hooks/useStoredState'
import { usePageTitle } from '../hooks/usePageTitle'
import { loyaltyFor, totalSpent } from '../loyalty'
import { formatPrice } from '../products'

const EMPTY_PROFILE = { name: '', phone: '', email: '' }

// Упрощённый личный кабинет. Без входа и пароля: данные хранятся в этом браузере.
export default function Account() {
  usePageTitle('Личный кабинет', { noindex: true })
  const { orders, cartCount } = useShop()
  const [profile, setProfile] = useStoredState('shop:profile', EMPTY_PROFILE)
  const [saved, setSaved] = useState(false)

  const spent = totalSpent(orders, ORDER_CANCELLED)
  const { tier, next, left } = loyaltyFor(spent)
  const activeOrders = orders.filter((o) => o.status !== ORDER_CANCELLED).length
  // Полоска прогресса: сколько пройдено от текущего порога до следующего
  const progress = next
    ? Math.round(((spent - tier.from) / (next.from - tier.from)) * 100)
    : 100
  const recentOrders = orders.slice(0, 3)

  // Если профиль пуст — берём контакты из последнего оформленного заказа
  const lastCustomer = orders.find((o) => o.customer && (o.customer.name || o.customer.phone))?.customer
  const fillFromLast = () => {
    if (!lastCustomer) return
    setProfile((p) => ({
      name: p.name || lastCustomer.name || '',
      phone: p.phone || lastCustomer.phone || '',
      email: p.email || lastCustomer.email || '',
    }))
    setSaved(false)
  }

  const update = (field) => (event) => {
    setProfile((p) => ({ ...p, [field]: event.target.value }))
    setSaved(false)
  }

  const submit = (event) => {
    event.preventDefault()
    setSaved(true)
  }

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <span className="breadcrumbs__current" aria-current="page">Личный кабинет</span>
      </nav>

      <section className="section">
        <h1>Личный кабинет</h1>
        <p>{profile.name ? `Здравствуйте, ${profile.name}!` : 'Заполните профиль, чтобы оформлять заказы быстрее.'}</p>
      </section>

      <section className="section account-layout" aria-label="Кабинет">
        <div className="account-side">
          <div className="account-card account-loyalty">
            <p className="account-card__label">Уровень лояльности</p>
            <strong className="account-card__value">{tier?.name ?? '—'}</strong>
            <div className="account-progress" role="progressbar" aria-label="Прогресс до следующего уровня" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
              <span style={{ width: `${progress}%` }} />
            </div>
            <p className="account-card__text">
              Скидка {tier?.percent ?? 0}%.
              {next
                ? ` До уровня «${next.name}» осталось ${formatPrice(left)}.`
                : ' Максимальный уровень достигнут.'}
            </p>
            <p className="account-card__text">Покупок на сумму: {formatPrice(spent)}</p>
          </div>
          <div className="account-mini">
            <Link className="account-card account-link account-mini__item" to="/orders">
              <span className="account-card__label">Заказы</span>
              <strong>{orders.length}</strong>
            </Link>
            <Link className="account-card account-link account-mini__item" to="/cart">
              <span className="account-card__label">В корзине</span>
              <strong>{cartCount}</strong>
            </Link>
          </div>
        </div>

        <div className="account-card account-profile" aria-labelledby="profile-title">
          <h2 id="profile-title">Мои данные</h2>
          <form className="account-form" onSubmit={submit}>
            <label className="form-field">
              <span>Имя</span>
              <input value={profile.name} onChange={update('name')} autoComplete="name" maxLength={60} />
            </label>
            <label className="form-field">
              <span>Телефон</span>
              <input type="tel" value={profile.phone} onChange={update('phone')} autoComplete="tel" placeholder="+7 900 000-00-00" />
            </label>
            <label className="form-field">
              <span>Email</span>
              <input type="email" value={profile.email} onChange={update('email')} autoComplete="email" />
            </label>
            <div className="account-form__actions">
              <button className="button button--primary" type="submit">Сохранить</button>
              {lastCustomer && (
                <button className="button button--ghost" type="button" onClick={fillFromLast}>
                  Заполнить из последнего заказа
                </button>
              )}
              {saved && <span className="review-form__feedback" role="status">Данные сохранены в этом браузере.</span>}
            </div>
          </form>
        </div>
      </section>

      <section className="section" aria-labelledby="account-orders-title">
        <div className="section-head account-orders-head">
          <h2 id="account-orders-title">Мои заказы</h2>
          <Link className="button button--secondary account-orders-head__btn" to="/orders">Все заказы ({orders.length})</Link>
        </div>
        {recentOrders.length === 0 ? (
          <div className="empty-state">
            <h3>Заказов пока нет</h3>
            <p>Оформленные заказы появятся здесь.</p>
          </div>
        ) : (
          <ul className="account-orders">
            {recentOrders.map((order) => (
              <li className="account-order" key={order.id}>
                <div>
                  <strong>{order.id}</strong>
                  <time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleDateString('ru-RU')}</time>
                </div>
                <span className={order.status === ORDER_CANCELLED ? 'order-status order-status--cancelled' : 'order-status'}>
                  {order.status || 'Заявка принята'}
                </span>
                <strong>{formatPrice(order.total ?? 0)}</strong>
              </li>
            ))}
          </ul>
        )}
        <p className="account-card__text">Активных заказов: {activeOrders}</p>
      </section>
    </>
  )
}
