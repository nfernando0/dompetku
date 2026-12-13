package incomes

import (
	"net/http"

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
	WalletID int64  `json:"wallet_id"`
	Month    string `json:"month"`
}

type StoreIncome struct {
	WalletID   int64           `json:"wallet_id"`
	Source     string          `json:"source"`
	Title      string          `json:"title"`
	Notes      *string         `json:"notes"`
	Amount     numeric.Decimal `json:"amount"`
	ReceivedAt date.Date       `json:"received_at"`
}

func (f *StoreIncome) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.WalletID, rule.Required),
		rule.Field(&f.Source, rule.Required, rule.Max(100)),
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Notes, rule.Max(1000)),
		rule.Field(&f.Amount, rule.Required, rule.Min(1)),
		rule.Field(&f.ReceivedAt, rule.Required),
	)
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	filters, err := r.Query[Filters]()
	if err != nil {
		return web.Fail(err)
	}

	query := model.Query[models.Income]().
		WhereEq("user_id", user.ID).
		With("wallet").
		OrderByDesc("received_at").
		OrderByDesc("id")

	if filters.WalletID > 0 {
		query = query.WhereEq("wallet_id", filters.WalletID)
	}
	if filters.Month != "" {
		if monthStart, err := date.Parse(filters.Month + "-01"); err == nil {
			monthEnd := monthStart.AddMonths(1).AddDays(-1)
			query = query.WhereBetween("received_at", monthStart, monthEnd)
		}
	}

	incomes, err := query.Get(r)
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

	var totalIncome numeric.Decimal
	for _, inc := range incomes {
		totalIncome = totalIncome.Add(inc.Amount)
	}

	return inertia.Render("Incomes/Index", inertia.Props{
		"incomes":     incomes,
		"wallets":     wallets,
		"filters":     filters,
		"totalIncome": totalIncome,
		"today":       date.Today(r).String(),
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[StoreIncome]()
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	wallet, err := model.Query[models.Wallet]().
		WhereEq("id", form.WalletID).
		WhereEq("user_id", user.ID).
		First(r)
	if db.IsNotFound(err) {
		return web.Invalid("wallet_id", "Dompet tidak ditemukan.")
	}
	if err != nil {
		return web.Fail(err)
	}

	if _, err := actions.RecordIncome(r, user, &wallet, form.Source, form.Title, form.Notes, form.Amount, form.ReceivedAt); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Pemasukan berhasil dicatat.")

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	income, err := model.FromRoute[models.Income](r, "income")
	if err != nil {
		return web.Fail(err)
	}
	if income.UserID != models.CurrentUser(r).ID {
		return web.Abort(http.StatusNotFound)
	}

	if err := actions.DeleteIncome(r, &income); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Pemasukan berhasil dihapus & saldo dompet disesuaikan.")

	return web.Back()
}
