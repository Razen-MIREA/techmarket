import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CompareIcon, HeartIcon } from './Icons'
import ProductRating from './ProductRating'
import { useShop } from '../context/ShopContext'
import { categories, formatPrice, getProduct } from '../products'
import ProductImage from './ProductImage'
import CartButton from './CartButton'
import ImageViewer from './ImageViewer'

// Окно быстрого просмотра: открывается с карточки, без перехода на страницу товара.
export default function QuickView() {
  const { quickViewId, closeQuickView } = useShop()
  const dialogRef = useRef(null)
  const product = quickViewId ? getProduct(quickViewId) : null

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (product && !dialog.open) dialog.showModal()
    if (!product && dialog.open) dialog.close()
  }, [product])

  return (
    <dialog
      className="quick-view"
      ref={dialogRef}
      aria-labelledby="quick-view-title"
      onCancel={(event) => { event.preventDefault(); closeQuickView() }}
      onClick={(event) => { if (event.target === dialogRef.current) closeQuickView() }}
    >
      {product && <QuickViewBody product={product} onClose={closeQuickView} />}
    </dialog>
  )
}

function QuickViewBody({ product, onClose }) {
  const { toggleFavorite, isFavorite, toggleCompare, isCompared } = useShop()
  const [viewerOpen, setViewerOpen] = useState(false)
  const favorite = isFavorite(product.id)
  const compared = isCompared(product.id)
  const category = categories.find((c) => c.id === product.category)

  return (
    <>
      <button className="quick-view__close" type="button" onClick={onClose} aria-label="Закрыть окно">×</button>
      <div className="quick-view__media">
        <ProductImage src={product.image} alt={product.alt} width="800" height="600" />
        <button type="button" className="zoom-trigger" onClick={() => setViewerOpen(true)} aria-label="Открыть фото на весь экран" />
      </div>
      {viewerOpen && <ImageViewer src={product.image} alt={product.alt} onClose={() => setViewerOpen(false)} />}
      <div className="quick-view__info">
        {category && <p className="product-page__category">{category.label}</p>}
        <h2 id="quick-view-title" className="quick-view__title">{product.name}</h2>
        <ProductRating productId={product.id} />
        <p className="quick-view__specs">{product.specs}</p>
        <p className="quick-view__price">{formatPrice(product.price)}</p>
        <p className="quick-view__description">{product.description}</p>
        <div className="quick-view__actions">
          <CartButton product={product} className="button--wide" />
          <button className="button button--ghost" type="button" aria-pressed={favorite} onClick={() => toggleFavorite(product.id)}>
            <HeartIcon filled={favorite} />
            В избранное
          </button>
          <button className="button button--ghost button--compare" type="button" aria-pressed={compared} onClick={() => toggleCompare(product.id)}>
            <CompareIcon />
            {compared ? 'В сравнении' : 'Сравнить'}
          </button>
        </div>
        <Link className="quick-view__more" to={`/product/${product.id}`}>
          Подробнее о товаре
        </Link>
      </div>
    </>
  )
}
