package commands

import (
	"context"

	"go.laravel.com/schedule"

	"app/actions"
)

func Schedule(ctx context.Context, s *schedule.Schedule) {
	s.Command("inspire").Hourly()

	s.Call("process-recurring-expenses", func(ctx context.Context) error {
		_, err := actions.ProcessDueRecurringExpenses(ctx)
		return err
	}).Daily()
}
