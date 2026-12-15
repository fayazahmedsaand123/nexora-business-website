<?php

namespace App\Http\Controllers\Admin\Concerns;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

trait HandlesUploads
{
    protected function storeUpload(UploadedFile $file, string $folder, ?string $prefix = null): string
    {
        $directory = public_path("assets/uploads/{$folder}");

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $base = $prefix ?: pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        $name = Str::slug($base).'-'.Str::random(8).'.'.$file->getClientOriginalExtension();

        $file->move($directory, $name);

        return "/assets/uploads/{$folder}/{$name}";
    }

    protected function deleteUpload(?string $path): void
    {
        if ($path && str_starts_with($path, '/assets/uploads/')) {
            $file = public_path(ltrim($path, '/'));

            if (is_file($file)) {
                @unlink($file);
            }
        }
    }
}
