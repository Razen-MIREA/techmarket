package main

import "testing"

var cart = []Item{{"A", 29990, 1}, {"B", 7990, 1}, {"C", 3990, 1}}

func TestCalcOrder(t *testing.T) {
	cases := []struct {
		name  string
		items []Item
		code  string
		total int
		fail  bool
	}{
		{"без кода, доставка бесплатна от 5000", cart, "", 41970, false},
		{"WELCOME10", cart, "welcome10 ", 37773, false},
		{"TECH5 округление", cart, "TECH5", 39871, false},
		{"FREESHIP при дешёвой корзине", []Item{{"X", 1000, 1}}, "FREESHIP", 1000, false},
		{"доставка платная до 5000", []Item{{"X", 1000, 1}}, "", 1300, false},
		{"WELCOME10 ниже минимума", []Item{{"X", 900, 1}}, "WELCOME10", 1200, true},
		{"неизвестный код", cart, "SALE50", 41970, true},
		{"пустая корзина", nil, "TECH5", 0, true},
	}
	for _, c := range cases {
		res, err := CalcOrder(c.items, c.code)
		if res.Total != c.total || (err != nil) != c.fail {
			t.Errorf("%s: total=%d err=%v, ждали %d fail=%v", c.name, res.Total, err, c.total, c.fail)
		}
	}
}

func TestLoyaltyStatus(t *testing.T) {
	l := LoyaltyStatus(35000, 10000)
	if l.Tier.Name != "Серебряный" || l.OrderBonus != 300 || l.ToNext != 25000 {
		t.Errorf("получили %+v", l)
	}
	if l := LoyaltyStatus(80000, 1000); l.Next != nil || l.OrderBonus != 50 {
		t.Errorf("получили %+v", l)
	}
}
