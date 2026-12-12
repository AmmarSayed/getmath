// @ts-nocheck
// The interactive parts of lesson 1. `mount.ts` loads this file only on that lesson's page.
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

const W = {};

W.story = (d) => {
  title(d, "The opening story", "Step through the six frames. Frame 4 asks you to predict.");
  let k = 3.75, at = 0, predicted = false;
  const svg = svgBox(320, 200, "");
  const cap = h("p", { class: "frame", "aria-live": "polite" });
  const extra = h("div");
  const back = h("button", { type: "button" }, "Back");
  const next = h("button", { type: "button", class: "primary" }, "Next");
  const count = h("span", { class: "muted" });
  const scale = (x, y, text) => s("g", {},
    s("rect", { x: x - 55, y, width: 110, height: 14, rx: 4, class: "paper" }),
    s("rect", { x: x - 30, y: y + 18, width: 60, height: 22, rx: 4, fill: "#10282a" }),
    s("text", { x, y: y + 34, "text-anchor": "middle", fill: "#7ff0c8", style: "fill:#7ff0c8;font-weight:600" }, text));
  const arrow = (from, op, to) => s("g", {},
    s("rect", { x: 20, y: 80, width: 70, height: 44, rx: 8, class: "paper" }), s("text", { x: 55, y: 107, "text-anchor": "middle", style: "font-size:16px;font-weight:600" }, from),
    s("rect", { x: 230, y: 80, width: 70, height: 44, rx: 8, class: "paper" }), s("text", { x: 265, y: 107, "text-anchor": "middle", style: "font-size:16px;font-weight:600" }, to),
    s("line", { x1: 98, y1: 102, x2: 214, y2: 102, stroke: "var(--accent)", "stroke-width": 4 }), s("path", { d: "M214 92 l14 10 l-14 10 z", class: "acc" }),
    s("text", { x: 160, y: 88, "text-anchor": "middle", style: "font-size:16px;font-weight:600" }, op));
  const frames = [
    ["A researcher records a penguin's mass in grams.", () => [penguin(160, 70, 1.6), scale(160, 115, `${num(1000 * k)} g`)]],
    ["A colleague needs the same measurement in kilograms.", () => [penguin(90, 90, 1.5),
      s("rect", { x: 170, y: 40, width: 120, height: 120, rx: 6, class: "paper" }),
      s("text", { x: 182, y: 66 }, "Recording sheet"), s("text", { x: 182, y: 100 }, "Mass (kg):"), s("line", { x1: 182, y1: 126, x2: 276, y2: 126, class: "stroke", "stroke-dasharray": "3 3" })]],
    ["Each kilogram contains 1000 grams.", () => {
      const g = [s("rect", { x: 20, y: 60, width: 80, height: 80, rx: 8, class: "acc" }), s("text", { x: 60, y: 106, "text-anchor": "middle", style: "fill:var(--accent-ink);font-size:18px;font-weight:700" }, "1 kg"), s("text", { x: 120, y: 106, "text-anchor": "middle", style: "font-size:22px" }, "=")];
      for (let i = 0; i < 10; i++) {
        const x = 140 + (i % 5) * 34, y = 50 + Math.floor(i / 5) * 54;
        g.push(s("rect", { x, y, width: 30, height: 46, rx: 4, class: "warm" }), s("text", { x: x + 15, y: y + 27, "text-anchor": "middle", style: "font-size:10px;fill:#1b1b1b" }, "100 g"));
      }
      g.push(s("text", { x: 225, y: 175, "text-anchor": "middle" }, "ten groups of 100 grams"));
      return g;
    }],
    ["Multiplying the mass in kilograms by 1000 gives the mass in grams.", () => [arrow("kg", "× 1000", "g")]],
    ["We need to reverse that operation when starting with grams.", () => [arrow("g", "÷ 1000", "kg")]],
    ["Calling the mass in grams M and the mass in kilograms k, we write M = 1000k.", () => [penguin(70, 90, 1.5), scale(70, 130, `${num(1000 * k)} g`),
      s("text", { x: 150, y: 70, style: "font-size:16px" }, `M = ${num(1000 * k)} g`), s("text", { x: 150, y: 100, style: "font-size:16px" }, `k = ${num(k)} kg`),
      s("text", { x: 150, y: 140, style: "font-size:20px;font-weight:700" }, "M = 1000k")]],
  ];
  const pfb = fbox();
  const predict = h("div", {}, h("p", { class: "q" }, "Predict before Step 5: to go from grams back to kilograms, do we multiply or divide by 1000?"),
    h("div", { class: "row" },
      h("button", { type: "button", onclick: () => { predicted = true; say(pfb, "bad", `Multiplying again goes further the wrong way: ${num(1000 * k)} × 1000 = ${num(1000000 * k)}, not ${num(k)}. Multiplication by 1000 is undone by division by 1000.`); draw(); } }, "Multiply by 1000"),
      h("button", { type: "button", onclick: () => { predicted = true; say(pfb, "good", `Yes. Dividing by 1000 undoes multiplying by 1000: ${num(1000 * k)} ÷ 1000 = ${num(k)}.`); draw(); } }, "Divide by 1000")), pfb);
  const sl = slider("Penguin's mass in kilograms, k =", 2.5, 6.5, 0.05, k, (v) => { k = v; draw(); });
  function draw() {
    const [text, pic] = frames[at];
    svg.replaceChildren(...pic());
    svg.setAttribute("aria-label", `Frame ${at + 1}: ${text}`);
    cap.textContent = text;
    count.textContent = `Frame ${at + 1} of 6`;
    back.disabled = at === 0;
    next.disabled = at === 5 || (at === 3 && !predicted);
    extra.replaceChildren(...(at === 3 ? [predict] : at === 5 ? [sl, h("p", { class: "muted" }, "Move the slider. The penguin and its mass stay the same thing; only the unit changes.")] : []));
  }
  back.onclick = () => { at--; draw(); };
  next.onclick = () => { at++; draw(); };
  d.append(svg, cap, extra, h("div", { class: "row" }, back, next, h("button", { type: "button", onclick: () => { at = 0; draw(); } }, "Start again"), count));
  sl.set();
  draw();
};

