// @ts-nocheck
// The interactive parts of lesson 4. `mount.ts` loads this file only on that lesson's page.
const NS = "http://www.w3.org/2000/svg";
const M = "−";
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "class") e.className = v;
    else if (k === "html") e.innerHTML = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, "");
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
}
function s(tag, attrs, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) e.setAttribute(k, v);
  for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
}
const svgBox = (w, hgt, label) => s("svg", { viewBox: `0 0 ${w} ${hgt}`, role: "img", "aria-label": label });
const num = (x) => {
  if (Math.abs(x) < 1e-9) x = 0;
  const r = Math.round(x * 1000) / 1000;
  return (r < 0 ? M : "") + String(Math.abs(r));
};
let uid = 0;
const id = () => "w" + ++uid;
function title(d, t, k) {
  d.append(h("p", { class: "wt" }, h("strong", {}, t)), h("p", { class: "wk" }, k));
}
function fbox() {
  return h("div", { class: "fb", "aria-live": "polite" });
}
function say(el, cls, html) {
  el.className = "fb " + (cls || "");
  el.innerHTML = html;
}
function slider(label, min, max, step, value, oninput) {
  const i = id();
  const out = h("output", { for: i });
  const input = h("input", { type: "range", id: i, min, max, step, value });
  const wrap = h("div", {}, h("label", { for: i }, label, " ", out), input);
  const set = () => {
    out.textContent = num(+input.value);
    oninput(+input.value);
  };
  input.addEventListener("input", set);
  wrap.input = input;
  wrap.set = set;
  return wrap;
}
function penguin(x, y, k = 1) {
  return s("g", { transform: `translate(${x} ${y}) scale(${k})` },
    s("ellipse", { cx: 0, cy: 0, rx: 16, ry: 24, fill: "#26323b" }),
    s("ellipse", { cx: 0, cy: 5, rx: 10, ry: 17, fill: "#f4f1ea" }),
    s("circle", { cx: 0, cy: -16, r: 10, fill: "#26323b" }),
    s("circle", { cx: 3, cy: -18, r: 2, fill: "#fff" }),
    s("path", { d: "M8 -15 l9 3 l-9 3 z", fill: "#f0a31a" }),
    s("path", { d: "M-8 22 l6 4 l3 -4 M2 22 l6 4 l3 -4", fill: "#f0a31a" }));
}

// Exact fractions, for equations that stay exact after division.
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
const fadd = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const fneg = (a) => F(-a.n, a.d);
const fmul = (a, b) => F(a.n * b.n, a.d * b.d);
const fdiv = (a, b) => F(a.n * b.d, a.d * b.n);
const feq = (a, b) => a.n === b.n && a.d === b.d;
const fval = (a) => a.n / a.d;
const fstr = (a) => (a.n < 0 ? M : "") + (a.d === 1 ? Math.abs(a.n) : `${Math.abs(a.n)}/${a.d}`);
function toF(str) {
  const t = str.trim().replace(/−/g, "-");
  let m = t.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (m) return +m[2] === 0 ? null : F(+m[1], +m[2]);
  m = t.match(/^-?\d*\.?\d+$/);
  if (!m) return null;
  const places = (t.split(".")[1] || "").length;
  return F(Math.round(parseFloat(t) * 10 ** places), 10 ** places);
}
function parseAmount(str) {
  const t = str.trim().replace(/\s+/g, "").replace(/−/g, "-");
  const m = t.match(/^(-?)([\d./]*)x$/);
  if (m) {
    const c = m[2] === "" ? F(1) : toF(m[2]);
    if (!c) return null;
    return { x: m[1] ? fneg(c) : c, c: F(0) };
  }
  const c = toF(t);
  return c ? { x: F(0), c } : null;
}
function lin(e, v = "x") {
  const parts = [];
  if (e.x.n !== 0) {
    const a = Math.abs(e.x.n), coef = e.x.d === 1 ? (a === 1 ? "" : String(a)) : `(${a}/${e.x.d})`;
    parts.push((e.x.n < 0 ? M : "") + coef + `<i>${v}</i>`);
  }
  if (e.c.n !== 0 || !parts.length) {
    const c = fstr(F(Math.abs(e.c.n), e.c.d));
    parts.push(parts.length ? (e.c.n < 0 ? ` ${M} ` : " + ") + c : fstr(e.c));
  }
  return parts.join("");
}
const evalLin = (e, x) => fval(e.x) * x + fval(e.c);
function solve(L, R) {
  const a = fadd(L.x, fneg(R.x)), b = fadd(R.c, fneg(L.c));
  if (a.n !== 0) return { kind: "one", x: fdiv(b, a) };
  return { kind: b.n === 0 ? "all" : "none" };
}
const solText = (sol) => sol.kind === "one" ? `<i>x</i> = ${fstr(sol.x)}` : sol.kind === "all" ? "every number" : "no number";
const sameSol = (a, b) => a.kind === b.kind && (a.kind !== "one" || feq(a.x, b.x));

function plot(svg, o) {
  const W = 320, H = 210, L = 46, B = 30, T = 10, Rm = 12;
  const X = (x) => L + ((x - o.x0) / (o.x1 - o.x0)) * (W - L - Rm);
  const Y = (y) => H - B - ((y - o.y0) / (o.y1 - o.y0)) * (H - B - T);
  svg.replaceChildren();
  svg.append(s("line", { x1: L, y1: H - B, x2: W - Rm, y2: H - B, class: "stroke" }), s("line", { x1: L, y1: T, x2: L, y2: H - B, class: "stroke" }));
  for (let i = 0; i <= 4; i++) {
    const xv = o.x0 + (i * (o.x1 - o.x0)) / 4, yv = o.y0 + (i * (o.y1 - o.y0)) / 4;
    svg.append(s("text", { x: X(xv), y: H - B + 15, "text-anchor": "middle" }, num(xv)), s("text", { x: L - 5, y: Y(yv) + 4, "text-anchor": "end" }, num(yv)));
  }
  svg.append(s("text", { x: W - Rm, y: H - 3, "text-anchor": "end" }, o.xl), s("text", { x: 4, y: T + 4 }, o.yl));
  const pts = [];
  for (let i = 0; i <= 40; i++) { const x = o.x0 + (i * (o.x1 - o.x0)) / 40; pts.push(`${X(x)},${Y(o.f(x))}`); }
  svg.append(s("polyline", { points: pts.join(" "), fill: "none", stroke: "var(--accent)", "stroke-width": 2.5 }));
  if (o.px != null) {
    svg.append(s("line", { x1: X(o.px), y1: H - B, x2: X(o.px), y2: Y(o.f(o.px)), stroke: "var(--warm)", "stroke-dasharray": "4 3" }),
      s("line", { x1: L, y1: Y(o.f(o.px)), x2: X(o.px), y2: Y(o.f(o.px)), stroke: "var(--warm)", "stroke-dasharray": "4 3" }),
      s("circle", { cx: X(o.px), cy: Y(o.f(o.px)), r: 6, class: "warm" }));
  }
}


