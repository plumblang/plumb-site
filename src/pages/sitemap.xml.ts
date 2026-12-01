import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../config/site';

interface Entry {
  path: string;
  changefreq: 'weekly' | 'monthly';
  priority: string;
}

export const GET: APIRoute = async () => {
  const lastmod = new Date().toISOString().slice(0, 10);
  const docs = (await getCollection('docs')).sort((a, b) => a.data.order - b.data.order);
  const entries: Entry[] = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/download', changefreq: 'monthly', priority: '0.8' },
    { path: '/docs', changefreq: 'weekly', priority: '0.9' },
    ...docs.map((doc): Entry => ({ path: `/docs/${doc.id}`, changefreq: 'weekly', priority: '0.7' })),
  ];
  const urls = entries
    .map(
      (e) =>
        `  <url>\n    <loc>${new URL(e.path, SITE.url).href}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`,
    )
    .join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
