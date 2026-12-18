import os
import re
from pathlib import Path
from django.contrib import admin
from django.urls import path, include, re_path
from django.http import JsonResponse, HttpResponse, Http404
from django.conf import settings
from django.views.static import serve


def api_root_view(request):
    return JsonResponse({
        "project": "AMIN.EZ Portfolio Full-Stack API",
        "domain": "aminez.ir",
        "version": "1.0.0",
        "status": "online",
        "endpoints": {
            "health": "/api/health/",
            "contact": "/api/contact/ [POST]",
            "projects": "/api/projects/",
            "skills": "/api/skills/",
            "profile": "/api/profile/",
        }
    })


def serve_frontend_asset(request, path):
    """
    Safely serve Vite compiled assets, images, media, videos, and fonts.
    Prevents directory traversal and blocks hidden/dotfile access.
    """
    normalized = path.replace('\\', '/').lstrip('/')
    parts = [p for p in normalized.split('/') if p]
    if not parts or any(p.startswith('.') or p == '..' for p in parts):
        raise Http404("Asset not found.")

    candidates = [
        settings.BASE_DIR.parent / 'front' / 'dist',
        getattr(settings, 'STATIC_ROOT', None),
        settings.BASE_DIR.parent / 'front' / 'public',
        settings.BASE_DIR.parent / 'front' / 'images',
    ]

    for doc_root in candidates:
        if not doc_root:
            continue
        resolved_root = Path(doc_root).resolve()
        resolved_file = (resolved_root / normalized).resolve()
        if not resolved_file.is_relative_to(resolved_root):
            continue
        if resolved_file.exists() and resolved_file.is_file():
            return serve(request, normalized, document_root=str(resolved_root))

    raise Http404("Asset not found.")


def frontend_view(request, filename='index.html'):
    """Serve the compiled frontend HTML or fallback to API overview."""
    dist_dir = settings.BASE_DIR.parent / 'front' / 'dist'
    target_file = dist_dir / filename
    if target_file.exists() and target_file.is_file():
        content_type = 'text/html' if filename.endswith('.html') else 'text/plain; charset=utf-8'
        response = HttpResponse(target_file.read_bytes(), content_type=content_type)
        response['Cache-Control'] = 'no-cache, must-revalidate, max-age=0'
        response['Pragma'] = 'no-cache'
        response['Expires'] = '0'
        return response

    # Fallback to staticfiles index.html
    staticfiles_index = Path(settings.STATIC_ROOT) / 'index.html'
    if staticfiles_index.exists() and staticfiles_index.is_file():
        response = HttpResponse(staticfiles_index.read_bytes(), content_type='text/html; charset=utf-8')
        response['Cache-Control'] = 'no-cache, must-revalidate, max-age=0'
        response['Pragma'] = 'no-cache'
        response['Expires'] = '0'
        return response

    # Fallback to dist index.html
    index_file = dist_dir / 'index.html'
    if index_file.exists():
        response = HttpResponse(index_file.read_bytes(), content_type='text/html; charset=utf-8')
        response['Cache-Control'] = 'no-cache, must-revalidate, max-age=0'
        response['Pragma'] = 'no-cache'
        response['Expires'] = '0'
        return response

    # If frontend has not been compiled yet, return API root
    return api_root_view(request)


def project_page_view(request, project_slug):
    """Serve specific project editorial case study HTML safely if available."""
    clean_slug = project_slug.replace('.html', '').split('?')[0].strip().lower()
    if not re.fullmatch(r'[a-z0-9-]+', clean_slug):
        raise Http404("Project page not found.")

    dist_dir = (settings.BASE_DIR.parent / 'front' / 'dist' / 'projects').resolve()
    project_html = (dist_dir / f"{clean_slug}.html").resolve()
    if project_html.is_relative_to(dist_dir) and project_html.exists() and project_html.is_file():
        response = HttpResponse(project_html.read_bytes(), content_type='text/html; charset=utf-8')
        response['Cache-Control'] = 'no-cache, must-revalidate, max-age=0'
        response['Pragma'] = 'no-cache'
        response['Expires'] = '0'
        return response

    # Check staticfiles projects
    static_dir = (Path(settings.STATIC_ROOT) / 'projects').resolve()
    static_project = (static_dir / f"{clean_slug}.html").resolve()
    if static_project.is_relative_to(static_dir) and static_project.exists() and static_project.is_file():
        response = HttpResponse(static_project.read_bytes(), content_type='text/html; charset=utf-8')
        response['Cache-Control'] = 'no-cache, must-revalidate, max-age=0'
        response['Pragma'] = 'no-cache'
        response['Expires'] = '0'
        return response

    return frontend_view(request, 'index.html')


ADMIN_URL = f"{settings.ADMIN_URL_PREFIX}/"

urlpatterns = [
    path(ADMIN_URL, admin.site.urls),
    path('api/', include('api.urls')),
    path('projects/', lambda request: project_page_view(request, 'all'), name='projects-archive-root'),
    path('projects/<slug:project_slug>/', project_page_view, name='project-detail-page'),
    path('projects/<slug:project_slug>.html', project_page_view, name='project-detail-html'),

    # English (/en) Routes
    path('en', frontend_view, name='frontend-home-en-no-slash'),
    path('en/', frontend_view, name='frontend-home-en'),
    path('en/projects/', lambda request: project_page_view(request, 'all'), name='projects-archive-root-en'),
    path('en/projects/<slug:project_slug>/', project_page_view, name='project-detail-page-en'),
    path('en/projects/<slug:project_slug>.html', project_page_view, name='project-detail-html-en'),

    # Frontend Assets, CSS, JS, Images, Videos, Fonts, Media, Static
    re_path(r'^(?P<path>(assets|images|media|videos|fonts)/.*)$', serve_frontend_asset, name='frontend-assets'),
    re_path(r'^(?P<path>[^/]+\.(?:ico|svg|png|jpg|jpeg|webp|pdf|txt|xml|json|mp4|webm))$', serve_frontend_asset, name='frontend-root-files'),
    re_path(r'^static/(?P<path>.*)$', serve_frontend_asset, name='static-files'),

    path('', frontend_view, name='frontend-home'),
]


