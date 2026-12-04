---
title: "Declarations"
shortTitle: "Declarations"
chapter: 5
order: 5
section: "Language & Data"
description: "Reference for conventions, assumptions, roles, measurements, inferences, theories, rules, claims, comparisons, and scopes."
version: "latest"
---
## `convention` — Exact Adopted Constants

```plumb
convention c    : m/s = 299792458 m/s "SI 2019 exact definition"
convention H100 : km/s/Mpc = 100 km/s/Mpc "Reference Hubble scale"
```

Conventions are exact point values (no uncertainty propagated). Use `measurement` for a measured quantity and `inference` for an adjusted constant. In `std.core`, `m_e_codata2022` and `G_codata2022` carry their published marginal uncertainties and input lineage.

To convert Planck lengths to metres, derive the length from $\sqrt{\hbar G/c^3}$ and propagate the uncertainty in $G$.

## `assumption` — Typed Epistemic Premises

Each assumption has one of five kinds.

- `PhysicalOntology` — postulates physical entities or couplings (forbidden on raw `measurement`!)
- `RegimeApproximation` — validity regime (flat FLRW, weak field, low redshift, etc.)
- `CalibrationAndInstrument` — telescope/detector/anchor calibration model
- `StatisticalModel` — likelihood or error distribution assumption
- `MathematicalPremise` — mathematical regularity or remainder premise

```plumb
assumption ontology.cold_dark_matter   : PhysicalOntology "Pressureless cold dark matter."
assumption regime.low_z_cosmography    : RegimeApproximation
assumption calibration.hst_wfc3        : CalibrationAndInstrument
assumption stat.gaussian_errors        : StatisticalModel
assumption math.smooth_integrand       : MathematicalPremise

-- Optional: discharge a MathematicalPremise from a verified claim (Lean or built-in):
assumption math.hypercharge_sum : MathematicalPremise "Multiplicity-weighted hypercharges sum to zero."
  states sum(f in sm_family_charges, f["d3"] * f["d2"] * f["Y"]) == 0
  discharged by grav_u1

assumptions StatisticalModel {
  stat.gaussian_clock "Gaussian laboratory clock uncertainty"
  stat.independent_clocks "Independent laboratory clock readings"
}
```

Use `assumptions <Kind> { ... }` to group assumptions of one kind. Each entry keeps its full name and can carry a short description.

## `artifact` and Inline `table`

External raw data files (`Axes`, `Table`, `Matrix`, `CSV`, `FITS`), finite table folds, and inline `table` declarations are documented in [Data Artifacts](/docs/data-artifacts).

## `role` — What a Quantity Is

A `role` identifies a measurable quantity by name. For example, $D_M/r_d$ and $D_H/r_d$ are distinct roles with the same dimension. Observables record roles. Predictions and rules produce them. A role has an optional unit and description and defaults to `Dimensionless`.

```plumb
role cosmo.hubble_constant : km/s/Mpc "Present-day expansion rate H0."

roles bao {
  d_m_over_r_d "Transverse comoving distance over drag horizon"
  d_h_over_r_d "Hubble distance over drag horizon"
}
```

`roles <prefix> { ... }` adds the prefix to each entry, giving `bao.d_m_over_r_d` and `bao.d_h_over_r_d` above. An imported role keeps its identity under aliases. Use `plumb doc std` to find roles in the standard library.

## `nuisance` and Top-Level `bounded`

```plumb
-- Synthetic shared Gaussian nuisance for a magnitude zero-point.
nuisance zp_phot : mag ~ gaussian(sigma = 0.015 mag)
  assuming calibration.synthetic_photometric_offset, stat.gaussian_errors

-- Synthetic deterministic bound for a common magnitude shift.
bounded ceph_metal_sys : abs(delta) <= 0.020 mag
  assuming calibration.synthetic_metallicity_shift
```

## `measurement`, `inference`, and `prediction`