// A coordinate grid with chosen ranges and tick steps. Axes cross at zero when zero is in range.
function grid(o) {
  const Wd = o.w || 320, Ht = o.h || 260, L = 44, B = 34, T = 26, Rm = 14;
  const X = (x) => L + ((x - o.x0) / (o.x1 - o.x0)) * (Wd - L - Rm);
  const Y = (y) => Ht - B - ((y - o.y0) / (o.y1 - o.y0)) * (Ht - B - T);
  const svg = o.svg || svgBox(Wd, Ht, o.label || "Graph");
  svg.replaceChildren();
  const g = s("g", { class: "gridlines" });
  const fine = o.fine || o.xs;
  const ticks = (a0, a1, st) => { const r = []; for (let v = Math.ceil(a0 / st - 1e-9) * st; v <= a1 + 1e-9; v += st) r.push(Math.round(v * 1e6) / 1e6); return r; };
  for (const xv of ticks(o.x0, o.x1, o.xs)) g.append(s("line", { x1: X(xv), y1: T, x2: X(xv), y2: Ht - B, stroke: "var(--line)" }));
  for (const yv of ticks(o.y0, o.y1, o.yfine || o.ys)) g.append(s("line", { x1: L, y1: Y(yv), x2: Wd - Rm, y2: Y(yv), stroke: "var(--line)", "stroke-width": o.yfine && Math.abs(yv / o.ys - Math.round(yv / o.ys)) > 1e-6 ? 0.5 : 1 }));
  svg.append(g);
  const ax = o.x0 <= 0 && 0 <= o.x1 ? X(0) : L, ay = o.y0 <= 0 && 0 <= o.y1 ? Y(0) : Ht - B;
  svg.append(s("line", { x1: L, y1: ay, x2: Wd - Rm, y2: ay, class: "stroke", "stroke-width": 1.5 }), s("line", { x1: ax, y1: T, x2: ax, y2: Ht - B, class: "stroke", "stroke-width": 1.5 }));
  const xt = ticks(o.x0, o.x1, o.xs), yt = ticks(o.y0, o.y1, o.ys);
  const xevery = Math.ceil(xt.length / 8), yevery = Math.ceil(yt.length / 8);
  xt.forEach((xv, i) => { if (i % xevery === 0) svg.append(s("text", { x: X(xv), y: Ht - B + 15, "text-anchor": "middle", class: "tick" }, num(xv))); });
  yt.forEach((yv, i) => { if (i % yevery === 0) svg.append(s("text", { x: L - 5, y: Y(yv) + 4, "text-anchor": "end", class: "tick" }, num(yv))); });
  svg.append(s("text", { x: Wd - Rm, y: Ht - 3, "text-anchor": "end", class: "axl" }, o.xl || "x"), s("text", { x: 4, y: 14, class: "axl" }, o.yl || "y"));
  return { svg, X, Y, L, B, T, Wd, Ht, Rm };
}
const dot = (G, x, y, cls = "dot", r = 6, label, pos) => {
  const c = s("circle", { cx: G.X(x), cy: G.Y(y), r, class: cls });
  G.svg.append(c);
  if (label) {
    const side = pos || (G.X(x) > G.Wd * 0.62 ? "left" : "right");
    const below = side === "below";
    const right = side === "right" || below;
    G.svg.append(s("text", { x: G.X(x) + (below ? -6 : right ? 9 : -9), y: G.Y(y) + (below ? 20 : -9), "text-anchor": right ? "start" : "end", class: "plab" }, label));
  }
  return c;
};
const curve = (G, f, a, b, cls = "line") => {
  const pts = [];
  for (let i = 0; i <= 60; i++) { const x = a + (i * (b - a)) / 60; pts.push(`${G.X(x)},${G.Y(f(x))}`); }
  G.svg.append(s("polyline", { points: pts.join(" "), fill: "none", class: cls }));
};
function guides(G, x, y, o) {
  const ay = o.y0 <= 0 && 0 <= o.y1 ? G.Y(0) : G.Ht - G.B, ax = o.x0 <= 0 && 0 <= o.x1 ? G.X(0) : G.L;
  G.svg.append(s("line", { x1: G.X(x), y1: ay, x2: G.X(x), y2: G.Y(y), class: "guide" }), s("line", { x1: ax, y1: G.Y(y), x2: G.X(x), y2: G.Y(y), class: "guide" }));
}
const numIn = (attrs = {}) => h("input", { type: "text", inputmode: "decimal", autocomplete: "off", ...attrs });
const readNum = (inp) => { const t = inp.value.trim().replace(/−/g, "-").replace(",", "."); if (!/^-?\d*\.?\d+$/.test(t)) return null; return parseFloat(t); };
const close = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const pair = (x, y) => `(${num(x)}, ${num(y)})`;
function choice(labels, onpick) {
  const row = h("div", { class: "row" });
  labels.forEach((l, i) => row.append(h("button", { type: "button", onclick: (e) => { [...row.children].forEach((b) => b.classList.remove("on")); e.currentTarget.classList.add("on"); onpick(i); } }, l)));
  return row;
}

const W = {};

// Lesson 4: the first eight original penguin records (data/penguins.csv rows 1 to 8).
const P = [
  { id: 1, bl: 39.1, bd: 18.7, fl: 181, m: 3750 },
  { id: 2, bl: 39.5, bd: 17.4, fl: 186, m: 3800 },
  { id: 3, bl: 40.3, bd: 18.0, fl: 195, m: 3250 },
  { id: 4, bl: null, bd: null, fl: null, m: null },
  { id: 5, bl: 36.7, bd: 19.3, fl: 193, m: 3450 },
  { id: 6, bl: 39.3, bd: 20.6, fl: 190, m: 3650 },
  { id: 7, bl: 38.9, bd: 17.8, fl: 181, m: 3625 },
  { id: 8, bl: 39.2, bd: 19.6, fl: 195, m: 4675 },
];
const byId = (i) => P.find((r) => r.id === i);
const sb = (v, i) => `<i>${v}</i><sub>${i}</sub>`;
const fm = (x) => 50 * x - 5800;
const cellv = (v, dp) => (v == null ? `<span class="missing">missing</span>` : dp ? v.toFixed(dp) : String(v));
// SVG text with a subscript: parts are [text, sub] pairs.
function stext(x, y, parts, attrs = {}) {
  const t = s("text", { x, y, ...attrs });
  for (const [a, b] of parts) {
    if (a) t.append(s("tspan", { "font-style": /^[a-z]$/.test(a) ? "italic" : null }, a));
    if (b) t.append(s("tspan", { "baseline-shift": "sub", "font-size": "0.7em" }, b));
  }
  return t;
}
function cellTable(heads, rows) {
  // rows: [{key, cells:[{html, key?, onclick?}]}]
  const tb = h("tbody");
  const t = h("table", { class: "wt2" }, h("thead", {}, h("tr", {}, ...heads.map((x) => h("th", { html: x })))), tb);
  for (const r of rows) {
    const tr = h("tr", { "data-row": r.key });
    for (const c of r.cells) {
      const td = h("td", { "data-cell": c.key || "" });
      if (c.onclick) td.append(h("button", { type: "button", class: "cell", html: c.html, "aria-label": c.label, onclick: c.onclick }));
      else td.innerHTML = c.html;
      tr.append(td);
    }
    tb.append(tr);
  }
  return t;
}
const mark = (root, sel, on) => root.querySelectorAll(sel).forEach((e) => e.classList.toggle("hi", on));
const clearMarks = (root) => root.querySelectorAll(".hi").forEach((e) => e.classList.remove("hi"));

