import type { APIRoute } from 'astro';
import { getSections, sectionUrl } from '../lib/content';

const newest = (dates: (string | undefined)[]) => dates.filter(Boolean).sort().pop();

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error('Set `site` in astro.config.mjs to generate a sitemap');

  const sections = await getSections();
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const urls = new Map<string, string | undefined>();

  urls.set(`${base}/`, newest(sections.flatMap((section) => section.items.map((item) => item.date))));

  const tagDates = new Map<string, (string | undefined)[]>();
  for (const section of sections) {
    urls.set(sectionUrl(section.id), newest(section.items.map((item) => item.date)));
    if (section.id === 'projects') continue; // Project items link to GitHub, not to pages on this site.
    for (const item of section.items) {
      urls.set(item.url, item.date);
      for (const tag of item.tags ?? []) {
        tagDates.set(tag, [...(tagDates.get(tag) ?? []), item.date]);
      }
    }
  }
  if (tagDates.size > 0) {
    urls.set(`${base}/tags/`, newest([...tagDates.values()].flat()));
  }
  for (const [tag, dates] of tagDates) {
    urls.set(`${base}/tags/${tag}/`, newest(dates));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...urls].map(([path, lastmod]) =>
  `  <url><loc>${new URL(path, site).href}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`
).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
