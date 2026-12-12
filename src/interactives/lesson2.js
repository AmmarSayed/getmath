// @ts-nocheck
// The interactive parts of lesson 2. `mount.ts` loads this file only on that lesson's page.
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

W.story = (d) => {
  title(d, "The opening story", "Step through the six frames. Frame 3 stops for your prediction.");
  const kg = [3.75, 3.8, 3.25];
  let at = 0, predicted = false;
  const svg = svgBox(320, 220, "");
  const cap = h("p", { class: "frame", "aria-live": "polite" });
  const extra = h("div");
  const back = h("button", { type: "button" }, "Back");
  const next = h("button", { type: "button", class: "primary" }, "Next");
  const count = h("span", { class: "muted" });
  const machine = (x, y, label) => [s("rect", { x, y, width: 120, height: 64, rx: 10, class: "acc" }),
    s("text", { x: x + 60, y: y + 26, "text-anchor": "middle", style: "fill:var(--accent-ink);font-weight:700" }, label || "conversion machine"),
    s("text", { x: x + 60, y: y + 48, "text-anchor": "middle", style: "fill:var(--accent-ink);font-size:16px;font-weight:700" }, "× 1000")];
  let fx = 3.75;
  const frames = [
    ["A researcher wants to convert several penguins' masses from kilograms to grams.", () => kg.flatMap((m, i) => [penguin(60 + i * 100, 80, 1.3), s("text", { x: 60 + i * 100, y: 140, "text-anchor": "middle", style: "font-size:15px;font-weight:600" }, `${num(m)} kg`)])],
    ["Each conversion uses the same calculation.", () => kg.flatMap((m, i) => [s("rect", { x: 10 + i * 104, y: 50, width: 96, height: 100, rx: 8, class: "paper" }), s("text", { x: 58 + i * 104, y: 85, "text-anchor": "middle" }, `${num(m)} kg`), s("text", { x: 58 + i * 104, y: 110, "text-anchor": "middle", style: "font-weight:700" }, "× 1000"), s("text", { x: 58 + i * 104, y: 135, "text-anchor": "middle" }, "= ? g")])],
    ["We multiply the input mass by 1000 to obtain the output mass.", () => [s("text", { x: 40, y: 110, "text-anchor": "middle", style: "font-size:15px" }, "input"), s("text", { x: 40, y: 130, "text-anchor": "middle" }, "kg"), s("path", { d: "M70 112 h24 l-8 -6 m8 6 l-8 6", class: "stroke" }), ...machine(100, 80), s("path", { d: "M226 112 h24 l-8 -6 m8 6 l-8 6", class: "stroke" }), s("text", { x: 285, y: 110, "text-anchor": "middle", style: "font-size:15px" }, "output"), s("text", { x: 285, y: 130, "text-anchor": "middle" }, "g")]],
    ["We can organise the inputs and outputs in a table.", () => {
      const g = [s("rect", { x: 60, y: 30, width: 200, height: 150, rx: 8, class: "paper" }), s("text", { x: 110, y: 58, "text-anchor": "middle", style: "font-weight:700" }, "Input (kg)"), s("text", { x: 210, y: 58, "text-anchor": "middle", style: "font-weight:700" }, "Output (g)"), s("line", { x1: 160, y1: 40, x2: 160, y2: 170, stroke: "var(--line)" }), s("line", { x1: 70, y1: 68, x2: 250, y2: 68, stroke: "var(--line)" })];
      kg.forEach((m, i) => g.push(s("text", { x: 110, y: 98 + i * 30, "text-anchor": "middle" }, num(m)), s("text", { x: 210, y: 98 + i * 30, "text-anchor": "middle" }, num(1000 * m))));
      return g;
    }],
    ["Plotting those pairs makes the conversion relationship visible.", () => {
      const G = grid({ svg: s("g"), x0: 3, x1: 4, y0: 3000, y1: 4000, xs: 0.25, ys: 250, xl: "Mass in kilograms", yl: "Mass in grams", h: 220 });
      kg.forEach((m) => dot(G, m, 1000 * m, "dot", 6, pair(m, 1000 * m), m === 3.75 ? "below" : m === 3.8 ? "left" : "right"));
      return [G.svg];
    }],
    ["Calling the input x and the conversion rule f, we write f(x) = 1000x.", () => {
      const G = grid({ svg: s("g"), x0: 0, x1: 6, y0: 0, y1: 6000, xs: 1, ys: 1000, xl: "x, mass in kg", yl: "f(x), mass in g", h: 220 });
      curve(G, (x) => 1000 * x, 0, 6);
      guides(G, fx, 1000 * fx, { x0: 0, x1: 6, y0: 0, y1: 6000 });
      dot(G, fx, 1000 * fx, "warm", 7);
      return [G.svg];
    }],
  ];
  const pin = numIn({ "aria-label": "Your predicted output in grams" });
  const pfb = fbox();
  const predict = h("div", {}, h("p", { class: "q" }, "Predict: if we give the machine 3.75 kilograms, what mass in grams comes out?"),
    h("div", { class: "row" }, h("label", {}, "Output, g", pin), h("button", { type: "button", onclick: () => {
      const v = readNum(pin);
      if (v == null) return say(pfb, "bad", "Type a number first.");
      predicted = true;
      if (close(v, 3750)) say(pfb, "good", "Yes: 3.75 × 1000 = 3750 grams. And the next penguin needs no new instruction: the machine still multiplies by 1000, only the input changes.");
      else if (close(v, 0.00375)) say(pfb, "bad", "That divides by 1000, which goes from grams to kilograms. Kilograms to grams multiplies: 3.75 × 1000 = 3750 grams. (Lesson 1.7 has the two directions.)");
      else say(pfb, "bad", `Not quite: 3.75 × 1000 = 3750 grams. The same instruction then works for 3.8 and 3.25 kg too.`);
      draw();
    } }, "Check")), pfb);
  const sl = slider("Input x, kilograms =", 0, 6, 0.05, fx, (v) => { fx = v; if (at === 5) { svg.replaceChildren(...frames[5][1]()); out6.innerHTML = `f(${num(v)}) = 1000 × ${num(v)} = <b>${num(1000 * v)}</b> grams`; } });
  const out6 = h("p", { class: "eq", "aria-live": "polite" });
  function draw() {
    const [text, pic] = frames[at];
    svg.replaceChildren(...pic());
    svg.setAttribute("aria-label", `Frame ${at + 1}: ${text}`);
    cap.textContent = text;
    count.textContent = `Frame ${at + 1} of 6`;
    back.disabled = at === 0;
    next.disabled = at === 5 || (at === 2 && !predicted);
    extra.replaceChildren(...(at === 2 ? [predict] : at === 5 ? [sl, out6, h("p", { class: "muted" }, "Move the slider: one rule, any input. f names the rule; f(x) is its output for input x.")] : []));
    if (at === 5) sl.set();
  }
  back.onclick = () => { at--; draw(); };
  next.onclick = () => { at++; draw(); };
  d.append(svg, cap, extra, h("div", { class: "row" }, back, next, h("button", { type: "button", onclick: () => { at = 0; draw(); } }, "Start again"), count));
  draw();
};

