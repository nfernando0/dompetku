package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createBudgetsTable(ctx context.Context) error {
	return schema.Create(ctx, "budgets", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.ForeignID("category_id").Constrained().CascadeOnDelete()
		table.String("month")
		table.Decimal("amount", 15, 2)
		table.Timestamps()

		table.Unique("user_id", "category_id", "month")
		table.Index("user_id", "month")
	})
}
