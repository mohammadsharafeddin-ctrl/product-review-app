<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ReviewResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'body' => $this->body,
            'rating' => (float) $this->rating,
            'image_url'=> $this->image_path ? Storage::disk('public')->url($this->image_path) : null,
            'author'=> [
                'id' => $this->user->id,
                'username' => $this->user->username,
            ],
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
//function is to convert a Review model into
//the exact JSON format that React receives
//returns an array which laravel converts to json