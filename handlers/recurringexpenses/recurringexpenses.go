package recurringexpenses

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

type SaveRecurring struct {
	WalletID   int64           `json:"wallet_id"`
	CategoryID *int64          `json:"category_id"`
	Title      string          `json:"title"`
	Amount     numeric.Decimal `json:"amount"`
	Frequency  string          `json:"frequency"`
	NextRunAt  date.Date       `json:"next_run_at"`
	IsActive   bool            `json:"is_active"`
}

func (f *SaveRecurring) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.WalletID, rule.Required),
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Amount, rule.Required, rule.Min(1)),
		rule.Field(&f.Frequency, rule.Required, rule.In(models.FrequencyMonthly, models.FrequencyWeekly)),
		rule.Field(&f.NextRunAt, rule.Required),
	)
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	items, err := model.Query[models.RecurringExpense]().
		WhereEq("user_id", user.ID).
		With("wallet", "category").
		OrderBy("next_run_at").
		OrderBy("id").
		Get(r)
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

	return inertia.Render("Recurring/Index", inertia.Props{
		"items":      items,
		"wallets":    wallets,
		"categories": categories,
		"today":      date.Today(r).String(),
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[SaveRecurring]()
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)

	ownsWallet, err := model.Query[models.Wallet]().
		WhereEq("id", form.WalletID).
		WhereEq("user_id", user.ID).
		Exists(r)
	if err != nil {
		return web.Fail(err)
	}
	if !ownsWallet {
		return web.Invalid("wallet_id", "Dompet tidak ditemukan.")
	}

	if form.CategoryID != nil {
		ownsCat, err := model.Query[models.Category]().
			WhereEq("id", *form.CategoryID).
			WhereEq("user_id", user.ID).
			Exists(r)
		if err != nil {
			return web.Fail(err)
		}
		if !ownsCat {
			return web.Invalid("category_id", "Kategori tidak ditemukan.")
		}
	}

	item := models.RecurringExpense{
		UserID:     user.ID,
		WalletID:   form.WalletID,
		CategoryID: form.CategoryID,
		Title:      form.Title,
		Amount:     form.Amount,
		Frequency:  form.Frequency,
		NextRunAt:  form.NextRunAt,
		IsActive:   true,
	}
	if err := model.Create(r, &item); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Tagihan rutin berhasil ditambahkan.")

	return web.Back()
}

func Update(r *web.Request) *web.Response {
	item, err := model.FromRoute[models.RecurringExpense](r, "recurring")
	if err != nil {
		return web.Fail(err)
	}
	user := models.CurrentUser(r)
	if item.UserID != user.ID {
		return web.Abort(http.StatusNotFound)
	}

	form, err := r.Validate[SaveRecurring]()
	if err != nil {
		return web.Fail(err)
	}

	ownsWallet, err := model.Query[models.Wallet]().
		WhereEq("id", form.WalletID).
		WhereEq("user_id", user.ID).
		Exists(r)
	if err != nil {
		return web.Fail(err)
	}
	if !ownsWallet {
		return web.Invalid("wallet_id", "Dompet tidak ditemukan.")
	}

	item.WalletID = form.WalletID
	item.CategoryID = form.CategoryID
	item.Title = form.Title
	item.Amount = form.Amount
	item.Frequency = form.Frequency
	item.NextRunAt = form.NextRunAt
	item.IsActive = form.IsActive
	if err := model.Save(r, &item); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Tagihan rutin berhasil diperbarui.")

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	item, err := model.FromRoute[models.RecurringExpense](r, "recurring")
	if err != nil {
		return web.Fail(err)
	}
	if item.UserID != models.CurrentUser(r).ID {
		return web.Abort(http.StatusNotFound)
	}

	if err := model.Delete(r, &item); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Tagihan rutin berhasil dihapus.")

	return web.Back()
}
