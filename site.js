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

// Slider-crank geometry. The fixed connecting-rod length sets the piston height.
const motion = document.querySelector('[data-motion]');
if (motion) {
  const crank = document.querySelector('#crank');
  const rod = document.querySelector('#rod');
  const face = document.querySelector('#rod-face');
  const pin = document.querySelector('#pin');
  const piston = document.querySelector('#piston');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduced.matches;
  let frame = 0;
  let angle = 0;
  let lastTime;
  function draw(time) {
    if (lastTime !== undefined) angle += Math.min(time - lastTime, 64) * 0.0016;
    lastTime = time;
    const dx = 33 * Math.cos(angle);
    const x = 188 + dx;
    const y = 226 + 33 * Math.sin(angle);
    const height = y - Math.sqrt(105 ** 2 - dx ** 2);
    crank.setAttribute('x2', x);
    crank.setAttribute('y2', y);
    for (const part of [rod, face]) {
      part.setAttribute('y1', height);
      part.setAttribute('x2', x);
      part.setAttribute('y2', y);
    }
    pin.setAttribute('cx', x);
    pin.setAttribute('cy', y);
    piston.setAttribute('transform', 'translate(0 '+height+')');
    frame = requestAnimationFrame(draw);
  }
  function updateMotion() {
    cancelAnimationFrame(frame);
    lastTime = undefined;
    if (playing && !document.hidden) frame = requestAnimationFrame(draw);
    motion.querySelector('[lang=fr]').textContent = playing ? 'Pause' : 'Animer';
    motion.querySelector('[lang=en]').textContent = playing ? 'Pause' : 'Animate';
  }
  motion.hidden = false;
  motion.addEventListener('click', () => { playing = !playing; updateMotion(); });
  reduced.addEventListener('change', () => { playing = !reduced.matches; updateMotion(); });
  document.addEventListener('visibilitychange', updateMotion);
  updateMotion();
}

const liftControl = document.querySelector('.lift-control');
if (liftControl) {
  liftControl.hidden = false;
  liftControl.addEventListener('click', () => {
    const raised = liftControl.closest('figure').classList.toggle('is-raised');
    liftControl.setAttribute('aria-pressed', String(raised));
  });
}
