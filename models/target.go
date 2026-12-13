package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/numeric"
)

type Target struct {
	ID            int64           `json:"id"`
	UserID        int64           `json:"user_id"`
	Name          string          `json:"name"`
	Currency      string          `json:"currency" db:",default"`
	TargetAmount  numeric.Decimal `json:"target_amount"`
	CurrentAmount numeric.Decimal `json:"current_amount" db:",default"`
	Deadline      *date.Date      `json:"deadline"`
	Color         string          `json:"color" db:",default"`
	CreatedAt     time.Time       `json:"created_at"`
	UpdatedAt     time.Time       `json:"updated_at"`

	User *User `json:"user,omitzero" model:"belongs_to"`
}

func ManageTarget(target *Target) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == target.UserID)
	}
}
