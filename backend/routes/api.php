<?php

use App\Http\Controllers\Api\ResumeAnalysisController;
use Illuminate\Support\Facades\Route;

// Stateless public API routes (no auth, no database storage)
Route::get('/health', [ResumeAnalysisController::class, 'health']);
Route::post('/analyze', [ResumeAnalysisController::class, 'analyze']);