W.story = (d) => {
  title(d, "The opening story", "Step through the six frames. Before frame 5 the story stops for your prediction.");
  let at = 0, predicted = false;
  const svg = svgBox(320, 220, "");
  const cap = h("p", { class: "frame", "aria-live": "polite" });
  const extra = h("div");
  const back = h("button", { type: "button" }, "Back");
  const next = h("button", { type: "button", class: "primary" }, "Next");
  const count = h("span", { class: "muted" });
  const rows3 = [[181, 3750], [186, 3800], [195, 3250]];
  const table = (withIds, withNames) => {
    const g = [];
    const x0 = withIds ? 70 : 50, cw = 100;
    const heads = withNames ? [[["x", ""], [" flipper (mm)", ""]], [["y", ""], [" mass (g)", ""]]] : [[["flipper (mm)", ""]], [["mass (g)", ""]]];
    heads.forEach((hd, j) => g.push(stext(x0 + 10 + j * (cw + 10), 30, hd, { style: "font-size:13px;font-weight:700" })));
    rows3.forEach((r, i) => {
      g.push(s("rect", { x: x0, y: 42 + i * 44, width: 2 * cw + 10, height: 36, rx: 6, class: "paper" }));
      r.forEach((v, j) => g.push(s("text", { x: x0 + 15 + j * (cw + 10), y: 66 + i * 44, style: "font-size:15px" }, String(v))));
      if (withIds) g.push(s("circle", { cx: 40, cy: 60 + i * 44, r: 14, class: "acc" }), s("text", { x: 40, y: 65 + i * 44, "text-anchor": "middle", style: "fill:var(--accent-ink);font-weight:700" }, String(i + 1)));
    });
    return g;
  };
  const frames = [
    ["A penguin can be described by several measurements.", () => [penguin(70, 110, 1.6),
      ...["bill length 39.1 mm", "bill depth 18.7 mm", "flipper length 181 mm", "body mass 3750 g"].flatMap((t, i) => [s("line", { x1: 100, y1: 110, x2: 150, y2: 45 + i * 42, class: "stroke" }), s("text", { x: 155, y: 50 + i * 42, style: "font-size:13px" }, t)])]],
    ["We have measurements for hundreds of penguins.", () => {
      const g = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) g.push(s("rect", { x: 14 + c * 33, y: 14 + r * 38, width: 28, height: 32, rx: 4, class: "paper" }));
      g.push(s("text", { x: 160, y: 195, "text-anchor": "middle", style: "font-size:16px;font-weight:700" }, "344 original observations"));
      return g;
    }],
    ["Reusing one variable name for every observation would make its value ambiguous.", () => [
      s("text", { x: 60, y: 118, "text-anchor": "middle", style: "font-size:30px;font-style:italic" }, "x"),
      s("text", { x: 60, y: 150, "text-anchor": "middle", style: "font-size:14px" }, "x = ?"),
      ...[181, 186, 195].flatMap((v, i) => [s("line", { x1: 78, y1: 110, x2: 190, y2: 55 + i * 55, class: "guide" }), s("rect", { x: 195, y: 35 + i * 55, width: 90, height: 36, rx: 6, class: "paper" }), s("text", { x: 240, y: 59 + i * 55, "text-anchor": "middle", style: "font-size:15px" }, `${v} mm`)])]],
    ["A table keeps the measurements belonging to each observation together.", () => table(false, false)],
    ["We attach an observation number to distinguish the entries.", () => table(true, false)],
    ["Writing flipper length as x and observed mass as y, the first observation is (x₁, y₁) = (181, 3750).", () => [...table(true, true),
      stext(160, 205, [["(", ""], ["x", "1"], [", ", ""], ["y", "1"], [") = (181, 3750)", ""]], { "text-anchor": "middle", style: "font-size:17px;font-weight:700;fill:var(--warm)" })]],
  ];
  const pfb = fbox();
  const predict = h("div", {}, h("p", { class: "q" }, "Predict: if the same letter stands for several recorded flipper lengths, what could we add so that one observation's measurement is told apart from another's?"),
    choice(["A number for each observation, attached to the letter", "A different letter for every penguin", "Nothing: one letter can mean all three"], (i) => {
      predicted = true;
      next.disabled = false;
      if (i === 0) say(pfb, "good", "Yes. An observation number keeps the same variable name and says which record we mean. Press Next to see it.");
      else if (i === 1) say(pfb, "bad", "That would tell the values apart, but with 344 penguins you would run out of letters fast, and nothing would say they are all flipper lengths. An observation number is a reusable way to do it. Press Next.");
      else say(pfb, "bad", "Then x = ? has three different answers, which is the ambiguity this frame shows. Attaching an observation number fixes it. Press Next.");
    }), pfb);
  function draw() {
    const [text, pic] = frames[at];
    svg.replaceChildren(...pic());
    svg.setAttribute("aria-label", `Frame ${at + 1}: ${text}`);
    cap.textContent = text;
    count.textContent = `Frame ${at + 1} of 6`;
    back.disabled = at === 0;
    next.disabled = at === 5 || (at === 3 && !predicted);
    extra.replaceChildren(...(at === 3 ? [predict] : at === 0 ? [h("p", { class: "muted" }, "Now try the retrieval opener below the story, then come back for frame 2.")] : at === 5 ? [h("p", { class: "muted" }, "The small numbers are subscripts. They say which observation, not how big anything is.")] : []));
  }
  back.onclick = () => { at--; draw(); };
  next.onclick = () => { at++; draw(); };
  d.append(svg, cap, extra, h("div", { class: "row" }, back, next, h("button", { type: "button", onclick: () => { at = 0; draw(); } }, "Start again"), count));
  draw();
};

