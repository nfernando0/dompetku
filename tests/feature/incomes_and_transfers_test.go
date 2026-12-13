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

func TestUsersCanRecordAndDeleteIncome(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Balance = numeric.MustParse("1000000.00")
	})

	today := date.Today(client.Context()).String()

	client.ActingAs(&user).
		Get("/dashboard/incomes").
		AssertOK().
		AssertInertia("Incomes/Index")

	client.ActingAs(&user).
		From("/dashboard/incomes").
		Post("/dashboard/incomes", url.Values{
			"wallet_id":   {fmt.Sprintf("%d", wallet.ID)},
			"source":      {"Gaji"},
			"title":       {"Gaji Bulanan"},
			"amount":      {"4500000"},
			"received_at": {today},
		}).
		AssertRedirectBack()

	client.AssertDatabaseHas("incomes", db.Values{
		"user_id": user.ID,
		"title":   "Gaji Bulanan",
	})

	reloadedWallet, _ := model.Find[models.Wallet](client.Context(), wallet.ID)
	if !reloadedWallet.Balance.Equal(numeric.MustParse("5500000")) {
		t.Fatalf("expected wallet balance 5500000 after income, got %s", reloadedWallet.Balance)
	}

	income, err := model.Query[models.Income]().WhereEq("user_id", user.ID).First(client.Context())
	if err != nil {
		t.Fatal(err)
	}

	client.ActingAs(&user).
		From("/dashboard/incomes").
		Delete(fmt.Sprintf("/dashboard/incomes/%d", income.ID)).
		AssertRedirectBack()

	client.AssertModelMissing(&income)
	reloadedWallet, _ = model.Find[models.Wallet](client.Context(), wallet.ID)
	if !reloadedWallet.Balance.Equal(numeric.MustParse("1000000")) {
		t.Errorf("expected wallet balance reverted to 1000000, got %s", reloadedWallet.Balance)
	}
}

func TestUsersCanTransferBetweenWallets(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	fromWallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Name = "BCA"
		w.Balance = numeric.MustParse("2000000.00")
	})
	toWallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Name = "GoPay"
		w.Balance = numeric.MustParse("100000.00")
	})

	today := date.Today(client.Context()).String()

	client.ActingAs(&user).
		Get("/dashboard/transfers").
		AssertOK().
		AssertInertia("Transfers/Index")

	// Same wallet should fail validation
	client.ActingAs(&user).
		Post("/dashboard/transfers", url.Values{
			"from_wallet_id": {fmt.Sprintf("%d", fromWallet.ID)},
			"to_wallet_id":   {fmt.Sprintf("%d", fromWallet.ID)},
			"amount":         {"500000"},
			"transferred_at": {today},
		}).
		AssertInvalid("to_wallet_id")

	client.ActingAs(&user).
		From("/dashboard/transfers").
		Post("/dashboard/transfers", url.Values{
			"from_wallet_id": {fmt.Sprintf("%d", fromWallet.ID)},
			"to_wallet_id":   {fmt.Sprintf("%d", toWallet.ID)},
			"amount":         {"500000"},
			"transferred_at": {today},
		}).
		AssertRedirectBack()

	reloadedFrom, _ := model.Find[models.Wallet](client.Context(), fromWallet.ID)
	reloadedTo, _ := model.Find[models.Wallet](client.Context(), toWallet.ID)
	if !reloadedFrom.Balance.Equal(numeric.MustParse("1500000")) {
		t.Errorf("expected source wallet 1500000, got %s", reloadedFrom.Balance)
	}
	if !reloadedTo.Balance.Equal(numeric.MustParse("600000")) {
		t.Errorf("expected destination wallet 600000, got %s", reloadedTo.Balance)
	}
}
