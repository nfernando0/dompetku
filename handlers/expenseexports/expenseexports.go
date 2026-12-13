package expenseexports

import (
	"bytes"
	"encoding/csv"
	"strings"

	"go.laravel.com/date"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/handlers/expenses"
	"app/models"
)

func Show(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	filters, err := r.Query[expenses.Filters]()
	if err != nil {
		return web.Fail(err)
	}

	query := model.Query[models.Expense]().
		WhereEq("user_id", user.ID).
		With("wallet", "category").
		OrderByDesc("spent_at").
		OrderByDesc("id")

	if search := strings.TrimSpace(filters.Search); search != "" {
		query = query.WhereLike("title", "%"+search+"%", false)
	}
	if filters.WalletID > 0 {
		query = query.WhereEq("wallet_id", filters.WalletID)
	}
	if filters.CategoryID > 0 {
		query = query.WhereEq("category_id", filters.CategoryID)
	}
	if filters.Month != "" {
		if monthStart, err := date.Parse(filters.Month + "-01"); err == nil {
			monthEnd := monthStart.AddMonths(1).AddDays(-1)
			query = query.WhereBetween("spent_at", monthStart, monthEnd)
		}
	}

	rows, err := query.Get(r)
	if err != nil {
		return web.Fail(err)
	}

	var buf bytes.Buffer
	buf.Write([]byte{0xEF, 0xBB, 0xBF})

	writer := csv.NewWriter(&buf)
	_ = writer.Write([]string{"Tanggal", "Judul", "Kategori", "Dompet", "Nominal", "Catatan"})

	for _, exp := range rows {
		catName := "Tanpa Kategori"
		if exp.Category != nil {
			catName = exp.Category.Name
		}
		walletName := "-"
		if exp.Wallet != nil {
			walletName = exp.Wallet.Name
		}
		notes := ""
		if exp.Notes != nil {
			notes = *exp.Notes
		}
		_ = writer.Write([]string{
			exp.SpentAt.String(),
			exp.Title,
			catName,
			walletName,
			exp.Amount.String(),
			notes,
		})
	}
	writer.Flush()

	res := web.Text(buf.String())
	res.Header.Set("Content-Type", "text/csv; charset=utf-8")
	res.Header.Set("Content-Disposition", `attachment; filename="pengeluaran-dompetku.csv"`)

	return res
}
