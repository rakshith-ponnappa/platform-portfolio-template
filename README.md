# platform-portfolio-template

A portfolio site for platform, SRE and DevOps engineers. Its signature section is **Break something**: visitors trigger a failure from one of your case studies, choose each next move and see why the runbook does it in that order.

![Home page with a sample profile](docs/home.png)

It also has case studies, projects, a career timeline drawn as a trace, a résumé page with PDF and JSON Resume, light and dark themes, a command palette, and a small question box that answers only from the site's own text, in the browser.

The person and the work in this repository are made up.

## Put your own site online

1. Click **Use this template** and name the new repository `<your-username>.github.io`.
2. In the new repository open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Edit the files below and push to `main`. The workflow builds, tests and publishes to `https://<your-username>.github.io`. It needs no secrets.

The first run may start before step 2 is done and fail to publish. Re-run it from the **Actions** tab.

For your own domain, set it in **Settings > Pages**. The site uses root-relative links, so it must sit at the root of a domain, not under `/some-repo/`.

## What to change

| File | What it holds |
|---|---|
| `src/data/profile.ts` | Name, headline, contact details, roles, certifications, skills. Start here |
| `src/content/work/*.mdx` | Case studies, each with an optional `drill` |
| `src/content/projects/*.mdx` | Projects |
| `src/assets/portrait.png` | Your photo |
| `src/data/evals.ts` | Test questions for the question box. Update them with your content |
| `public/favicon.svg`, `public/icon-*.png` | Icons |

Leave `phone` empty to hide it everywhere. Everything in these files becomes public, so name only clients you are allowed to name.

## Write a drill

A drill lives in the front matter of a case study:

```yaml
drill:
  title: "Lose the primary region"
  nodes:
    - { id: app, label: "App", at: [1, 1] }
    - { id: db, label: "Database", at: [2, 1] }
  edges: [[app, db]]
  steps:
    - do: "Take the database down"
      then: "What the visitor sees and why."
      set: { db: failed }
    - do: "Fail over"
      then: "Why this comes first."
      trap: { do: "Restart the app", why: "Why that would not help." }
      set: { db: ok }
  result: "Where the system ends up."
```

`at` is column and row, up to three columns. States are `ok`, `busy`, `failed` and `idle`. The first step breaks something, and `trap` is an optional wrong move with its reason. Drills work without JavaScript.

## Run it locally

Node 22.23 or later.

```bash
npm install
npm run dev          # http://localhost:4321
npm run check        # types
npm test             # unit tests
npm run test:e2e     # build, then every page on desktop and phone: errors, accessibility, links
npm run pdf          # résumé PDF from the built site, needs Chrome
```

## Limits

- The contact form opens the visitor's email app. There is no server to send mail.
- The question box finds and quotes passages. It does not generate text.
- With very little content it may refuse questions it could answer. `/evals/` shows how your test questions do.
- `public/_headers` sets security headers on Cloudflare and Netlify. GitHub Pages ignores it; the content security policy still applies because it is in the page.

## License

[MIT](LICENSE). The Archivo font is under the [SIL Open Font License](src/assets/fonts/archivo-OFL.txt).
