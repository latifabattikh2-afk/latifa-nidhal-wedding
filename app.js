(() => {
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAP_Q = 'Flamingo Golf Course, Route de Ouardanine, Monastir, Tunisia';
const T = {
en:{hint:"Tap anywhere to begin the music",dir:"Get directions",rsd:"Kindly reply by 31 December 2026",acc:"Joyfully accept",dec:"Regretfully decline",send:"Send reply",rec:"Record a voice message",recf:"Add a voice message (optional)",stop:"Stop",vsend:"Send",again:"Record again",vl:"Voices of Love",fn:"Full name",bl:"A blessing or message (optional)",d:["Days","Hours","Min","Sec"],ok:"Thank you. Your reply is received.",thTitle:"Thank you, {n}",thTitleX:"Thank you, dear guest",thYes:"Your reply has been received. We are so happy to welcome you and can't wait to celebrate together.",thNo:"Your reply has been received. Thank you for letting us know — you will be in our hearts on our special day.",thVoOk:"Your voice message has been sent for review.",thVoErr:"Your reply is saved, but your voice message could not be sent. You can record it again below.",thBack:"Back to the invitation",okY:"Thank you. We look forward to celebrating with you.",okN:"Thank you for letting us know. You will be missed.",pick:"Please choose: joyfully accept or regretfully decline.",dup:"This name has already replied.",closed:"Replies are now closed.",err:"Something went wrong. Please try again.",vok:"Thank you. Your voice is sent for review.",verr:"Reply saved, but the voice message failed. Please record it again below.",vready:"Every voice tells a story of love. Record, listen, then send.",vden:"Microphone access is needed to record.",lb:"العربية",mon:"Music on",moff:"Music off",merr:"Music unavailable",nx:"Next page",pv:"Previous page"},
ar:{hint:"المسوا الشاشة لتبدأ الموسيقى",dir:"احصل على الاتجاهات",rsd:"يرجى الرد قبل 31 ديسمبر 2026",acc:"أؤكد حضوري",dec:"أعتذر عن الحضور",send:"إرسال الرد",rec:"سجّل رسالة صوتية",recf:"أضف رسالة صوتية (اختياري)",stop:"إيقاف",vsend:"إرسال",again:"إعادة التسجيل",vl:"أصوات المحبة",fn:"الاسم الكامل",bl:"دعاء أو تهنئة (اختياري)",d:["أيام","ساعات","دقائق","ثواني"],ok:"شكراً لكم. تم استلام ردكم.",thTitle:"شكراً لكم يا {n}",thTitleX:"شكراً لكم، ضيفنا العزيز",thYes:"تم استلام ردكم، ويسعدنا أن نرحّب بكم ونتشرّف بحضوركم في يوم فرحتنا.",thNo:"تم استلام ردكم، وشكراً لإبلاغنا. ستكونون في قلوبنا يوم فرحتنا.",thVoOk:"تم إرسال رسالتكم الصوتية للمراجعة.",thVoErr:"تم حفظ ردكم، لكن تعذّر إرسال الرسالة الصوتية. يمكنكم تسجيلها مرة أخرى أدناه.",thBack:"العودة للدعوة",okY:"شكراً لكم. بانتظاركم بكل حب.",okN:"شكراً لإبلاغنا. سنفتقدكم.",pick:"يرجى الاختيار: أؤكد حضوري أو أعتذر عن الحضور.",dup:"هذا الاسم مسجّل مسبقاً.",closed:"انتهت مهلة الرد.",err:"حدث خطأ. يرجى المحاولة مرة أخرى.",vok:"شكراً لكم. تم إرسال صوتكم للمراجعة.",verr:"تم حفظ ردكم، لكن تعذّر إرسال الرسالة الصوتية. يرجى تسجيلها مرة أخرى أدناه.",vready:"كل صوت يحكي قصة حب. سجّلوا ثم استمعوا ثم أرسلوا.",vden:"يلزم السماح بالميكروفون للتسجيل.",lb:"English",mon:"تشغيل الموسيقى",moff:"إيقاف الموسيقى",merr:"الموسيقى غير متاحة",nx:"الصفحة التالية",pv:"الصفحة السابقة"}};
let L = 'en', started = false, mstate = '';
const ss = { get: k => { try { return sessionStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { sessionStorage.setItem(k, v) } catch (e) {} } };
const st = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} } };
let muted = ss.get('ln_muted') === '1';
const api = async (p, o) => { try { const r = await fetch(p, o); let d = null; try { d = await r.json() } catch (e) {} return { ok: r.ok, s: r.status, d } } catch (e) { return { ok: false, s: 0, d: null } } };
const say = (el, k) => { el.dataset.k = k; el.textContent = T[L][k] || '' };
const tx = (t, s) => { const e = document.createElement(t); e.textContent = s; return e };

