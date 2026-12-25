<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DiscoveryBooking extends Model
{
    protected $fillable = [
        'full_name',
        'email',
        'company_name',
        'project_type',
        'preferred_date',
        'preferred_time',
        'project_description',
        'status',
        'admin_notes',
    ];

    protected function casts(): array
    {
        return [
            'preferred_date' => 'date:Y-m-d',
        ];
    }
}
