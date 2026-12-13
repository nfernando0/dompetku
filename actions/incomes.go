package actions

import (
	"context"
	"fmt"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/numeric"

	"app/models"
)

func RecordIncome(
	ctx context.Context,
	user *models.User,
	wallet *models.Wallet,
	source string,
	title string,
	notes *string,
	amount numeric.Decimal,
	receivedAt date.Date,
) (models.Income, error) {
	return db.TransactionValue(ctx, func(ctx context.Context) (models.Income, error) {
		freshWallet, err := model.Find[models.Wallet](ctx, wallet.ID)
		if err != nil {
			return models.Income{}, fmt.Errorf("loading wallet: %w", err)
		}

		freshWallet.Balance = freshWallet.Balance.Add(amount)
		if err := model.Save(ctx, &freshWallet); err != nil {
			return models.Income{}, fmt.Errorf("updating wallet balance: %w", err)
		}

		income := models.Income{
			UserID:     user.ID,
			WalletID:   freshWallet.ID,
			Source:     source,
			Title:      title,
			Notes:      notes,
			Amount:     amount,
			ReceivedAt: receivedAt,
		}
		if err := model.Create(ctx, &income); err != nil {
			return models.Income{}, fmt.Errorf("creating income: %w", err)
		}

		return income, nil
	})
}

func DeleteIncome(ctx context.Context, income *models.Income) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		wallet, err := model.Find[models.Wallet](ctx, income.WalletID)
		if err != nil {
			return fmt.Errorf("loading wallet: %w", err)
		}

		wallet.Balance = wallet.Balance.Sub(income.Amount)
		if err := model.Save(ctx, &wallet); err != nil {
			return fmt.Errorf("reverting wallet balance: %w", err)
		}

		if err := model.Delete(ctx, income); err != nil {
			return fmt.Errorf("deleting income: %w", err)
		}

		return nil
	})
}

func TransferBetweenWallets(
	ctx context.Context,
	user *models.User,
	fromWallet *models.Wallet,
	toWallet *models.Wallet,
	amount numeric.Decimal,
	notes *string,
	transferredAt date.Date,
) (models.WalletTransfer, error) {
	return db.TransactionValue(ctx, func(ctx context.Context) (models.WalletTransfer, error) {
		freshFrom, err := model.Find[models.Wallet](ctx, fromWallet.ID)
		if err != nil {
			return models.WalletTransfer{}, fmt.Errorf("loading source wallet: %w", err)
		}

		freshTo, err := model.Find[models.Wallet](ctx, toWallet.ID)
		if err != nil {
			return models.WalletTransfer{}, fmt.Errorf("loading destination wallet: %w", err)
		}

		freshFrom.Balance = freshFrom.Balance.Sub(amount)
		if err := model.Save(ctx, &freshFrom); err != nil {
			return models.WalletTransfer{}, fmt.Errorf("deducting source wallet: %w", err)
		}

		freshTo.Balance = freshTo.Balance.Add(amount)
		if err := model.Save(ctx, &freshTo); err != nil {
			return models.WalletTransfer{}, fmt.Errorf("crediting destination wallet: %w", err)
		}

		transfer := models.WalletTransfer{
			UserID:        user.ID,
			FromWalletID:  freshFrom.ID,
			ToWalletID:    freshTo.ID,
			Amount:        amount,
			Notes:         notes,
			TransferredAt: transferredAt,
		}
		if err := model.Create(ctx, &transfer); err != nil {
			return models.WalletTransfer{}, fmt.Errorf("creating transfer: %w", err)
		}

		return transfer, nil
	})
}
