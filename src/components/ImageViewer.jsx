import { useEffect, useRef, useState } from 'react'

// Просмотр фото на весь экран. Один уровень увеличения (150%).
// Увеличить: клик по фото, кнопка «+» или колёсико вверх. Уменьшить: повторно то же самое.
// При увеличении мышью можно тянуть фото. На телефоне — двумя пальцами.
// Закрывается крестиком, клавишей Esc или нажатием на фон.
const ZOOM = 1.5

export default function ImageViewer({ src, alt, onClose }) {
  const [zoomed, setZoomed] = useState(false)
  const [nat, setNat] = useState(null) // натуральный размер фото
  const [box, setBox] = useState({ w: 0, h: 0 }) // доступная область под фото
  const stageRef = useRef(null)
  const closeRef = useRef(null)
  const drag = useRef(null)
  const moved = useRef(false)

  const toggle = () => setZoomed((z) => !z)

  // Размер области под фото: считаем заново при изменении окна
  useEffect(() => {
    const measure = () => {
      const s = stageRef.current
      if (!s) return
      const cs = getComputedStyle(s)
      const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)
      const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
      setBox({ w: s.clientWidth - padX, h: s.clientHeight - padY })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        // Закрываем только просмотр, а не окно быстрого просмотра под ним
        e.preventDefault()
        e.stopPropagation()
        onClose()
      } else if (e.key === '+' || e.key === '=') setZoomed(true)
      else if (e.key === '-') setZoomed(false)
    }
    document.addEventListener('keydown', onKey, true)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = prev
    }
  }, [onClose])

  // Фото вписано в экран целиком; при увеличении — в ZOOM раз больше того же вписанного размера
  const fit = nat && box.w && box.h ? Math.min(box.w / nat.w, box.h / nat.h) : 0
  const scale = zoomed ? fit * ZOOM : fit
  const imgStyle = nat && fit
    ? { width: `${nat.w * scale}px`, height: `${nat.h * scale}px` }
    : { visibility: 'hidden' }

  return (
    <div className="image-viewer" role="dialog" aria-modal="true" aria-label={`Фото: ${alt}`} onClick={onClose}>
      <div className="image-viewer__toolbar" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="image-viewer__btn"
          onClick={toggle}
          aria-label={zoomed ? 'Уменьшить' : 'Увеличить'}
          aria-pressed={zoomed}
        >
          {zoomed ? '−' : '+'}
        </button>
        <button ref={closeRef} type="button" className="image-viewer__btn" onClick={onClose} aria-label="Закрыть">×</button>
      </div>
      <div
        ref={stageRef}
        className="image-viewer__stage"
        onClick={(e) => {
          // Нажатие на пустую область вокруг фото закрывает просмотр; после перетаскивания — нет
          if (moved.current) { moved.current = false; return }
          if (e.target === e.currentTarget) onClose()
        }}
        onWheel={(e) => (e.deltaY < 0 ? setZoomed(true) : setZoomed(false))}
        onPointerDown={(e) => {
          const stage = stageRef.current
          if (e.pointerType !== 'mouse' || !zoomed || !stage) return
          drag.current = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop }
          moved.current = false
        }}
        onPointerMove={(e) => {
          const stage = stageRef.current
          if (!drag.current || !stage) return
          const dx = e.clientX - drag.current.x
          const dy = e.clientY - drag.current.y
          if (Math.abs(dx) + Math.abs(dy) > 4) moved.current = true
          stage.scrollLeft = drag.current.left - dx
          stage.scrollTop = drag.current.top - dy
        }}
        onPointerUp={() => { drag.current = null }}
        onPointerCancel={() => { drag.current = null }}
        onPointerLeave={() => { drag.current = null }}
      >
        <img
          className={`image-viewer__img${zoomed ? ' image-viewer__img--zoomed' : ''}`}
          src={src}
          alt={alt}
          draggable={false}
          style={imgStyle}
          onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          onClick={(e) => {
            e.stopPropagation()
            // Если только что тянули фото мышью, это не клик
            if (moved.current) { moved.current = false; return }
            toggle()
          }}
        />
      </div>
    </div>
  )
}
