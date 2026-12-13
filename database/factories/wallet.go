package factories

import (
	"go.laravel.com/factory"
	"go.laravel.com/numeric"

	"app/models"
)

var Wallet = factory.New(func(fake *factory.Faker) models.Wallet {
	return models.Wallet{
		Name:    "Dompet Utama",
		Balance: numeric.MustParse("1000000.00"),
		Color:   "emerald",
	}
})
