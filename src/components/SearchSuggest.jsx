import { useId, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { categories, formatPrice, products } from '../products'

// Подсказки под полем поиска: подходящие разделы и товары.
// Клавиатура: стрелки — выбор, Enter — открыть, Esc — закрыть.
export default function SearchSuggest({ value, onChange, onPick }) {
  const navigate = useNavigate()
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const query = value.trim().toLowerCase()
  const suggestions = useMemo(() => {
    if (query.length < 2) return []
    const cats = categories
      .filter((c) => c.label.toLowerCase().includes(query))
      .map((c) => ({ kind: 'category', id: c.id, label: c.label, hint: 'Раздел' }))
    const items = products
      .filter((p) => p.name.toLowerCase().includes(query))
      .slice(0, 5)
      .map((p) => ({ kind: 'product', id: p.id, label: p.name, hint: formatPrice(p.price), image: p.image, alt: p.alt }))
    return [...cats, ...items].slice(0, 6)
  }, [query])

  const visible = open && suggestions.length > 0
  const choose = (item) => {
    setOpen(false)
    setActive(-1)
    if (item.kind === 'product') navigate(`/product/${item.id}`)
    else onPick?.(item)
  }

  const onKeyDown = (e) => {
    if (!visible) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => (i + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1))
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault()
      choose(suggestions[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
      setActive(-1)
    }
  }

  return (
    <div className="search-suggest">
      <input
        className="filters__input"
        id="catalog-search"
        type="search"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={visible}
        aria-controls={listId}
        aria-activedescendant={visible && active >= 0 ? `${listId}-${active}` : undefined}
        placeholder="Название или характеристики"
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(-1) }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {visible && (
        <ul className="search-suggest__list" role="listbox" id={listId}>
          {suggestions.map((item, i) => (
            <li
              key={`${item.kind}-${item.id}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={`search-suggest__item${i === active ? ' is-active' : ''}`}
              onMouseDown={(e) => { e.preventDefault(); choose(item) }}
              onMouseEnter={() => setActive(i)}
            >
              {item.kind === 'product' ? (
                <img src={item.image} alt="" width="48" height="36" loading="lazy" onError={(e) => { e.currentTarget.src = `${import.meta.env.BASE_URL}images/placeholder.svg` }} />
              ) : (
                <span className="search-suggest__icon" aria-hidden="true">⌕</span>
              )}
              <span className="search-suggest__text">{item.label}</span>
              <span className="search-suggest__hint">{item.hint}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
