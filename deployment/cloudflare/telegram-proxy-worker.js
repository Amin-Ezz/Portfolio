/**
 * Cloudflare Worker Proxy for Telegram Bot API (Iran-hosted servers)
 * Deploy on Cloudflare Workers, set PROXY_SECRET in Worker Secrets,
 * and set TELEGRAM_API_BASE_URL + TELEGRAM_PROXY_SECRET in backend/.env.
 */

const ALLOWED_PATH_RE = /^\/bot\d+:[A-Za-z0-9_-]{20,}\/sendMessage$/;
const MAX_BODY_BYTES = 32768;

function timingSafeEqual(a, b) {
  const enc = new TextEncoder();
  const bytesA = enc.encode(a);
  const bytesB = enc.encode(b);
  const maxLen = Math.max(bytesA.length, bytesB.length);
  let diff = bytesA.length ^ bytesB.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (bytesA[i] ?? 0) ^ (bytesB[i] ?? 0);
  }
  return diff === 0;
}

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    if (!env.PROXY_SECRET) {
      return new Response('Service Unavailable: PROXY_SECRET is not configured', { status: 503 });
    }

    const incomingSecret = request.headers.get('X-Proxy-Secret') || '';
    if (!timingSafeEqual(incomingSecret, env.PROXY_SECRET)) {
      return new Response('Unauthorized', { status: 401 });
    }

    const url = new URL(request.url);
    if (url.search !== '' || !ALLOWED_PATH_RE.test(url.pathname)) {
      return new Response('Not Found', { status: 404 });
    }

    const contentLength = Number(request.headers.get('Content-Length') || '0');
    if (contentLength > MAX_BODY_BYTES) {
      return new Response('Payload Too Large', { status: 413 });
    }

    const body = await request.arrayBuffer();
    if (body.byteLength > MAX_BODY_BYTES) {
      return new Response('Payload Too Large', { status: 413 });
    }

    const targetUrl = `https://api.telegram.org${url.pathname}`;
    const tgResponse = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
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
