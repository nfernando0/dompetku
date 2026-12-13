package actions

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"go.laravel.com/cache"
	"go.laravel.com/config"
	"go.laravel.com/numeric"
)

var SupportedCurrencies = []string{"IDR", "JPY", "USD", "SGD", "EUR", "MYR"}

var defaultRatesToIDR = map[string]numeric.Decimal{
	"IDR": numeric.MustParse("1"),
	"JPY": numeric.MustParse("106.00"),
	"USD": numeric.MustParse("15800.00"),
	"SGD": numeric.MustParse("11800.00"),
	"EUR": numeric.MustParse("16700.00"),
	"MYR": numeric.MustParse("3550.00"),
}

func ExchangeRatesToIDR(ctx context.Context) map[string]numeric.Decimal {
	rates := copyDefaultRates()
	if config.From(ctx).App.Env == "testing" {
		return rates
	}

	cached, err := cache.Remember(ctx, "exchange_rates_idr", 6*time.Hour, func(ctx context.Context) (map[string]string, error) {
		return fetchLiveRates(ctx)
	})
	if err != nil || len(cached) == 0 {
		return rates
	}

	for code, strVal := range cached {
		if dec, err := numeric.Parse(strVal); err == nil && dec.Sign() > 0 {
			rates[code] = dec
		}
	}

	return rates
}

func RateToIDR(ctx context.Context, currency string) numeric.Decimal {
	if currency == "" || currency == "IDR" {
		return numeric.MustParse("1")
	}

	rates := ExchangeRatesToIDR(ctx)
	if rate, ok := rates[currency]; ok && rate.Sign() > 0 {
		return rate
	}

	return numeric.MustParse("1")
}

func copyDefaultRates() map[string]numeric.Decimal {
	out := make(map[string]numeric.Decimal, len(defaultRatesToIDR))
	for k, v := range defaultRatesToIDR {
		out[k] = v
	}
	return out
}

func fetchLiveRates(ctx context.Context) (map[string]string, error) {
	reqCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	req, err := http.NewRequestWithContext(reqCtx, http.MethodGet, "https://open.er-api.com/v6/latest/IDR", nil)
	if err != nil {
		return nil, err
	}

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("unexpected status %d", resp.StatusCode)
	}

	var payload struct {
		Rates map[string]float64 `json:"rates"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&payload); err != nil {
		return nil, err
	}

	result := make(map[string]string, len(SupportedCurrencies))
	result["IDR"] = "1"
	for _, code := range SupportedCurrencies {
		if code == "IDR" {
			continue
		}
		if perIDR, ok := payload.Rates[code]; ok && perIDR > 0 {
			idrPerUnit := 1 / perIDR
			result[code] = fmt.Sprintf("%.4f", idrPerUnit)
		}
	}

	return result, nil
}
