package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/numeric"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestGuestsAreRedirectedFromBudgets(t *testing.T) {
	client := tests.New(t)

	client.Get("/dashboard/budgets").AssertRedirect("/login")
}

func TestUsersCanManageBudgetsAndSeeMonthlyProgress(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	wallet := client.Create(factories.Wallet.For("user", user))
	category := client.Create(factories.Category.For("user", user), func(c *models.Category) {
		c.Name = "Makanan"
	})

	today := date.Today(client.Context())
	month := today.Format("2006-01")

	client.Create(factories.Expense.For("user", user).For("wallet", wallet).For("category", category), func(e *models.Expense) {
		e.Title = "Makan Siang"
		e.Amount = numeric.MustParse("150000.00")
		e.SpentAt = today
	})

	client.ActingAs(&user).
		From("/dashboard/budgets").
		Post("/dashboard/budgets", url.Values{
			"category_id": {fmt.Sprintf("%d", category.ID)},
			"month":       {month},
			"amount":      {"500000"},
		}).
		AssertRedirectBack()

	client.AssertDatabaseHas("budgets", db.Values{
		"user_id":     user.ID,
		"category_id": category.ID,
		"month":       month,
	})

	// Duplicate budget for same category and month should fail validation.
	client.ActingAs(&user).
		From("/dashboard/budgets").
		Post("/dashboard/budgets", url.Values{
			"category_id": {fmt.Sprintf("%d", category.ID)},
			"month":       {month},
			"amount":      {"600000"},
		}).
		AssertInvalid("category_id")

	client.ActingAs(&user).
		Get("/dashboard/budgets?month="+month).
		AssertOK().
		AssertInertia("Budgets/Index").
		AssertProp("selectedMonth", month).
		AssertProp("totalBudget", "500000.00").
		AssertProp("totalSpent", "150000.00").
		AssertProp("totalRemaining", "350000.00")

	budget, err := model.Query[models.Budget]().
		WhereEq("user_id", user.ID).
		WhereEq("category_id", category.ID).
		First(client.Context())
	if err != nil {
		t.Fatal(err)
	}

	client.ActingAs(&user).
		From("/dashboard/budgets").
		Put(fmt.Sprintf("/dashboard/budgets/%d", budget.ID), url.Values{
			"amount": {"700000"},
		}).
		AssertRedirectBack()

	updated, err := model.Find[models.Budget](client.Context(), budget.ID)
	if err != nil {
		t.Fatal(err)
	}
	if !updated.Amount.Equal(numeric.MustParse("700000")) {
		t.Errorf("expected budget amount 700000, got %s", updated.Amount)
	}

	client.ActingAs(&user).
		From("/dashboard/budgets").
		Delete(fmt.Sprintf("/dashboard/budgets/%d", budget.ID)).
		AssertRedirectBack()

	client.AssertModelMissing(&budget)
}

func TestUsersCannotManageAnotherUsersBudget(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)
	category := client.Create(factories.Category.For("user", owner))
	budget := client.Create(factories.Budget.For("user", owner).For("category", category))

	client.ActingAs(&other).
		Put(fmt.Sprintf("/dashboard/budgets/%d", budget.ID), url.Values{
			"amount": {"100000"},
		}).
		AssertNotFound()

	client.ActingAs(&other).
		Delete(fmt.Sprintf("/dashboard/budgets/%d", budget.ID)).
		AssertNotFound()

	client.ActingAs(&other).
		Post("/dashboard/budgets", url.Values{
			"category_id": {fmt.Sprintf("%d", category.ID)},
			"month":       {budget.Month},
			"amount":      {"200000"},
		}).
		AssertInvalid("category_id")
}
