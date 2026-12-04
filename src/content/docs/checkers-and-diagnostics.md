---
title: "Checkers & Diagnostics"
shortTitle: "Checkers & Diagnostics"
chapter: 10
order: 10
section: "Verification & Tooling"
description: "Built-in claim and comparison checkers, published exclusion contours, and plain-English fixes for diagnostic codes."
version: "latest"
---
## Built-In Claim Checkers (`claim ... by <method>`)

| Method | Best for | What it certifies |
| --- | --- | --- |
| `exact_rational` | Exact arithmetic, table lookups, ordered row access, and finite sums and products | Exact rational arithmetic. |
| `exact_enumeration` | Finite discrete checks (e.g., Bell/CHSH local vertices) | Exhaustive exact evaluation over finite sets. |
| `exact_symbolic` | Polynomial, radical-field, and domain-guarded transcendental identities | Symbolic equality/inequality in exact polynomial/radical form, symbolic `deriv`, and domain-checked `exp`/`ln`/`sqrt` reductions. |
| `exact_scaling` | Structural non-identifiability (`forall s in (0, inf), invariant prediction under ...`) | Exact multiplicative scaling invariance (even through integrals like `I_flat`). |
| `exact_witness` | Existential or counterexample witnesses (`witness x = ...`) | Exact evaluation of the supplied witness point. |
| `sos_certificate` | Polynomial lower bounds `forall x in [a, b], forall y in [0, inf), p(x, y) >= m` with `p` at most quadratic in `y` | The exact minimum, located at a rational critical point and certified by exact Sturm-sequence and discriminant checks. It is not a general sum-of-squares search: other shapes, more variables or an irrational minimizer are `unresolved`. |
| `finite_monotone_bound` | Theory correspondence on finite intervals (`T supports cond(...)` / `T conflicts cond(...)`) | Certified finite-domain enclosure and monotone error bounds. |
| `interval_enclosure` | Inequalities involving `sin`/`cos`/`tan`, `sinh`/`cosh`/`tanh`, `atan`/`asin`/`acos`, `log10`/`ln`/`exp`/`sqrt`, `let`, `if`, `deriv`, `certified_root`, `pi`, `pc` | Outward-rounded interval bounds, including table folds and reads whose row selection is determined throughout the input enclosure. |
| `exact_quadrature` | Exact polynomial integrals | Exact integration of polynomial integrands. |
| `certified_quadrature` | Transcendental integrals (e.g., `r_d_comoving`, `I_flat`) | Certified adaptive Gauss-Legendre quadrature with rigorous remainder bounds. |
| `asymptotic_ratio` | Limit ratios with explicit remainder premises | Asymptotic limit ratio verification. |
| `lean` | External machine-checked Lean 4 proofs and counterproofs | Verifies a sidecar proof (`by lean "proofs/file.lean"`), local Lake theorem (`by lean theorem Mod.thm from lake "formal" module Mod`), or explicit counterproof (`by lean refute ...`) against the generated target and checks the axioms it depends on. |

See [Lean 4 Integration](/docs/lean) for external proofs, counterproofs, and Mathlib/Physlib reuse.

## Built-In Compare Checkers (`compare ... by <method>`)

| Method | Best for | What it certifies |
| --- | --- | --- |
| `gaussian_ldlt` | Point comparisons with Gaussian noise and shared Gaussian nuisances | Checks positive definiteness and evaluates $\chi^2$ with shared nuisances. Large and decimal covariance blocks support certified enclosures with bounded offsets. |
| `bounded_gaussian` | Point comparisons with Gaussian noise + deterministic `bounded` systematics | Exact $LDL^T$ combined with box/vertex evaluation over bounded systematics (`compared`, `conflict`, or `systematics_limited`). |
| `consistency_graph` | Multi-observable networks over compact parameter boxes (`at p in [lo, hi]`) | Bounds on the joint minimum $\chi^2$ and a shared parameter witness when certified. For a proven conflict, see `conflict_cores`. |
| `gaussian_bound` | Scalar Gaussian upper/lower bound tests (e.g., Bell/CHSH without post-selection) | Certified Gaussian bound comparison. |
| `postselected_bound` | Post-selected Bell/CHSH tests (`select truncate latent coincidence(efficiency = eta)`) | Enforces Larsson's post-selected local bound $4/\eta - 2$ before testing. |
| `published_null_test` | Comparing a theory against a published null interval/bound | Certified null-bound test. |
| `exclusion_contour` | Testing a prediction against a published upper limit or a scalar `published_interval` | Membership in the released set, including its endpoints. |

For Gaussian comparisons, covariance blocks with more than 64 rows and decimal CSV covariance matrices produce certified bounds `chi2.lo` and `chi2.hi`. For a joint budget `chi2 <= B`, an upper bound at or below `B` establishes agreement and a lower bound above `B` establishes conflict. A bound that straddles the budget can leave the result `unresolved bound_too_loose`, as can a covariance too close to singularity to certify. Shared Gaussian uncertainties enter once per declared nuisance. Bounded offsets retain their declared ranges.

## Fix a diagnostic

Run `plumb explain <CODE>` for details about a diagnostic you encountered.