// ---------- language
function mlabel() { $('#mb').setAttribute('aria-label', T[L][mstate == 'err' ? 'merr' : muted || !started ? 'moff' : 'mon']) }
function setL(l) {
  L = l; st.set('ln_lang', l); const h = document.documentElement; h.lang = l; h.dir = l == 'ar' ? 'rtl' : 'ltr';
  all('[data-i]').forEach(e => e.textContent = T[l][e.dataset.i]); all('[data-p]').forEach(e => e.placeholder = T[l][e.dataset.p]);
  all('.msg,#vnote').forEach(e => { if (e.dataset.k) e.textContent = T[l][e.dataset.k] });
  all('[data-rk]').forEach(e => e.textContent = e.dataset.live ? T[l].stop : T[l][e.dataset.rk]);
  all('.arrow.dn').forEach(a => a.setAttribute('aria-label', T[l].nx)); all('.arrow.upb').forEach(a => a.setAttribute('aria-label', T[l].pv));
  $('#lb').textContent = T[l].lb; mlabel(); tick(); if (typeof renderThanks === 'function') renderThanks();
}
$('#lb').onclick = () => setL(L == 'en' ? 'ar' : 'en');

// ---------- sections: reveal on view, preload next image
const secs = all('main .sec'), pre = {};
function preload(i) { const s = secs[i]; if (!s || pre[i]) return; pre[i] = 1; const m = /url\((.+?)\)/.exec(s.style.getPropertyValue('--img')); if (m) new Image().src = m[1]; }
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const i = secs.indexOf(e.target); e.target.classList.add('in'); io.unobserve(e.target); preload(i + 1); preload(i + 2) }), { threshold: .04, rootMargin: '0px 0px 8% 0px' });
secs.forEach(s => io.observe(s)); preload(1);
let slideId = 0;
function slideTo(y, ms = 1700) {
  const y0 = scrollY; if (reduce || Math.abs(y - y0) < 2) { scrollTo(0, y); return } const id = ++slideId, t0 = performance.now();
  document.documentElement.style.scrollBehavior = 'auto';
  const stop = () => { slideId++ }; addEventListener('touchstart', stop, { once: true, passive: true }); addEventListener('wheel', stop, { once: true, passive: true });
  (function f(n) { if (id !== slideId) { document.documentElement.style.scrollBehavior = ''; return } const t = Math.min(1, (n - t0) / ms), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; scrollTo(0, y0 + (y - y0) * e);
    if (t < 1) requestAnimationFrame(f); else document.documentElement.style.scrollBehavior = '' })(t0);
}
const go = i => secs[i] && slideTo(secs[i].getBoundingClientRect().top + scrollY, 1700);
const chev = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
secs.forEach((s, i) => {  // arrows from the date page (image 8) onwards
  if (i < 1) return;
  const up = document.createElement('button'); up.type = 'button'; up.className = 'arrow upb'; up.innerHTML = chev; up.onclick = () => go(i - 1); s.append(up);
  if (i < secs.length - 1) { const dn = document.createElement('button'); dn.type = 'button'; dn.className = 'arrow dn'; dn.innerHTML = chev; dn.onclick = () => go(i + 1); s.append(dn) }
});

// ---------- wax seal (the seal is part of image 7; its lifting copy is cut from the same image)
const dateSec = $('#date');
const veilIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > .55 && !document.body.classList.contains('sealed')) { setTimeout(() => document.body.classList.add('sealed'), 500); veilIO.disconnect() } }), { threshold: [.55] });
veilIO.observe(dateSec);
if (st.get('ln_sealed')) document.body.classList.add('sealed');
$('#sealbtn').onclick = () => {
  const b = $('#sealbtn'); if (b.dataset.done) { go(1); return } b.dataset.done = '1'; st.set('ln_sealed', '1');
  $('#slw').classList.add('lift'); $('.bloom').classList.add('on'); $('#tap').classList.add('gone');
  setTimeout(() => { document.body.classList.add('sealed'); veilIO.disconnect(); go(1) }, reduce ? 0 : 1250);
  setTimeout(() => $('.bloom').classList.remove('on'), 2800);
};

