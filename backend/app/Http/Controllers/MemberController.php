<?php

namespace App\Http\Controllers;

use App\Models\Board;
use App\Models\Member;
use Illuminate\Http\Request;

class MemberController extends Controller
{
    public function store(Request $request, Board $board)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'avatar_color' => 'nullable|string|max:7',
        ]);

        return $board->members()->create($data);
    }

    public function destroy(Member $member)
    {
        $member->delete();

        return response()->noContent();
    }
}
