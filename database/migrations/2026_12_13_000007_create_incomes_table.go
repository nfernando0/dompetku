package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createIncomesTable(ctx context.Context) error {
	return schema.Create(ctx, "incomes", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.ForeignID("wallet_id").Constrained().CascadeOnDelete()
		table.String("source")
		table.String("title")
		table.Text("notes").Nullable()
		table.Decimal("amount", 15, 2)
		table.Date("received_at")
		table.Timestamps()

		table.Index("user_id", "received_at")
		table.Index("wallet_id")
	})
}
