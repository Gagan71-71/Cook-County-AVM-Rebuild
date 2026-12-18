// Builds the IAMOT 2027 manuscript (.docx) in the layout of the official IAMOT 2027 template
// (Springer LNCS style: A4, 12.2 x 19.3 cm text block, Times 10 pt). Usage: node build_paper.js [anon] out.docx
const fs = require("fs");
const path = require("path");
const d = require("docx");
const C = require("./paper_content.js");
const ANON = process.argv[2] === "anon";
const OUTFILE = process.argv[3];
const FIGDIR = require("path").join(__dirname, "..", "IAMOT_2027_FINAL_SUBMISSION_PACKAGE", "Figures");

// ---------------- references (LNCS style, numbered by first citation) ----------------
const REFS = {
  green2022: "Green, B.: The flaws of policies requiring human oversight of government algorithms. Computer Law & Security Review 45, 105681 (2022). https://doi.org/10.1016/j.clsr.2022.105681",
  berry2021: "Berry, C.R.: Reassessing the property tax. SSRN working paper (2021). https://doi.org/10.2139/ssrn.3800536",
  mcmillen2020: "McMillen, D., Singh, R.: Assessment regressivity and property taxation. Journal of Real Estate Finance and Economics 60(1–2), 155–169 (2020). https://doi.org/10.1007/s11146-019-09715-x",
  kleinberg2018: "Kleinberg, J., Lakkaraju, H., Leskovec, J., Ludwig, J., Mullainathan, S.: Human decisions and machine predictions. Quarterly Journal of Economics 133(1), 237–293 (2018). https://doi.org/10.1093/qje/qjx032",
  stevenson2024: "Stevenson, M.T., Doleac, J.L.: Algorithmic risk assessment in the hands of humans. American Economic Journal: Economic Policy 16(4), 382–414 (2024). https://doi.org/10.1257/pol.20220620",
  hoffman2018: "Hoffman, M., Kahn, L.B., Li, D.: Discretion in hiring. Quarterly Journal of Economics 133(2), 765–800 (2018). https://doi.org/10.1093/qje/qjx042",
  green2019: "Green, B., Chen, Y.: Disparate interactions: an algorithm-in-the-loop analysis of fairness in risk assessments. In: Proceedings of the Conference on Fairness, Accountability, and Transparency, pp. 90–99. ACM, New York (2019). https://doi.org/10.1145/3287560.3287563",
  alonbarkat2023: "Alon-Barkat, S., Busuioc, M.: Human–AI interactions in public sector decision making: “automation bias” and “selective adherence” to algorithmic advice. Journal of Public Administration Research and Theory 33(1), 153–169 (2023). https://doi.org/10.1093/jopart/muac007",
  sheridan2002: "Sheridan, T.B.: Humans and Automation: System Design and Research Issues. Wiley, New York (2002)",
  skitka1999: "Skitka, L.J., Mosier, K.L., Burdick, M.: Does automation bias decision-making? International Journal of Human-Computer Studies 51(5), 991–1006 (1999). https://doi.org/10.1006/ijhc.1999.0252",
  parasuraman2010: "Parasuraman, R., Manzey, D.H.: Complacency and bias in human use of automation: an attentional integration. Human Factors 52(3), 381–410 (2010). https://doi.org/10.1177/0018720810376055",
  dietvorst2015: "Dietvorst, B.J., Simmons, J.P., Massey, C.: Algorithm aversion: people erroneously avoid algorithms after seeing them err. Journal of Experimental Psychology: General 144(1), 114–126 (2015). https://doi.org/10.1037/xge0000033",
  iaao2013: "International Association of Assessing Officers: Standard on Ratio Studies. IAAO, Kansas City, MO (2013)",
  avenancio2022: "Avenancio-León, C.F., Howard, T.: The assessment gap: racial inequalities in property taxation. Quarterly Journal of Economics 137(3), 1383–1434 (2022). https://doi.org/10.1093/qje/qjac009",
  mcmillen2022: "McMillen, D.P., Singh, R.: Measures of vertical inequality in assessments. Working paper, Lincoln Institute of Land Policy, Cambridge, MA (2022)",
  madras2018: "Madras, D., Pitassi, T., Zemel, R.: Predict responsibly: improving fairness and accuracy by learning to defer. In: Advances in Neural Information Processing Systems 31, pp. 6147–6157. Curran Associates, Red Hook, NY (2018)",
  mozannar2020: "Mozannar, H., Sontag, D.: Consistent estimators for learning to defer to an expert. In: Proceedings of the 37th International Conference on Machine Learning, PMLR, vol. 119, pp. 7076–7087 (2020)",
  ccao_data: "Cook County Assessor's Office: Cook County open data, Assessor datasets uqb9-r7vn, sypz-gxn2, uzyt-m557 and wvhk-k5uv, https://datacatalog.cookcountyil.gov/, last accessed 2026/12/01",
  assesspy: "Cook County Assessor's Office: assesspy [Python package], https://pypi.org/project/assesspy/, last accessed 2026/12/18",
  breusch1979: "Breusch, T.S., Pagan, A.R.: A simple test for heteroscedasticity and random coefficient variation. Econometrica 47(5), 1287–1294 (1979). https://doi.org/10.2307/1911963",
  huber1964: "Huber, P.J.: Robust estimation of a location parameter. Annals of Mathematical Statistics 35(1), 73–101 (1964). https://doi.org/10.1214/aoms/1177703732",
  capretto2022: "Capretto, T., Piho, C., Kumar, R., Westfall, J., Yarkoni, T., Martin, O.A.: Bambi: a simple interface for fitting Bayesian linear models in Python. Journal of Statistical Software 103(15) (2022). https://doi.org/10.18637/jss.v103.i15",
};

