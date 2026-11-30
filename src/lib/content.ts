export interface Item {
  title: string;
  url: string;
  description?: string;
  stars?: number;
  date?: string;
  minutes?: number;
  tags?: string[];
}

export interface Section {
  id: string;
  title: string;
  description: string;
  items: Item[];
}

export function sectionUrl(id: string): string {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${id}/`;
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

export function formatDate(date: string): string {
  return dateFormat.format(new Date(date));
}

export function readingMinutes(text: string): number {
  return Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 200));
}

export function tagSlug(text: string): string {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

interface PageFile {
  frontmatter: { title?: unknown; description?: unknown; date?: unknown; tags?: unknown };
  url?: string;
  rawContent?: () => string;
}

interface ProjectFile {
  frontmatter: { title?: unknown; url?: unknown; description?: unknown };
}

const repository = /^https:\/\/github\.com\/([^/]+)\/([^/#?]+?)(?:\.git)?\/?$/;
const tagName = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// A YAML date reaches us as a Date, or as its ISO string once the page module is serialized.
function isoDate(value: unknown, file: string): string | undefined {
  if (value === undefined) return undefined;
  const text = value instanceof Date ? value.toISOString() : value;
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}(T[\d:.]+Z)?$/.test(text) || Number.isNaN(Date.parse(text))) {
    throw new Error(`${file} has an invalid date; use YYYY-MM-DD`);
  }
  return text.slice(0, 10);
}

function tagList(value: unknown, file: string): string[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || !value.every((tag) => typeof tag === 'string' && tagName.test(tag))) {
    throw new Error(`${file} has invalid tags; use a list of lowercase words, e.g. [terraform, tls-certificates]`);
  }
  return value;
}

async function pages(files: Record<string, () => Promise<PageFile>>): Promise<Item[]> {
  return Promise.all(Object.entries(files).map(async ([file, load]) => {
    const page = await load();
    const { title } = page.frontmatter;
    if (typeof title !== 'string' || !title.trim() || !page.url) {
      throw new Error(`${file} must have a title and a generated page URL`);
    }
    return {
      title,
      url: `${page.url.replace(/\/$/, '')}/`,
      description: typeof page.frontmatter.description === 'string' ? page.frontmatter.description : undefined,
      date: isoDate(page.frontmatter.date, file),
      minutes: page.rawContent ? readingMinutes(page.rawContent()) : undefined,
      tags: tagList(page.frontmatter.tags, file),
    };
  }));
}

// Stars are decorative, so a failed lookup is reported and the project is listed without them.
async function githubStars(url: string): Promise<number | undefined> {
  const match = repository.exec(url);
  if (!match) return undefined;

  const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'personal-website' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  try {
    const response = await fetch(`https://api.github.com/repos/${match[1]}/${match[2]}`, {
      headers,
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`GitHub responded with HTTP ${response.status}`);
    const { stargazers_count } = await response.json();
    if (typeof stargazers_count !== 'number') throw new Error('Response has no star count');
    return stargazers_count;
  } catch (error) {
    console.warn(`Could not fetch stars for ${url}:`, error);
    return undefined;
  }
}

async function projects(files: Record<string, ProjectFile>): Promise<Item[]> {
  return Promise.all(Object.entries(files).map(async ([file, { frontmatter }]) => {
    const { title, url, description } = frontmatter;
    if (typeof title !== 'string' || !title.trim() || typeof url !== 'string' || !/^https?:\/\//.test(url)) {
      throw new Error(`${file} must have a title and an http(s) url`);
    }
    return {
      title,
      url,
      description: typeof description === 'string' ? description : undefined,
      stars: await githubStars(url),
    };
  }));
}

const byTitle = (a: Item, b: Item) => a.title.localeCompare(b.title);

// Dated pages come first, newest first; undated pages follow, by title.
const newestFirst = (a: Item, b: Item) => {
  if (a.date && b.date) return b.date.localeCompare(a.date) || byTitle(a, b);
  if (a.date) return -1;
  if (b.date) return 1;
  return byTitle(a, b);
};

const projectFiles = import.meta.glob<ProjectFile>('../projects/**/*.md', { eager: true });
// Article layouts import this module, so load their Markdown only when rendering.
const workshopFiles = import.meta.glob<PageFile>('../pages/workshops/**/*.md');
const noteFiles = import.meta.glob<PageFile>('../pages/notes/**/*.md');

let cachedSections: Promise<Section[]> | undefined;

export function getSections(): Promise<Section[]> {
  return cachedSections ??= loadSections();
}

async function loadSections(): Promise<Section[]> {
  const [projectItems, workshopItems, noteItems] = await Promise.all([
    projects(projectFiles),
    pages(workshopFiles),
    pages(noteFiles),
  ]);

  // Order here is the order on the homepage and in the navigation.
  const all: Section[] = [
    { id: 'projects', title: 'Projects', description: 'Tools I maintain on GitHub.', items: projectItems.sort(byTitle) },
    { id: 'workshops', title: 'Workshops', description: 'Hands-on exercises, with the instructions and code in the workshop repos.', items: workshopItems.sort(newestFirst) },
    { id: 'notes', title: 'Notes', description: 'Commands and field notes I come back to when running infrastructure.', items: noteItems.sort(newestFirst) },
  ];

  return all.filter((section) => section.items.length > 0);
}