W.numberline = (d) => {
  title(d, "Explore the number line", "Move the point. Notice the numbers between the marks.");
  const svg = svgBox(320, 80, "Number line from minus 4 to 4");
  const out = h("p", { "aria-live": "polite" });
  const X = (v) => 20 + ((v + 4) / 8) * 280;
  const sl = slider("Point at", -4, 4, 0.05, 0.5, (v) => {
    svg.replaceChildren(s("line", { x1: 10, y1: 40, x2: 310, y2: 40, class: "stroke" }), s("path", { d: "M310 34 l8 6 l-8 6 z", fill: "currentColor" }), s("path", { d: "M10 34 l-8 6 l8 6 z", fill: "currentColor" }));
    for (let i = -4; i <= 4; i++) svg.append(s("line", { x1: X(i), y1: 33, x2: X(i), y2: 47, class: "stroke" }), s("text", { x: X(i), y: 66, "text-anchor": "middle" }, num(i)));
    svg.append(s("circle", { cx: X(v), cy: 40, r: 7, class: "warm" }));
    const lo = Math.floor(v + 1e-9);
    out.textContent = Math.abs(v - Math.round(v)) < 1e-9 ? `The point is exactly at ${num(v)}, one of the marked positions.` : `The point is at ${num(v)}. It lies between ${num(lo)} and ${num(lo + 1)}.`;
  });
  const jump = (v) => { sl.input.value = v; sl.set(); };
  d.append(svg, sl, h("div", { class: "row" },
    h("button", { type: "button", onclick: () => jump(0.5) }, "One half"),
    h("button", { type: "button", onclick: () => jump(-2.5) }, `${M}2.5`),
    h("button", { type: "button", onclick: () => jump(1.4) }, "About √2")), out);
  sl.set();
};

W["I1.1"] = (d) => {
  title(d, "Which categories contain this number?", "Pick a number, tick every category it belongs to, then check.");
  const cats = ["Natural", "Integer", "Rational", "Real"];
  const nums = [
    { l: "0", c: [1, 1, 1, 1], why: "In GetMath zero is a natural number. Every natural number is also an integer, rational (0 = 0/1) and real." },
    { l: `${M}4`, c: [0, 1, 1, 1], why: `${M}4 is the negative of a whole number, so it is an integer but not natural. It is rational because ${M}4 = ${M}4/1, and it is real.` },
    { l: "3/5", c: [0, 0, 1, 1], why: "3/5 is a ratio of two integers, so it is rational and real. It is not a whole number." },
    { l: "1.25", c: [0, 0, 1, 1], why: "1.25 = 125/100 = 5/4, a ratio of integers, so it is rational and real. It is not whole." },
    { l: "√2", c: [0, 0, 0, 1], why: "√2 cannot be written as a ratio of integers, so it is irrational. It is still real: about 1.414." },
  ];
  let cur = 0;
  const box = h("div", { class: "checks" });
  const ticks = cats.map((c) => { const i = h("input", { type: "checkbox" }); box.append(h("label", {}, i, c)); return i; });
  const big = h("div", { class: "big", "aria-live": "polite" });
  const fb = fbox();
  const svg = svgBox(320, 220, "Nested boxes of number categories");
  const cards = h("div", { class: "cards", role: "group", "aria-label": "Numbers" });
  const btns = nums.map((n, i) => { const b = h("button", { type: "button", onclick: () => pick(i) }, n.l); cards.append(b); return b; });
  function nest(hl, dot) {
    const R = [[5, 5, 310, 210, "Real"], [15, 30, 220, 180, "Rational"], [25, 60, 170, 140, "Integers"], [35, 95, 110, 95, "Natural"]];
    svg.replaceChildren(...R.map(([x, y, w, hh, t], i) => s("g", {},
      s("rect", { x, y, width: w, height: hh, rx: 10, class: "paper" + (hl && hl[3 - i] ? " hl" : "") }),
      s("text", { x: x + 8, y: y + 18, style: "font-weight:600" }, t))));
    svg.append(s("text", { x: 275, y: 40, "text-anchor": "middle" }, "Irrational"));
    if (dot) svg.append(s("circle", { cx: dot[0], cy: dot[1], r: 7, class: "warm" }), s("text", { x: dot[0], y: dot[1] + 22, "text-anchor": "middle", style: "font-weight:700" }, nums[cur].l));
  }
  const spots = { 4: [90, 150], 3: [170, 120], 2: [212, 95], 1: [275, 120] };
  function pick(i) {
    cur = i;
    btns.forEach((b, j) => { b.classList.toggle("on", j === i); b.setAttribute("aria-pressed", j === i); });
    ticks.forEach((t) => (t.checked = false));
    big.textContent = nums[i].l;
    say(fb, "", "");
    nest(null, null);
  }
  function check() {
    const n = nums[cur], got = ticks.map((t) => (t.checked ? 1 : 0));
    const ok = got.every((g, i) => g === n.c[i]);
    if (ok) {
      say(fb, "good", "Correct. " + n.why);
      nest(n.c, spots[n.c.reduce((a, b) => a + b, 0)]);
      return;
    }
    let msg;
    const picked = got.reduce((a, b) => a + b, 0);
    if (cur === 0 && (!got[0] || !got[1])) msg = "Zero is an integer, and in GetMath zero is a natural number too.";
    else if (cur === 3 && !got[2]) msg = "A decimal that stops is rational: 1.25 = 5/4.";
    else if (cur === 4 && got[2]) msg = "√2 cannot be written as a fraction of two integers, so it is not rational.";
    else if (picked === 1 && n.c.reduce((a, b) => a + b, 0) > 1) msg = "A number can belong to several categories at once. The boxes sit inside each other.";
    else msg = "Not quite. Think about each category in turn: whole and not negative? whole? a ratio of integers? on the number line?";
    say(fb, "bad", msg + " Try again, or show the answer.");
  }
  function reveal() {
    ticks.forEach((t, i) => (t.checked = !!nums[cur].c[i]));
    check();
  }
  d.append(cards, big, box, h("div", { class: "row" }, h("button", { type: "button", class: "primary", onclick: check }, "Check"), h("button", { type: "button", onclick: reveal }, "Show the answer")), fb, svg);
  pick(0);
};

