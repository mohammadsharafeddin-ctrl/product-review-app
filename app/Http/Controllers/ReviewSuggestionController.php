<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Requests\SearchReviewRequest;
use App\Models\Review;
use Illuminate\Http\JsonResponse;


class ReviewSuggestionController extends Controller
{
    public function index(SearchReviewRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $search = trim($validated['search'] ?? '');

        if (mb_strlen($search) < 2){
            return response()->json(['data' => []]);
        }

        $titles = Review::query()
            ->where('title', 'like', "%{$search}%")
            ->select('title')
            ->distinct()
            ->orderBy('title')
            ->limit(8)
            ->pluck('title');

        return response()->json(['data' => $titles]);
}
}
