const root = document.documentElement;
const languageButtons = document.querySelectorAll('[data-lang]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const localize = (fr, en) => root.lang === 'en' ? en : fr;

function setPlayLabel(button) {
  const running = button.classList.contains('playing');
  button.setAttribute('aria-label', running ? localize('Mettre en pause', 'Pause') : localize('Lire l’animation', 'Play animation'));
}

function setLanguage(language) {
  root.lang = language;
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === language));
  }
  for (const button of document.querySelectorAll('[data-player]')) setPlayLabel(button);
  const download = document.querySelector('[data-download]');
  if (download) download.href = './Ilyes-Tair-CV-' + language.toUpperCase() + '.pdf';
  document.querySelector('#copy-feedback')?.replaceChildren();
}
try {
  if (localStorage.getItem('portfolio-language') === 'en') setLanguage('en');
} catch { /* The switcher also works with storage disabled. */ }
for (const button of languageButtons) {
  button.addEventListener('click', () => {
    setLanguage(button.dataset.lang);
    try { localStorage.setItem('portfolio-language', root.lang); } catch {}
  });
}

const menu = document.querySelector('.menu');
const bar = document.querySelector('.bar');
const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
menu.hidden = false;
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
});
document.addEventListener('click', event => {
  if (!bar.contains(event.target) || event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
bar.addEventListener('focusout', event => {
  if (!bar.contains(event.relatedTarget)) closeMenu();
});

const progress = document.querySelector('.reading');
function updateProgress() {
  const track = root.scrollHeight - window.innerHeight;
  const fraction = track > 0 ? Math.max(0, Math.min(1, scrollY / track)) : 0;
  progress.style.transform = 'scaleX(' + fraction + ')';
}
window.addEventListener('scroll', updateProgress, {passive:true});
window.addEventListener('resize', updateProgress);
updateProgress();

document.querySelector('#print')?.addEventListener('click', () => window.print());
const copyEmail = document.querySelector('#copy-email');
if (copyEmail && navigator.clipboard?.writeText) {
  copyEmail.hidden = false;
  copyEmail.addEventListener('click', async () => {
    const address = document.querySelector('.contact-email');
    const feedback = document.querySelector('#copy-feedback');
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      feedback.textContent = localize('Adresse copiée.', 'Email address copied.');
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(address);
      feedback.textContent = localize('Adresse sélectionnée. Utilisez la commande Copier.', 'Address selected. Use the Copy command.');
    }
  });
}

function crankRenderer(figure) {
  const shaft = figure.querySelector('#shaft');
  const rod = figure.querySelector('#linkage');
  const piston = figure.querySelector('#piston');
  const pin = figure.querySelector('#piston-mark');
  const guide = figure.querySelector('#piston-guide');
  const rodPin = figure.querySelector('#rod-mark');
  const rodGuide = figure.querySelector('#rod-guide');
  return degrees => {
    const radians = degrees * Math.PI / 180;
    const dx = 43 * Math.cos(radians);
    const dy = Math.sqrt(134 ** 2 - dx ** 2);
    const y = 281 + 43 * Math.sin(radians) - dy;
    const tilt = -Math.atan2(dx, dy) * 180 / Math.PI;
    shaft.setAttribute('transform', 'rotate(' + degrees + ')');
    rod.setAttribute('transform', 'translate(278 ' + y + ') rotate(' + tilt + ')');
    piston.setAttribute('transform', 'translate(278 ' + y + ')');
    pin.setAttribute('cy', y + 6);
    guide.setAttribute('d', 'M244 ' + (y + 6) + 'H150L114 111H24');
    const bx = 278 + dx * .55;
    const by = y + dy * .55;
    rodPin.setAttribute('cx', bx);
    rodPin.setAttribute('cy', by);
    rodGuide.setAttribute('d', 'M' + bx + ' ' + by + 'L405 130H521');
  };
}

function liftRenderer(figure) {
  const trolley = figure.querySelector('.trolley');
  const rope = figure.querySelector('.rope');
  const reel = figure.querySelector('.reel');
  const scene = figure.querySelector('.lift-scene');
  const zoom = figure.querySelector('.zoom');
  const whole = scene.getAttribute('viewBox');
  const bearings = figure.querySelectorAll('.bearing');
  let position = 0;
  let enlarged = false;
  function followCarriage() {
    // The camera tracks the rail, keeping both drum and platform in frame at the ends.
    const x = Math.max(0, Math.min(440, 142 + position * Math.cos(35*Math.PI/180) - 158));
    const y = Math.max(-50, Math.min(249, 318 - position * Math.sin(35*Math.PI/180) - 77));
    scene.setAttribute('viewBox', enlarged ? [x,y,320,218.1053].join(' ') : whole);
  }
  zoom.hidden = false;
  zoom.addEventListener('click', () => {
    enlarged = !enlarged;
    figure.classList.toggle('enlarged', enlarged);
    zoom.setAttribute('aria-pressed', String(enlarged));
    followCarriage();
  });
  const views = figure.querySelectorAll('[data-view]');
  for (const view of views) {
    view.addEventListener('click', () => {
      figure.classList.toggle('schematic', view.dataset.view === 'kinematic');
      for (const other of views) other.setAttribute('aria-pressed', String(other === view));
    });
  }
  return percent => {
    // All three motions use a single displacement in the rail's local coordinates.
    const travel = 530 * percent / 100;
    position = travel;
    if (enlarged) followCarriage();
    for (const bearing of bearings) {
      const sign = bearing.classList.contains('upper') ? 1 : -1;
      bearing.setAttribute('transform', 'rotate(' + (sign * travel / 5.3 * 180 / Math.PI) + ')');
    }
    trolley.setAttribute('transform', 'translate(' + travel + ' 0)');
    rope.setAttribute('d', 'M' + travel + ' -19H581');
    reel.setAttribute('transform', 'rotate(' + (travel / 19 * 180 / Math.PI) + ')');
  };
}

function setupAnimation(figure) {
  const controls = figure.querySelector('.controls');
  const play = figure.querySelector('[data-player]');
  const slider = figure.querySelector('input');
  const readout = figure.querySelector('.readout');
  const lift = figure.dataset.mechanism === 'lift';
  const render = lift ? liftRenderer(figure) : crankRenderer(figure);
  let running = !reducedMotion.matches;
  let visible = false;
  let lastTime;
  let frame;
  let fraction = slider.value / slider.max;
  let phase = lift ? Math.acos(1 - 2 * fraction) : fraction * Math.PI * 2;

  function paint() {
    const value = fraction * slider.max;
    slider.value = Math.round(value);
    slider.style.setProperty('--progress', (fraction * 100) + '%');
    const display = slider.value + (lift ? '%' : '°');
    readout.textContent = display;
    slider.setAttribute('aria-valuetext', display);
    render(value);
  }
  function tick(time) {
    const delta = lastTime === undefined ? 0 : Math.min(time - lastTime, 60);
    lastTime = time;
    phase = (phase + delta * 2 * Math.PI / (lift ? 14500 : 5500)) % (Math.PI * 2);
    fraction = lift ? (1 - Math.cos(phase)) / 2 : phase / (Math.PI * 2);
    paint();
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    lastTime = undefined;
    play.classList.toggle('playing', running);
    setPlayLabel(play);
    if (running && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => { running = !running; update(); });
  slider.addEventListener('input', () => {
    running = false;
    fraction = slider.value / slider.max;
    phase = lift ? Math.acos(1 - 2 * fraction) : fraction * Math.PI * 2;
    paint();
    update();
  });
  document.addEventListener('visibilitychange', update);
  reducedMotion.addEventListener('change', () => { running = !reducedMotion.matches; update(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(figure);
  } else {
    visible = true;
  }
  controls.hidden = false;
  paint();
  update();
}
document.querySelectorAll('[data-mechanism]').forEach(setupAnimation);
