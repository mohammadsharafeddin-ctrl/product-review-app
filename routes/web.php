<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\ReviewSuggestionController;

//every router in this group automatically starts wuth /api
//so instead of /api/login you just do /login, /logout, /reviews
Route::prefix('api')->group(function(){

    //GET /api/session calls AuthController::session()
    Route::get('/session', [AuthController::class, 'session']);

    //endpoints can be used by users not logged in i.e. guest
    Route::middleware('guest')->group(function(){
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
    });

    Route::post('/logout', [AuthController::class,'logout']) ->middleware('auth');
    
    Route::get('/reviews', [ReviewController::class, 'index']);
    
    Route::get('/review-titles', [ReviewSuggestionController::class, 'index']);

    Route::post('/reviews', [ReviewController::class, 'store'])->middleware('auth');

    
});

Route::view('/', 'welcome');
Route::view('/reviews', 'welcome');