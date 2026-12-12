// @ts-nocheck
// The interactive parts of lesson 3. `mount.ts` loads this file only on that lesson's page.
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
const fmtM = (v) => num(v);
// A change triangle from (x1, y1) to (x2, y2).
function triangle(G, x1, y1, x2, y2) {
  const right = x2 >= x1 ? G.X(x2) < G.Wd - 70 : G.X(x2) < 70;
  G.svg.append(
    s("line", { x1: G.X(x1), y1: G.Y(y1), x2: G.X(x2), y2: G.Y(y1), stroke: "var(--accent)", "stroke-width": 3 }),
    s("line", { x1: G.X(x2), y1: G.Y(y1), x2: G.X(x2), y2: G.Y(y2), stroke: "var(--warm)", "stroke-width": 3 }),
    s("text", { x: (G.X(x1) + G.X(x2)) / 2, y: G.Y(y1) + (y2 >= y1 ? 16 : -7), "text-anchor": "middle", class: "plab" }, `across ${num(x2 - x1)}`),
    s("text", { x: G.X(x2) + (right ? 6 : -6), y: (G.Y(y1) + G.Y(y2)) / 2 + 4, "text-anchor": right ? "start" : "end", class: "plab" }, `up ${num(y2 - y1)}`));
}
const lineThrough = (G, m, b, o, cls = "line") => curve(G, (t) => m * t + b, o.x0, o.x1, cls);
// Clip a straight line to the box so it does not leave the axes.
function lineIn(G, m, b, o, cls = "line") {
  const pts = [];
  for (const x of [o.x0, o.x1]) { const y = m * x + b; if (y >= o.y0 - 1e-9 && y <= o.y1 + 1e-9) pts.push([x, y]); }
  if (m !== 0) for (const y of [o.y0, o.y1]) { const x = (y - b) / m; if (x > o.x0 && x < o.x1) pts.push([x, y]); }
  if (pts.length < 2) return;
  pts.sort((a, c) => a[0] - c[0]);
  const [p, q] = [pts[0], pts[pts.length - 1]];
  G.svg.append(s("line", { x1: G.X(p[0]), y1: G.Y(p[1]), x2: G.X(q[0]), y2: G.Y(q[1]), class: cls }));
}
const rule = (m, b, v = "x") => {
  const mm = m === 0 ? "" : m === 1 ? `<i>${v}</i>` : m === -1 ? `${M}<i>${v}</i>` : `${num(m)}<i>${v}</i>`;
  if (!mm) return num(b);
  return b === 0 ? mm : `${mm} ${b < 0 ? M : "+"} ${num(Math.abs(b))}`;
};

// Read a number or the word "undefined".
const readQ = (inp) => { const t = inp.value.trim().toLowerCase(); if (/^(undefined|undef|u|none|no slope)$/.test(t)) return "u"; const f = toF(t.replace(/−/g, "-")); return f ? fval(f) : null; };
const tableOf = (heads, rows) => h("table", { class: "wt2" }, h("thead", {}, h("tr", {}, ...heads.map((x) => h("th", {}, x)))), h("tbody", {}, ...rows.map((r) => h("tr", { class: r.cur ? "cur" : "" }, ...r.cells.map((c) => h("td", { html: String(c) }))))));
const par = (v) => (v < 0 ? "(" + num(v) + ")" : num(v));
const signed = (v) => (v > 0 ? "+" : "") + num(v);

