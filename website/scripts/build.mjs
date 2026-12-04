import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import katex from 'katex';
import { existenceTheorem } from './existence-theorem.mjs';
import { hestonTheorem } from './heston-theorem.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const results = JSON.parse(fs.readFileSync(path.join(root, 'data/lean-results.json'), 'utf8'));
const audit = JSON.parse(fs.readFileSync(path.join(root, 'data/lean-audit.json'), 'utf8'));
const references = JSON.parse(fs.readFileSync(path.join(root, 'data/references.json'), 'utf8'));
const github = 'https://github.com/dufeteller/dufetelle-math';
const docs = 'https://dufeteller.github.io/dufetelle-math';
const release = `${github}/releases/tag/v1.0.0`;
const currentRevision = '59e87c733b9a380795d69fc982ca082782a98557';
const source = `${github}/blob/${currentRevision}`;
const g0Guide = `${source}/docs/G0_FORMAL_SCOPE.md`;
const hestonGuide = `${source}/docs/HESTON_FORMAL_SCOPE.md`;
const conceptDoi = 'https://doi.org/10.5281/zenodo.24694795';
const versionDoi = 'https://doi.org/10.5281/zenodo.24694796';
const paper = references['dufetelle-paper'];
const book = references['dufetelle-book'];
const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const math = (text, displayMode = false) => katex.renderToString(text, { displayMode, throwOnError: true, output: 'htmlAndMathml', strict: 'error', trust: false });
const rich = text => String(text).split(/(\$[^$]+\$)/g).map(t => t.startsWith('$') ? math(t.slice(1, -1)) : esc(t)).join('');
const phrase = (english, _unusedFrench = '', tag = 'span', attrs = '') => `<${tag} ${attrs}>${esc(english)}</${tag}>`;
const reference = key => { const r = references[key]; return `<a href="${esc(r.url)}">${esc(r.author)}, <cite>${esc(r.title)}</cite> (${esc(r.year)})</a>`; };
const write = (name, text) => { const out = path.join(dist, name); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, text); };

