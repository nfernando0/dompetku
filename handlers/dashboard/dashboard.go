package dashboard

import (
	"sort"

	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/numeric"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

type CategorySummary struct {
	ID    int64           `json:"id"`
	Name  string          `json:"name"`
	Color string          `json:"color"`
	Total numeric.Decimal `json:"total"`
	Count int             `json:"count"`
}

type MonthlyTrendPoint struct {
	Month   string          `json:"month"`
	Label   string          `json:"label"`
	Income  numeric.Decimal `json:"income"`
	Expense numeric.Decimal `json:"expense"`
}

type BudgetAlert struct {
	CategoryID   int64           `json:"category_id"`
	CategoryName string          `json:"category_name"`
	Color        string          `json:"color"`
	BudgetAmount numeric.Decimal `json:"budget_amount"`
	SpentAmount  numeric.Decimal `json:"spent_amount"`
	Percentage   int             `json:"percentage"`
	IsOver       bool            `json:"is_over"`
}

type DailyAnalysis struct {
	DailyAllowance     numeric.Decimal `json:"daily_allowance"`
	DailyActualAverage numeric.Decimal `json:"daily_actual_average"`
	TodaySpent         numeric.Decimal `json:"today_spent"`
	RemainingDays      int             `json:"remaining_days"`
	DaysElapsed        int             `json:"days_elapsed"`
	BasedOn            string          `json:"based_on"`
	IsOverDailyPace    bool            `json:"is_over_daily_pace"`
}

func Show(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	wallets, err := model.Query[models.Wallet]().
		WhereEq("user_id", user.ID).
		OrderBy("id").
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

	today := date.Today(r)
	monthStart, _ := date.Parse(today.Format("2006-01") + "-01")
	monthEnd := monthStart.AddMonths(1).AddDays(-1)

	monthlyExpenses, err := model.Query[models.Expense]().
		WhereEq("user_id", user.ID).
		WhereBetween("spent_at", monthStart, monthEnd).
		With("category").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	recentExpenses, err := model.Query[models.Expense]().
		WhereEq("user_id", user.ID).
		With("wallet", "category").
		OrderByDesc("spent_at").
		OrderByDesc("id").
		Limit(8).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	budgets, err := model.Query[models.Budget]().
		WhereEq("user_id", user.ID).
		WhereEq("month", today.Format("2006-01")).
		With("category").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	trendStart := monthStart.AddMonths(-5)
	trendExpenses, err := model.Query[models.Expense]().
		WhereEq("user_id", user.ID).
		WhereBetween("spent_at", trendStart, monthEnd).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	trendIncomes, err := model.Query[models.Income]().
		WhereEq("user_id", user.ID).
		WhereBetween("received_at", trendStart, monthEnd).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	targets, err := model.Query[models.Target]().
		WhereEq("user_id", user.ID).
		OrderByDesc("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	var totalBalance numeric.Decimal
	for _, w := range wallets {
		totalBalance = totalBalance.Add(w.Balance)
	}

	var monthlySpent, todaySpent numeric.Decimal
	byCategory := make(map[int64]*CategorySummary)
	for _, exp := range monthlyExpenses {
		monthlySpent = monthlySpent.Add(exp.Amount)
		if exp.SpentAt == today {
			todaySpent = todaySpent.Add(exp.Amount)
		}

		var catID int64
		catName := "Tanpa Kategori"
		catColor := "slate"
		if exp.Category != nil {
			catID = exp.Category.ID
			catName = exp.Category.Name
			catColor = exp.Category.Color
		}

		summary, ok := byCategory[catID]
		if !ok {
			summary = &CategorySummary{
				ID:    catID,
				Name:  catName,
				Color: catColor,
			}
			byCategory[catID] = summary
		}
		summary.Total = summary.Total.Add(exp.Amount)
		summary.Count++
	}

	categoryBreakdown := make([]CategorySummary, 0, len(byCategory))
	for _, summary := range byCategory {
		categoryBreakdown = append(categoryBreakdown, *summary)
	}
	sort.Slice(categoryBreakdown, func(i, j int) bool {
		return categoryBreakdown[i].Total.Cmp(categoryBreakdown[j].Total) > 0
	})

	var totalBudget, budgetedSpent numeric.Decimal
	budgetAlerts := make([]BudgetAlert, 0)
	for _, b := range budgets {
		totalBudget = totalBudget.Add(b.Amount)
		summary, ok := byCategory[b.CategoryID]
		if ok {
			budgetedSpent = budgetedSpent.Add(summary.Total)
		}

		var spentAmt numeric.Decimal
		if ok {
			spentAmt = summary.Total
		}
		if b.Amount.Sign() > 0 {
			pct := int(spentAmt.Mul(numeric.FromInt(100)).Div(b.Amount, 0).Float64())
			if pct >= 80 {
				catName := "Kategori"
				catColor := "slate"
				if b.Category != nil {
					catName = b.Category.Name
					catColor = b.Category.Color
				}
				budgetAlerts = append(budgetAlerts, BudgetAlert{
					CategoryID:   b.CategoryID,
					CategoryName: catName,
					Color:        catColor,
					BudgetAmount: b.Amount,
					SpentAmount:  spentAmt,
					Percentage:   pct,
					IsOver:       spentAmt.Cmp(b.Amount) > 0,
				})
			}
		}
	}

	trendMap := make(map[string]*MonthlyTrendPoint, 6)
	trendOrder := make([]string, 0, 6)
	for i := 5; i >= 0; i-- {
		m := monthStart.AddMonths(-i)
		key := m.Format("2006-01")
		trendOrder = append(trendOrder, key)
		trendMap[key] = &MonthlyTrendPoint{
			Month: key,
			Label: m.Format("Jan 06"),
		}
	}
	for _, exp := range trendExpenses {
		key := exp.SpentAt.Format("2006-01")
		if pt, ok := trendMap[key]; ok {
			pt.Expense = pt.Expense.Add(exp.Amount)
		}
	}
	var monthlyIncome numeric.Decimal
	currentMonthKey := today.Format("2006-01")
	for _, inc := range trendIncomes {
		key := inc.ReceivedAt.Format("2006-01")
		if pt, ok := trendMap[key]; ok {
			pt.Income = pt.Income.Add(inc.Amount)
		}
		if key == currentMonthKey {
			monthlyIncome = monthlyIncome.Add(inc.Amount)
		}
	}
	monthlyTrend := make([]MonthlyTrendPoint, 0, 6)
	for _, key := range trendOrder {
		monthlyTrend = append(monthlyTrend, *trendMap[key])
	}

	remainingDays := monthEnd.Day - today.Day + 1
	if remainingDays < 1 {
		remainingDays = 1
	}
	daysElapsed := today.Day
	if daysElapsed < 1 {
		daysElapsed = 1
	}

	basedOn := "balance"
	allowancePool := totalBalance
	if totalBudget.Sign() > 0 {
		basedOn = "budget"
		allowancePool = totalBudget.Sub(budgetedSpent)
	}
	if allowancePool.Sign() < 0 {
		allowancePool = numeric.Decimal{}
	}

	dailyAllowance := allowancePool.Div(numeric.FromInt(int64(remainingDays)), 0)
	dailyActualAverage := monthlySpent.Div(numeric.FromInt(int64(daysElapsed)), 0)
	isOverDailyPace := dailyAllowance.Sign() > 0 && todaySpent.Cmp(dailyAllowance) > 0

	dailyAnalysis := DailyAnalysis{
		DailyAllowance:     dailyAllowance,
		DailyActualAverage: dailyActualAverage,
		TodaySpent:         todaySpent,
		RemainingDays:      remainingDays,
		DaysElapsed:        daysElapsed,
		BasedOn:            basedOn,
		IsOverDailyPace:    isOverDailyPace,
	}

	var totalTargetSaved numeric.Decimal
	completedTargets := 0
	for _, t := range targets {
		totalTargetSaved = totalTargetSaved.Add(t.CurrentAmount)
		if t.CurrentAmount.Cmp(t.TargetAmount) >= 0 && t.TargetAmount.Sign() > 0 {
			completedTargets++
		}
	}

	activeTargets := targets
	if len(activeTargets) > 3 {
		activeTargets = activeTargets[:3]
	}

	return inertia.Render("Dashboard", inertia.Props{
		"wallets":           wallets,
		"categories":        categories,
		"recentExpenses":    recentExpenses,
		"totalBalance":      totalBalance,
		"monthlySpent":      monthlySpent,
		"monthlyIncome":     monthlyIncome,
		"monthlyCount":      len(monthlyExpenses),
		"categoryBreakdown": categoryBreakdown,
		"monthlyTrend":      monthlyTrend,
		"budgetAlerts":      budgetAlerts,
		"dailyAnalysis":     dailyAnalysis,
		"totalBudget":       totalBudget,
		"budgetedSpent":     budgetedSpent,
		"budgetCount":       len(budgets),
		"targets":           activeTargets,
		"totalTargetCount":  len(targets),
		"completedTargets":  completedTargets,
		"totalTargetSaved":  totalTargetSaved,
		"rates":             actions.ExchangeRatesToIDR(r),
		"today":             today.String(),
		"currentMonth":      today.Format("2006-01"),
	})
}
