export type VerdictKind = 'conflict' | 'compared' | 'blocked' | 'systematics_limited';

export interface VerdictLine {
  kind: VerdictKind;
  label: string;
  result: string;
}

export interface FieldExample {
  id: string;
  field: string;
  question: string;
  detail: string;
  path: string;
  code: string;
  verdicts: VerdictLine[];
  caught: string;
}

export const VERDICT_GLYPH: Record<VerdictKind, string> = {
  conflict: '×',
  compared: '✓',
  blocked: '⊘',
  systematics_limited: '≈',
};

// Every excerpt is a token-for-token slice of the named module, re-wrapped to at most 44 columns
// so it never scrolls or wraps at 390px. Each re-wrapped module was checked with `plumb check`
// and reproduces the verdicts below.
export const FIELD_EXAMPLES: FieldExample[] = [
  {
    id: 'cosmology',
    field: 'Cosmology',
    question: 'Can a single ΛCDM H₀ satisfy both Planck 2018 and SH0ES 2022?',
    detail: 'Planck\u00a02018:\u00a067.36\u00a0±\u00a00.54 vs SH0ES\u00a02022:\u00a073.04\u00a0±\u00a01.01\u00a0km/s/Mpc',
    path: 'std/cosmology/hubble_ladder.plumb',
    code: `theory flat_lcdm_hubble_network
  param H0      : km/s/Mpc
  param r_d     : Mpc
  param Omega_m : Dimensionless
  grants ontology.cold_dark_matter,
         regime.flat_lcdm_background

compare planck_vs_shoes_h0 :
    planck_2018_h0, shoes_2022_h0
      ~ flat_lcdm_hubble_network
  at     H0 in [60 km/s/Mpc, 80 km/s/Mpc],
         r_d := 147.09 Mpc, Omega_m := 0.3
  accept chi2 <= 16
  expect conflict certified_enclosure
  := by consistency_graph`,
    verdicts: [
      {
        kind: 'conflict',
        label: 'certified_enclosure',
        result: 'χ² ≥ 322624/13117 ≈ 24.60',
      },
    ],
    caught:
      'Planck’s H₀ is conditioned on ΛCDM, so the verdict carries that premise explicitly — and the conflict is proven for every H₀ in [60, 80] km/s/Mpc, not at one best fit.',
  },
  {
    id: 'quantum',
    field: 'Quantum',
    question: 'Did the 1998 Weihs Bell test rule out local hidden variables?',
    detail: 'Weihs\u00a0et\u00a0al.\u00a01998: S\u00a0=\u00a02.73\u00a0±\u00a00.02 at about 5%\u00a0detection efficiency',
    path: 'examples/quantum/bell_chsh.plumb',
    code: `def eta_weihs := 1/20
measurement weihs_1998 : Scalar[bell.chsh_s]
  value  2.73
  noise  gaussian(sigma := 0.02)
    assuming stat.gaussian_chsh
  select truncate latent coincidence(
    efficiency := eta_weihs)

compare weihs_naive :
    weihs_1998 ~ chsh_bound(
      local_hidden_variables.chsh_max)
  accept excess <= 5
  expect blocked unconsumed_bias
    by weihs_1998.select
  := by gaussian_bound`,
    verdicts: [
      {
        kind: 'blocked',
        label: 'unconsumed_bias',
        result: 'by weihs_1998.select',
      },
    ],
    caught:
      'A plain Gaussian test silently assumes fair sampling. At η = 1/20 Larsson’s post-selected local bound is 4, so Plumb refuses until the coincidence selection is handled explicitly.',
  },
  {
    id: 'particle',
    field: 'Particle',
    question: 'Does the 2025 muon g−2 average agree with the Standard Model?',
    detail: 'FNAL + BNL 2025 average vs the 2020 and 2025 Standard Model totals',
    path: 'examples/particle/muon_g2.plumb',
    code: `-- Both totals share alpha and lepton masses
compare muon_vs_dispersive_2020 :
    a_mu_exp ~ a_mu_sm_2020
  accept abs(pull) <= 5
  expect conflict declared_budget_exceeded
  := by gaussian_ldlt

compare muon_vs_lattice_2025 :
    a_mu_exp ~ a_mu_sm_2025
  accept abs(pull) <= 5
  expect compared
  := by gaussian_ldlt

compare muon_vs_both_branches :
    a_mu_exp
      ~ joint(a_mu_sm_2020, a_mu_sm_2025)
  accept chi2 <= 9
  expect blocked unknown_dataset_dependence
  := by gaussian_ldlt`,
    verdicts: [
      { kind: 'conflict', label: 'muon_vs_dispersive_2020', result: '|pull| ≈ 5.76' },
      { kind: 'compared', label: 'muon_vs_lattice_2025', result: '|pull| ≈ 0.60' },
      { kind: 'blocked', label: 'muon_vs_both_branches', result: 'unknown_dataset_dependence' },
    ],
    caught:
      'The two Standard Model totals share inputs and the same measurement. Treating them as independent evidence would double-count, so Plumb refuses the joint fit.',
  },
  {
    id: 'gravity',
    field: 'Gravity',
    question: 'Can a gamma-ray burst lag reveal Planck-scale dispersion?',
    detail: 'Synthetic burst at z\u00a0=\u00a01: lag\u00a0−1.20\u00a0±\u00a00.10\u00a0s, source lag\u00a0≤\u00a00.25\u00a0s',
    path: 'examples/gravity/lorentz_violation.plumb',
    code: `-- Source lag at z = 1, bounded by 0.25 s
measurement grb_synthetic_lag :
    Scalar[grb.lag_high_minus_low]
  value   -1.20 s
  bounded source_lag :
    abs(delta)
      <= (1 + z_burst) * tau_src_max
      along ones
  noise   gaussian(sigma := 0.10 s)
    assuming stat.gaussian_arrival_times
  assuming calibration.grb_band_timing

compare grb_vs_liv :
    grb_synthetic_lag ~ liv_lag
  at     n := 1, s_n := 1,
         E_QG := 1.22e19 GeV,
         H0 := 2.25e-18 Hz,
         Omega_m := 0
  accept chi2 <= 9
  expect systematics_limited
    by grb_synthetic_lag.source_lag
  := by bounded_gaussian`,
    verdicts: [
      {
        kind: 'systematics_limited',
        label: 'source_lag',
        result: 'χ² ∈ [0, 2920681/33489]',
      },
    ],
    caught:
      'The unknown source lag is a deterministic bound, not Gaussian noise. Kept apart from the 0.10 s timing noise it moves χ² anywhere in [0, 87.2], so no detection is claimed.',
  },
];

export const GUARANTEES = [
  {
    lead: 'Assumptions stay visible.',
    body: 'A raw measurement cannot carry a model. Results inferred under ΛCDM, a fiducial template or fair sampling must say so, and every theory compared against them must grant those premises.',
  },
  {
    lead: 'Noise and bounds never mix.',
    body: 'Statistical errors combine through exact covariance algebra. Worst-case systematic bounds are evaluated over their whole interval, never added in quadrature.',
  },
  {
    lead: 'Shared errors are counted once.',
    body: 'Calibrations shared between measurements add coherently and cancel when differenced. Circular calibration and correlated results posing as independent ones are refused.',
  },
  {
    lead: 'Every verdict is exact and auditable.',
    body: 'No synthetic scores. Each check returns compared, conflict, systematics-limited or blocked with a reason, recorded in a SHA\u2011256 pinned receipt.',
  },
] as const;
