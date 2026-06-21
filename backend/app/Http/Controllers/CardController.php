<?php

namespace App\Http\Controllers;

use App\Models\BoardList;
use App\Models\Card;
use Illuminate\Http\Request;

class CardController extends Controller
{
    public function store(Request $request, BoardList $list)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'member_id' => 'nullable|exists:members,id',
            'due_date' => 'nullable|date',
        ]);

        $position = $list->cards()->max('position') + 1;

        $card = $list->cards()->create([
            ...$data,
            'position' => $position,
        ]);

        return $card->load('tags', 'member');
    }

    public function update(Request $request, Card $card)
    {
        $data = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'member_id' => 'nullable|exists:members,id',
            'due_date' => 'nullable|date',
        ]);

        $card->update($data);

        return $card->load('tags', 'member');
    }

    /**
     * Move a card to a different list and/or position.
     * This is the action behind drag-and-drop / "move card between lists".
     */
    public function move(Request $request, Card $card)
    {
        $data = $request->validate([
            'list_id' => 'required|exists:lists,id',
            'position' => 'required|integer|min:0',
        ]);

        $card->update([
            'list_id' => $data['list_id'],
            'position' => $data['position'],
        ]);

        return $card->load('tags', 'member');
    }

    public function attachTag(Request $request, Card $card)
    {
        $data = $request->validate([
            'tag_id' => 'required|exists:tags,id',
        ]);

        $card->tags()->syncWithoutDetaching([$data['tag_id']]);

        return $card->load('tags');
    }

    public function detachTag(Card $card, $tagId)
    {
        $card->tags()->detach($tagId);

        return $card->load('tags');
    }

    public function destroy(Card $card)
    {
        $card->delete();

        return response()->noContent();
    }
}
