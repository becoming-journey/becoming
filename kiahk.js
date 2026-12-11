/* BECOMING · KIAHK NIGHTS — seasonal experience.
   Self-contained: builds its own overlay, reads window.KIAHK (kiahk-data.js),
   stores the private journal in Supabase (table kiahk_nights, RLS owner-only). */
(function () {
  'use strict';
  var L = document.documentElement.lang === 'fr' ? 'fr' : (document.documentElement.lang === 'en' ? 'en' : 'ar');
  var D = window.KIAHK || { meta: {}, nights: [] };
  var NIGHTS = (D.nights || []).slice().sort(function (a, b) { return a.night - b.night; });
  var START = Date.UTC(2026, 11, 10);          /* 1 Kiahk = 10 Dec 2026 */
  var HOUR_UTC = 16;                            /* 18:00 Cairo (UTC+2 in December) */
  var DAY = 86400000;
  var LAST = NIGHTS.length || 29;
  /* Journal gate: stays false until the two-account isolation test passes. */
  var JOURNAL_OPEN = false;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var S = {
    ar: {
      brand: 'BECOMING · كيهك', kicker: 'تجربة موسمية', season: 'كيهك ١٧٤٣',
      enter: 'ادخل الليلة', tonight: 'ليلة النهارده', close: 'إغلاق', back: 'رجوع',
      lit: 'نور', locked: 'مقفولة', opens: 'تفتح', candle: 'شمعة الليلة',
      listen: '٠١ — اسمع', discover: '٠٢ — اكتشف', reflect: '٠٣ — تأمّل', live: '٠٤ — عيش',
      quiet: 'لحظتك الهادية', quietHint: 'قبل ما تمشي، خد لحظة سكون. الإجابة بتتحفظ في يومياتك الخاصة، ومحدش بيشوفها غيرك.',
      save: 'احفظ إجابتك', saved: 'اتحفظت ✓', saving: 'بيتحفظ…', answerPh: 'اكتب هنا…',
      hymnWhen: 'إمتى بتتقال', source: 'المصدر', verse: 'الآية',
      prev: 'الليلة اللي فاتت', next: 'الليلة الجاية', notYet: 'لسه مقفولة',
      lockedMsg: 'الليلة دي تفتح', allDone: 'الدايرة كملت. ٢٩ كيهك، والسماء كلها نجوم.',
      signIn: 'سجّل دخولك الأول عشان إجابتك تتحفظ في يومياتك.', stars: 'نجومك',
      tilt: 'ميّل الموبايل', door: 'ادخل الليلة ←'
    },
    en: {
      brand: 'BECOMING · KIAHK', kicker: 'A seasonal experience', season: 'KIAHK 1743',
      enter: 'Enter the night', tonight: "Tonight's night", close: 'Close', back: 'Back',
      lit: 'lit', locked: 'locked', opens: 'opens', candle: 'night candle',
      listen: '01 — LISTEN', discover: '02 — DISCOVER', reflect: '03 — REFLECT', live: '04 — LIVE',
      quiet: 'Your quiet moment', quietHint: 'Before you leave, take one quiet moment. Your answer is saved in your private journal, and nobody else can read it.',
      save: 'Save your answer', saved: 'Saved ✓', saving: 'Saving…', answerPh: 'Write here…',
      hymnWhen: 'When it is said', source: 'Source', verse: 'The verse',
      prev: 'Previous night', next: 'Next night', notYet: 'Not open yet',
      lockedMsg: 'This night opens', allDone: 'The ring is complete. 29 Kiahk, and the sky is full of stars.',
      signIn: 'Sign in first, so your answer can be saved in your journal.', stars: 'your stars',
      tilt: 'Tilt to move', door: 'Enter the night →'
    },
    fr: {
      brand: 'BECOMING · KIAHK', kicker: 'Une expérience de saison', season: 'KIAHK 1743',
      enter: 'Entrer dans la nuit', tonight: 'La nuit de ce soir', close: 'Fermer', back: 'Retour',
      lit: 'allumée', locked: 'fermée', opens: 'ouvre', candle: 'bougie de la nuit',
      listen: '01 — ÉCOUTER', discover: '02 — DÉCOUVRIR', reflect: '03 — RÉFLÉCHIR', live: '04 — VIVRE',
      quiet: 'Ton moment de silence', quietHint: "Avant de partir, prends un moment de silence. Ta réponse est enregistrée dans ton journal privé, et personne d'autre ne peut la lire.",
      save: 'Enregistrer ta réponse', saved: 'Enregistré ✓', saving: 'Enregistrement…', answerPh: 'Écris ici…',
      hymnWhen: 'Quand on la chante', source: 'Source', verse: 'Le verset',
      prev: 'Nuit précédente', next: 'Nuit suivante', notYet: 'Pas encore ouverte',
      lockedMsg: 'Cette nuit ouvre', allDone: "L'anneau est complet. 29 Kiahk, et le ciel est plein d'étoiles.",
      signIn: "Connecte-toi d'abord, pour que ta réponse soit enregistrée dans ton journal.", stars: 'tes étoiles',
      tilt: 'Incline pour bouger', door: 'Entrer dans la nuit →'
    }
  }[L];

  function t(k) { return S[k] || k; }
  function f(n) { return L === 'ar' ? String(n).replace(/\d/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[c]; }) : String(n); }
  function night(n) { for (var i = 0; i < NIGHTS.length; i++) if (NIGHTS[i].night === n) return NIGHTS[i]; return null; }
  function field(o, base) { return o ? (o[base + '_' + L] || o[base + '_ar'] || '') : ''; }
  function unlockAt(n) { return START + (n - 1) * DAY + HOUR_UTC * 3600000; }
  function nowTs() { return Date.now(); }
  function openCount() { var c = 0; for (var i = 1; i <= LAST; i++) if (nowTs() >= unlockAt(i)) c = i; return c; }
  function dateStr(ts) {
    var d = new Date(ts);
    try { return d.toLocaleDateString(L === 'ar' ? 'ar-EG' : (L === 'fr' ? 'fr-FR' : 'en-GB'), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return d.toISOString().slice(0, 10); }
  }

  var rows = {};          /* night -> row */
  var root, scene, ringEl, sheetEl, cur = 0, built = false;

  /* ---------- data ---------- */
  async function loadRows() {
    if (typeof sb === 'undefined' || !sb || typeof user === 'undefined' || !user) return;
    try {
      var r = await sb.from('kiahk_nights').select('night,answer,answered_at,opened_at');
      if (r && r.data) { rows = {}; r.data.forEach(function (x) { rows[x.night] = x; }); }
    } catch (e) { }
  }

  /* ---------- build ---------- */
  function svgHills() {
    return '<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 150 C60 110 110 135 160 118 C210 100 250 128 300 112 C340 99 375 118 400 108 L400 200 L0 200Z" fill="#0d1b2e"/>' +
      '<path d="M0 172 C70 150 130 168 190 152 C250 137 320 160 400 146 L400 200 L0 200Z" fill="#0a1626"/></svg>';
  }
  function svgArch() {
    var leaves = '', vines = '';
    for (var i = 0; i < 30; i++) {
      var a = Math.PI * (0.02 + 0.96 * (i / 29));
      var r = 168 + (i % 2 ? 9 : -6);
      var x = 200 - Math.cos(a) * r, y = 208 - Math.sin(a) * r;
      var tone = i % 3 === 0 ? '#3c5a3a' : (i % 3 === 1 ? '#2f4a30' : '#456439');
      leaves += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="7.5" ry="4.2" transform="rotate(' + (a * 57.3 - 90).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" fill="' + tone + '" opacity=".95"/>';
      if (i % 5 === 0) vines += '<circle cx="' + (x + 3).toFixed(1) + '" cy="' + (y + 5).toFixed(1) + '" r="1.9" fill="#d9b35f" opacity=".75"/>';
    }
    return '<svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
      '<path d="M34 230 L34 96 C34 48 100 14 200 14 C300 14 366 48 366 96 L366 230" fill="none" stroke="#243043" stroke-width="17" stroke-linecap="round"/>' +
      '<path d="M34 230 L34 96 C34 48 100 14 200 14 C300 14 366 48 366 96 L366 230" fill="none" stroke="#33445c" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M34 230 L34 96 C34 48 100 14 200 14 C300 14 366 48 366 96 L366 230" fill="none" stroke="#41546e" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      leaves + vines + '</svg>';
  }
  function svgPath() {
    var s = '<svg viewBox="0 0 400 170" preserveAspectRatio="none" aria-hidden="true">';
    s += '<path d="M150 170 L182 96 L218 96 L250 170 Z" fill="#1b2637" opacity=".85"/>';
    for (var i = 0; i < 8; i++) {
      var w = 30 + i * 12, y = 164 - i * 9, x = 200 - w / 2 + (i % 2 ? 5 : -5);
      s += '<path d="M' + x + ' ' + y + ' q' + (w / 2) + ' -9 ' + w + ' 0 l7 11 q' + (-w / 2) + ' 8 ' + (-w - 14) + ' 0 z" fill="#2b3a4f" stroke="#3d5169" stroke-width="1.2" opacity="' + (0.9 - i * 0.05).toFixed(2) + '"/>';
    }
    return s + '</svg>';
  }

  function build() {
    if (built) return; built = true;
    root = document.createElement('div');
    root.id = 'kiahkOverlay';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML =
      '<div class="kg-scene" id="kgScene">' +
      '<div class="kg-layer kg-sky" data-d="6"></div>' +
      '<div class="kg-stars" id="kgStars" data-d="12"></div>' +
      '<div class="kg-moon" data-d="20"></div>' +
      '<div class="kg-layer kg-hills" data-d="26">' + svgHills() + '</div>' +
      '<div class="kg-layer kg-arch" data-d="34">' + svgArch() + '</div>' +
      '<div class="kg-layer kg-path" data-d="46">' + svgPath() + '</div>' +
      '<div class="kg-niche" data-d="22"><span class="kg-glow"></span><img src="icon-mary.jpg" alt="" decoding="async"></div>' +
      '<div class="kg-ring" id="kgRing" data-d="40"></div>' +
      '<div class="kg-flies" id="kgFlies" data-d="52"></div>' +
      '<div class="kg-vignette"></div>' +
      '</div>' +
      '<div class="kg-hud">' +
      '<button class="kg-close" id="kgClose" type="button" aria-label="' + t('close') + '">✕</button>' +
      '<div class="kg-brand">' + t('brand') + '</div>' +
      '<div class="kg-season">' + t('season') + '</div>' +
      '<div class="kg-progress" id="kgProg"></div>' +
      '</div>' +
      '<button class="kg-tonight" id="kgTonight" type="button"></button>' +
      '<section class="kg-night" id="kgNight" role="dialog" aria-modal="true" aria-hidden="true"><div class="kg-sheet" id="kgSheet"></div></section>';
    document.body.appendChild(root);
    scene = root.querySelector('#kgScene');
    ringEl = root.querySelector('#kgRing');
    sheetEl = root.querySelector('#kgSheet');

    root.querySelector('#kgClose').onclick = close;
    root.querySelector('#kgTonight').onclick = function () { var n = openCount(); if (n) openNight(n); };
    root.querySelector('#kgNight').addEventListener('click', function (e) { if (e.target.id === 'kgNight') closeNight(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { if (cur) closeNight(); else close(); } });
    buildStars(); buildRing();
    if (!reduce) parallax();
  }

  function buildStars() {
    var w = root.querySelector('#kgStars'), n = 90, html = '';
    for (var i = 0; i < n; i++) {
      var x = (i * 37 % 100) + (i % 5) * 0.6, y = (i * 53 % 62), sz = 1 + (i % 3) * 0.7;
      html += '<i style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;width:' + sz + 'px;height:' + sz + 'px;animation-delay:' + (i % 9) * 0.6 + 's"></i>';
    }
    w.innerHTML = html;
  }

  function buildRing() {
    var html = '', total = 30, R = 47;
    for (var i = 0; i < total; i++) {
      var a = (-90 + (360 / total) * i) * Math.PI / 180;
      var x = 50 + Math.cos(a) * R, y = 50 + Math.sin(a) * R;
      var n = i + 1;
      html += '<button class="kg-candle" type="button" data-n="' + n + '" style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%" aria-label="' + t('candle') + ' ' + f(n) + '"><span class="wax"></span><span class="flame"></span></button>';
    }
    ringEl.innerHTML = html;
    ringEl.addEventListener('click', function (e) {
      var b = e.target.closest('.kg-candle'); if (!b) return;
      var n = +b.getAttribute('data-n'); openNight(n);
    });
  }

  function paint() {
    if (!root) return;
    var oc = openCount(), done = 0;
    Object.keys(rows).forEach(function (k) { if (rows[k] && rows[k].answer) done++; });
    ringEl.querySelectorAll('.kg-candle').forEach(function (b) {
      var n = +b.getAttribute('data-n');
      var lit = n <= oc && (n <= LAST);
      b.classList.toggle('on', lit);
      b.classList.toggle('locked', !lit);
      b.classList.toggle('done', !!(rows[n] && rows[n].answer));
      b.setAttribute('aria-label', t('candle') + ' ' + f(n) + (lit ? '' : ' — ' + t('locked')));
    });
    var prog = root.querySelector('#kgProg');
    prog.innerHTML = '<b>' + f(oc) + '</b> / ' + f(LAST) + ' · ' + f(done) + ' ' + t('stars');
    var ton = root.querySelector('#kgTonight');
    if (oc >= 1) { ton.style.display = ''; ton.innerHTML = t('tonight') + ' · ' + f(oc); }
    else { ton.style.display = 'none'; }
    var stars = root.querySelectorAll('#kgStars i');
    stars.forEach(function (s, i) { s.classList.toggle('on', i < oc); });
    root.classList.toggle('kg-complete', oc >= LAST && done >= LAST);
  }

  /* ---------- parallax ---------- */
  function parallax() {
    var layers = root.querySelectorAll('[data-d]'), tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    function apply() {
      raf = null;
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      layers.forEach(function (el) {
        var d = +el.getAttribute('data-d');
        el.style.setProperty('--kgx', (cx * d).toFixed(2) + 'px');
        el.style.setProperty('--kgy', (cy * d).toFixed(2) + 'px');
      });
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) raf = requestAnimationFrame(apply);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(apply); }
    root.addEventListener('pointermove', function (e) {
      var r = root.getBoundingClientRect();
      tx = ((e.clientX - r.width / 2) / r.width) * 2;
      ty = ((e.clientY - r.height / 2) / r.height) * 2;
      kick();
    }, { passive: true });
    window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null && e.beta == null) return;
      tx = Math.max(-1, Math.min(1, (e.gamma || 0) / 30));
      ty = Math.max(-1, Math.min(1, ((e.beta || 0) - 45) / 30));
      kick();
    }, { passive: true });
  }

  /* ---------- open / close ---------- */
  function isOpen() { return root && root.classList.contains('on'); }
  async function open() {
    build(); paint();
    root.classList.add('on');
    root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    await loadRows(); paint();
    if (typeof user !== 'undefined' && !user) { /* guest: still enters, journal asks for sign-in */ }
  }
  function close() {
    if (!root) return;
    if (cur) { closeNight(); }
    root.classList.remove('on');
    root.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  function closeNight() {
    cur = 0;
    var p = root.querySelector('#kgNight');
    p.classList.remove('on'); p.setAttribute('aria-hidden', 'true');
    sheetEl.innerHTML = '';
  }

  /* ---------- night sheet ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  function openNight(n) {
    build();
    var d = night(n);
    var openTs = unlockAt(n);
    if (nowTs() < openTs) {
      sheetEl.innerHTML = '<button class="kg-x" type="button">✕</button><div class="kg-lockmsg"><div class="kg-lockico">✧</div><p>' + t('lockedMsg') + '</p><b>' + esc(dateStr(openTs)) + '</b></div>';
      sheetEl.querySelector('.kg-x').onclick = closeNight;
      var p0 = root.querySelector('#kgNight'); p0.classList.add('on'); p0.setAttribute('aria-hidden', 'false');
      return;
    }
    cur = n;
    var row = rows[n] || {};
    var verseRef = d ? (d.verse.ref_ar && L === 'ar' ? d.verse.ref_ar : (d.verse['ref_' + L] || d.verse.ref_en || d.verse.ref_ar)) : '';
    var verseTxt = d ? (d.verse['text_' + L] || d.verse.text_ar || '') : '';
    var verseTr = d ? (d.verse['translation_' + L] || '') : '';
    var prev = n > 1 ? n - 1 : 0, next = n < LAST ? n + 1 : 0;
    var html = '<button class="kg-x" type="button" aria-label="' + t('close') + '">✕</button>' +
      '<div class="kg-eyebrow">' + t('season') + ' · ' + f(n) + ' / ' + f(LAST) + '</div>' +
      '<div class="kg-date">' + esc(d ? (L === 'ar' ? d.weekday_ar : d['weekday_' + L]) + ' · ' + (L === 'ar' ? d.coptic : d.coptic_en) + ' · ' + d.gregorian : '') + '</div>' +
      '<h2>' + esc(field(d, 'theme')) + '</h2>' +
      '<p class="kg-line">' + esc(field(d, 'line')) + '</p>' +
      '<div class="kg-week">' + esc(field(d, 'week')) + (d && d.vigil ? ' · ' + (L === 'ar' ? 'ليلة سهر' : (L === 'fr' ? 'veillée' : 'vigil night')) : '') + '</div>' +
      (d && d.special ? '<div class="kg-special">' + esc(d.special['note_' + L] || d.special.note_ar || '') + '</div>' : '') +
      '<section class="kg-sec"><h3>' + t('listen') + '</h3>' +
      '<p class="kg-hymn">' + esc(d ? (d.hymn['name_' + L] || d.hymn.name_ar) : '') + '</p>' +
      '<p>' + esc(d ? (d.hymn['meaning_' + L] || d.hymn.meaning_ar) : '') + '</p>' +
      '<p class="kg-when"><b>' + t('hymnWhen') + ':</b> ' + esc(d ? (d.hymn['when_' + L] || d.hymn.when_ar) : '') + '</p>' +
      (d && d.hymn.source ? '<a class="kg-src" href="' + esc(d.hymn.source) + '" target="_blank" rel="noopener">' + t('source') + ' ↗</a>' : '') +
      '</section>' +
      '<section class="kg-sec"><h3>' + t('discover') + '</h3>' +
      '<blockquote class="kg-verse"><p>' + esc(verseTxt) + '</p><cite>' + esc(verseRef) + (verseTr ? ' · ' + esc(verseTr) : '') + '</cite></blockquote>' +
      '</section>' +
      '<section class="kg-sec"><h3>' + t('reflect') + '</h3><p>' + esc(field(d, 'reflection')) + '</p></section>' +
      '<section class="kg-sec"><h3>' + t('live') + '</h3><p>' + esc(field(d, 'act')) + '</p></section>' +
      '<section class="kg-quiet"><h3>' + t('quiet') + '</h3><p class="kg-q">' + esc(field(d, 'question')) + '</p>' +
      '<p class="kg-hint">' + (JOURNAL_OPEN ? t('quietHint') : t('closedHint')) + '</p>' +
      (JOURNAL_OPEN
        ? '<textarea id="kgAns" rows="4" placeholder="' + esc(t('answerPh')) + '">' + esc(row.answer || '') + '</textarea>' +
          '<button class="kg-save" id="kgSave" type="button">' + (row.answer ? t('saved') : t('save')) + '</button>'
        : '') +
      '<div class="kg-note" id="kgNote"></div></section>' +
      '<nav class="kg-nav">' +
      (prev ? '<button type="button" data-go="' + prev + '">← ' + t('prev') + '</button>' : '<span></span>') +
      (next ? '<button type="button" data-go="' + next + '">' + t('next') + ' →</button>' : '<span></span>') +
      '</nav>';
    sheetEl.innerHTML = html;
    sheetEl.querySelector('.kg-x').onclick = closeNight;
    sheetEl.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { openNight(+b.getAttribute('data-go')); }; });
    var save = sheetEl.querySelector('#kgSave');
    if (save) save.onclick = function () { saveAnswer(n, sheetEl.querySelector('#kgAns').value, save, sheetEl.querySelector('#kgNote')); };
    var p = root.querySelector('#kgNight');
    p.classList.add('on'); p.setAttribute('aria-hidden', 'false');
    sheetEl.scrollTop = 0;
  }

  async function saveAnswer(n, text, btn, note) {
    if (typeof sb === 'undefined' || !sb || typeof user === 'undefined' || !user) {
      note.textContent = t('signIn');
      if (typeof openAuth === 'function') openAuth();
      return;
    }
    btn.disabled = true; btn.textContent = t('saving');
    var payload = { user_id: user.id, night: n, answer: text };
    var res = await sb.from('kiahk_nights').upsert(payload, { onConflict: 'user_id,night' });
    btn.disabled = false;
    if (res && res.error) {
      btn.textContent = t('save');
      note.textContent = res.error.message || 'error';
      return;
    }
    rows[n] = { night: n, answer: text, answered_at: new Date().toISOString() };
    btn.textContent = t('saved');
    paint();
  }

  /* ---------- door on the Kiahk card ---------- */
  function decorate() {
    var card = document.getElementById('kiahkCard');
    if (!card || card.dataset.kgDoor) return;
    card.dataset.kgDoor = '1';
    card.classList.add('kg-door');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    var cta = document.createElement('div');
    cta.className = 'kg-door-cta';
    cta.textContent = t('door');
    card.appendChild(cta);
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  }
  function watch() {
    decorate();
    var host = document.getElementById('dailyJourney');
    if (host && window.MutationObserver) {
      new MutationObserver(function () { decorate(); }).observe(host.parentNode, { childList: true, subtree: true });
    }
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('#kiahkCard');
    if (c) { e.preventDefault(); open(); }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();

  window.KIAHK_UI = { open: open, close: close, openNight: openNight };
})();
