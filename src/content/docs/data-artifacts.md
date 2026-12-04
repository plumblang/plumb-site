---
title: "Data Artifacts & Tables"
shortTitle: "Data Artifacts"
chapter: 6
order: 6
section: "Language & Data"
description: "Loading CSV, JSON, and FITS data files, covariance matrices, finite table folds, and inline tables."
version: "latest"
---
## `artifact` — External Raw Data Files

Give each external file a path relative to the project folder. Use `Axes` to
name the rows, `CSV` or `Table` for values, and `CSV` or `Matrix` for
covariance. Start with the [three-file CSV example](/docs#check-your-first-dataset-in-60-seconds).

```plumb
artifact my_axes  : Axes   from "data/my.axes.json"   rows 3
artifact my_table : Table  from "data/my.table.json"  axes my_axes rows 3
artifact my_cov   : Matrix from "data/my.cov.json"    axes my_axes
-- Optional: declare nuisances already baked into a covariance matrix:
artifact full_cov : Matrix from "data/full.cov.json"  axes my_axes includes zp_cal
```

### Strict JSON Schemas for Data Artifacts

JSON artifacts reject duplicate keys and unknown fields. An optional
`"$schema"` string enables editor completion and validation. Use the schema
for [Axes](https://raw.githubusercontent.com/sprajs/plumb/main/schemas/v1/axis_manifest.schema.json),
[Table](https://raw.githubusercontent.com/sprajs/plumb/main/schemas/v1/table.schema.json),
or [Matrix](https://raw.githubusercontent.com/sprajs/plumb/main/schemas/v1/matrix.schema.json).

Write numbers in tables and matrices as finite JSON numbers or exact strings
such as `"67.4"` and `"1/3"`. Plumb parses both forms exactly. A `Table` or
`Matrix` can supply `axis_manifest_sha256` to verify the exact bytes of its
`Axes` file. Omit it to bind the data to the declared `Axes` automatically.
Plumb still checks row labels and order. In a matrix, list any nuisances
already included in the covariance under `includes`. Leave the field out
when there are none.

**1. `Axes` (`plumb.axis_manifest/v1`):**
```json
{
  "schema_version": "plumb.axis_manifest/v1",
  "id": "demo_3",
  "items": [
    {"id": "r1", "role": "demo.flux", "unit": "mag", "coordinate": "z=0.1"},
    {"id": "r2", "role": "demo.flux", "unit": "mag", "coordinate": "z=0.2"},
    {"id": "r3", "role": "demo.flux", "unit": "mag", "coordinate": "z=0.3"}
  ]
}
```
Two fields connect a row to the model side:
- `"role"` names a **visible `role`** (see below). Role names are case-sensitive. Plumb checks the full declared name first, such as `"demo.flux"`. If a bare name such as `"flux"` has no full match, it may match the last segment of exactly one visible role. Use the qualified name when several roles share that segment. An unknown or ambiguous name gives `P0302`. A role whose dimension differs from the observable's unit gives `P0301`.
- `"coordinate"` (`"z=0.1"`) supplies the row's coordinate: the name before `=` (`z`) is the variable a prediction arm binds (`demo.flux(z) = ...`).

**2. `Table` (`plumb.table/v1`):**
```json
{
  "schema_version": "plumb.table/v1",
  "id": "demo_values",
  "columns": ["z", "m_B"],
  "rows": [
    {"label": "r1", "values": {"z": 0.1, "m_B": "18.50"}},
    {"label": "r2", "values": {"z": 0.2, "m_B": 20.10}},
    {"label": "r3", "values": {"z": 0.3, "m_B": 21.05}}
  ]
}
```

**3. `Matrix` (`plumb.matrix/v1`):**
```json
{
  "schema_version": "plumb.matrix/v1",
  "id": "demo_cov",
  "labels": ["r1", "r2", "r3"],
  "entries": [
    [0.01, 0.002, 0.002],
    [0.002, 0.01, 0.002],
    [0.002, 0.002, 0.01]
  ]
}
```

## Finite Artifact Sums and Products

An `exact_rational` or `interval_enclosure` claim can fold over the rows of a
`Table` artifact with `sum` or `prod`. Inline `table` folds also evaluate inside
`def` and `predict` bodies. Declare one unit per column in the artifact type,
in the JSON `columns` order. For the `z` and `m_B` columns above, write
`Table[Dimensionless, mag]`.

```plumb
artifact my_axes: Axes from "data/my.axes.json" rows 3
artifact my_table: Table[Dimensionless, mag]
  from "data/my.table.json"
  axes my_axes
  rows 3

claim magnitude_checksum: sum(r in my_table, r["m_B"]) == 59.65 mag
  by exact_rational

claim normalized_product: prod(r in my_table, r["m_B"] / r["m_B"]) == 1
  by exact_rational
```

The column units are declarations supplied by the author from the data release. The numeric JSON contains no column units to check them against. Each cell is scaled by its declared column unit. A vector observable on the same manifest can read a column in its `value` expression, for example `value my_table["m_B"]`. The column is converted from its declared unit to the observable unit. A vector's `select mask covariate` may read typed columns on the same manifest. Coordinate thresholds and comparison bindings must carry the column's physical dimension. Reading an observed response to select rows gives `blocked unconsumed_bias`, including when another declaration names the same column or the compared profile supplies the response. The row binder exposes the column names with those fixed units, so adding a redshift to a magnitude is a dimension error. Products require a dimensionless body, such as the ratio above. Sums and products traverse the exact manifest row order, and nested folds are supported within the evaluation budget. Table row labels, the axis digest and every declared column are checked before evaluation, including columns the expression does not use. The axis manifest must use one uniform row unit spelling.

Artifact folds currently require a direct `claim` goal with `by exact_rational` or `by interval_enclosure`. Use the latter for certified bounds on sums such as `sum(r in spectrum, ln(r["ratio"]) + sqrt(r["ratio"]) / pi)`. A bare `Table` needs column types before it can be folded. Definitions, comparisons and other claim methods refuse artifact folds. The table must contain at least one row and column. Each fold table may contain at most 65,536 cells, each numeric cell may contain at most 1,024 bytes, and the parsed numerators and denominators together may contain at most 16,777,216 bits. A claim has a shared evaluation budget of 750,000 expression steps, including nested folds.

A passing checksum certifies arithmetic on the supplied central values. With `interval_enclosure`, the reported endpoints bound numerical error. Statistical uncertainty propagation requires an explicit error model and the applicable covariance, including its off-diagonal entries. Fold inputs retain their shared data lineage when claims are used downstream. Use `plumb check --locked` to verify that source and data still match their recorded pins.

## Inline `table` — Small Tables Directly in `.plumb`

For small symbolic or exact rational tables (e.g., particle quantum numbers), you can declare an inline `table`:

```plumb
table sm_generation(mult, Y)
  | Q_L => 6, 1 / 6
  | u_c => 3, -2 / 3
  | d_c => 3, 1 / 3
  | L_L => 2, -1 / 2
  | e_c => 1, 1
```
