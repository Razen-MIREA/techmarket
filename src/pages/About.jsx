import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import { site } from '../siteConfig'
import YandexMap from '../components/YandexMap'

const steps = [
  { title: 'Выберите товар', text: 'В каталоге есть поиск, фильтры по разделу и цене и сортировка.' },
  { title: 'Добавьте в корзину', text: 'Проверьте состав заказа и стоимость доставки.' },
  { title: 'Оформите заявку', text: 'Укажите контакты — менеджер свяжется и подтвердит наличие.' },
  { title: 'Получите заказ', text: `Курьер привезёт за ${site.delivery.term} или договоримся о самовывозе.` },
]

export default function About() {
  usePageTitle('О магазине', {
    description: `${site.name}: ${site.description}`,
  })

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">
          Главная
        </Link>
        <span className="breadcrumbs__current" aria-current="page">
          О магазине
        </span>
      </nav>

      <section className="section">
        <h1>О магазине</h1>
        <p>{site.description}</p>
      </section>

      <section className="section" id="how">
        <h2>Как сделать заказ</h2>
        <ol className="steps">
          {steps.map((s) => (
            <li className="steps__item" key={s.title}>
              <h3 className="steps__title">{s.title}</h3>
              <p className="steps__text">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" id="requisites">
        <h2>Реквизиты</h2>
        <dl className="contacts-requisites">
          <dt>Наименование</dt>
          <dd>{site.legal.name}</dd>
          <dt>ИНН</dt>
          <dd>{site.legal.inn}</dd>
          <dt>ОГРН</dt>
          <dd>{site.legal.ogrn}</dd>
          <dt>Адрес</dt>
          <dd>{site.address}</dd>
        </dl>
      </section>

      <section className="section contacts-map-section" id="map">
        <h2>Как нас найти</h2>
        <p>{site.address}</p>
        <YandexMap />
      </section>

    </>
  )
}
