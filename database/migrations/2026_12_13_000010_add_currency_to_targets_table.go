package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addCurrencyToTargetsTable(ctx context.Context) error {
	return schema.Alter(ctx, "targets", func(table *schema.Blueprint) {
		table.String("currency").Default("IDR").After("name")
	})
}