W["I2.1"] = (d) => {
  title(d, "One machine, many inputs", "Choose an input, predict the output, then reveal it. The output stays hidden until you predict.");
  let x = 3, revealed = false;
  const hist = h("ol", { class: "hist" });
  const xin = numIn({ "aria-label": "Input mass in kilograms", value: "3" });
  const pin = numIn({ "aria-label": "Your predicted output in grams" });
  const out = h("div", { class: "big", "aria-live": "polite" });
  const fb = fbox();
  const svg = svgBox(320, 120, "The conversion machine");
  const sl = h("input", { type: "range", min: 0, max: 6, step: 0.25, value: 3, "aria-label": "Input mass in kilograms" });
  function draw() {
    svg.replaceChildren(
      s("rect", { x: 6, y: 34, width: 76, height: 52, rx: 8, class: "paper" }), s("text", { x: 44, y: 58, "text-anchor": "middle", style: "font-weight:700;font-size:16px" }, num(x)), s("text", { x: 44, y: 76, "text-anchor": "middle" }, "kg"),
      s("path", { d: "M86 60 h18 l-7 -5 m7 5 l-7 5", class: "stroke" }),
      s("rect", { x: 108, y: 24, width: 104, height: 72, rx: 10, class: "acc" }), s("text", { x: 160, y: 54, "text-anchor": "middle", style: "fill:var(--accent-ink);font-weight:700" }, "rule"), s("text", { x: 160, y: 78, "text-anchor": "middle", style: "fill:var(--accent-ink);font-weight:700;font-size:17px" }, "× 1000"),
      s("path", { d: "M216 60 h18 l-7 -5 m7 5 l-7 5", class: "stroke" }),
      s("rect", { x: 238, y: 34, width: 76, height: 52, rx: 8, class: "paper" }), s("text", { x: 276, y: 58, "text-anchor": "middle", style: "font-weight:700;font-size:16px" }, revealed ? num(1000 * x) : "?"), s("text", { x: 276, y: 76, "text-anchor": "middle" }, "g"));
    out.innerHTML = revealed ? `${num(x)} × 1000 = ${num(1000 * x)} grams` : "Output hidden: predict first";
  }
  function setX(v) { x = Math.round(v * 1e6) / 1e6; revealed = false; pin.value = ""; say(fb, "", ""); draw(); }
  sl.addEventListener("input", () => { xin.value = sl.value; setX(+sl.value); });
  xin.addEventListener("change", () => { const v = readNum(xin); if (v == null || v < 0 || v > 6) return say(fb, "bad", "Choose a mass from 0 to 6 kilograms."); sl.value = v; setX(v); });
  const quick = h("div", { class: "row" }, h("span", { class: "muted" }, "Penguins:"), ...[3.75, 3.8, 3.25].map((m) => h("button", { type: "button", onclick: () => { xin.value = m; sl.value = m; setX(m); } }, `${num(m)} kg`)));
  const check = h("button", { type: "button", class: "primary", onclick: () => {
    const v = readNum(pin);
    if (v == null) return say(fb, "bad", "Type your predicted output first.");
    revealed = true; draw();
    const y = 1000 * x;
    if (close(v, y)) say(fb, "good", `Right. The input changed, the output changed, and the instruction stayed “× 1000”.`);
    else if (close(v, x / 1000)) say(fb, "bad", `That divides by 1000. Kilograms to grams multiplies: ${num(x)} × 1000 = ${num(y)}. Dividing would be the other direction.`);
    else say(fb, "bad", `The machine gives ${num(y)}. Check the multiplication by 1000: move the decimal point three places to the right.`);
    hist.append(h("li", {}, `${num(x)} kg → × 1000 → ${num(y)} g` + (close(v, y) ? "  ✓" : "")));
  } }, "Reveal the output");
  const qfb = fbox();
  const q2 = h("div", {}, h("p", { class: "q" }, "When the input changes from 3 kg to 4 kg, what must change?"),
    choice(["The instruction", "The input and output only"], (i) => say(qfb, i ? "good" : "bad", i ? "Yes. One rule serves every input. That is what makes it reusable." : "Try 3 and then 4 above: the machine still says × 1000. Only the input and output change.")), qfb);
  d.append(svg, h("label", { class: "sl" }, "Input, kg", sl), h("div", { class: "row" }, h("label", {}, "Input x, kg", xin), h("label", {}, "Your prediction, g", pin), check), quick, out, fb, h("p", { class: "muted" }, "Revealed so far:"), hist, q2);
  draw();
};