W["I4.1"] = (d) => {
  title(d, "Find the measurement", "x is flipper length in mm and y is body mass in g. Choose an expression, predict its value, then check.");
  const rows3 = P.slice(0, 3);
  let expr = ["x", 2], mode = 0, pickedCell = null;
  const holder = h("div");
  const exprRow = h("div", { class: "row", role: "group", "aria-label": "Expressions" });
  const val = numIn({ "aria-label": "Predicted value" });
  const fb = fbox();
  const q = h("p", { class: "q" });
  const tbl = () => cellTable(["Original ID", "Flipper length <i>x</i> (mm)", "Body mass <i>y</i> (g)"], rows3.map((r) => ({
    key: r.id, cells: [{ html: String(r.id) }, { key: "x", html: String(r.fl), label: `Observation ${r.id}, flipper length ${r.fl} mm`, onclick: () => pickCell("x", r.id) }, { key: "y", html: String(r.m), label: `Observation ${r.id}, body mass ${r.m} g`, onclick: () => pickCell("y", r.id) }],
  })));
  const tblBox = h("div");
  function pickCell(v, i) {
    if (mode !== 1) return;
    pickedCell = [v, i];
    clearMarks(tblBox);
    mark(tblBox, `tr[data-row="${i}"] td[data-cell="${v}"] button`, true);
    say(fb, "info", `You picked ${v === "x" ? "flipper length" : "body mass"} ${v === "x" ? byId(i).fl + " mm" : byId(i).m + " g"}. Now choose its notation.`);
  }
  function drawExprs() {
    exprRow.replaceChildren(...["x", "y"].flatMap((v) => [1, 2, 3].map((i) => h("button", { type: "button", "aria-pressed": String(mode === 0 && expr[0] === v && expr[1] === i), html: sb(v, i), "aria-label": `${v}${i}, ${v} sub ${i}`, onclick: () => pickExpr(v, i) }))));
  }
  function pickExpr(v, i) {
    if (mode === 0) {
      expr = [v, i]; clearMarks(tblBox); val.value = ""; say(fb, "", "");
      q.innerHTML = `What is the value of ${sb(v, i)}? Which row and column is it in?`;
      drawExprs();
    } else if (mode === 1) {
      if (!pickedCell) return say(fb, "bad", "Pick a cell in the table first.");
      const [cv, ci] = pickedCell;
      const valTxt = cv === "x" ? `${byId(ci).fl} mm` : `${byId(ci).m} g`;
      if (cv === v && ci === i) say(fb, "good", `Yes: ${sb(v, i)} = ${valTxt}. The letter names the column and the subscript names the row.`);
      else if (cv === v) say(fb, "bad", `Right letter, wrong subscript. ${valTxt} is in the row of observation ${ci}, so it is ${sb(cv, ci)}.`);
      else say(fb, "bad", `The subscript is right, but ${sb(v, i)} is the ${v === "x" ? "flipper length" : "body mass"}. The cell you picked is ${sb(cv, ci)}.`);
    }
  }
  function check() {
    const a = readNum(val);
    if (a == null) return say(fb, "bad", "Type a number first.");
    const [v, i] = expr, r = byId(i), right = v === "x" ? r.fl : r.m, unit = v === "x" ? "mm" : "g";
    const other = v === "x" ? r.m : r.fl;
    clearMarks(tblBox);
    mark(tblBox, `tr[data-row="${i}"] td[data-cell="${v}"] button`, true);
    if (close(a, right)) say(fb, "good", `Yes. ${sb(v, i)} is in row ${i}, the ${v === "x" ? "flipper-length" : "body-mass"} column: ${right} ${unit}.`);
    else if (close(a, i)) say(fb, "bad", `${i} is the observation number, not the measurement. It tells you which row to look in. ${sb(v, i)} = ${right} ${unit}. (M4.3)`);
    else if (close(a, right * right) || close(a, i * i)) say(fb, "bad", `That is a square. A subscript is not an exponent: ${sb(v, i)} means "${v} for observation ${i}", not "${v} squared". ${sb(v, i)} = ${right} ${unit}. (M4.1)`);
    else if (close(a, other)) say(fb, "bad", `Right row, wrong column. ${other} is the other measurement of observation ${i}. The letter ${v} names the ${v === "x" ? "flipper-length" : "body-mass"} column, so ${sb(v, i)} = ${right} ${unit}.`);
    else say(fb, "bad", `Look in row ${i}, ${v === "x" ? "flipper-length" : "body-mass"} column: ${sb(v, i)} = ${right} ${unit}.`);
  }
  const findBox = h("div", {}, q, h("div", { class: "row" }, h("label", {}, "Value", val), h("button", { type: "button", class: "primary", onclick: check }, "Check")));
  // Comparison mode.
  const cx2 = numIn({ "aria-label": "Value of x squared when x is 4" }), c2x = numIn({ "aria-label": "Value of 2 x when x is 4" }), cxs = numIn({ "aria-label": "Value of x 2 from the table" });
  const cfb = fbox();
  const compBox = h("div", {}, h("p", { class: "q", html: `Three expressions that look alike. For ${"<i>x</i><sup>2</sup>"} and 2<i>x</i> we supply a separate, made-up value <i>x</i> = 4. For ${sb("x", 2)} use the table.` }),
    h("div", { class: "row" }, h("label", { html: sb("x", 2) + " =" }, cxs), h("label", { html: "<i>x</i><sup>2</sup> =" }, cx2), h("label", { html: "2<i>x</i> =" }, c2x),
      h("button", { type: "button", class: "primary", onclick: () => {
        const a = readNum(cxs), b = readNum(cx2), c = readNum(c2x);
        if (a == null || b == null || c == null) return say(cfb, "bad", "Fill in all three first.");
        const msg = [];
        msg.push(close(a, 186) ? `${sb("x", 2)} = 186 ✓ (looked up, row 2)` : `${sb("x", 2)} = 186, looked up in row 2 of the table${close(a, 16) || close(a, 34596) ? ". It is not a square (M4.1)" : ""}`);
        msg.push(close(b, 16) ? "<i>x</i><sup>2</sup> = 4 × 4 = 16 ✓" : "<i>x</i><sup>2</sup> = 4 × 4 = 16");
        msg.push(close(c, 8) ? "2<i>x</i> = 2 × 4 = 8 ✓" : "2<i>x</i> = 2 × 4 = 8");
        say(cfb, close(a, 186) && close(b, 16) && close(c, 8) ? "good" : "bad", msg.join("<br>") + "<br>A subscript picks a stored measurement. A superscript squares a value. A number in front multiplies.");
      } }, "Check")), cfb);
  const modeRow = choice(["Find the value", "Name the cell", "Subscript or power?"], (k) => {
    mode = k; pickedCell = null; clearMarks(tblBox); say(fb, "", ""); drawExprs();
    holder.replaceChildren(...(k === 0 ? [findBox, exprRow, fb] : k === 1 ? [h("p", { class: "q" }, "Click a cell in the table, then choose the expression that names it."), exprRow, fb] : [compBox]));
  });
  modeRow.firstChild.classList.add("on");
  tblBox.append(tbl());
  q.innerHTML = `What is the value of ${sb("x", 2)}? Which row and column is it in?`;
  drawExprs();
  holder.append(findBox, exprRow, fb);
  d.append(modeRow, tblBox, holder);
};

