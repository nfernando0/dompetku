package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/numeric"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestRecordingUpdatingAndDeletingExpenseAdjustsWalletBalance(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Balance = numeric.MustParse("1000000.00")
	})
	otherWallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Name = "GoPay"
		w.Balance = numeric.MustParse("300000.00")
	})
	category := client.Create(factories.Category.For("user", user), func(c *models.Category) {
		c.Name = "Makanan"
	})

	today := date.Today(client.Context()).String()

	// Create expense: 150,000 from wallet (1,000,000 -> 850,000)
	client.ActingAs(&user).
		From("/dashboard/expenses").
		Post("/dashboard/expenses", url.Values{
			"wallet_id":   {fmt.Sprintf("%d", wallet.ID)},
			"category_id": {fmt.Sprintf("%d", category.ID)},
			"title":       {"Makan Malam"},
			"amount":      {"150000"},
			"spent_at":    {today},
		}).
		AssertRedirectBack()

	client.AssertDatabaseHas("expenses", db.Values{
		"user_id":   user.ID,
		"wallet_id": wallet.ID,
		"title":     "Makan Malam",
	})

	reloadedWallet, err := model.Find[models.Wallet](client.Context(), wallet.ID)
	if err != nil {
		t.Fatal(err)
	}
	if !reloadedWallet.Balance.Equal(numeric.MustParse("850000")) {
		t.Fatalf("expected wallet balance 850000 after expense, got %s", reloadedWallet.Balance)
	}

	expense, err := model.Query[models.Expense]().
		WhereEq("user_id", user.ID).
		WhereEq("title", "Makan Malam").
		First(client.Context())
	if err != nil {
		t.Fatal(err)
	}

	// Update expense: move to otherWallet and change amount to 50,000
	// wallet should refund to 1,000,000; otherWallet should become 250,000
	client.ActingAs(&user).
		From("/dashboard/expenses").
		Put(fmt.Sprintf("/dashboard/expenses/%d", expense.ID), url.Values{
			"wallet_id":   {fmt.Sprintf("%d", otherWallet.ID)},
			"category_id": {fmt.Sprintf("%d", category.ID)},
			"title":       {"Makan Malam (GoPay)"},
			"amount":      {"50000"},
			"spent_at":    {today},
		}).
		AssertRedirectBack()

	reloadedWallet, _ = model.Find[models.Wallet](client.Context(), wallet.ID)
	reloadedOther, _ := model.Find[models.Wallet](client.Context(), otherWallet.ID)
	if !reloadedWallet.Balance.Equal(numeric.MustParse("1000000")) {
		t.Errorf("expected original wallet refunded to 1000000, got %s", reloadedWallet.Balance)
	}
	if !reloadedOther.Balance.Equal(numeric.MustParse("250000")) {
		t.Errorf("expected other wallet deducted to 250000, got %s", reloadedOther.Balance)
	}

	// Delete expense: otherWallet should refund to 300,000
	client.ActingAs(&user).
		From("/dashboard/expenses").
		Delete(fmt.Sprintf("/dashboard/expenses/%d", expense.ID)).
		AssertRedirectBack()

	client.AssertModelMissing(&expense)
	reloadedOther, _ = model.Find[models.Wallet](client.Context(), otherWallet.ID)
	if !reloadedOther.Balance.Equal(numeric.MustParse("300000")) {
		t.Errorf("expected other wallet refunded to 300000 after delete, got %s", reloadedOther.Balance)
	}
}

func TestDashboardAndExpenseFiltersRender(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", user))
	client.Create(factories.Expense.For("user", user).For("wallet", wallet), func(e *models.Expense) {
		e.Title = "Kopi Susu"
		e.Amount = numeric.MustParse("28000")
	})

	client.ActingAs(&user).
		Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard")

	client.ActingAs(&user).
		Get("/dashboard/expenses?search=Kopi").
		AssertOK().
		AssertInertia("Expenses/Index")
}

func TestUsersCannotModifyAnotherUsersExpense(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", owner))
	expense := client.Create(factories.Expense.For("user", owner).For("wallet", wallet))

	client.ActingAs(&other).
		Delete(fmt.Sprintf("/dashboard/expenses/%d", expense.ID)).
		AssertNotFound()

	client.ActingAs(&other).
		Post("/dashboard/expenses", url.Values{
			"wallet_id": {fmt.Sprintf("%d", wallet.ID)},
			"title":     {"Unauthorized"},
			"amount":    {"10000"},
			"spent_at":  {date.Today(client.Context()).String()},
		}).
		AssertInvalid("wallet_id")
}
