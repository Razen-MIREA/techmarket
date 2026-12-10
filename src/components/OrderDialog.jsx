import { useEffect, useRef, useState } from 'react'
import { useStoredState } from '../hooks/useStoredState'

export default function OrderDialog({ isOpen, productName, onClose, onSuccess }) {
  const dialogRef = useRef(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [comment, setComment] = useState('')

  // Автозаполнение из личного кабинета: пустые поля берём из профиля при открытии окна
  const [profile] = useStoredState('shop:profile', { name: '', phone: '', email: '' })

  useEffect(() => {
    if (!isOpen) return
    setName((v) => v || profile.name || '')
    setPhone((v) => v || profile.phone || '')
    setEmail((v) => v || profile.email || '')
  }, [isOpen, profile.name, profile.phone, profile.email])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  const submit = (event) => {
    event.preventDefault()
    onSuccess?.({ name: name.trim(), phone: phone.trim(), email: email.trim(), comment: comment.trim() })
    setName('')
    setPhone('')
    setEmail('')
    setComment('')
    onClose?.()
  }

  return (
    <dialog
      className="order-dialog"
      aria-labelledby="order-dialog-title"
      ref={dialogRef}
      onCancel={(event) => { event.preventDefault(); onClose?.() }}
      onClick={(event) => { if (event.target === dialogRef.current) onClose?.() }}
    >
      <button className="order-dialog__close" type="button" onClick={onClose} aria-label="Закрыть окно">×</button>
      <h2 className="order-dialog__title" id="order-dialog-title">{productName === 'Обратная связь' ? 'Связаться с нами' : 'Оформление заказа'}</h2>
      <p className="order-dialog__description">{productName === 'Обратная связь' ? 'Оставьте контакты и вопрос — мы свяжемся с вами в рабочее время.' : 'Проверьте заявку и оставьте контакты для подтверждения заказа.'}</p>
      <form className="order-form" onSubmit={submit}>
        {productName !== 'Обратная связь' && <div className="order-form__summary">{productName}</div>}
        <div className="order-form__field">
          <label className="order-form__label" htmlFor="order-name">Имя</label>
          <input className="order-form__input" id="order-name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={80} />
        </div>
        <div className="order-form__field">
          <label className="order-form__label" htmlFor="order-phone">Телефон</label>
          <input className="order-form__input" id="order-phone" name="phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required minLength={6} maxLength={30} placeholder="+7…" />
        </div>
        <div className="order-form__field">
          <label className="order-form__label" htmlFor="order-email">E-mail <span>(необязательно)</span></label>
          <input className="order-form__input" id="order-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div className="order-form__field">
          <label className="order-form__label" htmlFor="order-comment">Комментарий <span>(необязательно)</span></label>
          <textarea className="order-form__textarea" id="order-comment" name="comment" rows="3" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Удобное время для звонка, вопросы…" />
        </div>
        <div className="order-form__actions">
          <button className="button button--ghost" type="button" onClick={onClose}>Отмена</button>
          <button className="button button--primary" type="submit">Подтвердить заявку</button>
        </div>
      </form>
    </dialog>
  )
}
