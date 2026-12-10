import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import SearchSuggest from '../components/SearchSuggest'
import { categories, products } from '../products'
import { useShop } from '../context/ShopContext'
import { usePageTitle } from '../hooks/usePageTitle'

const emptyFilters = {
  search: '',
  categories: [],
  tags: [],
  priceFrom: '',
  priceTo: '',
  onlyFavorites: false,
  sort: 'default',
}

const tagOptions = [
  { id: 'popular', label: 'Популярные' },
  { id: 'new', label: 'Новинки' },
]

const sorters = {
  default: null,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name, 'ru'),
}

const toggleIn = (list, value) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

const plural = (n, [one, few, many]) => {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}

export default function Catalog() {
  usePageTitle('Каталог', {
    description:
      'Каталог TechMarket: смартфоны, наушники, периферия, мониторы и аксессуары. Поиск, фильтры по разделу и цене, доставка и гарантия.',
  })
  const { isFavorite } = useShop()
  const [params] = useSearchParams()

  // Ссылка «Избранное» в шапке ведёт на /catalog?favorites=1
  const favoritesFromUrl = params.get('favorites') === '1'
  // Плитки категорий на главной ведут на /catalog?category=phones
  const categoryParam = params.get('category')
  const categoryFromUrl = categories.some((c) => c.id === categoryParam) ? categoryParam : null
  const [filters, setFilters] = useState({
    ...emptyFilters,
    onlyFavorites: favoritesFromUrl,
    categories: categoryFromUrl ? [categoryFromUrl] : [],
  })

  useEffect(() => {
    if (categoryFromUrl) setFilters((f) => ({ ...f, categories: [categoryFromUrl] }))
  }, [categoryFromUrl])

  useEffect(() => {
    setFilters((f) => ({ ...f, onlyFavorites: favoritesFromUrl }))
  }, [favoritesFromUrl])

  // Показываем по 12 товаров; «Показать ещё» добавляет следующие 12.
  // При смене фильтров счётчик возвращается к первой порции.
  const PAGE_SIZE = 12
  const [shown, setShown] = useState(PAGE_SIZE)
  useEffect(() => setShown(PAGE_SIZE), [filters])

  // На телефоне фильтры скрыты за кнопкой, чтобы товары были видны сразу
  const [filtersOpen, setFiltersOpen] = useState(false)

  const update = (patch) => setFilters((f) => ({ ...f, ...patch }))
  // Границы ползунка цены — по самому дорогому и самому дешёвому товару, округлённо до тысяч
  const priceBounds = useMemo(() => {
    const prices = products.map((p) => p.price)
    return {
      min: Math.floor(Math.min(...prices) / 1000) * 1000,
      max: Math.ceil(Math.max(...prices) / 1000) * 1000,
    }
  }, [])
  const sliderFrom = filters.priceFrom === '' ? priceBounds.min : Number(filters.priceFrom)
  const sliderTo = filters.priceTo === '' ? priceBounds.max : Number(filters.priceTo)
  const reset = () => setFilters(emptyFilters)
  const hasFilters = JSON.stringify(filters) !== JSON.stringify(emptyFilters)

  const list = useMemo(() => {
    const query = filters.search.trim().toLowerCase()
    const from = filters.priceFrom === '' ? 0 : Number(filters.priceFrom)
    const to = filters.priceTo === '' ? Infinity : Number(filters.priceTo)

    const result = products.filter((p) => {
      if (query) {
        const haystack = `${p.name} ${p.specs} ${p.description}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      if (filters.categories.length && !filters.categories.includes(p.category)) {
        return false
      }
      if (
        filters.tags.length &&
        !filters.tags.some((t) => (t === 'popular' ? p.popular : p.isNew))
      ) {
        return false
      }
      if (p.price < from || p.price > to) return false
      if (filters.onlyFavorites && !isFavorite(p.id)) return false
      return true
    })

    const sorter = sorters[filters.sort]
    return sorter ? [...result].sort(sorter) : result
  }, [filters, isFavorite])

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">
          Главная
        </Link>
        <span className="breadcrumbs__current" aria-current="page">
          Каталог
        </span>
      </nav>

      <section className="section">
        <h1>Каталог товаров</h1>
        <p>Ищите по названию, фильтруйте по разделу и цене, сортируйте как удобно.</p>
      </section>

      <div className="catalog-layout">
        <button
          className="filters-toggle"
          type="button"
          aria-expanded={filtersOpen}
          aria-controls="catalog-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <span>{filtersOpen ? 'Скрыть фильтры' : 'Фильтры'}</span>
          <span aria-hidden="true">{filtersOpen ? '−' : '+'}</span>
        </button>
        <aside
          id="catalog-filters"
          className={`catalog__filters filters filters_sticky${filtersOpen ? ' is-open' : ''}`}
          aria-label="Фильтры каталога"
        >
          <h2 className="filters__title">Фильтры</h2>

          <form className="filters__form" onSubmit={(e) => e.preventDefault()}>
            <fieldset className="filters__group">
              <legend className="filters__legend">Раздел</legend>
              {categories.map((c) => (
                <label className="filters__option" key={c.id}>
                  <input
                    className="filters__checkbox"
                    type="checkbox"
                    checked={filters.categories.includes(c.id)}
                    onChange={() =>
                      update({ categories: toggleIn(filters.categories, c.id) })
                    }
                  />
                  <span className="filters__label-text">{c.label}</span>
                </label>
              ))}
            </fieldset>

            <fieldset className="filters__group">
              <legend className="filters__legend">Подборка</legend>
              {tagOptions.map((t) => (
                <label className="filters__option" key={t.id}>
                  <input
                    className="filters__checkbox"
                    type="checkbox"
                    checked={filters.tags.includes(t.id)}
                    onChange={() => update({ tags: toggleIn(filters.tags, t.id) })}
                  />
                  <span className="filters__label-text">{t.label}</span>
                </label>
              ))}
              <label className="filters__option">
                <input
                  className="filters__checkbox"
                  type="checkbox"
                  checked={filters.onlyFavorites}
                  onChange={(e) => update({ onlyFavorites: e.target.checked })}
                />
                <span className="filters__label-text">Только избранное</span>
              </label>
            </fieldset>

            <fieldset className="filters__group">
              <legend className="filters__legend">Цена, руб.</legend>
              <div className="price-slider">
                <div className="price-slider__track" aria-hidden="true">
                  <span
                    className="price-slider__fill"
                    style={{
                      left: `${((sliderFrom - priceBounds.min) / (priceBounds.max - priceBounds.min)) * 100}%`,
                      right: `${100 - ((sliderTo - priceBounds.min) / (priceBounds.max - priceBounds.min)) * 100}%`,
                    }}
                  />
                </div>
                <input
                  className="price-slider__input"
                  type="range"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  step={500}
                  value={sliderFrom}
                  aria-label="Цена от"
                  onChange={(e) => {
                    const v = Math.min(Number(e.target.value), sliderTo)
                    update({ priceFrom: v <= priceBounds.min ? '' : String(v) })
                  }}
                />
                <input
                  className="price-slider__input"
                  type="range"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  step={500}
                  value={sliderTo}
                  aria-label="Цена до"
                  onChange={(e) => {
                    const v = Math.max(Number(e.target.value), sliderFrom)
                    update({ priceTo: v >= priceBounds.max ? '' : String(v) })
                  }}
                />
              </div>
              <p className="price-slider__value" aria-live="polite">
                {sliderFrom.toLocaleString('ru-RU')} – {sliderTo.toLocaleString('ru-RU')}{sliderTo >= priceBounds.max ? '+' : ''} руб.
              </p>
              <div className="filters__range">
                <label className="filters__field" htmlFor="price-from">
                  <span className="filters__label-text">От</span>
                  <input
                    className="filters__input"
                    id="price-from"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    placeholder="0"
                    value={filters.priceFrom}
                    onChange={(e) => update({ priceFrom: e.target.value })}
                  />
                </label>
                <label className="filters__field" htmlFor="price-to">
                  <span className="filters__label-text">До</span>
                  <input
                    className="filters__input"
                    id="price-to"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    placeholder="100000"
                    value={filters.priceTo}
                    onChange={(e) => update({ priceTo: e.target.value })}
                  />
                </label>
              </div>
            </fieldset>

            <button
              className="button button--ghost filters__reset"
              type="button"
              onClick={reset}
              disabled={!hasFilters}
            >
              Сбросить фильтры
            </button>
          </form>
        </aside>

        <section
          className="catalog__products"
          id="catalog"
          aria-labelledby="catalog-products-title"
        >
          <h2 id="catalog-products-title">Список товаров</h2>

          <div className="catalog-toolbar">
            <div className="catalog-toolbar__search">
              <label htmlFor="catalog-search">Поиск</label>
              <SearchSuggest
                value={filters.search}
                onChange={(search) => update({ search })}
                onPick={(item) => update({ search: '', categories: [item.id] })}
              />
            </div>
            <div className="catalog-toolbar__sort">
              <label htmlFor="catalog-sort">Сортировка</label>
              <select
                className="filters__input"
                id="catalog-sort"
                value={filters.sort}
                onChange={(e) => update({ sort: e.target.value })}
              >
                <option value="default">По умолчанию</option>
                <option value="price-asc">Сначала дешевле</option>
                <option value="price-desc">Сначала дороже</option>
                <option value="name">По названию</option>
              </select>
            </div>
          </div>

          <p className="catalog-toolbar__count" role="status">
            Найдено: {list.length} {plural(list.length, ['товар', 'товара', 'товаров'])}
          </p>

          {list.length > 0 ? (
            <>
              <div className="products-grid">
                {list.slice(0, shown).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {shown < list.length && (
                <div className="catalog-more">
                  <p className="catalog-more__info">Показано {shown} из {list.length}</p>
                  <button
                    className="button button--secondary"
                    type="button"
                    onClick={() => setShown((n) => n + PAGE_SIZE)}
                  >
                    Показать ещё {Math.min(PAGE_SIZE, list.length - shown)}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <h3>Ничего не найдено</h3>
              <p>Попробуйте изменить запрос или сбросить фильтры.</p>
              <button className="button button--primary" type="button" onClick={reset}>
                Сбросить фильтры
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
