package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/admin"
	"app/handlers/budgets"
	"app/handlers/categories"
	"app/handlers/dashboard"
	"app/handlers/expenseexports"
	"app/handlers/expenseimports"
	"app/handlers/expenses"
	"app/handlers/incomes"
	"app/handlers/recurringexpenses"
	"app/handlers/registrations"
	"app/handlers/sessions"
	"app/handlers/settings"
	"app/handlers/targetdeposits"
	"app/handlers/targets"
	"app/handlers/wallets"
	"app/handlers/wallettopups"
	"app/handlers/wallettransfers"
	"app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show).Name("home")

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", sessions.Create).Name("login")
		route.Post("/login", sessions.Store)
		route.Get("/register", registrations.Create).Name("register")
		route.Post("/register", registrations.Store)
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Post("/logout", sessions.Destroy).Name("logout")

		route.Prefix("/dashboard").Group(func(route *routing.Router) {
			route.Get("/", dashboard.Show).Name("dashboard")

			route.Get("/wallets", wallets.Index).Name("wallets.index")
			route.Post("/wallets", wallets.Store).Name("wallets.store")
			route.Put("/wallets/{wallet}", wallets.Update).Name("wallets.update")
			route.Delete("/wallets/{wallet}", wallets.Destroy).Name("wallets.destroy")
			route.Post("/wallets/{wallet}/topups", wallettopups.Store).Name("wallets.topups.store")

			route.Get("/categories", categories.Index).Name("categories.index")
			route.Post("/categories", categories.Store).Name("categories.store")
			route.Put("/categories/{category}", categories.Update).Name("categories.update")
			route.Delete("/categories/{category}", categories.Destroy).Name("categories.destroy")

			route.Get("/expenses", expenses.Index).Name("expenses.index")
			route.Post("/expenses", expenses.Store).Name("expenses.store")
			route.Put("/expenses/{expense}", expenses.Update).Name("expenses.update")
			route.Delete("/expenses/{expense}", expenses.Destroy).Name("expenses.destroy")
			route.Get("/expenses/export", expenseexports.Show).Name("expenses.export")
			route.Post("/expenses/import", expenseimports.Store).Name("expenses.import")

			route.Get("/incomes", incomes.Index).Name("incomes.index")
			route.Post("/incomes", incomes.Store).Name("incomes.store")
			route.Delete("/incomes/{income}", incomes.Destroy).Name("incomes.destroy")

			route.Get("/transfers", wallettransfers.Index).Name("transfers.index")
			route.Post("/transfers", wallettransfers.Store).Name("transfers.store")

			route.Get("/recurring", recurringexpenses.Index).Name("recurring.index")
			route.Post("/recurring", recurringexpenses.Store).Name("recurring.store")
			route.Put("/recurring/{recurring}", recurringexpenses.Update).Name("recurring.update")
			route.Delete("/recurring/{recurring}", recurringexpenses.Destroy).Name("recurring.destroy")

			route.Get("/settings", settings.Show).Name("settings.show")
			route.Put("/settings/profile", settings.UpdateProfileHandler).Name("settings.profile")
			route.Put("/settings/password", settings.UpdatePasswordHandler).Name("settings.password")

			route.Get("/budgets", budgets.Index).Name("budgets.index")
			route.Post("/budgets", budgets.Store).Name("budgets.store")
			route.Put("/budgets/{budget}", budgets.Update).Name("budgets.update")
			route.Delete("/budgets/{budget}", budgets.Destroy).Name("budgets.destroy")

			route.Get("/targets", targets.Index).Name("targets.index")
			route.Post("/targets", targets.Store).Name("targets.store")
			route.Put("/targets/{target}", targets.Update).Name("targets.update")
			route.Delete("/targets/{target}", targets.Destroy).Name("targets.destroy")
			route.Post("/targets/{target}/deposits", targetdeposits.Store).Name("targets.deposits.store")

			route.Middleware(admin.RequireAdmin{}).Group(func(route *routing.Router) {
				route.Get("/admin", admin.Show).Name("admin.dashboard")
			})
		})
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
