// Curated worked examples appended to reference pages during `npm run sync`.
// All `.plumb` and `.lean` snippets mirror verified syntax from `plumb` `origin/main`.

export const LEAN_EXAMPLES = `
## Worked examples

### Closed rational sidecar (\`Rat\`)

Save the claim in \`balance.plumb\`:

\`\`\`plumb
claim balance: 1 / 2 + 1 / 2 == 1
  expect conditional_result
  by lean "balance.lean"
\`\`\`

Inspect the exact target with \`plumb lean goal balance.plumb --claim balance\`, then save the proof term in \`balance.lean\`:

\`\`\`lean
by decide +kernel
\`\`\`

Run \`plumb check balance.plumb\`. Closed rational claims check offline against Lean's \`Std\` without needing Mathlib.

### Universal algebraic theorem (\`OrderedField\`) discharged into an audit

Quantified polynomial and rational-function claims lower to universal ordered-field targets and can discharge a \`MathematicalPremise\` used by an empirical theory (excerpted from [\`etherington_duality_lean.plumb\`](https://github.com/plumblang/plumb/blob/main/examples/cosmology/etherington_duality_lean.plumb)):

\`\`\`plumb
import std.cosmology.duality
import std.cosmology.propagation
import std.cosmology.lcdm

def emitted_luminosity(rate: s^-1, energy: J): W = rate * energy
def observer_area_distance(da: m, z): m = (1 + z) * da
def bolometric_flux(rate: s^-1, energy: J, z, da: m): W/m^2 =
  rate / (1 + z) * (energy / (1 + z)) / observer_area_distance(da, z)^2
def conserved_dl(da: m, z): m = (1 + z)^2 * da

claim etherington_reciprocity:
    forall z in [0, inf), forall da in (0 m, inf),
    forall rate in (0 s^-1, inf), forall energy in (0 J, inf),
    emitted_luminosity(rate, energy) / bolometric_flux(rate, energy, z, da)
      == conserved_dl(da, z)^2
  by lean theorem Etherington.reciprocity_and_tolman
    from lake "cosmology/formal/etherington" module Etherington

assumption math.cand.etherington_reciprocity: MathematicalPremise
  "Metric reciprocity with conserved photons gives d_L = (1 + z)^2 d_A."
  states forall z in [0, inf), forall da in (0 m, inf),
    forall rate in (0 s^-1, inf), forall energy in (0 J, inf),
    emitted_luminosity(rate, energy) / bolometric_flux(rate, energy, z, da)
      == conserved_dl(da, z)^2
  discharged by etherington_reciprocity

theory conserved_metric_photons extends flat_lcdm_background {
  predict propagation.tilt = 0
    assuming regime.flat_lcdm_background, ontology.cold_dark_matter,
             regime.template_near_fiducial, math.cand.etherington_reciprocity
}
\`\`\`

### Real-valued theorem (\`Real\` with Mathlib)

Claims using \`sqrt\`, \`exp\`, \`ln\`, trigonometric functions, \`pi\`, \`pc\`, or Mathlib's \`deriv\` lower to \`Real\`:

\`\`\`plumb
claim exp_deriv:
    forall x in [1, 2],
      exp(ln(x)) == x and deriv(x, exp(x / 2)) == exp(x / 2) / 2
  by lean "proofs/exp_deriv.lean"
\`\`\`

Point \`PLUMB_LEAN_OLEAN_CACHE\` at a prebuilt Mathlib \`.lake/packages\` or build directory so Plumb reuses it read-only offline:

\`\`\`sh
PLUMB_LEAN_OLEAN_CACHE=/path/to/mathlib-project/.lake plumb check model.plumb
\`\`\`

### Explicit counterproof (\`by lean refute\`)

Add \`refute\` after \`by lean\` to prove the negation (\`¬P\`). A verified counterproof reports \`conflict\` (\`exact_witness\`); a failed counterproof is \`blocked\`, never \`conflict\`:

\`\`\`plumb
claim false_square: forall x in [1, 2], x * x == 0
  expect conflict exact_witness
  by lean refute "proofs/false_square_counter.lean"
\`\`\`

\`\`\`lean
by
  intro h
  have h1 := h 1 (by decide) (by decide)
  norm_num at h1
\`\`\`
`.trim();

