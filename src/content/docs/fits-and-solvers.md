---
title: "Linear Fits & Cosmology Solvers"
shortTitle: "Linear Fits & Solvers"
chapter: 12
order: 12
section: "Verification & Backends"
description: "Projected linear fits, emitted affine factors, Gaussianity defect bounds, and CLASS and CAMB point evaluations."
version: "latest"
---
## Linear fits and emitted factors

`validated_gls` is the method for a linear `fit`. P0316 flags an emission that cannot be expressed as an affine function of the named fitted coordinates with exact rational coefficients.

A linear fit reports a certified interval for the minimum chi-square and its
degrees of freedom. With zero Gaussianity defect, the `qhat` receipt measures
and `q["axis_id"]` in acceptance conditions use the same Gaussian-marginalized
covariance as the minimum chi-square. With bounded shifts they enclose
the fitted coordinate over all allowed shifts. With any nonzero Gaussianity
defect, `surrogate_qhat` measures describe the minimizer of the affine
approximation. Acceptance conditions that read a fitted coordinate then
return `unresolved`. A dependent design returns
`non_identifiable`. If a covariance null direction carries a data contrast,
inspect `nullspace.contrast`. A declared `projected by B` checks the
covariance range and requires the discarded data, design, and systematic
contrasts to vanish. If the covariance was rounded, `projected by B rounding
<= r` gives the absolute error bound per covariance entry in the numerical
coordinates of the observations. It does not give the data any extra
uncertainty. Use `projected by B discard contrasts` to fit the marginal
experiment on the retained coordinates. If needed, place the rounding
allowance after `discard contrasts`. The receipt records the rank, discarded
contrasts, and any covariance rounding allowance.

`P0317` identifies split pins from one fit. Declare the needed coordinates in
one upstream view and pin that view once. `P0302` identifies a role mismatch
between a pinned axis and the consuming parameter.
`P0318` identifies invalid fit bounds, such as reversed validity endpoints or
a negative Gaussianity defect.

## CLASS thermodynamics at one cosmological point

A scope can use a CLASS calculation at one point with `backend class` or
`backend class_ede` inside its braces. In the candidate entry, bind an output
explicitly inside the selected theory. For example, this CLASS-EDE binding names
the comoving sound horizon at baryon drag:

```text
ruler : Mpc from class_ede.drag_horizon(0.7087, 0.022606, 0.12736, 0.09, 3.54, 2.76, 0.01 Mpc)
```

The first six numbers give little *h*, physical baryon and cold-dark-matter
densities, the peak EDE fraction, log₁₀ of the critical redshift, and the
initial field angle. The final argument declares an absolute code/model
discrepancy at this point. The 0.01 Mpc value illustrates the syntax. A study
must justify its own discrepancy. A coordinate may also name a dimensionless
parameter declared with equal literal bounds in the same theory. All remaining
theory parameters, including inherited ones, need singleton bounds.

| Backend binding | Quantity | Model settings |
| --- | --- | --- |
| `class.drag_horizon(h, wb, wc, n_ur, me, error)` | Comoving drag horizon in Mpc | Flat background, mass ratio *me* before an instantaneous transition at redshift 50, fixed fine-structure constant. `n_ur` counts the ultra-relativistic component separately from the massive state. |
| `class.theta_star(h, wb, wc, n_ur, me, error)` | Dimensionless angle where Thomson optical depth reaches one | Same model. Plumb divides the reported 100θ by 100. |
| `class_ede.drag_horizon(h, wb, wc, f, logz, theta_i, error)` | Comoving drag horizon in Mpc | Axion-like scalar with index 3, `CC_scf = 1` and `N_ur = 2.0328`. |
| `class_ede.theta_s(h, wb, wc, f, logz, theta_i, error)` | Dimensionless angle at maximum visibility | Same EDE model. The visibility maximum and unit optical depth define distinct epochs. |

