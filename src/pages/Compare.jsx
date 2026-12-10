import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext'
import { categories, formatPrice } from '../products'
import { usePageTitle } from '../hooks/usePageTitle'
import { onImageError } from '../components/ProductImage'

const categoryLabel = (product) =>
  categories.find((category) => category.id === product.category)?.label ?? '—'

// text — значение для сравнения (строка), render — как показать в ячейке
const rows = [
  { label: 'Цена', text: (p) => String(p.price) },
  { label: 'Категория', text: categoryLabel },
  { label: 'Характеристики', text: (p) => p.specs || '—' },
  { label: 'Описание', text: (p) => p.description || '—' },
  { label: 'Новинка', text: (p) => (p.isNew ? 'Да' : 'Нет') },
  { label: 'Популярность', text: (p) => (p.popular ? 'Популярный товар' : '—') },
]

export default function Compare() {
  usePageTitle('Сравнение товаров', { noindex: true })
  const { compareItems, removeFromCompare, clearCompare, addToCart } = useShop()
  const [onlyDiff, setOnlyDiff] = useState(false)

  // Строка «различается», если у товаров разные значения
  const differs = (row) => new Set(compareItems.map(row.text)).size > 1
  const canCompare = compareItems.length > 1
  const visibleRows = onlyDiff && canCompare ? rows.filter(differs) : rows
  const minPrice = Math.min(...compareItems.map((p) => p.price))

  const cell = (row, product) => {
    if (row.label === 'Цена') {
      return (
        <>
          <strong className="compare-price">{formatPrice(product.price)}</strong>
          {canCompare && differs(row) && product.price === minPrice && (
            <span className="compare-badge">Дешевле</span>
          )}
        </>
      )
    }
    return row.text(product)
  }

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <span className="breadcrumbs__current" aria-current="page">Сравнение товаров</span>
      </nav>

      <section className="section compare-heading">
        <div>
          <h1>Сравнение товаров</h1>
          <p>
            {canCompare
              ? 'Строки, в которых товары отличаются, выделены цветом.'
              : 'Добавьте ещё один товар, чтобы увидеть различия. Всего можно сравнить до четырёх.'}
          </p>
        </div>
        {compareItems.length > 0 && (
          <div className="compare-actions">
            {canCompare && (
              <label className="compare-toggle">
                <input
                  type="checkbox"
                  checked={onlyDiff}
                  onChange={(event) => setOnlyDiff(event.target.checked)}
                />
                Только различия
              </label>
            )}
            <button className="button button--ghost" type="button" onClick={clearCompare}>
              Очистить сравнение
            </button>
          </div>
        )}
      </section>

      {compareItems.length === 0 ? (
        <div className="empty-state">
          <h2>Список сравнения пуст</h2>
          <p>Добавьте товары кнопкой «Сравнить» в каталоге или на странице товара.</p>
          <Link className="button button--primary" to="/catalog">Открыть каталог</Link>
        </div>
      ) : (
        <section className="section compare-table-wrap" aria-label="Таблица сравнения">
          <table className="compare-table">
            <thead>
              <tr>
                <th scope="col">Характеристика</th>
                {compareItems.map((product) => (
                  <th scope="col" key={product.id}>
                    <div className="compare-product">
                      <Link to={`/product/${product.id}`} className="compare-product__image-link">
                        <img src={product.image} alt={product.alt} width="120" height="90" loading="lazy" onError={onImageError} />
                      </Link>
                      <Link className="compare-product__name" to={`/product/${product.id}`}>{product.name}</Link>
                      <button className="compare-product__remove" type="button" onClick={() => removeFromCompare(product.id)}>Убрать</button>
                      <button className="button button--primary compare-product__add" type="button" onClick={() => addToCart(product.id)}>В корзину</button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.label} className={canCompare && differs(row) ? 'is-diff' : undefined}>
                  <th scope="row">
                    {row.label}
                    {canCompare && differs(row) && <span className="visually-hidden"> (различается)</span>}
                  </th>
                  {compareItems.map((product) => <td key={product.id}>{cell(row, product)}</td>)}
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={compareItems.length + 1}>Различий нет.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}
    </>
  )
}
