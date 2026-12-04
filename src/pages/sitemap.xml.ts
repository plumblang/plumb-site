import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../config/site';
import stdCatalog from '../data/std-catalog.json';

export const GET: APIRoute = async () => {
  const docs = (await getCollection('docs'))
    .filter((d) => (d.data.version ?? 'latest') === 'latest' && d.id !== 'quickstart')
    .sort((a, b) => a.data.order - b.data.order);

  const paths = [
    '/',
    '/download',
    '/docs',
    ...docs.map((doc) => `/docs/${doc.id}`),
    ...stdCatalog.domains.map((domain) => `/docs/std/${domain.id}`),
  ];
  const urls = paths
    .map((p) => `  <url>\n    <loc>${new URL(p, SITE.url).href}</loc>\n  </url>`)
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
