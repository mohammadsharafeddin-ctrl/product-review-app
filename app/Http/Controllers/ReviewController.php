<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Requests\SearchReviewRequest;
use App\Http\Requests\StoreReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\Response;


class ReviewController extends Controller
{
    public function index(SearchReviewRequest $request):AnonymousResourceCollection
    {
        //access function validated() within $request
        //like saying request.validate()

        $validated = $request->validated();
        
        //store in $search the value at key='search'
        //if exists, or, store '' instead
        $search = trim($validated['search'] ?? '');
        
        //access query() from the Review class
        $reviews = Review::query()
        //load user related to each review
            ->with('user:id,username')
            //  when (CONDITION, ...)
            //checking if $search is not an empty string
            ->when($search !== '', function ($query) use ($search){
                $query->where(function ($nestedQuery) use ($search){
                    $nestedQuery
                    ->where('title', 'like', "%{$search}%")
                    ->orWhere('body', 'like', "%{$search}%");
                });
                
            })
            ->latest()
            ->get();
            return ReviewResource::collection($reviews);
    }
    public function store(StoreReviewRequest $request): JsonResponse
    {
        $validated = $request->validated();

        //check for uploaded file
        $imagePath = $request->file('image') ? 
                         //store image file if uploaded inside review-images folder
                         //laravel's public storage disk
                         //laravel generates a unique flename like
                         //review-images/xxxx.jpeg = $imagePath
                        $request->file('image')->store('review-images', 'public')
                        : null;

            //get loggedin user
        $review = $request->user()->reviews()->create([ //create the review
            'title' => $validated['title'], //take the validated title and store it in the review's title column
            'body' => $validated['body'],
            'rating' => $validated['rating'],
            'image_path' => $imagePath,
        ]);

        return response()->json(
            new ReviewResource($review->load('user:id,username')),
            201
        );
    }
}