// ---------- countdown (2 Jan 2027, 3:30 PM, Monastir UTC+1)
const target = new Date('2027-01-02T15:30:00+01:00');
function tick() {
  const d = Math.max(0, target - Date.now()) / 1000 | 0, v = [d / 86400 | 0, d % 86400 / 3600 | 0, d % 3600 / 60 | 0, d % 60];
  $('#cd').innerHTML = v.map((n, i) => `<div><b>${String(n).padStart(2, '0')}</b>${T[L].d[i]}</div>`).join('');
}
setInterval(tick, 1000);

// ---------- map (address based, no invented coordinates)
$('#map').src = 'https://maps.google.com/maps?q=' + encodeURIComponent(MAP_Q) + '&output=embed';
$('#mapfb').href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(MAP_Q);
$('#dirl').href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(MAP_Q);

// ---------- music: one persistent <audio> (music.mp3), starts on first tap, mute remembered for the session
const bgm = $('#bgm'); let fade = null;
function playNow() {
  bgm.muted = muted; bgm.volume = 0; const p = bgm.play(); if (p && p.catch) p.catch(() => { mstate = 'err'; $('#mb').classList.add('err'); mlabel() });
  let v = 0; clearInterval(fade); fade = setInterval(() => { v = Math.min(.7, v + .035); bgm.volume = v; if (v >= .7) clearInterval(fade) }, 220);
}
function start() { if (started) return; started = true; const h = $('#hint'); if (h) h.classList.add('gone'); $('#mb').classList.toggle('off', muted); $('#mb').setAttribute('aria-pressed', String(!muted)); playNow(); mlabel() }
$('#mb').classList.add('off');
['click', 'touchend', 'keydown'].forEach(ev => addEventListener(ev, function f() { removeEventListener(ev, f, true); start(); if (typeof ready !== 'undefined' && ready) releaseGate(); else pend = true }, { capture: true, passive: true }));
$('#mb').addEventListener('click', e => {
  e.stopPropagation(); if (mstate == 'err') { mstate = ''; $('#mb').classList.remove('err'); started = false; start(); return }
  if (!started) { start(); return }
  muted = !muted; ss.set('ln_muted', muted ? '1' : '0'); bgm.muted = muted; $('#mb').classList.toggle('off', muted); $('#mb').setAttribute('aria-pressed', String(!muted)); mlabel();
});
bgm.addEventListener('error', () => { mstate = 'err'; $('#mb').classList.add('err'); mlabel() });

// ---------- intro stage
const lay = { 0: $('#L0'), 1: $('#L1'), 2: $('#L2'), 3: $('#L3'), 4: $('#L4'), 5: $('#L5') }, stage = $('#stage'), root = document.documentElement;
let tm = [], over = false, ready = false, pend = false, released = false, gateTimer = null;
const later = (f, ms) => tm.push(setTimeout(f, ms));
const on = (n, v = true) => lay[n].classList.toggle('on', v);
const out = (n, ms = 2900) => { lay[n].classList.add('past'); later(() => lay[n].classList.add('gone'), ms) };

