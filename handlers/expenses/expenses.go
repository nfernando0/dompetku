package expenses

import (
	"net/http"
	"strings"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/numeric"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

type Filters struct {
	Search     string `json:"search"`
	WalletID   int64  `json:"wallet_id"`
	CategoryID int64  `json:"category_id"`
	Month      string `json:"month"`
}

type SaveExpense struct {
	WalletID   int64           `json:"wallet_id"`
	CategoryID *int64          `json:"category_id"`
	Title      string          `json:"title"`
	Notes      *string         `json:"notes"`
	Currency   string          `json:"currency"`
	Amount     numeric.Decimal `json:"amount"`
	SpentAt    date.Date       `json:"spent_at"`
}

func (f *SaveExpense) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.WalletID, rule.Required),
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Notes, rule.Max(1000)),
		rule.Field(&f.Currency, rule.In(actions.SupportedCurrencies...)),
		rule.Field(&f.Amount, rule.Required, rule.Min(1)),
		rule.Field(&f.SpentAt, rule.Required),
	)
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	filters, err := r.Query[Filters]()
	if err != nil {
		return web.Fail(err)
	}

	query := model.Query[models.Expense]().
		WhereEq("user_id", user.ID).
		With("wallet", "category").
		OrderByDesc("spent_at").
		OrderByDesc("id")

	if search := strings.TrimSpace(filters.Search); search != "" {
		query = query.WhereLike("title", "%"+search+"%", false)
	}
	if filters.WalletID > 0 {
		query = query.WhereEq("wallet_id", filters.WalletID)
	}
	if filters.CategoryID > 0 {
		query = query.WhereEq("category_id", filters.CategoryID)
	}
	if filters.Month != "" {
		if monthStart, err := date.Parse(filters.Month + "-01"); err == nil {
			monthEnd := monthStart.AddMonths(1).AddDays(-1)
			query = query.WhereBetween("spent_at", monthStart, monthEnd)
		}
	}

	expenses, err := query.Get(r)
	if err != nil {
		return web.Fail(err)
	}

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

	var filteredTotal numeric.Decimal
	for _, exp := range expenses {
		filteredTotal = filteredTotal.Add(exp.Amount)
	}

	return inertia.Render("Expenses/Index", inertia.Props{
		"expenses":      expenses,
		"wallets":       wallets,
		"categories":    categories,
		"filters":       filters,
		"filteredTotal": filteredTotal,
		"rates":         actions.ExchangeRatesToIDR(r),
		"today":         date.Today(r).String(),
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[SaveExpense]()
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)

	wallet, err := findUserWallet(r, user.ID, form.WalletID)
	if err != nil {
		return web.Fail(err)
	}
	if wallet == nil {
		return web.Invalid("wallet_id", "Dompet tidak ditemukan.")
	}

	if form.CategoryID != nil {
		ok, err := userOwnsCategory(r, user.ID, *form.CategoryID)
		if err != nil {
			return web.Fail(err)
		}
		if !ok {
			return web.Invalid("category_id", "Kategori tidak ditemukan.")
		}
	}

	if _, err := actions.RecordExpenseWithCurrency(r, user, wallet, form.CategoryID, form.Title, form.Notes, form.Amount, form.Currency, form.SpentAt); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Pengeluaran berhasil dicatat.")

	return web.Back()
}

func Update(r *web.Request) *web.Response {
	expense, err := model.FromRoute[models.Expense](r, "expense")
	if err != nil {
		return web.Fail(err)
	}
	user := models.CurrentUser(r)
	if expense.UserID != user.ID {
		return web.Abort(http.StatusNotFound)
	}

	form, err := r.Validate[SaveExpense]()
	if err != nil {
		return web.Fail(err)
	}

	wallet, err := findUserWallet(r, user.ID, form.WalletID)
	if err != nil {
		return web.Fail(err)
	}
	if wallet == nil {
		return web.Invalid("wallet_id", "Dompet tidak ditemukan.")
	}

	if form.CategoryID != nil {
		ok, err := userOwnsCategory(r, user.ID, *form.CategoryID)
		if err != nil {
			return web.Fail(err)
		}
		if !ok {
			return web.Invalid("category_id", "Kategori tidak ditemukan.")
		}
	}

	if err := actions.UpdateExpenseWithCurrency(r, &expense, wallet, form.CategoryID, form.Title, form.Notes, form.Amount, form.Currency, form.SpentAt); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Pengeluaran berhasil diperbarui.")

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	expense, err := model.FromRoute[models.Expense](r, "expense")
	if err != nil {
		return web.Fail(err)
	}
	if expense.UserID != models.CurrentUser(r).ID {
		return web.Abort(http.StatusNotFound)
	}

	if err := actions.DeleteExpense(r, &expense); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Pengeluaran berhasil dihapus & saldo dikembalikan.")

	return web.Back()
}

func findUserWallet(r *web.Request, userID, walletID int64) (*models.Wallet, error) {
	wallet, err := model.Query[models.Wallet]().
		WhereEq("id", walletID).
		WhereEq("user_id", userID).
		First(r)
	if db.IsNotFound(err) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}

	return &wallet, nil
}

func userOwnsCategory(r *web.Request, userID, categoryID int64) (bool, error) {
	return model.Query[models.Category]().
		WhereEq("id", categoryID).
		WhereEq("user_id", userID).
		Exists(r)
}
