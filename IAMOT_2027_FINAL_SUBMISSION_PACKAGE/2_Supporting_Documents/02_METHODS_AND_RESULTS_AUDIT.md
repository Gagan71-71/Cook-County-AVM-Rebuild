# Methods and results audit: 2019–2020 study

Audit date: 18 December 2026.

**Repository:** `Gagan71-71/Cook-County-AVM-Rebuild`, branch `main`, commit `9ce28b3` ("Align Codespaces storage requirement with available machine sizes (#2)").
- The repository holds a single archive, `Cook_County_Desk_Review_Journal_Package_Fresh_Codespace.zip` (114 files, 8.1 MB), plus `.devcontainer/` and `.gitignore`.
- The clone is shallow (`--depth 1`), so earlier history was not inspected.
- The archive contains:
  - a journal manuscript prepared for *Data & Policy*, in Markdown and Word, with a supplement;
  - figures;
  - a replication repository (six notebooks, scripts and `outputs/`);
  - a 2021–2026 rebuild kit.
- No IAMOT-specific documents were present.

## 1. Scope decision
The author restricted the IAMOT paper to 2019 and 2020. The table below records how each artifact was treated.

| Artifact | Code exists | Executed in saved file | Outputs saved | 2019–2020? | Used |
|---|---|---|---|---|---|
| `01_desk_review_2019_2020.ipynb` | yes | 30/30 code cells | yes (cells + `nb1_*`) | yes | **yes**: core |
| `04_robustness_checks.ipynb` | yes | 17/17 | yes (`nb4_*`) | r1–r6 yes; r7 is 2021–2025 | **r1–r6 only** |
| `06_reviewer_behavior_and_targeting.ipynb` | yes | 23/24 (cell 33 not run) | yes (`nb6_*`) | yes | **yes** (hurdle model, transfer policy, bootstrap) |
| `02_after_system_update_2021_2026.ipynb` | yes | 21/21 | yes (`nb2_*`) | no | no |
| `03_rebuilt_desk_review_2021_2026.ipynb` | yes | **0/16** | no | no | no |
| `05_neighborhood_race_income.ipynb` | yes | **0/15** | no | no | no |
| `rebuild.sh`, `docker/`, `runs.csv`, `4_rebuild_kit_v3/` | yes | — | — | no | no |

The journal draft (Sects. 7.2 and 7.4 were still placeholders) presented the 2021–2026 rebuild and the appeal analysis as findings. None of that material appears in the IAMOT paper.

## 2. Data and sample construction (notebook 01)
- **Sources.** Cook County open-data datasets:
  - `uqb9-r7vn`: archived 2019 stage values;
  - `sypz-gxn2`: 2020 COVID adjustment file;
  - `uzyt-m557`: assessed values 2016–2020;
  - `wvhk-k5uv`: sales.

  Downloaded on 1 December 2026, according to the notebook's narrative.
- **Join validation.** In 2019 the archived `first_pass` value equals mailed AV × 10 for 100.0000% of 293,521 matched homes, and the notebook asserts this check. In 2020 the COVID formula reproduces the adjusted value for 77.0% of homes, so the county's adjusted values are used as released.
- **Proviso and Thornton exclusion** is justified in a printed table. Their mailed values equal the pre-COVID value for 55.8% and 40.0% of homes, against 0.2–1.0% elsewhere.
- **Sales filters** are logged step by step: 482,659 → 333,408. The latest sale per home per year is kept, which removes duplicate sales.
- **Missing values.** In the 2019 stage file only `bor_result` has missing values (51.8%), and it is not used; the Board value comes from `uzyt-m557`. The prior-year value is found for 100% of homes in both years. No imputation is done; non-matches drop out at the inner joins.
- **Trimming.** Sales outside 3×IQR of the log ratio at any stage are dropped (194 in 2019, 176 in 2020). Every stage is therefore scored on the same homes.

## 3. Measures
- COD, PRD and PRB are implemented by hand and cross-checked against `assesspy`. The notebook asserts agreement with `rtol = 1e-6` on 2019 mailed values.
- The per-stage COD and median-ratio intervals in the notebook use **300** bootstrap resamples. The paired COD-difference test uses **1,000**.
  - **Correction made:** the earlier journal draft said "Intervals come from 1,000 bootstrap resamples". The IAMOT paper reports only the paired test and states 1,000.
- "Changed" uses a 0.5% threshold, which robustness check r1 varies from 0.25% to 2%. In 2020, changes are measured from the COVID-adjusted value, as the code (`START`) confirms.

## 4. Models
- **Model A.**
  - Specification: OLS of ln V on centred ln P × stage, with errors clustered by PIN.
  - Results: 2019 slope 0.9209, change +0.0110 (z = 6.73); 2020 change −0.023.
  - Diagnostics: Breusch–Pagan p = 1.3e−20; the quadratic term improves AIC.
  - The paper reads Model A as descriptive, which is appropriate.
- **Model B.**
  - Specification: OLS of the change on error × tier, with township fixed effects and HC3 errors.
  - Results: R² = 0.077 (2019) and 0.256 (2020). Residual kurtosis is 34.8 (2019). The Huber slopes are about −0.01.
  - The paper reports the Huber shrinkage, which shows that a few large overrides drive the OLS average.
