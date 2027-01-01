// The original image links also work without JavaScript.
const viewer = document.querySelector("dialog");
const enlarged = viewer.querySelector("img");
if (viewer.showModal) {
  document.querySelectorAll(".enlarge").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      enlarged.src = link.href;
      enlarged.alt = link.querySelector("img").alt;
      viewer.showModal();
    });
  });
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
}

if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
  });
  document.querySelectorAll("figure,.findings").forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });
}

// Keep every screenshot accessible when JavaScript is unavailable.
document.querySelectorAll(".examples").forEach((group) => {
  const figures = Array.from(group.querySelectorAll("figure"));
  if (figures.length < 2) return;

  const choices = document.createElement("div");
  choices.className = "view-switch";
  const buttons = figures.map((figure, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = figure.dataset.view;
    button.addEventListener("click", () => selectView(index));
    choices.append(button);
    return button;
  });

  function selectView(index) {
    figures.forEach((figure, i) => {
      figure.hidden = index !== i;
      buttons[i].setAttribute("aria-pressed", String(index === i));
    });
  }

  group.prepend(choices);
  selectView(0);
});