W["I2.2"] = (d) => {
  title(d, "Build the connections", "Each input can connect to any outputs. Decide whether the mapping is a function, then check.");
  const ins = [1, 2, 3], outs = [0, 1, 2, 3, 4, 5, 6];
  const presets = { A: [[2], [4], [6]], B: [[4], [4], [4]], C: [[2], [4, 6], [6]], D: [[2], [4], []] };
  let map = presets.A.map((a) => new Set(a)), guessed = null;
  const svg = svgBox(320, 250, "Mapping diagram");
  const tbl = h("div", { class: "mapgrid" });
  const fb = fbox();
  const verdict = () => {
    const bad = ins.filter((x, i) => map[i].size !== 1);
    return { ok: bad.length === 0, bad };
  };
  function draw() {
    svg.replaceChildren();
    const iy = (i) => 60 + i * 70, oy = (j) => 22 + j * 34;
    ins.forEach((x, i) => svg.append(s("rect", { x: 30, y: iy(i) - 18, width: 46, height: 36, rx: 8, class: "paper" }), s("text", { x: 53, y: iy(i) + 5, "text-anchor": "middle", style: "font-weight:700;font-size:16px" }, x)));
    outs.forEach((y, j) => svg.append(s("rect", { x: 244, y: oy(j) - 14, width: 46, height: 28, rx: 8, class: "paper" }), s("text", { x: 267, y: oy(j) + 5, "text-anchor": "middle", style: "font-weight:700" }, y)));
    ins.forEach((x, i) => map[i].forEach((y) => {
      const j = outs.indexOf(y);
      const multi = map[i].size > 1;
      svg.append(s("line", { x1: 78, y1: iy(i), x2: 236, y2: oy(j), stroke: multi ? "var(--bad)" : "var(--accent)", "stroke-width": multi ? 3 : 2.5, "stroke-dasharray": multi ? "7 4" : null }), s("path", { d: `M236 ${oy(j)} l-9 -4 l2 4 l-2 4 z`, fill: multi ? "var(--bad)" : "var(--accent)" }));
    }));
    
    svg.setAttribute("aria-label", "Mapping: " + ins.map((x, i) => `input ${x} to ${map[i].size ? [...map[i]].join(" and ") : "no output"}`).join("; "));
    tbl.replaceChildren(...ins.map((x, i) => h("div", { class: "maprow" }, h("span", { class: "eq" }, `Input ${x} →`), ...outs.map((y) => {
      const b = h("button", { type: "button", "aria-pressed": map[i].has(y) ? "true" : "false", class: map[i].has(y) ? "on" : "", "aria-label": `Connect input ${x} to output ${y}`, onclick: () => { map[i].has(y) ? map[i].delete(y) : map[i].add(y); guessed = null; say(fb, "", ""); draw(); } }, y);
      return b;
    }))));
  }
  const load = (k) => { map = presets[k].map((a) => new Set(a)); guessed = null; say(fb, "", ""); draw(); };
  const presetRow = h("div", { class: "row" }, h("span", { class: "muted" }, "Load:"), h("button", { type: "button", onclick: () => load("A") }, "Mapping A"), h("button", { type: "button", onclick: () => load("B") }, "Mapping B"), h("button", { type: "button", onclick: () => load("C") }, "Mapping C"), h("button", { type: "button", onclick: () => load("D") }, "Input 3 left out"));
  const judge = (yes) => {
    const v = verdict();
    const which = v.bad.map((x) => `input ${x} has ${map[ins.indexOf(x)].size === 0 ? "no output" : map[ins.indexOf(x)].size + " outputs"}`).join(", ");
    const shared = ins.length !== new Set(map.flatMap((m) => [...m])).size && v.ok;
    if (yes === v.ok) say(fb, "good", v.ok ? `Right: every input has exactly one output.${shared ? " Sharing an output is allowed." : ""}` : `Right: not a function, because ${which}.`);
    else if (v.ok) say(fb, "bad", `It is a function: every input has exactly one output.${shared ? " Different inputs may share an output; that is the misconception “different inputs must have different outputs”." : ""}`);
    else say(fb, "bad", `Not a function: ${which}. ${v.bad.some((x) => map[ins.indexOf(x)].size > 1) ? "One input with several outputs breaks “exactly one”." : "Every allowed input needs an output: “exactly one” is not “at most one”."}`);
  };
  d.append(svg, tbl, presetRow, h("p", { class: "q" }, "Is this mapping a function?"), h("div", { class: "row" }, h("button", { type: "button", onclick: () => judge(true) }, "Yes, a function"), h("button", { type: "button", onclick: () => judge(false) }, "No, not a function")), fb);
  draw();
};

