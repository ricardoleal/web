import type { APIRoute } from 'astro';
import { getSections } from '../lib/content';

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error('Set `site` in astro.config.mjs to generate llms.txt');

  const sections = await getSections();
  const abs = (path: string) => new URL(path, site).href;

  const body = `# Ricardo Leal
> Infrastructure notebook: SRE, DevOps, Platform Engineering, Kubernetes, Terraform.

${sections.map((section) => `## ${section.title}
${section.description}

${section.items.map((item) =>
  `- [${item.title}](${item.url.startsWith('http') ? item.url : abs(item.url)})${item.description ? `: ${item.description}` : ''}`
).join('\n')}
`).join('\n')}`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
