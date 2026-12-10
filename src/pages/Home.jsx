import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import ReviewCard from '../components/ReviewCard'
import FAQ from '../components/FAQ'
import RecentlyViewed from '../components/RecentlyViewed'
import { readAllReviews } from '../hooks/useAllReviews'
import { usePageTitle } from '../hooks/usePageTitle'
import { site, formatRub } from '../siteConfig'
import { categories, products, formatPrice } from '../products'

// Иконка для каждой категории на плитке
const categoryIcons = {
  phones: PhoneIcon,
  audio: HeadphonesIcon,
  peripherals: KeyboardIcon,
  monitors: MonitorIcon,
  accessories: CableIcon,
}
import ProductImage from '../components/ProductImage'
import { CableIcon, HeadphonesIcon, KeyboardIcon, MonitorIcon, PhoneIcon } from '../components/Icons'

const popular = products.filter((p) => p.popular).slice(0, 3)

const plural = (n, [one, few, many]) => {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}

// Преимущества: заголовок + пояснение, каждое с заглавной буквы
const features = [
  {
    title: 'Быстрая доставка',
    text: `Привезём за ${site.delivery.term}, бесплатно при заказе от ${formatRub(site.delivery.freeFrom)}.`,
  },
  {
    title: 'Возврат товара',
    text: `${site.returnDays} дней на возврат товара надлежащего качества.`,
  },
  {
    title: 'Гарантия',
    text: `Гарантия производителя на всю технику: ${site.warranty}.`,
  },
  {
    title: 'Поддержка',
    text: `Менеджеры на связи: ${site.hours[0].days}, ${site.hours[0].time}.`,
  },
]


// Три свежих хороших отзыва с разных товаров (в том числе добавленных посетителями)
function pickReviews() {
  const seen = new Set()
  return readAllReviews()
    .filter((r) => r.rating >= 4 && r.text.length >= 60)
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .filter((r) => (seen.has(r.product.id) ? false : seen.add(r.product.id)))
    .slice(0, 3)
}

const formatDate = (iso) => new Date(iso).toLocaleDateString('ru-RU')

export default function Home() {
  usePageTitle()
  const featured = popular[0] ?? products[0]
  const reviews = useMemo(pickReviews, [])

  return (
    <>
      <section className="hero hero--split">
        <div className="hero__content">
          <p className="hero__eyebrow">{site.name}</p>
          <h1>Электроника и аксессуары с доставкой и гарантией</h1>
          <p className="hero__lead">
            Смартфоны, наушники, периферия, мониторы и аксессуары. Заказывайте
            онлайн или позвоните нам: {site.phone}.
          </p>
          <div className="hero__actions">
            <Link className="button button--primary" to="/catalog">
              Перейти в каталог
            </Link>
            <a className="button button--secondary" href="#popular">
              Популярные товары
            </a>
          </div>
        </div>

        <Link className="hero__product" to={`/product/${featured.id}`}>
          <ProductImage src={featured.image} alt={featured.alt} width="800" height="600" />
          <span className="hero__product-badge">Популярный товар</span>
          <span className="hero__product-info">
            <strong>{featured.name}</strong>
            <span>{formatPrice(featured.price)}</span>
          </span>
        </Link>
      </section>

      <section className="section" id="categories">
        <h2>Категории</h2>
        <ul className="category-grid">
          {categories.map((c) => {
            const count = products.filter((p) => p.category === c.id).length
            const Icon = categoryIcons[c.id]
            return (
              <li key={c.id}>
                <Link className="category-tile" to={`/catalog?category=${c.id}`}>
                  {Icon && <span className="category-tile__icon" aria-hidden="true"><Icon /></span>}
                  <span className="category-tile__name">{c.label}</span>
                  <span className="category-tile__count">
                    {count} {plural(count, ['товар', 'товара', 'товаров'])}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="section" id="popular">
        <div className="section-head">
          <h2>Популярные товары</h2>
          <Link className="section-head__link" to="/catalog">
            Весь каталог
          </Link>
        </div>
        <div className="products-grid products-slider">
          {popular.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <div className="band band--dark">
        <section className="section" id="advantages">
          <h2>Почему выбирают нас</h2>
          <ul className="features">
            {features.map((f) => (
              <li className="features__item" key={f.title}>
                <h3 className="features__title">{f.title}</h3>
                <p className="features__text">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <RecentlyViewed />

      <div className="band band--soft">
        <section className="section" id="reviews">
          <h2>Отзывы наших клиентов</h2>
          <div className="reviews-grid">
            {reviews.map((r) => (
              <ReviewCard
                key={r.id}
                author={r.author}
                rating={r.rating}
                text={r.text}
                product={`Товар: ${r.product.name}`}
                dateLabel={formatDate(r.createdAt)}
              />
            ))}
          </div>
        </section>
      </div>

      <section className="section" id="faq">
        <h2>Часто задаваемые вопросы</h2>
        <FAQ />
      </section>

      <section className="section cta" aria-labelledby="cta-title">
        <div>
          <h2 className="cta__title" id="cta-title">
            Нужна помощь с выбором?
          </h2>
          <p className="cta__text">
            Позвоните {site.phone} ({site.hoursShort}) — подскажем и поможем
            оформить заказ.
          </p>
        </div>
        <div className="cta__actions">
          <a className="button button--primary" href={site.phoneHref}>
            Позвонить
          </a>
          <Link className="button button--secondary" to="/contacts">
            Контакты
          </Link>
        </div>
      </section>
    </>
  )
}
