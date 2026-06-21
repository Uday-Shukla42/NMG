<?php

namespace App\Http\Controllers;

use App\Models\Card;
use App\Models\Comment;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function store(Request $request, Card $card)
    {
        $data = $request->validate([
            'body' => 'required|string|max:2000',
            'member_id' => 'nullable|exists:members,id',
        ]);

        $comment = $card->comments()->create($data);

        return $comment->load('member');
    }

    public function destroy(Comment $comment)
    {
        $comment->delete();

        return response()->noContent();
    }
}
