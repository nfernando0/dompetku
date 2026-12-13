package feature_test

import (
	"strings"
	"testing"

	"go.laravel.com/numeric"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestUsersCanExportExpensesToCSV(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Name = "BCA"
	})
	client.Create(factories.Expense.For("user", user).For("wallet", wallet), func(e *models.Expense) {
		e.Title = "Beli Buku"
		e.Amount = numeric.MustParse("85000.00")
	})

	res := client.ActingAs(&user).
		Get("/dashboard/expenses/export").
		AssertOK()

	body := res.Body
	if !strings.Contains(body, "Tanggal,Judul,Kategori,Dompet,Nominal,Catatan") {
		t.Errorf("expected CSV header in response, got %q", body)
	}
	if !strings.Contains(body, "Beli Buku") || !strings.Contains(body, "85000.00") {
		t.Errorf("expected expense row in CSV, got %q", body)
	}
}
