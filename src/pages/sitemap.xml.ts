import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { TOOLS, getActiveCategories, getCategoryHref, getToolHref } from '../data/tools';

export const GET: APIRoute = () => {
  const staticPaths = [
    '/',
    '/tools/',
    '/about/',
    '/contact/',
    '/privacy-policy/',
    '/terms/',
  ];
  const categoryPaths = getActiveCategories().map((c) => `${getCategoryHref(c.slug)}/`);
  const toolPaths = TOOLS.map((t) => `${getToolHref(t.slug)}/`);
  const allUrls = [...staticPaths, ...categoryPaths, ...toolPaths];
  const lastmod = new Date().toISOString().split('T')[0];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (path) => `  <url>
    <loc>${SITE.url}${path}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
