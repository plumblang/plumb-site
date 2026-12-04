---
title: "Lean 4 Integration"
shortTitle: "Lean 4 Integration"
chapter: 11
order: 11
section: "Verification & Backends"
description: "Verifying proofs and counterproofs over rational, ordered-field, and real targets while reusing local Lake and Mathlib builds."
version: "latest"
---
## Supported targets

Use `by lean` to check a mathematical claim or refutation in Lean 4:

- **Closed rational comparisons** (exact rational arithmetic, unit quantities,
  integer powers, `def` calls, and sums or products over inline tables) lower to
  `Rat` and check offline with `Std`.
- **Quantified or symbolic algebraic claims** (`forall`, `exists`, theory
  parameters, `if`/`let`, boolean connectives, and polynomial `deriv`) lower to
  universal ordered-field targets that hold over the reals and check offline
  with `Std`. Empty intervals are refused.
- **Real-valued claims** involving `sqrt`, `exp`, `ln`, `log10`, trigonometric
  or hyperbolic functions, `pi`, `pc`, fractional powers, or Mathlib's `deriv`
  lower to `Real` and require a prebuilt Mathlib library configured in
  `PLUMB_LEAN_OLEAN_CACHE`.

## Sidecars, Lake projects & refutations

Run `plumb lean goal model.plumb --claim balance` to see the exact statement.
Use `by lean "proofs/balance.lean"` with a tactic body or a complete module
that declares `theorem plumb_checked`.
`plumb lean init model.plumb --claim balance` creates a sidecar with the
proposition in a `-- Target:` comment. To use a theorem in a Lake project,
write `by lean theorem Model.balance from lake "formal" module Model`. Add
`refute` after `by lean` (`by lean refute "proofs/counter.lean"` or
`by lean refute theorem Mod.disproof from lake "formal" module Mod`) to verify
the negation and report `conflict` (`exact_witness`). See the
[worked examples](/docs#plug-in-your-existing-lean-4-proof-in-60-seconds)
and [the Etherington distance-duality audit](https://github.com/sprajs/plumb/blob/main/examples/cosmology/etherington_duality_lean.plumb).

## Toolchains, kernel replay & verdicts

Plumb tries the project's declared Lean 4 toolchain and falls back to an
available installed toolchain if needed. For a Lake proof, it reuses local
`.lake` builds and packages read-only in the sandbox without rebuilding
Mathlib or Physlib, and builds offline. Compiled `.lake/` files never enter
`plumb.lock`. Use `plumb doctor --lean` to inspect toolchain and cache status.

Lean checks that the proof establishes the generated statement. Plumb
replays the theorem's dependency closure in the Lean kernel and verifies
the axiom report. The permitted axioms are `Classical.choice`, `Quot.sound`
and `propext`. A proof that relies on `sorry` or another axiom is blocked.

| Result | Meaning |
| --- | --- |
| `conditional_result` | The proof passed. The receipt records the actual `toolchain`, proof inputs and axioms, plus `declared_toolchain` and `lake_packages` when available. |
| `conflict` | A `by lean refute` counterproof verified the negation (`exact_witness`) using only permitted axioms. A failed counterproof is `blocked`, never `conflict`. |
| `blocked missing_asset` | The Lean sidecar or project proof sources are unavailable. Check the path. |
| `blocked domain_violation` | The claim is outside the supported fragment (or has an empty interval), or Lean rejected the proof, statement or axioms. Read the finding detail. |
| `blocked backend_unavailable` | Plumb could not find a usable Lean backend or required `PLUMB_LEAN_OLEAN_CACHE` library for a `Real` target. Run `plumb doctor --lean`. |
| `unresolved timeout` | Verification ran out of time. Set `PLUMB_LEAN_TIMEOUT_SECS` to change the 120-second timeout. |

Use `assumption math.balance: MathematicalPremise states <proposition>
discharged by balance` to use a verified claim as a premise (a refuted claim
cannot discharge a premise). The proof must establish the same proposition.
Use `plumb trace` to see its assumptions and axioms in downstream checks.
