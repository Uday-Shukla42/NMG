<?php

namespace App\Console\Commands;

use App\Mail\CardDueSoonMail;
use App\Models\Card;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class SendDueSoonAlerts extends Command
{
    protected $signature = 'cards:send-due-alerts {--days=1 : alert this many days before due}';

    protected $description = 'Email members whose cards are due within N days and have not yet been alerted.';

    public function handle(): int
    {
        $days = (int) $this->option('days');

        $cards = Card::query()
            ->whereNotNull('due_date')
            ->whereNotNull('member_id')
            ->whereNull('due_alert_sent_at')
            ->whereDate('due_date', '<=', now()->addDays($days))
            ->whereDate('due_date', '>=', now())
            ->with('member', 'list')
            ->get();

        foreach ($cards as $card) {
            if (! $card->member?->email) {
                continue;
            }

            Mail::to($card->member->email)->send(new CardDueSoonMail($card));
            $card->update(['due_alert_sent_at' => now()]);

            $this->info("Alert sent for card #{$card->id} ({$card->title}) to {$card->member->email}");
        }

        $this->info("Done. {$cards->count()} alert(s) processed.");

        return self::SUCCESS;
    }
}
