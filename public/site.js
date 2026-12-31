// The tabs: choosing a name shows that page of the Mac app.
(() => {
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const view = document.getElementById('view');
  const shot = document.getElementById('shot');
  const fact = document.getElementById('fact');
  let latest = 0;
  const show = async (tab, focus) => {
    if (tab.getAttribute('aria-selected') === 'true') return;
    const turn = ++latest;
    for (const t of tabs) { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
    if (focus) tab.focus();
    tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    view.setAttribute('aria-labelledby', tab.id);
    const next = new Image();
    next.src = `img/${tab.dataset.img}.webp`;
    view.classList.add('swapping');
    await Promise.all([next.decode().catch(() => {}), new Promise((done) => setTimeout(done, 200))]);
    if (turn !== latest) return;
    shot.src = next.src;
    shot.alt = `The ${tab.textContent} tab on the Mac`;
    fact.textContent = tab.dataset.fact;
    view.classList.remove('swapping');
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(tab));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      show(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });
})();