W.story = (d) => {
  title(d, "The opening story", "Step through the six frames. Frame 4 stops for your prediction.");
  let at = 0, predicted = false, fx = 204;
  const svg = svgBox(320, 220, "");
  const cap = h("p", { class: "frame", "aria-live": "polite" });
  const extra = h("div");
  const back = h("button", { type: "button" }, "Back");
  const next = h("button", { type: "button", class: "primary" }, "Next");
  const count = h("span", { class: "muted" });
  const card = (x, y, w, lines, cls = "paper") => [s("rect", { x, y, width: w, height: 22 * lines.length + 16, rx: 8, class: cls }), ...lines.map((l, i) => s("text", { x: x + w / 2, y: y + 26 + i * 22, "text-anchor": "middle", style: i === 0 ? "font-weight:700" : "font-size:12px" }, l))];
  const numberLine = (y, a, b, from, to, unit, label) => {
    const X = (v) => 30 + ((v - a) / (b - a)) * 260;
    const g = [s("line", { x1: 30, y1: y, x2: 290, y2: y, class: "stroke" }), s("text", { x: 30, y: y - 30, style: "font-size:12px;font-weight:600" }, label)];
    const st = (b - a) / 10;
    for (let v = a; v <= b + 1e-9; v += st) g.push(s("line", { x1: X(v), y1: y - 4, x2: X(v), y2: y + 4, class: "stroke" }), s("text", { x: X(v), y: y + 17, "text-anchor": "middle", class: "tick" }, num(v)));
    g.push(s("circle", { cx: X(from), cy: y, r: 5, class: "dot" }));
    if (to !== from) g.push(s("line", { x1: X(from), y1: y - 10, x2: X(to), y2: y - 10, stroke: "var(--warm)", "stroke-width": 3 }), s("circle", { cx: X(to), cy: y, r: 6, class: "warm" }), s("text", { x: (X(from) + X(to)) / 2, y: y - 15, "text-anchor": "middle", class: "plab" }, `${signed(to - from)} ${unit}`));
    return g;
  };
  const frames = [
    ["Penguins can have different flipper lengths.", () => [181, 186, 195].flatMap((m, i) => [penguin(60 + i * 100, 80, 1.3), s("text", { x: 60 + i * 100, y: 140, "text-anchor": "middle", style: "font-size:15px;font-weight:600" }, `${m} mm`)]).concat([s("text", { x: 160, y: 185, "text-anchor": "middle", class: "tick" }, "recorded flipper lengths")])],
    ["We want a simple rule whose estimated mass changes with flipper length.", () => [penguin(60, 100, 1.4), s("text", { x: 60, y: 160, "text-anchor": "middle", style: "font-weight:600" }, "flipper: 186 mm"), s("path", { d: "M110 100 h30 l-8 -6 m8 6 l-8 6", class: "stroke" }), ...card(150, 70, 160, ["Estimated body mass", "?"], "acc")]],
    ["We use a reference length of 200 millimetres and a reference estimate of 4200 grams.", () => [...card(60, 50, 200, ["Reference point", "length 200 mm", "estimate 4200 g", "from our teaching model,", "not a recorded penguin"], "acc")]],
    ["Our rounded model increases the estimate by 50 grams for every additional millimetre.", () => [...numberLine(80, 195, 205, 200, 201, "mm", "Flipper length (model)"), ...numberLine(170, 3950, 4450, 4200, 4250, "g", "Estimated mass (model)")]],
    ["The estimated change in mass is 50 times the change in length from the reference.", () => [...numberLine(80, 190, 210, 200, fx, "mm", "Flipper length (model)"), ...numberLine(170, 3700, 4700, 4200, 4200 + 50 * (fx - 200), "g", "Estimated mass (model)")]],
    ["For flipper length x in millimetres, our estimate in grams is f(x) = 4200 + 50(x − 200).", () => {
      const o = { x0: 180, x1: 220, y0: 3000, y1: 5000, xs: 5, ys: 500, xl: "x, flipper length (mm)", yl: "f(x), estimate (g)", h: 220 };
      const G = grid({ ...o, svg: s("g") });
      curve(G, (t) => 4200 + 50 * (t - 200), 180, 220);
      dot(G, 200, 4200, "dot", 5, "reference (200, 4200)", "below");
      guides(G, fx, 4200 + 50 * (fx - 200), o);
      dot(G, fx, 4200 + 50 * (fx - 200), "warm", 7);
      return [G.svg];
    }],
  ];
  const cin = numIn({ "aria-label": "Predicted increase in grams" });
  const ein = numIn({ "aria-label": "Predicted new estimate in grams" });
  const pfb = fbox();
  const predict = h("div", {}, h("p", { class: "q" }, "Predict: if the flipper length is 204 millimetres instead of 200, how much should the estimate increase, and what is the new estimate?"),
    h("div", { class: "row" }, h("label", {}, "Increase, g", cin), h("label", {}, "New estimate, g", ein), h("button", { type: "button", onclick: () => {
      const c = readNum(cin), e = readNum(ein);
      if (c == null || e == null) return say(pfb, "bad", "Type both numbers first.");
      predicted = true;
      const steps = "200 → 201 → 202 → 203 → 204: four steps of 50 g, so +200 g, and 4200 + 200 = 4400 g.";
      if (close(c, 200) && close(e, 4400)) say(pfb, "good", `Yes. ${steps}`);
      else if (close(e, 200) || (close(c, 200) && !close(e, 4400))) say(pfb, "bad", `200 g is the change, not the estimate. The estimate starts from the reference: 4200 + 200 = 4400 g. ${steps}`);
      else if (close(c, 50) || close(e, 4250)) say(pfb, "bad", `50 g is one millimetre's worth. There are four extra millimetres here. ${steps}`);
      else say(pfb, "bad", steps);
      next.disabled = false;
    } }, "Check")), pfb);
  const sl5 = slider("Flipper length =", 190, 210, 1, fx, (v) => { fx = v; if (at >= 4) { svg.replaceChildren(...frames[at][1]()); out.innerHTML = at === 4 ? `Change in length: ${num(v)} − 200 = ${num(v - 200)} mm. Change in estimate: 50 × ${v - 200 < 0 ? "(" + num(v - 200) + ")" : num(v - 200)} = <b>${num(50 * (v - 200))}</b> g.` : `f(${num(v)}) = 4200 + 50(${num(v)} − 200) = 4200 + ${v - 200 < 0 ? "(" + num(50 * (v - 200)) + ")" : num(50 * (v - 200))} = <b>${num(4200 + 50 * (v - 200))}</b> g`; } });
  const out = h("p", { class: "eq", "aria-live": "polite" });
  function draw() {
    const [text, pic] = frames[at];
    svg.replaceChildren(...pic());
    svg.setAttribute("aria-label", `Frame ${at + 1}: ${text}`);
    cap.textContent = text;
    count.textContent = `Frame ${at + 1} of 6`;
    back.disabled = at === 0;
    next.disabled = at === 5 || (at === 3 && !predicted);
    extra.replaceChildren(...(at === 3 ? [predict] : at >= 4 ? [sl5, out, h("p", { class: "muted" }, at === 4 ? "Try a shorter flipper too: a negative change in length gives a negative change in the estimate." : "All values here are model estimates, not measurements.")] : at === 0 ? [h("p", { class: "muted" }, "Now try the retrieval opener below the story, then come back for frame 2.")] : []));
    if (at >= 4) sl5.set();
  }
  back.onclick = () => { at--; draw(); };
  next.onclick = () => { at++; draw(); };
  d.append(svg, cap, extra, h("div", { class: "row" }, back, next, h("button", { type: "button", onclick: () => { at = 0; draw(); } }, "Start again"), count));
  draw();
};

