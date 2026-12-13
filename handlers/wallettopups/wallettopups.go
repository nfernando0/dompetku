package wallettopups

import (
	"net/http"

	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/numeric"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

type TopUp struct {
	Amount numeric.Decimal `json:"amount"`
}

func (f *TopUp) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Amount, rule.Required, rule.Min(1)),
	)
}

func Store(r *web.Request) *web.Response {
	wallet, err := model.FromRoute[models.Wallet](r, "wallet")
	if err != nil {
		return web.Fail(err)
	}
	if wallet.UserID != models.CurrentUser(r).ID {
		return web.Abort(http.StatusNotFound)
	}

	form, err := r.Validate[TopUp]()
	if err != nil {
		return web.Fail(err)
	}

	if err := actions.TopUpWallet(r, &wallet, form.Amount); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Saldo dompet berhasil ditambahkan.")

	return web.Back()
}