W["I2.3"] = (d) => {
  title(d, "From a rule to a moving point", "Rule: f(x) = 2x + 3. Pick an input, predict the output, then reveal the row and the point.");
  const o = { x0: -3, x1: 3, y0: -4, y1: 10, xs: 1, ys: 1, xl: "x", yl: "y = f(x)", h: 300 };
  let x = 0, revealed = false;
  const rows = new Map();
  const svg = svgBox(320, 300, "");
  const tb = h("tbody");
  const table = h("table", { class: "wt2" }, h("thead", {}, h("tr", {}, h("th", {}, "Input x"), h("th", {}, "Output f(x)"), h("th", {}, "Point"))), tb);
  const pin = numIn({ "aria-label": "Your predicted output" });
  const calc = h("p", { class: "eq", "aria-live": "polite" });
  const fb = fbox();
  const f = (t) => 2 * t + 3;
  function draw() {
    const G = grid({ ...o, svg });
    for (const [k] of rows) dot(G, k, f(k), "dot", 5, pair(k, f(k)));
    if (revealed) { guides(G, x, f(x), o); G.svg.append(s("rect", { x: G.X(x) - 7, y: G.Y(f(x)) - 7, width: 14, height: 14, class: "warm" })); }
    else G.svg.append(s("line", { x1: G.X(x), y1: G.T, x2: G.X(x), y2: G.Ht - G.B, class: "guide" }));
    svg.setAttribute("aria-label", revealed ? `Current point ${pair(x, f(x))}. Points so far: ${[...rows.keys()].map((k) => pair(k, f(k))).join(", ") || "none"}` : `Input ${num(x)} marked on the horizontal axis; its height is hidden.`);
    tb.replaceChildren(...[...rows.keys()].sort((a, b) => a - b).map((k) => h("tr", { class: revealed && k === x ? "cur" : "" }, h("td", {}, num(k)), h("td", {}, num(f(k))), h("td", {}, pair(k, f(k))))));
    calc.innerHTML = revealed ? `f(${num(x)}) = 2 × ${x < 0 ? "(" + num(x) + ")" : num(x)} + 3 = ${num(2 * x)} + 3 = <b>${num(f(x))}</b>` : `x = ${num(x)}. Output hidden.`;
  }
  const sl = slider("Input x =", -3, 3, 0.5, 0, (v) => { x = v; revealed = false; pin.value = ""; say(fb, "", ""); draw(); });
  let last = null;
  const go = h("button", { type: "button", class: "primary", onclick: () => {
    const v = readNum(pin);
    if (v == null) return say(fb, "bad", "Type your predicted output first.");
    const y = f(x);
    const had = rows.has(x);
    revealed = true; rows.set(x, true); draw();
    let move = "";
    if (last != null && last !== x) move = ` Compared with the point for x = ${num(last)}, this one is ${x > last ? "to the right" : "to the left"} and ${y > f(last) ? "higher" : y < f(last) ? "lower" : "at the same height"}.`;
    if (close(v, y)) say(fb, "good", `Yes: the point is ${pair(x, y)}.${had ? " That row was already in the table, so it is highlighted, not added again." : ""}${move}`);
    else if (close(v, 2 * x)) say(fb, "bad", `You doubled the input but did not add 3. f(${num(x)}) = ${num(2 * x)} + 3 = ${num(y)}.${move}`);
    else if (close(v, x)) say(fb, "bad", `${num(v)} is the input, not the output. The point is ${pair(x, y)}: input first, output second.`);
    else say(fb, "bad", `The rule gives ${num(y)}, so the point is ${pair(x, y)}. Substitute as in Lesson 1.3: multiply by 2 first, then add 3.${move}`);
    last = x;
  } }, "Reveal");
  const quick = h("div", { class: "row" }, h("span", { class: "muted" }, "Jump to:"), ...[-2, -1, 0, 1, 2, 1.5].map((v) => h("button", { type: "button", onclick: () => { sl.input.value = v; sl.set(); } }, num(v))));
  d.append(svg, sl, quick, h("div", { class: "row" }, h("label", {}, "Predicted f(x)", pin), go), calc, fb, table, h("p", { class: "muted" }, "Try 1.5: it is not in a five-row table, but the rule still gives it an output."));
  sl.set();
};

W.coords = (d) => {
  title(d, "Place a point", "Set the two coordinates. Then swap them and watch where the point goes.");
  let x = 2, y = 5, swapped = false;
  const o = { x0: -6, x1: 6, y0: -6, y1: 6, xs: 1, ys: 1, xl: "x", yl: "y", h: 300 };
  const svg = svgBox(320, 300, "");
  const lab = h("p", { class: "big", "aria-live": "polite" });
  function draw() {
    const G = grid({ ...o, svg });
    guides(G, x, y, o);
    dot(G, x, y, "dot", 7, pair(x, y));
    if (swapped && x !== y) { guides(G, y, x, o); dot(G, y, x, "warm", 7, pair(y, x)); }
    lab.innerHTML = `(${num(x)}, ${num(y)}): ${x === 0 && y === 0 ? "the origin" : x === 0 ? "on the vertical axis" : y === 0 ? "on the horizontal axis" : `${x > 0 ? "right of" : "left of"} the origin and ${y > 0 ? "above" : "below"} it`}` + (swapped ? (x === y ? `<br><span class="muted">Swapping equal coordinates gives the same point.</span>` : `<br><span class="muted">Swapped: (${num(y)}, ${num(x)}) is a different point.</span>`) : "");
    svg.setAttribute("aria-label", lab.textContent);
  }
  const sx = slider("Horizontal coordinate x =", -6, 6, 1, x, (v) => { x = v; draw(); });
  const sy = slider("Vertical coordinate y =", -6, 6, 1, y, (v) => { y = v; draw(); });
  const sw = h("button", { type: "button", "aria-pressed": "false", onclick: () => { swapped = !swapped; sw.setAttribute("aria-pressed", swapped); sw.classList.toggle("on", swapped); draw(); } }, "Also show the swapped point");
  d.append(svg, lab, sx, sy, h("div", { class: "row" }, sw));
  sx.set(); sy.set();
};