W["I3.1"] = (d) => {
  title(d, "Compare two changes", "Place A and B, predict the changes and their quotient, then reveal the change triangle.");
  const o = { x0: -6, x1: 6, y0: -12, y1: 12, xs: 1, ys: 2, xl: "x", yl: "y", h: 300 };
  const line = [[-4, -5], [-2, -2], [0, 1], [2, 4], [4, 7]];
  let A = [0, 0], B = [2, 6], revealed = false, lineMode = false, moving = "B";
  const hist = [];
  const svg = svgBox(320, 300, "");
  const f = {}; ["ax", "ay", "bx", "by"].forEach((k) => { f[k] = h("input", { type: "number", step: 1, min: k.endsWith("x") ? -6 : -12, max: k.endsWith("x") ? 6 : 12, "aria-label": { ax: "A, horizontal coordinate", ay: "A, vertical coordinate", bx: "B, horizontal coordinate", by: "B, vertical coordinate" }[k] }); });
  const pdx = numIn({ "aria-label": "Predicted horizontal change" }), pdy = numIn({ "aria-label": "Predicted vertical change" }), pq = numIn({ "aria-label": "Predicted quotient, or undefined" });
  const fb = fbox();
  const calc = h("p", { class: "eq", "aria-live": "polite" });
  const tbl = h("div");
  function draw() {
    const G = grid({ ...o, svg });
    if (lineMode) { lineIn(G, 1.5, 1, o, "line dashed"); line.forEach(([x, y]) => dot(G, x, y, "dot2", 4)); }
    const dx = B[0] - A[0], dy = B[1] - A[1];
    if (revealed && (dx || dy)) {
      if (dx && dy) G.svg.append(s("line", { x1: G.X(A[0]), y1: G.Y(A[1]), x2: G.X(B[0]), y2: G.Y(B[1]), class: "line" }));
      triangle(G, A[0], A[1], B[0], B[1]);
    }
    const side = (x, p) => (p === "left" && G.X(x) < 120 ? "right" : p === "right" && G.X(x) > 230 ? "left" : p);
    dot(G, A[0], A[1], "dot", 7, `A ${pair(...A)}`, side(A[0], A[0] < B[0] ? "left" : A[0] > B[0] ? "right" : null));
    dot(G, B[0], B[1], "warm", 7, `B ${pair(...B)}`, side(B[0], B[0] > A[0] ? "right" : B[0] < A[0] ? "left" : null));
    svg.setAttribute("aria-label", `A at ${pair(...A)}, B at ${pair(...B)}.` + (revealed ? ` From A to B: across ${num(dx)}, up ${num(dy)}.` : " Changes hidden until you predict."));
    for (const k of ["ax", "ay", "bx", "by"]) f[k].value = { ax: A[0], ay: A[1], bx: B[0], by: B[1] }[k];
    calc.innerHTML = revealed ? `Horizontal change ${num(B[0])} − ${A[0] < 0 ? "(" + num(A[0]) + ")" : num(A[0])} = <b>${num(dx)}</b>. Vertical change ${num(B[1])} − ${A[1] < 0 ? "(" + num(A[1]) + ")" : num(A[1])} = <b>${num(dy)}</b>. ` + (dx === 0 ? "Quotient: division by zero, so <b>undefined</b>." : `Quotient ${num(dy)} ÷ ${num(dx)} = <b>${num(dy / dx)}</b>.`) : "Changes hidden: predict first.";
    tbl.replaceChildren(hist.length ? tableOf(["From → to", "Across", "Up", "Up ÷ across"], hist.slice(-6).map((r) => ({ cells: r }))) : "");
  }
  const setPts = (a, b) => { A = a; B = b; revealed = false; [pdx, pdy, pq].forEach((x) => (x.value = "")); say(fb, "", ""); draw(); };
  for (const k of ["ax", "ay", "bx", "by"]) f[k].addEventListener("change", () => {
    const v = Math.round(+f[k].value);
    if (!Number.isFinite(v)) return;
    const lim = k.endsWith("x") ? 6 : 12, c = Math.max(-lim, Math.min(lim, v));
    const a = [...A], b = [...B];
    ({ ax: () => (a[0] = c), ay: () => (a[1] = c), bx: () => (b[0] = c), by: () => (b[1] = c) })[k]();
    setPts(a, b);
  });
  svg.addEventListener("click", (e) => {
    const r = svg.getBoundingClientRect(); if (!r.width) return;
    const px = ((e.clientX - r.left) / r.width) * 320, py = ((e.clientY - r.top) / r.height) * 300;
    const G = { X0: 44, W: 320 - 44 - 14, T: 26, H: 300 - 34 - 26 };
    const x = Math.round(o.x0 + ((px - G.X0) / G.W) * (o.x1 - o.x0)), y = Math.round(o.y1 - ((py - G.T) / G.H) * (o.y1 - o.y0));
    if (x < o.x0 || x > o.x1 || y < o.y0 || y > o.y1) return;
    moving === "A" ? setPts([x, y], B) : setPts(A, [x, y]);
  });
  const which = choice(["Click moves A", "Click moves B"], (i) => (moving = i ? "B" : "A"));
  which.children[1].classList.add("on");
  const check = h("button", { type: "button", class: "primary", onclick: () => {
    const a = readNum(pdx), b = readNum(pdy), q = readQ(pq);
    if (a == null || b == null || q == null) return say(fb, "bad", "Type all three predictions. For the quotient you may type “undefined”.");
    const dx = B[0] - A[0], dy = B[1] - A[1];
    if (dx === 0 && dy === 0) return say(fb, "bad", "A and B are the same point. Move one of them.");
    revealed = true;
    const Q = dx === 0 ? "u" : dy / dx;
    hist.push([`${pair(...A)} → ${pair(...B)}`, num(dx), num(dy), Q === "u" ? "undefined" : num(Q)]);
    draw();
    const changesOK = close(a, dx) && close(b, dy);
    const qOK = Q === "u" ? q === "u" : q !== "u" && close(q, Q);
    let msg;
    if (changesOK && qOK) msg = Q === "u" ? "Right: no horizontal change, so the quotient would divide by zero. It is undefined, not zero." : `Right: ${num(dy)} ÷ ${num(dx)} = ${num(Q)} vertical units per horizontal unit.${lineMode ? " Compare with the other pairs from this line in the table: same quotient. Checking examples is not a proof, though." : ""}`;
    else if (!changesOK && close(a, -dx) && close(b, -dy)) msg = `Your changes go from B to A. From A to B: across ${num(dx)}, up ${num(dy)}. (Going B to A reverses both, which gives the same quotient.)`;
    else if (!changesOK) msg = `From A to B, subtract A's coordinates from B's: across ${num(dx)}, up ${num(dy)}.`;
    else if (Q === "u") msg = "The horizontal change is 0, and division by zero is undefined. Type “undefined”.";
    else if (q !== "u" && close(q, dy) && Q !== dy) msg = `${num(dy)} is the vertical change alone. A rate compares it with the horizontal change: ${num(dy)} ÷ ${num(dx)} = ${num(Q)}.`;
    else if (q !== "u" && dy !== 0 && close(q, dx / dy)) msg = `That divides across by up. We want output change per input change: up ÷ across = ${Q === "u" ? "undefined" : num(Q)}. The units show it: litres per minute, not minutes per litre.`;
    else if (q === "u") msg = `The horizontal change is ${num(dx)}, not zero, so the quotient exists: ${num(Q)}.${dy === 0 ? " Zero up over a non-zero across gives 0." : ""}`;
    else msg = `The quotient is ${num(dy)} ÷ ${num(dx)} = ${num(Q)}.`;
    say(fb, changesOK && qOK ? "good" : "bad", msg);
  } }, "Reveal");
  const presets = h("div", { class: "row" }, h("span", { class: "muted" }, "Try:"),
    h("button", { type: "button", onclick: () => { lineMode = false; setPts([0, 0], [2, 6]); } }, "Start"),
    h("button", { type: "button", onclick: () => { lineMode = false; setPts([0, 0], [4, 6]); } }, "B to (4, 6)"),
    h("button", { type: "button", onclick: () => setPts(B, A) }, "Swap A and B"),
    h("button", { type: "button", onclick: () => { lineMode = false; setPts([-2, 3], [4, 3]); } }, "Horizontal pair"),
    h("button", { type: "button", onclick: () => { lineMode = false; setPts([2, -4], [2, 6]); } }, "Vertical pair"));
  const lsA = h("select", { "aria-label": "Point A on the line" }, ...line.map((p, i) => h("option", { value: i }, pair(...p))));
  const lsB = h("select", { "aria-label": "Point B on the line" }, ...line.map((p, i) => h("option", { value: i }, pair(...p))));
  lsB.value = 3;
  const lineRow = h("div", { class: "row" }, h("span", { class: "muted" }, "Straight-line mode:"), h("label", {}, "A", lsA), h("label", {}, "B", lsB), h("button", { type: "button", onclick: () => { lineMode = true; if (lsA.value === lsB.value) return say(fb, "bad", "Choose two different points."); setPts(line[+lsA.value], line[+lsB.value]); } }, "Use these"));
  d.append(svg, which, h("div", { class: "row" }, h("label", {}, "A: x", f.ax), h("label", {}, "y", f.ay), h("label", {}, "B: x", f.bx), h("label", {}, "y", f.by)), presets, lineRow,
    h("div", { class: "row" }, h("label", {}, "Across", pdx), h("label", {}, "Up", pdy), h("label", {}, "Up ÷ across", pq), check), calc, fb, tbl);
  draw();
};

