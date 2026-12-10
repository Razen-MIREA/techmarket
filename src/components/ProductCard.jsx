import { Link } from 'react-router-dom'
import { CompareIcon, HeartIcon } from './Icons'
import ProductRating from './ProductRating'
import { useShop } from '../context/ShopContext'
import { categories, formatPrice } from '../products'
import ProductImage from './ProductImage'
import CartButton from './CartButton'

export default function ProductCard({ product }) {
  const { toggleFavorite, isFavorite, toggleCompare, isCompared, openQuickView, quickViewId } = useShop()
  const { id, name, price, specs, description, alt, image, isNew, popular } = product
  const favorite = isFavorite(id)
  const compared = isCompared(id)
  const selected = quickViewId === id

  // На сенсорном экране нажатие на карточку открывает быстрый просмотр (шторку снизу),
  // а не переход на страницу товара. Подробнее — кнопкой в шторке.
  const onTouchOpen = (event) => {
    if (window.matchMedia('(hover: none)').matches) {
      event.preventDefault()
      openQuickView(id)
    }
  }

  return (
    <article className={`product-card${selected ? ' product-card--selected' : ''}`}>
      <div className="product-card__media">
        <ProductImage className="product-card__image" src={image} alt={alt} width="480" height="360" loading="lazy" />
        <Link className="product-card__photo-link" to={`/product/${id}`} tabIndex={-1} aria-hidden="true" onClick={onTouchOpen} />
        {(isNew || popular) && (
          <div className="product-card__badges">
            {isNew && <span className="product-card__badge">Новинка</span>}
            {popular && <span className="product-card__badge">Популярное</span>}
          </div>
        )}
        <button
          className="favorite-button"
          type="button"
          aria-pressed={favorite}
          aria-label={`В избранное: ${name}`}
          onClick={() => toggleFavorite(id)}
        >
          <HeartIcon filled={favorite} />
        </button>
        <button
          className="favorite-button compare-button"
          type="button"
          aria-pressed={compared}
          aria-label={`Сравнить: ${name}`}
          title={compared ? 'Убрать из сравнения' : 'Добавить к сравнению'}
          onClick={() => toggleCompare(id)}
        >
          <CompareIcon />
        </button>
        <div className="product-card__overlay">
          <button
            className="quick-view-button"
            type="button"
            aria-label={`Быстрый просмотр: ${name}`}
            onClick={() => openQuickView(id)}
          >
            Быстрый просмотр
          </button>
        </div>
      </div>

      <div className="product-card__body">
        <p className="product-card__category">
          {categories.find((c) => c.id === product.category)?.label}
        </p>
        <h3 className="product-card__title">
          <Link to={`/product/${id}`} onClick={onTouchOpen}>{name}</Link>
        </h3>
        <ProductRating productId={id} />
        <p className="product-card__specs-inline">{specs}</p>
        <p className="product-card__description">{description}</p>
        <p className="product-card__price">{formatPrice(price)}</p>

        <div className="product-card__actions">
          <CartButton product={product} className="product-card__button" />
        </div>
      </div>
    </article>
  )
}
