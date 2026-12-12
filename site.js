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