const header = `<a class="skip" href="#main">Skip to content</a>
<header class="running-head"><a class="signature" href="/">DufetelleMath</a>
<nav aria-label="Main navigation"><a href="#theories">Theories</a><a href="#principal-theorems">Theorems</a><a href="#documentation">Documentation</a><a href="#references-citation">Citation</a></nav></header>`;
const footer = `<footer class="site-footer"><div><a href="/">DufetelleMath</a><span>Lean 4</span></div><p>A Library of Formal Mathematics</p><div><a href="${github}">GitHub</a><a href="${conceptDoi}">Concept DOI</a></div></footer>`;
const head = (title, description) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f5f1e7">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="https://dufetelle.com/">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="https://dufetelle.com/"><meta property="og:image" content="https://dufetelle.com/assets/social-preview.svg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="preload" href="/assets/fonts/eb-garamond-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css"><link rel="stylesheet" href="/assets/katex/katex.min.css"><script src="/assets/site.js" defer></script>
</head><body>${header}`;
const chapter = (number, title, id, subtitle = '') => `<section class="chapter" id="${id}" aria-labelledby="${id}-heading"><div class="chapter-heading"><p class="chapter-number">${number}.</p><div><h2 id="${id}-heading">${title}</h2>${subtitle ? `<p class="chapter-subtitle">${subtitle}</p>` : ''}</div></div><div class="chapter-copy">`;
const sourceLinks = item => item.lean.map(l => `<a href="${esc(l.url)}"><code>${esc(l.name)}</code></a>`).join(' · ');

function heatPlate() {
  const curves = [.5, 1, 2].map((t, k) => {
    const points = Array.from({ length: 201 }, (_, i) => { const x = -3.6 + i * 7.2 / 200; return [(x + 3.6) / 7.2 * 380 + 20, 112 - Math.exp(-x * x / (2 * t)) / Math.sqrt(2 * Math.PI * t) * 148]; });
    return `<path d="${points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ')}" class="kernel-curve curve-${k}"/>`;
  }).join('');
  return `<figure class="frontispiece"><svg viewBox="0 0 420 140" role="img" aria-labelledby="kernel-title kernel-desc"><title id="kernel-title">The heat kernel</title><desc id="kernel-desc">Three centred Gaussian probability densities, for times one half, one and two.</desc><path d="M13 112H407 M210 121V17" class="plate-axis"/><path d="M103 109V115 M317 109V115 M207 38H213 M207 75H213" class="plate-axis"/>${curves}<text x="405" y="129">x</text><text x="217" y="23">p</text></svg><figcaption>${math(String.raw`p_t(x)=\frac{1}{\sqrt{2\pi t}}e^{-x^2/(2t)}`)}<span>The heat kernel</span></figcaption></figure>`;
}

function selectedProof(item, label, statement, formula) {
  return `<article class="selected-theorem"><p class="theorem-origin">${esc(label)}</p><h3>${esc(item.title)}</h3><p>${rich(statement)}</p><div class="math-block" tabindex="0" role="region" aria-label="Mathematical statement">${math(formula, true)}</div><p class="reference-line">${item.references.map(reference).join('; ')}.</p><div class="text-links">${sourceLinks(item)}</div></article>`;
}

const mainTheorem = existenceTheorem({ math, phrase, reference, github });
const heston = hestonTheorem({ math, reference, source, hestonGuide });
const familyGroups = [...new Set(results.map(r => r.group))];
const theories = [
  ['Measure theory and functional analysis', 'Weak differentiation, Sobolev regularity, integrability, density roots and weighted Lp estimates.'],
  ['Probability and martingales', 'Conditional expectations, martingale criteria, Brownian characterisation and stochastic integration.'],
  ['Weak convergence and compactness', 'Tightness, convergence of probability laws, path-space compactness and occupation measures.'],
  ['Differential equations and diffusions', 'Scalar diffusions, weak Fokker–Planck equations, parabolic estimates and fixed-point results.'],
  ['Mathematical finance', 'Real-factor G0 and positive-factor Heston–LSV, with exact conditional-variance normalisation and true price martingales.']
];
const familyNotes = familyGroups.map(g => `<li>${esc(g)}</li>`).join('');
const theoremScope = `
<p class="small-note">The theorem gives existence of one weak solution under the stated assumptions. It does not assert uniqueness or strong existence for the coupled model. Its Brownian drivers are individually Brownian; random correlation does not imply that the pair is jointly Gaussian. No additive regularisation is used in the conditional-expectation denominator.</p>`;
const catalogUrl = `${source}/FORMALIZED_RESULTS_CATALOG.md`;
const installation = `<pre><code>[[require]]
name = "DufetelleMath"
git = "https://github.com/dufeteller/dufetelle-math"
rev = "v1.0.0"

