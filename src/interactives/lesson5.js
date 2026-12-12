// @ts-nocheck
// The interactive parts of lesson 5. `mount.ts` loads this file only on that lesson's page.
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

// Lesson 5: reading simple Python. Every output shown here was produced by real Python (python3 -I) and copied in.
const par = (x) => (x < 0 ? `(${num(x)})` : num(x));
function cellTable(heads, rows) {
  const tb = h("tbody");
  const t = h("table", { class: "wt2" }, h("thead", {}, h("tr", {}, ...heads.map((x) => h("th", { html: x })))), tb);
  for (const r of rows) {
    const tr = h("tr", { "data-row": r.key });
    for (const c of r.cells) tr.append(h("td", { html: c.html }));
    tb.append(tr);
  }
  return t;
}
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const norm = (t) => String(t ?? "").replace(/\r/g, "").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "").trim();
function codeView(lines) {
  const ol = h("ol", { class: "code5" });
  lines.forEach((l, i) => {
    const ind = l.match(/^ */)[0].length;
    ol.append(h("li", { "data-i": i, class: ind ? "ind" : "" }, h("code", { html: l.trim() === "" ? "&nbsp;" : esc(l) }), ind ? h("span", { class: "tag" }, "loop body") : null));
  });
  ol.setCur = (i) => [...ol.children].forEach((li, k) => { li.classList.toggle("cur", k === i); if (k === i) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
  return ol;
}
const outPane = () => h("pre", { class: "out5", "aria-live": "polite", "aria-label": "Output so far" });

// A program stepper. steps: [{line, out (string or null), vars: {name: value}, note}]
function stepper(d, o) {
  const code = codeView(o.lines);
  const pane = outPane();
  const vt = h("div");
  const it = h("div");
  const note = h("p", { class: "note5", "aria-live": "polite" });
  const fb = fbox();
  const pOut = h("input", { type: "text", autocomplete: "off", "aria-label": "Predicted output of the next step, blank if none" });
  const pVar = o.askVar ? numIn({ "aria-label": `Predicted value of ${o.askVar} after the next step` }) : null;
  const status = h("p", { class: "muted", "aria-live": "polite" });
  let at = -1;
  const stepBtn = h("button", { type: "button", class: "primary" }, "Step");
  const backBtn = h("button", { type: "button" }, "Back");
  function draw() {
    const st = at >= 0 ? o.steps[at] : null;
    code.setCur(st ? st.line : -1);
    pane.textContent = o.steps.slice(0, at + 1).filter((x) => x.out != null).map((x) => x.out).join("\n");
    const vars = st ? st.vars : {};
    vt.replaceChildren(cellTable(["Name", "Current value"], o.names.map((n) => ({ key: n, cells: [{ html: `<code>${n}</code>` }, { html: n in vars ? esc(vars[n]) : '<span class="missing">not yet assigned</span>' }] }))));
    if (o.iter) {
      const rows = o.steps.slice(0, at + 1).filter((x) => x.iter);
      it.replaceChildren(rows.length ? cellTable(o.iter.heads, rows.map((x) => ({ key: x.iter.n, cells: x.iter.cells.map((c) => ({ html: esc(c) })) }))) : "");
    }
    note.innerHTML = st ? st.note || "" : o.start || "Nothing has run yet. Predict what the first step will display, then press Step.";
    status.textContent = at < 0 ? "Before the first instruction." : at === o.steps.length - 1 ? "The program has finished." : `Step ${at + 1} of ${o.steps.length}.`;
    stepBtn.disabled = at === o.steps.length - 1;
    backBtn.disabled = at < 0;
  }
  stepBtn.onclick = () => {
    const nx = o.steps[at + 1];
    const msgs = [];
    let ok = true;
    const want = nx.out == null ? "" : nx.out;
    if (norm(pOut.value) === norm(want)) msgs.push(nx.out == null ? "Right: this step displays nothing." : `Right: it displays <code>${esc(nx.out)}</code>.`);
    else { ok = false; msgs.push(nx.out == null ? `This step displays nothing.${nx.whyNoOut ? " " + nx.whyNoOut : ""}` : `It displays <code>${esc(nx.out)}</code>${pOut.value.trim() ? `, not <code>${esc(pOut.value.trim())}</code>` : ""}. ${nx.whyOut || ""}`); }
    if (pVar) {
      const v = readNum(pVar), real = nx.vars[o.askVar];
      if (real !== undefined) {
        if (v != null && close(v, +real)) msgs.push(`<code>${o.askVar}</code> is ${esc(real)}. ✓`);
        else { ok = false; msgs.push(`<code>${o.askVar}</code> is now ${esc(real)}. ${nx.whyVar || ""}`); }
      }
    }
    at++;
    say(fb, ok ? "good" : "bad", msgs.join(" "));
    pOut.value = ""; if (pVar) pVar.value = "";
    draw();
  };
  backBtn.onclick = () => { at--; say(fb, "", ""); draw(); };
  const reset = h("button", { type: "button", onclick: () => { at = -1; say(fb, "", ""); draw(); } }, "Reset");
  const preds = h("div", { class: "row" }, h("label", {}, "Next output", pOut), pVar ? h("label", { html: `<code>${o.askVar}</code> after it` }, pVar) : null);
  d.append(h("div", { class: "split5" }, h("div", {}, h("p", { class: "muted" }, "Program"), code), h("div", {}, ...(o.names.length ? [h("p", { class: "muted" }, "Variables"), vt] : []), h("p", { class: "muted" }, "Output"), pane)),
    h("p", { class: "q" }, o.ask || "Before each step, type what you think it will display (leave it blank if you think nothing), then press Step."),
    preds, h("div", { class: "row" }, stepBtn, backBtn, reset), status, fb, note, it);
  draw();
  return { code };
}

W.story = (d) => {
  title(d, "The opening story", "Step through the six frames. After frame 3 the story stops for your prediction.");
  let at = 0, predicted = false;
  const svg = svgBox(320, 220, "");
  const cap = h("p", { class: "frame", "aria-live": "polite" });
  const extra = h("div");
  const back = h("button", { type: "button" }, "Back");
  const next = h("button", { type: "button", class: "primary" }, "Next");
  const count = h("span", { class: "muted" });
  const mono = "font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px";
  const card = (x, y, w, lines, cls = "paper", st = "") => [s("rect", { x, y, width: w, height: 20 * lines.length + 14, rx: 7, class: cls }), ...lines.map((l, i) => s("text", { x: x + 10, y: y + 22 + i * 20, style: st }, l))];
  const frames = [
    ["We have a mathematical rule for estimating penguin mass.", () => [penguin(60, 105, 1.5), ...card(110, 70, 205, ["f(x) = 4200 + 50(x − 200)", "x: flipper length (mm)", "f(x): estimate (g)"], "paper", "font-size:12px")]],
    ["We can calculate an estimate manually for one flipper length.", () => [penguin(45, 100, 1.2), s("text", { x: 45, y: 150, "text-anchor": "middle", style: "font-weight:600" }, "181 mm"),
      ...card(95, 40, 215, ["4200 + 50(181 − 200)", "= 4200 + 50(−19)", "= 4200 − 950", "= 3250 g (estimate)"], "paper", "font-size:13px")]],
    ["Repeating the calculation hundreds of times would be tedious.", () => {
      const g = [];
      const L = [181, 186, 195, 193, 190, 181];
      L.slice(0, 6).forEach((v, i) => g.push(s("rect", { x: 12 + (i % 2) * 150, y: 12 + Math.floor(i / 2) * 54, width: 146, height: 44, rx: 6, class: "paper" }), s("text", { x: 85 + (i % 2) * 150, y: 39 + Math.floor(i / 2) * 54, "text-anchor": "middle", class: "tick" }, `4200 + 50(${v} − 200)`)));
      g.push(s("text", { x: 160, y: 205, "text-anchor": "middle", style: "font-weight:700" }, "… and hundreds more"));
      return g;
    }],
    ["A computer can store inputs and repeat the calculation.", () => [...card(20, 30, 130, ["stored inputs", "181", "186", "195", "…"], "paper", "font-size:13px"),
      s("path", { d: "M155 95 h30 l-8 -6 m8 6 l-8 6", class: "stroke" }), ...card(190, 55, 115, ["same rule,", "every input"], "acc", "fill:var(--accent-ink);font-weight:600")]],
    ["Python writes multiplication using an asterisk and keeps our parentheses.", () => [
      s("text", { x: 20, y: 60, style: "font-size:13px;font-weight:600" }, "Mathematics"), s("text", { x: 20, y: 90, style: "font-size:17px" }, "50(x − 200)"),
      s("text", { x: 20, y: 140, style: "font-size:13px;font-weight:600" }, "Python"), s("text", { x: 20, y: 170, style: mono.replace("13px", "17px") }, "50 * (x - 200)"),
      s("text", { x: 190, y: 170, class: "plab" }, "* means ×"), s("text", { x: 190, y: 90, class: "plab" }, "( ) kept")]],
    ["Calling the input length, the rule becomes 4200 + 50 * (length - 200).", () => [
      ...card(20, 50, 280, ["4200 + 50 * (length - 200)"], "paper", mono.replace("13px", "16px")),
      s("text", { x: 30, y: 130, style: "font-size:13px" }, "length = 181  →  3250"), s("text", { x: 30, y: 155, style: "font-size:13px" }, "length = 186  →  3500"), s("text", { x: 30, y: 180, style: "font-size:13px" }, "length = 195  →  3950"),
      s("text", { x: 300, y: 205, "text-anchor": "end", class: "tick" }, "model estimates, not recorded masses")]],
  ];
  const pfb = fbox();
  const predict = h("div", {}, h("p", { class: "q" }, "If we want estimates for hundreds of penguins, which part changes from one observation to the next?"),
    choice(["The input: the flipper length", "The mathematical rule", "Both of them"], (i) => {
      predicted = true; next.disabled = false;
      say(pfb, i === 0 ? "good" : "bad", i === 0 ? "Yes. The supplied flipper length changes and the rule stays the same. Repeating one rule with different inputs is what a computer does well. Press Next." : "We evaluate the same model, 4200 + 50(x − 200), for every penguin. Only the recorded input x changes, which is why a computer can repeat it for us. Press Next.");
    }), pfb);
  function draw() {
    const [text, pic] = frames[at];
    svg.replaceChildren(...pic());
    svg.setAttribute("aria-label", `Frame ${at + 1}: ${text}`);
    cap.textContent = text;
    count.textContent = `Frame ${at + 1} of 6`;
    back.disabled = at === 0;
    next.disabled = at === 5 || (at === 2 && !predicted);
    extra.replaceChildren(...(at === 2 ? [predict] : at === 0 ? [h("p", { class: "muted" }, "Now try the retrieval opener below the story, then come back for frame 2.")] : []));
  }
  back.onclick = () => { at--; draw(); };
  next.onclick = () => { at++; draw(); };
  d.append(svg, cap, extra, h("div", { class: "row" }, back, next, h("button", { type: "button", onclick: () => { at = 0; draw(); } }, "Start again"), count));
  draw();
};

W["I5.1"] = (d) => {
  title(d, "Predict what Python will display", "Pick a program. Step through it one line at a time, predicting each line's output first.");
  const progs = {
    py01: { lines: ['print(181, 39.1, "Adelie")'], steps: [{ line: 0, out: "181 39.1 Adelie", vars: {}, note: "print shows its three values on one line, separated by single spaces, in the order given. The quotation marks are not shown.", whyOut: "The values appear in order on one line, separated by spaces, without the quotation marks." }] },
    py02: { lines: ["print(-3**2)", "print((-3)**2)", "print(8 / 2)"], steps: [
      { line: 0, out: "-9", vars: {}, note: "Powers come before the minus sign: −(3²) = −9.", whyOut: "Python squares 3 first, then applies the minus sign, just as in Lesson 1." },
      { line: 1, out: "9", vars: {}, note: "The parentheses make −3 the base: (−3)² = 9." },
      { line: 2, out: "4.0", vars: {}, note: "Division with / always gives a floating-point number, so Python displays 4.0, not 4.", whyOut: "The / operator always produces a floating-point result, so it shows a decimal point." }] },
    py03: { lines: ["3 + 4", "print(5 + 2)"], steps: [
      { line: 0, out: null, vars: {}, note: "Python calculates 7 and then discards it. In a script, nothing is displayed unless we ask with print.", whyNoOut: "In a script a calculation alone is not displayed (M5.5)." },
      { line: 1, out: "7", vars: {}, note: "This 7 comes from 5 + 2, the only value passed to print. The program has one output line." }] },
    py11: { lines: ["print(0.1 + 0.2)"], steps: [{ line: 0, out: "0.30000000000000004", vars: {}, note: "Exactly, 0.1 + 0.2 = 0.3. Python's floating-point numbers store most decimals approximately, so the result is off in the 17th digit (M5.11).", whyOut: "Floating-point numbers are close approximations, so the result is very slightly more than 0.3 (M5.11)." }] },
  };
  const box = h("div");
  const pick = (k) => { box.replaceChildren(); stepper(box, { lines: progs[k].lines, steps: progs[k].steps, names: [], ask: "Type the line you expect the next instruction to display (leave it blank if you expect nothing), then press Step." }); };
  const tabs = choice(["py01 values", "py02 precedence", "py03 calculate or display", "py11 decimals"], (i) => pick(["py01", "py02", "py03", "py11"][i]));
  tabs.firstChild.classList.add("on");
  const rfb = fbox();
  const runQ = h("div", { class: "panel" }, h("p", { class: "q" }, "On this page, what does a Run button do?"),
    choice(["Runs the Python program in your browser", "Shows output that was checked with real Python beforehand"], (i) => say(rfb, i ? "good" : "bad", i ? "Yes. Nothing is executed on this page. The output was produced by real Python before publishing and is shown when you press Run." : "No program runs here. Run reveals output that was checked with real Python before the page was published (M5.10).")), rfb);
  d.append(tabs, box, runQ);
  pick("py01");
};

W["I5.2"] = (d) => {
  title(d, "Follow a changing variable", "Predict the value of mass and any output, then step. Watch the variable table.");
  stepper(d, {
    lines: ["mass = 3750", "print(mass)", "mass = mass + 250", "print(mass)"], names: ["mass"], askVar: "mass",
    steps: [
      { line: 0, out: null, vars: { mass: 3750 }, note: "The right-hand side is just 3750. Python then attaches the name <code>mass</code> to it. Nothing is displayed." },
      { line: 1, out: "3750", vars: { mass: 3750 }, note: "print shows the value that <code>mass</code> names right now." },
      { line: 2, out: null, vars: { mass: 4000 }, note: "Stage 1: Python works out the right-hand side with the current value: 3750 + 250 = 4000. Stage 2: the name <code>mass</code> now refers to 4000. The 3750 already printed stays on the screen.", whyVar: "Python uses the current value on the right, then moves the name (M5.3, M5.4)." },
      { line: 3, out: "4000", vars: { mass: 4000 }, note: "The same instruction as line 2, but the name now refers to a different value. The changed value is illustrative, not a corrected measurement." },
    ],
  });
  d.append(h("div", { class: "panel" }, h("p", { html: "<b>Equation or instruction?</b> As an equation, <i>m</i> = <i>m</i> + 250 has no solution: no number equals itself plus 250. In Python, <code>mass = mass + 250</code> is an instruction: calculate the right side, then give the result the name on the left." })));
};

W["I5.3"] = (d) => {
  title(d, "Choose a list position", "Python counts list positions from 0. Choose an index, predict the value, then reveal.");
  const views = {
    full: { name: "lengths = [181, 186, 195]", ids: [1, 2, 3], vals: [181, 186, 195] },
    sub: { name: "lengths = [181, 193, 190]", ids: [1, 5, 6], vals: [181, 193, 190] },
  };
  let v = "full", idx = 0;
  const strip = h("div", { class: "strip5" });
  const codeLine = h("p", { class: "eq" });
  const inp = numIn({ "aria-label": "Predicted value" });
  const fb = fbox();
  const idxRow = h("div", { class: "row", role: "group", "aria-label": "Index" });
  const q = h("p", { class: "q" });
  function draw(revealIdx) {
    const V = views[v];
    codeLine.innerHTML = `<code>${V.name}</code>`;
    strip.replaceChildren(...V.vals.map((x, i) => h("div", { class: "cell5" + (i === revealIdx ? " hi" : "") }, h("span", { class: "muted" }, `original ID ${V.ids[i]}`), h("b", {}, String(x)), h("span", {}, `index ${i}`))));
    idxRow.replaceChildren(h("span", { class: "muted" }, "Index:"), ...[0, 1, 2, 3].map((k) => h("button", { type: "button", "aria-pressed": String(k === idx), onclick: () => { idx = k; inp.value = ""; say(fb, "", ""); q.innerHTML = `What does <code>lengths[${k}]</code> give?`; draw(); } }, String(k))));
  }
  const check = () => {
    const V = views[v];
    if (idx > 2) { say(fb, "info", "A three-element list has positions 0, 1 and 2 only. Index 3 asks for a fourth element that is not there, so Python refuses (we leave its error message for later)."); return draw(); }
    const a = readNum(inp);
    if (a == null) return say(fb, "bad", "Type the value you expect first.");
    const right = V.vals[idx];
    if (close(a, right)) say(fb, "good", `Yes: <code>lengths[${idx}]</code> is ${right}, the element in position ${idx + 1} counting from one. It comes from original observation ${V.ids[idx]}.`);
    else if (idx < 2 && close(a, V.vals[idx + 1])) say(fb, "bad", `That is the element one place further on. Python's first element is at index 0, so index ${idx} is the ${["first", "second", "third"][idx]} element: ${right} (M5.6).`);
    else if (close(a, V.ids[idx]) || (v === "sub" && V.ids.includes(idx))) say(fb, "bad", `Index ${idx} is a position in this list, not an original ID. The element at index ${idx} is ${right}, from original observation ${V.ids[idx]} (M5.7).`);
    else say(fb, "bad", `Count from 0: index ${idx} is the ${["first", "second", "third"][idx]} element, ${right}.`);
    draw(idx);
  };
  const views2 = choice(["Three recorded lengths", "Records 1, 5 and 6 only"], (k) => { v = k ? "sub" : "full"; idx = k ? 1 : 0; inp.value = ""; say(fb, "", ""); q.innerHTML = k ? "This list holds original observations 1, 5 and 6, in that order. What does <code>lengths[1]</code> give, and which original observation is it from?" : "What does <code>lengths[0]</code> give?"; draw(); });
  views2.firstChild.classList.add("on");
  q.innerHTML = "What does <code>lengths[0]</code> give?";
  d.append(views2, codeLine, strip, idxRow, q, h("div", { class: "row" }, h("label", {}, "Value", inp), h("button", { type: "button", class: "primary", onclick: check }, "Reveal")), fb);
  draw();
};

W["I5.4"] = (d) => {
  title(d, "Match mathematics to Python", "Choose the Python expression that does the same calculation. Here length plays the part of x.");
  const items = [
    { m: "50(<i>x</i> − 200), with <i>x</i> called <code>length</code>", opts: ["50(length - 200)", "50 * length - 200", "50 * (length - 200)", "50 x (length - 200)"], right: 2,
      why: ["Python needs an explicit * between 50 and the parentheses (M5.1).", "Without parentheses Python multiplies 50 by length first and then subtracts 200: a different calculation.", "", "In Python, x is a name, not a multiplication sign."] },
    { m: "2<i>x</i>", opts: ["2x", "2 * x", "2 ** x", "x ** 2"], right: 1, why: ["Python does not accept implied multiplication; 2x is not a valid expression (M5.1).", "", "** is a power: 2 ** x means 2 to the power x.", "That squares x."] },
    { m: "<i>x</i><sup>2</sup>", opts: ["x^2", "x * 2", "x ** 2", "2 ** x"], right: 2, why: ["In Python ^ is not a power (M5.2). Powers use **.", "That doubles x instead of squaring it.", "", "That is 2 to the power x."] },
    { m: "(<i>x</i> − 3)<sup>2</sup>", opts: ["x - 3 ** 2", "(x - 3) ** 2", "(x - 3)^2", "x - 3 * 2"], right: 1, why: ["Powers come first, so only the 3 is squared.", "", "^ is not Python's power operator (M5.2).", "That subtracts 6."] },
    { m: "(<i>x</i> + 6) ÷ 4, written as a fraction", opts: ["x + 6 / 4", "(x + 6) / 4", "(x + 6) // 4", "x + (6 / 4)"], right: 1, why: ["Division comes before addition, so only 6 is divided by 4.", "", "// is a different operator that we have not met; use /.", "That divides only the 6."] },
  ];
  for (const it of items) {
    const f = fbox();
    d.append(h("div", { class: "panel" }, h("p", { class: "q", html: it.m }), choice(it.opts.map((o) => h("code", {}, o)), (i) => say(f, i === it.right ? "good" : "bad", i === it.right ? `Yes: <code>${esc(it.opts[i])}</code>.` : `${it.why[i]} The match is <code>${esc(it.opts[it.right])}</code>.`)), f));
  }
  // The registered evaluation at 186 mm.
  const ins = ["Difference from 200", "Change in estimate", "Final estimate"].map((l) => numIn({ "aria-label": l }));
  const fb = fbox();
  const tb = h("div");
  d.append(h("p", { class: "q", html: "Now <code>length = 186</code> and the program prints <code>50 * (length - 200) + 4200</code>. Predict each stage." }),
    h("div", { class: "row" }, ...ins.map((x, i) => h("label", {}, ["length − 200", "50 × that", "+ 4200"][i], x)), h("button", { type: "button", class: "primary", onclick: () => {
      const v = ins.map(readNum);
      if (v.some((x) => x == null)) return say(fb, "bad", "Fill in all three stages.");
      const ok = [close(v[0], -14), close(v[1], -700), close(v[2], 3500)];
      say(fb, ok.every(Boolean) ? "good" : "bad", ok.every(Boolean) ? "Yes. Python displays 3500, a model estimate for a 186 mm flipper." : `186 − 200 = ${M}14, then 50 × (${M}14) = ${M}700, then ${M}700 + 4200 = 3500.${close(v[2], 4200 - 14 * 50) ? "" : close(v[2], 50 * 186 - 200 + 4200) ? " Dropping the parentheses would change the calculation." : ""} Python displays 3500.`);
      tb.replaceChildren(cellTable(["Input (mm)", "length − 200", "50 × difference", "Estimate (g)"], [{ key: 1, cells: [{ html: "186" }, { html: `${M}14` }, { html: `${M}700` }, { html: "3500" }] }]));
    } }, "Check")), fb, tb,
    h("p", { class: "muted", html: "The same model in slope-intercept form is <code>50 * length - 5800</code>. For 186 it also gives 3500: equivalent arrangements, same calculation." }));
};

W["I5.5"] = (d) => {
  title(d, "Step through a loop", "Predict each step's output. The indented line is the loop body; it repeats once per element.");
  const mk = (vals, after) => {
    const st = [{ line: 0, out: null, vars: { lengths: `[${vals.join(", ")}]` }, note: "The list is stored. Nothing is displayed." }];
    vals.forEach((v, k) => {
      st.push({ line: after ? 1 : 2, out: null, vars: { lengths: `[${vals.join(", ")}]`, length: v }, note: `Iteration ${k + 1}: the loop takes the ${["first", "second", "third"][k]} element, so <code>length</code> now names ${v}.` });
      st.push({ line: after ? 2 : 3, out: String(v), vars: { lengths: `[${vals.join(", ")}]`, length: v }, note: `The loop body runs and displays ${v}.`, whyOut: k === 0 ? "" : "The body runs once for every element, not just once (M5.8).", iter: { n: k + 1, cells: [String(k + 1), String(v), String(v)] } });
    });
    if (after) st.push({ line: 3, out: "Finished", vars: { lengths: `[${vals.join(", ")}]`, length: vals.at(-1) }, note: "No elements are left, so the loop ends. This line is not indented, so it runs once, after the loop (M5.9).", whyOut: "The unindented line is outside the loop and runs once at the end (M5.9)." });
    else st.push({ line: 2, out: null, vars: { lengths: `[${vals.join(", ")}]`, length: vals.at(-1) }, note: "No elements are left, so the loop finishes. Three iterations, three output lines." });
    return st;
  };
  const box = h("div");
  const pick = (k) => {
    box.replaceChildren();
    if (k === 0) stepper(box, { lines: ["lengths = [181, 186, 195]", "", "for length in lengths:", "    print(length)"], names: ["lengths", "length"], steps: mk([181, 186, 195], false), iter: { heads: ["Iteration", "length", "Output"] } });
    else stepper(box, { lines: ["lengths = [17, 24, 31]", "for length in lengths:", "    print(length)", 'print("Finished")'], names: ["lengths", "length"], steps: mk([17, 24, 31], true), iter: { heads: ["Iteration", "length", "Output"] } });
  };
  const cq = numIn({ "aria-label": "Predicted number of output lines" });
  const cfb = fbox();
  const tabs = choice(["py09: three recorded lengths", "py13: a line after the loop"], (k) => { pick(k); say(cfb, "", ""); });
  tabs.firstChild.classList.add("on");
  d.append(h("p", { class: "q" }, "Before stepping: how many output lines will the chosen program produce?"), h("div", { class: "row" }, h("label", {}, "Lines", cq), h("button", { type: "button", onclick: () => {
    const py13 = tabs.children[1].classList.contains("on"), right = py13 ? 4 : 3, a = readNum(cq);
    if (a == null) return say(cfb, "bad", "Type a number.");
    say(cfb, close(a, right) ? "good" : "bad", close(a, right) ? `Yes, ${right}.` : close(a, 1) ? `The loop body runs once for each of the three elements, so it is not 1 (M5.8). The answer is ${right}.` : close(a, 6) && py13 ? 'If "Finished" were printed every time it would be 6, but it is not indented, so it runs once (M5.9). The answer is 4.' : `The answer is ${right}: one line per element${py13 ? ", plus Finished once" : ""}.`);
  } }, "Check")), cfb, tabs, box);
  pick(0);
};

W["I5.6"] = (d) => {
  title(d, "Trace the complete model program", "For each iteration, predict the displayed estimate. The recorded masses stay in their own table.");
  const ids = [1, 2, 3], vals = [181, 186, 195], masses = [3750, 3800, 3250];
  const L = "[181, 186, 195]";
  const st = [{ line: 0, out: null, vars: { lengths: L }, note: "The list of three recorded flipper lengths is stored." }];
  vals.forEach((v, k) => {
    const dlt = v - 200, ch = 50 * dlt, e = ch + 4200;
    st.push({ line: 2, out: null, vars: { lengths: L, length: v }, note: `Iteration ${k + 1}: list position ${k} (original observation ${ids[k]}), so <code>length</code> names ${v}.` });
    st.push({ line: 3, out: String(e), vars: { lengths: L, length: v }, note: `${v} − 200 = ${num(dlt)}; 50 × ${par(dlt)} = ${num(ch)}; ${num(ch)} + 4200 = ${e}. Python displays ${e}, a model estimate. The recorded mass of original observation ${ids[k]} is still ${masses[k]} g.`,
      whyOut: `It is the model estimate, worked out from the flipper length, not the recorded mass ${masses[k]} and not the list position ${k}.`, iter: { n: k + 1, cells: [String(k + 1), String(ids[k]), String(v), String(e)] } });
  });
  st.push({ line: 2, out: null, vars: { lengths: L, length: 195 }, note: "No elements are left. The expression was evaluated three times, giving 3250, 3500 and 3950, in list order. The list itself never changed." });
  stepper(d, { lines: ["lengths = [181, 186, 195]", "", "for length in lengths:", "    print(50 * (length - 200) + 4200)"], names: ["lengths", "length"], steps: st, iter: { heads: ["Iteration", "Original ID", "length", "Displayed estimate"] } });
  d.append(h("p", { class: "muted" }, "Recorded body masses (unchanged by the program)"), cellTable(["Original ID", "Flipper (mm)", "Recorded mass (g)", "Model estimate (g)"], ids.map((id, k) => ({ key: id, cells: [{ html: String(id) }, { html: String(vals[k]) }, { html: String(masses[k]) }, { html: String(50 * (vals[k] - 200) + 4200) }] }))),
    h("p", { class: "muted" }, "None of the estimates equals its recorded mass: the model approximates, the records are measurements."));
};

// Display-only Python boxes: predict, then reveal the verified output.

export { W };
