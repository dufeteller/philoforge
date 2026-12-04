export function hestonTheorem({ math, reference, source, hestonGuide }) {
  const hestonLean = `${source}/LSV/MainTheorems/HestonCalibratedWeakExistence.lean`;
  const feller = math(String.raw`\nu>1`);
  const nuDef = math(String.raw`\nu=2\kappa\theta/\xi^2>1`);
  const cirParams = math(String.raw`\kappa,\theta,\xi>0,\quad |\rho|<1`);
  const factorPositive = math(String.raw`Y_0>0`);
  const prices = math(String.raw`\mathbb E[e^{X_0}]<\infty`);
  const positiveMoments = math(String.raw`\mathbb E[Y_0^m]<\infty`);
  const inverseMoments = math(String.raw`\mathbb E[Y_0^{-p}]<\infty`);
  const rangeInverse = math(String.raw`0<p<\nu`);
  const A = math(String.raw`A_t=a(t,X_t)Y_t/M(t,X_t)`);
  const conditional = math(String.raw`M(t,X_t)=\mathbb E[Y_t\mid\sigma(X_t)]`);
  const cirEquations = math(String.raw`\begin{aligned}dX_t&=-\tfrac12 A_t\,dt+\sqrt{A_t}\,dW_t,\\dY_t&=\kappa(\theta-Y_t)\,dt+\xi\sqrt{Y_t}\,dB_t,\\d\langle W,B\rangle_t&=\rho\,dt.\end{aligned}`, true);
  const sobolev = math(String.raw`\begin{gathered}p\in L^1((\delta,T);W^{1,1}(\mathbb R^2)),\\p^{1/r}\in L^r((\delta,T);W^{1,r}(\mathbb R^2)),\\0<\delta<T,\qquad 1<r<2\nu/(1+\nu).\end{gathered}`, true);
  const oneMoment = math(String.raw`\mathbb E[Y_0^{-\alpha}]<\infty`);
  const oneExponent = math(String.raw`\alpha>0`);
  return `<article class="selected-theorem complete-theorem" id="heston-lsv" aria-labelledby="heston-title">
<p class="theorem-origin">LSV existence theorem · Romain Dufetelle</p>
<h3 id="heston-title">Calibrated weak existence for Heston–LSV</h3>
<p>For a positive Cox–Ingersoll–Ross (CIR) factor with strict Feller ratio ${feller},
there exists a weak solution with exact scalar-marginal calibration and positive-time Sobolev regularity.</p>
<div class="text-links">
<a href="${hestonGuide}">Mathematical guide and proof route</a>
<a href="${hestonLean}#L17">Lean theorem for a joint initial law</a>
<a href="${hestonLean}#L31">Point-initial theorem</a>
</div>
<details class="theorem-hypotheses">
<summary>Hypotheses and conclusions</summary>
<div class="hypotheses-body">
<h4>Hypotheses</h4>
<ol class="hypothesis-list">
<li><strong>Local variance.</strong> On a finite positive horizon, the Borel local variance
is uniformly bounded above and away from zero, has two bounded Borel weak spatial derivatives
and has a spatially continuous section at almost every time. The derivative bounds hold almost everywhere on the horizon.</li>
<li><strong>CIR parameters.</strong> ${cirParams} and ${nuDef}.</li>
<li><strong>Initial law.</strong> The joint law satisfies ${factorPositive} almost surely,
${prices}, ${positiveMoments} for every positive integer <i>m</i>, and
${inverseMoments} for every ${rangeInverse}. A deterministic initial point
with positive factor satisfies the moment requirements.</li>
</ol>
<h4>Conclusions</h4>
<p>The joint continuous path law has the prescribed initial distribution. The factor
is positive along almost every path throughout the horizon. With ${A} for a
positive Borel moment <i>M</i>, the equations on this law are</p>
<div class="math-block" tabindex="0" role="region" aria-label="Calibrated Heston stochastic equations">${cirEquations}</div>
<p>The conditional identity ${conditional} holds almost surely for almost every time.
At every time the log-price has the scalar local-volatility marginal, and the discounted
price <i>e</i><sup><i>X</i><sub><i>t</i></sub></sup> is a true martingale on the same law.</p>
<p>The occupation measure on the physical price and factor coordinates has density <i>p</i> with</p>
<div class="math-block" tabindex="0" role="region" aria-label="Positive-time Sobolev regularity">${sobolev}</div>
</div>
</details>
<h4>Tightness of the approximating paths</h4>
<p>With the positive factor moments and the initial exponential price moment above,
a single moment ${oneMoment} for any ${oneExponent} suffices for
tightness and subsequence extraction in the logarithmic factor coordinate. The limit has
the initial law of the pair (log-price, log-factor). The existence theorem takes the full
inverse-moment range above.</p>
<p class="reference-line">${reference('dufetelle-book')}.</p>
<div class="text-links">
<a href="${source}/LSV/Heston/Limits/PathTightness.lean#L598">Lean tightness theorem</a>
<a href="${hestonGuide}#estimates-for-the-approximating-laws">CIR moment and defect estimates</a>
</div>
</article>`;
}