// Fills the space around each page (no cropping): the gate gets marble floor below it; every other page gets, above it,
// a mirrored copy of the previous page's bottom edge blended into its own top edge.
const mkc = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k };
function fillStrip(cv, im, prev, floor, W, H, dpr) {
  const gap = H - W * im.naturalHeight / im.naturalWidth; if (gap < 2) { cv.width = 0; return false }
  const cw = Math.round(W * dpr), ch = Math.round(gap * dpr); cv.width = cw; cv.height = ch; cv.style.width = W + 'px'; cv.style.height = (gap + 2) + 'px';
  const c = cv.getContext('2d'), s = cw / im.naturalWidth, R = Math.max(6, Math.round(im.naturalHeight * .03));
  // soft colour field sampled from the facing edge of this image (blurred both ways, no streaks)
  const tiny = mkc(10, 4); tiny.getContext('2d').drawImage(im, 0, floor ? im.naturalHeight - R : 0, im.naturalWidth, R, 0, 0, 10, 4);
  const col = mkc(cw, ch), cc = col.getContext('2d'); cc.imageSmoothingQuality = 'high'; cc.drawImage(tiny, 0, 0, 10, 4, 0, 0, cw, ch);
  if (floor) { // marble floor: real floor patch repeated with mirroring (continuous at every join), calmed by the colour field
    const r = Math.min(im.naturalHeight, 120), ph = Math.max(8, Math.round(r * s)), p = mkc(cw, ph);
    p.getContext('2d').drawImage(im, 0, im.naturalHeight - r, im.naturalWidth, r, 0, 0, cw, ph);
    for (let k = 0, y = 0; y < ch; k++, y += ph) { c.save(); if (k % 2 === 0) { c.translate(0, y + ph); c.scale(1, -1); c.drawImage(p, 0, 0) } else { c.drawImage(p, 0, y) } c.restore() }
    c.globalAlpha = .38; c.drawImage(col, 0, 0); c.globalAlpha = 1; return true;
  }
  if (prev && prev.naturalWidth) {
    const ps = cw / prev.naturalWidth, sh = Math.min(prev.naturalHeight, ch / ps), m = mkc(cw, ch);
    m.getContext('2d').drawImage(prev, 0, prev.naturalHeight - sh, prev.naturalWidth, sh, 0, 0, cw, sh * ps);
    c.save(); c.translate(0, ch); c.scale(1, -1); c.drawImage(m, 0, 0); c.restore();
    cc.globalCompositeOperation = 'destination-in'; const g = cc.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.4, 'rgba(0,0,0,.12)'); g.addColorStop(.82, 'rgba(0,0,0,.88)'); g.addColorStop(1, 'rgba(0,0,0,1)'); cc.fillStyle = g; cc.fillRect(0, 0, cw, ch);
  }
  c.drawImage(col, 0, 0); return true;
}
function buildStrips() {
  const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  for (let i = 0; i < 6; i++) {
    const L = lay[i]; const cv = L.querySelector('.strip'), im = L.querySelector('img'); if (!cv || !im || !im.naturalWidth) continue;
    const ok = fillStrip(cv, im, i && i !== 2 ? lay[i - 1].querySelector('img') : null, i === 0, W, H, dpr); L.classList.toggle('hasstrip', ok);
  }
  const t = $('#teaser'), ti = t.querySelector('.frame img'), tc = t.querySelector('.tstrip');
  if (ti && ti.naturalWidth) fillStrip(tc, ti, lay[5].querySelector('img'), false, W, H, dpr);
}
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(buildStrips, 200) });

