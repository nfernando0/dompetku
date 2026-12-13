package welcome

import (
	laravel "go.laravel.com"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	if models.CurrentUser(r) != nil {
		return web.RedirectRoute("dashboard")
	}

	return inertia.Render("Welcome", inertia.Props{"laravelVersion": laravel.Version})
}
