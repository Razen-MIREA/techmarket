import StarRating from './StarRating'

export default function ReviewCard({ author, rating = 5, text, product, dateLabel }) {
  return (
    <article className="review-card">
      <StarRating value={rating} size="medium" />
      <p className="review-card__text">{text}</p>
      {product && <p className="review-card__product">{product}</p>}
      <div className="review-card__meta">
        <p className="review-card__author">{author}</p>
        {dateLabel && <p className="review-card__date">{dateLabel}</p>}
      </div>
    </article>
  )
}