W.groups = (d) => {
  title(d, "Count the markers", "Change the numbers. The same three numbers can mean two different calculations.");
  let a = 3, b = 4, c = 2, shown = false;
  const left = svgBox(10, 10, ""), right = svgBox(10, 10, "");
  const lt = h("p", { class: "eq" }), rt = h("p", { class: "eq" });
  const show = h("button", { type: "button", onclick: () => { shown = true; show.remove(); draw(); } }, "Show the totals");
  function group(x, n1, n2) {
    const g = [s("rect", { x, y: 6, width: 84, height: 68, rx: 10, class: "paper" })];
    for (let i = 0; i < n1 + n2; i++) g.push(s("circle", { cx: x + 14 + (i % 5) * 14, cy: 22 + Math.floor(i / 5) * 16, r: 5.5, class: i < n1 ? "dot" : "dot2" }));
    return g;
  }
  function draw() {
    const lw = a * 92 + (c ? 20 + Math.ceil(c / 2) * 14 : 0), rw = a * 92;
    left.setAttribute("viewBox", `0 0 ${lw} 80`);
    right.setAttribute("viewBox", `0 0 ${rw} 80`);
    left.replaceChildren(...[...Array(a)].flatMap((_, i) => group(i * 92, b, 0)));
    for (let i = 0; i < c; i++) left.append(s("circle", { cx: a * 92 + 14 + Math.floor(i / 2) * 14, cy: 30 + (i % 2) * 16, r: 5.5, class: "dot2" }));
    right.replaceChildren(...[...Array(a)].flatMap((_, i) => group(i * 92, b, c)));
    left.setAttribute("aria-label", `${a} groups of ${b} markers and ${c} extra markers outside the groups`);
    right.setAttribute("aria-label", `${a} groups, each with ${b} markers and ${c} extra markers`);
    lt.innerHTML = `${a} × ${b} + ${c}` + (shown ? ` = ${a * b} + ${c} = <b>${a * b + c}</b>` : "");
    rt.innerHTML = `${a} × (${b} + ${c})` + (shown ? ` = ${a} × ${b + c} = <b>${a * (b + c)}</b>` : "");
  }
  d.append(slider("Groups", 1, 5, 1, a, (v) => { a = v; draw(); }), slider("Markers in each group", 1, 6, 1, b, (v) => { b = v; draw(); }), slider("Extra markers", 0, 4, 1, c, (v) => { c = v; draw(); }),
    h("div", { class: "pair" }, h("div", { class: "panel" }, h("p", { class: "muted" }, "Extras outside the groups"), left, lt), h("div", { class: "panel" }, h("p", { class: "muted" }, "Extras inside every group"), right, rt)), show);
  draw();
};

