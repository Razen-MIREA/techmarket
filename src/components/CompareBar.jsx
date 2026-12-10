import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CompareIcon } from './Icons'
import { MAX_COMPARE_ITEMS, useShop } from '../context/ShopContext'

// Плавающая панель: показывает, сколько товаров выбрано для сравнения.
export default function CompareBar() {
  const { compareItems } = useShop()
  const { pathname, key: locationKey } = useLocation()
  // «×» прячет панель один раз: при любом следующем переходе (даже на эту же страницу) она снова появляется. Сами товары остаются.
  const [dismissedAt, setDismissedAt] = useState(null)
  const dismissed = dismissedAt === locationKey

  if (compareItems.length === 0 || pathname === '/compare' || dismissed) return null

  return (
    <div className="compare-bar" role="region" aria-label="Сравнение товаров">
      <CompareIcon />
      <span className="compare-bar__text">
        <span className="compare-bar__label">Выбрано: </span>{compareItems.length}<span className="compare-bar__of"> из {MAX_COMPARE_ITEMS}</span>
      </span>
      <Link className="button button--primary compare-bar__go" to="/compare">
        Сравнить
      </Link>
      <button className="compare-bar__clear" type="button" onClick={() => setDismissedAt(locationKey)} aria-label="Скрыть панель сравнения" title="Скрыть панель">
        ×
      </button>
    </div>
  )
}
