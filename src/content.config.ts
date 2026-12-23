import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const metric = z.object({ value: z.string(), label: z.string() });

/** What a system in a drill can be doing. Mirrors the status colours in global.css. */
const drillState = z.enum(['ok', 'busy', 'failed', 'idle']);

// A failure drill: the case study's own decisions as a runbook the visitor can run. It lives beside the text it is
// drawn from; every `then`, `why` and `result` has to be supported by that text.
const drill = z
  .object({
    title: z.string(),
    nodes: z.array(z.object({ id: z.string(), label: z.string(), at: z.tuple([z.number().int().min(1).max(3), z.number().int().min(1).max(3)]), state: drillState.default('ok') })),
    edges: z.array(z.tuple([z.string(), z.string()])),
    /** The first step is the failure; the rest are the response. `trap` is the tempting wrong move. */
    steps: z
      .array(z.object({ do: z.string(), then: z.string(), trap: z.object({ do: z.string(), why: z.string() }).optional(), set: z.record(z.string(), drillState) }))
      .min(3),
    result: z.string(),
  })
  .superRefine((d, ctx) => {
    const ids = new Set(d.nodes.map((n) => n.id));
    const used = [...d.edges.flat(), ...d.steps.flatMap((s) => Object.keys(s.set))];
    for (const id of used) if (!ids.has(id)) ctx.addIssue({ code: 'custom', message: `drill refers to an unknown node "${id}"` });
  });

// Client engagements, written as postmortem/RFC-style case studies.
const work = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    client: z.string(),
    industry: z.string(),
    employer: z.string(),
    period: z.string(),
    role: z.string(),
    summary: z.string(),
    clouds: z.array(z.string()).default([]),
    stack: z.array(z.string()),
    metrics: z.array(metric).default([]),
    diagram: z.string().optional(),
    diagramAlt: z.string().optional(),
    repo: z.url().optional(),
    drill: drill.optional(),
    order: z.number(),
    featured: z.boolean().default(false),
  }),
});

// Open-source repositories, written as engineering deep-dives.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    repo: z.url(),
    tagline: z.string(),
    category: z.enum(['ai', 'platform', 'tools']),
    year: z.number(),
    status: z.enum(['active', 'archived']).default('active'),
    stack: z.array(z.string()),
    highlights: z.array(z.string()),
    metrics: z.array(metric).default([]),
    diagram: z.string().optional(),
    diagramAlt: z.string().optional(),
    order: z.number(),
  }),
});

export const collections = { work, projects };
