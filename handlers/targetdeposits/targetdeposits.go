package targetdeposits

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

type Deposit struct {
	WalletID *int64          `json:"wallet_id"`
	Amount   numeric.Decimal `json:"amount"`
}

func (f *Deposit) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Amount, rule.Required, rule.Min(1)),
	)
}

func Store(r *web.Request) *web.Response {
	target, err := model.FromRoute[models.Target](r, "target")
	if err != nil {
		return web.Fail(err)
	}
	user := models.CurrentUser(r)
	if target.UserID != user.ID {
		return web.Abort(http.StatusNotFound)
	}

	form, err := r.Validate[Deposit]()
	if err != nil {
		return web.Fail(err)
	}

	if form.WalletID != nil {
		ownsWallet, err := model.Query[models.Wallet]().
			WhereEq("id", *form.WalletID).
			WhereEq("user_id", user.ID).
			Exists(r)
		if err != nil {
			return web.Fail(err)
		}
		if !ownsWallet {
			return web.Invalid("wallet_id", "Dompet tidak ditemukan.")
		}
	}

	if err := actions.DepositToTarget(r, &target, form.WalletID, form.Amount); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Tabungan target berhasil ditambahkan.")

	return web.Back()
}
