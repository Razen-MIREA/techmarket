import { site, formatRub } from '../siteConfig'

const questions = [
  {
    question: 'Сколько занимает доставка?',
    answer: `Обычно доставка занимает ${site.delivery.term}. После оформления заявки менеджер уточнит детали и согласует удобное время.`,
  },
  {
    question: 'Когда доставка бесплатная?',
    answer: `Доставка бесплатная при сумме заказа от ${formatRub(site.delivery.freeFrom)}. Для меньшей суммы действует стандартная стоимость ${formatRub(site.delivery.price)}.`,
  },
  {
    question: 'Какие способы оплаты доступны?',
    answer: `Сейчас указаны следующие способы оплаты: ${site.payments}. Доступность конкретного способа подтвердит менеджер при оформлении.`,
  },
  {
    question: 'Можно ли вернуть товар?',
    answer: `Условия возврата — в течение ${site.returnDays} дней. Сохраните комплектность и документы о покупке; подробности уточните у менеджера до отправки товара.`,
  },
  {
    question: 'Какая гарантия на технику?',
    answer: `Гарантия на товары: ${site.warranty}. Точные условия зависят от категории и производителя.`,
  },
]

export default function FAQ() {
  return (
    <div className="faq">
      {questions.map((item) => (
        <details className="faq__item" key={item.question}>
          <summary className="faq__question">{item.question}</summary>
          <p className="faq__answer">{item.answer}</p>
        </details>
      ))}
    </div>
  )
}
