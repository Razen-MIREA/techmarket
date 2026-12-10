// Программа лояльности — те же пороги, что в Go-программе (go-shop/main.go).
export const LOYALTY_TIERS = [
  { name: 'Золотой', from: 60000, percent: 5 },
  { name: 'Серебряный', from: 20000, percent: 3 },
  { name: 'Базовый', from: 0, percent: 1 },
]

// Сумма всех оформленных (не отменённых) заказов
export function totalSpent(orders, cancelledStatus) {
  return orders
    .filter((o) => o.status !== cancelledStatus)
    .reduce((sum, o) => sum + (o.total ?? 0), 0)
}

export function loyaltyFor(spent) {
  const tier = LOYALTY_TIERS.find((t) => spent >= t.from)
  const next = [...LOYALTY_TIERS].reverse().find((t) => t.from > spent) ?? null
  return { tier, next, left: next ? next.from - spent : 0 }
}