All three declare observables with shape `<role>`, `<role> as <unit>`, or `Vector[<axes_artifact>, <unit>]`:

- `<role>` takes its unit from the declared role. `<role> as <unit>` states the unit, which may be any unit of the role's dimension (a `Mpc` role recorded in `kpc`); another dimension is `P0301`.
- `Vector[<axes_artifact>, <unit>]` has one row per item of the axis manifest, and every row names its own declared role.

- **`measurement`**: Raw empirical data. **Cannot** carry `PhysicalOntology` assumptions (`P0322`).
- **`inference`**: Model-conditioned or derived summary. **May** carry `PhysicalOntology` via `conditioned on ... requires ...`.
- **`prediction`**: Benchmark or synthetic prediction. **Must** declare `derived from ...` (`P0321`).

Write a scalar Gaussian reading as `value +- sigma Unit` so one unit applies to both numbers. Append `assuming` to name the statistical premise. Omit the unit for a dimensionless quantity. Add a braced block after the reading when you need extra clauses such as `conditioned on`, `derived from`, or `bounded`.

```plumb
measurement length: lab.length = 2.4 +- 0.1 m assuming stat.gaussian_errors
```

Available stages inside an observable block (order matters — it is the forward model from physical truth to recorded data):

```plumb
inference example_obs : Vector[my_axes, mag] {
  value          my_table["m_B"]
  transform      x => x - 0.012 mag
  shared         zp_phot along ones
  shared         ceph_metal_sys along 1
  bounded        local_dust : abs(delta) <= 0.02 mag along my_table["dust"]
  noise          gaussian(cov = my_cov) assuming stat.gaussian_errors
  select         mask covariate my_table["z"] > 0.05
  derived from   upstream_anchor
  conditioned on fiducial_fit requires ontology.cold_dark_matter, regime.near_fiducial
    valid when abs(predicted / fiducial - 1) <= 0.1
  assuming       calibration.synthetic_photometric_offset
}
```

Key stage notes:
- `noise` supports `gaussian(sigma = <expr>)`, `gaussian(cov = <matrix>)`, `published_null(sigma = <expr>, p_value = <p>)`, `published_limit(confidence = <p>)`, and `published_interval(lower = <quantity>, upper = <quantity>, level = <p>) assuming <construction>`. Post-selected coincidence efficiency is declared with `select truncate latent coincidence(efficiency = <eta>)`.
- `select` supports:
  - `select mask covariate <pred>` — ignorable selection on independent covariates (e.g., `my_table["z"] > 0.05`).
  - `select model coordinate curve["rest_energy"] == wimp.rest_energy` selects the tabulated row at the compared theory's predicted rest energy.
  - `select truncate observed <pred>` — non-ignorable outcome selection (e.g., `select truncate observed x < 24.5 mag`, where `x` is the implicit variable denoting the current observed value at that stage, or a table column like `my_table["m_B"] < 24.5 mag`).
