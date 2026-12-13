package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/numeric"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestUsersCanImportExpensesFromCSV(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Balance = numeric.MustParse("1000000.00")
	})
	category := client.Create(factories.Category.For("user", user), func(c *models.Category) {
		c.Name = "Makanan & Minuman"
	})

	csvContent := "Tanggal,Judul,Kategori,Nominal,Catatan\n" +
		"2026-12-10,Kopi Pagi,Makanan & Minuman,25000,Kopi susu\n" +
		"11/12/2026,Naik Kereta,,Rp 15.000,\n"

	client.ActingAs(&user).
		From("/dashboard/expenses").
		Upload("/dashboard/expenses/import", url.Values{
			"wallet_id": {fmt.Sprintf("%d", wallet.ID)},
		}, webtest.File{
			Field:   "file",
			Name:    "mutasi.csv",
			Content: []byte(csvContent),
		}).
		AssertRedirectBack()

	client.AssertDatabaseHas("expenses", db.Values{
		"user_id":     user.ID,
		"wallet_id":   wallet.ID,
		"category_id": category.ID,
		"title":       "Kopi Pagi",
	})
	client.AssertDatabaseHas("expenses", db.Values{
		"user_id":   user.ID,
		"wallet_id": wallet.ID,
		"title":     "Naik Kereta",
	})

	reloadedWallet, err := model.Find[models.Wallet](client.Context(), wallet.ID)
	if err != nil {
		t.Fatal(err)
	}
	if !reloadedWallet.Balance.Equal(numeric.MustParse("960000")) {
		t.Errorf("expected wallet balance 960000 after importing 40000, got %s", reloadedWallet.Balance)
	}
}

func TestInvalidCSVImportFailsValidationAndRollsBack(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Balance = numeric.MustParse("500000.00")
	})

	badCSV := "Tanggal,Judul,Nominal\n2026-12-10,Kopi,25000\ninvalid-date,Bakso,15000\n"

	client.ActingAs(&user).
		From("/dashboard/expenses").
		Upload("/dashboard/expenses/import", url.Values{
			"wallet_id": {fmt.Sprintf("%d", wallet.ID)},
		}, webtest.File{
			Field:   "file",
			Name:    "bad.csv",
			Content: []byte(badCSV),
		}).
		AssertInvalid("file")

	client.AssertDatabaseCount("expenses", 0)
	reloadedWallet, _ := model.Find[models.Wallet](client.Context(), wallet.ID)
	if !reloadedWallet.Balance.Equal(numeric.MustParse("500000")) {
		t.Errorf("expected wallet balance unchanged at 500000, got %s", reloadedWallet.Balance)
	}
}
