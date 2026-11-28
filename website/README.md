# dufetelle.com — scientific curriculum and research

The deployed site is a static scientific curriculum with a title-page composition,
English/French navigation, education and experience, publications, computational
projects and a catalogue of Lean-verified mathematical results.

## Pages

- `/`: curriculum, research manuscripts, selected mathematical results and contact.
- `/lean/`: 55 result families, mathematical statements, attribution, references and
  links to 71 audited Lean declarations. Classical results are not attributed to
  the author of the formalization.
- `/colophon/`: typography, licences and mathematical attribution policy.
- `/cv/romain-dufetelle.pdf`: the supplied current CV.

The existing LSV manuscript PDF path is retained. Retired `/philoforge/` URLs
redirect to the title page. The previous site and its tests are preserved in
`archive/pre-cv-2026-11-28/`, outside the deployed `dist/` directory.

## Build and verification

From this directory:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
```

`data/lean-results.json` stores readable statements, exact Lean links and
attribution. `data/lean-audit.json` records the audited theorem names.
`data/references.json` stores the bibliography. `scripts/build.mjs` produces
static HTML and pre-rendered KaTeX/MathML; no math script runs in the browser.
The EB Garamond and KaTeX assets and their licences are served locally.

## Deployment

The existing Cloudflare Worker is `portefolio`, on custom domain `dufetelle.com`.
Workers Builds deploys the repository's `main` branch with the existing command
`npx wrangler@4.149.0 deploy --config website/wrangler.jsonc`. Generated assets
are committed so that this build command remains valid.

See [VERIFICATION.md](VERIFICATION.md) for the checks and their limits.
