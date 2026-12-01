# ricardoleal.me

Repository for [www.ricardoleal.me](https://www.ricardoleal.me): a static site with notes, workshops and projects.

## Stack

- [Astro](https://astro.build) with static output, deployed to GitHub Pages
- Markdown for content
- Node.js 24

## Agent skills

Skills used in this repository live in [`.agents/skills/`](.agents/skills) and are pinned in [`skills-lock.json`](skills-lock.json):

- [frontend-design](.agents/skills/frontend-design/SKILL.md): visual design guidance for UI work.

## Development

```sh
npm ci
npm run dev     # local development
npm run build   # static output in dist/
```
