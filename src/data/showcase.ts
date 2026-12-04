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
    question: 'Can one expansion history fit both galaxy distances and the local distance ladder?',
    detail: '13 DESI DR2 distance ratios, the SH0ES H₀, and Planck’s sound horizon',
    path: 'examples/cosmology/hubble_tension.plumb',
    code: `compare planck_vs_shoes_h0:
  planck_2018_h0, shoes_2022_h0
    ~ flat_lcdm_hubble_network
  at H0 in [60 km/s/Mpc, 80 km/s/Mpc],
     r_d = 147.09 Mpc, Omega_m = 0.3
  accept chi2 <= 16
  expect conflict certified_enclosure
  by consistency_graph

compare desi_shoes_rd_honest:
  desi_dr2_bao, shoes_2022_h0,
  planck_2018_rd ~ flat_lcdm_hubble_network
  at H0 in [66 km/s/Mpc, 73.4 km/s/Mpc],
     r_d in [145 Mpc, 149 Mpc],
     Omega_m in [0.256, 0.32]
  accept chi2 <= 25
  expect compared
  by consistency_graph`,
    verdicts: [
      {
        kind: 'conflict',
        label: 'planck_vs_shoes_h0',
        result: 'χ² ≥ 322624/13117 ≈ 24.60',
      },
      {
        kind: 'compared',
        label: 'desi_shoes_rd_honest',
        result: 'χ² < 22.90 across 15 obs',
      },
    ],
    caught:
      'Planck’s inferred H₀ and SH0ES exceed their joint χ² budget for every H₀ in the tested range. When Planck supplies the sound horizon instead, one shared set of parameters fits all 15 observations together.',
  },
  {
    id: 'quantum',
    field: 'Quantum',
    question: 'What assumption turns 14,700 photon coincidences into a Bell violation?',
    detail: 'Weihs\u00a0et\u00a0al.\u00a01998: S\u00a0=\u00a02.73\u00a0±\u00a00.02 at about 5%\u00a0detection efficiency',
    path: 'examples/quantum/bell_chsh.plumb',
    code: `measurement weihs_1998:
    bell.chsh_s = 2.73 +- 0.02 {
  assuming stat.gaussian_chsh
  select truncate latent coincidence(
    efficiency = eta_weihs)
}

compare weihs_naive:
    weihs_1998 ~ chsh_bound(
      local_hidden_variables.chsh_max)
  accept excess <= 5
  expect blocked unconsumed_bias
    from weihs_1998.select
  by gaussian_bound

compare weihs_fair_sampling:
    weihs_1998 ~ chsh_bound(
      local_hidden_variables.chsh_max)
  assuming stat.fair_sampling
  accept excess <= 5
  expect conflict declared_budget_exceeded
  by gaussian_bound`,
    verdicts: [
      {
        kind: 'blocked',
        label: 'weihs_naive',
        result: 'unconsumed_bias (weihs_1998.select)',
      },
      {
        kind: 'conflict',
        label: 'weihs_fair_sampling',
        result: 'excess = 73/2 > 5',
      },
    ],
    caught:
      'Only pairs detected on both sides entered the count. Plumb blocks the Gaussian test until fair sampling is assumed explicitly.',
  },
  {
    id: 'particle',
    field: 'Particle',
    question: 'Can two Standard Model predictions count as independent tests of muon g−2?',
    detail: 'One 2025 world average, compared with the 2020 and 2025 theory totals',
    path: 'examples/particle/muon_g2.plumb',
    code: `prediction a_mu_sm_2020: lepton.a_mu_e11
    = 116591810 +- 43 {
  assuming stat.gaussian_theory
  derived from
    benchmark.alpha_and_lepton_masses,
    benchmark.qed_wp20, benchmark.ew_wp20,
    benchmark.hlbl_wp20,
    benchmark.hvp_lo_dispersive_wp20
}
prediction a_mu_sm_2025: lepton.a_mu_e11
    = 116592033 +- 62 {
  assuming stat.gaussian_theory
  derived from
    benchmark.alpha_and_lepton_masses,
    benchmark.qed_wp25, benchmark.ew_wp25,
    benchmark.hlbl_wp25,
    benchmark.hvp_lo_lattice_wp25
}

compare muon_vs_both_branches: a_mu_exp
    ~ joint(a_mu_sm_2020, a_mu_sm_2025)
  accept chi2 <= 9
  expect blocked unknown_dataset_dependence
  by gaussian_ldlt`,
    verdicts: [
      { kind: 'conflict', label: 'muon_vs_dispersive_2020', result: '|pull| ≈ 5.76' },
      { kind: 'compared', label: 'muon_vs_lattice_2025', result: '|pull| ≈ 0.60' },
      { kind: 'blocked', label: 'muon_vs_both_branches', result: 'unknown_dataset_dependence' },
    ],
    caught:
      'The same measurement lies 5.76σ from the 2020 prediction and 0.60σ from the 2025 prediction. Both comparisons reuse that measurement, and the predictions share inputs, so Plumb blocks a joint fit with unspecified correlations.',
  },
  {
    id: 'gravity',
    field: 'Gravity',
    question: 'Does the Hulse–Taylor pulsar’s orbit shrink at the rate Einstein predicted?',
    detail: '35 years of timing PSR\u00a0B1913+16, with a correction for Galactic motion',
    path: 'std/orbital.plumb',
    code: `bounded b1913_galactic:
  abs(delta) <= galactic_half_width
  assuming regime.b1913_galactic_box

measurement b1913_timing:
    orbital.apparent_pbdot {
  value b1913_apparent
  shared b1913_galactic along ones
  noise gaussian(sigma = b1913_stat_sigma)
    assuming stat.b1913_timing
}

theory b1913_quadrupole {
  assume ontology.b1913_gr_masses
  predict orbital.apparent_pbdot =
    b1913_intrinsic + galactic_correction
}

compare b1913_timing_check:
    b1913_timing ~ b1913_quadrupole
  accept chi2 <= 1
  expect systematics_limited
  by consistency_graph`,
    verdicts: [
      {
        kind: 'systematics_limited',
        label: 'b1913_timing_check',
        result: 'χ² > 16.82 fixed, < 0.011 allowed',
      },
    ],
    caught:
      'With the Galactic correction fixed at its central value, the quadrupole prediction misses the timing budget. Allowing that bounded systematic to move within one quoted uncertainty brings it within budget.',
  },
];

export const GUARANTEES = [
  {
    lead: 'Assumptions stay visible.',
    body: 'A raw measurement cannot carry a model. Results inferred under ΛCDM, a fiducial template, or fair sampling must say so, and every theory compared against them must grant those premises.',
  },
  {
    lead: 'Noise and bounds never mix.',
    body: 'Statistical errors combine through exact covariance algebra. Worst-case systematic bounds are evaluated over their whole interval, never added in quadrature.',
  },
  {
    lead: 'Shared errors are counted once.',
    body: 'Calibrations shared between measurements add coherently and cancel when differenced. A joint fit is blocked when calibration is circular or the correlation between overlapping datasets is unspecified.',
  },
  {
    lead: 'Every verdict is exact and auditable.',
    body: 'No synthetic scores. Each check returns compared, conflict, systematics-limited, blocked, or unresolved, each with its reason, recorded in a verifiable receipt.',
  },
] as const;