| Code | Name | Quick fix |
| --- | --- | --- |
| `P0107` | `Juxtaposition` | Insert `*` between a number and an identifier or call (`2 * pi`, not `2 pi`). |
| `P0108` | `MixedChain` | Keep comparison chains monotonic (`0 <= x <= 1`) or join with `and`. |
| `P0109` | `LooseUnit` | Attach exponents directly to the unit (`2 kpc^2`) or parenthesize (`(2 kpc)^2`). |
| `P0120` | `UnresolvedName` | Check spelling/qualification or add the missing `import`. A `...` role, prediction target, or rule input must be a declared `role`. |
| `P0121` | `DuplicateDefinition` | Rename the colliding symbol (watch out for `std.core` constants like `c`, `h`, `G` when `import std.core` is active — or use selective imports!). |
| `P0124` | `UnknownUnit` | Use a symbol from the unit table in `plumb doc language`. For unlisted prefixes, write the scale explicitly, as in `1e-3 s`. |
| `P0207` | `MethodGoalMismatch` | Pick a verification method matching your goal shape (see tables above). |
| `P0301` | `DimensionMismatch` | Fix unit arithmetic so both sides of `==`, `<=`, `+`, `-`, or parameter/return annotations have matching physical dimensions. Also raised when an observable's unit, a prediction or rule arm, a parameter's default box, or a member that replaces an inherited one does not have the dimension it must. |
| `P0302` | `RoleMismatch` | Compare observables with matching roles, or connect a theory via an inline prediction. Also raised when an axis manifest row names a role that is not declared (or a bare name several roles share), an arm is labelled with a role that is not a target, or a target has no arm. |
| `P0312` | `BoundedInCovariance` | Give bounded shifts their own `bounded` or `shared` stage and use `bounded_gaussian` or `consistency_graph`. |
| `P0315` | `NuisanceDoubleCounted` | Do not declare `shared u` on an observable whose covariance already `includes u` (or duplicate `shared u`). |
| `P0321` | `PredictionWithoutLineage` | Add `derived from <inputs>` to every `prediction`. |
| `P0322` | `OntologyInMeasurement` | Move `PhysicalOntology` assumptions off `measurement`; declare the model-conditioned quantity as `inference ... conditioned on ... requires ...`. |
| `P0323` | `InvalidSupersession` | Declare `supersedes_for` on a `measurement` or `inference` that replaces a different `measurement` or `inference`, naming only assumptions from that observation's `conditioned on ... requires` clause. In a scope replacement budget, list each observation once and use one fixed upper cut on the group’s `chi2`. |
| `P0330` | `DependencyCycle` | Break the circular dependency in imports, `def`s, observables, predictions, rules, `extends`, or `scope after`. |
| `P0341` | `CandidateShadowing` | Give a candidate declaration or import alias a name distinct from the referee and standard library. |
| `P0342` | `CandidateForbiddenItem` | Keep observations, rules, acceptance budgets and the audit scope in the referee library. |
| `P0343` | `CandidateAssumptionNamespace` | Declare each new candidate premise under `<family>.cand.<name>`. |
| `P0401` | `RowCountMismatch` | Match the `rows N` pin on `artifact` with the actual number of rows in the JSON file. |
| `P0402` | `ArtifactHashMismatch` | File bytes differ from `plumb.lock`; verify the change and re-run `plumb lock`. |
| `P0403` | `HashHole` | A required file is absent from the lockfile. For a locked check or CI replay, verify the file and run `plumb lock .` to record it. |
| `P0404` | `InvalidDataArtifact` | Supply complete bytes in the declared format. For a Git LFS pointer, run `git lfs pull`. |
| `P0405` | `ArtifactShapeMismatch` | Check covariance dimensions, manifest identity and axis order. |
| `P0406` | `ReleaseRowConflict` | Check the release statement, object catalogue, duplicate IDs and metadata for repeated rows. |
| `P0407` | `InvalidFoldTable` | Supply a nonempty typed `Table` with matching axes, complete numeric columns and values within the fold resource limits. |

## Worked checker examples

### Published exclusion contour (`by exclusion_contour`)

Test a prediction against a published upper limit or two-sided scalar interval while keeping conditioning assumptions enforced (from [`dark_sirens.plumb`](https://github.com/plumblang/plumb/blob/main/examples/astronomy/dark_sirens.plumb)):

```plumb
compare dark_sirens_allow_trial_hubble: gwtc5_des_dark_hubble ~ gr_population_trial
  at hubble = 70 km/s/Mpc
  expect compared
  by exclusion_contour

compare dark_sirens_disfavor_large_hubble: gwtc5_des_dark_hubble ~ gr_population_trial
  at hubble = 100 km/s/Mpc
  expect conflict declared_budget_exceeded
  by exclusion_contour

-- Dropping the GW-EM distance equivalence premise blocks the check instead of silently passing:
compare changed_gw_propagation: gwtc5_des_dark_hubble ~ population_conditioned_trial
  at hubble = 70 km/s/Mpc
  expect blocked incompatible_conditioning from ontology.gw_em_distance_equivalence
  by exclusion_contour
```

### Joint consistency over a parameter box (`by consistency_graph`)

Check whether a single shared parameter assignment satisfies multiple observations within a joint $\chi^2$ budget, certifying conflict across the entire box when no common point exists:

```plumb
compare desi_shoes_rd_honest:
  desi_dr2_bao, shoes_2022_h0, planck_2018_rd ~ flat_lcdm_hubble_network
  at H0 in [66 km/s/Mpc, 73.4 km/s/Mpc],
     r_d in [145 Mpc, 149 Mpc],
     Omega_m in [0.256, 0.32]
  accept chi2 <= 25
  expect compared
  by consistency_graph
```
