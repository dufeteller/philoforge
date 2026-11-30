# DufetelleMath official website

This folder contains the English scientific portal for [DufetelleMath](https://github.com/dufeteller/dufetelle-math), a formal mathematics library in Lean 4.

The single-page edition uses the site's established scientific-book composition, EB Garamond typography, paper palette, Roman-numbered chapters, contents, mathematical frontispiece, KaTeX equations, transitions and colophon. It links to the versioned source, release, scientific guide and generated doc-gen4 reference without reproducing the API documentation.

## Build and verification

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
```

The build produces static English HTML, locally served EB Garamond and KaTeX assets, pre-rendered HTML/MathML equations, a sitemap, redirects and security headers. Result declarations link to the immutable `v1.0.0` source tag. The result and audit data are copied from the qualified public release.

## Deployment

The existing Cloudflare Worker is `portefolio` on the `dufetelle.com` custom domain. Cloudflare Workers Builds deploys `dufeteller/philoforge` from `main` with `website/wrangler.jsonc`. The checked-in `dist/` folder is the deployable static asset directory.
