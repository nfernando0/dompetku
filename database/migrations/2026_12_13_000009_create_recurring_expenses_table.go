package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createRecurringExpensesTable(ctx context.Context) error {
	return schema.Create(ctx, "recurring_expenses", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.ForeignID("wallet_id").Constrained().CascadeOnDelete()
		table.ForeignID("category_id").Nullable().Constrained().NullOnDelete()
		table.String("title")
		table.Decimal("amount", 15, 2)
		table.String("frequency")
		table.Date("next_run_at")
		table.Boolean("is_active").Default(true)
		table.Timestamps()

		table.Index("user_id")
		table.Index("is_active", "next_run_at")
	})
}
