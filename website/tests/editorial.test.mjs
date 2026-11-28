import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const entries = JSON.parse(read('data/lean-results.json'));
const refs = JSON.parse(read('data/references.json'));
const audit = JSON.parse(read('data/lean-audit.json'));

test('Every displayed proof corresponds to an audited Lean declaration', () => {
  assert.equal(entries.length, 55);
  const checked = new Map(audit.theorems.map(t => [t.name, t]));
  const represented = [];
  for (const entry of entries) {
    assert.ok(entry.math.trim());
    assert.ok(entry.statement.trim());
    assert.ok(entry.limits.trim());
    for (const lean of entry.lean) {
      const actual = checked.get(lean.name);
      assert.ok(actual, lean.name);
      assert.equal(lean.file, actual.file);
      assert.equal(lean.line, actual.line);
      assert.equal(lean.url, `https://github.com/dufeteller/lean-lsv/blob/main/${actual.file}#L${actual.line}`);
      assert.ok(actual.axioms.every(a => ['propext', 'Classical.choice', 'Quot.sound'].includes(a)));
      represented.push(lean.name);
    }
  }
  assert.equal(represented.length, 71);
  assert.equal(new Set(represented).size, 71);
});

test('Classical and LSV attributions retain distinct bibliographical sources', () => {
  for (const entry of entries) {
    assert.ok(entry.references.length);
    for (const key of entry.references) assert.ok(refs[key], key);
    if (entry.kind === 'classical') {
      assert.ok(entry.references.some(key => !key.startsWith('dufetelle-')));
      assert.doesNotMatch(entry.attribution, /Romain Dufetelle/);
    } else {
      assert.ok(entry.references.includes('dufetelle-book'));
    }
  }
  assert.equal(entries[41].attribution, 'Lévy characterization');
  assert.ok(entries[43].references.includes('ito'));
  assert.ok(entries[5].references.includes('stampacchia'));
});

test('The catalogue renders all formulas and supports direct result links', () => {
  const html = read('dist/lean/index.html');
  assert.equal((html.match(/data-result data-kind=/g) || []).length, 55);
  assert.ok((html.match(/class="katex-display"/g) || []).length >= 55);
  assert.ok((html.match(/<math /g) || []).length >= 55);
  assert.doesNotMatch(html, /katex-error|NaN|undefined/);
  for (const e of entries) assert.ok(html.includes(`id="${e.id}"`));
  assert.ok(html.includes('id="result-search"') && html.includes('id="result-kind"'));
});

test('All local links, assets, fragment IDs and aria-labelledby targets exist', () => {
  const pages = ['index.html', 'lean/index.html', 'colophon/index.html', '404.html'];
  for (const page of pages) {
    const html = read('dist/' + page);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, page + ': duplicate IDs');
    for (const match of html.matchAll(/aria-labelledby="([^"]+)"/g)) {
      for (const id of match[1].split(/\s+/)) assert.ok(ids.includes(id), page + ': ' + id);
    }
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = match[1];
      if (/^(https?:|mailto:|data:)/.test(target)) continue;
      const [pathname, fragment] = target.split('#');
      let file = pathname ? (pathname.startsWith('/') ? path.join(dist, pathname.slice(1)) : path.join(dist, path.dirname(page), pathname)) : path.join(dist, page);
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      assert.ok(fs.existsSync(file), page + ': ' + target);
      if (fragment && file.endsWith('.html')) assert.ok(fs.readFileSync(file, 'utf8').includes(`id="${fragment}"`), page + ': ' + target);
    }
  }
});

test('The CV, legacy manuscript URL and retired-route redirects are preserved', () => {
  for (const name of ['cv/romain-dufetelle.pdf', 'papers/dufetelle-weak-existence-exact-calibration-lsv.pdf']) {
    assert.equal(fs.readFileSync(path.join(dist, name)).subarray(0, 5).toString(), '%PDF-');
  }
  assert.ok(!fs.existsSync(path.join(dist, 'philoforge')));
  assert.match(read('dist/_redirects'), /\/philoforge\/\* \/ 301/);
  assert.doesNotMatch(read('dist/index.html'), /PhiloForge|Spinoza|Philosophy/);
});

test('Pages identify the author and preserve the stated scientific boundaries', () => {
  const html = read('dist/index.html');
  assert.match(html, /not peer reviewed/);
  assert.match(html, /does not assert uniqueness or strong existence/);
  assert.match(html, /including Heston, are not all formalized end to end/);
  assert.match(html, /10\.5281\/zenodo\.23647895/);
  assert.match(html, /10\.5281\/zenodo\.23594980/);
  assert.doesNotMatch(html, /Professor Dufetelle|Dr\. Dufetelle|PhD in/);
  for (const page of ['index.html', 'lean/index.html', 'colophon/index.html']) {
    const text = read('dist/' + page);
    assert.match(text, /<html lang="en">/);
    assert.match(text, /<main id="main"/);
    assert.match(text, /rel="canonical"/);
  }
});

test('Foreground colours meet AA normal-text contrast against the paper background', () => {
  function luminance(hex) {
    const rgb = hex.match(/../g).map(v => parseInt(v, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
  }
  for (const colour of ['29251f', '655b4b', '651f26']) {
    const ratio = (luminance('f5f1e7') + .05) / (luminance(colour) + .05);
    assert.ok(ratio >= 4.5, colour + ': ' + ratio);
  }
});


test('The main Lean theorem is self-contained on both reading surfaces', () => {
  for (const page of ['index.html', 'lean/index.html']) {
    const html = read('dist/' + page);
    const theorem = html.slice(html.indexOf('<article class="selected-theorem complete-theorem"'), html.indexOf('</article>', html.indexOf('<article class="selected-theorem complete-theorem"')));
    assert.ok(theorem.includes('Growth notation, defined here'));
    assert.ok(theorem.includes('Complete hypotheses'));
    assert.ok(theorem.includes('Coefficient domains'));
    assert.ok(theorem.includes('Initial integrability assumptions'));
    assert.ok(theorem.includes('Complete calibrated stochastic differential system'));
    assert.ok(theorem.includes('Scalar target diffusion'));
    assert.ok(theorem.includes('Occupation measure identity'));
    assert.ok(theorem.includes('Positive-time global spatial Sobolev regularity'));
    assert.ok(theorem.includes('True price martingale.'));
    assert.ok(theorem.includes('No time derivative, derivative of b, price derivative of ρ'));
    assert.ok(theorem.includes('original_calibrated_weak_existence_point'));
    assert.ok(theorem.includes('ClassicalSourceDerivatives'));
    assert.ok(theorem.includes('Hypothèses complètes'));
    assert.doesNotMatch(theorem, /strictly positive density|unique strong solution|locally Lipschitz in/);
    assert.doesNotMatch(theorem, /katex-error|undefined/);
  }
});