- **Stage order:** `transform`, `bounded`, and `select` are applied in declared order (for example, placing `transform x => x - 0.012 mag` before vs after `select truncate observed x < 24.5 mag` changes which rows survive, and a `transform` after a `bounded` stage scales that systematic!). `noise` and `shared` Gaussian nuisances commute in the pooled covariance.
- `supersedes_for <observation> when not <assumptions>` marks a deeper-tier `measurement` or `inference` that replaces a compressed summary when an audited candidate does not satisfy one of the listed assumptions. Each listed assumption must appear in the summary's `conditioned on ... requires` clause, and neither side may be a `prediction` (`P0323`). On a scope block, `when <routed observations> accept chi2 <= <number>` sets the cut for the complete replacement group. For tier routing under audit, see [Verdicts & Receipts](/docs/verdicts-and-receipts).
- `derived from benchmark.common` names an opaque data source. Reusing the same tag across observations blocks an independence assumption. Reusing it across a model and its observation blocks circular calibration.
- Use `CSV layout table` with a header and one axis. The optional `labels "id"` and `objects "object_id"` pins check row identities against the manifest. Use comma (default) or space as the delimiter. Fields may be double-quoted. Inside quotes, delimiters are literal and `""` represents one quote. Each record occupies one line. `layout matrix` reads numeric rows, and `layout count_prefixed` reads the dimension followed by its square in entries. Declare matrix axes in order. A square CSV covariance can name its common axis once. Nonzero decimal covariance entries must fit the normal binary64 range.
- A `FITS` artifact reads a finite binary32 or binary64 primary image, a fixed-width `BINTABLE`, or a losslessly tiled image. Use `hdu 2` for the first extension or `hdu "EXTNAME"` to select by extension name. The default is the primary image if populated, or the sole extension if the primary is empty. A binary table has one axis, scalar numeric columns (`B`, `I`, `J`, `K`, `E`, or `D`) and fixed-width ASCII columns. Use `labels` and `objects` to verify identities. To fold over a FITS or CSV table, declare one unit per numeric data column in header order, omitting columns pinned as labels or objects, as in `FITS[mag, Dimensionless]`. Use `axes A` for an image vector and `axes A, A` for a square covariance. Tiled images support `NOCOMPRESS`, `GZIP_1`, `GZIP_2`, and integer `RICE_1`. FITS image axes follow row-major data order.
- Declare a catalogue of stable object IDs with `catalogue sky: "Survey object identifiers"`. Declare a data release with `release dr1: "First public data release" objects sky`. Bind an Axes artifact to it with `release dr1`. Each manifest item may give an `object` string from that catalogue. Rows with the same ID in the same release must agree on role, unit, coordinate and object. A release can declare `covariance C` over a manifest covering all its registered rows. A scalar can name the entire release in `derived from dr1`.
- Comparisons report shared release rows as `Duplicate`, repeated lineage as `SharedLineage`, common catalogue objects as `SharedObjects`, and nonzero cross-covariance between disjoint release rows as `ReleaseCoupled`. The receipt records the class, count and up to eight identifiers.
- A **lineage-only** `inference` (no `value` stage) can represent a shared posterior origin (like `planck_2018_base_lcdm_posterior` in `std.cosmology.cmb.planck_2018`) so downstream marginals (`planck_2018_h0`, `planck_2018_rd`) share a common `derived from` parent and cannot be combined as independent Gaussians.

For a published upper-limit curve declared as `Table[GeV, cm^2]`, the vector inference can select by the candidate's rest energy:

```plumb
value curve["upper_limit"]
select model coordinate curve["rest_energy"] == wimp.rest_energy
noise published_limit(confidence = 0.9)
```

A candidate that predicts `wimp.rest_energy = 9000 MeV` selects the 9 GeV row, even with a separate binding `at wimp_rest_energy = 40 GeV`. An imported alias denotes the same role. The role must have one certified value across the supplied point or box, and the selection must identify exactly one row. With `exclusion_contour`, an off-grid prediction yields `unassessed no_applicable_checker`. Selecting an observed response column through an alias of the same table yields `blocked unconsumed_bias`.

For a deliberate lookup at a user-supplied energy, write `select mask covariate curve["rest_energy"] == query_energy` and bind `at query_energy = 40 GeV`.

## `def` — Pure Functions & Expressions

```plumb
def E_flat(z : Dimensionless, Omega_m : Dimensionless) : Dimensionless =
  sqrt(1 + Omega_m * ((1 + z)^3 - 1))

def I_flat(z : Dimensionless, Omega_m : Dimensionless) : Dimensionless =
  integral(u in range(0, z), 1 / E_flat(u, Omega_m))
```

A user declaration with a built-in name, such as `def range`, shadows the built-in in its lexical scope.