W.scale = (d) => {
  title(d, "Read the scale, not the squares", "The same point, with three different scales on the axes. Read its coordinates each time.");
  const scales = [{ xs: 1, ys: 1, n: "1 per mark on both axes" }, { xs: 5, ys: 2, n: "5 minutes and 2 litres per mark" }, { xs: 10, ys: 0.5, n: "10 seconds and 0.5 metres per mark" }];
  let k = 1, gx = 4, gy = 2;
  const svg = svgBox(320, 260, "");
  const xin = numIn({ "aria-label": "Horizontal coordinate" }), yin = numIn({ "aria-label": "Vertical coordinate" });
  const fb = fbox();
  function draw() {
    const sc = scales[k];
    const G = grid({ svg, x0: 0, x1: 4 * sc.xs, y0: 0, y1: 4 * sc.ys, xs: sc.xs, ys: sc.ys, xl: "", yl: "" });
    dot(G, gx * sc.xs, gy * sc.ys, "warm", 7);
    svg.setAttribute("aria-label", `A point ${gx} marks to the right of zero and ${gy} marks up. Scale: ${sc.n}.`);
  }
  const pick = choice(scales.map((sc, i) => `Scale ${i + 1}`), (i) => { k = i; gx = 1 + ((i * 2 + 1) % 4); gy = 1 + ((i * 3 + 2) % 4); xin.value = ""; yin.value = ""; say(fb, "", ""); draw(); });
  pick.children[1].classList.add("on");
  const chk = h("button", { type: "button", class: "primary", onclick: () => {
    const sc = scales[k], a = readNum(xin), b = readNum(yin);
    if (a == null || b == null) return say(fb, "bad", "Type both coordinates.");
    const X = gx * sc.xs, Y = gy * sc.ys;
    if (close(a, X) && close(b, Y)) say(fb, "good", `Right: ${pair(X, Y)}. Each mark is worth ${num(sc.xs)} across and ${num(sc.ys)} up.`);
    else if (close(a, gx) && close(b, gy)) say(fb, "bad", `You counted marks: ${gx} across and ${gy} up. Multiply by what each mark is worth: ${pair(X, Y)}.`);
    else if (close(a, Y) && close(b, X)) say(fb, "bad", `Those are swapped. Horizontal first, then vertical: ${pair(X, Y)}.`);
    else say(fb, "bad", `Read the labels: ${gx} marks of ${num(sc.xs)} across and ${gy} marks of ${num(sc.ys)} up give ${pair(X, Y)}.`);
  } }, "Check");
  d.append(pick, svg, h("div", { class: "row" }, h("label", {}, "x", xin), h("label", {}, "y", yin), chk), fb);
  draw();
};

W["I2.4"] = (d) => {
  title(d, "Find the matching point", "Pick a lettered point, read its coordinates, then pick its table row. Or start from a row.");
  const f = (t) => 2 * t + 3;
  const xs = [-2, -1, 0, 1, 2];
  const letters = ["A", "B", "C", "D", "E"];
  const order = [0, 3, 1, 4, 2];
  const pos = { A: -2, B: 1, C: -1, D: 2, E: 0 };
  let sel = null, coarse = false, mode = 0, target = null;
  const svg = svgBox(320, 300, "");
  const xin = numIn({ "aria-label": "Horizontal coordinate" }), yin = numIn({ "aria-label": "Vertical coordinate" });
  const fb = fbox();
  const rowsBox = h("div", { class: "opts" });
  const ptsBox = h("div", { class: "row" });
  function draw() {
    const o = { x0: -3, x1: 3, y0: -4, y1: 10, xs: 1, ys: coarse ? 2 : 1, xl: "x", yl: "y", h: 300 };
    const G = grid({ ...o, svg });
    for (const L of letters) {
      const x = pos[L];
      dot(G, x, f(x), sel === L ? "warm" : "dot", sel === L ? 8 : 6, L);
    }
    svg.setAttribute("aria-label", "Points " + letters.map((L) => `${L}: ${pos[L] < 0 ? "left of" : pos[L] > 0 ? "right of" : "on"} the vertical axis, ${f(pos[L]) > 0 ? "above" : "below"} the horizontal axis`).join("; "));
    ptsBox.replaceChildren(h("span", { class: "muted" }, "Point:"), ...letters.map((L) => h("button", { type: "button", class: sel === L ? "on" : "", onclick: () => pickPoint(L) }, L)));
    rowsBox.replaceChildren(...order.map((i) => h("button", { type: "button", onclick: () => pickRow(xs[i]) }, `Row: input ${num(xs[i])}, output ${num(f(xs[i]))}`)));
  }
  function pickPoint(L) {
    if (mode === 1) {
      if (target == null) return;
      const ok = pos[L] === target;
      say(fb, ok ? "good" : "bad", ok ? `Yes: point ${L} is ${pair(target, f(target))}.` : `Point ${L} is ${pair(pos[L], f(pos[L]))}. The row needs input ${num(target)} on the horizontal axis and output ${num(f(target))} up the vertical axis.`);
      sel = L; draw(); return;
    }
    sel = L; xin.value = ""; yin.value = ""; say(fb, "info", `Point ${L} selected. Read its coordinates, then choose its row.`); draw();
  }
  function pickRow(x) {
    if (mode === 1) { target = x; sel = null; say(fb, "info", `Row: input ${num(x)}, output ${num(f(x))}. Which point is it?`); draw(); return; }
    if (!sel) return say(fb, "bad", "Pick a point first.");
    const a = readNum(xin), b = readNum(yin), px = pos[sel], py = f(px);
    let msg = "";
    if (a != null && b != null) {
      if (close(a, px) && close(b, py)) msg = `Coordinates right: ${pair(px, py)}. `;
      else if (close(a, py) && close(b, px)) msg = `Your coordinates are swapped: horizontal first, so ${pair(px, py)}. `;
      else msg = `The coordinates are ${pair(px, py)}${coarse ? " (each vertical mark is worth 2 here)" : ""}. `;
    }
    const ok = x === px;
    say(fb, ok ? "good" : "bad", msg + (ok ? `And the row matches: input ${num(px)}, output ${num(py)}.` : `That row pairs input ${num(x)} with ${num(f(x))}. Point ${sel} needs input ${num(px)} with output ${num(py)}: keep each input with its own output.`));
  }
  const modes = choice(["Start from a point", "Start from a row"], (i) => { mode = i; sel = null; target = null; say(fb, "", i ? "" : ""); draw(); });
  modes.children[0].classList.add("on");
  const sc = h("button", { type: "button", "aria-pressed": "false", onclick: () => { coarse = !coarse; sc.setAttribute("aria-pressed", coarse); sc.classList.toggle("on", coarse); draw(); } }, "Vertical marks every 2");
  d.append(modes, svg, ptsBox, h("div", { class: "row" }, h("label", {}, "x", xin), h("label", {}, "y", yin), sc), h("p", { class: "q" }, "Its row in the table:"), rowsBox, fb);
  draw();
};

