package wallets

import (
	"net/http"

	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/numeric"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type StoreWallet struct {
	Name    string          `json:"name"`
	Balance numeric.Decimal `json:"balance"`
	Color   string          `json:"color"`
}

func (f *StoreWallet) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Balance, rule.Required, rule.Min(0)),
		rule.Field(&f.Color, rule.Required, rule.In("emerald", "blue", "amber", "violet", "rose", "slate")),
	)
}

type UpdateWallet struct {
	Name    string          `json:"name"`
	Balance numeric.Decimal `json:"balance"`
	Color   string          `json:"color"`
}

func (f *UpdateWallet) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Balance, rule.Required),
		rule.Field(&f.Color, rule.Required, rule.In("emerald", "blue", "amber", "violet", "rose", "slate")),
	)
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	wallets, err := model.Query[models.Wallet]().
		WhereEq("user_id", user.ID).
		WithCount("expenses").
		OrderBy("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	var totalBalance numeric.Decimal
	for _, w := range wallets {
		totalBalance = totalBalance.Add(w.Balance)
	}

	return inertia.Render("Wallets/Index", inertia.Props{
		"wallets":      wallets,
		"totalBalance": totalBalance,
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[StoreWallet]()
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	wallet := models.Wallet{
		UserID:  user.ID,
		Name:    form.Name,
		Balance: form.Balance,
		Color:   form.Color,
	}
	if err := model.Create(r, &wallet); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Dompet berhasil ditambahkan.")

	return web.Back()
}

func Update(r *web.Request) *web.Response {
	wallet, err := model.FromRoute[models.Wallet](r, "wallet")
	if err != nil {
		return web.Fail(err)
	}
	if wallet.UserID != models.CurrentUser(r).ID {
		return web.Abort(http.StatusNotFound)
	}

	form, err := r.Validate[UpdateWallet]()
	if err != nil {
		return web.Fail(err)
	}

	wallet.Name = form.Name
	wallet.Balance = form.Balance
	wallet.Color = form.Color
	if err := model.Save(r, &wallet); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Dompet berhasil diperbarui.")

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	wallet, err := model.FromRoute[models.Wallet](r, "wallet")
	if err != nil {
		return web.Fail(err)
	}
	if wallet.UserID != models.CurrentUser(r).ID {
		return web.Abort(http.StatusNotFound)
	}

	if err := model.Delete(r, &wallet); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Dompet berhasil dihapus.")

	return web.Back()
}
