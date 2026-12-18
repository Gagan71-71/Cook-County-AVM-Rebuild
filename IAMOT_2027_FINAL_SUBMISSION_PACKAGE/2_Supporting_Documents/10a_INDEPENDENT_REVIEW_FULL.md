# Independent review: "Does the Human Check Work? Field Evidence on Desk Review of Algorithmic Property Valuations in Cook County, 2019–2020"

Reviewer role: independent, skeptical referee for IAMOT 2027 (double-blind, LNCS, 12 pages max including references, abstract 150–250 words, 3–5 keywords). No web sources used.

Material checked:
- Manuscript PDF (`pdftotext -layout`), 12 pages, with its source `/home/claude/build/paper_content.js`.
- Notebook dumps: `01_desk_review_2019_2020.ipynb.txt` (NB1), `06_reviewer_behavior_and_targeting.ipynb.txt` (NB6), `04_robustness_checks.ipynb.txt` (NB4).
- Output tables in `.../3_replication_repository/outputs/`.

Cell references: "CELL n" is the cell index in the dump, and "[k]" is the execution count. The manuscript's "cells 15–16" style refers to execution counts, not cell indices.

---

## 1. Numeric verification

### 1.1 Mismatches

| # | Location | Manuscript wording | Correct value | Source |
|---|---|---|---|---|
| M1 | Table 2, row "SD of township intercepts", 2020 | "0.94 (0.47, 1.78)" | **0.93 (0.46, 1.78)**. The source has mean 0.93458, ci_low 0.46471, ci_high 1.78350. | `nb6_t1_hurdle_population.csv`; NB6 CELL 13 [11] shows 0.935 / 0.465, so the paper's figures look like re-rounding of 3-dp display values |
| M2 | Sect. 5.2, para 2 | "review changed only 8–11% of sold homes but corrected them substantially, with slopes from **−0.43** to −0.99" | **−0.44** to −0.99. New Trier is −0.43523, which rounds to −0.44. | `nb6_t2_hurdle_by_township.csv` (b_slope_err); NB6 CELL 13 [11] |
| M3 | Sect. 5.3 text vs Fig. 3a,b | Text: four-signal score kept "55% … in 2019 and 49% in 2020, against 25% for a random quarter". Fig. 3a,b plots the four-signal and random curves. | Fig. 3a,b draws the **sold-home ranking**: four-signal 60.5% (2019) / 59.2% (2020) at 25%, random 26.2% / 24.5%. The 55% / 49% figures come from the **all-homes ranking**. The text and the figure show different numbers for curves with the same label. | `recovery_curves.csv` (written by NB6 CELL 33, which has **exec=None** in the saved notebook); `nb1_simulation.csv` / NB1 CELL 46 [26]; NB4 CELL 22 [14] notes that the two rankings differ |
| M4 | Table 2 caption | "Posterior means with 95% credible intervals" | Means are correct. The interval type (HDI or equal-tailed) is not recorded: `az.summary(..., ci_prob=0.95)` is used and its columns are read by position. Write "95% intervals (ArviZ default)" or state the type. | NB6 CELL 12 [10] |

M1 and M2 are rounding slips. M3 is a real inconsistency: one label refers to two different estimators.

### 1.2 Verified numbers (all match to the stated precision)

**Abstract:** 11,241 and 7,776 sold homes. 54% changed in 2019. 3.2% and 13.7% of error removed. 78% kept vs 24% random at a quarter of sold homes. Gap not wider than full review (0.073 = 0.073). Sources: NB1 [10], [12], [17]; `nb6_t4_policy_2019_to_2020.csv`.

**Sect. 3 / Fig. 1:** The 2019 stage file has every stage; the 2020 file has the pipeline and COVID-adjusted values (NB1 CELL 0, 6, 11). Fig. 1 itself contains no numbers.