W["I3.2"] = (d) => {
  title(d, "Change the slope", "The line always passes through (0, 2). Choose a slope, predict the output at x = 3, then reveal.");
  const o = { x0: -3, x1: 3, y0: -16, y1: 16, xs: 1, ys: 2, xl: "x", yl: "y", h: 320 };
  let m = 1.5, shown = null, prev = null;
  const svg = svgBox(320, 320, "");
  const pin = numIn({ "aria-label": "Predicted output at x = 3" });
  const fb = fbox(), out = h("p", { class: "eq", "aria-live": "polite" }), tbl = h("div");
  const xs = [-3, -1, 0, 1, 3];
  function draw() {
    const G = grid({ ...o, svg });
    if (prev != null) { lineIn(G, prev, 2, o, "line dashed"); }
    if (shown != null) {
      lineIn(G, shown, 2, o);
      triangle(G, 0, 2, 1, 2 + shown);
      dot(G, 3, 2 + 3 * shown, "warm", 6, pair(3, 2 + 3 * shown), "left");
    }
    dot(G, 0, 2, "dot", 6, "(0, 2)", "left");
    svg.setAttribute("aria-label", shown == null ? "The point (0, 2). The line is hidden until you predict." : `Line through (0, 2) with slope ${num(shown)}: it ${shown > 0 ? "rises" : shown < 0 ? "falls" : "is horizontal"}.` + (prev != null ? ` Dashed: the previous line, slope ${num(prev)}.` : ""));
    out.innerHTML = shown == null ? `Slope set to ${num(m)}. Line hidden.` : `Slope ${num(shown)}: one step right changes the output by ${signed(shown)}. The line ${shown > 0 ? "rises" : shown < 0 ? "falls" : "stays level"}.`;
    tbl.replaceChildren(shown == null ? "" : tableOf(["x", ...(prev != null ? [`slope ${num(prev)}`] : []), `slope ${num(shown)}`], xs.map((x) => ({ cur: x === 3, cells: [num(x), ...(prev != null ? [num(2 + prev * x)] : []), num(2 + shown * x)] }))));
  }
  const sl = slider("Slope, m =", -4, 4, 0.5, m, (v) => { m = v; if (shown !== m) { pin.value = ""; say(fb, "", ""); } draw(); });
  const go = h("button", { type: "button", class: "primary", onclick: () => {
    const v = readNum(pin);
    if (v == null) return say(fb, "bad", "Type your predicted output at x = 3.");
    if (shown != null && shown !== m) prev = shown;
    shown = m; draw();
    const y = 2 + 3 * m;
    if (close(v, y)) say(fb, "good", `Yes: start at 2 and change by ${num(m)} three times: 2 + 3 × ${m < 0 ? "(" + num(m) + ")" : num(m)} = ${num(y)}.${m < 0 && y > 0 ? " A falling line can still have positive outputs." : ""}`);
    else if (close(v, 3 * m)) say(fb, "bad", `${num(3 * m)} is the change from x = 0 to x = 3. The output started at 2, so it ends at 2 + ${par(3 * m)} = ${num(y)}.`);
    else if (close(v, 2 + m)) say(fb, "bad", `That is one step of ${num(m)}. From 0 to 3 is three steps: 2 + 3 × ${num(m)} = ${num(y)}.`);
    else say(fb, "bad", `The output at 3 is 2 + 3 × ${m < 0 ? "(" + num(m) + ")" : num(m)} = ${num(y)}.`);
  } }, "Reveal the line");
  const qfb = fbox();
  const q = h("div", {}, h("p", { class: "q" }, "Set the slope to 0 and reveal. Is the slope of that line zero or undefined?"), choice(["Zero", "Undefined"], (i) => say(qfb, i ? "bad" : "good", i ? "The vertical change is 0 while the horizontal change is 1: 0 ÷ 1 = 0. Undefined means dividing by zero, which happens for vertical lines, not horizontal ones." : "Right: 0 up for every 1 across is 0 ÷ 1 = 0. The line is horizontal.")), qfb);
  d.append(svg, sl, h("div", { class: "row" }, h("label", {}, "Predicted output at x = 3", pin), go), out, fb, tbl, q);
  sl.set();
};

