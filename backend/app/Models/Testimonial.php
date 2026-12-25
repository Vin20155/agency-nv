<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    protected $fillable = [
        'client_name',
        'role',
        'company',
        'avatar',
        'quote',
        'rating',
        'is_sample',
        'is_featured',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'is_sample' => 'boolean',
            'is_featured' => 'boolean',
        ];
    }
}
