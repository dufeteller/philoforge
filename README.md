> The personal site at dufetelle.com is now a scientific curriculum and Lean
> result catalogue. Its current sources and instructions are in [website/](website/README.md).
> The former PhiloForge web interface is preserved under
> `website/archive/pre-cv-2026-11-28/` and is not deployed.

# PhiloForge

A collaborative library of philosophical axioms, reusable theories, and custom universes.

The platform checks what follows from chosen assumptions; it does not determine philosophical truth. The repository includes the bilingual website at [dufetelle.com/philoforge](https://dufetelle.com/philoforge/), a source library, a map of precompiled conditional Lean proofs, and an interactive theory of AI and democratic justice. It is not a general interactive proof engine.

## Structure
- `frontend/`: future contributor interface.
- `backend/`: future API, persistence, and access control.
- `logic/`: Lean formalizations, models and countermodels.
- `website/`: deployed static site and interface tests.
- `examples/`: versioned axiom, theory, and universe fixtures.
- `docs/`: architecture, roadmap, and contribution workflow.

## Check the scaffold
Requires Python 3.11 or later; no third-party packages.

```sh
python3 scripts/validate.py
```

CI checks the site, source/proof registries and Lean compilation on pushes and pull requests. The main branch is connected to the website’s Cloudflare deployment. See [the coverage inventory](docs/ethics-coverage.md) and [formalization limits](docs/spinoza-formalization-audit.md) before interpreting a Lean badge.

## License
License selection is pending. No open-source license is granted yet.

## Languages / Langues
English is the primary language; French is supported across the website. French contributions are welcome. See [the language guide](docs/languages.md) for translation conventions.

## AI and democratic justice

The personal AI justice theory is archived outside the published website in `website/archive/ai-justice/`. Its Lean sources and checks remain in the repository. The public workshop presents only Spinoza.
