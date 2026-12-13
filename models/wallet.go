package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/numeric"
)

type Wallet struct {
	ID        int64           `json:"id"`
	UserID    int64           `json:"user_id"`
	Name      string          `json:"name"`
	Balance   numeric.Decimal `json:"balance"`
	Color     string          `json:"color" db:",default"`
	CreatedAt time.Time       `json:"created_at"`
	UpdatedAt time.Time       `json:"updated_at"`

	User          *User     `json:"user,omitzero" model:"belongs_to"`
	Expenses      []Expense `json:"expenses,omitzero" model:"has_many"`
	ExpensesCount *int      `json:"expenses_count,omitzero" model:"count"`
}

func ManageWallet(wallet *Wallet) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == wallet.UserID)
	}
}
