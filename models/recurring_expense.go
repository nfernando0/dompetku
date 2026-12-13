package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/numeric"
)

const (
	FrequencyWeekly  = "weekly"
	FrequencyMonthly = "monthly"
)

type RecurringExpense struct {
	ID         int64           `json:"id"`
	UserID     int64           `json:"user_id"`
	WalletID   int64           `json:"wallet_id"`
	CategoryID *int64          `json:"category_id"`
	Title      string          `json:"title"`
	Amount     numeric.Decimal `json:"amount"`
	Frequency  string          `json:"frequency"`
	NextRunAt  date.Date       `json:"next_run_at"`
	IsActive   bool            `json:"is_active" db:",default"`
	CreatedAt  time.Time       `json:"created_at"`
	UpdatedAt  time.Time       `json:"updated_at"`

	User     *User     `json:"user,omitzero" model:"belongs_to"`
	Wallet   *Wallet   `json:"wallet,omitzero" model:"belongs_to"`
	Category *Category `json:"category,omitzero" model:"belongs_to"`
}

func ManageRecurringExpense(recurring *RecurringExpense) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == recurring.UserID)
	}
}