**Sect. 4.1:**
- Classes 202–212, 234, 278, 295 (NB1 CELL 3).
- "post-review value equals mailed value for every matched home": 100.0000% within $10 (NB1 [7]).
- 11 townships in the 2020 check table, Proviso and Thornton excluded (NB1 [8]).
- 482,659 → 333,408 sales (NB1 [10]).
- 293,521 homes; 11,435 sold, 194 trimmed, 11,241 analysed (2019).
- 201,760 homes in nine townships; 7,952 sold, 176 trimmed, 7,776 analysed (2020).

**Sect. 4.2:**
- 1,000 paired-bootstrap resamples (NB1 [16]).
- 0.5% change threshold (NB1 CELL 4).
- Four chains, 2,000 draws, 2,000 tuning steps (NB6 CELL 12).

**Sect. 4.3:**
- Mean of 20 random draws.
- Weight 1.5 on the cheapest tier, 0.5 on the priciest (`nb6_t4c_quota_from_2019.csv`).
- 95% rule (NB6 CELL 19).

**Table 1:** All 50 cells match `nb1_ratio_study_by_stage.csv` / NB1 [15]. Paired intervals 0.33–0.55 and 1.13–1.71 (NB1 [16]).

**Sect. 5.1:**
- 54.4%; Hanover 9.0%, Norwood Park 90.3%; 32.9%; Lemont 14.7%, Cicero 57.7% (NB1 [12]).
- COD 19.30 → 15.74; −0.44 (0.33–0.55); 3.2% corrected; 53.6% / 46.4% (NB1 [17]).
- Q4 5.6%, Q1 0.7%. Median ratio 0.905 → 0.808. +27.5% error from the COVID rule (`ct20_rule` −0.275). Median ratio 0.842. COD −1.43 (1.13–1.71). 13.7%; 80.3%; +8.9% (NB1 [13]).
- Gaps: 0.065 → 0.050 → BoR 0.065; 0.059 → 0.073 (NB1 [18]).
- Prior-value gaps: −0.065 → −0.070; −0.118 → −0.133 (NB1 [19]).
- Model A: +0.011 (0.008–0.014), slope 0.921; −0.023 (−0.032 to −0.015) (NB1 [21]).
- Sold vs unsold: 49.8% vs 54.5%; 26.8% vs 33.1% (NB1 [20]).

**Sect. 5.2:**
- Hurdle slopes 2.7% and 4.6% per 10% error (−0.270, −0.458).
- Model B: 4.4% / 11.2% (2019) and 22% / 41% (2020) (NB1 [24]).
- Huber about 1% (−0.006 to −0.012, NB1 [25]).
- Seven townships changed 70–89% (70.4–89.3%), slopes −0.09 to +0.05. Elk Grove +0.049 (0.028–0.069).
- Five townships changed 8–11% (8.1–10.9%).
- df 1.39. 2020 slopes −0.26 to −0.66 (`nb6_t2`).

**Table 2:** Every cell except M1 matches `nb6_t1_hurdle_population.csv` and `nb6_t1b_selection_vs_size.csv`:
- Counts 5,602 / 2,087.
- Yardsticks 3.2 / 8.1 / 26.8 / 12.4 / 40.8 (2019) and 13.7 / 18.3 / 18.3 / 26.8 / 26.8 (2020).
- Average response −0.15 / −0.50.
- 640 parameters (303 + 32 + 281 + 24), max R̂ 1.004, min bulk ESS 1,060 (`nb6_t1c_convergence.csv`).

**Sect. 5.3:**
- Mean absolute log error 0.1543 → 0.1494 and 0.2815 → 0.2429 (NB1 [26]).
- 55% / 49% / 25% (NB1 [26], all-homes ranking).
- Bootstrap 55% (43–66) vs 25% (11–38). COD difference at 10% includes zero in both years (`nb6_t8`).
- Out-of-fold learned score 86% / 87% (`nb4_r6`, `nb6_t3`).
- Transfer: 78% / 59% / 24%; gaps 0.073 / 0.093; equal share 41% at 10%; weighted 0.077; "about 0.09 at weights ≥ 2" (0.0894–0.0909); no-review gap 0.059 (`nb6_t4`, `nb6_t4b`).

