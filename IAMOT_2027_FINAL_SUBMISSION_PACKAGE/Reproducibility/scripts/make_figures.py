"""Draw Figures 1-3 of the IAMOT 2027 paper from the saved results tables in ../outputs/.

Usage:  python scripts/make_figures.py [output_folder]      (default: ../figures_paper)
Needs:  matplotlib, pandas, numpy. Reads only the CSV files in outputs/; no raw data are needed.
"""
import sys
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.patches import FancyBboxPatch

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "outputs"
FIG = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "figures_paper"
FIG.mkdir(parents=True, exist_ok=True)
W = 4.8  # LNCS text width in inches

plt.rcParams.update({
    "font.size": 9, "axes.labelsize": 9, "axes.titlesize": 9, "xtick.labelsize": 7, "ytick.labelsize": 7,
    "legend.fontsize": 7, "axes.spines.top": False, "axes.spines.right": False, "legend.frameon": False,
    "axes.titlelocation": "left", "axes.titleweight": "normal", "xtick.direction": "out", "ytick.direction": "out",
    "savefig.dpi": 400, "savefig.bbox": "tight", "pdf.fonttype": 42, "svg.fonttype": "none",
})


def letter(ax, s, dx):
    ax.text(dx, 1.02, s, transform=ax.transAxes, fontweight="bold", fontsize=10, va="bottom")


def save(fig, name):
    fig.savefig(FIG / f"{name}.png")
    fig.savefig(FIG / f"{name}.svg")
    plt.close(fig)


# Figure 1: stages and measurement design
fig, ax = plt.subplots(figsize=(4.6, 1.7))
fig.subplots_adjust(0, 0, 1, 1)
ax.set_xlim(0, 100); ax.set_ylim(2, 44); ax.axis("off")
stages = [("ML\nmodel", "a"), ("Auto-\nmated\nrules", "a"), ("COVID\nrule\n(2020)", "a"), ("Desk\nreview", "h"),
          ("Mailed\nnotice", "r"), ("Assessor\nappeal", "h"), ("Board of\nReview", "h")]
fill = {"a": "#d9d9d9", "h": "#ffffff", "r": "#f2f2f2"}
xs = np.linspace(7, 93, len(stages)); bw, bh, yc = 11.6, 17, 28
for (lab, k), x in zip(stages, xs):
    ax.add_patch(FancyBboxPatch((x - bw / 2, yc - bh / 2), bw, bh, boxstyle="round,pad=0.3,rounding_size=1.2", fc=fill[k],
                                ec="#222222", lw=1.6 if lab.startswith("Desk") else 0.7, ls="--" if "COVID" in lab else "-"))
    ax.text(x, yc, lab, ha="center", va="center", fontsize=7, fontweight="bold" if lab.startswith("Desk") else "normal")
for x0, x1 in zip(xs[:-1], xs[1:]):
    ax.annotate("", (x1 - bw / 2 - 0.5, yc), (x0 + bw / 2 + 0.5, yc),
                arrowprops=dict(arrowstyle="-|>", lw=0.7, color="#222222", mutation_scale=6))
yb = 15.5
ax.plot([xs[1], xs[1], xs[4], xs[4]], [yb + 2.5, yb, yb, yb + 2.5], color="#000000", lw=0.8)
ax.text((xs[1] + xs[4]) / 2, yb - 1.5, "Compared: value received by reviewers vs. mailed value,\n"
        "both scored against the arm's-length sale price", ha="center", va="top", fontsize=7)
ax.text(1, 43, "Dark grey = automated; white = human review or appeal; light grey = notice; dashed = 2020 only", fontsize=7, color="#555555", va="top")
save(fig, "Figure1_process_and_design")