W["I1.2"] = (d) => {
  title(d, "Choose the next operation", "Predict the value, then pick each step. Only the part you choose is worked out.");
  const sup = (b, e) => `${b}<sup>${e}</sup>`;
  const ex = [
    { t: `${M}3²`, e: `${M}${sup(3, 2)}`, a: -9, steps: [{ q: "What happens first?", o: [["Square 3, then apply the minus sign", 1, `Right. Without parentheses the power belongs to 3 alone, so ${M}3² = ${M}(3²).`], ["Square " + M + "3", 0, `Not here. The minus sign sits outside the power, so it is applied after squaring. To square ${M}3 you need parentheses: (${M}3)².`]], r: `${M}(9) = ${M}9` }] },
    { t: `(${M}3)²`, e: sup(`(${M}3)`, 2), a: 9, steps: [{ q: "What happens first?", o: [["Square " + M + "3: the parentheses make " + M + "3 the base", 1, `Right: (${M}3) × (${M}3) = 9.`], ["Square 3, then apply the minus sign", 0, `The parentheses put the minus sign inside the base, so the whole of ${M}3 is squared.`]], r: `(${M}3) × (${M}3) = 9` }] },
    { t: "12 ÷ 3 × 2", e: "12 ÷ 3 × 2", a: 8, steps: [{ q: "Which operation first?", o: [["12 ÷ 3", 1, "Right. Division and multiplication have equal rank, so work from left to right."], ["3 × 2", 0, "Multiplication does not come first just because it is multiplication. The two have equal rank, so go from left to right."]], r: "4 × 2" }, { q: "Next:", o: [["4 × 2", 1, ""]], r: "8" }] },
    { t: "12 ÷ (3 × 2)", e: "12 ÷ (3 × 2)", a: 2, steps: [{ q: "Which operation first?", o: [["3 × 2", 1, "Right. The parentheses group 3 × 2, so it comes first."], ["12 ÷ 3", 0, "The parentheses change the order: the grouped part comes first."]], r: "12 ÷ 6" }, { q: "Next:", o: [["12 ÷ 6", 1, ""]], r: "2" }] },
    { t: "√49", e: "√49", a: null, steps: [{ q: "What is √49?", o: [["7", 1, "Right. The square-root sign gives the non-negative root only."], [`7 and ${M}7`, 0, `Both 7 and ${M}7 square to 49, but the sign √ asks for one number: the non-negative one.`], [`${M}7`, 0, "√ gives the non-negative root, so it is 7."]], r: "√49 = 7" },
      { q: "A different question: which numbers give 49 when squared?", o: [[`7 and ${M}7`, 1, `Right. 7 × 7 = 49 and (${M}7) × (${M}7) = 49. Finding numbers whose square is 49 is not the same as evaluating √49.`], ["Only 7", 0, `Try (${M}7) × (${M}7). A negative times a negative is positive, so ${M}7 works too.`]], r: `${sup("□", 2)} = 49 for □ = 7 or □ = ${M}7` }] },
    { t: `2 × (1 + 3)² ${M} 5`, e: `2 × ${sup("(1 + 3)", 2)} ${M} 5`, a: 27, steps: [
      { q: "Which operation first?", o: [["1 + 3", 1, "Right. Parentheses first."], ["2 × 1", 0, "The 1 belongs to the group (1 + 3), so it can't be multiplied out of it."], ["3²", 0, "The power applies to the whole group (1 + 3), so the group comes first."]], r: `2 × ${sup(4, 2)} ${M} 5` },
      { q: "Next?", o: [["4²", 1, "Right. Powers before multiplication."], ["2 × 4", 0, "The power belongs to 4 alone and comes before multiplication: square 4 first."]], r: `2 × 16 ${M} 5` },
      { q: "Next?", o: [["2 × 16", 1, "Right. Multiplication before subtraction."], [`16 ${M} 5`, 0, "Multiplication comes before subtraction."]], r: `32 ${M} 5` },
      { q: "Next:", o: [[`32 ${M} 5`, 1, ""]], r: "27" }] },
  ];
  const cards = h("div", { class: "cards", role: "group", "aria-label": "Expressions" });
  const stage = h("div");
  const btns = ex.map((e, i) => { const b = h("button", { type: "button", onclick: () => start(i), html: e.t }); cards.append(b); return b; });
  function start(i) {
    btns.forEach((b, j) => { b.classList.toggle("on", j === i); b.setAttribute("aria-pressed", j === i); });
    const e = ex[i];
    let step = 0, guess = null;
    const big = h("div", { class: "big", html: e.e, "aria-live": "polite" });
    const hist = h("ol", { class: "hist" });
    const fb = fbox();
    const area = h("div");
    function ask() {
      if (step === e.steps.length) {
        const g = guess == null ? "" : guess === e.a ? " It matches your prediction." : ` You predicted ${num(guess)}.`;
        area.replaceChildren(h("p", { class: "q" }, e.a == null ? "Both questions answered." : `Final value: ${num(e.a)}.${g}`));
        return;
      }
      const st = e.steps[step];
      area.replaceChildren(h("p", { class: "q" }, st.q), h("div", { class: "opts" }, st.o.map(([t, ok, f]) => h("button", { type: "button", html: t, onclick: () => {
        if (!ok) { say(fb, "bad", f); return; }
        say(fb, f ? "good" : "", f);
        hist.append(h("li", { html: st.r }));
        big.innerHTML = st.r.split(" = ").at(-1);
        step++;
        ask();
      } }))));
    }
    const input = h("input", { type: "text", inputmode: "decimal", "aria-label": "Your prediction" });
    const pred = e.a == null ? null : h("div", { class: "row" }, h("label", {}, "Your prediction:", input), h("button", { type: "button", class: "primary", onclick: () => { const v = parseFloat(input.value.replace(/−/g, "-")); guess = isNaN(v) ? null : v; pred.remove(); ask(); } }, "Start"));
    stage.replaceChildren(big, pred || "", area, fb, h("p", { class: "muted" }, "Steps so far:"), hist);
    if (!pred) ask();
  }
  d.append(cards, stage);
  start(0);
};

W["I1.3"] = (d) => {
  title(d, "Give the variable a value", "Each penguin has 2 photographs, and there are 3 group photographs: 2x + 3.");
  const fb = fbox();
  const input = h("input", { type: "number", inputmode: "numeric", "aria-label": "Total photographs when x is 4" });
  const explore = h("div", { hidden: true });
  const svg = svgBox(10, 120, "");
  const eq = h("p", { class: "big", "aria-live": "polite" });
  function check() {
    const v = +input.value;
    const m = { 11: ["good", "Yes: 2 × 4 = 8 individual photographs, plus 3 group photographs, makes 11."], 9: ["bad", "It looks as if 2 and 4 were added. 2x means 2 × x: two photographs for each of the 4 penguins."], 24: ["bad", "2x means 2 multiplied by x. Writing 2 next to 4 as the digits 24 is not the same."], 27: ["bad", "2x means 2 multiplied by x. Writing 2 next to 4 as the digits 24 is not the same."], 8: ["bad", "Don't forget the 3 group photographs. The constant stays 3 whatever x is."], 14: ["bad", "The 3 is added after multiplying: 2 × 4 + 3, not 2 × (4 + 3)."] }[v] || ["bad", "Count 2 photographs for each of the 4 penguins, then add the 3 group photographs."];
    say(fb, m[0], m[1]);
    explore.hidden = false;
  }
  const sl = slider("Number of penguins, x =", 0, 8, 1, 4, (x) => {
    svg.setAttribute("viewBox", `0 0 ${Math.max(x, 1) * 44 + 120} 120`);
    svg.setAttribute("aria-label", `${x} penguins with 2 photographs each, and 3 group photographs`);
    svg.replaceChildren();
    for (let i = 0; i < x; i++) svg.append(penguin(22 + i * 44, 34, 0.75), s("rect", { x: 6 + i * 44, y: 70, width: 15, height: 20, rx: 2, class: "acc" }), s("rect", { x: 24 + i * 44, y: 70, width: 15, height: 20, rx: 2, class: "acc" }));
    const gx = Math.max(x, 1) * 44 + 10;
    for (let i = 0; i < 3; i++) svg.append(s("rect", { x: gx + i * 34, y: 52, width: 28, height: 38, rx: 3, class: "warm" }));
    svg.append(s("text", { x: gx, y: 110 }, "group photos"));
    eq.innerHTML = `2<i>x</i> + 3 = 2 × ${x} + 3 = ${2 * x} + 3 = ${2 * x + 3}`;
  });
  const task = (q, right, then) => {
    const f = fbox();
    return h("div", { class: "panel" }, h("p", { html: q }), h("div", { class: "row" },
      h("button", { type: "button", onclick: () => say(f, right === 0 ? "good" : "bad", right === 0 ? then : "Here the value of x is already given, so there is nothing to find. Substitute it.") }, "Substitute a value"),
      h("button", { type: "button", onclick: () => say(f, right === 1 ? "good" : "bad", right === 1 ? then : "Here x is unknown. You need the value of x that makes the equation true.") }, "Find the unknown")), f);
  };
  explore.append(sl, svg, eq, h("p", { class: "muted" }, "Only the individual photographs change with x. The 3 is a constant."),
    h("p", { class: "q" }, "Evaluate or solve? Decide for each card."),
    h("div", { class: "pair" }, task("Work out 2<i>x</i> + 3 when <i>x</i> = 5.", 0, "Right: evaluate. 2 × 5 + 3 = 13."), task("Find <i>x</i> when 2<i>x</i> + 3 = 13.", 1, "Right: solve. The value that works is x = 5, because 2 × 5 + 3 = 13.")));
  d.append(h("p", { class: "q", html: "If <i>x</i> = 4, how many photographs are there in total?" }), h("div", { class: "row" }, input, h("button", { type: "button", class: "primary", onclick: check }, "Check"), h("button", { type: "button", onclick: () => (explore.hidden = false) }, "Skip to explore")), fb, explore);
  sl.set();
};

