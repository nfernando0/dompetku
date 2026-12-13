package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createWalletTransfersTable(ctx context.Context) error {
	return schema.Create(ctx, "wallet_transfers", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.ForeignID("from_wallet_id").References("wallets").CascadeOnDelete()
		table.ForeignID("to_wallet_id").References("wallets").CascadeOnDelete()
		table.Decimal("amount", 15, 2)
		table.Text("notes").Nullable()
		table.Date("transferred_at")
		table.Timestamps()

		table.Index("user_id", "transferred_at")
	})
}
