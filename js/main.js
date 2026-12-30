// Project filter
{
  const buttons = document.querySelectorAll('.filter button');
  const items = document.querySelectorAll('#list li');
  buttons.forEach((button) => button.addEventListener('click', () => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    items.forEach((item) => {
      item.hidden = button.dataset.f !== 'All' && item.dataset.c !== button.dataset.f;
    });
  }));
}

// Parallax: each [data-p] element drifts at its own speed. The experience thread draws itself.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const layers = [...document.querySelectorAll('[data-p]')].map((el) => ({ el, speed: +el.dataset.p, box: el.closest('section') }));
  const thread = document.getElementById('thread');
  let queued = false;
  const draw = () => {
    queued = false;
    const vh = innerHeight;
    const still = calm.matches;
    const scale = innerWidth < 860 ? 0.4 : 1;
    layers.forEach(({ el, speed, box }) => {
      if (still) { el.style.transform = ''; return; }
      const hero = box.id === 'home';
      const rect = box.getBoundingClientRect();
      if (!hero && (rect.bottom < -vh || rect.top > vh * 2)) return;
      const travelled = hero ? Math.min(scrollY, vh * 1.2) : vh / 2 - (rect.top + rect.height / 2);
      el.style.transform = `translate3d(0,${(travelled * speed * scale).toFixed(1)}px,0)`;
    });
    const t = thread.getBoundingClientRect();
    const done = still ? 1 : Math.min(1, Math.max(0, (vh * 0.7 - t.top) / t.height));
    thread.style.setProperty('--done', done.toFixed(3));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  calm.addEventListener('change', queue);
  draw();
}

// Contact: copy email, local time, and sending without leaving the page
{
  const address = 'deependra.verma00@gmail.com';
  const copy = document.getElementById('copy');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(address); copy.textContent = 'Email copied'; }
    catch { copy.textContent = 'Select the address to copy it'; }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 2500);
  });

  const clock = document.getElementById('clock');
  const tick = () => {
    clock.textContent = `, where it is ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })} now`;
  };
  tick();
  setInterval(tick, 20000);

  const form = document.getElementById('form');
  const status = document.getElementById('status');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('.btn');
    button.disabled = true;
    status.textContent = 'Sending your message…';
    try {
      const reply = await fetch(`https://formsubmit.co/ajax/${address}`, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
      const result = await reply.json();
      if (!reply.ok || String(result.success) !== 'true') throw new Error();
      status.textContent = 'Message sent. I will reply by email.';
      form.reset();
    } catch {
      status.textContent = `Your message was not sent. Please email ${address} instead.`;
    }
    button.disabled = false;
  });
}
