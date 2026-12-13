package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createExpensesTable(ctx context.Context) error {
	return schema.Create(ctx, "expenses", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.ForeignID("wallet_id").Constrained().CascadeOnDelete()
		table.ForeignID("category_id").Nullable().Constrained().NullOnDelete()
		table.String("title")
		table.Text("notes").Nullable()
		table.Decimal("amount", 15, 2)
		table.Date("spent_at")
		table.Timestamps()

		table.Index("user_id", "spent_at")
		table.Index("wallet_id")
		table.Index("category_id")
	})
}
