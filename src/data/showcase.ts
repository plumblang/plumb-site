export interface ExampleTab {
  id: string;
  index: string;
  label: string;
  filename: string;
  summary: string;
  verdict: {
    kind: 'compared' | 'conflict' | 'blocked' | 'systematics';
    badge: string;
    detail: string;
  };
  code: string;
}

export interface CaseStudy {
  index: string;
  field: string;
  title: string;
  sourceFile: string;
  question: string;
  plumbingTrap: string;
  verdict: {
    kind: 'compared' | 'conflict' | 'blocked' | 'systematics';
    badge: string;
    detail: string;
  };
  secondaryVerdict?: {
    kind: 'compared' | 'conflict' | 'blocked' | 'systematics';
    badge: string;
    detail: string;
  };
  code: string;
}

export const HERO_SNIPPET = {
  filename: 'std/cosmology/hubble_ladder.plumb',
  code: `import std.astronomy.sne_ia
import std.cosmology.cmb_bao

theory flat_lcdm_hubble_network
  param H0      : km/s/Mpc
  param r_d     : Mpc
  param Omega_m : Dimensionless
  grants ontology.cold_dark_matter, regime.flat_lcdm_background

-- Planck 2018 VI vs SH0ES 2022 across the full H0 box:
-- exact chi2 = 322624 / 13117 ~= 24.60 > 16 everywhere in [60, 80].
compare planck_vs_shoes_h0 : planck_2018_h0, shoes_2022_h0 ~ flat_lcdm_hubble_network
  at     H0 in [60 km/s/Mpc, 80 km/s/Mpc], r_d := 147.09 Mpc, Omega_m := 0.3
  accept chi2 <= 16
  expect conflict certified_enclosure
  := by consistency_graph`,
};

export const FOUR_PRINCIPLES = [
  {
    index: '01',
    title: 'Phenomena first, ontology explicit',
    body: 'A raw measurement can never carry a PhysicalOntology assumption such as dark matter or a fiducial cosmological template. Model-dependent summaries must declare inference ... conditioned on, and any theory tested against them must explicitly grant those premises.',
  },
  {
    index: '02',
    title: 'Random noise ≠ deterministic bounds',
    body: 'Statistical uncertainties combine via exact covariance algebra (LDLT). Deterministic worst-case systematic bounds (bounded) are never added in quadrature to statistical variance; they are evaluated across their full interval box.',
  },
  {
    index: '03',
    title: 'Track lineage, refuse circular loops',
    body: 'Shared calibration biases pool coherently when measurements combine and cancel cleanly when differenced. Structural cycles, circular calibration, and aliased marginals from the same posterior are refused automatically.',
  },
  {
    index: '04',
    title: 'Honest verdicts, tamper-evident receipts',
    body: 'Plumb never prints a synthetic score. Every obligation emits an explicit algebraic disposition—Compared, Conflict, SystematicsLimited, or Blocked(reason)—recorded inside a deterministic SHA-256 pinned receipt.json.',
  },
] as const;