export const FITS_AND_SOLVERS_EXAMPLES = `
## Worked examples

### Linear fit with \`emit\` and downstream \`pin\`

A linear \`fit\` projects a Gaussian dataset onto named affine coordinates and emits a view carrying its certified mean, covariance, and data identity. Downstream fits can \`pin\` emitted coordinates without losing shared-data lineage:

\`\`\`plumb
fit shoes_2022_r22_summary: shoes_2022_mb_flow ~ linear(r22_summary_design) as q
  assuming calibration.shoes_2022_baseline, calibration.sn_standardization,
           regime.r22_kinematic_q0j0
  emit (
    absolute_magnitude: sn.m_b_pantheon_plus = q["absolute_magnitude"],
    flow_intercept: sn.flow_magnitude = q["flow_intercept"]
  )
  expect compared
  by validated_gls

-- Reusing the same underlying observations in a second fit with a pinned
-- view from the first is caught as shared data dependence:
fit shoes_2022_r22_refuse_reuse: shoes_2022_mb_flow ~ linear(r22_summary_design)
  assuming calibration.shoes_2022_baseline, calibration.sn_standardization,
           regime.r22_kinematic_q0j0
  pin absolute_magnitude from shoes_2022_r22_summary.absolute_magnitude
  expect blocked unknown_dataset_dependence
  by validated_gls
\`\`\`

### CAMB point audit in \`.plumb\`

When a frozen referee scope declares \`backend camb\`, bind the point outputs inside your candidate theory and use them in predictions:

\`\`\`plumb
import std.cosmology.cmb.planck_2018

theory camb_lcdm_point {
  h       in [0.674, 0.674]
  omega_b in [0.0224, 0.0224]
  omega_c in [0.120, 0.120]

  rd    : Mpc from camb.drag_horizon(h, omega_b, omega_c, 3.044, 0.245, 2.1e-9, 0.965, 0.054, 0.01 Mpc)
  theta : rad from camb.theta_s(h, omega_b, omega_c, 3.044, 0.245, 2.1e-9, 0.965, 0.054, 1e-7 rad)

  predict cosmo.drag_horizon = rd
  predict cosmo.theta_star   = theta / 1 rad
}
\`\`\`

### Running a CLASS or CAMB point audit from Python

Call \`plumb audit\` from a Python workflow to evaluate a parameter point with a local CLASS or CAMB executable and inspect the resulting receipt:

\`\`\`python
import json
import os
import subprocess
from pathlib import Path

out_dir = Path("runs/camb-point")
cmd = [
    "plumb", "audit", "point.plumb",
    "--scope", "frozen",
    "--camb", os.environ["CAMB_BINARY"],
    "--out", str(out_dir),
    "--force",
    "--json",
]
proc = subprocess.run(cmd, check=True, capture_output=True, text=True)
summary = json.loads(proc.stdout)

receipt = json.loads((out_dir / "receipt.json").read_text())
print("Audit status:", receipt["body"]["audit_summary"]["status"])
for name, finding in receipt["body"]["findings"].items():
    print(f"  {name}: {finding['disposition']['kind']}")
\`\`\`

### Verifying a Python solver or MCMC likelihood with \`plumb parity\`

Before running an MCMC sampler (Cobaya, \`emcee\`, NumPyro, or a custom \`camb\` / \`classy\` likelihood), verify that your Python log-likelihood matches Plumb's exact per-block $\\chi^2$ at fixed parameter points:

\`\`\`python
import json
import subprocess
import tempfile
from pathlib import Path

# 1. Supply fixed parameter points (including an off-optimum point)
points = [
    {"H0": "67.4 km/s/Mpc", "Omega_m": "0.315", "r_d": "147.09 Mpc"},
    {"H0": "72.0 km/s/Mpc", "Omega_m": "0.285", "r_d": "145.50 Mpc"},
]

with tempfile.TemporaryDirectory() as tmp:
    pts_path = Path(tmp) / "points.json"
    pts_path.write_text(json.dumps(points))

    proc = subprocess.run(
        [
            "plumb", "parity", "candidate.plumb",
            "--theory", "my_lcdm",
            "--scope", "std.cosmology.expansion",
            "--points", str(pts_path),
            "--json",
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    parity = json.loads(proc.stdout)

# 2. Compare each block's exact Gaussian log-likelihood (-0.5 * chi2)
for pt in parity["points"]:
    print(f"Point {pt['index']}: {pt['parameters']}")
    for block_name, block in pt["blocks"].items():
        ll = block.get("log_likelihood") or f"[{block.get('log_likelihood_lo')}, {block.get('log_likelihood_hi')}]"
        print(f"  {block_name:24s} {block['disposition']:10s} logL = {ll}")
\`\`\`

For CLASS or CAMB parameter scans in Python (\`classy\` or \`camb\`), compute the background quantities for the same parameter tuples, compare against \`plumb parity\` (or \`plumb audit --class\` / \`--camb\`), and pass your best-fit point back into \`plumb audit --witness best_fit.json\` for a final certified receipt.
`.trim();

export const CHECKER_EXAMPLES = `
## Worked checker examples

### Published exclusion contour (\`by exclusion_contour\`)

Test a prediction against a published upper limit or two-sided scalar interval while keeping conditioning assumptions enforced (from [\`dark_sirens.plumb\`](https://github.com/plumblang/plumb/blob/main/examples/astronomy/dark_sirens.plumb)):

\`\`\`plumb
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
\`\`\`

### Joint consistency over a parameter box (\`by consistency_graph\`)

Check whether a single shared parameter assignment satisfies multiple observations within a joint $\\chi^2$ budget, certifying conflict across the entire box when no common point exists:

\`\`\`plumb
compare desi_shoes_rd_honest:
  desi_dr2_bao, shoes_2022_h0, planck_2018_rd ~ flat_lcdm_hubble_network
  at H0 in [66 km/s/Mpc, 73.4 km/s/Mpc],
     r_d in [145 Mpc, 149 Mpc],
     Omega_m in [0.256, 0.32]
  accept chi2 <= 25
  expect compared
  by consistency_graph
\`\`\`
`.trim();
