# Internal IAMOT review

**Process.** A separate reviewing agent, which had not drafted the paper, read the anonymous PDF cold, acting as a sceptical IAMOT referee.
- It had no web access.
- It checked every number in the manuscript against the saved notebook outputs.
- Its full report is in `10a_INDEPENDENT_REVIEW_FULL.md`.
- This file summarises that report and records what was changed in response.
- It does not predict acceptance.

## Numeric verification
- Table 1: all 50 cells match the outputs.
- Table 3: all 42 cells match the outputs.
- Table 2: every cell but one matches. Almost every number in the text matches.

| # | Issue found | Correction |
|---|---|---|
| M1 | Table 2, 2020 SD of township intercepts was shown as 0.94 (0.47, 1.78). The source value is 0.9346 (0.4647, 1.7835). | Changed to **0.93 (0.46, 1.78)**. |
| M2 | Text gave slopes "−0.43 to −0.99". New Trier is −0.4352. | Changed to **−0.44 to −0.99**. |
| M3 | Fig. 3a,b ranked sold homes (four-signal 60%/59%), but the text quoted the all-homes ranking (55%/49%) under the same label. | Fig. 3 is now the 2020 transfer panel only, from `nb6_t4`. The within-year learned score (86%/87%) is given in the text only. |
| M4 | Table 2 interval type not stated. | Note now says "95% intervals (ArviZ summary); Bambi default priors". |

## Major concerns and corrections

1. **Equity conclusion overstated.** In 2019, review narrowed the sale-price gap (0.065 → 0.050) and moved the Model A slope and the PRD toward equality.
   - Abstract: now "Effects on vertical equity were small and inconsistent across measures."
   - Sect. 5.1 and the conclusion: now "did not *consistently* make … more equal".
2. **The 78% transfer result is fragile.** It comes from one out-of-year test, ranked within sold homes, with no interval.
   - The abstract, Sect. 5.3 and the conclusion now say it is a single out-of-year test.
   - Sect. 7 adds the sold-homes ranking, the missing interval, and the four-signal comparison (49% → 59% when ranking sold rather than all homes).
3. **Noise in the sale-price benchmark attenuates response slopes.**
   - Sect. 4.2 now states that the slopes are biased toward zero and that full correction is unattainable.
   - Sect. 5.2's "size, not selection" conclusion is reworded as "associated with" the yardsticks.
4. **Construct validity of "desk review".**
   - Sect. 3 now states that every change from the pipeline value to the mailed value is attributed to review, and that it may reflect team-level adjustments.
   - Sect. 4.3 states that a review budget counts homes changed, not analyst effort.
5. **2020 sample construction under-reported.**
   - Sect. 4.1 now explains the pipeline-referenced filter (the COVID step came before review).
   - It states that the published formula reproduces the adjusted values for 77% of homes.
   - It states the Proviso/Thornton exclusion (94,734 of 296,494 homes).
   - The "11 townships" wording is corrected.
6. **Out-of-scope evidence.**
   - Removed the 2020 next-year check that used 2021 sales.
   - Removed the "from 2021 the county stopped publishing" claim.
   - The sales file is now described only through the 2018–2020 sales actually used.

## Minor concerns and corrections
- **Wording:**
  - "confirm" → "are consistent with";
  - "actual pattern of changes" → "reviewers' average response";
  - "The reason lies" → "This pattern reflects";
  - "not an artifact" → "does not depend on the particular homes";
  - "any organization" → "… and later observes an independent outcome";
  - "while sale prices rose" (never computed) → "although sale prices did not fall as anticipated".
- **Discussion nuance.** Within townships, review rates rose by about 8 points per 10 points of pipeline error (`nb4_r5`). This is now stated.
- **Methods detail added:**
  - learned-model settings and features;
  - Bambi default priors;
  - a 500-resample bootstrap for the trimming check;
  - township-clustered errors (only nine clusters) described as indicative.
- **Fig. 1 legend** now distinguishes the light-grey notice box from human stages.
- **References and data availability:**
  - The assesspy version was removed from the reference because it was not recorded.
  - Data Availability now says the replication package is "available from the authors", not "accompanies this submission", because the package is not anonymised.

## Remaining weaknesses (not fixable with available evidence)
- **Scope.** Two years, one triad each, one county; 2020 is dominated by reversing a one-off automated rule.
- **No re-execution.** Results are verified against saved outputs only. The data portal is blocked in the preparation environment.
- **No uncertainty interval for the transferred policy.** This would need re-execution.
- **Equity of the targeting rules is measured only with sale-price tiers.**
- **Benchmark attenuation is acknowledged but not quantified.**
- **Literature is lean for a management venue.** Missing are:
  - human–AI complementarity and reliance work;
  - street-level discretion;
  - policy mandates such as the EU AI Act's human-oversight provision.

  Adding them would require cutting other text. The page budget leaves about 5–6 cm of space on the last page in the LibreOffice render.
- **"Where is the AI?"** The 2019–2020 models are classic AVMs (machine learning or linear by township). The framing as human oversight of algorithmic valuation is accurate, but reviewers from the AI track may want more.

## Likely reviewer objections and how the manuscript answers them

| Objection | Response in the manuscript |
|---|---|
| Slopes toward −1 are unattainable because sale prices are noisy | Acknowledged in Sect. 4.2; conclusions hedged in Sect. 5.2. |
| Is the pipeline-to-mailed change really analyst review? | Sect. 3 caveat: observed as an organisational stage; may include team-level adjustments. |
| The learned rule is evaluated once, on sold homes, in a COVID year | Stated in the abstract, Sects. 5.3 and 7. |
| Review did improve 2019 equity on some measures | The abstract and Sect. 5.1 now say effects were small and inconsistent. |
| Generality: two years, one county | Sect. 7, first sentence. |
| Theoretical contribution beyond description | Sect. 6 states a modest point: oversight has two levers, selecting cases and calibrating changes, and deferral rules address only the first. |
| Reproducibility | Sect. 7 and the Data Availability statement are candid; full guide in 06. |

## Readiness
The anonymous manuscript is ready for the author's final review and, after the items in `09_AUTHOR_REVIEW_REQUIRED.md` are settled, for submission. Two items are required by the template and are blocked on the author:
- the Disclosure of Interests statement;
- the generative-AI statement.

The 12-page limit and the 150–250-word abstract are met (248 words). The website's 6,000–8,000-word figure is not met, and the author has to choose between the two rules.
