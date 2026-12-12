const buttons = document.querySelectorAll("button[data-lang]");
function setLanguage(language) {
  document.documentElement.lang = language;
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  }
}
try {
  if (localStorage.getItem("portfolio-language") === "en") setLanguage("en");
} catch {}
for (const button of buttons) {
  button.addEventListener("click", () => {
    const language = button.dataset.lang;
    setLanguage(language);
    try { localStorage.setItem("portfolio-language", language); } catch {}
  });
}
document.querySelector("#print")?.addEventListener("click", () => window.print());

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-revealed");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll(".band, .section > h2, .project-card, .contact").forEach((element) => {
    if (element.matches(".project-card")) {
      const index = Array.prototype.indexOf.call(element.parentElement.children, element);
      element.style.setProperty("--reveal-delay", (index * 75) + "ms");
    }
    observer.observe(element);
  });
}
