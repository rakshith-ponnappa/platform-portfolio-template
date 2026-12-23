import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { articleMarkdown, markdownResponse } from '../../lib/markdown';

export const getStaticPaths = (async () => {
  const items = await getCollection('projects');
  return items.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ entry: CollectionEntry<'projects'> }> = ({ props, site }) => markdownResponse(articleMarkdown(props.entry, site!));
