package actions

import (
	"context"
	"fmt"

	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/numeric"

	"app/models"
)

func DepositToTarget(
	ctx context.Context,
	target *models.Target,
	walletID *int64,
	amount numeric.Decimal,
) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		freshTarget, err := model.Find[models.Target](ctx, target.ID)
		if err != nil {
			return fmt.Errorf("loading target: %w", err)
		}

		if walletID != nil {
			wallet, err := model.Find[models.Wallet](ctx, *walletID)
			if err != nil {
				return fmt.Errorf("loading wallet: %w", err)
			}

			idrAmount := amount
			if freshTarget.Currency != "" && freshTarget.Currency != "IDR" {
				idrAmount = amount.Mul(RateToIDR(ctx, freshTarget.Currency)).Round(2)
			}

			wallet.Balance = wallet.Balance.Sub(idrAmount)
			if err := model.Save(ctx, &wallet); err != nil {
				return fmt.Errorf("deducting wallet balance: %w", err)
			}
		}

		freshTarget.CurrentAmount = freshTarget.CurrentAmount.Add(amount)
		if err := model.Save(ctx, &freshTarget); err != nil {
			return fmt.Errorf("updating target amount: %w", err)
		}

		return nil
	})
}
