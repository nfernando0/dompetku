package targets

import (
	"net/http"

	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/numeric"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

type SaveTarget struct {
	Name          string          `json:"name"`
	Currency      string          `json:"currency"`
	TargetAmount  numeric.Decimal `json:"target_amount"`
	CurrentAmount numeric.Decimal `json:"current_amount"`
	Deadline      *date.Date      `json:"deadline"`
	Color         string          `json:"color"`
}

func (f *SaveTarget) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(150)),
		rule.Field(&f.Currency, rule.In(actions.SupportedCurrencies...)),
		rule.Field(&f.TargetAmount, rule.Required, rule.Min(1)),
		rule.Field(&f.CurrentAmount, rule.Min(0)),
		rule.Field(&f.Color, rule.Required, rule.In("emerald", "blue", "amber", "violet", "rose", "pink", "slate")),
	)
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	targets, err := model.Query[models.Target]().
		WhereEq("user_id", user.ID).
		OrderByDesc("id").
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

	rates := actions.ExchangeRatesToIDR(r)
	var totalTargetAmount, totalSavedAmount numeric.Decimal
	completedCount := 0
	for _, t := range targets {
		rate := rates[t.Currency]
		if rate.Sign() <= 0 {
			rate = numeric.FromInt(1)
		}
		totalTargetAmount = totalTargetAmount.Add(t.TargetAmount.Mul(rate).Round(2))
		totalSavedAmount = totalSavedAmount.Add(t.CurrentAmount.Mul(rate).Round(2))
		if t.CurrentAmount.Cmp(t.TargetAmount) >= 0 {
			completedCount++
		}
	}

	return inertia.Render("Targets/Index", inertia.Props{
		"targets":           targets,
		"wallets":           wallets,
		"rates":             rates,
		"totalTargetAmount": totalTargetAmount,
		"totalSavedAmount":  totalSavedAmount,
		"completedCount":    completedCount,
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[SaveTarget]()
	if err != nil {
		return web.Fail(err)
	}

	currency := form.Currency
	if currency == "" {
		currency = "IDR"
	}

	target := models.Target{
		UserID:        models.CurrentUser(r).ID,
		Name:          form.Name,
		Currency:      currency,
		TargetAmount:  form.TargetAmount,
		CurrentAmount: form.CurrentAmount,
		Deadline:      form.Deadline,
		Color:         form.Color,
	}
	if err := model.Create(r, &target); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Target berhasil ditambahkan.")

	return web.Back()
}

func Update(r *web.Request) *web.Response {
	target, err := model.FromRoute[models.Target](r, "target")
	if err != nil {
		return web.Fail(err)
	}
	if target.UserID != models.CurrentUser(r).ID {
		return web.Abort(http.StatusNotFound)
	}

	form, err := r.Validate[SaveTarget]()
	if err != nil {
		return web.Fail(err)
	}

	currency := form.Currency
	if currency == "" {
		currency = "IDR"
	}

	target.Name = form.Name
	target.Currency = currency
	target.TargetAmount = form.TargetAmount
	target.CurrentAmount = form.CurrentAmount
	target.Deadline = form.Deadline
	target.Color = form.Color
	if err := model.Save(r, &target); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Target berhasil diperbarui.")

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	target, err := model.FromRoute[models.Target](r, "target")
	if err != nil {
		return web.Fail(err)
	}
	if target.UserID != models.CurrentUser(r).ID {
		return web.Abort(http.StatusNotFound)
	}

	if err := model.Delete(r, &target); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Target berhasil dihapus.")

	return web.Back()
}