**Table 3:** All 42 cells match `nb6_t4_policy_2019_to_2020.csv`. Edge cases checked: 0.2448 → 24%, 0.8955 → 90%, 0.4848 → 48%, 0.8933 → 89%.

**Sect. 5.4:**
- Thresholds: 60.0% to 31.1%; 52.8–55.4%; 80.2–80.4% (`nb4_r1`).
- Trimming: 3.0–3.6% and 13.0–14.0%, all paired intervals exclude zero (`nb4_r2`; that check used 500 resamples, which the paper does not say).
- Next-year sales: 2.5% / 10.3% (`nb4_r4`).
- Clustering: township p = 0.111 (`nb4_r3`).

**Sect. 6:**
- "about 3%", "roughly an eighth" (0.437 / 3.56 = 0.12), "9% to 90%" all check out.

### 1.3 Numbers or claims that cannot be traced to the outputs

| Claim | Status |
|---|---|
| "From 2021 the county stopped publishing values from before review" (Sect. 3) | No output supports it, and it is a statement about 2021+ (see Sect. 3 of this review). |
| "In 2020 the automated COVID rule lowered values **while sale prices rose**" (Sect. 5.1) | Asserted in NB1 markdown (CELL 25), but no cell computes a 2019→2020 price change. Either cite a computed figure or write "while sale prices did not fall as the rule anticipated". The ratio drop alone does not show that prices rose. |
| assesspy "version 2.0.2" (ref. [19]) | NB1 CELL 53 installs whichever version is current and never prints it. The version is not recorded in the evidence. |
| "Green [1] reviewed 41 policies" | A literature claim, outside the scope of the outputs. Check it against the cited paper. |
| "Residential property is assessed at 10% … multiplied by ten" | Comes from a code constant and the NB1 decision log, not from data. Acceptable as institutional fact, but cite the Assessor or the ordinance. |
| "the pipeline's median absolute error on last year's neighborhood sales" (Sect. 4.3) | Partly traceable. In the code this is the current-year *received* value (the COVID-adjusted value in 2020) scored against prior-year sales, centred on the median. It is not the pipeline's own error on those sales. |
| Fig. 3a,b curves | Drawn from `recovery_curves.csv`, written by NB6 CELL 33, which was **not executed** in the saved notebook (exec=None). The 0.10 / 0.25 / 0.50 values match the executed `nb6_t3`, but the full curve file has no executed provenance. |
| Learned-policy features | The paper does not list them. The code uses six features in the transfer policy (adding signed_jump and nbhd_signed_error) and six in the out-of-fold score (adding ln_value and signed_jump). |

---

## 2. Reviewer assessment

### 2.1 Relevance to IAMOT
Good. The paper is a field measurement of a human-in-the-loop check on an algorithmic public decision, and it ends with routing and process-design implications. That fits "augmenting human potential" and "transforming organizations".

Two weaknesses on fit:
- The "AI" in the case is modest. NB1 CELL 0 calls the 2019–2020 system per-township linear/GBM models. The paper says "machine learning model", which is accurate, but reviewers from the AI track may expect more.
- The technology-management bridge is short (one sentence in Sect. 2 and the implications paragraph).

### 2.2 Originality
High for the empirical setting. Published values before and after review, scored against an independent outcome, are rare. The way the paper separates *which homes* reviewers changed from *how much* they changed them is useful.

### 2.3 Research questions
Clear, numbered, and answered in order (RQ1 → 5.1, RQ2 → 5.2, RQ3 → 5.3). RQ3 promises a rule "built from information available before review". The transfer test meets that requirement. The out-of-fold within-year score does not, and the paper says so.

### 2.4 Literature positioning
Adequate but thin for a management venue. Missing:
- The human–AI complementarity and decision-aid literature (algorithm appreciation, reliance calibration, complementarity in human–AI teams).
- Public-administration work on discretion and street-level bureaucracy, which bears directly on "township teams working differently".
- Policy texts that mandate human oversight, for example the EU AI Act's human-oversight article, which strengthens the managerial motivation.

