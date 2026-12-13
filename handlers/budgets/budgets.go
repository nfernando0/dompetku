package budgets

import (
	"net/http"

	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/numeric"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type Filters struct {
	Month string `json:"month"`
}

type StoreBudget struct {
	CategoryID int64           `json:"category_id"`
	Month      string          `json:"month"`
	Amount     numeric.Decimal `json:"amount"`
}

func (f *StoreBudget) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.CategoryID, rule.Required),
		rule.Field(&f.Month, rule.Required, rule.Size(7)),
		rule.Field(&f.Amount, rule.Required, rule.Min(1)),
	)
}

type UpdateBudget struct {
	Amount numeric.Decimal `json:"amount"`
}

func (f *UpdateBudget) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Amount, rule.Required, rule.Min(1)),
	)
}

type BudgetItem struct {
	ID             int64            `json:"id"`
	CategoryID     int64            `json:"category_id"`
	Month          string           `json:"month"`
	Amount         numeric.Decimal  `json:"amount"`
	Spent          numeric.Decimal  `json:"spent"`
	Remaining      numeric.Decimal  `json:"remaining"`
	DailyAllowance numeric.Decimal  `json:"daily_allowance"`
	Category       *models.Category `json:"category,omitzero"`
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	filters, err := r.Query[Filters]()
	if err != nil {
		return web.Fail(err)
	}

	today := date.Today(r)
	currentMonth := today.Format("2006-01")
	selectedMonth := currentMonth
	monthStart, _ := date.Parse(selectedMonth + "-01")
	if filters.Month != "" {
		if parsed, err := date.Parse(filters.Month + "-01"); err == nil {
			selectedMonth = filters.Month
			monthStart = parsed
		}
	}
	monthEnd := monthStart.AddMonths(1).AddDays(-1)

	remainingDays := monthEnd.Day
	if selectedMonth == currentMonth {
		remainingDays = monthEnd.Day - today.Day + 1
	}
	if remainingDays < 1 {
		remainingDays = 1
	}

	budgets, err := model.Query[models.Budget]().
		WhereEq("user_id", user.ID).
		WhereEq("month", selectedMonth).
		With("category").
		OrderBy("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	expenses, err := model.Query[models.Expense]().
		WhereEq("user_id", user.ID).
		WhereBetween("spent_at", monthStart, monthEnd).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	categories, err := model.Query[models.Category]().
		WhereEq("user_id", user.ID).
		OrderBy("name").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	spentByCategory := make(map[int64]numeric.Decimal)
	for _, exp := range expenses {
		if exp.CategoryID != nil {
			spentByCategory[*exp.CategoryID] = spentByCategory[*exp.CategoryID].Add(exp.Amount)
		}
	}

	items := make([]BudgetItem, 0, len(budgets))
	var totalBudget, totalSpent numeric.Decimal
	for _, b := range budgets {
		spent := spentByCategory[b.CategoryID]
		remaining := b.Amount.Sub(spent)
		dailyPool := remaining
		if dailyPool.Sign() < 0 {
			dailyPool = numeric.Decimal{}
		}
		dailyAllowance := dailyPool.Div(numeric.FromInt(int64(remainingDays)), 0)

		items = append(items, BudgetItem{
			ID:             b.ID,
			CategoryID:     b.CategoryID,
			Month:          b.Month,
			Amount:         b.Amount,
			Spent:          spent,
			Remaining:      remaining,
			DailyAllowance: dailyAllowance,
			Category:       b.Category,
		})
		totalBudget = totalBudget.Add(b.Amount)
		totalSpent = totalSpent.Add(spent)
	}

	totalRemaining := totalBudget.Sub(totalSpent)
	overallDailyPool := totalRemaining
	if overallDailyPool.Sign() < 0 {
		overallDailyPool = numeric.Decimal{}
	}
	overallDailyAllowance := overallDailyPool.Div(numeric.FromInt(int64(remainingDays)), 0)

	return inertia.Render("Budgets/Index", inertia.Props{
		"budgets":               items,
		"categories":            categories,
		"selectedMonth":         selectedMonth,
		"remainingDays":         remainingDays,
		"overallDailyAllowance": overallDailyAllowance,
		"totalBudget":           totalBudget,
		"totalSpent":            totalSpent,
		"totalRemaining":        totalRemaining,
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[StoreBudget]()
	if err != nil {
		return web.Fail(err)
	}

	if _, err := date.Parse(form.Month + "-01"); err != nil {
		return web.Invalid("month", "Format bulan tidak valid.")
	}

	user := models.CurrentUser(r)

	ownsCategory, err := model.Query[models.Category]().
		WhereEq("id", form.CategoryID).
		WhereEq("user_id", user.ID).
		Exists(r)
	if err != nil {
		return web.Fail(err)
	}
	if !ownsCategory {
		return web.Invalid("category_id", "Kategori tidak ditemukan.")
	}

	duplicate, err := model.Query[models.Budget]().
		WhereEq("user_id", user.ID).
		WhereEq("category_id", form.CategoryID).
		WhereEq("month", form.Month).
		Exists(r)
	if err != nil {
		return web.Fail(err)
	}
	if duplicate {
		return web.Invalid("category_id", "Anggaran untuk kategori ini pada bulan tersebut sudah ada.")
	}

	budget := models.Budget{
		UserID:     user.ID,
		CategoryID: form.CategoryID,
		Month:      form.Month,
		Amount:     form.Amount,
	}
	if err := model.Create(r, &budget); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Anggaran berhasil ditambahkan.")

	return web.Back()
}

func Update(r *web.Request) *web.Response {
	budget, err := model.FromRoute[models.Budget](r, "budget")
	if err != nil {
		return web.Fail(err)
	}
	if budget.UserID != models.CurrentUser(r).ID {
		return web.Abort(http.StatusNotFound)
	}

	form, err := r.Validate[UpdateBudget]()
	if err != nil {
		return web.Fail(err)
	}

	budget.Amount = form.Amount
	if err := model.Save(r, &budget); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Anggaran berhasil diperbarui.")

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	budget, err := model.FromRoute[models.Budget](r, "budget")
	if err != nil {
		return web.Fail(err)
	}
	if budget.UserID != models.CurrentUser(r).ID {
		return web.Abort(http.StatusNotFound)
	}

	if err := model.Delete(r, &budget); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Anggaran berhasil dihapus.")

	return web.Back()
}