function balance(d, presets, start, intro) {
  let orig, cur, hist;
  const big = h("div", { class: "big", "aria-live": "polite" });
  const solLine = h("p", { html: "" });
  const fb = fbox();
  const ol = h("ol", { class: "hist" });
  const op = h("select", { "aria-label": "Operation" }, h("option", { value: "add" }, "Add"), h("option", { value: "sub" }, "Subtract"), h("option", { value: "mul" }, "Multiply by"), h("option", { value: "div" }, "Divide by"));
  const amt = h("input", { type: "text", value: "2", "aria-label": "Amount, a number or a term such as x or 2x", inputmode: "text" });
  const side = h("select", { "aria-label": "Which side" }, h("option", { value: "both" }, "to both sides"), h("option", { value: "left" }, "to the left side only"));
  const svg = svgBox(320, 170, "");
  const cand = h("p", { "aria-live": "polite" });
  let tx = 0;
  const tsl = slider("Test a value: x =", -10, 20, 0.5, 0, (v) => { tx = v; drawBal(); });
  function load(p) {
    orig = { L: p[0], R: p[1] };
    cur = { ...orig };
    hist = [];
    ol.replaceChildren();
    say(fb, "", "");
    draw();
  }
  const sideText = (e) => `${lin(e.L)} = ${lin(e.R)}`;
  function draw() {
    big.innerHTML = sideText(cur);
    const so = solve(orig.L, orig.R), sc = solve(cur.L, cur.R);
    solLine.innerHTML = `Solved by ${solText(sc)}. The original equation is solved by ${solText(so)}. ` + (sameSol(so, sc) ? "<b>Same solutions.</b>" : "<b>The solutions have changed.</b>");
    drawBal();
  }
  function drawBal() {
    const l = evalLin(cur.L, tx), r = evalLin(cur.R, tx);
    const eq = Math.abs(l - r) < 1e-9;
    const ang = eq ? 0 : Math.max(-16, Math.min(16, (r - l) * 2));
    const pan = (x, v) => s("g", { transform: `rotate(${-ang} ${x} 60)` }, s("line", { x1: x, y1: 60, x2: x - 30, y2: 100, class: "stroke" }), s("line", { x1: x, y1: 60, x2: x + 30, y2: 100, class: "stroke" }),
      s("rect", { x: x - 42, y: 100, width: 84, height: 26, rx: 6, class: "paper" }), s("text", { x, y: 118, "text-anchor": "middle", style: "font-weight:600" }, num(v)));
    svg.replaceChildren(s("path", { d: "M160 70 L140 160 L180 160 Z", class: "soft" }),
      s("g", { transform: `rotate(${ang} 160 60)` }, s("line", { x1: 50, y1: 60, x2: 270, y2: 60, stroke: "currentColor", "stroke-width": 5, "stroke-linecap": "round" }), pan(60, l), pan(260, r)),
      s("circle", { cx: 160, cy: 60, r: 6, class: "acc" }));
    svg.setAttribute("aria-label", `Balance: left side ${num(l)}, right side ${num(r)}, ${eq ? "level" : "tipped"}`);
    const ok0 = Math.abs(evalLin(orig.L, tx) - evalLin(orig.R, tx)) < 1e-9;
    cand.innerHTML = `With <i>x</i> = ${num(tx)}: left side ${num(l)}, right side ${num(r)}, so the current equation is <b>${eq ? "true" : "false"}</b>. The original equation is ${ok0 ? "true" : "false"} for this value.`;
  }
  const inverse = { add: "subtract", sub: "add", mul: "divide by", div: "multiply by" };
  function apply() {
    const a = parseAmount(amt.value);
    if (!a) { say(fb, "bad", "Type a number such as 2, 1/3 or 1.5, or a term such as x or 2x."); return; }
    const o = op.value;
    if ((o === "mul" || o === "div") && a.x.n !== 0) { say(fb, "bad", "In this activity, multiply or divide by a number only."); return; }
    if (o === "div" && a.c.n === 0) { say(fb, "bad", "Dividing by zero is undefined: no number multiplied by 0 gives a non-zero result. Nothing was changed."); return; }
    const f = (e) => o === "add" ? { x: fadd(e.x, a.x), c: fadd(e.c, a.c) } : o === "sub" ? { x: fadd(e.x, fneg(a.x)), c: fadd(e.c, fneg(a.c)) } : o === "mul" ? { x: fmul(e.x, a.c), c: fmul(e.c, a.c) } : { x: fdiv(e.x, a.c), c: fdiv(e.c, a.c) };
    const before = solve(cur.L, cur.R);
    hist.push(cur);
    cur = { L: f(cur.L), R: side.value === "both" ? f(cur.R) : cur.R };
    const after = solve(cur.L, cur.R);
    const what = `${op.selectedOptions[0].text.toLowerCase()} ${lin(a)}`;
    ol.append(h("li", { html: `${what} (${side.value === "both" ? "both sides" : "left only"}): ${sideText(cur)}` }));
    if (o === "mul" && a.c.n === 0 && side.value === "both") say(fb, "bad", "Multiplying both sides by zero turns them into 0 = 0, which every number satisfies. The information that picked out the solution is gone, and dividing by zero can't bring it back.");
    else if (side.value === "left") say(fb, "bad", `Only one side changed, so the two sides are no longer guaranteed to be equal. The solution went from ${solText(before)} to ${solText(after)}.`);
    else say(fb, "good", `Same operation on both sides: still solved by ${solText(after)}. You can undo it: ${inverse[o]} ${lin(a)} on both sides.`);
    draw();
  }
  if (intro) d.append(intro);
  if (presets.length > 1) d.append(h("div", { class: "cards" }, presets.map((p) => h("button", { type: "button", html: `${lin(p[0])} = ${lin(p[1])}`, onclick: () => load(p) }))));
  d.append(big, solLine, h("div", { class: "row" }, op, amt, side), h("div", { class: "row" }, h("button", { type: "button", class: "primary", onclick: apply }, "Apply"),
    h("button", { type: "button", onclick: () => { if (hist.length) { cur = hist.pop(); ol.lastChild.remove(); say(fb, "", ""); draw(); } } }, "Undo"),
    h("button", { type: "button", onclick: () => load([orig.L, orig.R]) }, "Start over")), fb, h("p", { class: "muted" }, "Your steps:"), ol, svg, tsl, cand);
  load(presets[start]);
  tsl.set();
}
const P = (lx, lc, rx, rc) => [{ x: F(lx), c: F(lc) }, { x: F(rx), c: F(rc) }];
W["I1.4"] = (d) => {
  title(d, "Keep the same solutions", "Change the equation, then see whether its solutions change. Test values on the balance.");
  const intro = h("div");
  const pf = fbox();
  intro.append(h("p", { class: "q" }, "Predict first: if you do the same thing to both sides, will x = 5 still solve x + 3 = 8? Could new solutions appear?"),
    h("div", { class: "row" }, ["It still solves it, nothing new appears", "The solution changes"].map((t) => h("button", { type: "button", onclick: () => say(pf, "info", "Noted. Now test it: try adding, subtracting, multiplying or dividing, on both sides and on one side only. Try multiplying by 0 too.") }, t))), pf);
  balance(d, [P(1, 3, 0, 8), P(1, 0, 0, 5), P(3, 2, 1, 10)], 0, intro);
};
W.balance2 = (d) => {
  title(d, "Two groups on a balance", "3x + 2 = x + 10. Try subtracting x from both sides, then keep going until x is alone.");
  balance(d, [P(3, 2, 1, 10)], 0, null);
};