W["I4.2"] = (d) => {
  title(d, "Build a matching pair", "Choose an index i, then pick one flipper length and one body mass to build the pair (xᵢ, yᵢ).");
  const rows3 = P.slice(0, 3);
  let i = 3, px = null, py = null;
  const sel = h("select", { "aria-label": "Index i" }, ...[1, 2, 3].map((k) => h("option", { value: k, selected: k === 3 }, String(k))));
  const fb = fbox();
  const pairOut = h("p", { class: "eq", "aria-live": "polite" });
  const xs = h("div", { class: "row", role: "group", "aria-label": "Flipper lengths" }), ys = h("div", { class: "row", role: "group", "aria-label": "Body masses" });
  function draw() {
    xs.replaceChildren(h("span", { class: "muted" }, "x:"), ...rows3.map((r) => h("button", { type: "button", "aria-pressed": String(px === r.id), onclick: () => { px = r.id; draw(); } }, `${r.fl} mm (from ID ${r.id})`)));
    ys.replaceChildren(h("span", { class: "muted" }, "y:"), ...rows3.map((r) => h("button", { type: "button", "aria-pressed": String(py === r.id), onclick: () => { py = r.id; draw(); } }, `${r.m} g (from ID ${r.id})`)));
    pairOut.innerHTML = `(${px ? byId(px).fl : "?"}, ${py ? byId(py).m : "?"})` + (px && py ? ` = (${sb("x", px)}, ${sb("y", py)})` : "");
  }
  sel.onchange = () => { i = +sel.value; px = py = null; say(fb, "", ""); draw(); q.innerHTML = `When <i>i</i> = ${i}, which two measurements belong together?`; };
  const q = h("p", { class: "q", html: "When <i>i</i> = 3, which two measurements belong together?" });
  const build = h("div", {}, q, h("label", {}, "Index i =", sel), xs, ys, pairOut,
    h("div", { class: "row" }, h("button", { type: "button", class: "primary", onclick: () => {
      if (!px || !py) return say(fb, "bad", "Pick one flipper length and one body mass.");
      const r = byId(i);
      if (px === i && py === i) say(fb, "good", `Yes: (${sb("x", i)}, ${sb("y", i)}) = (${r.fl}, ${r.m}). Both measurements come from original observation ${i}, and the shared index guarantees it.`);
      else if (px === py) say(fb, "bad", `Both come from observation ${px}, so it is a real pair, but you asked for <i>i</i> = ${i}. That pair is (${r.fl}, ${r.m}).`);
      else say(fb, "bad", `This mixes observation ${px}'s flipper length with observation ${py}'s mass. Each number is real, but no penguin had this pair. (M4.2) For <i>i</i> = ${i} use (${r.fl}, ${r.m}).`);
    } }, "Check pair")), fb);
  // Mismatch mode.
  const cases = [[1, 3], [2, 2], [2, 1], [3, 3]];
  const list = h("div");
  function drawCases() {
    list.replaceChildren(...cases.map((c, k) => {
      const f = fbox();
      const row = h("div", { class: "panel" }, h("p", { class: "eq", html: `(${sb("x", c[0])}, ${sb("y", c[1])}) = (${byId(c[0]).fl}, ${byId(c[1]).m})` }));
      const judge = (same) => {
        const ok = (c[0] === c[1]) === same;
        if (c[0] === c[1]) say(f, ok ? "good" : "bad", ok ? `Yes, one observation: both subscripts are ${c[0]}.` : `Both subscripts are ${c[0]}, so both numbers come from original observation ${c[0]}.`);
        else {
          say(f, ok ? "good" : "bad", ok ? `Yes, mixed: the flipper length is from observation ${c[0]} and the mass from observation ${c[1]}.` : `Look at the subscripts: ${c[0]} and ${c[1]}. The numbers come from two different penguins. (M4.2)`);
          f.append(h("button", { type: "button", onclick: () => { cases[k] = [c[0], c[0]]; drawCases(); } }, `Repair: use ${sb("y", c[0]).replace(/<[^>]+>/g, "")}`));
        }
      };
      row.append(h("div", { class: "row" }, h("button", { type: "button", onclick: () => judge(true) }, "One observation"), h("button", { type: "button", onclick: () => judge(false) }, "Mixed up")), f);
      return row;
    }));
  }
  const spot = h("div", {}, h("p", { class: "q" }, "Is each pair from a single original observation?"), list, h("button", { type: "button", onclick: () => { cases.splice(0, 4, [1, 3], [2, 2], [2, 1], [3, 3]); drawCases(); } }, "Start again"));
  const holder = h("div", {}, build);
  const modes = choice(["Build a pair", "Spot the mismatch"], (k) => holder.replaceChildren(k ? spot : build));
  modes.firstChild.classList.add("on");
  d.append(modes, cellTable(["Original ID", "<i>x</i> flipper (mm)", "<i>y</i> mass (g)"], rows3.map((r) => ({ key: r.id, cells: [{ html: String(r.id) }, { html: String(r.fl) }, { html: String(r.m) }] }))), holder);
  draw(); drawCases();
};