// ---------- petals on the Bismillah page: soft, varied colours (white, ivory, beige, blush, pink)
let petalStop = null;
function petals() {
  if (reduce) return; const cv = $('#petals'), ctx = cv.getContext('2d'); if (!ctx) return; const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const tones = [[255, 255, 255], [252, 248, 240], [250, 243, 230], [238, 224, 204], [246, 226, 224], [242, 205, 210], [236, 178, 190]], wts = [.22, .2, .17, .14, .13, .1, .04];
  const sprites = tones.map(t => { const s = mkc(64, 64), g = s.getContext('2d'); g.translate(32, 32); g.beginPath(); g.moveTo(-26, 0); g.bezierCurveTo(-20, -24, 16, -26, 27, 0); g.bezierCurveTo(16, 26, -20, 24, -26, 0); g.closePath();
    const gr = g.createLinearGradient(-26, -10, 27, 12); gr.addColorStop(0, `rgb(${t[0]},${t[1]},${t[2]})`); gr.addColorStop(1, `rgb(${t[0] - 14},${t[1] - 26},${t[2] - 22})`);
    g.fillStyle = gr; g.shadowColor = 'rgba(80,55,45,.28)'; g.shadowBlur = 4; g.fill(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(0, -2, 18, 0); g.stroke(); return s });
  const pick = () => { let r = Math.random(), i = 0; while (i < wts.length - 1 && r > wts[i]) { r -= wts[i]; i++ } return i };
  const sc = W / 390, P = Array.from({ length: 26 }, (_, i) => ({ k: pick(), d: i * .3 + Math.random() * .25, x: W * (.04 + Math.random() * .92), sz: (11 + Math.random() * 17) * sc, v: (62 + Math.random() * 48) * sc, amp: (14 + Math.random() * 26) * sc, sf: .5 + Math.random() * .7, ph: Math.random() * 6.28, r0: Math.random() * 6.28, rv: (Math.random() - .5) * 2.2, fs: 1.2 + Math.random() * 2, a: .88 + Math.random() * .1 }));
  let run = true, fadeT = 0; petalStop = () => { if (!fadeT) fadeT = performance.now() }; const t0 = performance.now();
  (function f(now) {
    const fk = fadeT ? Math.max(0, 1 - (now - fadeT) / 1600) : 1; if (fk <= 0) { ctx.clearRect(0, 0, W, H); return } ctx.clearRect(0, 0, W, H); const t = (now - t0) / 1000;
    for (const p of P) {
      const a = t - p.d; if (a < 0) continue; const y = -p.sz + a * p.v; if (y > H + p.sz) continue; const x = p.x + Math.sin(a * p.sf + p.ph) * p.amp;
      const al = Math.min(1, a / .9) * Math.min(1, (H + p.sz - y) / (H * .18)) * p.a * fk; if (al <= .01) continue;
      ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(p.r0 + a * p.rv); ctx.scale(1, .35 + .65 * Math.abs(Math.cos(a * p.fs + p.ph))); ctx.drawImage(sprites[p.k], -p.sz / 2, -p.sz / 2, p.sz, p.sz); ctx.restore();
    }
    requestAnimationFrame(f);
  })(t0);
}

function releaseGate() { if (released || over) return; released = true; clearTimeout(gateTimer); $('#names').classList.remove('show'); runStep(1) }
const steps = {
  1: { d: 8600, run() { lay[0].classList.remove('on'); later(() => lay[0].classList.add('gone'), 2800);
      later(() => on(2), 3300); later(() => { lay[1].classList.add('split'); petals() }, 3600); later(() => lay[1].classList.add('gone'), 6300) } },
  2: { d: 7600, run() { on(3); out(2) } },
  3: { d: 7600, run() { on(4); out(3); petalStop && petalStop() } },
  4: { d: 7600, run() { on(5); out(4) } }
};
function runStep(i) {
  if (over) return; tm.forEach(clearTimeout); tm = [];
  if (!steps[i]) return finishStage();
  steps[i].run(); later(() => runStep(i + 1), steps[i].d);
}
function finishStage() {
  if (over) return; over = true; tm.forEach(clearTimeout); clearTimeout(gateTimer); petalStop && petalStop(); root.classList.remove('lock'); scrollTo(0, 0);
  stage.classList.add('end'); setTimeout(() => stage.remove(), 2900);
}
function beginStage() {
  on(0); later(() => on(1), 1100); // the envelope waits, fully opaque, under the gate
  later(() => { $('#names').classList.add('show'); ready = true; if (pend) setTimeout(releaseGate, 700); gateTimer = setTimeout(releaseGate, 12000) }, 1300);
}
setTimeout(finishStage, 90000); // safety: never leave a visitor locked on the intro
(async () => {
  const imgs = [...stage.querySelectorAll('.lay img')]; const dec = Promise.allSettled(imgs.map(i => i.decode ? i.decode() : 0));
  try { await Promise.race([dec, new Promise(r => setTimeout(r, 3500))]) } catch (e) {}
  buildStrips(); setTimeout(beginStage, 250);
})();

// ---------- RSVP thank-you pop-up
const tm_ = $('#rsvpThanks'); let tstate = null, tfocus = null;
function renderThanks() {
  if (!tstate) return; const S = T[L], n = (tstate.name || '').replace(/\s+/g, ' ').trim();
  $('#tt').textContent = n ? S.thTitle.replace('{n}', n) : S.thTitleX;
  $('#tb').textContent = tstate.ans === 'yes' ? S.thYes : S.thNo;
  const v = $('#tv'); v.hidden = !tstate.voice; if (tstate.voice) v.textContent = tstate.voice === 'ok' ? S.thVoOk : S.thVoErr;
  $('#tclose').textContent = S.thBack;
}
function showThanks(s) {
  tstate = s; renderThanks(); tfocus = document.activeElement; document.documentElement.classList.add('mlock');
  tm_.setAttribute('aria-hidden', 'false'); tm_.classList.add('open'); setTimeout(() => $('#tclose').focus({ preventScroll: true }), 80);
}
function hideThanks() {
  if (!tm_.classList.contains('open')) return; tm_.classList.remove('open'); tm_.setAttribute('aria-hidden', 'true');
  setTimeout(() => { document.documentElement.classList.remove('mlock'); tstate = null }, reduce ? 0 : 650);
  if (tfocus && tfocus.focus) try { tfocus.focus({ preventScroll: true }) } catch (e) {}
}
$('#tclose').onclick = hideThanks; $('#tback').onclick = hideThanks;
addEventListener('keydown', e => { if (!tm_.classList.contains('open')) return; if (e.key === 'Escape') hideThanks(); else if (e.key === 'Tab') { e.preventDefault(); $('#tclose').focus() } });

// ---------- RSVP + voice (existing Worker API)
const post = (p, b) => api(p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
const open_ = () => Date.now() < Date.parse('2027-01-01T00:00:00+01:00');
const upload = b => api('/api/voice', { method: 'POST', headers: { 'x-token': st.get('ln_token') || '', 'content-type': b.type.split(';')[0] }, body: b });
function mkRec(btn, aud, act, re, setBlob) {
  let r = null;
  btn.onclick = async () => {
    if (r && r.state == 'recording') { r.stop(); return }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true }), ch = []; r = new MediaRecorder(s);
      r.ondataavailable = e => ch.push(e.data);
      r.onstop = () => { clearTimeout(r.t); btn.dataset.live = ''; s.getTracks().forEach(t => t.stop()); const b = new Blob(ch, { type: r.mimeType || 'audio/webm' }); setBlob(b); aud.src = URL.createObjectURL(b); aud.hidden = false; act.hidden = false; btn.hidden = true };
      r.start(); btn.dataset.live = '1'; r.t = setTimeout(() => r.state == 'recording' && r.stop(), 60000); btn.textContent = T[L].stop;
    } catch (x) { say($('#rmsg'), 'vden') }
  };
  re.onclick = () => { aud.hidden = true; act.hidden = true; btn.hidden = false; btn.textContent = T[L][btn.dataset.rk]; setBlob(null) };
}
let fblob = null, pblob = null;
mkRec($('#fvr'), $('#fva'), $('#fvact'), $('#fvre'), b => fblob = b);
mkRec($('#vr'), $('#va'), $('#vact'), $('#vre'), b => pblob = b);
function unlock() { $('#rform').hidden = true; $('#vpanel').hidden = false; $('#vnote').dataset.k = 'vready'; $('#vnote').textContent = T[L].vready }
if (st.get('ln_token')) unlock();
$('#rf').onsubmit = async e => {
  e.preventDefault(); const b = $('#rf button[type=submit]'); b.disabled = true;
  if (!open_()) { say($('#rmsg'), 'closed'); b.disabled = false; return }
  const ans = $('#rf').a.value; if (ans !== 'yes' && ans !== 'no') { say($('#rmsg'), 'pick'); b.disabled = false; return }
  const r = await post('/api/rsvp', { name: $('#rn').value, attending: ans, message: $('#rm').value });
  if (r.ok) {
    st.set('ln_token', r.d.token); st.set('ln_name', r.d.name);
    let voice = ''; if (fblob) { const u = await upload(fblob); voice = u.ok ? 'ok' : 'err'; say($('#rmsg'), u.ok ? 'vok' : 'verr'); if (u.ok) fblob = null } else say($('#rmsg'), ans === 'yes' ? 'okY' : 'okN');
    unlock(); showThanks({ name: (r.d && r.d.name) || $('#rn').value, ans, voice });
  } else say($('#rmsg'), r.s == 409 ? 'dup' : r.s == 410 ? 'closed' : 'err');
  b.disabled = false;
};
$('#vs2').onclick = async () => {
  if (!pblob) return; $('#vs2').disabled = true; const r = await upload(pblob);
  say($('#rmsg'), r.ok ? 'vok' : 'err'); if (r.ok) { $('#vact').hidden = true; $('#va').hidden = true; pblob = null; $('#vr').hidden = false; $('#vr').textContent = T[L].rec } $('#vs2').disabled = false;
};
(async () => {
  const r = await api('/api/voices'); if (!r.ok || !r.d.length) return; const w = $('#vwall'); $('#vo').hidden = false;
  r.d.forEach(v => { const d = document.createElement('div'); d.className = 'vl'; const a = document.createElement('audio'); a.controls = true; a.preload = 'none'; a.src = '/api/voice/' + v.id + '/audio'; d.append(tx('b', v.name), a); w.append(d) });
})();

setL(st.get('ln_lang') === 'ar' ? 'ar' : 'en');
})();