At 12 pages, adding these means trimming elsewhere (see Sect. 4). Ref. [15] (McMillen & Singh, Lincoln Institute WP) should be checked for year and series.

### 2.5 Theoretical contribution
Modest, and the paper says so ("links … modestly"). The paper would gain from stating its conceptual point as a proposition. Human oversight has two separable levers, *selection* (which cases) and *calibration* (how far to move them). Deferral rules address only the first, while 2019's shortfall lay mostly in the second. This is already implicit in Sect. 6.

### 2.6 Design
The descriptive stage-by-stage design on the same homes is sound. Construct-validity issues:

1. **What "desk review" measures.** In 2019 every change between the pipeline value and the mailed value is attributed to analysts. In seven townships 70–89% of sold homes were changed, by amounts nearly unrelated to error (slopes about 0). Review rates cluster by township, not by error (NB6 Moran's I: 0.79, 0.78 net of error, −0.03 net of township). That pattern looks as much like batch or rule-like adjustments applied by teams as like case-by-case review. The paper's own framing ("observed as an organizational stage") is right, but the targeting simulation then treats "review" as a per-home unit of analyst effort with a budget. State this caveat in Sect. 4.3 and in the limitations.
2. **2020 sample construction is under-reported.**
   - Only homes whose COVID "reference" value was the modelling pipeline are kept. The COVID file also has 48,431 rows referenced to "2020 Mailed" and 19,068 to "2020 Desk Review" (all classes). For those homes the COVID step came after review, which contradicts the paper's general statement that the adjustment "sat between the pipeline and desk review".
   - The published COVID formula reproduces the adjusted value within 0.5% for only **77.0%** of homes (NB1 [8]).
   - Dropping Proviso and Thornton removes 94,734 of 296,494 matched homes (32%).
   - "The 2020 file covers 11 South triad townships" is not accurate. The file contains other townships (for example River Forest, NB1 [6]). Eleven townships remain after keeping pipeline-referenced residential homes.
   - All of this belongs in Sect. 4.1. It is traceable and takes about two sentences.
3. **Benchmark noise attenuates the response slopes.** The pipeline error e = ln(V₀/P) uses the sale price as a noisy proxy for market value. Δ does not contain P. So noise in P is classical measurement error in the regressor, and it biases the Model B and hurdle part-(b) slopes toward zero. A reviewer who corrected *true* error perfectly would not show a slope of −1. The "halfway to sale price" yardsticks are oracles built on the same noisy P. The conclusion that "the 2019 shortfall lay mainly in the size … of changes" is therefore partly an artifact. This is the most likely methodological objection from an economist reviewer.

### 2.7 Data quality
- Strengths: public sources, an explicit decision log, and the stage-file check against mailed values (100%).
- Weaknesses: the 2020 issues in 2.6(2), and arm's-length status inferred from filters.
- PDF metadata is anonymous (Author: Anonymous). No anonymity problems found in the text.

### 2.8 Statistical validity
- The paired bootstrap for the COD change is appropriate.
- Model A township-clustered errors rest on 13 and 9 clusters. The paper reports the 2020 township p = 0.11 honestly, but conventional cluster-robust errors with so few clusters are unreliable, so call that check indicative.
- Hurdle model:
  - Convergence is well documented.
  - Priors are not reported. The models use Bambi defaults; say so.
  - The 2019 t degrees of freedom are 1.39 (<2, infinite variance). The "slope" is a location slope of a near-Cauchy residual model, and "average response" language should be avoided for it.
  - The 2019 population slope (−0.27, interval −0.50 to −0.04) is smaller in magnitude than the township SD (0.39). The population mean is a weak summary, and the paper rightly leans on township estimates.
- Targeting:
  - The 78% transfer figure has no uncertainty interval: one train/test split, one seed, ranked within 7,776 sold homes.
  - The bootstrap in `nb6_t8` covers only the four-signal all-homes rule.
  - The 78% therefore cannot be compared formally with 59% or 24%.
- Model B: Breusch–Pagan rejects and excess kurtosis is 35. HC3 is used and Huber is reported. Adequate, and the paper reads these models descriptively.

### 2.9 Interpretation and causal language
The stage-difference accounting ("review removed X% of error") is a mechanical decomposition and is legitimate. Problem passages:

| Passage | Issue | Suggested wording |
|---|---|---|
| Abstract: "Review did not narrow the gap between cheap and expensive homes." | **Contradicted for 2019** on the paper's own primary measure. The sale-price gap narrowed from 0.065 to 0.050, the Model A slope moved toward 1 (+0.011), and PRD moved from 1.021 to 1.017. Only the prior-value gap widened (−0.065 → −0.070). | "Effects on vertical equity were small and inconsistent: in 2019 review slightly reduced measured regressivity on sale-price measures but not on prior-value tiers, and in 2020 it widened the gap on both." |
| 5.1: "Review did not make treatment across price levels more equal." | Same issue. | "Review did not consistently make treatment across price levels more equal." |
| 5.2: "The low degrees of freedom … (1.4) **confirm** that most changes were tiny and a few very large." | A model parameter does not confirm a data pattern. | "…are consistent with most changes being small and a few very large." |
| 5.2: "The 2019 shortfall thus lay mainly in the size and consistency of changes, not the choice of homes." | Depends on an arbitrary yardstick (half correction) and on attenuation from sale-price noise (2.6(3)). Under the half-correction yardstick, better selection would still have added 14 points (26.8 → 40.8). | "Against these yardsticks, most of the 2019 shortfall is associated with the size and consistency of changes; better aiming alone would have helped less (12.4% vs 26.8%)." |
| 5.2: "aiming the actual pattern of changes at the largest errors" | It is the *average linear response* (−0.15) applied to the largest errors, not the actual pattern of changes. | "applying reviewers' average response to the homes with the largest errors" |
| 5.3: "The reason lies in what reviewers did, not whom they reviewed" | A causal explanation from one simulation contrast. | "This pattern reflects what reviewers did rather than whom they reviewed: …" |
| 5.4: "so the results are not an artifact of which homes sold" | Overclaim. Next-year buyers are still a sold-homes sample. It also uses 2021 sales (Sect. 3 below). | "…so the result does not depend on the particular homes that sold in the assessment year." |
| 6: "Review rates from 9% to 90% … **largely unrelated to where the pipeline erred**" | Across townships, yes (neighbourhood correlation −0.03). **Within** townships, review rates were higher where pipeline error was higher (+7.9 points per 10 points of error, CI 3.2–12.6, `nb4_r5`). | "…varied mainly with the township team: across neighbourhoods review rates barely tracked pipeline error, although within townships teams reviewed somewhat more where the error was larger." |
| 6: "consistent with Sheridan's warning about supervisors working without feedback" | Acceptable as "consistent with". Keep it hedged, because there is no evidence on feedback. | — |
| 6 Contribution: "a design **any** organization that records values before and after review can apply" | Also needs an independent outcome. | "…any organization that records values before and after review **and later observes an independent outcome** can apply" |
| 8: "A rule trained on past review **could** direct reviewers' limited time to the homes where it matters" | Acceptable. Add "in our single out-of-year test". | — |
| Sect. 3: stage ordering in 2020 | True only for the analysed subset. | "For the homes analysed, an automated COVID adjustment … sat between the pipeline and desk review." |

### 2.10 Robustness
Good coverage: change threshold, trimming, clustering, next-year sales, a bootstrap on the four-signal rule. Missing:
1. Uncertainty for the transfer policy (Table 3).
2. Equity in Table 3 and Fig. 3c uses only sale-price tiers, which the paper itself says exaggerate regressivity. Prior-value or value-tier gaps for the policies are not in the outputs, so state this as a limitation.
3. Sensitivity of the yardsticks to the "half" choice (not in the outputs).

### 2.11 Reproducibility
The limitations section is candid that results were verified against saved outputs and not re-executed.

Further issues:
- (a) The figure-input cell (NB6 CELL 33) shows no execution.
- (b) The assesspy version is not recorded.
- (c) The submission package folders `2_Supporting_Documents`, `Figures`, `Reproducibility` and `Tables` are **empty**, while the Data Availability statement says a replication package accompanies the submission. Either fill them (anonymised) or reword.
- (d) Learned-policy features and hyperparameters are not stated: HistGradientBoosting, 300 iterations, learning rate 0.05, 5-fold. One sentence would fix this.

### 2.12 Managerial relevance
Clear and labelled "proposed, not tested", which is good practice. The recommendation to "give review teams a shared standard and feedback on the size and direction of changes" is the best-supported one.

Two additions are available from the existing evidence:
- NB1 CELL 48: the four-signal score's top 20% contains only 26–27% of large (>20%) errors, so hand-built scores find where reviewers act more than where the model is wrong.
- The Moran's I result, which strengthens the "team, not error" message.

### 2.13 Limitations
Mostly adequate. Add:
- The construct caveat (2.6(1)).
- 2020 sample construction (2.6(2)).
- Sale-price noise and attenuation (2.6(3)).
- The learned policy is ranked within sold homes only, while a deployable rule must rank all homes. For the four-signal score that difference is 10 points in 2020 (49% all-homes vs 59% sold-only).

### 2.14 Writing quality
Concise, plain and well organised. A few terms ("pipeline value", "four-signal score", "ratio gap") are defined once and used consistently. The overlapping labels in Fig. 3c are readable but crowded. In Fig. 1 the mailed-notice box is light grey, while the legend says white means a human stage. Check the shading.

### 2.15 References
22 references, LNCS format, most with DOIs. Bibliographic details match my knowledge for [1], [3], [4], [6], [7], [8], [10]–[12], [14], [20]–[22]. Verify [5] (volume/issue/pages) and [15] (year and series). Sheridan [9] is a reasonable source for supervisory control; the original supervisory-control monograph (1992) would be more canonical.

### 2.16 Template compliance

| Constraint | Status |
|---|---|
| Length ≤ 12 pages including references | Exactly 12. No headroom. |
| Abstract 150–250 words | About 249 words. Any addition breaches the limit. |
| Keywords 3–5 | 5. |
| LNCS style | Table captions above tables, figure captions below, numbered headings, LNCS reference format. |
| Font | Liberation Serif (a metric-compatible Times substitute), not Times. Usually accepted, but the official LNCS Word template uses Times New Roman. |
| Page size | A4. Acceptable. |
| Anonymity | Author field "Anonymous"; no self-citation or identifying text found. |
| Source file | `paper_content.js` contains a samples table (`t1`) that does not appear in the PDF. Harmless, but the source and PDF are out of sync. |

---

## 3. Out-of-scope (2021–2026) evidence and overstatements

1. **Sect. 5.4 / Sect. 7 next-year check for 2020 uses 2021 sales** (`nb4_r4`: `sales_from = 2021`, 7,474 homes, 10.3%). This is 2021 evidence. Options:
   - (a) Drop the 2020 half and keep only 2019 values judged on 2020 sales (2.5%, 12,890 homes).
   - (b) Keep it, but say explicitly that 2021 sales serve only as an outcome benchmark for 2020 values.

   Given the author's 2019–2020 restriction, (a) is the safe choice.
2. **Sect. 3: "From 2021 the county stopped publishing values from before review"** is a claim about 2021+ with no supporting output. Suggested wording: "The public files that record values before desk review cover 2019 (every stage) and the 2020 South triad (pipeline and COVID-adjusted values), which confines this study to those years."
3. **Sect. 4.1: "Of 482,659 residential sales recorded for 2018–2026, 333,408 pass the filters."** This only describes the filter run, but it advertises a 2018–2026 file. Suggested: "Arm's-length filters were applied to the county's residential sales file (482,659 records; 333,408 retained); only 2018 sales (for prior-year signals) and 2019–2020 sales are used." This also drops the 2021 sales if option (a) above is taken.
4. Literature dated 2022–2024 is fine (it is not evidence).
5. **Generality.** The abstract and conclusion are appropriately hedged ("two years and one county"). The overstatements are in Sect. 6 ("any organization") and the equity sentence in the abstract.
6. **Predictive performance.** "Kept 78% of review's benefit" comes from a single out-of-year test, ranked within sold homes, with no interval. It should carry those qualifiers wherever it appears (abstract, 5.3, conclusion). Suggested abstract wording: "In a single out-of-year test ranking 2020 sold homes, a rule trained on 2019 kept 78% of review's benefit while reviewing a quarter of them, against 24% for random selection, without widening the price-tier gap beyond full review." That is about 6 extra words. To stay at or below 250, cut "Using ratio statistics, a Bayesian hierarchical hurdle model and counterfactual targeting simulations," (12 words) or shorten it to "Using ratio statistics, a hierarchical hurdle model and simulations,".
7. **Causality.** Sect. 6 already says the models are associations and the simulations hold changes fixed. The specific phrases in 2.9 are the remaining issues.

---

## 4. Summary for the authors

### Major concerns
1. **Equity conclusion overstated and internally inconsistent** (abstract, 5.1, conclusion). In 2019, review narrowed the sale-price gap (0.065 → 0.050), raised the Model A slope toward 1, and lowered PRD. Only prior-value tiers show widening.
2. **Learned-policy performance (78%) is fragile.** Single split, no interval, ranked within sold homes only (sold-only ranking inflates the four-signal score from 49% to 59% in 2020), and the 2020 "benefit" is dominated by reversing a one-off COVID rule. Generalisability is unproven.
3. **Measurement error in the sale-price benchmark** attenuates every response slope and shapes the selection-versus-size decomposition. The "size, not selection" conclusion needs a caveat.
4. **Construct validity of "desk review".** All pipeline-to-mailed changes are attributed to analysts. Township-wide high change rates with near-zero slopes suggest batch or rule-like adjustments. The per-home review "budget" may not map onto analyst effort.
5. **2020 sample construction under-reported.**
   - Pipeline-referenced homes only, while other homes had COVID applied after review.
   - The COVID formula reproduces only 77% of adjusted values.
   - 32% of matched homes dropped.
   - The "11 townships" wording is inaccurate.
6. **Out-of-scope evidence:** 2021 sales in the robustness check, and an unsupported 2021+ publishing claim.

### Minor concerns
- Rounding slips M1 (0.94 (0.47) → 0.93 (0.46)) and M2 (−0.43 → −0.44).
- Fig. 3a,b vs text: different four-signal rankings (M3). State in the Fig. 3 caption: "all rules rank sold homes only; the text's 55% / 49% rank all homes in the triad".
- Table 2 interval type unstated. Bambi priors unstated.
- "Confirm" (df), "actual pattern of changes", "not an artifact" wording.
- Discussion's "largely unrelated to where the pipeline erred" ignores the within-township association (`nb4_r5`).
- "While sale prices rose" is not computed.
- Learned-policy features and hyperparameters are not stated.
- Source cell references use execution counts. Say "execution count" or use cell indices.
- The trimming-robustness bootstrap used 500 resamples, which is not stated.
- Empty submission-package folders vs the Data Availability statement. The assesspy version is not recorded.
- Literature gaps (human–AI complementarity, public-administration discretion, oversight mandates).
- No page or abstract headroom.

### Likely reviewer objections
1. "Isn't the slope toward −1 unattainable because sale prices are noisy? Your 'reviewers under-correct' result may be attenuation."
2. "How do you know the pipeline-to-mailed difference is analyst review rather than other adjustments?"
3. "Your learned rule is evaluated on sold homes, on one year, with no CI, in a COVID year. Why should a manager trust 78%?"
4. "You say review did not improve equity, but your 2019 numbers say it did slightly."
5. "Where is the AI? A per-township linear/GBM model in 2019–2020 is a classic AVM." (Theme fit.)
6. "Two triads, two years, one county; the 2020 case is driven by a one-off rule."
7. "What does the paper add to theory beyond description?"

### Concrete fixes possible with the available evidence (exact wording)
1. **Abstract, equity sentence.** Replace "Review did not narrow the gap between cheap and expensive homes." with "Effects on vertical equity were small and inconsistent across measures." (Same length.) In 5.1, replace "Review did not make treatment across price levels more equal." with "Review did not consistently make treatment across price levels more equal: on sale-price measures it slightly reduced regressivity in 2019, and it widened the gap in 2020 and on prior-value tiers in both years."
2. **Qualify the 78%** (abstract and 5.3): "In a single out-of-year test that ranks 2020 sold homes, …". Add to Sect. 7: "The transferred policy was ranked within sold homes and has no sampling interval; for the four-signal score, ranking within sold homes rather than all homes raised the share kept in 2020 from 49% to 59%."
3. **Attenuation caveat** (end of 4.2 or Sect. 7): "Because the sale price measures market value with error, the response slopes are biased toward zero and full correction (−1) is not attainable even for an ideal reviewer; the slopes and yardsticks describe responses relative to sale prices, not to true values."
4. **Construct caveat** (Sect. 3, after "organizational stage"): "Any change between the pipeline value and the mailed value is attributed to desk review; in townships where most homes changed by small amounts, these changes may reflect team-level adjustments rather than case-by-case review, so a review 'budget' in Sect. 4.3 is a number of homes changed, not a measure of analyst effort."
5. **2020 sample** (Sect. 4.1): "The 2020 COVID file records the starting value for each home; we keep homes whose starting value was the modelling pipeline value, for which the COVID step preceded desk review (homes adjusted after review are excluded). These homes lie in 11 townships; the published formula reproduces the adjusted value within 0.5% for 77% of them. In Proviso and Thornton mailed values match the value before the COVID step, so both are excluded (94,734 of 296,494 matched homes)."
6. **Out-of-scope items.** Sect. 3: replace the "From 2021" sentence with the wording in Sect. 3, item 2 of this review. Sect. 5.4: "Judged against the following year's sales, a largely different set of homes, review corrected 2.5% of the error in 2019 (2020 sales), so the result does not depend on which homes sold in the assessment year." Drop the 2020 / 2021-sales figure, or keep it with explicit justification. Sect. 4.1: use the sales-file wording in Sect. 3, item 3.
7. **Discussion nuance**, using `nb4_r5` and `nb6_t7`: "Across neighbourhoods review rates clustered by township (Moran's I 0.79 in 2019, −0.03 once township is held fixed) and barely tracked pipeline error, although within townships teams reviewed somewhat more where error was larger (+7.9 points per 10 points of error)."
8. **Fix M1 and M2.** Table 2: "0.93 (0.46, 1.78)". Text: "slopes from −0.44 to −0.99".
9. **Fig. 3 caption**, add: "All rules in (a)–(c) rank sold homes only; Sect. 5.3's 55% and 49% rank every home in the triad."
10. **Methods detail** (one sentence in 4.3): "The learned score is a histogram gradient-boosting regressor (300 iterations, learning rate 0.05) on the four signals plus the signed change from last year's value and the neighbourhood's signed error; within-year scores are 5-fold out of fold." Also state "Bambi default priors" in 4.2 and "500 resamples" for the trimming check.
11. **Wording fixes:**
    - "confirm" → "are consistent with".
    - "aiming the actual pattern of changes at the largest errors" → "applying reviewers' average response to the homes with the largest errors".
    - "The reason lies in…" → "This pattern reflects…".
    - "any organization that records values before and after review" → "…and later observes an independent outcome".
    - "while sale prices rose" → "while sale prices did not fall as the rule anticipated" (unless a computed price change is added).
12. **Packaging.** Populate the empty package folders with the anonymised replication materials, or change Data Availability to "will be made available on acceptance". Record the assesspy version actually used, or drop "2.0.2".
13. **Space.** Shorten the Sect. 2 automation-bias paragraph by about two lines to make room for one complementarity or oversight-mandate reference and the caveats above. Keep the abstract at or below 250 words.