// number citations in order of first appearance (body text, then table/figure notes are not cited)
const order = [];
function cite(keys) {
  const nums = keys.split(",").map(k => k.trim()).map(k => {
    if (!REFS[k]) throw new Error("Unknown reference " + k);
    if (!order.includes(k)) order.push(k);
    return order.indexOf(k) + 1;
  }).sort((a, b) => a - b);
  // compress ranges
  const out = []; let i = 0;
  while (i < nums.length) { let j = i; while (j + 1 < nums.length && nums[j + 1] === nums[j] + 1) j++; out.push(j - i >= 2 ? `${nums[i]}–${nums[j]}` : nums.slice(i, j + 1).join(", ")); i = j + 1; }
  return "[" + out.join(", ") + "]";
}
// pre-pass to fix numbering order
for (const b of C.BODY) if (b.p) b.p.replace(/\{([a-z0-9_,]+)\}/g, (_, k) => cite(k));
for (const k of Object.keys(REFS)) if (!order.includes(k)) throw new Error("Reference never cited: " + k);

const FONT = "Times New Roman";
const PT = n => n * 2; // half-points
function runs(text, size = 10, extra = {}) {
  text = text.replace(/\{([a-z0-9_,]+)\}/g, (_, k) => cite(k));
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/);
  return parts.filter(s => s.length).map(s => {
    if (s.startsWith("**")) return new d.TextRun({ text: s.slice(2, -2), bold: true, font: FONT, size: PT(size), ...extra });
    if (s.startsWith("*")) return new d.TextRun({ text: s.slice(1, -1), italics: true, font: FONT, size: PT(size), ...extra });
    return new d.TextRun({ text: s, font: FONT, size: PT(size), ...extra });
  });
}

const INDENT = 283; // ~0.5 cm first-line indent for continuing paragraphs
let firstPara = true;
const children = [];
const para = (text, opts = {}) => new d.Paragraph({ children: runs(text, opts.size || 10), alignment: opts.align || d.AlignmentType.JUSTIFIED,
  indent: opts.noIndent ? undefined : { firstLine: firstPara ? 0 : INDENT }, spacing: { after: 0, line: 240 }, ...opts.p });