W["I3.3"] = (d) => {
  title(d, "Move the line without changing its rate", "Slope stays 1.5. Choose a new intercept, predict how much every output changes, then reveal.");
  const o = { x0: -4, x1: 4, y0: -16, y1: 16, xs: 1, ys: 2, xl: "x", yl: "y", h: 320 };
  const m = 1.5;
  let b = -1, shown = -1, prev = null, obs = false;
  const svg = svgBox(320, 320, "");
  const pin = numIn({ "aria-label": "Predicted change in every output" });
  const fb = fbox(), tbl = h("div");
  const xs = [-4, 0, 4];
  function draw() {
    const G = grid({ ...o, svg });
    if (prev != null) { lineIn(G, m, prev, o, "line dashed"); triangle(G, 0, prev, 1, prev + m); }
    lineIn(G, m, shown, o);
    triangle(G, 0, shown, 1, shown + m);
    dot(G, 0, shown, "warm", 7, `(0, ${num(shown)})`, "left");
    if (obs) [2, 3, 4].forEach((x) => dot(G, x, m * x + shown, "dot2", 6, `${pair(x, m * x + shown)}`, "left"));
    svg.setAttribute("aria-label", `Line with slope 1.5 crossing the vertical axis at (0, ${num(shown)}).` + (prev != null ? ` Dashed: previous line through (0, ${num(prev)}).` : "") + (obs ? " Recorded points at x = 2, 3 and 4." : ""));
    tbl.replaceChildren(tableOf(["x", ...(prev != null ? [`b = ${num(prev)}`] : []), `b = ${num(shown)}`, ...(prev != null ? ["Change"] : [])], xs.map((x) => ({ cur: x === 0, cells: [num(x), ...(prev != null ? [num(m * x + prev)] : []), num(m * x + shown), ...(prev != null ? [signed(shown - prev)] : [])] }))));
  }
  const sl = slider("Intercept, b =", -6, 6, 1, b, (v) => { b = v; pin.value = ""; say(fb, "", b === shown ? "" : `New intercept chosen: ${num(b)}. Predict, then reveal.`); });
  const go = h("button", { type: "button", class: "primary", onclick: () => {
    if (b === shown) return say(fb, "bad", "Choose a different intercept first.");
    const v = readNum(pin);
    if (v == null) return say(fb, "bad", "Type your predicted change.");
    prev = shown; shown = b; draw();
    const c = shown - prev;
    if (close(v, c)) say(fb, "good", `Yes: every output changes by ${signed(c)}, and the slope is still 1.5. The line moved ${c > 0 ? "up" : "down"}; it did not turn.`);
    else if (close(v, -c)) say(fb, "bad", `Check the sign: new intercept minus old is ${num(shown)} − ${prev < 0 ? "(" + num(prev) + ")" : num(prev)} = ${signed(c)}.`);
    else say(fb, "bad", `Every output changes by the same amount as the intercept: ${signed(c)}. Look at the table. The one-unit triangles match, so the slope has not changed.`);
  } }, "Reveal");
  const preset = h("button", { type: "button", onclick: () => { sl.input.value = 3; sl.set(); } }, "Preset: −1 to 3");
  const ob = h("button", { type: "button", "aria-pressed": "false", onclick: () => { obs = !obs; ob.setAttribute("aria-pressed", obs); ob.classList.toggle("on", obs); draw(); } }, "Show recorded points at x = 2, 3, 4");
  const qfb = fbox();
  const q = h("div", {}, h("p", { class: "q" }, "With the recorded points showing: which is the intercept point?"), choice(["The first recorded point", "The point where x = 0"], (i) => say(qfb, i ? "good" : "bad", i ? `Right: (0, ${num(shown)}). The intercept belongs to input 0, even when no one recorded that input.` : `The first recorded point has x = 2. The intercept is the output at x = 0: (0, ${num(shown)}).`)), qfb);
  d.append(svg, sl, h("div", { class: "row" }, preset, h("label", {}, "Change in every output", pin), go), fb, tbl, h("div", { class: "row" }, ob), q);
  draw();
};

W["I3.4"] = (d) => {
  title(d, "Change the scale, not the slope", "Same line, two panels. Choose a scale for the right panel and predict before it redraws.");
  const P = [[0, 1], [2, 4]];
  let xs = 1, ys = 1, cur = { xs: 1, ys: 1 };
  const box = h("div", { class: "pair2" });
  const left = svgBox(300, 280, ""), right = svgBox(300, 280, "");
  box.append(left, right);
  const fb = fbox(), tbl = h("div");
  const panel = (svg, sc, name) => {
    const o = { x0: -4 * sc.xs, x1: 4 * sc.xs, y0: -4 * sc.ys, y1: 4 * sc.ys, xs: sc.xs, ys: sc.ys, xl: "x", yl: "y", w: 300, h: 280 };
    const G = grid({ ...o, svg });
    lineIn(G, 1.5, 1, o);
    const out = [];
    for (const [x, y] of P) { if (x >= o.x0 && x <= o.x1 && y >= o.y0 && y <= o.y1) dot(G, x, y, "warm", 6, pair(x, y), x > 0 ? "right" : "left"); else out.push(pair(x, y)); }
    if (out.length) svg.append(s("text", { x: 150, y: 40, "text-anchor": "middle", class: "plab" }, `${out.join(", ")} is out of view`));
    if (P.every(([x, y]) => x >= o.x0 && x <= o.x1 && y >= o.y0 && y <= o.y1)) triangle(G, 0, 1, 2, 4);
    svg.setAttribute("aria-label", `${name}: each horizontal mark ${num(sc.xs)}, each vertical mark ${num(sc.ys)}. Line through (0, 1) and (2, 4).${out.length ? " Out of view: " + out.join(", ") + "." : ""}`);
  };
  const steep = (sc) => (1.5 * sc.xs) / sc.ys; // screen rise per screen step, relative units
  function draw() {
    panel(left, { xs: 1, ys: 1 }, "Left panel");
    panel(right, cur, "Right panel");
    tbl.replaceChildren(tableOf(["Measure", "Left", "Right"], [
      { cells: ["Across per mark", "1", num(cur.xs)] }, { cells: ["Up per mark", "1", num(cur.ys)] },
      { cells: ["Visible x", "−4 to 4", `${num(-4 * cur.xs)} to ${num(4 * cur.xs)}`] }, { cells: ["Visible y", "−4 to 4", `${num(-4 * cur.ys)} to ${num(4 * cur.ys)}`] },
      { cells: ["Slope from coordinates", "1.5", "1.5"] }]));
  }
  const sx = h("select", { "aria-label": "Right panel: horizontal units per mark" }, ...[0.5, 1, 2].map((v) => h("option", { value: v }, num(v))));
  const sy = h("select", { "aria-label": "Right panel: vertical units per mark" }, ...[0.5, 1, 2, 4].map((v) => h("option", { value: v }, num(v))));
  sx.value = 1; sy.value = 2;
  let look = null;
  const looks = choice(["Look steeper", "Look flatter", "Look the same"], (i) => (look = i));
  const sin = numIn({ "aria-label": "Predicted slope in the right panel" });
  const go = h("button", { type: "button", class: "primary", onclick: () => {
    const v = readNum(sin);
    if (look == null || v == null) return say(fb, "bad", "Choose how the line will look and type the slope you predict.");
    const nx = +sx.value, ny = +sy.value;
    const r = steep({ xs: nx, ys: ny }) / steep(cur), truth = Math.abs(r - 1) < 1e-9 ? 2 : r > 1 ? 0 : 1;
    cur = { xs: nx, ys: ny }; draw();
    const words = ["steeper", "flatter", "the same"];
    let msg = `With ${num(nx)} across and ${num(ny)} up per mark, the right-hand line looks ${words[truth]}${truth === 2 ? "" : " than before"}.`;
    if (close(v, 1.5)) msg += " And the slope is still 1.5: the coordinates (0, 1) and (2, 4) did not change.";
    else msg += ` But the slope is still (4 − 1) ÷ (2 − 0) = 1.5. Only the drawing changed; judging slope by steepness is the trap here.`;
    say(fb, look === truth && close(v, 1.5) ? "good" : "bad", msg);
  } }, "Redraw the right panel");
  d.append(box, h("div", { class: "row" }, h("label", {}, "Right: across per mark", sx), h("label", {}, "up per mark", sy)), h("p", { class: "q" }, "Predict: the right-hand line will…"), looks, h("div", { class: "row" }, h("label", {}, "Its slope", sin), go), fb, tbl);
  draw();
};

