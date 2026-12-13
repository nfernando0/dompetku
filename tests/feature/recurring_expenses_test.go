package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/numeric"

	"app/actions"
	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestUsersCanManageRecurringExpensesAndProcessorRecordsDueItems(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Balance = numeric.MustParse("1000000.00")
	})
	category := client.Create(factories.Category.For("user", user))

	today := date.Today(client.Context())

	client.ActingAs(&user).
		Get("/dashboard/recurring").
		AssertOK().
		AssertInertia("Recurring/Index")

	client.ActingAs(&user).
		From("/dashboard/recurring").
		Post("/dashboard/recurring", url.Values{
			"wallet_id":   {fmt.Sprintf("%d", wallet.ID)},
			"category_id": {fmt.Sprintf("%d", category.ID)},
			"title":       {"Internet Rumah"},
			"amount":      {"350000"},
			"frequency":   {"monthly"},
			"next_run_at": {today.String()},
		}).
		AssertRedirectBack()

	client.AssertDatabaseHas("recurring_expenses", db.Values{
		"user_id": user.ID,
		"title":   "Internet Rumah",
	})

	count, err := actions.ProcessDueRecurringExpenses(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	if count != 1 {
		t.Fatalf("expected 1 recurring expense processed, got %d", count)
	}

	client.AssertDatabaseHas("expenses", db.Values{
		"user_id": user.ID,
		"title":   "Internet Rumah",
	})

	reloadedWallet, _ := model.Find[models.Wallet](client.Context(), wallet.ID)
	if !reloadedWallet.Balance.Equal(numeric.MustParse("650000")) {
		t.Errorf("expected wallet balance 650000 after recurring expense, got %s", reloadedWallet.Balance)
	}

	item, _ := model.Query[models.RecurringExpense]().WhereEq("user_id", user.ID).First(client.Context())
	expectedNext := today.AddMonths(1)
	if item.NextRunAt != expectedNext {
		t.Errorf("expected next_run_at %s, got %s", expectedNext, item.NextRunAt)
	}
}