# Then run:
lake update
lake build</code></pre>`;
const bibSoftware = `@software{dufetellemath2026,
  author = {Romain Dufetelle},
  title = {DufetelleMath: A Formal Mathematics Library in Lean 4},
  year = {2026},
  version = {1.0.0},
  doi = {10.5281/zenodo.24694796}
}`;
const referencesList = Object.keys(references).map(k => `<li>${reference(k)}${references[k].venue ? ` <span class="small-note">${esc(references[k].venue)}</span>` : ''}</li>`).join('');

fs.rmSync(dist, { recursive: true, force: true });
write('index.html', head('DufetelleMath — A Library of Formal Mathematics', 'An independent Lean 4 library with reusable mathematical foundations and machine-checked G0 and Heston–LSV weak-existence theorems.') + `<main id="main">
<section class="title-page"><p class="edition">Formal mathematics · Lean 4</p><h1>DufetelleMath</h1><p class="discipline">A Library of Formal Mathematics</p><p class="title-subtitle">Lean 4 · Verified mathematical statements · Reusable foundations</p>${heatPlate()}<p class="imprint"><span>Founded, authored and scientifically maintained by Romain Dufetelle</span><span>2026</span></p><p class="doi"><a href="${conceptDoi}"><img src="/assets/zenodo-concept-doi.svg" alt="Zenodo concept DOI: 10.5281/zenodo.24694795"></a></p></section>
<nav class="contents" aria-label="Contents"><h2>Contents</h2><ol>
<li><a href="#introduction"><span class="toc-number">I</span><span>Introduction</span><span class="leader"></span></a></li>
<li><a href="#foundations"><span class="toc-number">II</span><span>Mathematical Foundations</span><span class="leader"></span></a></li>
<li><a href="#theories"><span class="toc-number">III</span><span>Mathematical Theories</span><span class="leader"></span></a></li>
<li><a href="#principal-theorems"><span class="toc-number">IV</span><span>Principal Theorems</span><span class="leader"></span></a></li>
<li><a href="#documentation"><span class="toc-number">V</span><span>Documentation &amp; Installation</span><span class="leader"></span></a></li>
<li><a href="#publications"><span class="toc-number">VI</span><span>Scientific Publications</span><span class="leader"></span></a></li>
<li><a href="#references-citation"><span class="toc-number">VII</span><span>References &amp; Citation</span><span class="leader"></span></a></li>
</ol></nav>
${chapter('I', 'Introduction', 'introduction')}<p class="drop-cap">DufetelleMath is an independent library of formal mathematics in Lean 4. It makes selected results in analysis, probability and stochastic analysis available as machine-checked declarations, with a modular foundation layer that can be reused outside the local stochastic volatility application.</p><p>Classical results are attributed to their published sources. The library records exact statements, assumptions, source declarations and scope; formal verification is not a substitute for scholarly peer review.</p></div></section>
${chapter('II', 'Mathematical Foundations', 'foundations')}<p>The <code>Foundations</code> modules provide reusable results independently of the LSV application layer. The package pins Lean and Mathlib revisions and is installable as a Lake dependency.</p><p>The current <a href="${catalogUrl}">scientific catalogue</a> groups 55 result families with 72 audited Lean statements. Its <a href="${catalogUrl}#selected-results">selected results</a> link directly to reusable theorems and their imports.</p>
<ul class="theory-list">
<li><a href="${source}/Foundations/Analysis/WeightedDerivativeStrongLimit.lean#L29">Weighted weak derivatives</a> constructs a weak derivative of the limit under a uniform energy bound and the stated strong convergences.</li>
<li><a href="${source}/Foundations/MeasureTheory/CalibratedFluxConvergence.lean#L136">Strong convergence of calibrated fluxes</a> allows the limiting marginal to vanish.</li>
<li><a href="${source}/LSV/Analysis/ExponentialSobolevTransport.lean#L492">Sobolev transport under exponentiation</a> carries density roots and their weak derivatives to a positive factor coordinate under the stated integrability bounds.</li>
</ul><p>Original project material is released under <a href="${github}/blob/main/LICENSE">CC BY 4.0</a>. Vendored third-party components retain their own licences, as recorded in the <a href="${github}/blob/main/LICENSE-NOTICE.md">licence notices</a>.</p></div></section>
${chapter('III', 'Mathematical Theories', 'theories')}<p>The library covers the following areas through formal statements and supporting constructions:</p><ul class="theory-list">${theories.map(([title, desc]) => `<li><strong>${esc(title)}.</strong> ${esc(desc)}</li>`).join('')}</ul><details class="theorem-correspondence"><summary>Result families in the published catalogue</summary><ul>${familyNotes}</ul><p>See the <a href="${catalogUrl}">complete catalogue</a> for exact statements, references, limits and Lean declarations.</p></details></div></section>
${chapter('IV', 'Principal Theorems', 'principal-theorems', 'Calibrated weak existence for G0 and Heston–LSV')}<p>Both existence theorems construct a weak solution whose log-price law agrees with the prescribed scalar local-volatility law at every time.</p>
<div class="text-links" aria-label="LSV theorem statements">
<a href="#calibrated-existence">G0 with a real-valued factor</a>
<a href="#heston-lsv">Heston–LSV with a positive CIR factor</a>
</div>${mainTheorem}${theoremScope}${heston}${selectedProof(results[41], 'Classical theorem · Paul Lévy', String.raw`A continuous martingale $M$ starting from zero, for which $M_t^2-t$ is also a martingale, is Brownian with respect to the same filtration.`, String.raw`M_t-M_s\sim\mathcal N(0,t-s),\qquad M_t-M_s\perp\!\!\!\perp\mathcal F_s.`)}${selectedProof(results[4], 'Classical Sobolev calculus · formalized version', String.raw`For $1<r<2$, a weighted dissipation budget and the corresponding inverse-weight moment yield the weak derivative of $p^{1/r}$, including the set where $p=0$.`, String.raw`D_v(p^{1/r})=\frac1r p^{1/r-1}D_vp\quad\text{on}\{p>0\},\qquad D_v(p^{1/r})=0\quad\text{on}\{p=0\}.`)}<p class="catalogue-link"><a href="${catalogUrl}">Browse all ${audit.selection_families} result families</a><span>Statements, references, scope and exact Lean declarations.</span></p></div></section>
${chapter('V', 'Documentation & Installation', 'documentation')}<ul class="theory-list">
<li><strong>Read the mathematical statements.</strong> <a href="${g0Guide}">G0 guide</a> · <a href="${hestonGuide}">Heston–LSV guide</a></li>
<li><strong>Reuse a result in Lean.</strong> <a href="${github}/tree/${currentRevision}#reuse-a-result-in-lean">Minimal compiled example</a> · <a href="${source}/docs/IMPORTS.md">Import guide</a> · <a href="${catalogUrl}#selected-results">Selected reusable results</a></li>
<li><strong>Follow the proofs.</strong> <a href="${g0Guide}#proof-structure">G0 proof route</a> · <a href="${hestonGuide}#proof-structure">Heston–LSV proof route</a> · <a href="${source}/docs/README.md">Reading guide</a></li>
</ul>
<div class="text-links"><a href="${github}">Source repository</a><a href="${docs}/">Release 1.0.0 API reference</a><a href="${docs}/LSV/Guide.html">Release scientific guide</a><a href="${release}">Version 1.0.0 release</a></div><h3>Install with Lake</h3>${installation}<p>Use the <code>v1.0.0</code> tag to reproduce the archived release. Use the <a href="${github}/commit/${currentRevision}">published repository revision</a> to reproduce the Heston and documentation updates. The <a href="${github}/blob/main/lean-toolchain">Lean toolchain</a> and dependency revisions are pinned in the repository.</p></div></section>
${chapter('VI', 'Scientific Publications', 'publications')}<article class="publication"><p class="publication-type">Working monograph · 2026</p><h3><a href="${book.url}">${esc(book.title)}</a></h3><p class="publication-subtitle">Theory, Calibration and Numerical Methods</p><p class="byline">Romain Dufetelle</p><p>A working monograph on local stochastic volatility, including the model setting and mathematical context for the G0 and Heston weak-existence results.</p><p class="publication-note">Open working monograph · not peer reviewed · CC BY 4.0</p><div class="text-links"><a href="https://zenodo.org/records/23647895">Read on Zenodo</a><a class="doi" href="${book.url}">DOI: 10.5281/zenodo.23647895</a></div></article><article class="publication"><p class="publication-type">Research manuscript · 2026</p><h3><a href="${paper.url}">${esc(paper.title)}</a></h3><p class="byline">Romain Dufetelle</p><p>The research manuscript associated with the weak-existence and exact-calibration development.</p><p class="publication-note">Open working manuscript · not peer reviewed</p><div class="text-links"><a href="https://zenodo.org/records/23594980">Read on Zenodo</a><a class="doi" href="${paper.url}">DOI: 10.5281/zenodo.23594980</a></div></article></div></section>
${chapter('VII', 'References & Citation', 'references-citation')}<p>Use the version DOI when citing the exact 1.0.0 release. The concept DOI resolves to the record for all versions.</p><p class="doi"><a href="${conceptDoi}"><img src="/assets/zenodo-concept-doi.svg" alt="Zenodo concept DOI: 10.5281/zenodo.24694795"></a></p><p><strong>Concept DOI:</strong> <a href="${conceptDoi}">10.5281/zenodo.24694795</a> · <strong>Version 1.0.0 DOI:</strong> <a href="${versionDoi}">10.5281/zenodo.24694796</a></p><details class="citation"><summary>Software citation (BibTeX)</summary><pre id="bib-software"><code>${esc(bibSoftware)}</code></pre><button type="button" data-copy="bib-software">Copy citation</button><span class="copy-status" aria-live="polite"></span></details><h3>Scientific references</h3><ol class="bibliography">${referencesList}</ol><h3>Colophon</h3><p>This edition retains the site's scientific-book composition, EB Garamond typography, restrained paper palette, mathematical frontispiece, chapter hierarchy and responsive transitions. Equations are rendered locally with KaTeX and include MathML; reduced-motion preferences and keyboard focus are supported.</p><p>Founder, author and scientific maintainer: Romain Dufetelle. CC BY 4.0, with third-party notices preserved.</p></div></section>
</main>${footer}</body></html>`);

const notFoundHeader = header.replaceAll('href="#', 'href="/#');
write('404.html', head('Page not found — DufetelleMath', 'The requested page is not part of the DufetelleMath website.').replace(header, notFoundHeader) + `<main id="main" class="colophon"><p class="edition">404</p><h1>Page not found</h1><p>This page is not part of the DufetelleMath site.</p><p><a href="/">Return to the title page</a></p></main>${footer}</body></html>`);

fs.mkdirSync(path.join(dist, 'assets/fonts'), { recursive: true });
for (const f of ['eb-garamond-latin-400-normal.woff2', 'eb-garamond-latin-400-italic.woff2', 'eb-garamond-latin-500-normal.woff2']) fs.copyFileSync(path.join(root, 'node_modules/@fontsource/eb-garamond/files', f), path.join(dist, 'assets/fonts', f));
fs.cpSync(path.join(root, 'node_modules/katex/dist/fonts'), path.join(dist, 'assets/katex/fonts'), { recursive: true });
fs.copyFileSync(path.join(root, 'node_modules/katex/dist/katex.min.css'), path.join(dist, 'assets/katex/katex.min.css'));
for (const [name, from] of [['eb-garamond.txt', 'node_modules/@fontsource/eb-garamond/LICENSE'], ['katex.txt', 'node_modules/katex/LICENSE']]) { fs.mkdirSync(path.join(dist, 'assets/licenses'), { recursive: true }); fs.copyFileSync(path.join(root, from), path.join(dist, 'assets/licenses', name)); }
write('assets/style.css', fs.readFileSync(path.join(root, 'scripts/style.css'), 'utf8'));
write('assets/site.js', fs.readFileSync(path.join(root, 'scripts/site.js'), 'utf8'));
write('assets/favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#f5f1e7"/><path d="M8 8H56V56H8Z" fill="none" stroke="#b9ae98"/><text x="32" y="45" text-anchor="middle" font-family="Georgia,serif" font-size="39" fill="#29251f">D</text></svg>');
fs.copyFileSync(path.join(root, 'data/zenodo-concept-doi.svg'), path.join(dist, 'assets/zenodo-concept-doi.svg'));
write('assets/social-preview.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#f5f1e7"/><path d="M70 65H1130M70 565H1130" stroke="#b9ae98"/><text x="600" y="155" text-anchor="middle" fill="#655b4b" font-family="Georgia,serif" font-size="22" letter-spacing="3">FORMAL MATHEMATICS · LEAN 4</text><text x="600" y="305" text-anchor="middle" fill="#29251f" font-family="Georgia,serif" font-size="78">DufetelleMath</text><text x="600" y="375" text-anchor="middle" fill="#29251f" font-family="Georgia,serif" font-size="34">A Library of Formal Mathematics</text><text x="600" y="480" text-anchor="middle" fill="#651f26" font-family="Georgia,serif" font-size="23">Version 1.0.0</text></svg>`);
write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: https://dufetelle.com/sitemap.xml\n');
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://dufetelle.com/</loc><lastmod>2026-12-04</lastmod></url></urlset>\n');
write('_redirects', '/lean /#principal-theorems 301\n/lean/* /#principal-theorems 301\n/colophon /#references-citation 301\n/colophon/* /#references-citation 301\n/fr / 301\n/fr/* / 301\n/en / 301\n/en/* / 301\n/philoforge / 301\n/philoforge/* / 301\n/papers/dufetelle-weak-existence-exact-calibration-lsv.pdf https://zenodo.org/records/23594980 301\n');
write('_headers', `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'\n/assets/fonts/*\n  Cache-Control: public, max-age=604800\n/assets/katex/*\n  Cache-Control: public, max-age=604800\n`);
console.log(`Built the DufetelleMath portal with the 1.0.0 audit of ${audit.selection_families} result families and ${audit.representatives_checked} audited statements.`);
