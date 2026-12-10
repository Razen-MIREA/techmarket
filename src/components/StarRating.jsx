import { useRef, useState } from 'react'

function StarShape() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <polygon points="12 2 14.9 8.6 22 9.3 16.6 14 18.2 21 12 17.3 5.8 21 7.4 14 2 9.3 9.1 8.6" />
    </svg>
  )
}

// Одна звезда: серая основа и поверх неё закрашенная часть нужной ширины
function Star({ fill }) {
  return (
    <span className="star-rating__glyph" aria-hidden="true">
      <StarShape />
      <span className="star-rating__fill" style={{ width: `${fill}%` }}>
        <StarShape />
      </span>
    </span>
  )
}

const starsWord = (n) => (n === 1 ? 'звезда' : n < 5 ? 'звезды' : 'звёзд')

// Без onChange — просто показывает оценку (в том числе дробную).
// С onChange — группа переключателей: работает мышью, Tab и стрелками.
export default function StarRating({ value = 0, onChange, size = 'medium', label = 'Оценка' }) {
  const rating = Math.max(0, Math.min(5, Number(value) || 0))
  const interactive = typeof onChange === 'function'
  const [hover, setHover] = useState(0)
  const buttons = useRef([])

  const shown = interactive && hover ? hover : rating
  const fillOf = (star) => Math.round(Math.max(0, Math.min(1, shown - (star - 1))) * 100)
  const className = `star-rating star-rating--${size}${interactive ? ' star-rating--interactive' : ''}`

  if (!interactive) {
    return (
      <div
        className={className}
        role="img"
        aria-label={`${rating.toLocaleString('ru-RU', { maximumFractionDigits: 1 })} из 5 звёзд`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <span className="star-rating__star" key={star}>
            <Star fill={fillOf(star)} />
          </span>
        ))}
      </div>
    )
  }

  const move = (event, star) => {
    let next = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = Math.min(star + 1, 5)
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = Math.max(star - 1, 1)
    if (next === null) return
    event.preventDefault()
    onChange(next)
    buttons.current[next - 1]?.focus()
  }

  return (
    <div className={className} role="radiogroup" aria-label={label} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          className="star-rating__star"
          key={star}
          ref={(node) => { buttons.current[star - 1] = node }}
          type="button"
          role="radio"
          aria-checked={Math.round(rating) === star}
          aria-label={`${star} ${starsWord(star)}`}
          tabIndex={Math.round(rating) === star || (!rating && star === 1) ? 0 : -1}
          onClick={() => onChange(star)}
          onKeyDown={(event) => move(event, star)}
          onMouseEnter={() => setHover(star)}
        >
          <Star fill={fillOf(star)} />
        </button>
      ))}
    </div>
  )
}
