import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'
import { CartIcon, CompareIcon, GridIcon, HeartIcon, HomeIcon, InfoIcon, LogoMark, PhoneIcon, UserIcon } from './Icons'
import { useShop } from '../context/ShopContext'
import { site } from '../siteConfig'

const links = [
  { to: '/', label: 'Главная', end: true, icon: HomeIcon },
  { to: '/catalog', label: 'Каталог', icon: GridIcon },
  { to: '/about', label: 'О магазине', icon: InfoIcon },
  { to: '/contacts', label: 'Контакты', icon: PhoneIcon },
]

export default function Header() {
  const { cartCount, favorites, compareItems, openCart } = useShop()
  const { pathname } = useLocation()
  // Меню для телефона: на широком экране список всегда виден, на узком — по кнопке
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => setMenuOpen(false), [pathname])

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <div className="site-header__brand">
          <Link className="site-header__logo" to="/">
            <LogoMark />
            {site.name}
          </Link>
          <ThemeToggle />
        </div>

        <nav className={`site-nav${menuOpen ? ' is-open' : ''}`} id="site-nav" aria-label="Основная навигация">
          <ul className="site-nav__list">
            {links.map((link) => (
              <li className="site-nav__item" key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    'site-nav__link' + (isActive ? ' site-nav__link--active' : '')
                  }
                >
                  <span className="site-nav__icon"><link.icon /></span>
                  {link.label}
                </NavLink>
              </li>
            ))}
            {/* На телефоне сравнение и избранное — в меню, чтобы шапка не была перегружена */}
            <li className="site-nav__item site-nav__mobile-only">
              <NavLink to="/compare" className={({ isActive }) => 'site-nav__link' + (isActive ? ' site-nav__link--active' : '')}>
                <span className="site-nav__icon"><CompareIcon /></span>
                Сравнение{compareItems.length > 0 ? ` (${compareItems.length})` : ''}
              </NavLink>
            </li>
            <li className="site-nav__item site-nav__mobile-only">
              <NavLink to="/catalog?favorites=1" className="site-nav__link">
                <span className="site-nav__icon"><HeartIcon /></span>
                Избранное{favorites.length > 0 ? ` (${favorites.length})` : ''}
              </NavLink>
            </li>
            <li className="site-nav__item site-nav__mobile-only">
              <NavLink to="/account" className={({ isActive }) => 'site-nav__link' + (isActive ? ' site-nav__link--active' : '')}>
                <span className="site-nav__icon"><UserIcon /></span>
                Личный кабинет
              </NavLink>
            </li>
          </ul>
        </nav>

        <div className="site-header__actions">
          <button
            className="icon-button menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
          <Link className="icon-button site-header__extra" to="/compare" aria-label={`Сравнение товаров: ${compareItems.length}`}>
            <CompareIcon />
            {compareItems.length > 0 && <span className="badge" key={compareItems.length} aria-hidden="true">{compareItems.length}</span>}
          </Link>
          <Link
            className="icon-button site-header__extra"
            to="/catalog?favorites=1"
            aria-label={`Избранное, товаров: ${favorites.length}`}
          >
            <HeartIcon />
            {favorites.length > 0 && (
              <span className="badge" key={favorites.length} aria-hidden="true">
                {favorites.length}
              </span>
            )}
          </Link>

          <Link
            className="icon-button"
            to="/cart"
            aria-label={`Корзина, товаров: ${cartCount}`}
            aria-haspopup="dialog"
            onClick={(event) => {
              // На странице корзины переходить некуда; в остальных местах — мини-корзина
              if (pathname === '/cart') return
              event.preventDefault()
              openCart()
            }}
          >
            <CartIcon />
            {cartCount > 0 && (
              <span className="badge" key={cartCount} aria-hidden="true">
                {cartCount}
              </span>
            )}
          </Link>

          <Link className="icon-button" to="/account" aria-label="Личный кабинет" title="Личный кабинет" aria-current={pathname === '/account' ? 'page' : undefined}>
            <UserIcon />
          </Link>
        </div>
      </div>
    </header>
  )
}
