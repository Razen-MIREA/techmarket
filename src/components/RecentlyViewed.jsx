import ProductCard from './ProductCard'
import { getProduct } from '../products'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'

// Блок «Вы недавно смотрели». Пока история пуста, ничего не показывает.
// excludeId — не показывать товар, страница которого открыта сейчас.
export default function RecentlyViewed({ excludeId, limit = 3 }) {
  const { recent, clear } = useRecentlyViewed()

  const items = recent
    .filter((id) => id !== excludeId)
    .map(getProduct)
    .filter(Boolean) // на случай, если товар уже убрали из каталога
    .slice(0, limit)

  if (items.length === 0) return null

  return (
    <section className="section" aria-labelledby="recent-title">
      <h2 id="recent-title">Вы недавно смотрели</h2>
      <div className="products-grid products-slider">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      <div className="section__more">
        <button className="button button--ghost" type="button" onClick={clear}>
          Очистить историю
        </button>
      </div>
    </section>
  )
}
