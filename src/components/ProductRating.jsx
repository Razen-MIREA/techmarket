import StarRating from './StarRating'
import { formatRating, useProductReviews } from '../hooks/useProductReviews'

// Компактная оценка: звёзды, среднее и число отзывов.
// Звёзды скрыты от скринридера, смысл передаёт скрытый текст.
export default function ProductRating({ productId, size = 'small' }) {
  const { average, count } = useProductReviews(productId)

  return (
    <div className="product-rating">
      <span aria-hidden="true">
        <StarRating value={average} size={size} />
      </span>
      {count > 0 ? (
        <span className="product-rating__text">
          <span className="visually-hidden">Оценка </span>
          {formatRating(average)} ({count})
        </span>
      ) : (
        <span className="product-rating__text product-rating__text--empty">Нет оценок</span>
      )}
    </div>
  )
}
