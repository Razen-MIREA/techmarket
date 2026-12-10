import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useReveal } from '../hooks/useReveal'
import TopBar from './TopBar'
import Header from './Header'
import Footer from './Footer'
import ScrollTopButton from './ScrollTopButton'
import Toast from './Toast'
import AssistantWidget from './AssistantWidget'
import QuickView from './QuickView'
import CartDrawer from './CartDrawer'
import { useShop } from '../context/ShopContext'
import { useJsonLd } from '../hooks/useJsonLd'
import { site } from '../siteConfig'

// Переход на другую страницу — к началу; переход по ссылке вида /#faq —
// к нужному блоку. Смена только ?query-параметров страницу не прокручивает.
// location.key меняется при каждом переходе, даже по той же самой ссылке,
// поэтому повторный клик по «Вопросам и ответам» снова прокручивает к блоку.
function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  const prevPath = useRef(pathname)

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView()
        prevPath.current = pathname
        return
      }
    }
    if (prevPath.current !== pathname) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
    prevPath.current = pathname
  }, [pathname, hash, key])

  return null
}

export default function Layout({ children }) {
  const { pathname } = useLocation()
  const { closeCart, closeQuickView } = useShop()
  useReveal(pathname)

  // При переходе на другую страницу закрываем всплывающие панели
  useEffect(() => {
    closeCart()
    closeQuickView()
  }, [pathname, closeCart, closeQuickView])
  useJsonLd('store', {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: site.name,
    url: site.url,
    description: site.description,
    telephone: site.phone,
    email: site.email,
    address: { '@type': 'PostalAddress', streetAddress: site.address, addressCountry: 'RU' },
    openingHours: 'Mo-Fr 09:00-19:00',
    paymentAccepted: site.payments,
  })

  return (
    <>
      <ScrollManager />
      <a className="skip-link" href="#main">
        Перейти к содержимому
      </a>
      <TopBar />
      <Header />
      <main id="main" tabIndex={-1}>
        <div className="page" key={pathname}>
          {children}
        </div>
      </main>
      <Footer />
      <ScrollTopButton />
      <Toast />
      <QuickView />
      <CartDrawer />
      <AssistantWidget />
    </>
  )
}