W["I3.5"] = (d) => {
  title(d, "Construct a line through two points", "Predict the slope, then the intercept, then test your line against both target points.");
  const o = { x0: -6, x1: 6, y0: -30, y1: 30, xs: 1, ys: 5, xl: "x", yl: "y", h: 320 };
  let A = [-2, 4], B = [2, 10], cand = null, tri = false;
  const svg = svgBox(320, 320, "");
  const tf = ["ax", "ay", "bx", "by"].map((k) => h("input", { type: "number", step: 1, min: k.endsWith("x") ? -4 : -12, max: k.endsWith("x") ? 4 : 12, "aria-label": `Target ${k[0].toUpperCase()}, ${k.endsWith("x") ? "horizontal" : "vertical"} coordinate` }));
  const min = numIn({ "aria-label": "Slope m, a decimal or fraction" }), bin = numIn({ "aria-label": "Intercept b, a decimal or fraction" });
  const sfb = fbox(), fb = fbox(), tbl = h("div");
  function draw() {
    const G = grid({ ...o, svg });
    if (cand) {
      const inView = [o.x0, o.x1].every((x) => { const y = cand.m * x + cand.b; return y >= o.y0 && y <= o.y1; });
      lineIn(G, cand.m, cand.b, o, "line two");
      if (!inView) G.svg.append(s("text", { x: 300, y: 40, "text-anchor": "end", class: "plab" }, "part of the line is out of view"));
    }
    if (tri && A[0] !== B[0]) triangle(G, A[0], A[1], B[0], B[1]);
    dot(G, A[0], A[1], "dot", 7, `A ${pair(...A)}`, "left");
    dot(G, B[0], B[1], "dot", 7, `B ${pair(...B)}`, G.X(B[0]) > 240 ? "left" : "right");
    tf.forEach((t, i) => (t.value = [A[0], A[1], B[0], B[1]][i]));
    svg.setAttribute("aria-label", `Targets A ${pair(...A)} and B ${pair(...B)}.` + (cand ? ` Candidate line y = ${num(cand.m)}x + ${num(cand.b)}.` : ""));
    tbl.replaceChildren(cand ? tableOf(["Target", "Rule gives", "Needed", "On the line?"], [A, B].map((p, i) => { const y = cand.m * p[0] + cand.b; return { cells: [i ? "B" : "A", num(y), num(p[1]), close(y, p[1]) ? "yes" : "no"] }; })) : "");
  }
  const setT = (a, b) => { A = a; B = b; cand = null; tri = false; min.value = ""; bin.value = ""; say(sfb, "", ""); say(fb, "", ""); diag(); draw(); };
  const diag = () => {
    if (A[0] === B[0] && A[1] === B[1]) say(sfb, "info", "The two targets are the same point. One point does not decide both numbers: many lines pass through it.");
    else if (A[0] === B[0]) say(sfb, "info", "Same horizontal coordinate, different heights. No rule y = mx + b can give two outputs for one input, and the slope would divide by zero.");
  };
  tf.forEach((t, i) => t.addEventListener("change", () => { const v = Math.round(+t.value); if (!Number.isFinite(v)) return; const lim = i % 2 ? 12 : 4, c = Math.max(-lim, Math.min(lim, v)); const a = [...A], b = [...B]; [a, a, b, b][i][i % 2] = c; setT(a, b); }));
  const dx = () => B[0] - A[0], dy = () => B[1] - A[1];
  const chkS = h("button", { type: "button", onclick: () => {
    if (dx() === 0) return diag();
    const f = toF(min.value); if (!f) return say(sfb, "bad", "Type a slope, for example 1.5 or 3/2.");
    const v = fval(f), m = dy() / dx();
    tri = true; draw();
    if (close(v, m)) say(sfb, "good", `Yes: ${num(dy())} ÷ ${num(dx())} = ${num(m)}. Now use one point to find b.`);
    else if (close(v, dy())) say(sfb, "bad", `${num(dy())} is only the vertical change. Divide by the horizontal change ${num(dx())}: m = ${num(m)}.`);
    else if (dy() !== 0 && close(v, dx() / dy())) say(sfb, "bad", `That is across ÷ up. Slope is up ÷ across: ${num(dy())} ÷ ${num(dx())} = ${num(m)}.`);
    else say(sfb, "bad", `The change triangle shows ${num(dx())} across and ${num(dy())} up, so m = ${num(m)}.`);
  } }, "Check slope");
  const test = h("button", { type: "button", class: "primary", onclick: () => {
    const fm = toF(min.value), fbb = toF(bin.value);
    if (!fm || !fbb) return say(fb, "bad", "Type both a slope and an intercept.");
    cand = { m: fval(fm), b: fval(fbb) }; draw();
    const okA = close(cand.m * A[0] + cand.b, A[1]), okB = close(cand.m * B[0] + cand.b, B[1]);
    if (A[0] === B[0]) return say(fb, "bad", "No single rule can pass through both targets here. See the note above.");
    const m = dy() / dx(), b = A[1] - m * A[0];
    if (okA && okB) say(fb, "good", `Both targets are on y = ${rule(m, b)}. Two points with different inputs fix exactly this one rule.`);
    else if (close(cand.b, A[1]) && A[0] !== 0) say(fb, "bad", `${num(A[1])} is A's output, but A is at x = ${num(A[0])}, not 0. Substitute A: ${num(A[1])} = ${num(m)} × ${A[0] < 0 ? "(" + num(A[0]) + ")" : num(A[0])} + b, so b = ${num(b)}.`);
    else if (okA || okB) say(fb, "bad", `It passes through ${okA ? "A" : "B"} only. A line through one target is not the answer: it must reproduce both. Try m = ${num(m)}.`);
    else say(fb, "bad", `Neither target is on the line. Slope ${num(m)}, then substitute a point to get b = ${num(b)}.`);
  } }, "Test my line");
  const presets = h("div", { class: "row" }, h("span", { class: "muted" }, "Targets:"),
    h("button", { type: "button", onclick: () => setT([-2, 4], [2, 10]) }, "Start"),
    h("button", { type: "button", onclick: () => setT([-3, 11], [4, -10]) }, "Falling"),
    h("button", { type: "button", onclick: () => setT([3, 2], [3, 9]) }, "Same x"),
    h("button", { type: "button", onclick: () => setT([2, 6], [2, 6]) }, "Same point"));
  d.append(svg, h("div", { class: "row" }, h("label", {}, "A: x", tf[0]), h("label", {}, "y", tf[1]), h("label", {}, "B: x", tf[2]), h("label", {}, "y", tf[3])), presets,
    h("div", { class: "row" }, h("label", {}, "Slope m", min), chkS), sfb, h("div", { class: "row" }, h("label", {}, "Intercept b", bin), test), fb, tbl);
  draw();
};

