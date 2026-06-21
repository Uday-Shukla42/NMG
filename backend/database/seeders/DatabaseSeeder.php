<?php

namespace Database\Seeders;

use App\Models\Board;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $board = Board::create([
            'name' => 'Forge2 Qualifier Build',
            'description' => 'The tiny Kanban board, built by OpenClaw + Hermes.',
        ]);

        $todo = $board->lists()->create(['name' => 'To Do', 'position' => 0]);
        $doing = $board->lists()->create(['name' => 'Doing', 'position' => 1]);
        $done = $board->lists()->create(['name' => 'Done', 'position' => 2]);

        $alice = $board->members()->create(['name' => 'Alice', 'email' => 'alice@example.com', 'avatar_color' => '#6366f1']);
        $bob = $board->members()->create(['name' => 'Bob', 'email' => 'bob@example.com', 'avatar_color' => '#f59e0b']);

        $bug = $board->tags()->create(['name' => 'bug', 'color' => '#ef4444']);
        $design = $board->tags()->create(['name' => 'design', 'color' => '#8b5cf6']);

        $card1 = $todo->cards()->create([
            'title' => 'Set up Slack bot scopes',
            'description' => 'Add chat:write, channels:history etc and reinstall the app.',
            'member_id' => $alice->id,
            'position' => 0,
            'due_date' => now()->addDays(2),
        ]);
        $card1->tags()->attach($bug->id);

        $card2 = $doing->cards()->create([
            'title' => 'Wire OpenClaw to #agent-coder',
            'description' => 'Socket mode patch + gateway running.',
            'member_id' => $bob->id,
            'position' => 0,
            'due_date' => now()->subDay(),
        ]);
        $card2->tags()->attach($design->id);

        $done->cards()->create([
            'title' => 'Create GitHub repo',
            'description' => 'forge2-qualifier-<yourname>, public.',
            'member_id' => $alice->id,
            'position' => 0,
        ]);
    }
}