W["I4.6"] = (d) => {
  title(d, "Rearrange records without losing them", "Choose a record to follow and an operation. Predict its new position, then apply.");
  const keys = { id: "original ID", bl: "bill length", bd: "bill depth", fl: "flipper length", m: "body mass" };
  const sortSel = h("select", { "aria-label": "Sort by" }, ...Object.entries(keys).map(([k, v]) => h("option", { value: k, selected: k === "fl" }, v)));
  const dirSel = h("select", { "aria-label": "Direction" }, h("option", { value: "1" }, "ascending"), h("option", { value: "-1" }, "descending"));
  const filtSel = h("select", { "aria-label": "Filter" }, h("option", { value: "all" }, "all eight records"), h("option", { value: "complete" }, "records with all four measurements"), h("option", { value: "big" }, "flipper length greater than 190 mm"));
  const follow = h("select", { "aria-label": "Record to follow" }, ...P.map((r) => h("option", { value: r.id, selected: r.id === 6 }, `ID ${r.id}`)));
  const pred = numIn({ "aria-label": "Predicted new position, or 0 if removed" });
  const fb = fbox();
  const summary = h("p", { "aria-live": "polite" });
  const tables = h("div", { class: "tables" });
  let view = P.slice(), wrong = false;
  function compute() {
    const k = sortSel.value, dir = +dirSel.value, f = filtSel.value;
    let v = P.filter((r) => f === "all" || (f === "complete" ? r.fl != null : r.fl != null && r.fl > 190));
    v = v.slice().sort((a, b) => {
      if (k === "id") return dir * (a.id - b.id);
      const A = a[k], B = b[k];
      if (A == null && B == null) return a.id - b.id;
      if (A == null) return 1;
      if (B == null) return -1;
      return A !== B ? dir * (A - B) : a.id - b.id;
    });
    return v;
  }
  function draw() {
    const sel = +follow.value;
    const rowsA = view.map((r, i) => ({ key: r.id, cells: [{ html: String(i + 1) }, { html: String(r.id) }, { html: cellv(r.fl) }, { html: cellv(r.m) }] }));
    const rowsB = view.map((r, i) => ({ key: r.id, cells: [{ html: String(i + 1) }, { html: String(r.id) }, { html: cellv(r.bl, 1) }, { html: cellv(r.bd, 1) }] }));
    if (wrong) {
      // Only the flipper column is sorted; the masses stay where they were.
      const fl = view.map((r) => r.fl).filter((x) => x != null).sort((a, b) => a - b);
      fl.push(null);
      rowsA.forEach((r, i) => { r.cells[2].html = cellv(fl[i]) + (fl[i] !== view[i].fl ? ' <span class="invented">≠</span>' : ""); });
    }
    tables.replaceChildren(
      h("div", {}, h("p", { class: "muted" }, "Flipper and mass"), cellTable(["Current position", "Original ID", "Flipper (mm)", "Mass (g)"], rowsA)),
      h("div", {}, h("p", { class: "muted" }, "Bill (same records)"), cellTable(["Current position", "Original ID", "Bill length (mm)", "Bill depth (mm)"], rowsB)));
    tables.querySelectorAll(`tr[data-row="${sel}"]`).forEach((tr) => tr.classList.add("cur"));
  }
  function apply() {
    const sel = +follow.value, a = readNum(pred);
    if (a == null) return say(fb, "bad", "Type your predicted position first (0 if you think the record will be removed).");
    const before = view.findIndex((r) => r.id === sel) + 1;
    wrong = false;
    view = compute();
    const after = view.findIndex((r) => r.id === sel) + 1;
    const r = byId(sel);
    const keep = r.m == null ? "its measurements are still missing" : `its mass is still ${r.m} g`;
    if (after === 0) {
      say(fb, close(a, 0) ? "good" : "bad", close(a, 0) ? `Yes, original ${sel} is filtered out of this view.` : `Original ${sel} does not pass this filter, so it leaves the view.`);
      summary.textContent = `Original observation ${sel} is not in this view. The remaining records keep their original IDs; nobody is renumbered.`;
    } else {
      say(fb, close(a, after) ? "good" : "bad", close(a, after) ? `Yes, position ${after}.` : close(a, sel) && after !== sel ? `The original ID never changes, but the position does: original ${sel} is now at position ${after}. (M4.6)` : `It is at position ${after}. Sorting puts missing values last and breaks ties by original ID.`);
      summary.textContent = `Original observation ${sel} moved from position ${before || "–"} to position ${after}. It is still original ID ${sel}, and ${keep}.`;
    }
    draw();
  }
  const reset = () => { view = P.slice(); wrong = false; sortSel.value = "fl"; dirSel.value = "1"; filtSel.value = "all"; say(fb, "", ""); summary.textContent = "Back in original order."; draw(); };
  d.append(
    h("div", { class: "row" }, h("label", {}, "Follow", follow), h("label", {}, "Sort by", sortSel, dirSel), h("label", {}, "Show", filtSel)),
    h("p", { class: "q" }, "Where will the record you follow end up? Type its new current position, or 0 if it will be removed."),
    h("div", { class: "row" }, h("label", {}, "New position", pred), h("button", { type: "button", class: "primary", onclick: apply }, "Apply"), h("button", { type: "button", onclick: reset }, "Reset to original order"),
      h("button", { type: "button", onclick: () => { reset(); wrong = true; draw(); summary.textContent = "Wrong way: only the flipper column was sorted. Each row marked ≠ now pairs a flipper length with another penguin's mass, so those rows are pairs no penguin had (M4.2)."; } }, "Sort one column only (wrong way)")),
    fb, summary, tables);
  draw();
};

// A scatter of flipper length against body mass.
function scatter(svg, o) {
  const G = grid({ ...o, svg, xl: "flipper length (mm)", yl: "body mass (g)", h: 270 });
  return G;
}

W["I4.4"] = (d) => {
  title(d, "What happens if missing becomes zero?", "Predict the four counts after the wrong replacement, then try it on a temporary copy.");
  let zeroed = false, full = false, predicted = false;
  const svg = svgBox(320, 270, "");
  const cnt = h("div", { class: "counters", "aria-live": "polite" });
  const tbox = h("div");
  const fb = fbox();
  const ins = ["original records", "records with all four genuine measurements", "records with four numbers in them", "plottable (flipper, mass) points"].map((l) => numIn({ "aria-label": `Predicted ${l}` }));
  let where = null;
  const toggle = h("button", { type: "button", disabled: true, onclick: () => { zeroed = !zeroed; draw(); } });
  const range = h("button", { type: "button", onclick: () => { full = !full; draw(); } });
  function draw() {
    const counts = [8, 7, zeroed ? 8 : 7, zeroed ? 8 : 7];
    cnt.replaceChildren(...["Original records", "Genuine complete records", "Records with four numbers", "Plottable points"].map((l, i) => h("div", {}, h("b", {}, String(counts[i])), l)));
    tbox.replaceChildren(cellTable(["Original ID", "Flipper (mm)", "Mass (g)", "Bill (mm)"], P.map((r) => ({ key: r.id, cells: [{ html: String(r.id) }, { html: r.fl == null ? (zeroed ? '<span class="invented">0 invented</span>' : cellv(null)) : String(r.fl) }, { html: r.m == null ? (zeroed ? '<span class="invented">0 invented</span>' : cellv(null)) : String(r.m) }, { html: r.bl == null ? (zeroed ? '<span class="invented">0, 0 invented</span>' : cellv(null)) : `${r.bl}, ${r.bd}` }] }))));
    const o = full ? { x0: 0, x1: 200, y0: 0, y1: 5000, xs: 25, ys: 500 } : { x0: 175, x1: 200, y0: 3000, y1: 5000, xs: 5, ys: 500 };
    const G = scatter(svg, o);
    for (const r of P) if (r.fl != null) dot(G, r.fl, r.m, "dot", full ? 4 : 5);
    if (zeroed && full) { G.svg.append(s("rect", { x: G.X(0) - 5, y: G.Y(0) - 5, width: 10, height: 10, class: "fake" })); G.svg.append(s("text", { x: G.X(0) + 10, y: G.Y(0) - 10, class: "plab" }, "invented (0, 0)")); }
    if (zeroed && !full) G.svg.append(s("text", { x: G.L + 8, y: G.Ht - G.B - 8, class: "plab" }, "invented (0, 0) is off this view ↙"));
    svg.setAttribute("aria-label", `Scatter plot, ${full ? "full range 0 to 200 mm and 0 to 5000 g" : "zoomed to 175 to 200 mm and 3000 to 5000 g"}. Seven genuine points${zeroed ? (full ? ", squeezed into the top right corner, and one invented point at (0, 0) in the bottom left corner" : "; the invented point at (0, 0) is outside this view") : ""}.`);
    toggle.textContent = zeroed ? "Undo: keep missing as missing" : "Demonstrate incorrect replacement of missing values with zero";
    range.textContent = full ? "Zoom to 175–200 mm" : "Show full range from 0";
  }
  const check = () => {
    const v = ins.map(readNum);
    if (v.some((x) => x == null) || where == null) return say(fb, "bad", "Predict all four counts and where the invented point goes.");
    predicted = true; toggle.disabled = false;
    const right = [8, 7, 8, 8];
    const wrongs = [];
    if (!close(v[0], 8)) wrongs.push("Original records stay 8: no record is added or removed.");
    if (!close(v[1], 7)) wrongs.push("Genuine complete records stay 7. Zeros typed in are not measurements. (M4.4)");
    if (!close(v[2], 8)) wrongs.push("Records with four numbers rise to 8, but the extra numbers are invented.");
    if (!close(v[3], 8)) wrongs.push("Plottable points rise to 8, because (0, 0) can now be drawn.");
    if (where !== 0) wrongs.push("The invented point lands at (0, 0), far from the real penguins.");
    say(fb, wrongs.length ? "bad" : "good", wrongs.length ? wrongs.join("<br>") + "<br>Now press the demonstration button to see it." : "All right. Press the demonstration button to see it happen.");
  };
  d.append(
    h("p", { class: "q" }, "If observation 4's missing values became zeros, what would the four counts be?"),
    h("div", { class: "row" }, ...ins.map((inp, i) => h("label", {}, ["Original records", "Genuine complete", "Four numbers", "Plottable points"][i], inp))),
    h("p", { class: "q" }, "Where would the extra flipper and mass point appear?"),
    choice(["At (0, 0)", "Among the other points", "Nowhere"], (i) => { where = i; }),
    h("button", { type: "button", class: "primary", onclick: check }, "Check prediction"), fb,
    h("div", { class: "row" }, toggle, range), cnt, svg, tbox,
    h("div", { class: "panel" }, h("p", { html: "<b>The whole file</b>: 344 original observations, of which 342 have all four measurements. The demonstration only changes a temporary copy of these eight rows, never the file. (M4.5)" })));
  draw();
};

