package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/date"
	"go.laravel.com/model"
	"go.laravel.com/numeric"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestForeignCurrencyTargetDepositDeductsConvertedIDRFromWallet(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Balance = numeric.MustParse("1000000.00")
	})

	client.ActingAs(&user).
		From("/dashboard/targets").
		Post("/dashboard/targets", url.Values{
			"name":           {"Jajan di Jepang"},
			"currency":       {"JPY"},
			"target_amount":  {"50000"},
			"current_amount": {"0"},
			"color":          {"emerald"},
		}).
		AssertRedirectBack()

	target, err := model.Query[models.Target]().
		WhereEq("user_id", user.ID).
		WhereEq("name", "Jajan di Jepang").
		First(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	if target.Currency != "JPY" {
		t.Fatalf("expected currency JPY, got %s", target.Currency)
	}

	// Deposit 1000 JPY at test fallback rate (106 IDR/JPY) -> deducts 106000 IDR from wallet
	client.ActingAs(&user).
		From("/dashboard/targets").
		Post(fmt.Sprintf("/dashboard/targets/%d/deposits", target.ID), url.Values{
			"wallet_id": {fmt.Sprintf("%d", wallet.ID)},
			"amount":    {"1000"},
		}).
		AssertRedirectBack()

	reloadedTarget, _ := model.Find[models.Target](client.Context(), target.ID)
	reloadedWallet, _ := model.Find[models.Wallet](client.Context(), wallet.ID)
	if !reloadedTarget.CurrentAmount.Equal(numeric.MustParse("1000")) {
		t.Errorf("expected target current_amount 1000, got %s", reloadedTarget.CurrentAmount)
	}
	if !reloadedWallet.Balance.Equal(numeric.MustParse("894000")) {
		t.Errorf("expected wallet balance 894000 after 1000 JPY deposit, got %s", reloadedWallet.Balance)
	}
}

func TestForeignCurrencyExpenseConvertsToIDRAndRefundsOnDelete(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Balance = numeric.MustParse("500000.00")
	})

	today := date.Today(client.Context()).String()

	// Record 500 JPY expense -> 500 * 106 = 53000 IDR deducted
	client.ActingAs(&user).
		From("/dashboard/expenses").
		Post("/dashboard/expenses", url.Values{
			"wallet_id": {fmt.Sprintf("%d", wallet.ID)},
			"title":     {"Ramen Tokyo"},
			"currency":  {"JPY"},
			"amount":    {"500"},
			"spent_at":  {today},
		}).
		AssertRedirectBack()

	exp, err := model.Query[models.Expense]().
		WhereEq("user_id", user.ID).
		WhereEq("title", "Ramen Tokyo").
		First(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	if exp.Currency != "JPY" {
		t.Errorf("expected currency JPY, got %s", exp.Currency)
	}
	if exp.OriginalAmount == nil || !exp.OriginalAmount.Equal(numeric.MustParse("500")) {
		t.Errorf("expected original_amount 500, got %v", exp.OriginalAmount)
	}
	if !exp.Amount.Equal(numeric.MustParse("53000")) {
		t.Errorf("expected converted amount 53000, got %s", exp.Amount)
	}

	reloadedWallet, _ := model.Find[models.Wallet](client.Context(), wallet.ID)
	if !reloadedWallet.Balance.Equal(numeric.MustParse("447000")) {
		t.Errorf("expected wallet balance 447000, got %s", reloadedWallet.Balance)
	}

	client.ActingAs(&user).
		From("/dashboard/expenses").
		Delete(fmt.Sprintf("/dashboard/expenses/%d", exp.ID)).
		AssertRedirectBack()

	reloadedWallet, _ = model.Find[models.Wallet](client.Context(), wallet.ID)
	if !reloadedWallet.Balance.Equal(numeric.MustParse("500000")) {
		t.Errorf("expected wallet balance refunded to 500000, got %s", reloadedWallet.Balance)
	}
}
