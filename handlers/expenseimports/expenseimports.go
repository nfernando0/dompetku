package expenseimports

import (
	"bytes"
	"context"
	"encoding/csv"
	"fmt"
	"io"
	"regexp"
	"strings"
	"time"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/numeric"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

type ImportCSV struct {
	WalletID int64       `json:"wallet_id"`
	File     *web.Upload `json:"file"`
}

func (f *ImportCSV) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.WalletID, rule.Required),
		rule.Field(&f.File, rule.Required, rule.File, rule.Mimes("csv", "text/csv", "text/plain"), rule.Max(2048)),
	)
}

var nonNumericAmountRe = regexp.MustCompile(`[^0-9.,]`)

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[ImportCSV]()
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	wallet, err := model.Query[models.Wallet]().
		WhereEq("id", form.WalletID).
		WhereEq("user_id", user.ID).
		First(r)
	if db.IsNotFound(err) {
		return web.Invalid("wallet_id", "Dompet tidak ditemukan.")
	}
	if err != nil {
		return web.Fail(err)
	}

	f, err := form.File.Open()
	if err != nil {
		return web.Fail(err)
	}
	defer f.Close()

	rawBytes, err := io.ReadAll(f)
	if err != nil {
		return web.Fail(err)
	}
	rawBytes = bytes.TrimPrefix(rawBytes, []byte{0xEF, 0xBB, 0xBF})

	reader := csv.NewReader(bytes.NewReader(rawBytes))
	reader.FieldsPerRecord = -1
	if firstLine, _, _ := bytes.Cut(rawBytes, []byte("\n")); bytes.Contains(firstLine, []byte(";")) && !bytes.Contains(firstLine, []byte(",")) {
		reader.Comma = ';'
	}

	records, err := reader.ReadAll()
	if err != nil {
		return web.Invalid("file", "File CSV tidak dapat dibaca. Pastikan format CSV valid.")
	}
	if len(records) < 2 {
		return web.Invalid("file", "File CSV harus memiliki baris header dan minimal 1 baris transaksi.")
	}

	colIndex := mapHeaders(records[0])
	titleIdx, hasTitle := colIndex["title"]
	amountIdx, hasAmount := colIndex["amount"]
	dateIdx, hasDate := colIndex["date"]
	if !hasTitle || !hasAmount || !hasDate {
		return web.Invalid("file", "Header CSV wajib memuat kolom Tanggal, Judul, dan Nominal.")
	}

	categories, err := model.Query[models.Category]().
		WhereEq("user_id", user.ID).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}
	catByName := make(map[string]int64, len(categories))
	for _, cat := range categories {
		catByName[strings.ToLower(strings.TrimSpace(cat.Name))] = cat.ID
	}

	type parsedRow struct {
		spentAt    date.Date
		title      string
		categoryID *int64
		amount     numeric.Decimal
		notes      *string
	}

	rowsToImport := make([]parsedRow, 0, len(records)-1)
	for i, record := range records[1:] {
		lineNum := i + 2
		if isEmptyRow(record) {
			continue
		}

		rawDate := cellAt(record, dateIdx)
		parsedDate, err := parseFlexibleDate(rawDate)
		if err != nil {
			return web.Invalid("file", fmt.Sprintf("Baris %d: format tanggal %q tidak valid (gunakan YYYY-MM-DD atau DD/MM/YYYY).", lineNum, rawDate))
		}

		title := cellAt(record, titleIdx)
		if title == "" {
			return web.Invalid("file", fmt.Sprintf("Baris %d: kolom Judul tidak boleh kosong.", lineNum))
		}

		rawAmount := cellAt(record, amountIdx)
		amount, err := parseFlexibleAmount(rawAmount)
		if err != nil || amount.Cmp(numeric.FromInt(1)) < 0 {
			return web.Invalid("file", fmt.Sprintf("Baris %d: nominal %q tidak valid.", lineNum, rawAmount))
		}

		var categoryID *int64
		if catIdx, ok := colIndex["category"]; ok {
			if catName := strings.ToLower(cellAt(record, catIdx)); catName != "" {
				if id, found := catByName[catName]; found {
					categoryID = &id
				}
			}
		}

		var notes *string
		if notesIdx, ok := colIndex["notes"]; ok {
			if n := cellAt(record, notesIdx); n != "" {
				notes = &n
			}
		}

		rowsToImport = append(rowsToImport, parsedRow{
			spentAt:    parsedDate,
			title:      title,
			categoryID: categoryID,
			amount:     amount,
			notes:      notes,
		})
	}

	if len(rowsToImport) == 0 {
		return web.Invalid("file", "Tidak ada baris transaksi yang valid untuk diimpor.")
	}

	err = db.Transaction(r, func(ctx context.Context) error {
		for _, row := range rowsToImport {
			if _, err := actions.RecordExpense(
				ctx,
				user,
				&wallet,
				row.categoryID,
				row.title,
				row.notes,
				row.amount,
				row.spentAt,
			); err != nil {
				return err
			}
		}
		return nil
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", fmt.Sprintf("Berhasil mengimpor %d pengeluaran dari CSV.", len(rowsToImport)))

	return web.Back()
}

func mapHeaders(header []string) map[string]int {
	cols := make(map[string]int)
	for i, raw := range header {
		key := strings.ToLower(strings.TrimSpace(raw))
		switch key {
		case "tanggal", "date", "spent_at", "tgl":
			cols["date"] = i
		case "judul", "title", "keterangan", "deskripsi", "description":
			cols["title"] = i
		case "nominal", "amount", "jumlah", "total":
			cols["amount"] = i
		case "kategori", "category":
			cols["category"] = i
		case "catatan", "notes", "note":
			cols["notes"] = i
		}
	}
	return cols
}

func cellAt(record []string, idx int) string {
	if idx < 0 || idx >= len(record) {
		return ""
	}
	return strings.TrimSpace(record[idx])
}

func isEmptyRow(record []string) bool {
	for _, cell := range record {
		if strings.TrimSpace(cell) != "" {
			return false
		}
	}
	return true
}

func parseFlexibleDate(raw string) (date.Date, error) {
	for _, layout := range []string{"2006-01-02", "02/01/2006", "02-01-2006", "2006/01/02"} {
		if t, err := time.Parse(layout, raw); err == nil {
			return date.Of(t), nil
		}
	}
	return date.Date{}, fmt.Errorf("invalid date: %s", raw)
}

func parseFlexibleAmount(raw string) (numeric.Decimal, error) {
	cleaned := nonNumericAmountRe.ReplaceAllString(raw, "")
	if cleaned == "" {
		return numeric.Decimal{}, fmt.Errorf("empty amount")
	}

	// Normalize Indonesian/US thousand separators:
	// e.g. "50.000" -> "50000", "50.000,00" -> "50000.00", "50,000.00" -> "50000.00"
	if strings.Contains(cleaned, ",") && strings.Contains(cleaned, ".") {
		if strings.LastIndex(cleaned, ",") > strings.LastIndex(cleaned, ".") {
			cleaned = strings.ReplaceAll(cleaned, ".", "")
			cleaned = strings.ReplaceAll(cleaned, ",", ".")
		} else {
			cleaned = strings.ReplaceAll(cleaned, ",", "")
		}
	} else if strings.Contains(cleaned, ",") {
		parts := strings.Split(cleaned, ",")
		if len(parts) == 2 && len(parts[1]) <= 2 {
			cleaned = parts[0] + "." + parts[1]
		} else {
			cleaned = strings.ReplaceAll(cleaned, ",", "")
		}
	} else if strings.Count(cleaned, ".") > 1 {
		cleaned = strings.ReplaceAll(cleaned, ".", "")
	} else if strings.Contains(cleaned, ".") {
		parts := strings.Split(cleaned, ".")
		if len(parts) == 2 && len(parts[1]) == 3 {
			cleaned = parts[0] + parts[1]
		}
	}

	return numeric.Parse(cleaned)
}
