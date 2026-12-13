package categories

import (
	"net/http"

	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type SaveCategory struct {
	Name  string `json:"name"`
	Color string `json:"color"`
}

func (f *SaveCategory) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Color, rule.Required, rule.In("emerald", "blue", "amber", "violet", "rose", "pink", "slate")),
	)
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	categories, err := model.Query[models.Category]().
		WhereEq("user_id", user.ID).
		WithCount("expenses").
		OrderBy("name").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Categories/Index", inertia.Props{
		"categories": categories,
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[SaveCategory]()
	if err != nil {
		return web.Fail(err)
	}

	category := models.Category{
		UserID: models.CurrentUser(r).ID,
		Name:   form.Name,
		Color:  form.Color,
	}
	if err := model.Create(r, &category); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kategori berhasil ditambahkan.")

	return web.Back()
}

func Update(r *web.Request) *web.Response {
	category, err := model.FromRoute[models.Category](r, "category")
	if err != nil {
		return web.Fail(err)
	}
	if category.UserID != models.CurrentUser(r).ID {
		return web.Abort(http.StatusNotFound)
	}

	form, err := r.Validate[SaveCategory]()
	if err != nil {
		return web.Fail(err)
	}

	category.Name = form.Name
	category.Color = form.Color
	if err := model.Save(r, &category); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kategori berhasil diperbarui.")

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	category, err := model.FromRoute[models.Category](r, "category")
	if err != nil {
		return web.Fail(err)
	}
	if category.UserID != models.CurrentUser(r).ID {
		return web.Abort(http.StatusNotFound)
	}

	if err := model.Delete(r, &category); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kategori berhasil dihapus.")

	return web.Back()
}
