import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { golden } from '../src/data/evals';
import { profile } from '../src/data/profile';

const routes = [...readFileSync('dist/sitemap-0.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

for (const route of routes) {
  test(`${route} loads cleanly and is accessible`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const res = await page.goto(route);
    expect(res!.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, 'page scrolls sideways').toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
    // The status page looks for an optional API, which a static host answers with 404.
    expect(errors.filter((e) => !/404/.test(e))).toEqual([]);
  });
}

test('internal links resolve', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const route of routes) {
    await page.goto(route);
    for (const href of await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!.split('#')[0]))) if (href) seen.add(href);
  }
  seen.delete(profile.resumePdf); // made by `npm run pdf` in the deploy workflow
  const broken: string[] = [];
  for (const href of seen) if ((await request.get(href)).status() !== 200) broken.push(href);
  expect(broken).toEqual([]);
});

test('the home page shows the profile name', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText(profile.name);
});

test('ask answers a known question from the site', async ({ page }) => {
  await page.goto('/ask/');
  await page.locator('#ask-q').fill(golden[0].q);
  await page.locator('#ask-q').press('Enter');
  await expect(page.locator('[data-ask]')).toContainText('Here’s what this site says', { timeout: 15_000 });
});
