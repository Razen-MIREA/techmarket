import { useEffect, useMemo, useRef, useState } from 'react'
import { ChatIcon } from './Icons'
import { products, formatPrice } from '../products'
import { site, formatRub } from '../siteConfig'

const endpoint = import.meta.env.VITE_ASSISTANT_ENDPOINT || ''

function localAnswer(rawMessage) {
  const message = rawMessage.toLocaleLowerCase('ru-RU')
  const matched = products.filter((product) => {
    const haystack = `${product.name} ${product.specs} ${product.description}`.toLocaleLowerCase('ru-RU')
    return message.split(/\s+/).filter((word) => word.length > 3).some((word) => haystack.includes(word))
  })

  if (/достав|курьер|самовывоз/.test(message)) {
    return `Доставка: ${site.delivery.term}. Стоимость — ${formatRub(site.delivery.price)}, бесплатно при заказе от ${formatRub(site.delivery.freeFrom)}. Самовывоз возможен по договорённости. Подробности можно уточнить по телефону ${site.phone}.`
  }
  if (/оплат|карта|налич/.test(message)) {
    return `Доступные способы оплаты: ${site.payments}. По вопросам оплаты свяжитесь с нами: ${site.phone}.`
  }
  if (/возврат|гарант/.test(message)) {
    return `На товары действует гарантия ${site.warranty}. Условия возврата: ${site.returnDays} дней. Для оформления обращения свяжитесь с менеджером: ${site.phone}.`
  }
  if (/промокод|скидк/.test(message)) {
    return 'В корзине можно проверить промокоды WELCOME10 (10% при сумме от 1 000 руб.), TECH5 (5% на товары) и FREESHIP (бесплатная доставка). Эти коды демонстрационные.'
  }
  if (/контакт|телефон|адрес|почт|где вы/.test(message)) {
    return `Мы находимся по адресу: ${site.address}. Телефон: ${site.phone}, почта: ${site.email}. График работы: ${site.hoursShort}.`
  }
  if (/корзин|заказ|оформ/.test(message)) {
    return 'Добавьте нужные товары в корзину, проверьте количество и стоимость, затем нажмите «Оформить заказ». После отправки заявки заказ сохранится в разделе «Мои заказы» этого браузера.'
  }
  if (matched.length) {
    return `Нашёл в каталоге:\n${matched.slice(0, 3).map((product) => `• ${product.name} — ${formatPrice(product.price)}\n  ${product.specs}`).join('\n')}\n\nОткройте каталог, чтобы посмотреть подробности и добавить товар в корзину.`
  }
  if (/привет|здравств|добрый/.test(message)) {
    return `Здравствуйте! Я консультант ${site.name}. Подскажу по товарам, доставке, оплате и заказу. Что вас интересует?`
  }
  return `Я могу помочь найти товар по названию или характеристикам, рассказать о доставке (${site.delivery.term}), оплате, гарантии и промокодах. Напишите, что именно ищете, или позвоните ${site.phone}.`
}

const initialMessage = {
  id: 'welcome',
  role: 'assistant',
  text: `Здравствуйте! Я консультант ${site.name}. Помогу с выбором товара и отвечу на вопросы о доставке и заказе.`,
}

export default function AssistantWidget() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [messages, setMessages] = useState([initialMessage])
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const launcherRef = useRef(null)

  // Открыли чат — курсор в поле; Escape закрывает и возвращает фокус на кнопку
  useEffect(() => {
    if (!open) return undefined
    inputRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        launcherRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const suggestions = useMemo(() => ['Помогите выбрать наушники', 'Сколько стоит доставка?', 'Какие есть промокоды?'], [])

  const send = async (value = input) => {
    const message = String(value).trim()
    if (!message || sending) return

    const userMessage = { id: `u-${Date.now()}`, role: 'user', text: message }
    const history = [...messages, userMessage]
    setMessages(history)
    setInput('')
    setSending(true)

    try {
      let reply
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message, history: history.map(({ role, text }) => ({ role, content: text })) }),
        })
        if (!response.ok) throw new Error('Сервис консультанта временно недоступен.')
        const data = await response.json()
        reply = data.reply || data.answer || data.message
        if (!reply) throw new Error('Сервис вернул пустой ответ.')
      } else {
        reply = localAnswer(message)
      }
      setMessages((items) => [...items, { id: `a-${Date.now()}`, role: 'assistant', text: String(reply) }])
    } catch (error) {
      setMessages((items) => [...items, {
        id: `e-${Date.now()}`,
        role: 'assistant',
        text: `${error.message || 'Не удалось получить ответ.'} Попробуйте позже или позвоните ${site.phone}.`,
      }])
    } finally {
      setSending(false)
      requestAnimationFrame(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }))
    }
  }

  return (
    <div className="assistant-widget">
      {open && (
        <section className="assistant-panel" aria-label="Чат с консультантом">
          <header className="assistant-panel__header">
            <div>
              <strong>Консультант {site.name}</strong>
              <span>Товары, доставка, оплата, заказ</span>
            </div>
            <button type="button" className="assistant-panel__close" onClick={() => setOpen(false)} aria-label="Закрыть чат">×</button>
          </header>
          <div className="assistant-panel__messages" ref={listRef} aria-live="polite">
            {messages.map((item) => (
              <div className={`assistant-message assistant-message--${item.role}`} key={item.id}>
                {item.text.split('\n').map((line, index) => <span key={`${item.id}-${index}`}>{line || ' '}</span>)}
              </div>
            ))}
            {sending && <div className="assistant-message assistant-message--assistant">Печатает…</div>}
          </div>
          {messages.length === 1 && (
            <div className="assistant-panel__suggestions">
              {suggestions.map((suggestion) => (
                <button type="button" key={suggestion} onClick={() => send(suggestion)}>{suggestion}</button>
              ))}
            </div>
          )}
          <form className="assistant-panel__form" onSubmit={(event) => { event.preventDefault(); send() }}>
            <input ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} placeholder="Напишите сообщение…" aria-label="Сообщение консультанту" />
            <button className="button button--primary" type="submit" disabled={!input.trim() || sending}>Отправить</button>
          </form>
        </section>
      )}
      <button ref={launcherRef} className="assistant-launcher" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Закрыть консультанта' : 'Открыть консультанта'}>
        <ChatIcon />
        <span>{open ? 'Закрыть' : 'Консультант'}</span>
      </button>
    </div>
  )
}