# Figure 2: township review practices
t2 = pd.read_csv(OUT / "nb6_t2_hurdle_by_township.csv")
fig, axes = plt.subplots(1, 2, figsize=(W, 2.45), sharey=True, gridspec_kw={"wspace": 0.08})
for ax, yr, lt in zip(axes, (2019, 2020), "ab"):
    d = t2[t2["year"] == yr]
    ax.errorbar(100 * d["changed_share"], d["b_slope_err"], yerr=[d["b_slope_err"] - d["b_lo"], d["b_hi"] - d["b_slope_err"]],
                fmt="o", ms=3.5, color="#222222", ecolor="#888888", elinewidth=0.7, capsize=0)
    ax.axhline(0, color="#888888", lw=0.6, ls="--"); ax.axhline(-1, color="#888888", lw=0.6, ls=":")
    ax.set_xlim(0, 100); ax.set_xticks([0, 25, 50, 75] if yr == 2019 else [0, 25, 50, 75, 100])
    ax.set_title(f"{yr}, {len(d)} townships", x=0.1)
    letter(ax, lt, -0.2 if lt == "a" else -0.02)
    if yr == 2019:
        offs = {"Palatine": (6, 0), "Elk Grove": (-5, 7), "Evanston": (7, -4), "Hanover": (7, -5), "Niles": (6, 4)}
        for _, r in d.iterrows():
            o = offs.get(r["township"])
            if o:
                ax.annotate(r["township"], (100 * r["changed_share"], r["b_slope_err"]), xytext=o, textcoords="offset points",
                            fontsize=7, ha="left" if o[0] > 0 else "right", va="center")
fig.supxlabel("Share of sold homes changed by review (%)", fontsize=9, y=-0.03)
axes[0].set_ylabel("Change per unit of error\n(−1 = full correction)"); axes[0].set_ylim(-1.12, 0.2)
axes[1].text(98, 0.03, "ignores error", fontsize=7, color="#555555", ha="right", va="bottom")
axes[1].text(98, -0.97, "full correction", fontsize=7, color="#555555", ha="right", va="bottom")
save(fig, "Figure2_township_review_practices")

# Figure 3: review rules carried from 2019 to 2020 (benefit kept vs ratio gap at a 25% budget)
t4 = pd.read_csv(OUT / "nb6_t4_policy_2019_to_2020.csv")
fig, ax = plt.subplots(figsize=(W, 2.5))
pts = t4[t4["budget"] == 0.25]
lab = {"No review": "No review", "Review everything (actual)": "Actual review (all homes)", "Random": "Random 25%",
       "Four-signal score": "Four-signal score", "Policy from 2019, unconstrained": "Learned policy (trained on 2019)",
       "Policy from 2019, equal share per value tier": "Learned, equal share per tier",
       "Policy from 2019, cheap-tier weighting (weight set on 2019)": "Learned, cheapest tier ×1.5"}
mk = {"No review": "s", "Review everything (actual)": "D", "Random": "v", "Four-signal score": "^",
      "Policy from 2019, unconstrained": "o", "Policy from 2019, equal share per value tier": "P",
      "Policy from 2019, cheap-tier weighting (weight set on 2019)": "X"}
off = {"No review": (6, 0), "Review everything (actual)": (6, -9), "Random": (6, 0), "Four-signal score": (6, 0),
       "Policy from 2019, unconstrained": (20, -22), "Policy from 2019, equal share per value tier": (-30, 12),
       "Policy from 2019, cheap-tier weighting (weight set on 2019)": (12, 12)}
lead = {"Policy from 2019, unconstrained", "Policy from 2019, equal share per value tier",
        "Policy from 2019, cheap-tier weighting (weight set on 2019)"}
for _, r in pts.iterrows():
    ax.plot(100 * r["recovered"], r["tier_gap"], mk[r["rule"]], color="#000000" if "unconstrained" in r["rule"] else "#555555", ms=5, zorder=3)
    o = off[r["rule"]]
    ax.annotate(lab[r["rule"]], (100 * r["recovered"], r["tier_gap"]), xytext=o, textcoords="offset points", fontsize=7,
                ha="left" if o[0] > 0 else "right", va="center",
                arrowprops=dict(arrowstyle="-", color="#999999", lw=0.6, shrinkA=0, shrinkB=3) if r["rule"] in lead else None)
ax.set_xlim(-8, 135); ax.set_xticks([0, 25, 50, 75, 100]); ax.set_ylim(0.052, 0.099)
ax.set_xlabel("Benefit of full review kept (%), 25% of 2020 sold homes reviewed")
ax.set_ylabel("Ratio gap\n(cheapest − priciest)")
save(fig, "Figure3_aiming_review")
print("Figures written to", FIG)
