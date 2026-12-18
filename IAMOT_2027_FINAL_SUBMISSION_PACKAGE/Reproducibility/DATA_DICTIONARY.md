# Data dictionary and variable definitions (2019–2020 study)

## Input datasets
All inputs come from the Cook County Assessor open-data portal (Socrata API at `https://datacatalog.cookcountyil.gov/resource/<id>.csv`). The notebooks download them on first run and cache them in `notebooks/data/`.

| Dataset ID | Name | Fields used | Filter used | Role |
|---|---|---|---|---|
| `uqb9-r7vn` | Residential Assessments (archived) | `pin, class, nbhd, town, town_name, model_result, pipeline_result, first_pass, certified, bor_result, appealed` | `year='2019' AND pipeline_result IS NOT NULL` | 2019 model, pipeline and post-review values |
| `sypz-gxn2` | Residential COVID Adjustment Replication Data (archived) | `pin10, town, town_name, nbhd, class, triad_name, reference, reference_value, covid_19_adjustment, adjusted_value` | `triad_name='South'` | 2020 pipeline value (`reference = '2020 Modeling Pipeline'`) and COVID-adjusted value |
| `uzyt-m557` | Assessed Values | `pin, year, class, township_code, township_name, nbhd, mailed_tot, certified_tot, board_tot` | `year = 2016…2020`, residential classes | Mailed, certified and Board of Review values; prior-year values; appeal history |
| `wvhk-k5uv` | Parcel Sales | `pin, year, township_code, nbhd, class, sale_date, sale_price, doc_no, deed_type, is_multisale, num_parcels_sale, sale_type, sale_filter_same_sale_within_365, sale_filter_less_than_10k, sale_filter_deed_type` | `year 2018–2026`, residential classes | Sale price benchmark |
| (group query on parcel universe) | neighbourhood centroids | `nbhd_code, mlat, mlon` | 2019, 2020 | Spatial check in notebook 06 only (not reported in the paper) |

**Residential classes:** 202–212, 234, 278 and 295. Condominiums (299) are excluded.

## Derived variables

| Variable | Definition | Units | Code |
|---|---|---|---|
| Market value *V* | Assessed value × 10 (residential level of assessment is 10%) | US$ | nb01 `load_av` |
| `model` | 2019 machine-learning estimate | US$ | nb01 cell 10 |
| `pipeline` | Value after the automated rules, as exported to desk review | US$ | nb01 cells 10–11 |
| `covid` | 2020 value after the automated COVID adjustment | US$ | nb01 cell 11 |
| `review` | Mailed value, i.e. after desk review | US$ | nb01 cells 10–11 |
| `certified`, `board` | Values after Assessor appeal and after Board of Review | US$ | nb01 `load_av` |
| Value before review | `pipeline` (2019), `covid` (2020) | US$ | nb01 `START` |
| `sale_price` | Arm's-length sale price in the assessment year; latest sale per home per year | US$ | nb01 `clean_sales` |
| Ratio *r* | *V* / sale price | ratio | — |
| Error *e* | ln(*V* / sale price) | log points | — |
| `review_changed` | \|value after / value before − 1\| > 0.005 | 0/1 | nb01 `changed` |
| Share of error corrected | 1 − Σ\|e_after\| / Σ\|e_before\| | share | nb01 `correction_table` |
| Median ratio, COD, PRD, PRB | IAAO (2013) ratio statistics | — | nb01 `median_ratio`, `cod`, `prd`, `prb` |
| Price tier | Quartile of sale price within the year (robustness: quartile of the prior year's Board value) | Q1–Q4 | nb01 `add_tiers` |
| Ratio gap | Median ratio of Q1 (cheapest) minus median ratio of Q4 (priciest) | ratio points | nb01 `tier_table` |
| `prior_final` | Previous year's Board of Review value | US$ | nb01 cell 12 |
| `prior_appeal` | 1 if the value changed after mailing in any of the three prior years | 0/1 | nb01 `appeal_history` |
| Four-signal score | Mean percentile rank of four signals: (a) median \|de-trended error\| of the value before review on the prior year's sales in the neighbourhood, with fallback to township; (b) \|ln(value before review / prior_final)\|; (c) `prior_appeal`; (d) minus the within-township value rank | 0–1 | nb01 `risk_score` |
| Benefit | \|e_before\| − \|e_after\| for a sold home | log points | nb06 `sold_frame` |
| Learned score or policy | Gradient-boosting prediction of benefit (`HistGradientBoostingRegressor`, 300 iterations, learning rate 0.05, seed 42) | log points | nb06 cells 18–19 |
| Value tier | Within-township quartile of the value before review | Q1–Q4 | nb06 `risk_parts` |
| Benefit kept at budget *k* | (MAE no review − MAE with top-*k* reviewed) / (MAE no review − MAE full review) | share | nb01 cell 46; nb06 cells 18–19 |

## Sample rules
- **2019 (North triad):** homes in the stage file matched one-to-one to assessed values (293,521).
- **2020 (South triad):** pipeline-referenced homes matched to assessed values (296,494), minus Proviso and Thornton, leaving 201,760.
- **Sold sample:** sale in the assessment year; all stage values ≥ $10,000; drop the sale if its log ratio at any stage lies beyond 3×IQR. This gives 11,241 (2019) and 7,776 (2020).