Both configurations use HyRec, BBN helium, one 0.06 eV massive neutrino
and a 2.7255 K photon temperature. The public CLASS configuration uses the
2025 BBN table and the EDE configuration uses the 2017 table. Use an
installed CLASS or CLASS-EDE executable that supports the selected
configuration, with its `external/` tables beside it. The adapter follows the
settings and output formats in the reference sources.
[CLASS reference](https://github.com/lesgourg/class_public/tree/3ad9caf3f9425cc7d6e17298e82c5b7b61f7bee3),
[CLASS-EDE reference](https://github.com/mwt5345/class_ede/tree/5a131c91d657dd9a7c6364cc45b038710f8d0d97)

```sh
plumb audit point.plumb --scope frozen --class "$CLASS_BINARY" --out point-attempt
```

`--class` uses the executable and tables on disk and records their digests
in the receipt. Supply `--class-sha256` to verify the executable against a
known digest and the tables against the reference digests. `--locked`
requires that executable pin and verifies workspace inputs. The example's
local `frozen` scope and its dependencies must already be in `plumb.lock`.

Use the bound names in ordinary predictions. Each observation keeps its
conditioning. A referee-declared `supersedes_for` can route a dropped premise
from a single-observation block to a unique deeper observation under that block's cut. The referee should
specify a companion block with its own cut when that statistic changes.

The receipt's `backend_point` records the reported solver version,
configuration, executable and table digests, typed outputs, and discrepancy
and print-rounding allowances. Each
comparison propagates the entire declared interval through its prediction.
An interval crossing an acceptance boundary can leave the finding unresolved.
These are backend-evaluated point diagnostics. They provide neither a whole-box
audit verdict nor a spectra likelihood. Numerical bounds remain conditional on
the stated discrepancies. The host runtime and dynamically linked system libraries
are part of the external solver trust boundary. The private cache reuses matching solver output;
`--no-cache` executes the solver again.

## CAMB thermodynamics and lensed spectra at one cosmological point

A frozen scope authorizes these point diagnostics with `backend camb`. Place
the bindings inside the selected theory and use the bound names in predictions.

```text
rd : Mpc from camb.drag_horizon(0.674, 0.0224, 0.12, 3.044, 0.245, 2.1e-9, 0.965, 0.054, 0.01 Mpc)
theta : rad from camb.theta_s(0.674, 0.0224, 0.12, 3.044, 0.245, 2.1e-9, 0.965, 0.054, 0.0000001 rad)
tt : Dimensionless from camb.lensed_tt(0.674, 0.0224, 0.12, 3.044, 0.245, 2.1e-9, 0.965, 0.054, 2000, 1e-14)
```

The first eight arguments, in order, are little *h*, the physical baryon and
cold-dark-matter densities *ω*<sub>b</sub> and *ω*<sub>c</sub>, total *N*<sub>eff</sub>, the helium mass
fraction *Y*<sub>He</sub>, scalar amplitude *A*<sub>s</sub> at 0.05 Mpc⁻¹, scalar
tilt *n*<sub>s</sub>, and reionization optical depth *τ*. The densities, *h*,
the scalar amplitude and the tilt must be positive. The adapter accepts
*N*<sub>eff</sub> ≥ 1, 0 ≤ *Y*<sub>He</sub> < 1, and 0 < *τ* < 1. Coordinates
are dimensionless literals or local parameters with equal literal bounds.
Use the same cosmological coordinates for all bindings.

| Binding | Quantity |
| --- | --- |
| `camb.drag_horizon` | Comoving sound horizon at baryon drag in Mpc |
| `camb.theta_s` | Sound horizon angle at CAMB's recombination redshift *z*<sub>*</sub>, in radians |
| `camb.lensed_tt`, `camb.lensed_ee`, `camb.lensed_te` | Dimensionless lensed *D*<sub>ℓ</sub> = ℓ(ℓ+1)*C*<sub>ℓ</sub>/(2π), with `CMB_outputscale = 1` |

For the spectra, append a literal integer multipole `ell` from 2 through
9000 after the cosmological coordinates. The final argument in every
binding is a positive absolute discrepancy in the output's units. The
example values illustrate syntax. Justify these allowances for your study.

CAMB sets *z*<sub>*</sub> where the optical depth **excluding reionization**
reaches one and prints 100 times the corresponding angle. Plumb divides it
by 100. CLASS finds its unit-optical-depth crossing in the thermodynamics
table and Plumb exposes that angle as `class.theta_star`. The quantity
CLASS prints as `theta_s` is at peak visibility, exposed for CLASS-EDE
as `class_ede.theta_s`. These epoch definitions give different acoustic
angles. [CAMB recombination source](https://github.com/cmbant/CAMB/blob/53c1f1c0208f75223cf3da2b163187deb7310f42/fortran/results.f90#L2135),
[CLASS thermodynamics source](https://github.com/lesgourg/class_public/blob/3ad9caf3f9425cc7d6e17298e82c5b7b61f7bee3/source/thermodynamics.c#L3955)

The native configuration uses a flat ΛCDM background, Recfast, a 2.7255 K
photon temperature and one massive neutrino with fixed `omnuh2 = 0.000645`
and `share_delta_neff = T`. The neutrino mass is roughly 0.06 eV near the
standard *N*<sub>eff</sub> of 3.044 and varies when scanning *N*<sub>eff</sub>.
The configuration sets `accurate_reionization = T` and `do_nonlinear = 0`. It sets
`do_lensing = T` when a spectrum is requested and `do_lensing = F` for
thermodynamics alone. The lensed spectra use linear matter power. CAMB's
Python `lens_potential_accuracy` setting belongs to a separate
configuration. For example, `lens_potential_accuracy = 8` in
`set_for_lmax` enables nonlinear lensing by default and raises the
wavenumber cutoff. Account for these differences in high-ℓ comparisons.
[CAMB Python configuration](https://github.com/cmbant/CAMB/blob/53c1f1c0208f75223cf3da2b163187deb7310f42/camb/model.py#L956)

Use an installed native CAMB executable that accepts the requested settings
and reports compatible point outputs. Place
`HighLExtrapTemplate_lenspotentialCls.dat` beside it.
[CAMB reference](https://github.com/cmbant/CAMB/tree/53c1f1c0208f75223cf3da2b163187deb7310f42)

```sh
plumb audit point.plumb --scope frozen --camb "$CAMB_BINARY" --out point-attempt
```

`--camb` uses the executable and template on disk and records their digests.
Supply `--camb-sha256` to verify the executable and the reference template.
Use `--camb-template-sha256` to verify a reviewed replacement template.
`--locked` requires the executable pin and verifies workspace inputs.
The local `frozen` scope and its dependencies must already be in `plumb.lock`.

The receipt records the reported solver version, settings, binary and
template digests, and typed quantities with their print-rounding and
declared discrepancy allowances. Each finding is conditional on those
allowances at this point.