W["I1.6"] = (d) => {
  title(d, "How many copies remain?", "Three equal containers hold x each. One is taken away.");
  const fb = fbox();
  const explore = h("div", { hidden: true });
  let n = 3, m = 1, xv = 4, X2 = 2, Y2 = 1;
  const svg = svgBox(10, 70, "");
  const eq = h("p", { class: "eq", "aria-live": "polite" });
  const chk = h("p", {});
  const answers = { "2x": ["good", "Yes. Two equal quantities remain, so 2x. The number in front counts the copies, and you didn't need to know x."], "2": ["bad", "The x doesn't disappear. Two copies of x remain, which we write 2x."], "3": ["bad", "One copy was removed, and the copies are still copies of x: 2x remain."], "x": ["bad", "Only one copy was removed, so two copies of x remain: 2x."] };
  function draw() {
    svg.setAttribute("viewBox", `0 0 ${n * 52 + 4} 70`);
    svg.setAttribute("aria-label", `${n} containers labelled x, ${m} of them removed`);
    svg.replaceChildren(...[...Array(n)].flatMap((_, i) => {
      const gone = i >= n - m;
      return [s("rect", { x: 4 + i * 52, y: 8, width: 44, height: 54, rx: 8, class: gone ? "soft" : "paper", "stroke-dasharray": gone ? "4 3" : null, opacity: gone ? 0.5 : 1 }), s("text", { x: 26 + i * 52, y: 42, "text-anchor": "middle", style: "font:italic 18px KaTeX_Math,Georgia,serif" + (gone ? ";opacity:.4" : "") }, "x")];
    }));
    const t = (c) => (c === 0 ? "0" : (c === 1 ? "" : c) + "<i>x</i>");
    eq.innerHTML = `${t(n)} ${M} ${t(m)} = ${t(n - m)}`;
    chk.innerHTML = `With <i>x</i> = ${xv}: ${n} × ${xv} ${M} ${m} × ${xv} = ${n * xv - m * xv}, and ${n - m} × ${xv} = ${(n - m) * xv}. They agree.`;
  }
  const msl = slider("Containers removed", 0, 3, 1, m, (v) => { m = v; draw(); });
  const unlike = h("p", { "aria-live": "polite" });
  const drawU = () => { unlike.innerHTML = `With <i>x</i> = ${X2} and <i>y</i> = ${Y2}: 2<i>x</i> + 3<i>y</i> = ${2 * X2 + 3 * Y2}, but 5<i>xy</i> = ${5 * X2 * Y2}. ` + (2 * X2 + 3 * Y2 === 5 * X2 * Y2 ? "They agree for these values only by coincidence. Try others." : "Different, so 2x + 3y is not 5xy."); };
  explore.append(slider("Containers", 1, 6, 1, n, (v) => { n = v; msl.input.max = v; if (m > v) { m = v; msl.input.value = v; } msl.set(); }), msl, svg, eq,
    slider("Value of x", 0, 10, 1, xv, (v) => { xv = v; draw(); }), chk,
    h("p", { class: "q" }, "Can unlike terms combine? Does 2x + 3y equal 5xy?"),
    slider("x", 0, 6, 1, X2, (v) => { X2 = v; drawU(); }), slider("y", 0, 6, 1, Y2, (v) => { Y2 = v; drawU(); }), unlike);
  d.append(h("p", { class: "q" }, "After removing one copy of x from three copies, what remains?"),
    h("div", { class: "cards" }, Object.keys(answers).map((k) => h("button", { type: "button", onclick: () => { say(fb, ...answers[k]); explore.hidden = false; } }, k))), fb, explore);
  draw();
  drawU();
};

