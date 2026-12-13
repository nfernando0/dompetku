package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000002_create_jobs_table", Run: createJobsTable},
	{Name: "2026_12_13_000001_create_wallets_table", Run: createWalletsTable},
	{Name: "2026_12_13_000002_create_categories_table", Run: createCategoriesTable},
	{Name: "2026_12_13_000003_create_expenses_table", Run: createExpensesTable},
	{Name: "2026_12_13_000004_add_role_to_users_table", Run: addRoleToUsersTable},
	{Name: "2026_12_13_000005_create_budgets_table", Run: createBudgetsTable},
	{Name: "2026_12_13_000006_create_targets_table", Run: createTargetsTable},
	{Name: "2026_12_13_000007_create_incomes_table", Run: createIncomesTable},
	{Name: "2026_12_13_000008_create_wallet_transfers_table", Run: createWalletTransfersTable},
	{Name: "2026_12_13_000009_create_recurring_expenses_table", Run: createRecurringExpensesTable},
	{Name: "2026_12_13_000010_add_currency_to_targets_table", Run: addCurrencyToTargetsTable},
	{Name: "2026_12_13_000011_add_currency_to_expenses_table", Run: addCurrencyToExpensesTable},
}
