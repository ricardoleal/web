import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkAlert from 'remark-github-blockquote-alert';

// Wraps every table in a focusable, scrollable region so wide tables don't widen the page.
function rehypeScrollableTables() {
  const wrap = (node) => {
    if (!node.children) return;
    node.children = node.children.map((child) => {
      if (child.type === 'element' && child.tagName === 'table') {
        return {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-scroll'], role: 'region', tabIndex: 0, ariaLabel: 'Scrollable table' },
          children: [child],
        };
      }
      wrap(child);
      return child;
    });
  };
  return (tree) => wrap(tree);
}

export default defineConfig({
  site: 'https://www.ricardoleal.me',
  base: process.env.BASE_PATH || '/',
  markdown: {
    processor: unified({
      remarkPlugins: [remarkAlert],
      rehypePlugins: [rehypeScrollableTables],
    }),
  },
});
