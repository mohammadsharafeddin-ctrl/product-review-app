<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreReviewRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */

    //make sure titel, body, rating, image are as required
    public function rules(): array
    {
        return 
            ['title' => ['required', 'string', 'max:120'],
                'body' => ['required', 'string', 'min:10', 'max:2000'],
                'rating' => ['required','numeric','between:1,5','multiple_of:0.5',],
                'image' => ['nullable','image','mimes:jpg,jpeg,png,webp', 'max:4096',],
            ];
    
    }
}
