package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/numeric"
)

type WalletTransfer struct {
	ID            int64           `json:"id"`
	UserID        int64           `json:"user_id"`
	FromWalletID  int64           `json:"from_wallet_id"`
	ToWalletID    int64           `json:"to_wallet_id"`
	Amount        numeric.Decimal `json:"amount"`
	Notes         *string         `json:"notes"`
	TransferredAt date.Date       `json:"transferred_at"`
	CreatedAt     time.Time       `json:"created_at"`
	UpdatedAt     time.Time       `json:"updated_at"`

	User       *User   `json:"user,omitzero" model:"belongs_to"`
	FromWallet *Wallet `json:"from_wallet,omitzero" model:"belongs_to"`
	ToWallet   *Wallet `json:"to_wallet,omitzero" model:"belongs_to"`
}

func ManageWalletTransfer(transfer *WalletTransfer) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == transfer.UserID)
	}
}
