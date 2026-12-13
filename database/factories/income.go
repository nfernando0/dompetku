package factories

import (
	"go.laravel.com/date"
	"go.laravel.com/factory"
	"go.laravel.com/numeric"

	"app/models"
)

var Income = factory.New(func(fake *factory.Faker) models.Income {
	return models.Income{
		Source:     "Gaji",
		Title:      "Gaji Bulanan",
		Amount:     numeric.MustParse("5000000.00"),
		ReceivedAt: date.Of(fake.Now()),
	}
})
