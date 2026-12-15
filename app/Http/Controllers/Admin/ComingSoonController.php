<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ComingSoonController extends Controller
{
    public function __invoke(Request $request, string $module): Response
    {
        return Inertia::render('Admin/ComingSoon', [
            'module' => Str::of($module)->replace('-', ' ')->title()->toString(),
        ]);
    }
}
