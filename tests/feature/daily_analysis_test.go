package feature_test

import (
	"testing"
	"time"

	"go.laravel.com/date"
	"go.laravel.com/numeric"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestDashboardComputesDailySpendingAnalysis(t *testing.T) {
	client := tests.New(t)
	client.TravelTo(time.Date(2026, 12, 13, 10, 0, 0, 0, time.UTC))

	user := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Balance = numeric.MustParse("1900000.00")
	})

	today := date.Today(client.Context())
	client.Create(factories.Expense.For("user", user).For("wallet", wallet), func(e *models.Expense) {
		e.Title = "Makan Hari Ini"
		e.Amount = numeric.MustParse("65000.00")
		e.SpentAt = today
	})

	// Dec 13 -> Dec 31 = 19 remaining days. 1900000 / 19 = 100000/day.
	client.ActingAs(&user).
		Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertProp("dailyAnalysis.based_on", "balance").
		AssertProp("dailyAnalysis.remaining_days", 19).
		AssertProp("dailyAnalysis.daily_allowance", "100000").
		AssertProp("dailyAnalysis.today_spent", "65000.00").
		AssertProp("dailyAnalysis.is_over_daily_pace", false)

	// When a budget exists, daily allowance is computed from remaining budget.
	cat := client.Create(factories.Category.For("user", user))
	client.Create(factories.Budget.For("user", user).For("category", cat), func(b *models.Budget) {
		b.Month = "2026-12"
		b.Amount = numeric.MustParse("950000.00")
	})

	// 950000 / 19 = 50000/day, today_spent = 65000 > 50000 -> is_over_daily_pace = true
	client.ActingAs(&user).
		Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertProp("dailyAnalysis.based_on", "budget").
		AssertProp("dailyAnalysis.daily_allowance", "50000").
		AssertProp("dailyAnalysis.is_over_daily_pace", true)
}
