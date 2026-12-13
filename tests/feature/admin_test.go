package feature_test

import (
	"testing"

	"go.laravel.com/numeric"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestGuestsAreRedirectedFromAdminDashboard(t *testing.T) {
	client := tests.New(t)

	client.Get("/dashboard/admin").AssertRedirect("/login")
}

func TestRegularUsersCannotAccessAdminDashboard(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).
		Get("/dashboard/admin").
		AssertForbidden()
}

func TestAdminsCanViewAdminDashboardWithGlobalStats(t *testing.T) {
	client := tests.New(t)
	adminUser := client.Create(factories.User.State(factories.Admin))
	member := client.Create(factories.User)

	wallet := client.Create(factories.Wallet.For("user", member), func(w *models.Wallet) {
		w.Balance = numeric.MustParse("500000.00")
	})
	client.Create(factories.Expense.For("user", member).For("wallet", wallet), func(e *models.Expense) {
		e.Title = "Belanja Bulanan"
		e.Amount = numeric.MustParse("120000.00")
	})

	client.ActingAs(&adminUser).
		Get("/dashboard/admin").
		AssertOK().
		AssertInertia("Admin/Dashboard").
		AssertProp("totalUsers", 2).
		AssertProp("totalAdmins", 1).
		AssertProp("totalWallets", 1).
		AssertProp("totalExpensesCount", 1)
}
