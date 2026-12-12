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

const resumeProgress = document.querySelector(".resume-progress div");
if (resumeProgress) {
  function updateResumeProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    resumeProgress.style.transform = "scaleX(" + fraction + ")";
  }
  window.addEventListener("scroll", updateResumeProgress, { passive: true });
  window.addEventListener("resize", updateResumeProgress);
  updateResumeProgress();
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const resumeObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("cv-visible");
        resumeObserver.unobserve(entry.target);
      }
    });
    document.querySelectorAll(".resume-section").forEach(section => resumeObserver.observe(section));
  }
}

const copyEmail = document.querySelector("#copy-email");
if (copyEmail && navigator.clipboard?.writeText) {
  copyEmail.hidden = false;
  copyEmail.addEventListener("click", async () => {
    const feedback = document.querySelector("#copy-feedback");
    const isEnglish = document.documentElement.lang === "en";
    try {
      await navigator.clipboard.writeText(document.querySelector(".contact-email").textContent);
      feedback.textContent = isEnglish ? "Email address copied." : "Adresse copiée.";
    } catch {
      feedback.textContent = isEnglish ? "Select the address above to copy it." : "Sélectionne l’adresse ci-dessus pour la copier.";
    }
  });
}
