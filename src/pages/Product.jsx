import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import RecentlyViewed from '../components/RecentlyViewed'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'
import { useJsonLd } from '../hooks/useJsonLd'
import ProductRating from '../components/ProductRating'
import { site } from '../siteConfig'
import { CompareIcon, HeartIcon } from '../components/Icons'
import { categories, products, formatPrice } from '../products'
import { useShop } from '../context/ShopContext'
import { usePageTitle } from '../hooks/usePageTitle'
import ProductReviews from '../components/ProductReviews'
import ProductImage from '../components/ProductImage'
import ImageViewer from '../components/ImageViewer'
import CartButton from '../components/CartButton'

export default function Product() {
  const { id } = useParams()
  const { toggleFavorite, isFavorite, toggleCompare, isCompared } = useShop()

  const found = products.find((p) => p.id === id)
  // Как в исходном проекте: если товара нет, показываем первый
  const product = found ?? products[0]
  usePageTitle(product.name, {
    description: `${product.name}: ${product.specs}. ${product.description}`,
    noindex: !found, // подставленный «первый товар» не должен индексироваться
  })
  useJsonLd('product', {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: `${site.url}${product.image}`,
    category: categories.find((c) => c.id === product.category)?.label,
    offers: {
      '@type': 'Offer',
      url: `${site.url}/product/${product.id}`,
      priceCurrency: 'RUB',
      price: product.price,
      availability: 'https://schema.org/InStock',
    },
  })
  const category = categories.find((c) => c.id === product.category)
  const favorite = isFavorite(product.id)
  // Вкладки под карточкой: описание, характеристики, доставка. Отзывы — отдельным блоком ниже.
  const [tab, setTab] = useState('description')
  const [viewerOpen, setViewerOpen] = useState(false)
  const specItems = product.specs.split(' · ')
  const tabs = [
    { id: 'description', label: 'Описание' },
    { id: 'specs', label: 'Характеристики' },
    { id: 'delivery', label: 'Доставка и возврат' },
  ]
  const compared = isCompared(product.id)

  // Запоминаем только реально существующий товар, не подставленный «первый»
  const { push } = useRecentlyViewed()
  const foundId = found?.id
  useEffect(() => {
    if (foundId) push(foundId)
  }, [foundId, push])

  // Сначала товары из того же раздела, затем остальные; всего три
  const others = products.filter((p) => p.id !== product.id)
  const similar = [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, 3)

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">
          Главная
        </Link>
        <Link className="breadcrumbs__link" to="/catalog">
          Каталог
        </Link>
        <span className="breadcrumbs__current" aria-current="page">
          {product.name}
        </span>
      </nav>

      <article className="product-page">
        <div className="product-page__media">
          <ProductImage className="product-page__image" src={product.image} alt={product.alt} width="800" height="600" />
          <button type="button" className="zoom-trigger" onClick={() => setViewerOpen(true)} aria-label="Открыть фото на весь экран" />
          {viewerOpen && <ImageViewer src={product.image} alt={product.alt} onClose={() => setViewerOpen(false)} />}
        </div>

        <div className="product-page__info">
          {category && <p className="product-page__category">{category.label}</p>}
          <h1 className="product-page__title">{product.name}</h1>
          <a className="product-page__rating" href="#reviews">
            <ProductRating productId={product.id} />
          </a>
          <p className="product-page__specs-inline">{product.specs}</p>
          <p className="product-page__price">{formatPrice(product.price)}</p>

          {!found && (
            <p className="product-page__note">
              Товар не найден — показан один из популярных товаров. Вернитесь в
              каталог, чтобы выбрать другой.
            </p>
          )}

          <div className="product-page__actions">
            <CartButton product={product} className="button--wide" />
            <button
              className="button button--ghost"
              type="button"
              aria-pressed={favorite}
              onClick={() => toggleFavorite(product.id)}
            >
              <HeartIcon filled={favorite} />
              В избранное
            </button>
            <button
              className="button button--ghost button--compare"
              type="button"
              aria-pressed={compared}
              onClick={() => toggleCompare(product.id)}
            >
              <CompareIcon />
              {compared ? 'В сравнении' : 'Сравнить'}
            </button>
            <Link className="button button--secondary button--wide" to="/catalog">
              Назад в каталог
            </Link>
          </div>
        </div>
      </article>

      <section className="section product-tabs" id="product-tabs" aria-label="Подробности о товаре">
        <div className="product-tabs__list" role="tablist" aria-label="Разделы о товаре">
          {tabs.map((t) => (
            <button
              key={t.id}
              className={`product-tabs__tab${tab === t.id ? ' is-active' : ''}`}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="product-tabs__panel" role="tabpanel" id="panel-description" aria-labelledby="tab-description" hidden={tab !== 'description'}>
          <p>{product.description}</p>
        </div>

        <div className="product-tabs__panel" role="tabpanel" id="panel-specs" aria-labelledby="tab-specs" hidden={tab !== 'specs'}>
          <ul className="product-tabs__specs">
            {specItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="product-tabs__panel" role="tabpanel" id="panel-delivery" aria-labelledby="tab-delivery" hidden={tab !== 'delivery'}>
          <ul className="product-tabs__terms">
            <li><strong>Доставка:</strong> {site.delivery.term}. Стоимость {formatPrice(site.delivery.price)}, бесплатно от {formatPrice(site.delivery.freeFrom)}.</li>
            <li><strong>Возврат:</strong> {site.returnDays} дней на возврат товара надлежащего качества.</li>
            <li><strong>Гарантия:</strong> {site.warranty}.</li>
            <li><strong>Оплата:</strong> {site.payments}.</li>
          </ul>
        </div>

      </section>

      <ProductReviews product={product} />

      <section className="section">
        <h2>Вам может понравиться</h2>
        <div className="products-grid products-slider">
          {similar.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <RecentlyViewed excludeId={product.id} />
    </>
  )
}
