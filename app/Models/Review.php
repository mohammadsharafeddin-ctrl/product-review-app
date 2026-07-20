<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class Review extends Model
{
    /** @use HasFactory<UserFactory> */
    use HasFactory;

    protected $fillable = [
        'title',
        'body',
        'rating',
        'image_path',
    ];

   
    protected function casts(): array{
        return[
            'rating'=> 'decimal:1',
        ];
    }
    public function user(): BelongsTo{
        return $this->belongsTo(User::class);
    }
}
