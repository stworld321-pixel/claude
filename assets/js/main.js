(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  /* Menu and audit form are native dialogs: focus and Escape are handled by the browser */
  const menu = $('#menu'), audit = $('#audit-dialog');
  $('.menu-open').addEventListener('click', () => menu.showModal());
  menu.addEventListener('click', e => { if (e.target.closest('a, .menu-close')) menu.close(); });
  $$('[data-quote]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); audit.showModal(); }));
  audit.addEventListener('click', e => { if (e.target === audit || e.target.closest('.menu-close')) audit.close(); });

  /* Hero: show each service once, then settle on the first phrase */
  const words = $$('.words > span');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let n = 0;
    const id = setInterval(() => {
      words[n % words.length].classList.remove('on');
      words[++n % words.length].classList.add('on');
      if (n === words.length) clearInterval(id);
    }, 2000);
  }

  /* Back to top button with a progress ring */
  const up = $('.up');
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      up.classList.toggle('show', scrollY > 600);
      up.style.setProperty('--p', 100 * scrollY / (document.documentElement.scrollHeight - innerHeight) + '%');
    });
  }, { passive: true });

  /* Audit form */
  const form = $('#audit-form'), status = $('#form-status'), f = form.elements;
  const validContact = v => /^\S+@\S+\.\S+$/.test(v) || (/^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 8);
  const checks = {
    name: v => v ? '' : 'Please add your name.',
    contact: v => validContact(v) ? '' : 'Please add a full phone number or email.',
    business: v => v ? '' : 'Please add your business or website.',
    service: v => v ? '' : 'Please pick a service.',
  };
  const check = n => {
    const msg = checks[n](f[n].value.trim());
    f[n].setAttribute('aria-invalid', !!msg);
    $('#e-' + n).textContent = msg;
    return !msg;
  };
  form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name); });
  const say = t => { status.textContent = t; status.focus(); };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = Object.keys(checks).filter(n => !check(n));
    if (bad.length) { f[bad[0]].focus(); return; }
    const url = form.dataset.endpoint, v = n => f[n].value.trim();
    if (!url) {
      const text = `Hi QuantumQuery, I'm ${v('name')}, I run ${v('business')}, and I need help with: ${v('service')}. Reach me at ${v('contact')}. ${v('message')}`.trim();
      open(`${form.action}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      say('Your request is written out in WhatsApp. Press send there and it reaches us. If WhatsApp did not open, message +91 90879 62062.');
      return;
    }
    const btn = form.querySelector('.btn');
    btn.disabled = true;
    try {
      const res = await fetch(url, { method: 'POST', body: new FormData(form) });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      say('Thank you. Your audit request is with us, and we will reply to the contact you gave.');
    } catch {
      say('That did not send. Your details are still in the form, so please try again or message us on WhatsApp at +91 90879 62062.');
    }
    btn.disabled = false;
  });

  /* A link to a closed answer (Pricing) opens it */
  const openTarget = () => { const d = location.hash && document.getElementById(location.hash.slice(1)); if (d?.tagName === 'DETAILS') d.open = true; };
  addEventListener('hashchange', openTarget); openTarget();
})();
