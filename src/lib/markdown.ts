// Markdown twin of each case study and project (/work/<slug>.md, /projects/<slug>.md), linked from the page head with
// rel="alternate" so agents can read the article without parsing HTML. Built from the same entries as the pages.
import type { CollectionEntry } from 'astro:content';
import { profile } from '../data/profile';

export const markdownPath = (kind: 'work' | 'projects', id: string) => `/${kind}/${id}.md`;

export function articleMarkdown(entry: CollectionEntry<'work'> | CollectionEntry<'projects'>, site: URL): string {
  const page = new URL(`/${entry.collection}/${entry.id}/`, site);
  const d = entry.data;
  const facts =
    entry.collection === 'work'
      ? [`Client: ${entry.data.client} (${entry.data.industry})`, `Role: ${entry.data.role}`, `Period: ${entry.data.period}`]
      : [`Code: ${entry.data.repo}`, `Status: ${entry.data.status}, ${entry.data.year}`];
  const summary = entry.collection === 'work' ? entry.data.summary : entry.data.tagline;
  // Site-relative links would lose their origin once the file is read outside the site.
  const body = (entry.body ?? '').replace(/\]\(\/(?!\/)/g, `](${page.origin}/`).trim();
  return [
    `# ${d.title}`,
    `> ${summary}`,
    [`Page: ${page}`, `Author: ${profile.fullName}`, ...facts, `Stack: ${d.stack.join(', ')}`].map((l) => `- ${l}`).join('\n'),
    d.metrics.length ? `Key numbers:\n\n${d.metrics.map((m) => `- ${m.value}: ${m.label}`).join('\n')}` : '',
    d.diagramAlt ? `Architecture: ${d.diagramAlt}` : '',
    body,
  ]
    .filter(Boolean)
    .join('\n\n')
    .concat('\n');
}

export const markdownResponse = (text: string) => new Response(text, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