W["I4.3"] = (d) => {
  title(d, "Link the table and the scatter plot", "Pick a record to light up its point, or click a point to find its record. No line joins the points.");
  const o = { x0: 175, x1: 200, y0: 3000, y1: 5000, xs: 5, ys: 500 };
  const svg = svgBox(320, 270, "");
  const read = h("p", { class: "eq", "aria-live": "polite" });
  const fb = fbox();
  let selected = [], unlocked = false, fake = null;
  const tbox = h("div");
  function choose(ids) {
    if (!unlocked) return say(fb, "bad", "Make the prediction above first.");
    selected = ids; fake = null; draw();
  }
  function draw() {
    const G = scatter(svg, o);
    const shared = selected.length === 2 && byId(selected[0]).fl != null && byId(selected[0]).fl === byId(selected[1]).fl;
    if (shared) { const x = byId(selected[0]).fl; G.svg.append(s("line", { x1: G.X(x), y1: G.T, x2: G.X(x), y2: G.Ht - G.B, class: "guide" })); }
    for (const r of P) {
      if (r.fl == null) continue;
      const on = selected.includes(r.id);
      const c = dot(G, r.fl, r.m, on ? "warm" : "dot", on ? 7 : 5, on ? `ID ${r.id}` : null, on && selected.length === 2 && r.id === selected[1] ? (G.X(r.fl) > G.Wd * 0.62 ? "left" : "right") : null);
      c.style.cursor = "pointer";
      c.addEventListener("click", () => choose([r.id]));
    }
    if (fake) {
      const [a, b] = fake;
      G.svg.append(s("rect", { x: G.X(byId(a).fl) - 6, y: G.Y(byId(b).m) - 6, width: 12, height: 12, class: "fake" }));
    }
    tbox.replaceChildren(cellTable(["Original ID", "<i>x</i> flipper (mm)", "<i>y</i> mass (g)", "Point"], P.map((r) => ({ key: r.id, cells: [
      { html: String(r.id), label: `Select original observation ${r.id}`, onclick: () => choose([r.id]) }, { html: cellv(r.fl), label: `Select original observation ${r.id}`, onclick: () => choose([r.id]) }, { html: cellv(r.m), label: `Select original observation ${r.id}`, onclick: () => choose([r.id]) },
      { html: r.fl == null ? "none" : unlocked || r.id !== 7 ? `(${r.fl}, ${r.m})` : "?" }] }))));
    tbox.querySelectorAll("tr").forEach((tr) => { if (selected.includes(+tr.dataset.row)) tr.classList.add("cur"); });
    const parts = selected.map((i) => { const r = byId(i); return r.fl == null ? `Original ${i}: no point. Its flipper length and mass are missing, so there is nothing to plot, and plotting it at zero would invent data (M4.4).` : `Original ${i}: (${sb("x", i)}, ${sb("y", i)}) = (${r.fl}, ${r.m}).`; });
    if (shared) { const [a, b] = selected.map(byId); parts.push(`Same flipper length ${a.fl} mm, different masses: ${a.m} g and ${b.m} g. Two separate points on one vertical line, so recorded mass is not a function of flipper length alone (M4.7, compare Lesson 2.2).`); }
    else if (selected.length === 2) { const [a, b] = selected.map(byId); parts.push(`Different flipper lengths: ${a.fl} and ${b.fl} mm. Observation ${a.m > b.m ? a.id : b.id} is higher because its mass is larger.`); }
    if (fake) { const [a, b] = fake; parts.push(a === b ? `Flipper and mass both from original ${a}: a genuine point.` : `(${byId(a).fl}, ${byId(b).m}) takes the flipper length of ${a} and the mass of ${b}. Each number is real, but no penguin was recorded with this pair (M4.2). It is drawn as a dashed square.`); }
    read.innerHTML = parts.join("<br>") || "Choose a record or a point.";
    svg.setAttribute("aria-label", `Scatter plot of seven penguins, flipper length 175 to 200 mm against mass 3000 to 5000 g.${selected.length ? " Highlighted: " + selected.map((i) => `ID ${i}`).join(" and ") + "." : ""}`);
  }
  const predict = h("div", {}, h("p", { class: "q" }, "Observation 7 has the same flipper length as observation 1 (181 mm) but a mass of 3625 g instead of 3750 g. Where will its point appear relative to observation 1's?"),
    choice(["Directly below it", "Directly above it", "On the same spot", "To the right of it"], (k) => {
      unlocked = true; selected = [1, 7];
      say(fb, k === 0 ? "good" : "bad", k === 0 ? "Yes: same horizontal coordinate 181, smaller vertical coordinate." : k === 2 ? "Same flipper length is only one coordinate. Different masses make two different points. One is directly above the other." : "Its horizontal coordinate is also 181, so it sits on the same vertical line. Its mass is smaller, so it is directly below.");
      draw();
    }));
  const presets = h("div", { class: "row" }, h("span", { class: "muted" }, "Compare:"), ...[[1, 7], [3, 8], [5, 6], [4]].map((p) => h("button", { type: "button", onclick: () => choose(p) }, p.length === 2 ? `${p[0]} and ${p[1]}` : `ID ${p[0]}`)));
  const fa = h("select", { "aria-label": "Flipper length from original ID" }, ...P.filter((r) => r.fl != null).map((r) => h("option", { value: r.id }, `x from ID ${r.id}`)));
  const fbm = h("select", { "aria-label": "Mass from original ID" }, ...P.filter((r) => r.fl != null).map((r) => h("option", { value: r.id, selected: r.id === 3 }, `y from ID ${r.id}`)));
  const fakeRow = h("div", { class: "row" }, h("span", { class: "muted" }, "Build a pair (wrong-way mode):"), fa, fbm, h("button", { type: "button", onclick: () => { if (!unlocked) return say(fb, "bad", "Make the prediction above first."); selected = []; fake = [+fa.value, +fbm.value]; draw(); } }, "Plot this pair"));
  d.append(predict, fb, presets, svg, read, fakeRow, tbox);
  draw();
};

