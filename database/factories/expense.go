package factories

import (
	"go.laravel.com/date"
	"go.laravel.com/factory"
	"go.laravel.com/numeric"

	"app/models"
)

var Expense = factory.New(func(fake *factory.Faker) models.Expense {
	return models.Expense{
		Title:   fake.Sentence(),
		Amount:  numeric.MustParse("25000.00"),
		SpentAt: date.Of(fake.Now()),
	}
})
