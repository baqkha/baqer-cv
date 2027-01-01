// Load only the requested page. The full searchable PDF is always linked.
const report = document.querySelector("#rapport details");
const documentKind = report.dataset.kind || "Projektrapport";
const reader = report.querySelector(".reader");
const pdf = document.querySelector(".pdf-link");
const total = Number(report.dataset.pages);
const select = reader.querySelector("select");
const previous = reader.querySelector(".prev");
const next = reader.querySelector(".next");
const zoom = reader.querySelector(".zoom");
const paper = reader.querySelector(".paper");
const sheet = paper.querySelector("img");
const nativePDF =
  location.protocol !== "file:" &&
  navigator.pdfViewerEnabled &&
  matchMedia("(min-width: 900px)").matches;

function showPage(number) {
  select.value = String(number);
  previous.disabled = number === 1;
  next.disabled = number === total;
  sheet.alt =
    documentKind +
    " " +
    report.dataset.code +
    ", sida " +
    number +
    " av " +
    total;
  sheet.src =
    "../rapporter/sidor/" + report.dataset.code + "/" + number + ".webp";
  paper.scrollTo(0, 0);
}
function initReader() {
  if (nativePDF) {
    const frame = document.createElement("iframe");
    frame.src = pdf.href;
    frame.title = documentKind + " " + report.dataset.code;
    const fallback = document.createElement("button");
    fallback.textContent = "Byt till sidvisning";
    fallback.onclick = () => {
      frame.remove();
      fallback.remove();
      reader.hidden = false;
      showPage(1);
    };
    reader.hidden = true;
    reader.before(fallback, frame);
  } else showPage(1);
}
for (let n = 1; n <= total; n++) select.add(new Option(n, n));
previous.onclick = () => showPage(Number(select.value) - 1);
next.onclick = () => showPage(Number(select.value) + 1);
select.onchange = () => showPage(Number(select.value));
zoom.onclick = () => {
  const active = paper.classList.toggle("zoomed");
  zoom.setAttribute("aria-pressed", String(active));
  zoom.textContent = active ? "Visa hela sidan" : "Förstora texten";
};
report.addEventListener(
  "toggle",
  () => {
    if (report.open) initReader();
  },
  { once: true },
);

const fullscreen = reader.querySelector(".fullscreen");
if (document.fullscreenEnabled && reader.requestFullscreen) {
  fullscreen.hidden = false;
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await reader.requestFullscreen();
    } catch {
      fullscreen.hidden = true;
    }
  };
  document.addEventListener("fullscreenchange", () => {
    fullscreen.textContent = document.fullscreenElement
      ? "Avsluta helskärm"
      : "Helskärm";
  });
}
reader.addEventListener("keydown", (event) => {
  if (event.target === select || paper.classList.contains("zoomed")) return;
  if (event.key === "ArrowLeft") previous.click();
  if (event.key === "ArrowRight") next.click();
});
