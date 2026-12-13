package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createTargetsTable(ctx context.Context) error {
	return schema.Create(ctx, "targets", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.String("name")
		table.Decimal("target_amount", 15, 2)
		table.Decimal("current_amount", 15, 2).Default(0)
		table.Date("deadline").Nullable()
		table.String("color").Default("emerald")
		table.Timestamps()

		table.Index("user_id")
	})
}
