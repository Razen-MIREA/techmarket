package main

import (
	"errors"
	"fmt"
	"strings"
)

const (
	deliveryPrice    = 300  // руб.
	freeDeliveryFrom = 5000 // руб.
)

type Item struct {
	Name  string
	Price int // руб. за штуку
	Qty   int
}

type Promo struct {
	Percent      int  // скидка на товары, %
	FreeDelivery bool // бесплатная доставка
	MinSubtotal  int  // минимальная сумма товаров, руб.
}

var promoCodes = map[string]Promo{
	"WELCOME10": {Percent: 10, MinSubtotal: 1000},
	"TECH5":     {Percent: 5},
	"FREESHIP":  {FreeDelivery: true},
}

type OrderResult struct {
	Subtotal         int
	Discount         int // скидка на товары
	DeliveryBase     int // доставка без промокода
	Delivery         int // доставка к оплате
	DeliveryDiscount int // скидка на доставку
	Total            int
	PromoCode        string
}

// CalcOrder считает заказ
func CalcOrder(items []Item, code string) (OrderResult, error) {
	var res OrderResult
	for _, it := range items {
		if it.Price < 0 || it.Qty < 0 {
			return res, fmt.Errorf("некорректная позиция %q", it.Name)
		}
		res.Subtotal += it.Price * it.Qty
	}
	if res.Subtotal > 0 && res.Subtotal < freeDeliveryFrom {
		res.DeliveryBase = deliveryPrice
	}
	res.Delivery = res.DeliveryBase

	code = strings.ToUpper(strings.TrimSpace(code))
	var promoErr error
	if code != "" {
		promo, ok := promoCodes[code]
		switch {
		case !ok:
			promoErr = fmt.Errorf("промокода %q нет", code)
		case res.Subtotal == 0:
			promoErr = errors.New("корзина пуста")
		case res.Subtotal < promo.MinSubtotal:
			promoErr = fmt.Errorf("для %s нужна сумма товаров от %s", code, rub(promo.MinSubtotal))
		default:
			res.PromoCode = code
			res.Discount = (res.Subtotal*promo.Percent + 50) / 100 // округление как Math.round
			if promo.FreeDelivery {
				res.DeliveryDiscount = res.DeliveryBase
				res.Delivery = 0
			}
		}
	}
	res.Total = res.Subtotal - res.Discount + res.Delivery
	return res, promoErr
}

// Tier — уровень программы лояльности.
type Tier struct {
	Name     string
	From     int // накопленная сумма покупок, с которой действует уровень
	Cashback int // % баллов от суммы заказа (1 балл = 1 руб.)
}

var tiers = []Tier{
	{"Базовый", 0, 1},
	{"Серебряный", 20000, 3},
	{"Золотой", 60000, 5},
}

// Loyalty — состояние клиента в программе лояльности.
type Loyalty struct {
	Tier       Tier
	Next       *Tier // nil, если уровень максимальный
	ToNext     int   // сколько ещё потратить до следующего уровня
	OrderBonus int   // баллы за текущий заказ
}

// LoyaltyStatus определяет уровень по сумме прошлых покупок и считает
func LoyaltyStatus(totalSpent, orderTotal int) Loyalty {
	var l Loyalty
	for i, t := range tiers {
		if totalSpent >= t.From {
			l.Tier = t
			l.Next = nil
			if i+1 < len(tiers) {
				l.Next = &tiers[i+1]
			}
		}
	}
	if l.Next != nil {
		l.ToNext = l.Next.From - totalSpent
	}
	l.OrderBonus = orderTotal * l.Tier.Cashback / 100
	return l
}

// rub форматирует сумму: 59980 -> "59 980 руб.".
func rub(v int) string {
	s := fmt.Sprint(v)
	neg := strings.HasPrefix(s, "-")
	s = strings.TrimPrefix(s, "-")
	var parts []string
	for len(s) > 3 {
		parts = append([]string{s[len(s)-3:]}, parts...)
		s = s[:len(s)-3]
	}
	parts = append([]string{s}, parts...)
	out := strings.Join(parts, " ") + " руб."
	if neg {
		out = "−" + out
	}
	return out
}

func main() {
	items := []Item{
		{"Смартфон Aurora X1", 29990, 1},
		{"Наушники Sonic Pro", 7990, 1},
		{"Клавиатура Kliko 87", 3990, 1},
	}

	fmt.Println("=== 1. Расчёт скидки ===")
	for _, code := range []string{"", "WELCOME10", "TECH5", "FREESHIP", "SALE50"} {
		res, err := CalcOrder(items, code)
		label := code
		if label == "" {
			label = "без промокода"
		}
		fmt.Printf("\nПромокод: %s\n", label)
		fmt.Printf("  Товары:   %s\n", rub(res.Subtotal))
		if res.Discount > 0 {
			fmt.Printf("  Скидка:   %s\n", rub(-res.Discount))
		}
		if res.DeliveryDiscount > 0 {
			fmt.Printf("  Доставка: бесплатно (по промокоду)\n")
		} else if res.Delivery == 0 {
			fmt.Printf("  Доставка: бесплатно\n")
		} else {
			fmt.Printf("  Доставка: %s\n", rub(res.Delivery))
		}
		fmt.Printf("  К оплате: %s\n", rub(res.Total))
		if err != nil {
			fmt.Printf("  Внимание: %v\n", err)
		}
	}

	fmt.Println("\n=== 2. Программа лояльности ===")
	order, _ := CalcOrder(items, "WELCOME10")
	for _, spent := range []int{0, 12500, 35000, 80000} {
		l := LoyaltyStatus(spent, order.Total)
		fmt.Printf("\nПокупок на %s → уровень «%s», кешбэк %d%%\n", rub(spent), l.Tier.Name, l.Tier.Cashback)
		fmt.Printf("  Баллы за заказ на %s: +%d\n", rub(order.Total), l.OrderBonus)
		if l.Next != nil {
			fmt.Printf("  До уровня «%s» осталось %s\n", l.Next.Name, rub(l.ToNext))
		} else {
			fmt.Println("  Максимальный уровень")
		}
	}
}
