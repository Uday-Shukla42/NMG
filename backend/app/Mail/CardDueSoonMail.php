<?php

namespace App\Mail;

use App\Models\Card;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class CardDueSoonMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Card $card)
    {
    }

    public function build()
    {
        return $this->subject("Due soon: {$this->card->title}")
            ->view('emails.card-due-soon')
            ->with(['card' => $this->card]);
    }
}
