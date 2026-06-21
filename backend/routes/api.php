<?php

use App\Http\Controllers\BoardController;
use App\Http\Controllers\BoardListController;
use App\Http\Controllers\CardController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\TagController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Tiny Kanban API — Forge 2 Edition 1 Qualifier
|--------------------------------------------------------------------------
| Boards -> Lists -> Cards, with Tags + Members + Comments.
*/

Route::get('/health', fn () => response()->json(['ok' => true]));

Route::apiResource('boards', BoardController::class);

Route::post('/boards/{board}/lists', [BoardListController::class, 'store']);
Route::patch('/lists/{list}', [BoardListController::class, 'update']);
Route::delete('/lists/{list}', [BoardListController::class, 'destroy']);

Route::post('/boards/{board}/members', [MemberController::class, 'store']);
Route::delete('/members/{member}', [MemberController::class, 'destroy']);

Route::post('/boards/{board}/tags', [TagController::class, 'store']);
Route::delete('/tags/{tag}', [TagController::class, 'destroy']);

Route::post('/lists/{list}/cards', [CardController::class, 'store']);
Route::patch('/cards/{card}', [CardController::class, 'update']);
Route::post('/cards/{card}/move', [CardController::class, 'move']);
Route::post('/cards/{card}/tags', [CardController::class, 'attachTag']);
Route::delete('/cards/{card}/tags/{tagId}', [CardController::class, 'detachTag']);
Route::delete('/cards/{card}', [CardController::class, 'destroy']);

Route::post('/cards/{card}/comments', [CommentController::class, 'store']);
Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);
