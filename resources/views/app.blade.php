@php
    try {
        $siteSettings = \App\Models\WebsiteSetting::allKeyed();
    } catch (\Throwable $e) {
        $siteSettings = collect();
    }

    $siteName = $siteSettings->get('business_name') ?: config('app.name', 'Nexora Business');
    $favicon = $siteSettings->get('favicon');
    $metaDescription = $siteSettings->get('meta_description');
    $metaKeywords = $siteSettings->get('meta_keywords');
    $robots = $siteSettings->get('robots');
    $ogTitle = $siteSettings->get('og_title') ?: $siteSettings->get('meta_title') ?: $siteName;
    $ogDescription = $siteSettings->get('og_description') ?: $metaDescription;
    $ogImage = $siteSettings->get('og_image');
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    @if ($metaDescription)
        <meta name="description" content="{{ $metaDescription }}">
    @endif
    @if ($metaKeywords)
        <meta name="keywords" content="{{ $metaKeywords }}">
    @endif
    @if ($robots)
        <meta name="robots" content="{{ $robots }}">
    @endif
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="{{ $siteName }}">
    <meta property="og:title" content="{{ $ogTitle }}">
    @if ($ogDescription)
        <meta property="og:description" content="{{ $ogDescription }}">
    @endif
    @if ($ogImage)
        <meta property="og:image" content="{{ url($ogImage) }}">
    @endif
    <meta name="twitter:card" content="summary_large_image">

    @if ($favicon)
        <link rel="icon" href="{{ $favicon }}">
    @endif

    @php
        $primaryColor = (string) $siteSettings->get('primary_color', '');
    @endphp
    @if (preg_match('/^#[0-9A-Fa-f]{6}$/', $primaryColor))
        <style>:root { --color-primary: {{ $primaryColor }} !important; }</style>
    @endif

    <title inertia>{{ config('app.name', 'Nexora Business') }}</title>

    {{-- Anti-flash theme bootstrap: apply saved/system theme before first paint --}}
    <script>
        (function () {
            try {
                var stored = localStorage.getItem('theme');
                var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                var isDark = stored ? stored === 'dark' : prefersDark;
                document.documentElement.classList.toggle('dark', isDark);
                document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
            } catch (e) {
                /* ignore */
            }
        })();
    </script>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">

    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @inertiaHead
</head>
<body>
    @inertia
</body>
</html>
