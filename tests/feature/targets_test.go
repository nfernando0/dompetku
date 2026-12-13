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

func TestGuestsAreRedirectedFromTargets(t *testing.T) {
	client := tests.New(t)

	client.Get("/dashboard/targets").AssertRedirect("/login")
}

func TestUsersCanManageTargetsAndDepositFromWallet(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", user), func(w *models.Wallet) {
		w.Balance = numeric.MustParse("3000000.00")
	})

	client.ActingAs(&user).
		From("/dashboard/targets").
		Post("/dashboard/targets", url.Values{
			"name":           {"Jajan di Jepang"},
			"target_amount":  {"5000000"},
			"current_amount": {"0"},
			"color":          {"emerald"},
		}).
		AssertRedirectBack()

	client.AssertDatabaseHas("targets", db.Values{
		"user_id": user.ID,
		"name":    "Jajan di Jepang",
	})

	target, err := model.Query[models.Target]().
		WhereEq("user_id", user.ID).
		WhereEq("name", "Jajan di Jepang").
		First(client.Context())
	if err != nil {
		t.Fatal(err)
	}

	// Deposit 1,500,000 from wallet -> target becomes 1,500,000 and wallet becomes 1,500,000
	client.ActingAs(&user).
		From("/dashboard/targets").
		Post(fmt.Sprintf("/dashboard/targets/%d/deposits", target.ID), url.Values{
			"wallet_id": {fmt.Sprintf("%d", wallet.ID)},
			"amount":    {"1500000"},
		}).
		AssertRedirectBack()

	reloadedTarget, _ := model.Find[models.Target](client.Context(), target.ID)
	reloadedWallet, _ := model.Find[models.Wallet](client.Context(), wallet.ID)
	if !reloadedTarget.CurrentAmount.Equal(numeric.MustParse("1500000")) {
		t.Errorf("expected target current_amount 1500000, got %s", reloadedTarget.CurrentAmount)
	}
	if !reloadedWallet.Balance.Equal(numeric.MustParse("1500000")) {
		t.Errorf("expected wallet balance 1500000, got %s", reloadedWallet.Balance)
	}

	// Manual deposit without wallet -> target becomes 2,000,000, wallet stays 1,500,000
	client.ActingAs(&user).
		From("/dashboard/targets").
		Post(fmt.Sprintf("/dashboard/targets/%d/deposits", target.ID), url.Values{
			"amount": {"500000"},
		}).
		AssertRedirectBack()

	reloadedTarget, _ = model.Find[models.Target](client.Context(), target.ID)
	reloadedWallet, _ = model.Find[models.Wallet](client.Context(), wallet.ID)
	if !reloadedTarget.CurrentAmount.Equal(numeric.MustParse("2000000")) {
		t.Errorf("expected target current_amount 2000000, got %s", reloadedTarget.CurrentAmount)
	}
	if !reloadedWallet.Balance.Equal(numeric.MustParse("1500000")) {
		t.Errorf("expected wallet balance unchanged at 1500000, got %s", reloadedWallet.Balance)
	}

	client.ActingAs(&user).
		Get("/dashboard/targets").
		AssertOK().
		AssertInertia("Targets/Index").
		AssertProp("totalTargetAmount", "5000000.00").
		AssertProp("totalSavedAmount", "2000000.00")

	client.ActingAs(&user).
		From("/dashboard/targets").
		Delete(fmt.Sprintf("/dashboard/targets/%d", target.ID)).
		AssertRedirectBack()

	client.AssertModelMissing(&target)
}

func TestUsersCannotManageAnotherUsersTarget(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)
	ownerWallet := client.Create(factories.Wallet.For("user", owner))
	target := client.Create(factories.Target.For("user", owner))
	otherTarget := client.Create(factories.Target.For("user", other))

	client.ActingAs(&other).
		Put(fmt.Sprintf("/dashboard/targets/%d", target.ID), url.Values{
			"name":          {"Hacked"},
			"target_amount": {"100000"},
			"color":         {"rose"},
		}).
		AssertNotFound()

	client.ActingAs(&other).
		Post(fmt.Sprintf("/dashboard/targets/%d/deposits", target.ID), url.Values{
			"amount": {"100000"},
		}).
		AssertNotFound()

	client.ActingAs(&other).
		Delete(fmt.Sprintf("/dashboard/targets/%d", target.ID)).
		AssertNotFound()

	// Cannot deposit from another user's wallet into own target
	client.ActingAs(&other).
		Post(fmt.Sprintf("/dashboard/targets/%d/deposits", otherTarget.ID), url.Values{
			"wallet_id": {fmt.Sprintf("%d", ownerWallet.ID)},
			"amount":    {"100000"},
		}).
		AssertInvalid("wallet_id")
}