W["I2.5"] = (d) => {
  title(d, "When does connecting points make sense?", "Three situations. Predict first, then test inputs and try joining the points.");
  let view = 0, x = 2, joined = false;
  const views = [
    { name: "A: kilograms to grams", o: { x0: 0, x1: 5, y0: 0, y1: 5000, xs: 1, ys: 1000, xl: "mass, kg", yl: "mass, g" }, f: (t) => 1000 * t, pts: [0, 1, 2, 3, 4, 5], allowed: () => true },
    { name: "B: £4 per whole item", o: { x0: 0, x1: 5, y0: 0, y1: 20, xs: 1, ys: 4, xl: "items", yl: "cost, £" }, f: (t) => 4 * t, pts: [0, 1, 2, 3, 4, 5], allowed: (t) => Number.isInteger(t) },
    { name: "C: three real penguins", o: { x0: 175, x1: 200, y0: 3000, y1: 4000, xs: 5, ys: 250, xl: "flipper, mm", yl: "mass, g" }, obs: [[181, 3750], [186, 3800], [195, 3250]] },
  ];
  const svg = svgBox(320, 260, "");
  const out = h("p", { class: "eq", "aria-live": "polite" });
  const fb = fbox();
  const pfb = fbox();
  const testRow = h("div");
  function draw() {
    const v = views[view];
    const G = grid({ ...v.o, svg });
    if (v.obs) {
      if (joined) G.svg.append(s("polyline", { points: v.obs.map(([a, b]) => `${G.X(a)},${G.Y(b)}`).join(" "), fill: "none", class: "line dashed" }));
      v.obs.forEach(([a, b]) => dot(G, a, b, "dot", 6, pair(a, b), a === 181 ? "below" : null));
      out.textContent = joined ? "Joined: the line passes through many places, but no penguin was measured at any of them." : "Three recorded penguins, three points.";
      svg.setAttribute("aria-label", "Observations " + v.obs.map(([a, b]) => pair(a, b)).join(", ") + (joined ? ", joined by lines" : ""));
      testRow.replaceChildren();
      return;
    }
    if (joined) curve(G, v.f, v.o.x0, v.o.x1, view === 1 ? "line bad" : "line");
    v.pts.forEach((t) => dot(G, t, v.f(t), "dot", 5));
    const ok = v.allowed(x);
    if (ok) { guides(G, x, v.f(x), v.o); dot(G, x, v.f(x), "warm", 7); }
    else G.svg.append(s("path", { d: `M${G.X(x) - 7} ${G.Y(v.f(x)) - 7} l14 14 m0 -14 l-14 14`, stroke: "var(--bad)", "stroke-width": 3 }));
    out.innerHTML = view === 0 ? `f(${num(x)}) = 1000 × ${num(x)} = ${num(v.f(x))} g: a real mass, so the point belongs to the graph.` : ok ? `${num(x)} items cost 4 × ${num(x)} = £${num(v.f(x))}.` : `4 × ${num(x)} = ${num(v.f(x))} as arithmetic, but ${num(x)} is not a number of whole items. No point here.`;
    if (view === 1 && joined) out.innerHTML += `<br><span class="muted">The joined line claims every in-between input is a purchase. It isn't.</span>`;
    svg.setAttribute("aria-label", `${v.name}. Input ${num(x)}. ${out.textContent}`);
  }
  const sl = slider("Test input =", 0, 5, 0.25, x, (t) => { x = t; draw(); });
  const jb = h("button", { type: "button", "aria-pressed": "false", onclick: () => { joined = !joined; jb.setAttribute("aria-pressed", joined); jb.classList.toggle("on", joined); draw(); } }, "Join the points");
  const preds = [
    ["Is 2.5 kg a meaningful input here?", ["Yes", "No"], 0, "2.5 kg is a real mass: 2500 g. Every in-between input has an output, so the joined line is right for this rule.", "A mass can be 2.5 kg. Move the slider to 2.5: 2500 g, a genuine point of the graph."],
    ["Is 2.5 items a meaningful input here?", ["Yes", "No"], 1, "Right. The shop sells whole items, so the graph is separate points at 0, 1, 2, … Joining them would add purchases that cannot happen.", "4 × 2.5 = 10 is fine arithmetic, but nobody buys 2.5 whole items. The inputs are separate whole numbers."],
    ["If we join these observations, does every point on the line show a measured penguin?", ["Yes", "No"], 1, "Right. Drawing a line creates no measurements. Keep recorded points separate unless a rule justifies more.", "Only the three points were measured. A line between them is our drawing, not data. Assuming points should be joined is a common slip."],
  ];
  const predBox = h("div");
  function showPred() {
    const [q, opts, ans, good, bad] = preds[view];
    say(pfb, "", "");
    predBox.replaceChildren(h("p", { class: "q" }, "Predict: " + q), choice(opts, (i) => say(pfb, i === ans ? "good" : "bad", i === ans ? good : bad)), pfb);
    testRow.replaceChildren(...(view < 2 ? [sl] : []));
  }
  const tabs = choice(views.map((v) => v.name), (i) => { view = i; joined = false; jb.setAttribute("aria-pressed", "false"); jb.classList.remove("on"); showPred(); draw(); });
  tabs.children[0].classList.add("on");
  // The diagnostic comparison.
  const dfb = fbox();
  const dsvg = svgBox(320, 230, "");
  const dG = grid({ svg: dsvg, x0: 175, x1: 200, y0: 3000, y1: 4000, xs: 5, ys: 250, xl: "flipper, mm", yl: "mass, g", h: 230 });
  dG.svg.append(s("line", { x1: dG.X(175), y1: dG.Y(3500), x2: dG.X(200), y2: dG.Y(3500), class: "line" }));
  [[180, 3300], [185, 3500], [185, 3700]].forEach(([a, b]) => dot(dG, a, b, "warm", 6, pair(a, b)));
  dsvg.setAttribute("aria-label", "Hypothetical observations (180, 3300), (185, 3500) and (185, 3700), and a constant rule at 3500 g across 175 to 200 mm.");
  const diag = h("div", { class: "panel" }, h("p", { class: "q" }, "Hypothetical data (made up for this check): orange points. Teal line: a made-up constant rule giving 3500 g for every flipper length."), dsvg,
    h("p", {}, "Does the orange data assign exactly one mass to each flipper length?"), choice(["Yes", "No"], (i) => say(dfb, i ? "good" : "bad", i ? "Right: 185 mm has two masses, 3500 g and 3700 g. Not every table of data is a function." : "Look at 185 mm: two different masses. One input, two outputs, so it is not a function of flipper length alone.")),
    h("p", {}, "Is the constant rule a function?"), choice(["Yes", "No"], (i) => say(dfb, i ? "bad" : "good", i ? "It is one: every input gets exactly one output, 3500. Sharing the same output is allowed." : "Right: one output for each input. Being a function and being a good model are different things.")), dfb);
  d.append(tabs, predBox, svg, testRow, h("div", { class: "row" }, jb), out, fb, diag);
  showPred(); draw();
};

