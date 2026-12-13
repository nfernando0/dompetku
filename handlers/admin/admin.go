package admin

import (
	"net/http"

	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/numeric"
	"go.laravel.com/web"

	"app/models"
)

type RequireAdmin struct{}

func (RequireAdmin) Handle(r *web.Request, next web.Next) *web.Response {
	user := models.CurrentUser(r)
	if user == nil || !user.IsAdmin() {
		return web.Abort(http.StatusForbidden)
	}

	return next(r)
}

func Show(r *web.Request) *web.Response {
	users, err := model.Query[models.User]().
		WithCount("wallets", "expenses").
		OrderByDesc("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	wallets, err := model.Query[models.Wallet]().Get(r)
	if err != nil {
		return web.Fail(err)
	}

	var totalBalance numeric.Decimal
	for _, w := range wallets {
		totalBalance = totalBalance.Add(w.Balance)
	}

	today := date.Today(r)
	monthStart, _ := date.Parse(today.Format("2006-01") + "-01")
	monthEnd := monthStart.AddMonths(1).AddDays(-1)

	monthlyExpenses, err := model.Query[models.Expense]().
		WhereBetween("spent_at", monthStart, monthEnd).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	var monthlySpent numeric.Decimal
	for _, exp := range monthlyExpenses {
		monthlySpent = monthlySpent.Add(exp.Amount)
	}

	totalExpensesCount, err := model.Query[models.Expense]().Count(r)
	if err != nil {
		return web.Fail(err)
	}

	recentExpenses, err := model.Query[models.Expense]().
		With("user", "wallet", "category").
		OrderByDesc("spent_at").
		OrderByDesc("id").
		Limit(10).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	totalAdmins := 0
	for _, u := range users {
		if u.IsAdmin() {
			totalAdmins++
		}
	}

	return inertia.Render("Admin/Dashboard", inertia.Props{
		"users":                users,
		"recentExpenses":       recentExpenses,
		"totalUsers":           len(users),
		"totalAdmins":          totalAdmins,
		"totalWallets":         len(wallets),
		"totalBalance":         totalBalance,
		"monthlySpent":         monthlySpent,
		"monthlyExpensesCount": len(monthlyExpenses),
		"totalExpensesCount":   totalExpensesCount,
		"currentMonth":         today.Format("2006-01"),
	})
}