- **Hurdle model** (Bambi/PyMC).
  - Setup: four chains, 2,000 draws and 2,000 tuning steps.
  - Part a: logit with township intercepts and slopes and neighbourhood intercepts.
  - Part b: Student-t errors with township intercepts and slopes.
  - Convergence: all 640 parameters have R̂ ≤ 1.004 and bulk ESS ≥ 1,060. The notebook prints "All parameters converged".
  - The notebook notes that an earlier 1,000-draw run had warned about R̂ > 1.01, which is why the draws were doubled.
- **Yardsticks** (`t1b`) use sale prices, so they are not feasible policies. The paper says so.

## 5. Targeting
- **Four-signal score.** Built only from pre-review information. The neighbourhood error signal uses the previous year's sales, de-trended by the median.
- **Simulations.** A reviewed home gets its actual post-review value, and every other home keeps its pre-review value. This is a strong assumption, and the paper states it.
- **Learned score.**
  - `HistGradientBoostingRegressor` predicting each sold home's benefit, with five-fold out-of-fold predictions within the year.
  - The transfer policy is trained on 2019 using `POL_FEATS`, which excludes `ln_value`, and applied to 2020.
  - The tier weight is chosen on 2019 only (W1 = 1.5). The 2020 test year was not used for tuning.
- **Benefit-kept denominator.**
  - For the four-signal score ranked over all homes (notebook 01), the denominator is full review's error reduction on sold homes.
  - For the rules ranked over sold homes (notebook 06), it is the same quantity computed with the random curve's endpoints. The two definitions are numerically identical.
- **Values above 100% (oracle).** These are possible because full review made some homes worse. The oracle rule is not reported in the paper.

## 6. Consistency between notebooks and the earlier draft
- Every number reused from the journal draft for 2019–2020 matches the saved outputs. Evidence IDs E01–E42 are in `01_RESEARCH_EVIDENCE_INVENTORY.xlsx`.
- Values that appear in two places agree: `nb1_key_numbers.json` against notebook 01 printouts, `nb4_r6` against `nb6_t3`, and `recovery_curves.csv` against `nb6_t3`.
- Notebook 06 cell 33, which writes `review_share_by_township.csv`, `tier_ratios.csv` and `recovery_curves.csv`, was **not executed in the saved notebook**. The values in those CSVs match executed outputs (township shares in nb01 cell 12, tier medians in nb01 cell 18, recovery at 10/25/50% in nb06 t3). The final figures do not use them: Fig. 2 reads `nb6_t2` and Fig. 3 reads `nb6_t4`, and both of those files are written by executed cells.

## 7. Corrections and changes relative to the journal draft
1. Scope cut to 2019–2020. Removed:
   - Sect. 7 (2021–2026 mailed values, appeals);
   - the rebuild contribution;
   - Table 6;
   - the appeal-relief findings;
   - the related references.
2. The bootstrap description was corrected (300 resamples for per-stage intervals, 1,000 for the paired test). Only the paired test is reported.
3. The 2020 Model A slope change is described as suggestive, since it is not significant when clustered by township (p = 0.11).
4. The yardsticks are described explicitly as using information reviewers did not have.
5. The research questions are stated as exploratory. No hypotheses existed, and none were added.
6. Figures were redrawn from saved outputs:
   - Fig. 1: stages, without the 2021–2026 panel;
   - Fig. 2: scatter of the share of homes changed against the correction slope;
   - Fig. 3: recovery curves plus the 2020 transfer.

   No data values were changed.
7. **Changes after the independent review** (see 10_INTERNAL_IAMOT_REVIEW.md):
   - Table 2: the 2020 SD of township intercepts is corrected to 0.93 (0.46, 1.78), and the text's slope range to −0.44 to −0.99.
   - The equity conclusion is now "small and inconsistent": the 2019 sale-price gap narrowed, while the other measures widened.
   - The 78% transfer result is labelled as a single out-of-year test ranked within sold homes, with no interval.
   - Added caveats: attenuation from sale-price noise, what "desk review" captures, and that a budget counts homes rather than effort.
   - The 2020 sample construction is documented (pipeline-referenced homes, 77% formula match, 94,734 homes excluded).
   - Out-of-scope evidence was removed: the 2020 next-year check that used 2021 sales, the "from 2021" publishing claim and the 2018–2026 wording.
   - Fig. 3 no longer shows within-year curves whose four-signal ranking (sold homes) differed from the text's (all homes). It now shows the 2020 transfer only.
   - Learned-model settings, Bambi default priors and the 500-resample trimming bootstrap are stated.
   - The assesspy version was removed from the reference because it was not recorded.
8. **No new statistical analyses were run.** The data host is blocked in this environment, so re-execution was impossible.

## 8. Can the design support the claims?
- **Effect of review on accuracy.** This is directly measured: review is the only stage between the compared values, so the change is attributable to review as a stage. It does not identify reviewer cognition or the causes of differences between township teams.
- **Equity.** Conclusions are drawn only where the sale-price and prior-value tier definitions agree (review did not narrow the gap).
- **Targeting.** The results are counterfactual simulations under a fixed-change assumption. Out-of-sample evidence comes from one transfer (2019 → 2020).
- **Language check.** The paper avoids causal claims about why reviewers behaved as they did. A grep for "caus" in the manuscript finds only "not causal estimates".
