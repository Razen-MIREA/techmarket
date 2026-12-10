// Просмотр фото во весь экран с увеличением. Подключается одной строкой
// в Product.jsx; чтобы убрать функцию — удалите этот файл и её упоминания.
import { useEffect, useState } from 'react'

const LEVELS = [1, 1.5, 2, 3]

export default function ImageViewer({ src, alt, onClose }) {
  const [level, setLevel] = useState(0)
  const zoom = LEVELS[level]

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === '+' || e.key === '=') setLevel((l) => Math.min(l + 1, LEVELS.length - 1))
      if (e.key === '-') setLevel((l) => Math.max(l - 1, 0))
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  const onWheel = (e) => {
    setLevel((l) => (e.deltaY < 0 ? Math.min(l + 1, LEVELS.length - 1) : Math.max(l - 1, 0)))
  }

  return (
    <div className="image-viewer" role="dialog" aria-modal="true" aria-label={alt} onClick={onClose}>
      <div className="image-viewer__toolbar" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="image-viewer__btn" onClick={() => setLevel((l) => Math.max(l - 1, 0))} disabled={level === 0} aria-label="Уменьшить">−</button>
        <span className="image-viewer__level" aria-live="polite">{Math.round(zoom * 100)}%</span>
        <button type="button" className="image-viewer__btn" onClick={() => setLevel((l) => Math.min(l + 1, LEVELS.length - 1))} disabled={level === LEVELS.length - 1} aria-label="Увеличить">+</button>
        <button type="button" className="image-viewer__btn" onClick={onClose} aria-label="Закрыть">×</button>
      </div>
      <div className="image-viewer__stage" onWheel={onWheel} onClick={(e) => e.stopPropagation()}>
        <img
          className="image-viewer__img"
          src={src}
          alt={alt}
          style={{ width: `${zoom * 100}%` }}
          onClick={() => setLevel((l) => (l + 1) % LEVELS.length)}
        />
      </div>
    </div>
  )
}
