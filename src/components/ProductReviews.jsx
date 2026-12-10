import { useMemo, useState } from 'react'
import { useProductReviews } from '../hooks/useProductReviews'
import StarRating from './StarRating'

const plural = (n, [one, few, many]) => {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}

const formatDate = (iso) => new Date(iso).toLocaleDateString('ru-RU', {
  day: '2-digit', month: 'long', year: 'numeric',
})

export default function ProductReviews({ product }) {
  const { reviews, setReviews, average } = useProductReviews(product.id)
  const [name, setName] = useState('')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [feedback, setFeedback] = useState('')

  const orderedReviews = useMemo(() => [...reviews].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  ), [reviews])

  const submitReview = (event) => {
    event.preventDefault()
    const author = name.trim()
    const body = text.trim()
    if (!author || !body) {
      setFeedback('Заполните имя и текст отзыва.')
      return
    }
    const review = {
      id: `review-${Date.now()}`,
      author,
      rating,
      text: body,
      createdAt: new Date().toISOString(),
    }
    setReviews((items) => [review, ...items])
    setName('')
    setText('')
    setRating(5)
    setFeedback('Спасибо! Ваш отзыв добавлен.')
  }

  return (
    <section className="section product-reviews" id="reviews" aria-labelledby="product-reviews-title">
      <div className="product-reviews__heading">
        <div>
          <h2 id="product-reviews-title">Отзывы и оценки</h2>
          <p className="product-reviews__subtitle">Поделитесь впечатлениями о товаре «{product.name}».</p>
        </div>
        <div className="product-reviews__summary" aria-live="polite">
          <strong>{reviews.length ? average.toFixed(1).replace('.', ',') : '—'}</strong>
          <StarRating value={average} size="large" />
          <span>{reviews.length ? `${reviews.length} ${plural(reviews.length, ['отзыв', 'отзыва', 'отзывов'])}` : 'Пока нет оценок'}</span>
        </div>
      </div>

      <form className="review-form" onSubmit={submitReview}>
        <div className="review-form__head">
          <h3>Оставить отзыв</h3>
          <p className="review-form__hint">Ваш отзыв увидят другие покупатели</p>
        </div>
        <div className="review-form__rating">
          <span className="form-label">Ваша оценка</span>
          <div className="review-form__stars">
            <StarRating value={rating} onChange={setRating} size="large" label="Выберите оценку от 1 до 5 звёзд" />
            <span className="review-form__score" aria-hidden="true">{rating} из 5</span>
          </div>
        </div>
        <div className="review-form__fields">
          <label className="form-field">
            <span>Ваше имя</span>
            <input value={name} onChange={(event) => setName(event.target.value)} maxLength={50} required placeholder="Например, Алексей" />
          </label>
          <label className="form-field">
            <span className="review-form__label-row">
              Отзыв
              <small className="review-form__count">{text.length} / 1200</small>
            </span>
            <textarea value={text} onChange={(event) => setText(event.target.value)} maxLength={1200} minLength={5} rows={4} required placeholder="Расскажите о качестве, удобстве и впечатлениях…" />
          </label>
        </div>
        <div className="review-form__actions">
          <button className="button button--primary review-form__submit" type="submit">Опубликовать отзыв</button>
          {feedback && <span className="review-form__feedback" role="status">{feedback}</span>}
        </div>
      </form>

      <div className="product-reviews__list">
        {orderedReviews.length ? orderedReviews.map((review) => (
          <article className="product-review" key={review.id}>
            <div className="product-review__top">
              <div>
                <h3>{review.author}</h3>
                <time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time>
              </div>
              <StarRating value={review.rating} size="medium" />
            </div>
            <p>{review.text}</p>
          </article>
        )) : (
          <div className="empty-state product-reviews__empty">
            <h3>Пока нет отзывов</h3>
            <p>Будьте первым, кто оценит этот товар.</p>
          </div>
        )}
      </div>
    </section>
  )
}
