<?php

namespace App\Http\Controllers;

use App\Models\Board;
use Illuminate\Http\Request;

class BoardController extends Controller
{
    public function index()
    {
        return Board::withCount(['lists', 'members'])->latest()->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
        ]);

        $board = Board::create($data);

        // Seed sensible default lists so a new board isn't empty.
        foreach (['To Do', 'Doing', 'Done'] as $i => $name) {
            $board->lists()->create(['name' => $name, 'position' => $i]);
        }

        return $board->load('lists.cards', 'members', 'tags');
    }

    public function show(Board $board)
    {
        return $board->load([
            'lists.cards.tags',
            'lists.cards.member',
            'members',
            'tags',
        ]);
    }

    public function update(Request $request, Board $board)
    {
        $data = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string|max:1000',
        ]);

        $board->update($data);

        return $board;
    }

    public function destroy(Board $board)
    {
        $board->delete();

        return response()->noContent();
    }
}
