package feature_test

import (
	"net/url"
	"testing"

	"go.laravel.com/db"

	"app/database/factories"
	"app/tests"
)

func TestGuestsAreRedirectedToLogin(t *testing.T) {
	client := tests.New(t)

	client.Get("/dashboard").AssertRedirect("/login")
	client.Get("/dashboard/wallets").AssertRedirect("/login")
	client.Get("/dashboard/expenses").AssertRedirect("/login")
	client.Get("/dashboard/categories").AssertRedirect("/login")
}

func TestUsersCanRegisterAndGetStarterWalletAndCategories(t *testing.T) {
	client := tests.New(t)

	client.Post("/register", url.Values{
		"name":                  {"Nando"},
		"email":                 {"nando@example.com"},
		"password":              {"rahasia123"},
		"password_confirmation": {"rahasia123"},
	}).AssertRedirect("/dashboard")

	client.AssertDatabaseHas("users", db.Values{
		"email": "nando@example.com",
	})
	client.AssertDatabaseHas("wallets", db.Values{
		"name": "Dompet Utama",
	})
	client.AssertDatabaseHas("categories", db.Values{
		"name": "Makanan & Minuman",
	})
}

func TestUsersCanLoginAndLogout(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"wrong-password"},
	}).AssertInvalid("email")

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"password"},
	}).AssertRedirect("/dashboard")

	client.Post("/logout", url.Values{}).AssertRedirect("/login")
}