W.distrib = (d) => {
  title(d, "See the distributive law", "a rows of (b + c) squares can be counted all at once or in two parts.");
  let a = 3, b = 2, c = 4;
  const svg = svgBox(10, 10, "");
  const e1 = h("p", { class: "eq", "aria-live": "polite" }), e2 = h("p", { class: "eq" });
  function draw() {
    const z = 26;
    svg.setAttribute("viewBox", `0 0 ${(b + c) * z + 8} ${a * z + 8}`);
    svg.setAttribute("aria-label", `${a} rows of ${b} plus ${c} squares`);
    svg.replaceChildren();
    for (let r = 0; r < a; r++) for (let k = 0; k < b + c; k++) svg.append(s("rect", { x: 4 + k * z, y: 4 + r * z, width: z - 3, height: z - 3, rx: 3, class: k < b ? "acc" : "warm" }));
    e1.innerHTML = `${a} × (${b} + ${c}) = ${a} × ${b + c} = <b>${a * (b + c)}</b>`;
    e2.innerHTML = `${a} × ${b} + ${a} × ${c} = ${a * b} + ${a * c} = <b>${a * b + a * c}</b>`;
  }
  d.append(slider("a, rows", 1, 6, 1, a, (v) => { a = v; draw(); }), slider("b, blue columns", 1, 6, 1, b, (v) => { b = v; draw(); }), slider("c, orange columns", 1, 6, 1, c, (v) => { c = v; draw(); }), svg, e1, e2,
    h("p", { class: "muted" }, "Whatever the numbers, both counts agree: a(b + c) = ab + ac."));
  draw();
};

W.machine = (d) => {
  title(d, "Run the machine forwards and backwards", "The machine multiplies by 3, then adds 2.");
  const chain = (items) => h("p", { class: "eq", html: items.join(" → ") });
  const f = h("div", { "aria-live": "polite" }), bwd = h("div", { "aria-live": "polite" });
  const yin = h("input", { type: "text", inputmode: "decimal", value: "14", "aria-label": "Output to reverse" });
  let wrong = false;
  const wbtn = h("button", { type: "button", onclick: () => { wrong = !wrong; wbtn.textContent = wrong ? "Undo in the right order" : "Try undoing in the wrong order"; back(); } }, "Try undoing in the wrong order");
  function back() {
    const y = parseFloat(yin.value.replace(/−/g, "-"));
    if (isNaN(y)) { bwd.textContent = "Type a number."; return; }
    bwd.replaceChildren(wrong
      ? h("div", {}, chain([num(y), "÷ 3", num(y / 3), `${M} 2`, `<b>${num(y / 3 - 2)}</b>`]), h("p", { class: "fb bad" }, `That gives ${num(y / 3 - 2)}. Run it forwards: 3 × ${num(y / 3 - 2)} + 2 = ${num(3 * (y / 3 - 2) + 2)}, not ${num(y)}. The last step must be undone first.`))
      : h("div", {}, chain([num(y), `${M} 2`, num(y - 2), "÷ 3", `<b>${num((y - 2) / 3)}</b>`]), h("p", { class: "muted" }, `Check: 3 × ${num((y - 2) / 3)} + 2 = ${num(y)}.`)));
  }
  yin.addEventListener("input", back);
  d.append(h("p", { class: "q" }, "Forwards"), slider("Input", -5, 10, 1, 4, (x) => f.replaceChildren(chain([num(x), "× 3", num(3 * x), "+ 2", `<b>${num(3 * x + 2)}</b>`]))), f,
    h("p", { class: "q" }, "Backwards: start from an output"), h("div", { class: "row" }, h("label", {}, "Output", yin), wbtn), bwd);
  d.querySelector("input[type=range]").dispatchEvent(new Event("input"));
  back();
};

