import { BrowserRouter, Link, Routes, Route } from 'react-router-dom'
import { ShopProvider } from './context/ShopContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Contacts from './pages/Contacts'
import About from './pages/About'
import Orders from './pages/Orders'
import Account from './pages/Account'
import Compare from './pages/Compare'
import { usePageTitle } from './hooks/usePageTitle'

function NotFound() {
  usePageTitle('Страница не найдена', { noindex: true })
  return (
  <section className="section">
    <h1>Страница не найдена</h1>
    <p>Такой страницы нет. Вернитесь на главную или в каталог.</p>
    <div className="feedback-actions">
      <Link className="button button--primary" to="/">
        На главную
      </Link>
      <Link className="button button--secondary" to="/catalog">
        В каталог
      </Link>
    </div>
  </section>
  )
}

export default function App() {
  return (
    <ShopProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/contacts" element={<Contacts />} />
            <Route path="/about" element={<About />} />
            <Route path="/account" element={<Account />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ShopProvider>
  )
}
