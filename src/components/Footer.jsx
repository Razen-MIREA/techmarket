import { Link } from 'react-router-dom'
import { site } from '../siteConfig'
import { ClockIcon, MailIcon, PhoneIcon, PinIcon } from './Icons'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <p className="site-footer__name">{site.name}</p>
            <p className="site-footer__text">{site.description}</p>
            <p className="site-footer__text">Оплата: {site.payments}.</p>
          </div>

          <nav aria-label="Магазин">
            <h2 className="site-footer__title">Магазин</h2>
            <ul className="site-footer__list">
              <li><Link to="/catalog">Каталог</Link></li>
              <li><Link to="/catalog?favorites=1">Избранное</Link></li>
              <li><Link to="/cart">Корзина</Link></li>
              <li><Link to="/compare">Сравнение</Link></li>
              <li><Link to="/orders">Мои заказы</Link></li>
              <li><Link to="/contacts">Контакты</Link></li>
            </ul>
          </nav>

          <nav aria-label="Покупателям">
            <h2 className="site-footer__title">Покупателям</h2>
            <ul className="site-footer__list">
              <li><Link to="/contacts#delivery">Доставка и оплата</Link></li>
              <li><Link to="/#faq">Вопросы и ответы</Link></li>
              <li><Link to="/#reviews">Отзывы клиентов</Link></li>
              <li><Link to="/about#requisites">Реквизиты</Link></li>
              <li><Link to="/about">О магазине</Link></li>
            </ul>
          </nav>

          <div className="site-footer__contacts">
            <h2 className="site-footer__title">Контакты</h2>
            <address className="site-footer__address">
              <a className="site-footer__row site-footer__phone" href={site.phoneHref}>
                <span className="site-footer__icon"><PhoneIcon /></span>
                {site.phone}
              </a>
              <a className="site-footer__row" href={`mailto:${site.email}`}>
                <span className="site-footer__icon"><MailIcon /></span>
                {site.email}
              </a>
              <span className="site-footer__row">
                <span className="site-footer__icon"><PinIcon /></span>
                {site.address}
              </span>
              <span className="site-footer__row">
                <span className="site-footer__icon"><ClockIcon /></span>
                {site.hours.map((h) => `${h.days}: ${h.time}`).join(', ')}
              </span>
            </address>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>
            &copy; {site.year} {site.name}. Все права защищены.
          </p>
          <p>
            {site.legal.name} · ИНН {site.legal.inn} · ОГРН {site.legal.ogrn}
          </p>
        </div>
      </div>
    </footer>
  )
}
