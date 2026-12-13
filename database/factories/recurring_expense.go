package factories

import (
	"go.laravel.com/date"
	"go.laravel.com/factory"
	"go.laravel.com/numeric"

	"app/models"
)

var RecurringExpense = factory.New(func(fake *factory.Faker) models.RecurringExpense {
	return models.RecurringExpense{
		Title:     "Internet Rumah",
		Amount:    numeric.MustParse("350000.00"),
		Frequency: models.FrequencyMonthly,
		NextRunAt: date.Of(fake.Now()),
		IsActive:  true,
	}
})
