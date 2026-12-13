package factories

import (
	"go.laravel.com/date"
	"go.laravel.com/factory"
	"go.laravel.com/numeric"

	"app/models"
)

var Budget = factory.New(func(fake *factory.Faker) models.Budget {
	return models.Budget{
		Month:  date.Of(fake.Now()).Format("2006-01"),
		Amount: numeric.MustParse("500000.00"),
	}
})
