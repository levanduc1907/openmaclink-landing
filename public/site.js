const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Parts of the page rise into place once.
const seen = new IntersectionObserver((list) => {
  for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('[data-reveal]').forEach((el) => seen.observe(el));

// The highlight slides to the chosen button, as in the app.
const slide = (group, button) => {
  const pill = group.querySelector('.pill');
  pill.style.cssText = `--x:${button.offsetLeft}px;--y:${button.offsetTop}px;--w:${button.offsetWidth}px;--h:${button.offsetHeight}px`;
};
const groups = [];
const choice = (group, attribute, onChange) => {
  const buttons = [...group.querySelectorAll('button')];
  const current = () => buttons.find((b) => b.getAttribute(attribute) === 'true');
  const pick = (button) => {
    if (button === current()) return;
    for (const b of buttons) { b.setAttribute(attribute, b === button); b.tabIndex = b === button ? 0 : -1; }
    slide(group, button);
    onChange?.(button);
  };
  buttons.forEach((b, i) => {
    b.tabIndex = b === current() ? 0 : -1;
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = buttons[(i + step + buttons.length) % buttons.length];
      pick(next); next.focus();
    });
  });
  const place = () => slide(group, current());
  place(); groups.push(place);
  requestAnimationFrame(() => requestAnimationFrame(() => group.classList.add('ready')));
};
addEventListener('resize', () => groups.forEach((place) => place()));
document.querySelectorAll('.seg').forEach((group) => choice(group, 'aria-checked'));

const view = document.getElementById('view'), fact = document.getElementById('fact'), shots = view.querySelector('.shots');
let latest = 0;
choice(document.querySelector('.tabs'), 'aria-selected', async (tab) => {
  const turn = ++latest;
  view.setAttribute('aria-labelledby', tab.id);
  view.classList.add('swapping');
  const next = Object.assign(new Image(2160, 1360), { src: `img/${tab.dataset.img}.webp`, alt: `The ${tab.textContent} tab on the Mac`, className: 'window new' });
  await Promise.all([next.decode().catch(() => {}), new Promise((done) => setTimeout(done, 160))]);
  if (turn !== latest) return;
  const old = [...shots.children];
  shots.append(next);
  setTimeout(() => old.forEach((img) => img.remove()), still ? 0 : 520);
  fact.textContent = tab.dataset.fact;
  view.classList.remove('swapping');
});
// Ready before they are asked for.
addEventListener('load', () => document.querySelectorAll('[role=tab]').forEach((t) => { new Image().src = `img/${t.dataset.img}.webp`; }));

const saved = document.querySelector('.saved');
document.getElementById('dis').addEventListener('click', (e) => {
  const off = saved.classList.toggle('off');
  saved.querySelector('.state').textContent = off ? 'Disconnected' : 'Connected';
  e.target.textContent = off ? 'Connect' : 'Disconnect';
});

// The photo strip drifts, and can be thrown with the mouse or a finger.
const strip = document.querySelector('.strip'), track = strip.firstElementChild;
let x = 0, speed = still ? 0 : -0.35, held = null, shown = false, before = 0;
const move = (now) => {
  const steps = Math.min((now - before) / 16.7, 4); before = now;
  if (held === null) { x += speed * steps; const rest = still ? 0 : speed > 0.35 ? 0.35 : -0.35; speed += (rest - speed) * 0.04 * steps; }
  const half = (track.scrollWidth + 4) / 2;
  x = ((x % half) - half) % half;
  track.style.transform = `translateX(${x}px)`;
  if (shown) requestAnimationFrame(move);
};
new IntersectionObserver(([e]) => { const start = e.isIntersecting && !shown; shown = e.isIntersecting; if (start) { before = performance.now(); requestAnimationFrame(move); } }).observe(strip);
strip.addEventListener('pointerdown', (e) => { held = e.clientX; speed = 0; strip.setPointerCapture(e.pointerId); });
strip.addEventListener('pointermove', (e) => { if (held === null) return; speed = e.clientX - held; x += speed; held = e.clientX; });
for (const end of ['pointerup', 'pointercancel']) strip.addEventListener(end, () => { held = null; });

// The link under the download opens its answer.
document.querySelector('a[href="#verify"]').addEventListener('click', () => { document.getElementById('verify').open = true; });
