package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addCurrencyToExpensesTable(ctx context.Context) error {
	return schema.Alter(ctx, "expenses", func(table *schema.Blueprint) {
		table.String("currency").Default("IDR").After("notes")
		table.Decimal("original_amount", 15, 2).Nullable().After("currency")
		table.Decimal("exchange_rate", 15, 4).Default(1).After("original_amount")
	})
}