W.estimate = (d) => {
  title(d, "Estimate from a coarse graph", "Read the marked point first. Then reveal the exact calculation.");
  let fine = false, shown = false;
  const f = (t) => 2 * t + 3, x = 1.4;
  const svg = svgBox(320, 260, "");
  const ein = numIn({ "aria-label": "Your estimate of the output" });
  const fb = fbox();
  function draw() {
    const o = { x0: 0, x1: 2, y0: 0, y1: 8, xs: 0.5, ys: 2, yfine: fine ? 0.2 : null, xl: "x", yl: "y" };
    const G = grid({ ...o, svg });
    curve(G, f, 0, 2);
    G.svg.append(s("line", { x1: G.X(x), y1: G.Ht - G.B, x2: G.X(x), y2: G.Y(f(x)), class: "guide" }), s("text", { x: G.X(x) + 4, y: G.Ht - G.B - 6, class: "plab" }, "x = 1.4"));
    if (shown) guides(G, x, f(x), o);
    dot(G, x, f(x), "warm", 7, shown ? pair(x, f(x)) : null);
    svg.setAttribute("aria-label", `Graph of y = 2x + 3 from 0 to 2. The point above x = 1.4 is between the marks 4 and 6, close to but slightly below 6.${fine ? " Fine grid lines every 0.2 are shown." : ""}`);
  }
  const go = h("button", { type: "button", class: "primary", onclick: () => {
    const v = readNum(ein);
    if (v == null) return say(fb, "bad", "Type your estimate first.");
    shown = true; draw();
    const exact = "Exact: f(1.4) = 2 × 1.4 + 3 = 2.8 + 3 = <b>5.8</b>.";
    if (v >= 5.3 && v <= 6.3) say(fb, "good", `A good reading: f(1.4) ≈ ${num(v)}. ${exact} So we write f(1.4) ≈ 6 from the picture, and f(1.4) = 5.8 from the formula.`);
    else say(fb, "bad", `The point sits just under the 6 mark, so a reading near 6 is expected. ${exact}`);
  } }, "Reveal the exact value");
  const fb2 = fbox();
  const fg = h("button", { type: "button", "aria-pressed": "false", onclick: () => { fine = !fine; fg.setAttribute("aria-pressed", fine); fg.classList.toggle("on", fine); draw(); say(fb2, "info", fine ? "Finer lines every 0.2: now you can see the point sits one fine line below 6. The function did not change; only how precisely we can read it." : ""); } }, "Show a finer grid");
  d.append(svg, h("div", { class: "row" }, h("label", {}, "Your estimate", ein), go), fb, h("div", { class: "row" }, fg), fb2);
  draw();
};

