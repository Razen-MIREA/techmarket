import { useEffect, useState } from 'react'

export const PLACEHOLDER = `${import.meta.env.BASE_URL}images/placeholder.svg`

// Фото товара целиком (object-fit: contain), а свободное место по краям
// заполняет размытая копия этого же фото. Если файла нет — заглушка.
export default function ProductImage({ src, alt, width, height, loading, className = '' }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])
  const url = failed ? PLACEHOLDER : src

  return (
    <span className={`pimg ${className}`.trim()}>
      <img className="pimg__bg" src={url} alt="" aria-hidden="true" loading={loading} />
      <img
        className="pimg__img"
        src={url}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        onError={() => setFailed(true)}
      />
    </span>
  )
}

// Для маленьких миниатюр: просто подставляем заглушку при ошибке
export const onImageError = (event) => {
  const img = event.currentTarget
  if (!img.src.endsWith(PLACEHOLDER)) img.src = PLACEHOLDER
}
