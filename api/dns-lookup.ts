import type { IncomingMessage, ServerResponse } from 'node:http';
import dns from 'node:dns/promises';

const ALLOWED_TYPES = new Set(['A', 'AAAA', 'MX', 'TXT', 'CNAME', 'NS']);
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
  const domain = (url.searchParams.get('domain') || '').trim().toLowerCase();
  const type = (url.searchParams.get('type') || 'A').toUpperCase();

  if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain)) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Please provide a valid domain name (for example: example.com).' }));
    return;
  }

  if (!ALLOWED_TYPES.has(type)) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Unsupported DNS record type.' }));
    return;
  }

  try {
    const records = await dns.resolve(domain, type);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ domain, type, records }));
  } catch {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: `No ${type} records found for ${domain}.` }));
  }
}
