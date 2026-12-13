package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/numeric"
)

type Income struct {
	ID         int64           `json:"id"`
	UserID     int64           `json:"user_id"`
	WalletID   int64           `json:"wallet_id"`
	Source     string          `json:"source"`
	Title      string          `json:"title"`
	Notes      *string         `json:"notes"`
	Amount     numeric.Decimal `json:"amount"`
	ReceivedAt date.Date       `json:"received_at"`
	CreatedAt  time.Time       `json:"created_at"`
	UpdatedAt  time.Time       `json:"updated_at"`

	User   *User   `json:"user,omitzero" model:"belongs_to"`
	Wallet *Wallet `json:"wallet,omitzero" model:"belongs_to"`
}

func ManageIncome(income *Income) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == income.UserID)
	}
}
