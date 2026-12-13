package wallettransfers

import (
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

type StoreTransfer struct {
	FromWalletID  int64           `json:"from_wallet_id"`
	ToWalletID    int64           `json:"to_wallet_id"`
	Amount        numeric.Decimal `json:"amount"`
	Notes         *string         `json:"notes"`
	TransferredAt date.Date       `json:"transferred_at"`
}

func (f *StoreTransfer) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.FromWalletID, rule.Required),
		rule.Field(&f.ToWalletID, rule.Required),
		rule.Field(&f.Amount, rule.Required, rule.Min(1)),
		rule.Field(&f.Notes, rule.Max(1000)),
		rule.Field(&f.TransferredAt, rule.Required),
	)
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	transfers, err := model.Query[models.WalletTransfer]().
		WhereEq("user_id", user.ID).
		With("from_wallet", "to_wallet").
		OrderByDesc("transferred_at").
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

	return inertia.Render("Transfers/Index", inertia.Props{
		"transfers": transfers,
		"wallets":   wallets,
		"today":     date.Today(r).String(),
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[StoreTransfer]()
	if err != nil {
		return web.Fail(err)
	}

	if form.FromWalletID == form.ToWalletID {
		return web.Invalid("to_wallet_id", "Dompet tujuan harus berbeda dari dompet asal.")
	}

	user := models.CurrentUser(r)

	fromWallet, err := findOwnedWallet(r, user.ID, form.FromWalletID)
	if err != nil {
		return web.Fail(err)
	}
	if fromWallet == nil {
		return web.Invalid("from_wallet_id", "Dompet asal tidak ditemukan.")
	}

	toWallet, err := findOwnedWallet(r, user.ID, form.ToWalletID)
	if err != nil {
		return web.Fail(err)
	}
	if toWallet == nil {
		return web.Invalid("to_wallet_id", "Dompet tujuan tidak ditemukan.")
	}

	if _, err := actions.TransferBetweenWallets(r, user, fromWallet, toWallet, form.Amount, form.Notes, form.TransferredAt); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Transfer antar dompet berhasil.")

	return web.Back()
}

func findOwnedWallet(r *web.Request, userID, walletID int64) (*models.Wallet, error) {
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
