(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Mobile menu: native dialog handles focus and Escape */
  const menu = $('#menu');
  $('.menu-open').addEventListener('click', () => menu.showModal());
  menu.addEventListener('click', e => { if (e.target.closest('a, .menu-close')) menu.close(); });

  /* Work: second view for touch and keyboard */
  $$('.flip').forEach(b => b.addEventListener('click', () => {
    const on = b.closest('.proj').classList.toggle('flipped');
    b.setAttribute('aria-pressed', on);
  }));

  /* Audit form */
  const form = $('#audit-form'), status = $('#form-status'), f = form.elements;
  const validContact = v => /^\S+@\S+\.\S+$/.test(v) || (/^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 8);
  const checks = {
    name: v => v ? '' : 'Please add your name.',
    business: v => v ? '' : 'Please add your business or website.',
    service: v => v ? '' : 'Please pick a service.',
    contact: v => validContact(v) ? '' : 'Please add a full phone number or email.',
  };
  const check = n => {
    const msg = checks[n](f[n].value.trim());
    f[n].setAttribute('aria-invalid', !!msg);
    $('#' + f[n].getAttribute('aria-describedby')).textContent = msg;
    return !msg;
  };
  form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name); });
  const say = t => { status.textContent = t; status.focus(); };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = Object.keys(checks).filter(n => !check(n));
    if (bad.length) { f[bad[0]].focus(); return; }
    const url = form.dataset.endpoint;
    if (!url) {
      const text = `Hi QuantumQuery, I'm ${f.name.value.trim()}, I run ${f.business.value.trim()}, and I need help with: ${f.service.value}. Reach me at ${f.contact.value.trim()}.`;
      open(`${form.action}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      say('Your request is written out in WhatsApp. Press send there and it reaches us. If WhatsApp did not open, message +91 90879 62062.');
      return;
    }
    const btn = $('button', form);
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

  /* Signature scroll. Without GSAP or with reduced motion the static layout stays */
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const root = $('#change'), scenes = $$('.scene', root);
  const q = (i, s) => $$(s, scenes[i]);

  /* position of el inside its stage, ignoring transforms */
  const box = el => {
    let x = 0, y = 0;
    const w = el.offsetWidth, h = el.offsetHeight;
    for (let n = el; n && !n.classList.contains('stage'); n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return { x, y, w, h };
  };

  const build = [
    /* Website: old page falls apart, new one is put together */
    tl => tl
      .to(q(0, '.o'), { y: i => 260 + i * 40, rotation: i => (i % 2 ? 9 : -7), autoAlpha: 0, stagger: .06, duration: .45, ease: 'power2.in' }, .25)
      .to(q(0, '.k-old'), { autoAlpha: 0, duration: .15 }, .75)
      .from(q(0, '.k-nav'), { yPercent: -110, duration: .25 }, .72)
      .from(q(0, '.k-hero img'), { scale: 1.35, duration: .6 }, .72)
      .from(q(0, '.k-hero p'), { xPercent: -115, duration: .3 }, .92)
      .from(q(0, '.k-menu > div'), { yPercent: 190, stagger: .07, duration: .3 }, .95),

    /* SEO: Kadal climbs one place at a time */
    tl => {
      const [k, ...rest] = q(1, '.row');
      const H = () => k.offsetHeight;
      rest.forEach((r, i) => {
        const step = rest.length - 1 - i, at = .2 + step * .24;
        tl.fromTo(r, { y: () => -H() }, { y: 0, duration: .2, ease: 'power1.inOut' }, at);
        tl.fromTo(k, { y: () => (i + 1) * H() }, { y: () => i * H(), duration: .2, ease: 'power1.inOut', immediateRender: step === 0 }, at);
      });
      tl.fromTo(k, { backgroundColor: '#fff' }, { backgroundColor: '#F6D572', duration: .2 }, 1)
        .from($('img', k), { scale: 0, duration: .2 }, 1);
      return tl;
    },

    /* Video: loose clips snap into the timeline, then the reel plays */
    tl => {
      const clips = q(2, '.clip'), bin = q(2, '.bin')[0];
      const spot = [[.27, .29, -7], [.7, .26, 5], [.3, .66, 4], [.71, .64, -5]];
      const go = (i, a) => { const c = box(clips[i]), b = box(bin); return a === 'x' ? b.x + b.w * spot[i][0] - c.x - c.w / 2 : b.y + b.h * spot[i][1] - c.y - c.h / 2; };
      tl.from(clips, { x: i => go(i, 'x'), y: i => go(i, 'y'), rotation: i => spot[i][2], scale: 1.35, stagger: .1, duration: .28, ease: 'back.out(1.3)' }, .15)
        .from(q(2, '.track-c span'), { scaleX: 0, transformOrigin: '0 50%', stagger: .05, duration: .15 }, .72)
        .from(q(2, '.track-a'), { scaleX: 0, transformOrigin: '0 50%', duration: .25 }, .72)
        .fromTo(q(2, '.head'), { xPercent: 0, x: 0 }, { xPercent: 99, x: 0, duration: .7, ease: 'none' }, .9)
        .fromTo(q(2, '.reel-foot i'), { '--p': 0 }, { '--p': 1, duration: .7, ease: 'none' }, .9)
        .from(q(2, '.reel p'), { autoAlpha: 0, duration: .01 }, 1.36);
      q(2, '.f').forEach((im, i) => { if (i) tl.from(im, { autoAlpha: 0, duration: .01 }, [0, 1.08, 1.21, 1.36][i]); });
      return tl;
    },

    /* Social: the reel becomes one tile in the plan */
    (tl, pinned) => {
      const tile = q(3, '.tile-reel')[0], reel = q(2, '.reel')[0];
      if (pinned) {
        tl.from(tile, {
          x: () => box(reel).x - box(tile).x, y: () => box(reel).y - box(tile).y,
          scale: () => box(reel).w / box(tile).w, transformOrigin: '0 0', duration: .5, ease: 'power2.inOut',
        }, .05);
      }
      return tl.from(q(3, '.tile:not(.tile-reel)'), { scale: .4, autoAlpha: 0, stagger: .05, duration: .25 }, pinned ? .4 : .1)
        .from(q(3, '.plan-top'), { autoAlpha: 0, duration: .2 }, pinned ? .5 : 0);
    },
  ];

  const mm = gsap.matchMedia();
  const pinQuery = '(min-width: 1000px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)';

  mm.add(pinQuery, () => {
    root.classList.add('anim', 'pinned');
    const master = gsap.timeline({ defaults: { ease: 'power2.out' } });
    const starts = [];
    let t = 0;
    scenes.forEach((s, i) => {
      const text = $('.scene-text', s), stage = $('.stage', s), tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      build[i](tl, true);
      starts.push(t + tl.duration() * .97);
      if (i) {
        master.from(text, { opacity: 0, y: 30, duration: .15 }, t);
        master.from(stage, i === 3 ? { autoAlpha: 0, duration: .01 } : { yPercent: 14, autoAlpha: 0, duration: .22 }, t);
      }
      master.add(tl, t);
      t += tl.duration() + .35;
      if (i < 3) {
        master.to(text, { opacity: 0, y: -30, duration: .15 }, t);
        master.to(stage, i === 2 ? { autoAlpha: 0, duration: .01 } : { yPercent: -10, autoAlpha: 0, duration: .22 }, i === 2 ? t + .1 : t);
        t += i === 2 ? .1 : .04;
      }
    });
    master.to({}, { duration: .2 });

    const total = master.duration();
    const mark = now => { let n = 0; scenes.forEach((s, i) => { if (i && now >= starts[i - 1] + .2) n = i; }); scenes.forEach((s, i) => s.classList.toggle('on', i === n)); };
    const st = ScrollTrigger.create({ trigger: $('.change-pin', root), start: 'top top', end: '+=420%', pin: true, scrub: .4, animation: master, invalidateOnRefresh: true, onUpdate: s => mark(s.progress * total) });
    mark(0);

    /* Tabbing reaches every scene: links stay focusable and bring their scene into view */
    const onFocus = e => {
      const i = scenes.indexOf(e.target.closest('.scene'));
      if (i < 0 || scenes[i].classList.contains('on')) return;
      scrollTo({ top: st.start + (st.end - st.start) * starts[i] / total, behavior: 'instant' });
    };
    root.addEventListener('focusin', onFocus);
    return () => { root.removeEventListener('focusin', onFocus); root.classList.remove('anim', 'pinned'); scenes.forEach(s => s.classList.remove('on')); };
  });

  mm.add('(max-width: 999.98px) and (prefers-reduced-motion: no-preference), (max-height: 559.98px) and (prefers-reduced-motion: no-preference)', () => {
    root.classList.add('anim');
    scenes.forEach((s, i) => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, scrollTrigger: { trigger: $('.stage', s), start: 'top 70%', end: 'bottom 88%', scrub: .4, invalidateOnRefresh: true } });
      build[i](tl, false);
    });
    return () => root.classList.remove('anim');
  });
})();