W["I1.5"] = (d) => {
  title(d, "Choose the quantity to isolate", "The same relationship, used in either direction.");
  // Part A: grams and kilograms.
  let k = 3.75;
  const gA = svgBox(320, 210, "Graph of M = 1000k");
  const outA = h("p", { class: "big", "aria-live": "polite" });
  const mIn = h("input", { type: "text", inputmode: "decimal", value: "4200", "aria-label": "Mass in grams" });
  const outB = h("p", { class: "eq", "aria-live": "polite" });
  const drawA = () => { plot(gA, { x0: 0, x1: 8, y0: 0, y1: 8000, f: (x) => 1000 * x, px: k, xl: "k (kg)", yl: "M (g)" }); outA.innerHTML = `<i>M</i> = 1000 × ${num(k)} = ${num(1000 * k)} g`; };
  const drawB = () => { const v = parseFloat(mIn.value.replace(/−/g, "-")); outB.innerHTML = isNaN(v) ? "Type a number." : `<i>k</i> = <i>M</i> ÷ 1000 = ${num(v)} ÷ 1000 = <b>${num(v / 1000)}</b> kg`; };
  mIn.addEventListener("input", drawB);
  // Part B: rearrange y = 4x + 7 step by step.
  let L, R, steps;
  const big = h("div", { class: "big", "aria-live": "polite" });
  const fb = fbox();
  const hist = h("ol", { class: "hist" });
  const reset = () => { L = { x: F(1), c: F(0) }; R = { x: F(4), c: F(7) }; steps = []; hist.replaceChildren(); say(fb, "", ""); drawR(); };
  function drawR() {
    big.innerHTML = `${lin(L, "y")} = ${lin(R)}`;
    if (feq(R.x, F(1)) && R.c.n === 0) {
      const nice = feq(L.x, F(1, 4)) && feq(L.c, F(-7, 4));
      say(fb, "good", `<i>x</i> is alone: <i>x</i> = ${lin(L, "y")}` + (nice ? `, which is the same as <i>x</i> = (<i>y</i> ${M} 7) ÷ 4. Subtract 7, then divide by 4: the reverse of multiply by 4, then add 7.` : "."));
    }
  }
  function op(kind, v, label) {
    const f = (e) => kind === "add" ? { x: e.x, c: fadd(e.c, v) } : kind === "mul" ? { x: fmul(e.x, v), c: fmul(e.c, v) } : { x: fdiv(e.x, v), c: fdiv(e.c, v) };
    const first = steps.length === 0;
    steps.push([L, R]);
    L = f(L); R = f(R);
    hist.append(h("li", { html: `${label} on both sides: ${lin(L, "y")} = ${lin(R)}` }));
    say(fb, "", "");
    if (first && kind === "div") say(fb, "info", `That's allowed, but now you'd have to subtract 7/4 next. Undoing the last operation first (the + 7) keeps the numbers simpler. Use Undo and try subtracting 7.`);
    else if (first && kind === "add" && v.n > 0) say(fb, "bad", "The formula already adds 7. Adding more moves away from x. Use Undo: to reverse + 7, subtract 7.");
    else if (kind === "mul") say(fb, "bad", "Multiplying by 4 makes the coefficient of x bigger. Use Undo: dividing by 4 reverses multiplying by 4.");
    drawR();
  }
  const verify = h("p", { "aria-live": "polite" });
  const gB = svgBox(320, 210, "Graph of y = 4x + 7");
  const vsl = slider("Pick x:", 0, 10, 0.5, 6, (x) => {
    const y = 4 * x + 7;
    verify.innerHTML = `Original: <i>y</i> = 4 × ${num(x)} + 7 = ${num(y)}. Rearranged: <i>x</i> = (${num(y)} ${M} 7) ÷ 4 = ${num((y - 7) / 4)}. Same pair of values, same relationship.`;
    plot(gB, { x0: 0, x1: 10, y0: 0, y1: 50, f: (t) => 4 * t + 7, px: x, xl: "x", yl: "y" });
  });
  // Part C: a coefficient that can be zero.
  const zc = h("p", { "aria-live": "polite" });
  const zsl = slider("a =", -3, 3, 1, 2, (a) => {
    zc.innerHTML = a === 0 ? `With <i>a</i> = 0 the formula is <i>y</i> = 0 × <i>x</i> + 7 = 7 for every <i>x</i>. Rearranging would mean dividing by 0, which is undefined: you cannot recover <i>x</i>. So <i>x</i> = (<i>y</i> ${M} 7) ÷ <i>a</i> needs <i>a</i> ≠ 0.`
      : `<i>y</i> = ${num(a)}<i>x</i> + 7 rearranges to <i>x</i> = (<i>y</i> ${M} 7) ÷ ${num(a)}. With <i>y</i> = 15: <i>x</i> = 8 ÷ ${num(a)} = ${num(8 / a)}.`;
  });
  const S = (t, kind, v) => h("button", { type: "button", onclick: () => op(kind, v, t) }, t);
  d.append(h("p", { class: "q" }, "1. Grams from kilograms: M = 1000k"), slider("k, kilograms", 0, 8, 0.05, k, (v) => { k = v; drawA(); }), outA, gA,
    h("p", { class: "q" }, "Now the other way: you know M and want k."), h("div", { class: "row" }, h("label", {}, "M, grams", mIn)), outB,
    h("p", { class: "q" }, "2. Make x the subject of y = 4x + 7. Predict the order first, then choose operations."), big,
    h("div", { class: "row" }, S(`${M} 7`, "add", F(-7)), S("+ 7", "add", F(7)), S("÷ 4", "div", F(4)), S("× 4", "mul", F(4))),
    h("div", { class: "row" }, h("button", { type: "button", onclick: () => { if (steps.length) { [L, R] = steps.pop(); hist.lastChild.remove(); say(fb, "", ""); drawR(); } } }, "Undo"), h("button", { type: "button", onclick: reset }, "Start over")),
    fb, hist, h("p", { class: "q" }, "Check that both forms describe the same relationship"), vsl, verify, gB,
    h("p", { class: "q" }, "3. What if the number in front of x could be zero? y = ax + 7"), zsl, zc);
  drawA(); drawB(); reset(); vsl.set(); zsl.set();
};

export { W };
