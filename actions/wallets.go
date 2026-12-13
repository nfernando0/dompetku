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

type starterCategory struct {
	name  string
	color string
}

var defaultCategories = []starterCategory{
	{name: "Makanan & Minuman", color: "amber"},
	{name: "Transportasi", color: "blue"},
	{name: "Belanja", color: "violet"},
	{name: "Tagihan & Utilitas", color: "rose"},
	{name: "Hiburan", color: "pink"},
	{name: "Kesehatan", color: "emerald"},
	{name: "Lainnya", color: "slate"},
}

func SetupStarterWallet(ctx context.Context, user *models.User) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		wallet := models.Wallet{
			UserID:  user.ID,
			Name:    "Dompet Utama",
			Balance: numeric.Decimal{},
			Color:   "emerald",
		}
		if err := model.Create(ctx, &wallet); err != nil {
			return fmt.Errorf("creating starter wallet: %w", err)
		}

		for _, item := range defaultCategories {
			category := models.Category{
				UserID: user.ID,
				Name:   item.name,
				Color:  item.color,
			}
			if err := model.Create(ctx, &category); err != nil {
				return fmt.Errorf("creating starter category %q: %w", item.name, err)
			}
		}

		return nil
	})
}

func RecordExpense(
	ctx context.Context,
	user *models.User,
	wallet *models.Wallet,
	categoryID *int64,
	title string,
	notes *string,
	amount numeric.Decimal,
	spentAt date.Date,
) (models.Expense, error) {
	return RecordExpenseWithCurrency(ctx, user, wallet, categoryID, title, notes, amount, "IDR", spentAt)
}

func RecordExpenseWithCurrency(
	ctx context.Context,
	user *models.User,
	wallet *models.Wallet,
	categoryID *int64,
	title string,
	notes *string,
	inputAmount numeric.Decimal,
	currency string,
	spentAt date.Date,
) (models.Expense, error) {
	if currency == "" {
		currency = "IDR"
	}
	rate := RateToIDR(ctx, currency)
	idrAmount := inputAmount
	var originalAmount *numeric.Decimal
	if currency != "IDR" {
		idrAmount = inputAmount.Mul(rate).Round(2)
		orig := inputAmount
		originalAmount = &orig
	}

	return db.TransactionValue(ctx, func(ctx context.Context) (models.Expense, error) {
		freshWallet, err := model.Find[models.Wallet](ctx, wallet.ID)
		if err != nil {
			return models.Expense{}, fmt.Errorf("loading wallet: %w", err)
		}

		freshWallet.Balance = freshWallet.Balance.Sub(idrAmount)
		if err := model.Save(ctx, &freshWallet); err != nil {
			return models.Expense{}, fmt.Errorf("updating wallet balance: %w", err)
		}

		expense := models.Expense{
			UserID:         user.ID,
			WalletID:       freshWallet.ID,
			CategoryID:     categoryID,
			Title:          title,
			Notes:          notes,
			Currency:       currency,
			OriginalAmount: originalAmount,
			ExchangeRate:   rate,
			Amount:         idrAmount,
			SpentAt:        spentAt,
		}
		if err := model.Create(ctx, &expense); err != nil {
			return models.Expense{}, fmt.Errorf("creating expense: %w", err)
		}

		return expense, nil
	})
}

func UpdateExpense(
	ctx context.Context,
	expense *models.Expense,
	newWallet *models.Wallet,
	categoryID *int64,
	title string,
	notes *string,
	amount numeric.Decimal,
	spentAt date.Date,
) error {
	return UpdateExpenseWithCurrency(ctx, expense, newWallet, categoryID, title, notes, amount, "IDR", spentAt)
}

func UpdateExpenseWithCurrency(
	ctx context.Context,
	expense *models.Expense,
	newWallet *models.Wallet,
	categoryID *int64,
	title string,
	notes *string,
	inputAmount numeric.Decimal,
	currency string,
	spentAt date.Date,
) error {
	if currency == "" {
		currency = "IDR"
	}
	rate := RateToIDR(ctx, currency)
	idrAmount := inputAmount
	var originalAmount *numeric.Decimal
	if currency != "IDR" {
		idrAmount = inputAmount.Mul(rate).Round(2)
		orig := inputAmount
		originalAmount = &orig
	}

	return db.Transaction(ctx, func(ctx context.Context) error {
		oldWallet, err := model.Find[models.Wallet](ctx, expense.WalletID)
		if err != nil {
			return fmt.Errorf("loading old wallet: %w", err)
		}

		oldWallet.Balance = oldWallet.Balance.Add(expense.Amount)
		if err := model.Save(ctx, &oldWallet); err != nil {
			return fmt.Errorf("refunding old wallet: %w", err)
		}

		targetWallet := oldWallet
		if newWallet.ID != oldWallet.ID {
			targetWallet, err = model.Find[models.Wallet](ctx, newWallet.ID)
			if err != nil {
				return fmt.Errorf("loading new wallet: %w", err)
			}
		}

		targetWallet.Balance = targetWallet.Balance.Sub(idrAmount)
		if err := model.Save(ctx, &targetWallet); err != nil {
			return fmt.Errorf("deducting target wallet: %w", err)
		}

		expense.WalletID = targetWallet.ID
		expense.CategoryID = categoryID
		expense.Title = title
		expense.Notes = notes
		expense.Currency = currency
		expense.OriginalAmount = originalAmount
		expense.ExchangeRate = rate
		expense.Amount = idrAmount
		expense.SpentAt = spentAt

		if err := model.Save(ctx, expense); err != nil {
			return fmt.Errorf("saving expense: %w", err)
		}

		return nil
	})
}

func DeleteExpense(ctx context.Context, expense *models.Expense) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		wallet, err := model.Find[models.Wallet](ctx, expense.WalletID)
		if err != nil {
			return fmt.Errorf("loading wallet: %w", err)
		}

		wallet.Balance = wallet.Balance.Add(expense.Amount)
		if err := model.Save(ctx, &wallet); err != nil {
			return fmt.Errorf("refunding wallet balance: %w", err)
		}

		if err := model.Delete(ctx, expense); err != nil {
			return fmt.Errorf("deleting expense: %w", err)
		}

		return nil
	})
}

func TopUpWallet(ctx context.Context, wallet *models.Wallet, amount numeric.Decimal) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		freshWallet, err := model.Find[models.Wallet](ctx, wallet.ID)
		if err != nil {
			return fmt.Errorf("loading wallet: %w", err)
		}

		freshWallet.Balance = freshWallet.Balance.Add(amount)
		if err := model.Save(ctx, &freshWallet); err != nil {
			return fmt.Errorf("adding wallet balance: %w", err)
		}

		return nil
	})
}
