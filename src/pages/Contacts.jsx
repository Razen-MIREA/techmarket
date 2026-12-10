import { useState } from 'react'
import { Link } from 'react-router-dom'
import OrderDialog from '../components/OrderDialog'
import { usePageTitle } from '../hooks/usePageTitle'
import { site, formatRub } from '../siteConfig'
import { ClockIcon, MailIcon, PhoneIcon, PinIcon } from '../components/Icons'

const [weekdays, weekend] = site.hours

const contacts = [
  {
    title: 'Телефон',
    icon: <PhoneIcon />,
    value: <a href={site.phoneHref}>{site.phone}</a>,
    note: site.hoursShort,
  },
  {
    title: 'E-mail',
    icon: <MailIcon />,
    value: <a href={`mailto:${site.email}`}>{site.email}</a>,
    note: 'Отвечаем в течение рабочего дня',
  },
  {
    title: 'Адрес',
    icon: <PinIcon />,
    value: site.address,
    note: 'Самовывоз по договорённости',
  },
  {
    title: 'Режим работы',
    icon: <ClockIcon />,
    value: `${weekdays.days}: ${weekdays.time}`,
    note: `${weekend.days}: ${weekend.time}`,
  },
]

export default function Contacts() {
  usePageTitle('Контакты', {
    description: `Контакты ${site.name}: телефон ${site.phone}, адрес, режим работы, доставка и оплата, реквизиты.`,
  })

  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [sent, setSent] = useState(false)

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">
          Главная
        </Link>
        <span className="breadcrumbs__current" aria-current="page">
          Контакты
        </span>
      </nav>

      <section className="section">
        <h1>Контакты</h1>
        <p>Свяжитесь с нами удобным способом — ответим в рабочее время.</p>

        <div className="contact-cards">
          {contacts.map((c) => (
            <article className="contact-card" key={c.title}>
              <span className="contact-card__icon">{c.icon}</span>
              <h2 className="contact-card__title">{c.title}</h2>
              <p className="contact-card__value">{c.value}</p>
              <p className="contact-card__note">{c.note}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="delivery">
        <h2>Доставка и оплата</h2>
        <dl className="contacts-requisites">
          <dt>Доставка по городу</dt>
          <dd>{formatRub(site.delivery.price)}</dd>
          <dt>Бесплатная доставка</dt>
          <dd>при заказе от {formatRub(site.delivery.freeFrom)}</dd>
          <dt>Срок доставки</dt>
          <dd>{site.delivery.term}</dd>
          <dt>Способы оплаты</dt>
          <dd>{site.payments}</dd>
          <dt>Возврат</dt>
          <dd>в течение {site.returnDays} дней</dd>
          <dt>Гарантия</dt>
          <dd>{site.warranty}</dd>
        </dl>
      </section>

      <section className="section" id="feedback">
        <h2>Обратная связь</h2>
        <p>
          Оставьте заявку — мы свяжемся с вами и ответим на вопросы о товарах,
          доставке и оплате.
        </p>

        <div className="feedback-actions">
          <button
            className="button button--primary"
            type="button"
            onClick={() => {
              setSent(false)
              setFeedbackOpen(true)
            }}
          >
            Оставить заявку
          </button>
          <Link className="button button--secondary" to="/catalog">
            Перейти в каталог
          </Link>
        </div>

        {sent && (
          <p className="success-message" role="status">
            Спасибо! Мы получили обращение и свяжемся с вами в рабочее время.
          </p>
        )}
      </section>

      <OrderDialog
        isOpen={feedbackOpen}
        productName="Обратная связь"
        onClose={() => setFeedbackOpen(false)}
        onSuccess={() => setSent(true)}
      />
    </>
  )
}
