(() => {
  const set = window.PLANTAIN, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- the big buttons: tester email now, stores when settings.js has a link
  const stores = [set.googlePlay && ['Get it on Google Play', set.googlePlay], set.appStore && ['Get it on the App Store', set.appStore]].filter(Boolean);
  if (/iPhone|iPad|Macintosh/.test(navigator.userAgent)) stores.reverse();
  const mail = (subject, body = '') => `mailto:${set.email}?subject=${encodeURIComponent(subject)}${body && '&body=' + encodeURIComponent(body)}`;
  const tester = mail('I want to test The Little Christmas Band', 'Hello Plantain Games!\n\nI would like to test the game.\n\nThe Gmail address I use in the Play Store:\nMy Android phone:\n');
  const open = !stores[0] && !!set.getForm;               // we share the game ourselves
  $$('[data-cta]').forEach(a => {
    const small = a.classList.contains('small');
    a.href = stores[0]?.[1] || (open ? '/play/' : tester);
    a.textContent = stores[0] ? (small ? 'Get the game' : stores[0][0]) : open ? 'Get the game' : (small ? 'Be a tester' : 'Become a tester');
  });
  $$('[data-open]').forEach(e => e.hidden = !open);       // words for the days we share it, and for before
  $$('[data-waiting]').forEach(e => e.hidden = open);
  $$('[data-cta-note]').forEach(p => {
    if (stores[1]) p.innerHTML = `<a href="${stores[1][1]}">${stores[1][0]}</a>`;
    else if (stores[0]) p.textContent = 'Free. No ads.';
    else if (open) p.textContent = 'Free, for Android phones. Our Christmas gift to you.';
  });

  // ---------- /play/: the form that gives people the game, and the game itself
  const ask = mail('Please send me The Little Christmas Band', 'Hello Plantain Games!\n\nI would like to play the game. I am 18 or older.\n\nThe Gmail address I use on Google Play:\n\nSend me news from Plantain Games (yes or no):\n');
  $$('[data-get]').forEach(a => { a.href = set.getForm || ask; if (!set.getForm) a.textContent = 'Ask for the game'; });
  $$('[data-file]').forEach(a => { if (set.gameFile) a.href = set.gameFile; else { a.href = mail('The download is not there yet'); a.textContent = 'Coming soon'; } });

  // ---------- /play/review/: passes the star from the game on to the survey, already chosen
  const rate = $('.rate');
  if (rate) {
    const survey = n => {
      if (!set.reviewForm) return '';
      const u = new URL(set.reviewForm);
      const star = [...u.searchParams].find(([k, v]) => k.startsWith('entry.') && /^[1-5]$/.test(v));
      if (star) u.searchParams.set(star[0], n);
      return u.href;
    };
    const go = n => {
      $$('button', rate).forEach((b, i) => { b.classList.toggle('on', i < n); b.setAttribute('aria-pressed', i + 1 === n); });
      const to = survey(n), link = $('.go');
      $('.say').textContent = to ? 'Our survey opens now. Tap Submit there!' : 'Thank you! Tell us more in an email, if you like.';
      link.href = to || mail(`${n} of 5 stars for The Little Christmas Band`); link.textContent = to ? 'Open the survey' : 'Write to us'; link.hidden = false;
      if (to) location.replace(to);
    };
    $$('button', rate).forEach((b, i) => b.addEventListener('click', () => go(i + 1)));
    const n = +new URLSearchParams(location.search).get('stars');
    if (n >= 1 && n <= 5 && n % 1 === 0) go(n);
  }
  $$('[data-mail]').forEach(a => { a.href = mail('Hello Plantain Games'); if (a.dataset.mail === 'show') a.textContent = set.email; });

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