W["I4.5"] = (d) => {
  title(d, "One observation, two mass values", "Circles are recorded masses yᵢ. Squares on the dashed line are model estimates f(xᵢ) = 50xᵢ − 5800.");
  const o = { x0: 175, x1: 200, y0: 2800, y1: 5000, xs: 5, ys: 200 };
  const svg = svgBox(320, 290, "");
  const revealed = new Set();
  let sel = [8], sortKey = "id";
  const fb = fbox(), out = h("p", { class: "eq", "aria-live": "polite" });
  const idSel = h("select", { "aria-label": "Original ID" }, ...P.map((r) => h("option", { value: r.id, selected: r.id === 8 }, `ID ${r.id}`)));
  const inp = numIn({ "aria-label": "Predicted model estimate in grams" });
  const tbox = h("div");
  const ask = h("p", { class: "q" });
  const yn = h("div");
  function draw() {
    const G = grid({ ...o, svg, xl: "flipper length (mm)", yl: "mass (g)", h: 290 });
    curve(G, fm, 175, 200, "line dashed");
    G.svg.append(s("text", { x: G.X(176), y: G.Y(fm(176)) - 8, class: "plab" }, "model f(x)"));
    for (const r of P) {
      if (r.fl == null) continue;
      const on = sel.includes(r.id);
      dot(G, r.fl, r.m, on ? "warm" : "dot", on ? 7 : 5, on ? `y${"₀₁₂₃₄₅₆₇₈"[r.id]}` : null);
      if (revealed.has(r.id)) {
        G.svg.append(s("rect", { x: G.X(r.fl) - 5, y: G.Y(fm(r.fl)) - 5, width: 10, height: 10, class: "est" }));
        if (on) G.svg.append(s("line", { x1: G.X(r.fl), y1: G.Y(r.m), x2: G.X(r.fl), y2: G.Y(fm(r.fl)), class: "guide" }));
      }
    }
    let rows = P.slice();
    const k = (r) => (sortKey === "id" ? r.id : sortKey === "m" ? r.m : revealed.has(r.id) && r.fl != null ? fm(r.fl) : null);
    if (sortKey !== "id") rows.sort((a, b) => (k(a) == null) - (k(b) == null) || k(a) - k(b) || a.id - b.id);
    tbox.replaceChildren(cellTable(["Original ID", "<i>x</i> (mm)", "<i>y</i> recorded (g)", "<i>f</i>(<i>x</i>) estimate (g)"], rows.map((r) => ({ key: r.id, cells: [{ html: String(r.id) }, { html: cellv(r.fl) }, { html: cellv(r.m) }, { html: r.fl == null ? "cannot calculate" : revealed.has(r.id) ? String(fm(r.fl)) : "?" }] }))));
    tbox.querySelectorAll("tr").forEach((tr) => { if (sel.includes(+tr.dataset.row)) tr.classList.add("cur"); });
    svg.setAttribute("aria-label", `Scatter of seven recorded masses with the model line. Selected: ${sel.map((i) => "ID " + i).join(" and ")}.`);
  }
  const explain = (i) => {
    const r = byId(i);
    if (r.fl == null) return `Original 4 has no recorded flipper length, so <i>f</i>(${sb("x", 4)}) cannot be calculated. Putting in 0 would give <i>f</i>(0) = ${M}5800 g, a nonsense estimate (M4.4).`;
    const e = fm(r.fl), diff = r.m - e;
    return `<i>f</i>(${sb("x", i)}) = 50 × ${r.fl} ${M} 5800 = ${e} g, while ${sb("y", i)} = ${r.m} g. The estimate is ${diff === 0 ? "equal to" : `${Math.abs(diff)} g ${diff > 0 ? "below" : "above"}`} the recorded mass.`;
  };
  function setOne(i) {
    sel = [i]; inp.value = ""; yn.replaceChildren(); say(fb, "", "");
    ask.innerHTML = byId(i).fl == null ? `What is <i>f</i>(${sb("x", 4)})?` : `Original ${i} has ${sb("x", i)} = ${byId(i).fl} mm and ${sb("y", i)} = ${byId(i).m} g. Predict <i>f</i>(${sb("x", i)}).`;
    out.innerHTML = revealed.has(i) || byId(i).fl == null ? explain(i) : "";
    draw();
  }
  idSel.onchange = () => setOne(+idSel.value);
  const check = () => {
    const i = sel[0], r = byId(i);
    if (r.fl == null) { const t = inp.value.trim().toLowerCase(); say(fb, /can|no|none|missing|undef/.test(t) ? "good" : "bad", explain(i)); return; }
    const a = readNum(inp);
    if (a == null) return say(fb, "bad", "Type a number, or for observation 4 write \"cannot\".");
    const e = fm(r.fl);
    revealed.add(i);
    if (close(a, e)) say(fb, "good", "Yes. " + explain(i));
    else if (close(a, r.m)) say(fb, "bad", `${r.m} g is the recorded mass ${sb("y", i)}. The model's output is calculated from ${sb("x", i)}, and it is a different number. (M4.8) ` + explain(i));
    else say(fb, "bad", explain(i));
    out.innerHTML = explain(i);
    draw();
  };
  const pairs = h("div", { class: "row" }, h("span", { class: "muted" }, "Compare:"), ...[[1, 7], [3, 8]].map(([a, b]) => h("button", { type: "button", onclick: () => {
    sel = [a, b]; say(fb, "", ""); out.innerHTML = "";
    ask.innerHTML = `${sb("x", a)} = ${sb("x", b)} = ${byId(a).fl} mm, but ${sb("y", a)} = ${byId(a).m} g and ${sb("y", b)} = ${byId(b).m} g. Will <i>f</i>(${sb("x", a)}) equal <i>f</i>(${sb("x", b)})?`;
    yn.replaceChildren(choice(["Yes, the same estimate", "No, different estimates"], (k) => {
      revealed.add(a); revealed.add(b);
      say(fb, k === 0 ? "good" : "bad", (k === 0 ? "Yes. " : "A function gives one output for each input. Equal inputs, equal outputs. ") + `<i>f</i>(${byId(a).fl}) = ${fm(byId(a).fl)} g for both, while their recorded masses stay different.`);
      out.innerHTML = explain(a) + "<br>" + explain(b);
      draw();
    }));
    draw();
  } }, `${a} and ${b}`)));
  const sortSel = h("select", { "aria-label": "Sort table by", onchange: (e) => { sortKey = e.target.value; draw(); } }, h("option", { value: "id" }, "original ID"), h("option", { value: "m" }, "recorded mass"), h("option", { value: "f" }, "model estimate"));
  d.append(h("div", { class: "row" }, h("label", {}, "Select", idSel)), ask, h("div", { class: "row" }, h("label", { html: "Estimate, g" }, inp), h("button", { type: "button", class: "primary", onclick: check }, "Check")), yn, fb, pairs, svg, out,
    h("div", { class: "row" }, h("label", {}, "Sort the table by", sortSel), h("span", { class: "muted" }, "Sorting moves rows, never changes the selected record or its estimate.")), tbox);
  setOne(8);
};

export { W };
