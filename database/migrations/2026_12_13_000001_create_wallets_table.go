package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createWalletsTable(ctx context.Context) error {
	return schema.Create(ctx, "wallets", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.String("name")
		table.Decimal("balance", 15, 2)
		table.String("color").Default("emerald")
		table.Timestamps()

		table.Index("user_id")
	})
}
