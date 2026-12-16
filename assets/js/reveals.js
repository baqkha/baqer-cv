// Keep the page readable when motion is disabled or observation is unavailable.
if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const reveals = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add("visible");
        reveals.unobserve(target);
      }
    },
    { threshold: 0.06 },
  );
  document.querySelectorAll("article,details,#kontakt a").forEach((item) => {
    item.classList.add("reveal");
    reveals.observe(item);
  });
}