W["I3.6"] = (d) => {
  title(d, "Compare the model with actual penguins", "Choose a recorded penguin, predict the model's estimate, then compare it with what was measured.");
  const obs = [[181, 3750], [186, 3800], [195, 3250], [193, 3450], [190, 3650]];
  const f = (x) => 50 * x - 5800;
  let k = 0, revealed = new Set(), form = 0, mode = 0, cx = 200, ext = false, extAsked = false;
  const svg = svgBox(320, 300, "");
  const pin = numIn({ "aria-label": "Predicted model estimate in grams" });
  const fb = fbox(), calc = h("p", { class: "eq", "aria-live": "polite" }), tbl = h("div"), ctrl = h("div");
  const fcalc = (x) => form === 0 ? `f(${x}) = 4200 + 50(${x} − 200) = 4200 + ${x < 200 ? "(" + num(50 * (x - 200)) + ")" : num(50 * (x - 200))} = <b>${num(f(x))}</b> g` : `f(${x}) = 50 × ${x} − 5800 = ${num(50 * x)} − 5800 = <b>${num(f(x))}</b> g`;
  function draw() {
    const o = mode === 1 && ext ? { x0: 0, x1: 220, y0: -6000, y1: 6000, xs: 20, ys: 1000, xl: "flipper length (mm)", yl: "mass (g)", h: 300 } : { x0: 175, x1: 205, y0: 2800, y1: 4600, xs: 5, ys: 200, xl: "flipper length (mm)", yl: "mass (g)", h: 300 };
    const G = grid({ ...o, svg });
    lineIn(G, 50, -5800, o, "line dashed");
    G.svg.append(s("text", { x: G.X(o.x1) - 4, y: G.Y(f(o.x1)) + (ext && mode === 1 ? 16 : -8), "text-anchor": "end", class: "plab" }, "model"));
    if (mode === 0) {
      obs.forEach(([x, y], i) => dot(G, x, y, i === k ? "warm" : "dot", i === k ? 7 : 5));
      for (const i of revealed) { const [x, y] = obs[i]; G.svg.append(s("line", { x1: G.X(x), y1: G.Y(y), x2: G.X(x), y2: G.Y(f(x)), class: "guide" }), s("rect", { x: G.X(x) - 5, y: G.Y(f(x)) - 5, width: 10, height: 10, class: "dot2" })); }
      const [x, y] = obs[k];
      svg.setAttribute("aria-label", `Five recorded penguins as circles; the model as a dashed line. Selected: ${x} mm, observed ${y} g.` + (revealed.has(k) ? ` Model estimate ${f(x)} g, shown as a square.` : ""));
    } else {
      if (cx >= o.x0 && cx <= o.x1) { guides(G, cx, f(cx), o); G.svg.append(s("rect", { x: G.X(cx) - 6, y: G.Y(f(cx)) - 6, width: 12, height: 12, class: "warm" })); }
      if (ext) { G.svg.append(s("rect", { x: G.X(175), y: G.T, width: G.X(205) - G.X(175), height: G.Ht - G.B - G.T, fill: "var(--accent)", opacity: 0.12 }), s("text", { x: G.X(176), y: G.T + 14, "text-anchor": "end", class: "plab" }, "observed range")); dot(G, 0, -5800, "dot", 5, "(0, −5800)", "right"); }
      svg.setAttribute("aria-label", `Constructed input ${cx} mm: model estimate ${num(f(cx))} g.` + (ext ? " Extended view from 0 to 220 mm." : ""));
    }
    tbl.replaceChildren(mode === 0 && revealed.size ? tableOf(["Flipper (mm)", "Observed (g)", "Model (g)", "Model is"], obs.filter((_, i) => revealed.has(i)).map(([x, y]) => ({ cur: x === obs[k][0], cells: [x, y, f(x), f(x) > y ? `${f(x) - y} above` : `${y - f(x)} below`] }))) : "");
  }
  const pickObs = h("div", { class: "row" }, h("span", { class: "muted" }, "Penguin:"), ...obs.map(([x], i) => h("button", { type: "button", onclick: (e) => { k = i; [...pickObs.querySelectorAll("button")].forEach((b) => b.classList.remove("on")); e.currentTarget.classList.add("on"); pin.value = ""; say(fb, "", ""); calc.innerHTML = revealed.has(i) ? fcalc(x) : `${x} mm, observed ${obs[i][1]} g. Estimate hidden.`; draw(); } }, `${x} mm`)));
  pickObs.querySelector("button").classList.add("on");
  const go = h("button", { type: "button", class: "primary", onclick: () => {
    const v = readNum(pin);
    if (v == null) return say(fb, "bad", "Type your predicted estimate in grams.");
    const [x, y] = obs[k], e = f(x);
    revealed.add(k); calc.innerHTML = fcalc(x); draw();
    const gap = e > y ? `${e - y} g above` : `${y - e} g below`;
    if (close(v, e)) say(fb, "good", `Right: the model gives ${e} g, which is ${gap} the measured ${y} g. The arithmetic is exact; the estimate still misses this penguin.`);
    else if (close(v, y)) say(fb, "bad", `${y} g is what was measured. The model's calculation gives ${e} g, ${gap} it. A correct calculation need not reproduce an observation.`);
    else say(fb, "bad", `The model gives ${e} g (${gap} the measured ${y} g). ${fcalc(x).replace(/<\/?b>/g, "")}.`);
  } }, "Reveal the estimate");
  const forms = choice(["Reference form", "Slope-intercept form"], (i) => { form = i; if (mode === 0 && revealed.has(k)) calc.innerHTML = fcalc(obs[k][0]); if (mode === 1) sl.set(); });
  forms.children[0].classList.add("on");
  const efb = fbox();
  const sl = slider("Constructed input, mm =", 175, 205, 1, cx, (v) => { cx = v; calc.innerHTML = fcalc(v) + ` <span class="muted">(a model estimate, not a recorded penguin${v < 175 || v > 205 ? "; outside the observed range" : ""})</span>`; draw(); });
  const extQ = h("div", {}, h("p", { class: "q" }, "Before you extend the graph to 0 mm: will the model's output at 0 describe a possible penguin?"),
    choice(["Yes", "No"], (i) => { extAsked = true; say(efb, i ? "good" : "bad", i ? "Right. The model gives −5800 g there: a valid calculation, not a possible mass." : "The model gives 50 × 0 − 5800 = −5800 g. No penguin has a negative mass: the rule was never meant for 0 mm."); extBtn.disabled = false; }), efb);
  const extBtn = h("button", { type: "button", disabled: true, "aria-pressed": "false", onclick: () => {
    ext = !ext; extBtn.setAttribute("aria-pressed", ext); extBtn.classList.toggle("on", ext);
    sl.input.min = ext ? 0 : 175; sl.input.max = ext ? 220 : 205; sl.input.step = ext ? 5 : 1;
    if (!ext) { sl.input.value = Math.min(205, Math.max(175, cx)); } sl.set();
  } }, "Extended view, 0 to 220 mm");
  const modes = choice(["Recorded penguins", "Constructed inputs"], (i) => { mode = i; ctrl.replaceChildren(...(i ? [sl, extQ, h("div", { class: "row" }, extBtn)] : [pickObs, h("div", { class: "row" }, h("label", {}, "Predicted estimate, g", pin), go)])); if (i) sl.set(); else calc.innerHTML = revealed.has(k) ? fcalc(obs[k][0]) : `${obs[k][0]} mm, observed ${obs[k][1]} g. Estimate hidden.`; draw(); });
  modes.children[0].classList.add("on");
  ctrl.append(pickObs, h("div", { class: "row" }, h("label", {}, "Predicted estimate, g", pin), go));
  calc.innerHTML = `181 mm, observed 3750 g. Estimate hidden.`;
  d.append(modes, svg, h("p", { class: "muted" }, "Circles: measured penguins. Dashed line: the rounded model f(x) = 50x − 5800. Squares: model estimates."), ctrl, forms, calc, fb, tbl);
  draw();
};

