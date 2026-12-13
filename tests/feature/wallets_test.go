package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/numeric"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestUsersCanManageWalletsAndTopUp(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).
		Get("/dashboard/wallets").
		AssertOK().
		AssertInertia("Wallets/Index")

	client.ActingAs(&user).
		Get("/dashboard/categories").
		AssertOK().
		AssertInertia("Categories/Index")

	client.ActingAs(&user).
		From("/dashboard/wallets").
		Post("/dashboard/wallets", url.Values{
			"name":    {"BCA"},
			"balance": {"500000"},
			"color":   {"blue"},
		}).
		AssertRedirectBack()

	client.AssertDatabaseHas("wallets", db.Values{
		"user_id": user.ID,
		"name":    "BCA",
	})

	wallet, err := model.Query[models.Wallet]().
		WhereEq("user_id", user.ID).
		WhereEq("name", "BCA").
		First(client.Context())
	if err != nil {
		t.Fatal(err)
	}

	client.ActingAs(&user).
		From("/dashboard/wallets").
		Post(fmt.Sprintf("/dashboard/wallets/%d/topups", wallet.ID), url.Values{
			"amount": {"250000"},
		}).
		AssertRedirectBack()

	updated, err := model.Find[models.Wallet](client.Context(), wallet.ID)
	if err != nil {
		t.Fatal(err)
	}
	if !updated.Balance.Equal(numeric.MustParse("750000")) {
		t.Errorf("expected balance 750000, got %s", updated.Balance)
	}

	client.ActingAs(&user).
		From("/dashboard/wallets").
		Put(fmt.Sprintf("/dashboard/wallets/%d", wallet.ID), url.Values{
			"name":    {"BCA Utama"},
			"balance": {"750000"},
			"color":   {"emerald"},
		}).
		AssertRedirectBack()

	client.AssertDatabaseHas("wallets", db.Values{
		"id":    wallet.ID,
		"name":  "BCA Utama",
		"color": "emerald",
	})

	client.ActingAs(&user).
		From("/dashboard/wallets").
		Delete(fmt.Sprintf("/dashboard/wallets/%d", wallet.ID)).
		AssertRedirectBack()

	client.AssertModelMissing(&wallet)
}

func TestUsersCannotAccessAnotherUsersWallet(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", owner))

	client.ActingAs(&other).
		Put(fmt.Sprintf("/dashboard/wallets/%d", wallet.ID), url.Values{
			"name":    {"Hacked"},
			"balance": {"0"},
			"color":   {"rose"},
		}).
		AssertNotFound()

	client.ActingAs(&other).
		Post(fmt.Sprintf("/dashboard/wallets/%d/topups", wallet.ID), url.Values{
			"amount": {"100000"},
		}).
		AssertNotFound()

	client.ActingAs(&other).
		Delete(fmt.Sprintf("/dashboard/wallets/%d", wallet.ID)).
		AssertNotFound()
}