W.readback = (d) => {
  title(d, "Read the graph both ways", "Forwards: choose an input and read its output. Backwards: choose an output and find its input.");
  const f = (t) => 2 * t + 3, o = { x0: -3, x1: 3, y0: -4, y1: 10, xs: 1, ys: 1, xl: "x", yl: "y", h: 300 };
  let mode = 0, v = 2;
  const svg = svgBox(320, 300, "");
  const out = h("p", { class: "eq", "aria-live": "polite" });
  function draw() {
    const G = grid({ ...o, svg });
    curve(G, f, -3, 3);
    const x = mode ? (v - 3) / 2 : v, y = f(x);
    if (x >= -3 && x <= 3) { guides(G, x, y, o); dot(G, x, y, "warm", 7, pair(x, y)); }
    out.innerHTML = mode ? (x >= -3 && x <= 3 ? `Output ${num(v)}: across to the line, down to the axis: input <b>${num(x)}</b>. Check: 2 × ${num(x)} + 3 = ${num(y)}.` : `Output ${num(v)} is off this part of the graph.`) : `Input ${num(v)}: up to the line, across to the axis: output <b>${num(y)}</b>. Check: 2 × ${num(v)} + 3 = ${num(y)}.`;
    svg.setAttribute("aria-label", out.textContent);
  }
  const sl = slider("Input x =", -3, 3, 0.5, 2, (t) => { v = t; draw(); });
  const sl2 = slider("Output y =", -3, 9, 1, 5, (t) => { v = t; draw(); });
  const box = h("div");
  const tabs = choice(["Input to output", "Output to input"], (i) => { mode = i; box.replaceChildren(i ? sl2 : sl); (i ? sl2 : sl).set(); });
  tabs.children[0].classList.add("on");
  box.append(sl);
  d.append(tabs, svg, box, out);
  sl.set();
};

W.tworules = (d) => {
  title(d, "Where do two rules agree?", "Rule A: y = 2x + 1. Rule B: y = x + 4. Move the input and watch the gap close.");
  const A = (t) => 2 * t + 1, B = (t) => t + 4, o = { x0: 0, x1: 6, y0: 0, y1: 13, xs: 1, ys: 1, xl: "x", yl: "y", h: 300 };
  const svg = svgBox(320, 300, "");
  const out = h("p", { class: "eq", "aria-live": "polite" });
  const fb = fbox();
  let x = 0, ok = false;
  function draw() {
    const G = grid({ ...o, svg });
    curve(G, A, 0, 6, "line"); curve(G, B, 0, 6, "line two");
    G.svg.append(s("text", { x: G.X(5.4), y: G.Y(A(5.4)) - 6, class: "plab" }, "A"), s("text", { x: G.X(5.6), y: G.Y(B(5.6)) + 16, class: "plab" }, "B"));
    G.svg.append(s("line", { x1: G.X(x), y1: G.Y(A(x)), x2: G.X(x), y2: G.Y(B(x)), stroke: "var(--warm)", "stroke-width": 3 }));
    dot(G, x, A(x), "dot", 6); dot(G, x, B(x), "dot2", 6);
    const gap = A(x) - B(x);
    out.innerHTML = `x = ${num(x)}: A gives ${num(A(x))}, B gives ${num(B(x))}. ` + (gap === 0 ? "<b>Equal.</b>" : `A is ${gap > 0 ? "higher" : "lower"} by ${num(Math.abs(gap))}.`);
    svg.setAttribute("aria-label", out.textContent);
  }
  const pin = numIn({ "aria-label": "Your predicted input" });
  const go = h("button", { type: "button", class: "primary", onclick: () => {
    const v = readNum(pin);
    if (v == null) return say(fb, "bad", "Type a predicted input.");
    say(fb, close(v, 3) ? "good" : "bad", close(v, 3) ? "Yes: at x = 3 both give 7, so the graphs meet at (3, 7). Solving 2x + 1 = x + 4 gives the same x = 3." : `At ${num(v)} the outputs are ${num(A(v))} and ${num(B(v))}. Move the slider until the gap is zero.`);
  } }, "Check");
  d.append(h("div", { class: "row" }, h("label", {}, "Predict: they agree at x =", pin), go), fb, svg, slider("Input x =", 0, 6, 0.5, 0, (t) => { x = t; draw(); }), out);
  draw();
};

W.delivery = (d) => {
  title(d, "Two delivery prices", "Service A: £60 for any distance. Service B: £20 + £10 per km. Find where they agree and who is cheaper on each side.");
  const A = () => 60, B = (t) => 20 + 10 * t, o = { x0: 0, x1: 8, y0: 0, y1: 100, xs: 1, ys: 10, xl: "distance, km", yl: "charge, £", h: 280 };
  const svg = svgBox(320, 280, "");
  const out = h("p", { class: "eq", "aria-live": "polite" });
  let x = 1;
  function draw() {
    const G = grid({ ...o, svg });
    curve(G, A, 0, 8, "line"); curve(G, B, 0, 8, "line two");
    G.svg.append(s("text", { x: G.X(7.2), y: G.Y(60) - 6, class: "plab" }, "A"), s("text", { x: G.X(7.2), y: G.Y(B(7.2)) - 8, class: "plab" }, "B"));
    dot(G, x, 60, "dot", 6); dot(G, x, B(x), "dot2", 6);
    const c = B(x) < 60 ? "B is cheaper" : B(x) > 60 ? "A is cheaper" : "They cost the same";
    out.innerHTML = `${num(x)} km: A £60, B £${num(B(x))}. <b>${c}</b>${B(x) !== 60 ? ` by £${num(Math.abs(B(x) - 60))}` : ""}.`;
    svg.setAttribute("aria-label", out.textContent);
  }
  d.append(svg, slider("Distance =", 0, 8, 0.5, 1, (t) => { x = t; draw(); }), out, h("p", { class: "muted" }, "Service A's graph is flat: a constant function is still a function."));
  draw();
};

export { W };
