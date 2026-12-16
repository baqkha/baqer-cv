const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#nav");
const compact = window.matchMedia("(max-width: 740px)");

// The links remain visible if JavaScript is unavailable.
menuButton.hidden = false;

function setExpanded(expanded) {
  menuButton.setAttribute("aria-expanded", String(expanded));
}

menuButton.addEventListener("click", () => {
  setExpanded(menuButton.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("click", (event) => {
  if (!menuButton.contains(event.target)) setExpanded(false);
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuButton.getAttribute("aria-expanded") === "true"
  ) {
    setExpanded(false);
    menuButton.focus();
  }
});

navigation.addEventListener("focusout", (event) => {
  if (
    !navigation.contains(event.relatedTarget) &&
    event.relatedTarget !== menuButton
  ) {
    setExpanded(false);
  }
});

compact.addEventListener("change", () => setExpanded(false));
