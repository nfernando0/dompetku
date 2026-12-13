package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/numeric"
)

type Budget struct {
	ID         int64           `json:"id"`
	UserID     int64           `json:"user_id"`
	CategoryID int64           `json:"category_id"`
	Month      string          `json:"month"`
	Amount     numeric.Decimal `json:"amount"`
	CreatedAt  time.Time       `json:"created_at"`
	UpdatedAt  time.Time       `json:"updated_at"`

	User     *User     `json:"user,omitzero" model:"belongs_to"`
	Category *Category `json:"category,omitzero" model:"belongs_to"`
}

func ManageBudget(budget *Budget) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == budget.UserID)
	}
}
