package factories

import (
	"go.laravel.com/factory"
	"go.laravel.com/numeric"

	"app/models"
)

var Target = factory.New(func(fake *factory.Faker) models.Target {
	return models.Target{
		Name:          "Jajan di Jepang",
		TargetAmount:  numeric.MustParse("5000000.00"),
		CurrentAmount: numeric.Decimal{},
		Color:         "emerald",
	}
})
