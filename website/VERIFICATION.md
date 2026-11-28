# Website verification — 28 November 2026

## Completed

- Production assets built successfully; all 55 displayed mathematical formulas
  render with KaTeX and include MathML. No formula parse error was accepted.
- Seven website checks passed: exact audited Lean links; distinct classical/LSV
  attribution; catalogue coverage; local links, fragments and ARIA references;
  retained PDF paths and retired-route redirects; scientific scope; text contrast.
- The eleven applicable fixture, archive and source-registry checks passed after
  the former website was archived. Its Lean source files were not changed.
- Cloudflare deploy dry run succeeded with the existing Worker/domain configuration.
- Visual checks in the embedded browser covered desktop (1280 px), tablet
  (768 px), and mobile (375 and 320 px), including French navigation. No page-wide
  horizontal overflow was observed. Long formulas scroll within their own region.
- Search, empty-search feedback, accent-insensitive lookup and direct theorem
  links were exercised. The selected theorem opens from its URL fragment.
- EB Garamond, Baskerville and Times New Roman were compared visually; EB
  Garamond was selected. The heat-kernel illustration is computed from actual
  Gaussian density formulas.

## Size and accessibility

The title-page HTML is about 15 KB gzipped and the entire mathematical catalogue
about 61 KB gzipped, before fonts and other assets. The small interaction script
is about 1.3 KB gzipped. These are asset sizes, not field performance scores.

The site uses semantic HTML, visible keyboard focus, local fonts, MathML and
print styles. Primary and secondary text colours exceed the AA normal-text
contrast threshold on the paper background. This is not a certification of
full WCAG compliance. Separate Firefox/Safari/Chromium matrix testing and an
independent accessibility audit have not been performed.

The manuscripts remain identified as working documents, not peer-reviewed
publications. The assembled Lean result concerns the real-valued G0 branch;
it does not claim full formalization of every Heston or other book application.

## Self-contained existence statement

The home page and mathematical catalogue now share one complete, bilingual
statement derived from `original_calibrated_weak_existence` and its point-initial
specialization. The growth class, coefficient domains, weak derivatives, initial
integrability, scalar target, full SDE, conditioning, calibration, regularity
and martingale conclusion are written out. Exact declaration and structure
links provide the correspondence. No local Lipschitz or classical derivative
assumption has been imported from the book into this Lean statement.

The initial law version retains precisely the Gaussian factor budget and first
exponential price moment of the terminal theorem. No strict positivity of the
scalar density or strong uniqueness conclusion is added. This is a presentation
change; no Lean proof term was modified.

All eight website checks passed. English/French content and formula preservation
were checked in the browser, with no page-wide overflow at 1280 or 375 pixels.