Supported expression forms:
- Arithmetic: `+`, `-`, `*`, `/`, `^`, unary `-`
- Comparisons & logic: `==`, `!=`, `<`, `<=`, `>`, `>=`, `and`, `or`, `not`
- Built-in constants & math: `pi`, `inf`, `ones`, `sqrt(x)`, `abs(x)`, `exp(x)`, `ln(x)`, `log10(x)`
- Indexing: `my_table["col_name"]`
- Binders & aggregations: `integral(u in range(a, b), body)`, `sum(row in my_table, body)`, `prod(...)`, `let x = e1 in e2`, `if cond then e1 else e2`

Circular functions take an angle. For example, `sin(90 deg)` is exactly `1`, and one degree equals 3600 arcseconds. `tan(a)` requires an angle range free of poles. The principal inverse functions `asin`, `acos`, and `atan` return angles. The hyperbolic functions `sinh`, `cosh`, and `tanh` take and return dimensionless values.

Use `deriv(x, e)` for a partial derivative with respect to an independent scalar coordinate. Its unit is the unit of `e` divided by the unit of `x`. For example, `deriv(a, sin(a)) * 1 rad` equals `cos(a)`. A derivative at a pole, a domain hole, or an unresolved branch boundary cannot be certified.

In predictions, integration limits may vary across a parameter box. The enclosure covers the integrals for every pair of limits in the evaluated ranges, including reversed limits. Claim-based `certified_quadrature` requires closed limits that evaluate exactly.

Use `certified_root` when a model defines a coordinate implicitly. The bracket endpoints must be strictly ordered with compatible units. Plumb checks that the residual has a derivative of one strict sign throughout the bracket and that the endpoint values enclose zero. An endpoint may itself be the root. For parameter boxes these conditions must hold for every assignment in the box being evaluated. The result encloses all corresponding roots. Its width can reflect parameter variation as well as numerical precision.

<!-- plumb:check -->
```plumb
def implicit_coordinate(p : Dimensionless) =
  certified_root(x in range(1, 2), x^6 + p * x^3 - 18)

claim coordinate_bound : forall p in [1, 2], 1.4 < implicit_coordinate(p) < 1.7
  expect conditional_result
  by interval_enclosure
```

Root enclosures can be used in interval claims and theory predictions checked by `consistency_graph`. Use a bracket on which the residual is differentiable with a derivative bounded away from zero. Plumb currently requires an explicit formula if you need derivatives of the root as a function of other parameters.

## `theory` — Parameters, Assumptions, Definitions, and `extends`

```plumb
theory flat_lcdm {
  H0 in [50, 90] km/s/Mpc
  Omega_m
  r_d     : Mpc
  assume ontology.cold_dark_matter, regime.flat_lcdm_background
  def H_at(z : Dimensionless) : km/s/Mpc = H0 * E_flat(z, Omega_m)
}
```

- Declare a free parameter as `name` or `name: Unit`. Give it a default box with `name in [lo, hi]` for dimensionless values or `name in [lo, hi] Unit` for a shared unit. A `consistency_graph` comparison uses the default box when it has no explicit `at` binding for that parameter.
- `assume <assumption>, ...` lists the premises the theory itself vouches for.
- `def` members are functions and constants of the theory.

A theory may **extend** another:

```plumb
theory early_shift extends flat_lcdm {
  eps : Dimensionless in [0, 0.1]
  assume ontology.cand.early_shift
  def H_at(z : Dimensionless) : km/s/Mpc = (1 + eps) * H0 * E_flat(z, Omega_m)
}
```

The child inherits the parent's parameters, definitions, assumptions, and predictions. A replacement keeps the inherited member's argument count and dimension (`P0301`). A definition can replace a parameter or vice versa.

- An inherited prediction is evaluated **in the child**: it reads the child's members, including the ones the child replaced.
- If the child replaces a member that a prediction reads, the child must supply any required premises that came from that prediction's `assuming` clause. Narrowing a parameter box with the same type preserves those premises.
- A child prediction for a role takes precedence over the parent's prediction and premises for that role.
- `extends` chains must not cycle (`P0330`).

## `predict` — From a Theory to Roles

