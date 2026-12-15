/**
 * Cloudflare Worker Proxy for Telegram Bot API (Iran-hosted servers)
 * Deploy on Cloudflare Workers (free plan), optionally set PROXY_SECRET in Worker Variables,
 * and set TELEGRAM_API_BASE_URL=https://<your-worker>.workers.dev in backend/.env.
 */
export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    const url = new URL(request.url);
    if (!url.pathname.startsWith('/bot')) {
      return new Response('Not Found', { status: 404 });
    }

    if (env.PROXY_SECRET) {
      const incomingSecret = request.headers.get('X-Proxy-Secret') || '';
      if (incomingSecret !== env.PROXY_SECRET) {
        return new Response('Unauthorized', { status: 401 });
      }
    }

    const targetUrl = `https://api.telegram.org${url.pathname}${url.search}`;
    const body = await request.arrayBuffer();

    const tgResponse = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': request.headers.get('Content-Type') || 'application/json',
      },
      body,
    });

    return new Response(tgResponse.body, {
      status: tgResponse.status,
      headers: {
        'Content-Type': tgResponse.headers.get('Content-Type') || 'application/json',
      },
    });
  },
};