// ---------------- title block ----------------
children.push(new d.Paragraph({ children: [new d.TextRun({ text: C.TITLE, bold: true, font: FONT, size: PT(14) })], alignment: d.AlignmentType.CENTER, spacing: { before: 0, after: 280 } }));
if (!ANON) {
  children.push(new d.Paragraph({ children: [new d.TextRun({ text: C.AUTHOR.name, font: FONT, size: PT(10) })], alignment: d.AlignmentType.CENTER, spacing: { after: 120 } }));
  children.push(new d.Paragraph({ children: [new d.TextRun({ text: C.AUTHOR.affil, font: FONT, size: PT(9) })], alignment: d.AlignmentType.CENTER, spacing: { after: 280 } }));
} else {
  children.push(new d.Paragraph({ children: [new d.TextRun({ text: "Anonymous submission for double-blind review", italics: true, font: FONT, size: PT(9) })], alignment: d.AlignmentType.CENTER, spacing: { after: 280 } }));
}
const absIndent = { left: 567, right: 567 };
children.push(new d.Paragraph({ children: [new d.TextRun({ text: "Abstract. ", bold: true, font: FONT, size: PT(9) }), ...runs(C.ABSTRACT, 9)], alignment: d.AlignmentType.JUSTIFIED, indent: absIndent, spacing: { after: 160 } }));
children.push(new d.Paragraph({ children: [new d.TextRun({ text: "Keywords: ", bold: true, font: FONT, size: PT(9) }), ...runs(C.KEYWORDS + ".", 9)], alignment: d.AlignmentType.LEFT, indent: absIndent, spacing: { after: 240 } }));

// ---------------- body ----------------
let h1n = 0, h2n = 0;
const tableNum = {}, figNum = {};
let tN = 0, fN = 0;
for (const b of C.BODY) { if (b.table) tableNum[b.table] = ++tN; if (b.figure) figNum[b.figure] = ++fN; }

function makeTable(id) {
  const T = C.TABLES[id]; const n = tableNum[id];
  const total = T.widths.reduce((a, b) => a + b, 0);
  const border = { style: d.BorderStyle.SINGLE, size: 6, color: "000000" };
  const none = { style: d.BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const cell = (content, i, isHead, isLast, opts = {}) => {
    const txt = typeof content === "object" ? content.i : content;
    const ital = typeof content === "object";
    return new d.TableCell({
      width: { size: T.widths[i], type: d.WidthType.DXA },
      borders: { top: isHead ? border : none, bottom: (isHead || isLast) ? border : none, left: none, right: none },
      margins: { top: 15, bottom: 15, left: 50, right: 50 },
      children: [new d.Paragraph({ alignment: i === 0 || (id === "t2" && i === 1) ? d.AlignmentType.LEFT : d.AlignmentType.CENTER, keepNext: !isLast,
        children: [new d.TextRun({ text: txt, font: FONT, size: PT(8), bold: isHead || opts.bold, italics: ital })] })],
    });
  };
  const rows = [new d.TableRow({ tableHeader: true, children: T.header.map((h, i) => cell(h, i, true, false)) })];
  T.rows.forEach((r, ri) => rows.push(new d.TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i, false, ri === T.rows.length - 1, { bold: (T.boldRows || []).includes(ri) && i >= (T.boldFrom ?? 2) })) })));
  return [
    new d.Paragraph({ keepNext: true, alignment: d.AlignmentType.CENTER, spacing: { before: 200, after: 100 },
      children: [new d.TextRun({ text: `Table ${n}. `, bold: true, font: FONT, size: PT(9) }), new d.TextRun({ text: T.caption, font: FONT, size: PT(9) })] }),
    new d.Table({ width: { size: total, type: d.WidthType.DXA }, columnWidths: T.widths, alignment: d.AlignmentType.CENTER, rows }),
    new d.Paragraph({ alignment: d.AlignmentType.JUSTIFIED, spacing: { before: 60, after: 200 }, children: runs("*Note.* " + T.note, 8) }),
  ];
}
function makeFigure(id) {
  const F = C.FIGURES[id]; const n = figNum[id];
  const buf = fs.readFileSync(path.join(FIGDIR, F.file));
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  const wpx = F.w * 96, hpx = wpx * h / w;
  return [
    new d.Paragraph({ alignment: d.AlignmentType.CENTER, keepNext: true, spacing: { before: 200, after: 80 },
      children: [new d.ImageRun({ type: "png", data: buf, transformation: { width: wpx, height: hpx },
        altText: { title: `Figure ${n}`, description: F.caption, name: F.file } })] }),
    new d.Paragraph({ alignment: d.AlignmentType.JUSTIFIED, spacing: { after: 200 }, keepLines: true,
      children: [new d.TextRun({ text: `Fig. ${n}. `, bold: true, font: FONT, size: PT(9) }), ...runs(F.caption, 9)] }),
  ];
}
function makeEq(id) {
  const E = C.EQS[id];
  const rs = [new d.TextRun({ text: "\t", font: FONT, size: PT(10) })];
  for (const p of E.parts) {
    if (p.length === 2) {
      rs.push(new d.TextRun({ text: p[0], italics: p[0].length === 1, font: FONT, size: PT(10) }));
      rs.push(new d.TextRun({ text: p[1], italics: true, subScript: true, font: FONT, size: PT(10) }));
    } else rs.push(new d.TextRun({ text: p[0], font: FONT, size: PT(10) }));
  }
  rs.push(new d.TextRun({ text: `\t(${E.n})`, font: FONT, size: PT(10) }));
  return new d.Paragraph({ alignment: d.AlignmentType.LEFT, spacing: { before: 100, after: 100 },
    tabStops: [{ type: d.TabStopType.CENTER, position: 3458 }, { type: d.TabStopType.RIGHT, position: 6917 }], children: rs });
}