W.rate = (d) => {
  title(d, "The constant-rate machine", "Output 8 at input 0, and 2.5 more for every unit of input. Move the input and watch the change.");
  const o = { x0: -4, x1: 4, y0: -4, y1: 20, xs: 1, ys: 4, xl: "input", yl: "output", h: 260 };
  const svg = svgBox(320, 260, "");
  const out = h("p", { class: "eq", "aria-live": "polite" });
  d.append(svg, slider("Input =", -4, 4, 0.5, 3, (x) => {
    const G = grid({ ...o, svg });
    lineIn(G, 2.5, 8, o, "line dashed");
    dot(G, 0, 8, "dot", 6, "(0, 8)", "left");
    if (x !== 0) triangle(G, 0, 8, x, 8 + 2.5 * x);
    dot(G, x, 8 + 2.5 * x, "warm", 7);
    out.innerHTML = `Input change ${num(x)} − 0 = ${num(x)}. Output change 2.5 × ${x < 0 ? "(" + num(x) + ")" : num(x)} = ${num(2.5 * x)}. Output 8 + ${x < 0 ? "(" + num(2.5 * x) + ")" : num(2.5 * x)} = <b>${num(8 + 2.5 * x)}</b>.`;
    svg.setAttribute("aria-label", out.textContent);
  }), out);
  d.querySelector("input").dispatchEvent(new Event("input"));
};

W.tank = (d) => {
  title(d, "The draining tank", "The rule y = −8x + 110 against what the tank can actually do. Move the time.");
  const o = { x0: 0, x1: 17, y0: -30, y1: 120, xs: 1, ys: 10, xl: "Elapsed time (minutes)", yl: "Water remaining (litres)", h: 320 };
  let t = 9, extend = false;
  const svg = svgBox(320, 320, "");
  const out = h("p", { class: "eq", "aria-live": "polite" });
  function draw() {
    const G = grid({ ...o, svg });
    G.svg.append(s("line", { x1: G.X(0), y1: G.Y(110), x2: G.X(13.75), y2: G.Y(0), class: "line" }));
    G.svg.append(s("line", { x1: G.X(13.75), y1: G.Y(0), x2: G.X(17), y2: G.Y(0), class: "line two" }));
    if (extend) G.svg.append(s("line", { x1: G.X(13.75), y1: G.Y(0), x2: G.X(17), y2: G.Y(-8 * 17 + 110), class: "line bad" }), s("text", { x: G.X(16.8), y: G.Y(-26), "text-anchor": "end", class: "plab" }, "mathematical extension"));
    dot(G, 3, 86, "dot", 6, "(3, 86)"); dot(G, 7, 54, "dot", 6, "(7, 54)"); dot(G, 0, 110, "dot2", 6, "(0, 110)", "right"); dot(G, 13.75, 0, "dot2", 6, "(13.75, 0)", "below");
    const y = -8 * t + 110, real = Math.max(0, y);
    guides(G, t, real, o);
    dot(G, t, real, "warm", 7);
    out.innerHTML = `Rule: −8 × ${num(t)} + 110 = <b>${num(y)}</b> litres. Tank: <b>${num(real)}</b> litres.` + (y < 0 ? " The rule gives a negative volume; the empty tank stays at 0." : "");
    svg.setAttribute("aria-label", `Recorded (3, 86) and (7, 54), intercept (0, 110), empty at (13.75, 0). At ${num(t)} minutes: ${out.textContent}`);
  }
  const eb = h("button", { type: "button", "aria-pressed": "false", onclick: () => { extend = !extend; eb.setAttribute("aria-pressed", extend); eb.classList.toggle("on", extend); draw(); } }, "Show the rule after 13.75 minutes");
  d.append(svg, slider("Elapsed time, minutes =", 0, 17, 0.25, t, (v) => { t = v; draw(); }), out, h("div", { class: "row" }, eb), h("p", { class: "muted" }, "Teal: the rule where it fits. Orange: the empty tank. Dashed red: the rule extended where it no longer describes the tank."));
  draw();
};

export { W };
