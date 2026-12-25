(() => {
  const set = window.PLANTAIN, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- the big buttons: the page for testers now, stores when settings.js has a link
  const stores = [set.googlePlay && ['Get it on Google Play', set.googlePlay], set.appStore && ['Get it on the App Store', set.appStore]].filter(Boolean);
  if (/iPhone|iPad|Macintosh/.test(navigator.userAgent)) stores.reverse();
  const mail = (subject, body = '') => `mailto:${set.email}?subject=${encodeURIComponent(subject)}${body && '&body=' + encodeURIComponent(body)}`;
  const tester = mail('I want to test The Little Christmas Band', 'Hello Plantain Games!\n\nI would like to test the game.\n\nThe Gmail address I use in the Play Store:\nMy Android phone:\n');
  $$('[data-cta]').forEach(a => {
    const small = a.classList.contains('small');
    a.href = stores[0]?.[1] || '/play/';
    a.textContent = stores[0] ? (small ? 'Get the game' : stores[0][0]) : (small ? 'Be a tester' : 'Become a tester');
  });
  $$('[data-cta-note]').forEach(p => {
    if (stores[1]) p.innerHTML = `<a href="${stores[1][1]}">${stores[1][0]}</a>`;
    else if (stores[0]) p.textContent = 'Free. No ads.';
  });

  // ---------- /play/: the form for testers, an email as long as there is no form, the store when the game is out
  $$('[data-join]').forEach(a => { a.href = stores[0]?.[1] || set.testerForm || tester; if (stores[0]) a.textContent = stores[0][0]; });

  // ---------- squash and bounce, as in the game
  $$('.btn').forEach(b => {
    b.addEventListener('pointerdown', () => { b.classList.remove('up'); b.classList.add('down'); });
    for (const v of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(v, () => {
      if (!b.classList.contains('down')) return;
      b.classList.replace('down', 'up'); setTimeout(() => b.classList.remove('up'), 500);
    });
  });

  // ---------- the plantain looks at you
  const again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  const face = $('.face');
  if (face) {
    const eyes = $$('.eye', face);
    if (!calm) {
      addEventListener('pointermove', e => {
        const r = face.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * .25, d = Math.hypot(x, y) || 1, far = Math.min(1, d / 260) * 9;
        eyes.forEach(g => g.style.transform = `translate(${x / d * far}px, ${y / d * far}px)`);
      }, { passive: true });
      setInterval(() => again(face, 'blink'), 3600);
    }
    face.addEventListener('click', () => again(face, 'laugh'));
  }

  // ---------- pictures in the phone
  $$('.pick button').forEach((b, i, all) => b.addEventListener('click', () => {
    all.forEach(o => o.setAttribute('aria-pressed', o === b));
    $$('.phone img').forEach((p, n) => p.hidden = n !== i);
  }));

  // ---------- the button that stays on a phone's screen, hidden while a big one is in view
  const stay = $('.stay');
  if (stay) {
    const seen = new Set();
    const watch = new IntersectionObserver(l => { l.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); stay.classList.toggle('show', !seen.size); });
    $$('.hello, main [data-cta], .band, .hey').forEach(e => watch.observe(e));
  }

  // ---------- the band: every tap on flute, guitar or piano plays the next note of Jingle Bells
  const band = $('.band');
  if (!band) return;
  const NOTES = [71, 71, 71, 71, 71, 71, 71, 74, 67, 69, 71, 72, 72, 72, 72, 72, 71, 71, 71, 71, 74, 74, 72, 69, 67];
  const syllables = $$('.words span'), shout = $('.shout'), files = {}, sound = {};
  let ctx, step = 0, side = 0;
  const names = () => ['snare_1', 'snare_2', 'bass_1', 'bass_2', ...['flute', 'guitar', 'piano'].flatMap(k => [67, 69, 71, 72, 74].map(n => `${k}_${n}`))];
  const load = () => names().forEach(n => files[n] ??= fetch(`sounds/${n}.mp3`).then(r => r.arrayBuffer()).catch(() => null));
  new IntersectionObserver((l, o) => { if (l.some(e => e.isIntersecting)) { load(); o.disconnect(); } }, { rootMargin: '500px' }).observe(band);
  async function play(n) {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume();
    load();
    try {
      const b = await (sound[n] ??= files[n].then(a => ctx.decodeAudioData(a)));
      const s = ctx.createBufferSource(), g = ctx.createGain();
      g.gain.value = n.startsWith('flute') ? 1.5 : .8; s.buffer = b; s.connect(g).connect(ctx.destination); s.start();
    } catch { /* no sound on this device: the band still dances */ }
  }
  const say = t => { shout.textContent = t; again(shout, 'go'); };
  function confetti(from, many) {
    if (calm) return;
    const r = from.getBoundingClientRect();
    for (let i = 0; i < many; i++) {
      const e = new Image(); e.src = 'img/star.webp'; e.alt = ''; e.className = 'bit'; document.body.append(e);
      const x = r.left + r.width * Math.random(), y = r.top + r.height * .3, dx = (Math.random() - .5) * 420, up = 90 + Math.random() * 230, t = Math.random() * 900 - 450;
      e.animate([{ transform: `translate(${x}px,${y}px) scale(.3)` }, { transform: `translate(${x + dx * .6}px,${y - up}px) rotate(${t / 2}deg)`, easing: 'ease-in' }, { transform: `translate(${x + dx}px,${y + 420}px) rotate(${t}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 700, easing: 'ease-out' }).onfinish = () => e.remove();
    }
  }
  function hit(kid) {
    const who = kid.dataset.kid; again(kid, 'hit');
    if (who === 'snare' || who === 'bass') { side ^= 1; play(`${who}_${side ? 1 : 2}`); return; }
    if (step === 0) syllables.forEach(s => s.className = '');
    play(`${who}_${NOTES[step]}`);
    syllables.forEach((s, i) => s.className = i < step ? 'on' : i === step ? 'now' : '');
    step++;
    if (step === 11) { say('Keep going!'); confetti(kid, 5); }
    if (step === NOTES.length) { step = 0; say('Perfect! You just played Jingle Bells.'); confetti(band, 34); }
  }
  const kids = $$('.kid');
  // pointerdown sounds at once; click stays for keyboards and screen readers
  kids.forEach(k => { k.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) hit(k); }); k.addEventListener('click', e => { if (e.detail === 0 || e.pointerType !== 'mouse') hit(k); }); });
  let here = false;
  new IntersectionObserver(l => here = l.at(-1).isIntersecting, { threshold: .3 }).observe(band);
  addEventListener('keydown', e => { const k = kids[+e.key - 1]; if (here && k && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) hit(k); });
})();