for (const b of C.BODY) {
  if (b.h1) { h1n++; h2n = 0; firstPara = true;
    children.push(new d.Paragraph({ heading: d.HeadingLevel.HEADING_1, keepNext: true, spacing: { before: 360, after: 180 },
      children: [new d.TextRun({ text: `${h1n}\u2003${b.h1}`, bold: true, font: FONT, size: PT(12) })] })); continue; }
  if (b.h2) { h2n++; firstPara = true;
    children.push(new d.Paragraph({ heading: d.HeadingLevel.HEADING_2, keepNext: true, spacing: { before: 240, after: 120 },
      children: [new d.TextRun({ text: `${h1n}.${h2n}\u2003${b.h2}`, bold: true, font: FONT, size: PT(10) })] })); continue; }
  if (b.p) {
    let t = b.p.replace(/Table (\d)/g, m => m) // explicit numbers used in text; verified by check script
    children.push(para(t)); firstPara = false; continue; }
  if (b.table) { children.push(...makeTable(b.table)); firstPara = true; continue; }
  if (b.figure) { children.push(...makeFigure(b.figure)); firstPara = true; continue; }
  if (b.eq) { children.push(makeEq(b.eq)); firstPara = true; continue; }
}

// end matter
children.push(new d.Paragraph({ spacing: { before: 240, after: 120 }, alignment: d.AlignmentType.JUSTIFIED,
  children: [new d.TextRun({ text: "Data Availability. ", bold: true, font: FONT, size: PT(9) }), ...runs(C.DATA_AVAIL, 9)] }));
children.push(new d.Paragraph({ heading: d.HeadingLevel.HEADING_1, keepNext: true, spacing: { before: 360, after: 180 },
  children: [new d.TextRun({ text: "References", bold: true, font: FONT, size: PT(12) })] }));
order.forEach((k, i) => children.push(new d.Paragraph({ alignment: d.AlignmentType.LEFT, spacing: { after: 30 },
  indent: { left: 340, hanging: 340 }, children: [new d.TextRun({ text: `${i + 1}.\t${REFS[k]}`, font: FONT, size: PT(9) })],
  tabStops: [{ type: d.TabStopType.LEFT, position: 340 }] })));

const doc = new d.Document({
  creator: ANON ? "Anonymous" : C.AUTHOR.name, title: C.TITLE,
  styles: {
    default: { document: { run: { font: FONT, size: PT(10) } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: PT(12), bold: true }, paragraph: { spacing: { before: 360, after: 180 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: PT(10), bold: true }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 2948, bottom: 2948, left: 2495, right: 2495, header: 2381, footer: 2381 } } },
    headers: { default: new d.Header({ children: [new d.Paragraph({ alignment: d.AlignmentType.RIGHT, children: [new d.TextRun({ children: [d.PageNumber.CURRENT], font: FONT, size: PT(9) })] })] }) },
    children,
  }],
});
d.Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUTFILE, buf); console.log("wrote", OUTFILE, "refs", order.length, "tables", tN, "figures", fN); });
