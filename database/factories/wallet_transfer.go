package factories

import (
	"go.laravel.com/date"
	"go.laravel.com/factory"
	"go.laravel.com/numeric"

	"app/models"
)

var WalletTransfer = factory.New(func(fake *factory.Faker) models.WalletTransfer {
	return models.WalletTransfer{
		Amount:        numeric.MustParse("250000.00"),
		TransferredAt: date.Of(fake.Now()),
	}
})