Write `predict <role> = <expression>` inside a theory to supply a value for that role. A named group can predict several roles together.

```plumb
theory background extends flat_lcdm {
  predict cosmo.hubble_constant = H0
    assuming regime.low_z_cosmography

  predict lcdm_bao assuming regime.template_near_fiducial {
    bao.d_m_over_r_d(z) = c * I_flat(z, Omega_m) / (H0 * r_d)
    bao.d_h_over_r_d(z) = c / (H0 * E_flat(z, Omega_m) * r_d)
    bao.d_v_over_r_d(z) = (z * d_m_over_r_d(z)^2 * d_h_over_r_d(z))^(1/3)
  }
}
```

- Every target is a declared role, every arm is labelled with one target (by its full path or its last segment), and every target has exactly one arm (`P0302`, `P0121`).
- An arm's body has the dimension of its role (`P0301`).
- A binder takes the row's coordinate of the same name (a lone binder takes the row's only coordinate); any other binder takes the `at` binding of that name.
- An arm may read a sibling role by its last segment or full path, as a value or applied to binders (`d_m_over_r_d(z)`). A binder or theory parameter of the same name takes precedence; write the full path to read the role.
- A prediction's `assuming` clause satisfies `conditioned on ... requires` and enters the ledger only when that prediction is evaluated.

## `rule` — Reviewed Role-to-Role Maps

A rule derives roles from other roles independently of the theory. `requires` lists premises that must already hold. `grants` lists premises the rule contributes when applied.

```plumb
rule alpha_drift_from_log_slope: (atomic.alpha_log_slope, cosmo.hubble_constant) -> atomic.alpha_drift
  grants regime.alpha_log_slope_today
  = -alpha_log_slope * hubble_constant

rule brans_dicke_ppn: (gravity.scalar_tensor_omega) -> gravity.ppn_gamma_minus_one
  requires regime.unscreened_solar_system
  grants regime.ppn_metric
  = -1 / (2 + scalar_tensor_omega)

rule product_from_background : (cosmo.hubble_constant, cosmo.drag_horizon) -> cosmo.h0_rd, cosmo.rd_over_h0
  {
    cosmo.h0_rd = hubble_constant * drag_horizon
    cosmo.rd_over_h0 = drag_horizon / hubble_constant
  }
```

A rule can limit its numeric domain with one or more `valid when` clauses after `requires` and `grants`. Each clause compares a declared input role to a numeric literal of the same dimension. For a dimensionless input, `valid when mod(input, 1) == 0` requires an exact integer. A continuous interval containing nonintegers fails this guard. For example, a rule with a lifetime input can specify a closed interval:

```plumb
rule local_response: (neutron.total_mean_life) -> bbn.helium_mass_fraction
  requires ontology.sbbn_beta_decay, regime.yeh_2023_local_helium
  valid when total_mean_life >= 868.4 s
  valid when total_mean_life <= 888.4 s
  = yeh_2023_helium(total_mean_life)
```

Plumb checks the inputs supplied by the selected prediction or rule chain on each selected row. Every bound must hold over the entire declared comparison box, even if a proposed witness satisfies it. A failed or uncertifiable bound produces `blocked domain_violation`. Guarded inputs require scalar expressions with known dimensions throughout. Use the compared theory’s parameters and unqualified members. Coordinate-taking arms, implicit table rows, and theory-qualified member references cannot certify an input bound. Calling a `def` directly uses only its defining expression.

