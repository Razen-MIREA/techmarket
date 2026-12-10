import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useStoredState } from '../hooks/useStoredState'
import { getProduct } from '../products'
import { site } from '../siteConfig'

export const DELIVERY_PRICE = site.delivery.price
export const FREE_DELIVERY_FROM = site.delivery.freeFrom
export const MAX_COMPARE_ITEMS = 4
export const ORDER_CANCELLED = 'Отменён'
const MAX_QTY = 99

// Демонстрационные промокоды. Для реальных оплат проверяйте их на сервере.
export const PROMO_CODES = {
  WELCOME10: {
    type: 'percent',
    value: 10,
    minSubtotal: 1000,
    description: 'Скидка 10% на товары от 1 000 руб.',
  },
  TECH5: {
    type: 'percent',
    value: 5,
    minSubtotal: 0,
    description: 'Скидка 5% на товары в корзине.',
  },
  FREESHIP: {
    type: 'freeDelivery',
    value: 0,
    minSubtotal: 0,
    description: 'Бесплатная доставка заказа.',
  },
}

const ShopContext = createContext(null)

export function ShopProvider({ children }) {
  // В localStorage храним идентификаторы; цены и характеристики берём из каталога.
  const [cart, setCart] = useStoredState('shop:cart', [])
  const [favorites, setFavorites] = useStoredState('shop:favorites', [])
  const [compareIds, setCompareIds] = useStoredState('shop:compare', [])
  const [orders, setOrders] = useStoredState('shop:orders', [])
  const [promoCode, setPromoCode] = useStoredState('shop:promo', '')
  const [cartOpen, setCartOpen] = useState(false)
  const [quickViewId, setQuickViewId] = useState(null)

  // Стек уведомлений: до трёх на экране, каждое гаснет через 2,8 с.
  // leaving = true — уведомление уже плавно сворачивается и скоро удалится.
  const [toasts, setToasts] = useState([])
  const autoTimers = useRef(new Map()) // таймеры автозакрытия
  const removeTimers = useRef(new Map()) // таймеры удаления после анимации
  const MAX_TOASTS = 3
  const LEAVE_MS = 320
  const TOAST_MS = 2800

  const dismissToast = useCallback((id) => {
    clearTimeout(autoTimers.current.get(id))
    autoTimers.current.delete(id)
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
  }, [])

  const notify = useCallback((message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setToasts((list) => {
      const active = list.filter((t) => !t.leaving)
      // Если уже MAX_TOASTS, самые старые начинают гаснуть, чтобы осталось места для нового
      let toClose = Math.max(0, active.length - MAX_TOASTS + 1)
      const next = list.map((t) => {
        if (!t.leaving && toClose > 0) {
          toClose -= 1
          return { ...t, leaving: true }
        }
        return t
      })
      return [...next, { id, message }]
    })
    autoTimers.current.set(id, setTimeout(() => dismissToast(id), TOAST_MS))
  }, [dismissToast])

  // Когда уведомление помечено «гаснет», через LEAVE_MS убираем его из списка
  useEffect(() => {
    toasts.forEach((t) => {
      if (!t.leaving || removeTimers.current.has(t.id)) return
      removeTimers.current.set(t.id, setTimeout(() => {
        removeTimers.current.delete(t.id)
        setToasts((list) => list.filter((x) => x.id !== t.id))
      }, LEAVE_MS))
    })
  }, [toasts])

  useEffect(() => {
    const auto = autoTimers.current
    const removal = removeTimers.current
    return () => {
      auto.forEach((timer) => clearTimeout(timer))
      removal.forEach((timer) => clearTimeout(timer))
    }
  }, [])

  const cartItems = useMemo(
    () => cart
      .map((item) => ({ ...item, product: getProduct(item.id) }))
      .filter((item) => item.product),
    [cart],
  )
  const compareItems = useMemo(
    () => compareIds.map((id) => getProduct(id)).filter(Boolean),
    [compareIds],
  )

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cartItems.reduce((sum, item) => sum + item.qty * item.product.price, 0)
  const baseDelivery = cartItems.length === 0 || subtotal >= FREE_DELIVERY_FROM
    ? 0
    : DELIVERY_PRICE
  const appliedPromo = PROMO_CODES[promoCode]
    ? { code: promoCode, ...PROMO_CODES[promoCode] }
    : null
  const discount = appliedPromo?.type === 'percent'
    ? Math.min(subtotal, Math.round((subtotal * appliedPromo.value) / 100))
    : 0
  const delivery = appliedPromo?.type === 'freeDelivery' ? 0 : baseDelivery
  const deliveryDiscount = Math.max(baseDelivery - delivery, 0)
  const totalDiscount = discount + deliveryDiscount
  const total = Math.max(subtotal - discount + delivery, 0)

  // Если корзина изменилась и перестала соответствовать условиям, снимаем код.
  useEffect(() => {
    const promo = PROMO_CODES[promoCode]
    if (!promoCode || !promo) return
    if (subtotal < promo.minSubtotal || subtotal <= 0) {
      setPromoCode('')
      notify('Промокод снят: условия его применения больше не выполняются.')
    }
  }, [subtotal, promoCode, setPromoCode, notify])

  const addToCart = useCallback((id) => {
    const product = getProduct(id)
    if (!product) return
    setCart((items) => items.some((item) => item.id === id)
      ? items.map((item) => item.id === id
        ? { ...item, qty: Math.min(item.qty + 1, MAX_QTY) }
        : item)
      : [...items, { id, qty: 1 }])
    notify(`«${product.name}» добавлен в корзину`)
  }, [setCart, notify])

  const changeQty = useCallback((id, delta) => {
    setCart((items) => items.map((item) => item.id === id
      ? { ...item, qty: Math.min(Math.max(item.qty + delta, 1), MAX_QTY) }
      : item))
  }, [setCart])

  const removeFromCart = useCallback((id) => {
    const product = getProduct(id)
    setCart((items) => items.filter((item) => item.id !== id))
    if (product) notify(`«${product.name}» убран из корзины`)
  }, [setCart, notify])

  const clearCart = useCallback(() => {
    setCart([])
    setPromoCode('')
  }, [setCart, setPromoCode])

  const applyPromoCode = useCallback((rawCode) => {
    const code = String(rawCode ?? '').trim().toUpperCase()
    if (!code) return { success: false, message: 'Введите промокод.' }
    const promo = PROMO_CODES[code]
    if (!promo) return { success: false, message: 'Такого промокода нет. Проверьте написание.' }
    if (subtotal <= 0) return { success: false, message: 'Сначала добавьте товары в корзину.' }
    if (subtotal < promo.minSubtotal) {
      return {
        success: false,
        message: `Для этого промокода сумма товаров должна быть не менее ${promo.minSubtotal.toLocaleString('ru-RU')} руб.`,
      }
    }
    setPromoCode(code)
    notify(`Промокод ${code} применён`)
    return { success: true, code, message: `Промокод ${code} успешно применён.` }
  }, [subtotal, setPromoCode, notify])

  const clearPromoCode = useCallback(() => {
    setPromoCode('')
    notify('Промокод удалён')
  }, [setPromoCode, notify])

  const toggleFavorite = useCallback((id) => {
    const product = getProduct(id)
    const exists = favorites.includes(id)
    setFavorites((items) => exists ? items.filter((item) => item !== id) : [...items, id])
    if (product) notify(exists
      ? `«${product.name}» убран из избранного`
      : `«${product.name}» добавлен в избранное`)
  }, [favorites, setFavorites, notify])

  const isFavorite = useCallback((id) => favorites.includes(id), [favorites])

  const toggleCompare = useCallback((id) => {
    const product = getProduct(id)
    if (!product) return
    if (compareIds.includes(id)) {
      setCompareIds((items) => items.filter((item) => item !== id))
      notify(`«${product.name}» удалён из сравнения`)
      return
    }
    if (compareIds.length >= MAX_COMPARE_ITEMS) {
      notify(`Можно сравнить не более ${MAX_COMPARE_ITEMS} товаров одновременно`)
      return
    }
    setCompareIds((items) => [...items, id])
    notify(`«${product.name}» добавлен к сравнению`)
  }, [compareIds, setCompareIds, notify])

  const isCompared = useCallback((id) => compareIds.includes(id), [compareIds])
  const removeFromCompare = useCallback((id) => {
    setCompareIds((items) => items.filter((item) => item !== id))
  }, [setCompareIds])
  const clearCompare = useCallback(() => setCompareIds([]), [setCompareIds])

  // Снимок заказа не зависит от дальнейших изменений каталога.
  const placeOrder = useCallback((customer = {}) => {
    if (cartItems.length === 0) return null
    const order = {
      id: `TM-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: 'Заявка принята',
      customer: {
        name: String(customer.name ?? customer.fullName ?? '').trim(),
        phone: String(customer.phone ?? '').trim(),
        email: String(customer.email ?? '').trim(),
        comment: String(customer.comment ?? customer.message ?? '').trim(),
      },
      items: cartItems.map(({ id, qty, product }) => ({
        id,
        name: product.name,
        image: product.image,
        specs: product.specs,
        price: product.price,
        qty,
      })),
      subtotal,
      delivery,
      discount,
      deliveryDiscount,
      totalDiscount,
      total,
      promoCode: appliedPromo?.code ?? '',
    }
    setOrders((items) => [order, ...items])
    notify(`Заказ ${order.id} сохранён в истории`)
    return order
  }, [cartItems, subtotal, delivery, discount, deliveryDiscount, totalDiscount, total, appliedPromo, setOrders, notify])

  // Отменить можно активный заказ; удалить насовсем — только отменённый.
  const cancelOrder = useCallback((id) => {
    setOrders((items) => items.map((order) => order.id === id && order.status !== ORDER_CANCELLED
      ? { ...order, status: ORDER_CANCELLED, cancelledAt: new Date().toISOString() }
      : order))
    notify(`Заказ ${id} отменён`)
  }, [setOrders, notify])

  const deleteOrder = useCallback((id) => {
    setOrders((items) => items.filter((order) => !(order.id === id && order.status === ORDER_CANCELLED)))
    notify(`Заказ ${id} удалён из истории`)
  }, [setOrders, notify])

  const openCart = useCallback(() => setCartOpen(true), [])
  const closeCart = useCallback(() => setCartOpen(false), [])
  const openQuickView = useCallback((id) => setQuickViewId(id), [])
  const closeQuickView = useCallback(() => setQuickViewId(null), [])

  const value = useMemo(() => ({
    cartItems,
    cartCount,
    subtotal,
    delivery,
    discount,
    deliveryDiscount,
    totalDiscount,
    total,
    appliedPromo,
    favorites,
    compareIds,
    compareItems,
    orders,
    toasts,
    dismissToast,
    addToCart,
    changeQty,
    removeFromCart,
    clearCart,
    applyPromoCode,
    clearPromoCode,
    toggleFavorite,
    isFavorite,
    toggleCompare,
    isCompared,
    removeFromCompare,
    clearCompare,
    placeOrder,
    cancelOrder,
    deleteOrder,
    cartOpen,
    openCart,
    closeCart,
    quickViewId,
    openQuickView,
    closeQuickView,
  }), [
    cartItems, cartCount, subtotal, delivery, discount, deliveryDiscount,
    totalDiscount, total, appliedPromo, favorites, compareIds, compareItems,
    orders, toasts, dismissToast, addToCart, changeQty, removeFromCart, clearCart,
    applyPromoCode, clearPromoCode, toggleFavorite, isFavorite,
    toggleCompare, isCompared, removeFromCompare, clearCompare, placeOrder,
    cancelOrder, deleteOrder, cartOpen, openCart, closeCart,
    quickViewId, openQuickView, closeQuickView,
  ])

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const context = useContext(ShopContext)
  if (!context) throw new Error('useShop нужно вызывать внутри <ShopProvider>')
  return context
}
