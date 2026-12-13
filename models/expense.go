package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/numeric"
)

type Expense struct {
	ID             int64            `json:"id"`
	UserID         int64            `json:"user_id"`
	WalletID       int64            `json:"wallet_id"`
	CategoryID     *int64           `json:"category_id"`
	Title          string           `json:"title"`
	Notes          *string          `json:"notes"`
	Currency       string           `json:"currency" db:",default"`
	OriginalAmount *numeric.Decimal `json:"original_amount"`
	ExchangeRate   numeric.Decimal  `json:"exchange_rate" db:",default"`
	Amount         numeric.Decimal  `json:"amount"`
	SpentAt        date.Date        `json:"spent_at"`
	CreatedAt      time.Time        `json:"created_at"`
	UpdatedAt      time.Time        `json:"updated_at"`

	User     *User     `json:"user,omitzero" model:"belongs_to"`
	Wallet   *Wallet   `json:"wallet,omitzero" model:"belongs_to"`
	Category *Category `json:"category,omitzero" model:"belongs_to"`
}

func ManageExpense(expense *Expense) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == expense.UserID)
	}
}
