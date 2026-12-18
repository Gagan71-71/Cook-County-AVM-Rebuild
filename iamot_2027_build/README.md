# Build sources for the IAMOT 2027 package

- `paper_content.js`: manuscript text, tables and figure captions.
- `build_paper.js`: writes the manuscript `.docx` in the IAMOT template layout. Run `node build_paper.js [named|anon] out.docx`.
- `build_tables.js`: writes the editable tables `.docx`.
- `make_xlsx.py`: writes the evidence inventory, reference verification, compliance matrix and table/figure register.

The figures are drawn by `IAMOT_2027_FINAL_SUBMISSION_PACKAGE/Reproducibility/scripts/make_figures.py`.
