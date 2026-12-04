import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const entries = JSON.parse(read('data/lean-results.json'));
const audit = JSON.parse(read('data/lean-audit.json'));

test('Published result links match the 1.0.0 declaration audit', () => {
  assert.equal(entries.length, audit.selection_families);
  assert.equal(audit.representatives_checked, 71);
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
      assert.equal(lean.url, `https://github.com/dufeteller/dufetelle-math/blob/v1.0.0/${actual.file}#L${actual.line}`);
      assert.ok(actual.axioms.every(a => ['propext', 'Classical.choice', 'Quot.sound'].includes(a)));
      represented.push(lean.name);
    }
  }
  assert.equal(represented.length, audit.representatives_checked);
  assert.equal(new Set(represented).size, audit.representatives_checked);
});

test('The edition follows the seven Roman-numbered scientific chapters', () => {
  const html = read('dist/index.html');
  for (const [id, title] of [
    ['introduction', 'Introduction'], ['foundations', 'Mathematical Foundations'],
    ['theories', 'Mathematical Theories'], ['principal-theorems', 'Principal Theorems'],
    ['documentation', 'Documentation &amp; Installation'], ['publications', 'Scientific Publications'],
    ['references-citation', 'References &amp; Citation']
  ]) {
    assert.ok(html.includes(`href="#${id}"`));
    assert.ok(html.includes(title));
  }
  assert.match(html, /DufetelleMath/);
  assert.match(html, /A Library of Formal Mathematics/);
  assert.match(html, /Founded, authored and scientifically maintained by Romain Dufetelle/);
});

test('The public site is English-only and contains no personal portfolio material', () => {
  const html = read('dist/index.html');
  assert.match(html, /<html lang="en">/);
  assert.doesNotMatch(html, /data-language|data-en=|data-fr=|language-switch|Curriculum vitae|Download my CV|Biographical notice|Experience &amp; education|LinkedIn|\/cv\/|\/fr\//i);
  assert.ok(!html.includes('dufeteller/lean-lsv'));
  assert.ok(!html.includes('/assets/social-preview.png'));
  assert.doesNotMatch(html, /\.codex|\bCodex\b|weekly quota|budget remaining|tokens remaining|checkpoint|task remains/i);
  assert.ok(!html.includes('/Users/romain'));
  for (const pathName of ['cv', 'lean', 'colophon', 'papers']) assert.ok(!fs.existsSync(path.join(dist, pathName)));
  assert.doesNotMatch(read('dist/_redirects'), /\/cv(?:\/\*|\.pdf)? \/ 410/);
  assert.match(read('dist/_redirects'), /\/fr\/\* \/ 301/);
});

test('The calibrated theorem displays its hypotheses, conclusions and release declarations', () => {
  const html = read('dist/index.html');
  const start = html.indexOf('<article class="selected-theorem complete-theorem"');
  const theorem = html.slice(start, html.indexOf('</article>', start));
  for (const phrase of ['Growth notation, defined here', 'Complete hypotheses', 'Coefficient domains', 'Initial integrability assumptions', 'Complete calibrated stochastic differential system', 'Scalar target diffusion', 'Occupation measure identity', 'Positive-time global spatial Sobolev regularity', 'True price martingale.', 'No time derivative, derivative of b, price derivative of ρ']) assert.ok(theorem.includes(phrase), phrase);
  assert.match(theorem, /calibrated_weak_existence/);
  assert.match(theorem, /calibrated_weak_existence_point/);
  assert.match(theorem, /blob\/v1\.0\.0\/LSV\/MainTheorems\/CalibratedWeakExistence\.lean#L101/);
  assert.doesNotMatch(theorem, /Hypothèses complètes|strictly positive density|unique strong solution|locally Lipschitz in|katex-error|undefined/);
  assert.match(html, /does not assert uniqueness or strong existence/);
});

test('The Heston statement and approximation result have separate scopes and source links', () => {
  const html = read('dist/index.html');
  assert.match(html, /href="#heston-lsv"/);
  const start = html.indexOf('<article class="selected-theorem complete-theorem" id="heston-lsv"');
  assert.ok(start >= 0);
  const theorem = html.slice(start, html.indexOf('</article>', start));
  assert.match(theorem, /HestonCalibratedWeakExistence\.lean#L17/);
  assert.match(theorem, /HestonCalibratedWeakExistence\.lean#L31/);
  assert.match(theorem, /PathTightness\.lean#L598/);
  assert.match(theorem, /logarithmic factor coordinate/);
  assert.match(theorem, /Hypotheses and conclusions/);
  assert.ok(theorem.includes(String.raw`1<r<2\nu/(1+\nu)`.replaceAll('<', '&lt;')));
});

test('The mathematics renders locally and the generated pages have valid local references', () => {
  const html = read('dist/index.html');
  assert.ok((html.match(/class="katex-display"/g) || []).length >= 5);
  assert.ok((html.match(/<math /g) || []).length >= 5);
  assert.doesNotMatch(html, /katex-error|NaN|undefined/);
  for (const page of ['index.html', '404.html']) {
    const text = read('dist/' + page);
    const ids = [...text.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, page + ': duplicate IDs');
    for (const match of text.matchAll(/aria-labelledby="([^"]+)"/g)) {
      for (const id of match[1].split(/\s+/)) assert.ok(ids.includes(id), page + ': ' + id);
    }
    for (const match of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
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

test('Repository, documentation, release and both DOI links are public and distinct', () => {
  const html = read('dist/index.html');
  for (const href of [
    'https://github.com/dufeteller/dufetelle-math',
    'https://github.com/dufeteller/dufetelle-math/releases/tag/v1.0.0',
    'https://dufeteller.github.io/dufetelle-math/',
    'https://dufeteller.github.io/dufetelle-math/LSV/Guide.html',
    'https://doi.org/10.5281/zenodo.24694795',
    'https://doi.org/10.5281/zenodo.24694796'
  ]) assert.ok(html.includes(href), href);
  assert.match(html, /zenodo-concept-doi\.svg/);
  assert.match(read('dist/assets/zenodo-concept-doi.svg'), /zenodo\.24694795/);
  assert.match(read('dist/assets/social-preview.svg'), /DufetelleMath/);
});

test('The established palette retains AA contrast for normal text', () => {
  function luminance(hex) {
    const rgb = hex.match(/../g).map(v => parseInt(v, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
  }
  for (const colour of ['29251f', '655b4b', '651f26']) {
    const ratio = (luminance('f5f1e7') + .05) / (luminance(colour) + .05);
    assert.ok(ratio >= 4.5, colour + ': ' + ratio);
  }
});