export const EXAMPLE_TABS: ExampleTab[] = [
  {
    id: 'ontology-gate',
    index: '01',
    label: 'Ontology & Conditioning Gate',
    filename: 'ontology_gate.plumb',
    summary:
      'Raw measurements are forbidden from smuggling theory ontology. Model-conditioned inferences require the tested theory or bridge to explicitly grant every premise.',
    verdict: {
      kind: 'blocked',
      badge: 'Blocked · ungranted_assumption',
      detail: 'Refuses silent comparison against a CDM-conditioned inference when the tested theory does not grant ontology.cold_dark_matter.',
    },
    code: `import std.core

assumption ontology.cold_dark_matter : PhysicalOntology
assumption stat.gaussian_h0          : StatisticalModel
role cosmo.hubble_constant           : km/s/Mpc

-- Model-dependent summary explicitly declares its conditioning:
inference planck_2018_h0 : Scalar[cosmo.hubble_constant]
  value 67.36 km/s/Mpc
  noise gaussian(sigma := 0.54 km/s/Mpc) assuming stat.gaussian_h0
  conditioned on flat_lcdm requires ontology.cold_dark_matter

-- A competing theory that does NOT grant cold_dark_matter:
theory alternative_expansion
  param H0 : km/s/Mpc

bridge alt_h0 : alternative_expansion -> cosmo.hubble_constant
  => H0

compare naive_test : planck_2018_h0 ~ alt_h0
  at     H0 := 68 km/s/Mpc
  accept chi2 <= 9
  expect blocked ungranted_assumption
  := by gaussian_ldlt`,
  },
  {
    id: 'shared-bias',
    index: '02',
    label: 'Bounded Systematics vs Noise',
    filename: 'bounded_systematics.plumb',
    summary:
      'Deterministic worst-case systematic bounds stay strictly separate from Gaussian covariance. When the bound alone can bridge the tension, Plumb reports SystematicsLimited instead of a fake sigma.',
    verdict: {
      kind: 'systematics',
      badge: 'SystematicsLimited · source_lag',
      detail: 'Gaussian arrival-time noise alone is 0.10 s, but the bounded emission-frame lag (|delta| <= 0.50 s) prevents certifying a clean conflict.',
    },
    code: `import std.cosmology
import std.relativity

def z_burst     := 1
def tau_src_max := 0.25 s

-- An emission-frame lag tau_src reaches the observer as (1 + z_s) * tau_src.
-- Declared as a deterministic bound, never added in quadrature to sigma.
measurement grb_synthetic_lag : Scalar[grb.lag_high_minus_low]
  value   -1.20 s
  bounded source_lag : abs(delta) <= (1 + z_burst) * tau_src_max along ones
  noise   gaussian(sigma := 0.10 s) assuming stat.gaussian_arrival_times
  assuming calibration.grb_band_timing

compare grb_vs_liv : grb_synthetic_lag ~ liv_lag
  at     n := 1, s_n := 1, E_QG := 1.22e19 GeV, H0 := 2.25e-18 Hz, Omega_m := 0
  accept chi2 <= 9
  expect systematics_limited by grb_synthetic_lag.source_lag
  := by bounded_gaussian`,
  },
  {
    id: 'exact-rational',
    index: '03',
    label: 'Exact Rational Claims',
    filename: 'anomaly_cancellation.plumb',
    summary:
      'Theoretical consistency identities are checked over exact arbitrary-precision rationals—no floating-point tolerances—using structured tables and exact arithmetic kernels.',
    verdict: {
      kind: 'compared',
      badge: 'Compared · exact_rational',
      detail: 'All five perturbative gauge/gravitational anomaly traces and Witten’s SU(2) global parity identity vanish identically over Q.',
    },
    code: `import std.gauge

table sm_generation (d3, d2, T3, T2, A3, Y)
  | Q_L   => 3, 2, 1/2, 1/2,  1,  1/6
  | u_R_c => 3, 1, 1/2, 0,   -1, -2/3
  | d_R_c => 3, 1, 1/2, 0,   -1,  1/3
  | L_L   => 1, 2, 0,   1/2,  0, -1/2
  | e_R_c => 1, 1, 0,   0,    0,  1

claim u1_cubed : sum(f in sm_generation, f["d3"] * f["d2"] * f["Y"]^3) == 0
  assuming math.left_handed_weyl_basis
  := by exact_rational

claim su2_global_parity : mod(sum(f in sm_generation, f["d3"] * 2 * f["T2"]), 2) == 0
  assuming math.left_handed_weyl_basis
  := by exact_rational`,
  },
  {
    id: 'dependence-refusal',
    index: '04',
    label: 'Refusing Shared-Input Double Counting',
    filename: 'muon_g2.plumb',
    summary:
      'Combining two theory predictions derived from overlapping benchmarks without declaring their cross-covariance is mechanically refused instead of silently over-constraining the fit.',
    verdict: {
      kind: 'blocked',
      badge: 'Blocked · unknown_dataset_dependence',
      detail: 'Detects shared provenance (alpha and lepton masses plus shared experimental error) and refuses joint(a_mu_sm_2020, a_mu_sm_2025).',
    },
    code: `import std.leptons

prediction a_mu_sm_2020 : Scalar[lepton.a_mu_e11]
  value 116591810
  noise gaussian(sigma := 43) assuming stat.gaussian_theory
  derived from benchmark.alpha_and_lepton_masses, benchmark.hvp_lo_dispersive_wp20

prediction a_mu_sm_2025 : Scalar[lepton.a_mu_e11]
  value 116592033
  noise gaussian(sigma := 62) assuming stat.gaussian_theory
  derived from benchmark.alpha_and_lepton_masses, benchmark.hvp_lo_lattice_wp25

-- Undeclared cross-dependence across alternative totals for one target:
compare muon_vs_both_branches : a_mu_exp ~ joint(a_mu_sm_2020, a_mu_sm_2025)
  accept chi2 <= 9
  expect blocked unknown_dataset_dependence
  := by gaussian_ldlt`,
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    index: '01',
    field: 'Cosmology',
    title: 'Hubble Tension & DESI DR2 Distance Ladder',
    sourceFile: 'std/cosmology/hubble_ladder.plumb',
    question:
      'Does a single flat ΛCDM parameter point reconcile Planck 2018 CMB constraints, DESI DR2 13-row BAO measurements, and the SH0ES 2022 local distance ladder?',
    plumbingTrap:
      'Early/late-universe comparisons routinely mix correlated marginals (Planck H₀ and r_d), hide fiducial template assumptions inside BAO vectors, or fail to audit whether every bridge grants the exact assumptions required by its dataset.',
    verdict: {
      kind: 'conflict',
      badge: 'Conflict · certified_enclosure',
      detail: 'Planck 2018 H₀ vs SH0ES 2022 H₀: exact χ² = 322624 / 13117 ≈ 24.60 > 16 certified across [60, 80] km/s/Mpc.',
    },
    secondaryVerdict: {
      kind: 'compared',
      badge: 'Compared · feasible witness',
      detail: 'DESI DR2 BAO + SH0ES H₀ + Planck r_d admits a certified witness near (H₀ = 69.7 km/s/Mpc, r_d = 147.0 Mpc, Ω_m = 0.288) with χ² < 23.',
    },
    code: `bridge lcdm_bao : flat_lcdm_hubble_network -> bao.d_m_over_r_d, bao.d_h_over_r_d, bao.d_v_over_r_d
  grants regime.template_near_fiducial
  | bao.d_m_over_r_d, z => c * I_flat(z, Omega_m) / (H0 * r_d)
  | bao.d_h_over_r_d, z => c / (H0 * E_flat(z, Omega_m) * r_d)
  | bao.d_v_over_r_d, z => (z * d_m_over_r_d(z)^2 * d_h_over_r_d(z))^(1/3)

compare planck_vs_shoes_h0 : planck_2018_h0, shoes_2022_h0 ~ flat_lcdm_hubble_network
  at     H0 in [60 km/s/Mpc, 80 km/s/Mpc], r_d := 147.09 Mpc, Omega_m := 0.3
  accept chi2 <= 16
  expect conflict certified_enclosure
  := by consistency_graph

compare desi_shoes_rd_honest : desi_dr2_bao, shoes_2022_h0, planck_2018_rd ~ flat_lcdm_hubble_network
  at     H0 in [66 km/s/Mpc, 73.4 km/s/Mpc], r_d in [145 Mpc, 149 Mpc], Omega_m in [0.256, 0.320]
  accept chi2 <= 25
  expect compared
  := by consistency_graph`,
  },
  {
    index: '02',
    field: 'Quantum Foundations',
    title: 'Bell / CHSH Inequality & Detection Loophole',
    sourceFile: 'examples/quantum/bell_chsh.plumb',
    question:
      'When does a Bell-test correlation genuinely exclude local hidden variables, and when does post-selection on optical coincidences weaken the local bound?',
    plumbingTrap:
      'Testing Weihs et al. (1998) S = 2.73 ± 0.02 against |S| ≤ 2 under a plain Gaussian bound silently assumes fair sampling—even though ~5% overall detection efficiency shifts Larsson’s post-selected local bound to B(η) = min(4, 4/η − 2) = 4.',
    verdict: {
      kind: 'blocked',
      badge: 'Blocked · unconsumed_bias',
      detail: 'weihs_naive is mechanically refused because weihs_1998.select (latent coincidence truncation at η = 1/20) is unconsumed.',
    },
    secondaryVerdict: {
      kind: 'compared',
      badge: 'Compared · postselected_bound',
      detail: 'Consuming η = 1/20 via Larsson’s bound yields Compared; excluding local realism requires explicitly declaring assuming stat.fair_sampling.',
    },
    code: `measurement weihs_1998 : Scalar[bell.chsh_s]
  value  2.73
  noise  gaussian(sigma := 0.02) assuming stat.gaussian_chsh
  select truncate latent coincidence(efficiency := eta_weihs)

-- Plain Gaussian check is refused until selection is explicitly handled:
compare weihs_naive : weihs_1998 ~ chsh_bound(local_hidden_variables.chsh_max)
  accept excess <= 5
  expect blocked unconsumed_bias by weihs_1998.select
  := by gaussian_bound

-- Consuming coincidence selection through Larsson's efficiency bound:
compare weihs_efficiency_aware : weihs_1998 ~ chsh_bound(local_hidden_variables.chsh_max_postselected(eta_weihs))
  accept excess <= 5
  expect compared
  := by postselected_bound`,
  },
  {
    index: '03',
    field: 'Particle Physics',
    title: 'Muon g−2: Dispersive vs Lattice HVP Branches',
    sourceFile: 'examples/particle/muon_g2.plumb',
    question:
      'How does the 2025 FNAL + BNL world average compare against the 2020 dispersive and 2025 lattice Standard Model evaluations—and can both theory totals be combined?',
    plumbingTrap:
      'Both Standard Model totals inherit common α and lepton-mass inputs and target the same experimental measurement. Treating them as two independent checks double-counts shared uncertainty.',
    verdict: {
      kind: 'conflict',
      badge: 'Conflict · vs WP20 dispersive',
      detail: 'a_mu_exp vs a_mu_sm_2020 exceeds the |pull| ≤ 5 budget; against the 2025 lattice total (a_mu_sm_2025) it returns Compared.',
    },
    secondaryVerdict: {
      kind: 'blocked',
      badge: 'Blocked · unknown_dataset_dependence',
      detail: 'Attempting joint(a_mu_sm_2020, a_mu_sm_2025) is refused automatically due to undeclared cross-dependence.',
    },
    code: `measurement a_mu_exp : Scalar[lepton.a_mu_e11]
  value 116592071.5
  noise gaussian(sigma := 14.5) assuming stat.gaussian_precession

compare muon_vs_dispersive_2020 : a_mu_exp ~ a_mu_sm_2020
  accept abs(pull) <= 5
  expect conflict declared_budget_exceeded
  := by gaussian_ldlt

compare muon_vs_lattice_2025 : a_mu_exp ~ a_mu_sm_2025
  accept abs(pull) <= 5
  expect compared
  := by gaussian_ldlt

compare muon_vs_both_branches : a_mu_exp ~ joint(a_mu_sm_2020, a_mu_sm_2025)
  accept chi2 <= 9
  expect blocked unknown_dataset_dependence
  := by gaussian_ldlt`,
  },
  {
    index: '04',
    field: 'Quantum Gravity',
    title: 'Planck-Scale Photon Dispersion & GRB Time Lags',
    sourceFile: 'examples/gravity/lorentz_violation.plumb',
    question:
      'Given a cosmological gamma-ray burst arrival lag between 30 GeV and 0.1 GeV bands, can Planck-scale Lorentz violation be separated from an unknown intrinsic emission lag?',
    plumbingTrap:
      'An unknown astrophysical source lag τ_src is a bounded deterministic systematic stretched by (1 + z_s), not a zero-mean Gaussian draw. Folding it into σ fabricates statistical confidence.',
    verdict: {
      kind: 'compared',
      badge: 'Claims · exact_symbolic + exact_quadrature',
      detail: 'Leading-order IR dispersion residual and flat-universe propagation kernel integral I_liv(1) = 3 / (2 H₀) are verified symbolically and by exact quadrature.',
    },
    secondaryVerdict: {
      kind: 'systematics',
      badge: 'SystematicsLimited · source_lag',
      detail: 'Empirical comparison separates σ = 0.10 s from |δ| ≤ 0.50 s and reports SystematicsLimited by grb_synthetic_lag.source_lag.',
    },
    code: `theory liv_dispersion
  param n       : Dimensionless
  param s_n     : Dimensionless
  param E_QG    : GeV
  param H0      : Hz
  param Omega_m : Dimensionless
  grants ontology.planck_scale_liv, regime.flat_flrw_background, regime.leading_order_liv
  def H (z : Dimensionless) := H0 * sqrt(Omega_m * (1 + z)^3 + 1 - Omega_m)
  def I_liv (z_s : Dimensionless) := integral(z in range(0, z_s), (1 + z)^n / H(z))
  def delay_prop (E_h : GeV) (E_l : GeV) (z_s : Dimensionless) :=
    -((n + 1) / 2) * s_n * ((E_h^n - E_l^n) / E_QG^n) * I_liv(z_s)

claim liv_kernel_oracle : liv_dispersion.I_liv(1) == 3 / (2 * liv_dispersion.H0)
  at n := 1, Omega_m := 0, H0 := 2.25e-18 Hz
  := by exact_quadrature

compare grb_vs_liv : grb_synthetic_lag ~ liv_lag
  at     n := 1, s_n := 1, E_QG := 1.22e19 GeV, H0 := 2.25e-18 Hz, Omega_m := 0
  accept chi2 <= 9
  expect systematics_limited by grb_synthetic_lag.source_lag
  := by bounded_gaussian`,
  },
];
