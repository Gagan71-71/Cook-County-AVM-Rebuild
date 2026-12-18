# Reproducibility guide: 2019–2020 study

The materials are in `Reproducibility/`:

```
Reproducibility/
  README.md                 run instructions (same as §3 below)
  DATA_DICTIONARY.md        inputs, variables, sample rules
  requirements.txt          pinned package versions used for the published outputs (Python 3.13)
  LICENSE                   MIT (code)
  PROVENANCE_SHA256.txt     checksums of every file in this folder
  notebooks/                01_desk_review_2019_2020.ipynb, 04_robustness_checks.ipynb,
                            06_reviewer_behavior_and_targeting.ipynb (saved with their executed outputs)
  scripts/download_data.py  fetches all public inputs (optional; notebooks also download)
  scripts/make_figures.py   draws the paper's Figures 1–3 from outputs/
  outputs/                  derived results tables quoted by the paper (CSV/JSON)
```

## 1. What can be reproduced, and how far

| Component | Status | Notes |
|---|---|---|
| Figures 1–3 | **Fully reproducible** from `outputs/` | `python scripts/make_figures.py`; test-run 18 Dec 2026 in a clean folder; no raw data needed |
| Tables 1–3 and every number in the paper | **Verifiable from saved outputs** | Every value is traced to a saved notebook output or CSV (`01_RESEARCH_EVIDENCE_INVENTORY.xlsx`); not regenerated in this session |
| Notebook 01 (sample, ratio statistics, regressions, four-signal simulation) | **Reproducible with public data**: deterministic (seed 42) | Needs internet access to the Cook County portal, about 8 GB RAM, and about 20 min for the first download |
| Notebook 04 robustness r1–r6 | **Reproducible with public data**: deterministic | r7 (appeals 2021–2025) is outside the paper's scope |
| Notebook 06 hurdle model | **Partially reproducible** | MCMC is not bit-for-bit reproducible across machines; posterior summaries may differ in the second decimal place. The notebook's convergence cell must print "All parameters converged". About 45 min |
| Notebook 06 targeting and transfer policy | **Reproducible with public data**: deterministic given seed and library versions | Gradient-boosting results can vary slightly with library version or thread count |
| Raw input data | **Not redistributed** | Public, but live portal tables may be revised after the 1 Dec 2026 download used for the published outputs |
| Restricted data | None | The study uses no restricted or personal data |

## 2. Environment
- Python 3.13 (the published outputs printed pandas 3.0.5, numpy 2.5.3 and statsmodels 0.15.0).
- Exact versions are in `requirements.txt`: pandas, numpy, scipy, statsmodels, scikit-learn, matplotlib, requests, pyarrow, bambi, pymc, arviz, pytensor, nutpie, esda, libpysal, nbformat, nbclient, ipykernel.
- Add `jupyter` to run the notebooks. Notebook 01 installs `assesspy` at run time; version 2.0.2 is current, but the version actually used was not recorded.
- The versions were taken from the repository's own `requirements.txt` and agree with the versions printed in notebook 01. They were not re-resolved here.

## 3. Steps

```bash
cd Reproducibility
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt jupyter assesspy==2.0.2
python scripts/download_data.py            # optional, ~20 min; writes notebooks/data/
cd notebooks
jupyter nbconvert --to notebook --execute --inplace 01_desk_review_2019_2020.ipynb
jupyter nbconvert --to notebook --execute --inplace 04_robustness_checks.ipynb
jupyter nbconvert --to notebook --execute --inplace 06_reviewer_behavior_and_targeting.ipynb
cd .. && python scripts/make_figures.py
```

Notes on running:
- The notebooks write their tables to `notebooks/outputs/`. Compare them with `outputs/` in this folder: deterministic values should match to the printed precision, and hurdle-model values should match within ±0.01.
- `download_data.py` also fetches inputs used only by out-of-scope notebooks (assessed values to 2026, and the parcel-to-tract file). Use `--skip-tracts` to skip the slow tract file. The 2019–2020 notebooks need only the four datasets in `DATA_DICTIONARY.md`.

## 4. Provenance
- **Source of the code and outputs:** repository `Gagan71-71/Cook-County-AVM-Rebuild`, commit `9ce28b3`, inside `Cook_County_Desk_Review_Journal_Package_Fresh_Codespace.zip/3_replication_repository/`. Notebooks and outputs were copied unchanged. Out-of-scope outputs (`nb2_*`, `nb4_r7_*`, `nb4_key_numbers.json`, which mixes in r7) were left out.
- `scripts/make_figures.py` is new and reads only `outputs/`.
- Checksums for every file are in `Reproducibility/PROVENANCE_SHA256.txt`.

## 5. Limitations
- The results in the paper were **not re-executed** for this package, because the data host is blocked in the preparation environment.
- The live data may have changed since 1 December 2026.
- The MCMC results carry the tolerance noted in §1.
- This folder is not anonymised: `LICENSE` names the author. **Do not upload `Reproducibility/` to EasyChair for double-blind review** unless it has been anonymised. The original repository's `CITATION.cff`, which also names the author, was not copied here.
