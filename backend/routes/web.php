<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'name' => 'Forge2 Kanban API',
    'docs' => '/api/boards',
]));
