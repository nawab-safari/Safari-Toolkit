import type { IncomingMessage, ServerResponse } from 'node:http';

const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimit(key: string, max = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count += 1;
  return true;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const forwarded = req.headers['x-forwarded-for'];
  const clientIp = (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]?.trim()) || req.socket.remoteAddress || 'unknown';

  if (!rateLimit(clientIp)) {
    res.writeHead(429, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Too many requests. Please wait a minute and try again.' }));
    return;
  }

  const url = new URL(req.url || '/', 'http://localhost');
  const target = (url.searchParams.get('ip') || '').trim();
  if (!target || !/^[0-9a-fA-F.:]+$/.test(target)) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Please provide a valid IPv4 or IPv6 address.' }));
    return;
  }

  // Optional API key kept strictly on the server via environment variable.
  const token = process.env.IPINFO_TOKEN;
  const endpoint = token
    ? `https://ipinfo.io/${encodeURIComponent(target)}/json?token=${encodeURIComponent(token)}`
    : `https://ipwho.is/${encodeURIComponent(target)}`;

  try {
    const upstream = await fetch(endpoint);
    const data = await upstream.json();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  } catch {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'IP lookup provider is temporarily unavailable.' }));
  }
}
