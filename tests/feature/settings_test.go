package feature_test

import (
	"net/url"
	"testing"

	"go.laravel.com/db"

	"app/database/factories"
	"app/tests"
)

func TestUsersCanUpdateProfileAndPassword(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).
		Get("/dashboard/settings").
		AssertOK().
		AssertInertia("Settings/Index")

	client.ActingAs(&user).
		From("/dashboard/settings").
		Put("/dashboard/settings/profile", url.Values{
			"name":  {"Nama Baru"},
			"email": {"baru@example.com"},
		}).
		AssertRedirectBack()

	client.AssertDatabaseHas("users", db.Values{
		"id":    user.ID,
		"name":  "Nama Baru",
		"email": "baru@example.com",
	})

	// Wrong current password fails validation
	client.ActingAs(&user).
		From("/dashboard/settings").
		Put("/dashboard/settings/password", url.Values{
			"current_password":      {"salah-password"},
			"password":              {"barurahas123"},
			"password_confirmation": {"barurahas123"},
		}).
		AssertInvalid("current_password")

	client.ActingAs(&user).
		From("/dashboard/settings").
		Put("/dashboard/settings/password", url.Values{
			"current_password":      {"password"},
			"password":              {"barurahas123"},
			"password_confirmation": {"barurahas123"},
		}).
		AssertRedirectBack()
}
