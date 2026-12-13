package actions

import (
	"context"
	"fmt"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/models"
)

func ProcessDueRecurringExpenses(ctx context.Context) (int, error) {
	today := date.Today(ctx)

	dueItems, err := model.Query[models.RecurringExpense]().
		WhereEq("is_active", true).
		Where("next_run_at", "<=", today).
		With("user", "wallet").
		Get(ctx)
	if err != nil {
		return 0, fmt.Errorf("loading due recurring expenses: %w", err)
	}

	processed := 0
	for _, item := range dueItems {
		if item.User == nil || item.Wallet == nil {
			continue
		}

		err := db.Transaction(ctx, func(ctx context.Context) error {
			note := "Tagihan rutin otomatis"
			if _, err := RecordExpense(
				ctx,
				item.User,
				item.Wallet,
				item.CategoryID,
				item.Title,
				&note,
				item.Amount,
				today,
			); err != nil {
				return err
			}

			switch item.Frequency {
			case models.FrequencyWeekly:
				item.NextRunAt = item.NextRunAt.AddDays(7)
			default:
				item.NextRunAt = item.NextRunAt.AddMonths(1)
			}

			return model.Save(ctx, &item)
		})
		if err != nil {
			return processed, fmt.Errorf("processing recurring expense %d: %w", item.ID, err)
		}

		processed++
	}

	return processed, nil
}
