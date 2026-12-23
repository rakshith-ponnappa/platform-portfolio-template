import type { APIRoute } from 'astro';
import { profile } from '../data/profile';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: `${profile.name} · ${profile.headline}`,
      short_name: profile.name,
      description: profile.tagline,
      start_url: '/',
      scope: '/',
      display: 'browser',
      background_color: '#0a2124',
      theme_color: '#0a2124',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    }),
    { headers: { 'content-type': 'application/manifest+json' } },
  );