Inside an arm each input role is in scope by its last segment or full path (and applied to binders when the role's producer takes them). Arms follow the same rules as prediction arms.

For a role without a theory prediction, Plumb looks for a chain of up to six rules whose starting inputs the theory can predict. Each evaluated rule's grants enter the ledger and count toward conditioning. The receipt records the chain in `bridge_id`.

- A prediction of the theory always outranks a rule.
- No chain: `Blocked(MissingBridge)`. Two chains (two predictions of the same theory onto the role, or two rules that both reach it): `Blocked(AmbiguousBridge)` — Plumb never picks one for you.
- Rules must not form a cycle (`P0330`).

## `condition`

```plumb
-- Condition defines a reusable correspondence requirement over any theory `T : Theory`
condition weak_field_limit(T : Theory, delta : Dimensionless) =
  forall x in (0, delta], 0 <= T.support_ratio(x) - 1 <= (1 - delta)^(-1/2) - 1
```

## `claim` and `compare`

**`claim`** verifies pure mathematical, symbolic, quadrature, scaling, or Lean-certified statements:

```plumb
claim scaling_degeneracy :
  forall s in (0, inf), invariant background.lcdm_bao under (H0, r_d) -> (s * H0, r_d / s)
  expect conditional_result
  by exact_scaling

claim my_identity : 1 + 1 == 2
  expect conditional_result
  by exact_rational

-- Sidecar Lean 4 proof (target generated by `plumb lean goal`, scaffolded by `plumb lean init`):
claim grav_u1 : sum(f in sm_family_charges, f["d3"] * f["d2"] * f["Y"]) == 0
  assuming math.sm_three_weyl_families
  by lean "particle/proofs/grav_u1.lean"

-- Existing local Lake project theorem:
claim balance : 1 / 2 + 1 / 2 == 1
  by lean theorem Model.balance from lake "formal" module Model

-- Explicit Lean 4 counterproof (verifies ¬P and reports `conflict`):
claim impossible : 1 == 0
  expect conflict
  by lean refute "proofs/impossible.lean"
```

Claims can also test theory-condition correspondence (`T supports cond(...)` / `T conflicts cond(...)`), supply explicit `witness x = ...`, and declare `assuming ...`.

**`compare`** tests one or more observables against a model: a `theory` (each observed role is produced by the theory's one prediction onto it, or by a chain of rules), a named prediction group (which must target every observed role), another observable `obs1 ~ obs2`, or a `condition`:

```plumb
-- Point evaluation with exact `at` bindings
compare single_point : obs_a ~ my_theory
  at     H0 = 70 km/s/Mpc, Omega_m = 0.3
  accept chi2 <= 16
  expect compared
  by gaussian_ldlt

-- Joint multi-observable consistency over a compact parameter BOX (`in [lo, hi]`)
compare network_check : obs_a, obs_b, obs_c ~ my_theory
  at     H0 in [60, 80] km/s/Mpc, r_d in [140, 155] Mpc, Omega_m = 0.3
  accept chi2 <= 25
  expect compared
  by consistency_graph
```

Supported `accept` budgets include `chi2 <= B`, `chi2 < B`, and `abs(pull) <= B` (and reversed forms like `B >= chi2`). Always supply a dimensionless budget; dimensional budgets are refused.

Notes on `compare` bindings and multi-observable comparisons:
- `at` only needs to bind parameters the evaluated arms actually read. Under `consistency_graph`, a parameter left unbound takes the default box its theory declares (`name in [lo, hi]`).
- For a unitful interval in `at`, write either a trailing shared unit (`name in [lo, hi] Unit`) or a unit on each endpoint (`name in [lo Unit, hi Unit]`), matching theory parameter boxes. Do not attach units both inside and after the brackets.
- A comparison against a theory resolves each observed role separately, so the observables may record distinct roles and units, and several observables of one role share one prediction (under `gaussian_ldlt`, `bounded_gaussian`, and `consistency_graph`).
- Naming a prediction as the model selects that prediction even when its theory has another prediction onto the same role.
- Run `plumb fmt <file>...` to normalize layout and decimal spelling. Scientific notation such as `2.1e-5` keeps its exponent.

## Scopes and audit policies

```plumb
scope hubble_audit {
  check first_check
  check second_check after first_check
  open cluster_lensing "Cluster lensing still needs a check."
  note sample "The sample covers the northern field."
}
```

If `first_check` fails to pass, Plumb blocks `second_check` pending that upstream result. An `open` entry adds an unassessed obligation. Use `note [name] "text"` for a caveat that appears in the receipt and leaves coverage and the verdict unchanged.

A referee can freeze observations, acceptance budgets, and audit policies before selecting a theory. A block can depend on a structural claim or another block in the same scope. In a multi-observation block, `obs.chi2` names the score for that observation and `chi2` names the joint score.

```plumb
scope distance_tests {
  baseline reference_theory
  limit price <= 3, free_parameters <= 3
  alpha 0.05
  allow calibration.reviewed
  check anchor: local_distance accept chi2 <= alpha
  check pair: local_distance, distant_distance
    accept local_distance.chi2 <= 9, distant_distance.chi2 <= 4, chi2 <= 10
    after anchor
}
```

For a single published limit or interval, write `check endpoint: observation by exclusion_contour`. Its published endpoints supply the acceptance criterion. Plumb compares the predicted enclosure (or point value when parameters are fixed via `plumb audit --fix`) against the published endpoints; a box that straddles an endpoint remains unresolved. Plumb evaluates each endpoint block individually, lists evaluated block IDs in `global_joint.measures["joint.endpoints"]`, and builds the joint Gaussian score from Gaussian blocks only.

Frozen scope policies:
- `baseline <theory>` — sets the reference theory used to measure a candidate's added `free_parameters` (when the candidate extends the baseline) and `dropped_assumptions`.
- `limit price <= N, free_parameters <= M` — caps candidate complexity (`price = free_parameters + numeric_literals + dropped_assumptions`) and added free parameters. `plumb fmt` normalizes each limit onto its own `limit ...` clause.
- `alpha <p>` sets a decimal upper-tail probability strictly between zero and one. A block with `accept chi2 <= alpha` uses the χ² critical value for its selected Gaussian rows. Each row contributes one degree of freedom at a candidate point. This calibrates the block's acceptance region. The audit still searches the declared parameter box for a common point. Write a numeric cut to set a fixed budget.
- `accept q_dmap <= <number>` adds a cut on the difference between the overall minimum χ² and the sum of the minima of the scope's blocks. Declare at least two observation check blocks in that scope. The cut requires certified bounds for a complete, independent partition and is unresolved if the bounds straddle the threshold or the partition cannot be certified.
- `share witness with <scope>` also audits the linked scope against the same theory. Use a qualified path for an imported scope. A comma-separated list links several scopes. Links can be followed transitively and must be acyclic. Every linked scope keeps its own checks and conditioning policies. The audit also checks their budgets at one common parameter assignment.
- `allow <assumptions>` — explicitly authorizes listed library assumptions when asserted by a candidate theory or prediction under audit. Any library `MathematicalPremise` that is `discharged by` a passing library claim is also admitted automatically into conditioned audit blocks without requiring an `allow` entry.

In a linked audit, the primary scope's `baseline` and `allow` declarations determine the reported complexity and `price`, and each scope applies its own `limit`s using its own baseline, authorized assumptions, and observation checks.
Plumb checks for accommodation and unused parameters against each linked scope's own baseline, so a parameter inherited from the primary baseline can still count as added against a companion baseline.

A candidate can declare its theory and referee immediately after the imports. Use the imported scope's full name.

```plumb
import std.atomic

audit proposal against std.atomic.alpha_variation
```

Define `theory proposal` in the same module. Both `plumb check` and `plumb validate` evaluate the candidate's claims and the frozen scope.

A linear fit declares its observation vector and a design matrix whose first axis names parameters and whose second axis names observations. Inside the fit, index a parameter by its axis item ID.

```plumb
fit ladder: magnitudes ~ linear(design) as q
  emit (anchor: sn.absolute_magnitude = q["M_B"])
  accept chi2 <= 12
  by validated_gls
```

Each emitted label has a declared role. An emission can include exact affine combinations of the parameter coordinates. A named `view label(axis_a, axis_b)` groups emitted labels in the stated order.
