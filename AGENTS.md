# Working on ricardoleal.me

This is a static Astro site published on GitHub Pages. Keep the public README to one line identifying the site. Keep contributor guidance here.

## Editing content

- Edit the homepage heading, introduction and topics in [src/pages/index.md](src/pages/index.md). A topic links to an archive only if a note or workshop has a matching tag.
- Add projects as Markdown files in `src/projects/` with `title`, `url` and an optional `description`. GitHub stars are fetched at build time; a failed lookup must not hide a project.
- Add notes in `src/pages/notes/` and workshop introductions in `src/pages/workshops/`. Follow an existing file: use the article layout, a title, and optional `description`, `date` (`YYYY-MM-DD`) and lowercase hyphenated `tags`. Write descriptions that contain the phrases people would search for; they become the meta description, social preview and structured data. Link to workshop exercises on GitHub rather than duplicating them.
- Treat example dates and content as placeholders. Do not invent dates, credentials or experience. Reading times and tag archives are generated, not hand-authored.
- Section discovery, order and sorting live in [src/lib/content.ts](src/lib/content.ts). Keep article imports lazy: their layout reads the same content index. Put URL-generating files in `src/pages/`, layouts in `src/layouts/` and shared UI in `src/components/`.

## Design and navigation

- Keep the homepage text-first, without an avatar. Preserve the `:$ ricardoleal_` wordmark: the prompt stays still, the name types once per browser, and the underscore blinks. Show the complete name immediately on later visits or with reduced motion. Reuse the CV fonts, theme colors and social footer. Respect keyboard focus.
- In the header, render the exact current page as text with `aria-current="page"`. On an article, its parent section remains a working link. Keep internal links relative to Astro's configured base path.
- Use the shared entry metadata component for tag links and reading time. Keep contact in the footer as a direct email link; do not introduce a contact form.
- SEO metadata is generated, not hand-authored: the site layout emits the canonical URL and Open Graph and Twitter tags for every page from the configured site URL, using the default social image in `public/og-default.png`, and the article layout adds `schema.org/Article` JSON-LD (headline, description, date, tags, image) through the layout's `head` slot. Pages pass `ogType` only when they are articles. Keep these in the layouts; do not add per-page meta tags or duplicate them in content files.

## Checking changes

Use Node.js 24 (as in CI) and npm. Run `npm ci` on a fresh checkout, `npm run dev` for local development and `npm run build` for static output. Restart the dev server after changing the Markdown processor in `astro.config.mjs`.

For routing changes, also build with `BASE_PATH=/sample-project npm run build` and inspect generated hrefs and canonical URLs. For UI changes, check narrow and wide layouts, both themes, and keyboard navigation. Edit source, not generated `dist/` files.
