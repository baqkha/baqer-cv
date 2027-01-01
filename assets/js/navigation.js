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

// A case study links back to its own card, including the second row on phones.
const extra = document.querySelector("#other-projects");
const more = document.querySelector("#more-projects");
function expandProjects(open) {
  extra.hidden = compact.matches && !open;
  more.hidden = !compact.matches;
  more.setAttribute("aria-expanded", String(!extra.hidden));
  more.textContent = extra.hidden
    ? "Visa alla 6 LTH-projekt"
    : "Visa färre LTH-projekt";
}
function restoreCard() {
  const card = document.getElementById(location.hash.slice(1));
  if (!card?.classList.contains("project-card")) return;
  if (extra.contains(card)) expandProjects(true);
  card.scrollIntoView({ block: "start", behavior: "instant" });
}
more.addEventListener("click", () => expandProjects(extra.hidden));
compact.addEventListener("change", () => expandProjects(true));
expandProjects(false);
restoreCard();
window.addEventListener("hashchange", restoreCard);
window.addEventListener("pageshow", restoreCard);

const links = Array.from(navigation.querySelectorAll("a"));
const sections = links.map((link) =>
  document.getElementById(link.hash.slice(1)),
);
let active = -1;
function markSection() {
  const current =
    window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4
      ? sections.length - 1
      : sections.findLastIndex(
          (section) =>
            section.getBoundingClientRect().top <= innerHeight * 0.32,
        );
  if (current === active) return;
  links[active]?.removeAttribute("aria-current");
  links[current]?.setAttribute("aria-current", "location");
  active = current;
}
markSection();
window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("resize", markSection);

const copyButton = document.querySelector("#copy-email");
if (navigator.clipboard) {
  copyButton.hidden = false;
  let reset;
  copyButton.addEventListener("click", async () => {
    const email = document.querySelector(".email-row a");
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      copyButton.textContent = "Kopierad ✓";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      copyButton.textContent = "Adress markerad";
    }
    clearTimeout(reset);
    reset = setTimeout(() => {
      copyButton.textContent = "Kopiera e-post";
    }, 3000);
  });
}
