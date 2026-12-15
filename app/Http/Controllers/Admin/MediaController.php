<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesUploads;
use App\Http\Controllers\Controller;
use App\Models\MediaFile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Inertia\Inertia;
use Inertia\Response;

class MediaController extends Controller
{
    use HandlesUploads;

    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('media.view'), 403);

        $search = $request->query('q');
        $type = $request->query('type');

        $files = MediaFile::query()
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('name', 'like', "%{$search}%")
                ->orWhere('file_name', 'like', "%{$search}%")))
            ->when($type, fn ($query) => $query->where('type', $type))
            ->latest()
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Admin/Media/Index', [
            'files' => $files,
            'filters' => ['q' => $search, 'type' => $type],
            'can' => [
                'create' => $request->user()->can('media.create'),
                'delete' => $request->user()->can('media.delete'),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->can('media.create'), 403);

        $request->validate([
            'files' => ['required', 'array', 'max:20'],
            'files.*' => [
                'file',
                'mimes:jpg,jpeg,png,webp,gif,pdf,doc,docx,xls,xlsx,ppt,pptx,mp4,webm,mp3,zip',
                'max:5120',
            ],
        ]);

        $count = 0;

        foreach ($request->file('files', []) as $file) {
            if (! $file instanceof UploadedFile) {
                continue;
            }

            $originalName = $file->getClientOriginalName();
            $mime = $file->getMimeType() ?: $file->getClientMimeType();
            $size = $file->getSize() ?: 0;
            $path = $this->storeUpload($file, 'media');

            MediaFile::create([
                'user_id' => $request->user()->id,
                'name' => $originalName,
                'file_name' => basename($path),
                'path' => ltrim($path, '/'),
                'url' => $path,
                'mime_type' => $mime,
                'size' => $size,
                'type' => $this->typeFor($mime),
            ]);

            $count++;
        }

        return back()->with('success', $count.' file'.($count === 1 ? '' : 's').' uploaded successfully.');
    }

    public function destroy(Request $request, MediaFile $media): RedirectResponse
    {
        abort_unless($request->user()->can('media.delete'), 403);

        $this->deleteUpload($media->url ?: '/'.$media->path);
        $media->delete();

        return back()->with('success', 'File deleted successfully.');
    }

    protected function typeFor(?string $mime): string
    {
        return match (true) {
            str_starts_with((string) $mime, 'image/') => 'image',
            str_starts_with((string) $mime, 'video/') => 'video',
            str_starts_with((string) $mime, 'audio/') => 'audio',
            in_array($mime, [
                'application/pdf',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'application/vnd.ms-excel',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'application/vnd.ms-powerpoint',
                'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                'application/zip',
            ], true) => 'document',
            default => 'other',
        };
    }
}
