package settings

import (
	"go.laravel.com/auth"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type UpdateProfile struct {
	user  models.User
	Name  string `json:"name"`
	Email string `json:"email" transform:"lowercase"`
}

func (f *UpdateProfile) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, model.Unique[models.User]().Ignore(f.user)),
	)
}

type UpdatePassword struct {
	CurrentPassword string `json:"current_password"`
	Password        string `json:"password"`
}

func (f *UpdatePassword) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.CurrentPassword, rule.Required, auth.CurrentPassword),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password, rule.Confirmed),
	)
}

func Show(r *web.Request) *web.Response {
	return inertia.Render("Settings/Index")
}

func UpdateProfileHandler(r *web.Request) *web.Response {
	user := models.CurrentUser(r)
	form := UpdateProfile{user: *user}
	if err := r.ValidateInto(&form); err != nil {
		return web.Fail(err)
	}

	user.Name = form.Name
	user.Email = form.Email
	if err := model.Save(r, user); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Profil berhasil diperbarui.")

	return web.Back()
}

func UpdatePasswordHandler(r *web.Request) *web.Response {
	form, err := r.Validate[UpdatePassword]()
	if err != nil {
		return web.Fail(err)
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	user.Password = hashed
	if err := model.Save(r, user); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kata sandi berhasil diperbarui.")

	return web.Back()
}
