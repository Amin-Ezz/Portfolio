import type { IncomingMessage, ServerResponse } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type Connect, type Plugin, defineConfig } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

function enLocaleRewritePlugin(): Plugin {
  const rewriteMiddleware = (
    req: IncomingMessage,
    _res: ServerResponse,
    next: Connect.NextFunction
  ): void => {
    if (!req.url) {
      next();
      return;
    }
    const qIdx = req.url.indexOf('?');
    const pathname = qIdx >= 0 ? req.url.slice(0, qIdx) : req.url;
    const query = qIdx >= 0 ? req.url.slice(qIdx) : '';

    if (pathname === '/en' || pathname === '/en/') {
      req.url = `/index.html${query}`;
    } else if (pathname === '/en/projects' || pathname === '/en/projects/') {
      req.url = `/projects/all.html${query}`;
    } else {
      const match = pathname.match(/^\/en\/projects\/([a-z0-9-]+)(?:\.html)?\/?$/i);
      if (match) {
        req.url = `/projects/${match[1]}.html${query}`;
      }
    }
    next();
  };

  return {
    name: 'en-locale-rewrite',
    configureServer(server) {
      server.middlewares.use(rewriteMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewriteMiddleware);
    }
  };
}

function preserveBackdropFilterPlugin(): Plugin {
  return {
    name: 'preserve-backdrop-filter',
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === 'asset' && file.fileName.endsWith('.css') && typeof file.source === 'string') {
          file.source = file.source.replace(/\{([^}]*)\}/g, (block, body: string) => {
            if (!body.includes('-webkit-backdrop-filter:') || /(?<!-webkit-)backdrop-filter:/.test(body)) {
              return block;
            }
            const patched = body.replace(
              /-webkit-backdrop-filter:([^;}]+)/g,
              (_m, val: string) => `-webkit-backdrop-filter:${val};backdrop-filter:${val}`
            );
            return `{${patched}}`;
          });
        }
      }
    }
  };
}

export default defineConfig({
  root: '.',
  publicDir: 'public',
  plugins: [enLocaleRewritePlugin(), preserveBackdropFilterPlugin()],
  server: {
    host: '127.0.0.1',
    // PORT is injected by the preview harness (autoPort); 3000 stays the local default
    port: process.env.PORT ? Number(process.env.PORT) : 3000,
    open: false,
    fs: {
      strict: true
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    outDir: 'dist',
    target: 'es2020',
    cssMinify: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        lumina: resolve(__dirname, 'projects/lumina.html'),
        modStyle: resolve(__dirname, 'projects/mod-style.html'),
        fitPredict: resolve(__dirname, 'projects/fit-predict.html'),
        projectManagement: resolve(__dirname, 'projects/project-management.html'),
        tripOs: resolve(__dirname, 'projects/trip-os.html'),
        allProjects: resolve(__dirname, 'projects/all.html')
      }
    }
  }
});
