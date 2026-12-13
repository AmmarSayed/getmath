// Starts the interactions of a lesson page, and hides each explanation that waits for a prediction.

type Widgets = Record<string, (box: HTMLElement) => void>;

// One file for each lesson, loaded only on a page that uses it.
const lessons = import.meta.glob<{ W: Widgets }>("./lesson*.js");

const boxes = [...document.querySelectorAll<HTMLElement>(".w[data-lesson]")];
for (const lesson of new Set(boxes.map((box) => box.dataset.lesson))) {
  const load = lessons[`./lesson${lesson}.js`];
  if (!load) continue;
  void load().then(({ W }) => {
    for (const box of boxes.filter((box) => box.dataset.lesson === lesson)) {
      box.replaceChildren();
      try {
        W[box.dataset.w!](box);
      } catch (error) {
        box.textContent = "This activity could not load.";
        console.error(box.dataset.w, error);
      }
    }
  });
}

for (const gate of document.querySelectorAll<HTMLElement>(".gate")) {
  const bar = document.createElement("div");
  bar.className = "gatebar";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "gatebtn";
  button.textContent = `I've made my prediction: show ${gate.dataset.label}`;
  button.addEventListener("click", () => {
    gate.hidden = false;
    bar.remove();
    // The focus moves to what was revealed: its heading, or the block itself.
    const target = gate.querySelector<HTMLElement>("h2, h3, h4, h5, h6") ?? gate;
    target.tabIndex = -1;
    target.focus();
  });
  bar.append(button);
  gate.before(bar);
  gate.hidden = true;
}
