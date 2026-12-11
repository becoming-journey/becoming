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
  var JOURNAL_OPEN = true;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var S = {
    ar: {
      brand: 'BECOMING · كيهك', kicker: 'تجربة موسمية', season: 'كيهك ١٧٤٣',
      enter: 'ادخل الليلة', tonight: 'ليلة النهارده', close: 'إغلاق', back: 'رجوع', of: 'من',
      lit: 'نور', locked: 'مقفولة', opens: 'تفتح', candle: 'شمعة الليلة',
      listen: '٠١ — اسمع', discover: '٠٢ — اكتشف', reflect: '٠٣ — تأمّل', live: '٠٤ — عيش',
      quiet: 'لحظتك الهادية', quietHint: 'قبل ما تمشي، خد لحظة سكون. الإجابة بتتحفظ في يومياتك الخاصة، ومحدش بيشوفها غيرك.',
      save: 'احفظ إجابتك', saved: 'اتحفظت ✓', saving: 'بيتحفظ…', answerPh: 'اكتب هنا…',
      hymnWhen: 'إمتى بتتقال', source: 'المصدر', verse: 'الآية',
      prev: 'الليلة اللي فاتت', next: 'الليلة الجاية', notYet: 'لسه مقفولة',
      lockedMsg: 'الليلة دي تفتح', allDone: 'الدايرة كملت. ٢٩ كيهك، والسماء كلها نجوم.',
      signIn: 'سجّل دخولك الأول عشان إجابتك تتحفظ في يومياتك.', stars: 'نجومك',
      tilt: 'ميّل الموبايل', door: 'ادخل الليلة ←', before: 'لسه بدري',
      heroEyebrow: 'إصدار خاص\nكيهك ١٧٤٣', heroTitle: 'ادخل الليلة',
      heroSub: 'رحلة في ألحان كيهك وأسراره وجماله.',
      heroLine: 'الليلة مش حاجة بنحضرها. الليلة حاجة بندخلها.',
      heroCta: 'ادخل الرحلة', heroSmall: 'ليلة تسبيح. وقلب بيتجهّز.',
      heroFoot: 'اسكن. اسمع. اكتشف. كن.',
      lastKicker: 'الليلة التاسعة والعشرون، ٢٩ كيهك', lastTitle: 'آخر نور',
      lastLine: 'جيت تدوّر على جمال الليلة. اطلع وإنت شايل نورها.',
      lastBody: 'تسعة وعشرين ليلة وإنت بتسمع، وتسأل، وتسكت.\nالنور اللي شفته مش حاجة جمعتها لنفسك. ده عطية.\nالكلمة اتولد في بيت لحم، واللي بيتولد ما بيمشيش.\nكيهك بيخلص، واللي اتولد جواك بيكمّل.',
      lastFoot: 'النمو مش بيوقف عند آخر موسم. الرحلة اللي جواك لسه ماشية.',
      lastClose: 'اقفل', lastBtn: 'آخر نور', arrow: '←'
    },
    en: {
      brand: 'BECOMING · KIAHK', kicker: 'A seasonal experience', season: 'KIAHK 1743',
      enter: 'Enter the night', tonight: "Tonight's night", close: 'Close', back: 'Back', of: 'of',
      lit: 'lit', locked: 'locked', opens: 'opens', candle: 'night candle',
      listen: '01 — LISTEN', discover: '02 — DISCOVER', reflect: '03 — REFLECT', live: '04 — LIVE',
      quiet: 'Your quiet moment', quietHint: 'Before you leave, take one quiet moment. Your answer is saved in your private journal, and nobody else can read it.',
      save: 'Save your answer', saved: 'Saved ✓', saving: 'Saving…', answerPh: 'Write here…',
      hymnWhen: 'When it is said', source: 'Source', verse: 'The verse',
      prev: 'Previous night', next: 'Next night', notYet: 'Not open yet',
      lockedMsg: 'This night opens', allDone: 'The ring is complete. 29 Kiahk, and the sky is full of stars.',
      signIn: 'Sign in first, so your answer can be saved in your journal.', stars: 'stars',
      tilt: 'Tilt to move', door: 'Enter the night →', before: 'Not yet',
      heroEyebrow: 'Special edition\nKiahk 1743', heroTitle: 'Enter the Night',
      heroSub: 'A journey through the hymns, mysteries and beauty of Kiahk.',
      heroLine: 'The night is not just something we attend. It is something we enter.',
      heroCta: 'Enter the experience', heroSmall: 'A night of praise. A heart being prepared.',
      heroFoot: 'Be still. Listen. Discover. Become.',
      lastKicker: 'The twenty-ninth night, 29 Kiahk', lastTitle: 'The Last Light',
      lastLine: 'You came looking for the beauty of the night. May you leave carrying its light.',
      lastBody: 'Twenty-nine nights of listening, asking and keeping silence.\nThe light you saw is not something you gathered for yourself. It is a gift.\nThe Word was born in Bethlehem, and what is born does not walk away.\nKiahk ends. What was born in you goes on.',
      lastFoot: 'Growth does not stop at the end of a season. The journey inside you is still moving.',
      lastClose: 'Close', lastBtn: 'The Last Light', arrow: '→'
    },
    fr: {
      brand: 'BECOMING · KIAHK', kicker: 'Une expérience de saison', season: 'KIAHK 1743',
      enter: 'Entrer dans la nuit', tonight: 'La nuit de ce soir', close: 'Fermer', back: 'Retour', of: 'sur',
      lit: 'allumée', locked: 'fermée', opens: 'ouvre', candle: 'bougie de la nuit',
      listen: '01 — ÉCOUTER', discover: '02 — DÉCOUVRIR', reflect: '03 — RÉFLÉCHIR', live: '04 — VIVRE',
      quiet: 'Ton moment de silence', quietHint: "Avant de partir, prends un moment de silence. Ta réponse est enregistrée dans ton journal privé, et personne d'autre ne peut la lire.",
      save: 'Enregistrer ta réponse', saved: 'Enregistré ✓', saving: 'Enregistrement…', answerPh: 'Écris ici…',
      hymnWhen: 'Quand on la chante', source: 'Source', verse: 'Le verset',
      prev: 'Nuit précédente', next: 'Nuit suivante', notYet: 'Pas encore ouverte',
      lockedMsg: 'Cette nuit ouvre', allDone: "L'anneau est complet. 29 Kiahk, et le ciel est plein d'étoiles.",
      signIn: "Connecte-toi d'abord, pour que ta réponse soit enregistrée dans ton journal.", stars: 'étoiles',
      tilt: 'Incline pour bouger', door: 'Entrer dans la nuit →', before: 'Pas encore',
      heroEyebrow: 'Édition spéciale\nKiahk 1743', heroTitle: 'Entrer dans la nuit',
      heroSub: 'Un parcours à travers les hymnes, les mystères et la beauté de Kiahk.',
      heroLine: "La nuit n'est pas seulement une chose à laquelle on assiste. C'est une chose dans laquelle on entre.",
      heroCta: 'Entrer dans le parcours', heroSmall: 'Une nuit de louange. Un cœur qui se prépare.',
      heroFoot: 'Fais silence. Écoute. Découvre. Deviens.',
      lastKicker: 'La vingt-neuvième nuit, 29 Kiahk', lastTitle: 'La dernière lumière',
      lastLine: 'Tu es venu chercher la beauté de la nuit. Puisses-tu partir en emportant sa lumière.',
      lastBody: "Vingt-neuf nuits à écouter, à demander et à garder le silence.\nLa lumière que tu as vue n'est pas une chose que tu as amassée pour toi. C'est un don.\nLe Verbe est né à Bethléem, et ce qui est né ne s'en va pas.\nKiahk se termine. Ce qui est né en toi continue.",
      lastFoot: "La croissance ne s'arrête pas à la fin d'une saison. Le parcours en toi avance encore.",
      lastClose: 'Fermer', lastBtn: 'La dernière lumière', arrow: '→'
    }
  }[L];

  function t(k) { return S[k] || k; }
  /* no middots in the season's own chrome: a comma carries the same beat */
  var SEP = L === 'ar' ? '، ' : ', ';
  var ORD = {
    ar: ['الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة','التاسعة','العاشرة',
      'الحادية عشرة','الثانية عشرة','الثالثة عشرة','الرابعة عشرة','الخامسة عشرة','السادسة عشرة','السابعة عشرة',
      'الثامنة عشرة','التاسعة عشرة','العشرون','الحادية والعشرون','الثانية والعشرون','الثالثة والعشرون',
      'الرابعة والعشرون','الخامسة والعشرون','السادسة والعشرون','السابعة والعشرون','الثامنة والعشرون','التاسعة والعشرون']
  };
  function nightWord(n) {
    if (L === 'ar') return 'الليلة ' + (ORD.ar[n - 1] || f(n));
    return (L === 'fr' ? 'Nuit ' : 'Night ') + n;
  }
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
  function photoScene() {
    /* niche, candles and fireflies live INSIDE the photo box, so their percentages
       are percentages of her image and stay anchored to the arch at any width */
    return '<div class="kg-photo" data-d="10">' +
      '<img src="garden.jpg" alt="" decoding="async">' +
      '<div class="kg-flies" id="kgFlies" data-d="8"></div>' +
      '<div class="kg-stars" id="kgStars"></div>' +
      '<div class="kg-niche" data-d="14"><span class="kg-glow"></span><img src="icon-mosaic.jpg" alt="" decoding="async"></div>' +
      '<div class="kg-lamp" style="left:15%;top:21%;width:24%;height:22%;animation-delay:.15s"></div>' +
      '<div class="kg-lamp" style="left:35%;top:30%;width:16%;height:15%;animation-delay:.6s"></div>' +
      '<div class="kg-lamp" style="left:28%;top:40%;width:13%;height:12%;animation-delay:1s"></div>' +
      '<div class="kg-moonglow"></div>' +
      '<div class="kg-pathlight"></div>' +
      '</div>' +
      '<div class="kg-vignette"></div>' +
      '<div class="kg-veil" id="kgVeil"></div>';
  }

  /* ---------- the entrance: one door, one line of copy ---------- */
  function heroHTML() {
    return '<div class="kg-hero" id="kgHero"><div class="kg-hero-in">' +
      '<div class="kg-hero-eyebrow">' + t('heroEyebrow') + '</div>' +
      '<h1 class="kg-hero-title">' + t('heroTitle') + '</h1>' +
      '<p class="kg-hero-sub">' + t('heroSub') + '</p>' +
      '<p class="kg-hero-line">' + t('heroLine') + '</p>' +
      '<button class="kg-hero-cta" id="kgHeroGo" type="button">' + t('heroCta') + ' <span aria-hidden="true">→</span></button>' +
      '<p class="kg-hero-small">' + t('heroSmall') + '</p>' +
      '<p class="kg-hero-foot">' + t('heroFoot') + '</p>' +
      '</div></div>';
  }
  function showHero() { if (root) root.classList.add('kg-hero-on'); }
  function hideHero() {
    if (!root) return;
    root.classList.remove('kg-hero-on');
    try { sessionStorage.setItem('kgHeroSeen', '1'); } catch (e) { }
  }
  /* ---------- the last light: the season closing, not a certificate ---------- */
  function lastHTML() {
    return '<section class="kg-last" id="kgLast" role="dialog" aria-modal="true" aria-hidden="true">' +
      '<div class="kg-last-sky" id="kgLastSky" aria-hidden="true"></div><div class="kg-last-in">' +
      '<div class="kg-last-kicker">' + t('lastKicker') + '</div>' +
      '<h2 class="kg-last-title">' + t('lastTitle') + '</h2>' +
      '<p class="kg-last-line">' + t('lastLine') + '</p>' +
      '<div class="kg-last-body">' + t('lastBody').split('\n').map(function (ln) { return '<p>' + ln + '</p>'; }).join('') + '</div>' +
      '<p class="kg-last-foot">' + t('lastFoot') + '</p>' +
      '<button class="kg-last-close" id="kgLastClose" type="button">' + t('lastClose') + '</button>' +
      '</div></section>';
  }
  function showLast() {
    if (!root) return;
    var el = root.querySelector('#kgLast'); if (!el) return;
    var sky = el.querySelector('#kgLastSky');
    if (sky && !sky.childNodes.length) {
      /* the sky she gathered, night by night: one star for each night that opened */
      var oc = openCount(), html = '';
      for (var i = 0; i < 110; i++) {
        var x = (i * 41 % 100) + (i % 7) * 0.5, y = (i * 29 % 74) + (i % 5) * 0.4;
        var sz = 1 + (i % 4) * 0.6, lit = i < oc * 3;
        html += '<i style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;width:' + sz + 'px;height:' + sz + 'px;' +
          'animation-delay:' + ((i % 11) * 0.5).toFixed(1) + 's;opacity:' + (lit ? (0.45 + (i % 4) * 0.13).toFixed(2) : '0.08') + '"></i>';
      }
      sky.innerHTML = html;
    }
    el.classList.add('on'); el.setAttribute('aria-hidden', 'false');
  }
  function hideLast() {
    if (!root) return;
    var el = root.querySelector('#kgLast'); if (!el) return;
    el.classList.remove('on'); el.setAttribute('aria-hidden', 'true');
  }

  function build() {
    if (built) return; built = true;
    root = document.createElement('div');
    root.id = 'kiahkOverlay';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML =
      '<div class="kg-scene" id="kgScene">' + photoScene() +
        '<div class="kg-edge e1" style="animation-delay:.15s"></div>' +
        '<div class="kg-edge e2" style="animation-delay:.95s"></div>' +
      '</div>' +
      '<div class="kg-hud"><button class="kg-close" id="kgClose" type="button" aria-label="' + t('close') + '">✕</button>' +
        '<button class="kg-lastbtn hidden" id="kgLastBtn" type="button">' + t('lastBtn') + '</button></div>' +
      '<div class="kg-cap" id="kgCap"><span class="kg-nightname" id="kgNightName"></span><span class="kg-chip" id="kgChip"></span></div>' +
      '<div class="kg-foot"><div class="kg-row" id="kgRing" role="group"></div><button class="kg-tonight" id="kgTonight" type="button"></button></div>' +
      heroHTML() +
      '<section class="kg-night" id="kgNight" role="dialog" aria-modal="true" aria-hidden="true"><div class="kg-sheet" id="kgSheet"></div></section>' +
      lastHTML();
    document.body.appendChild(root);
    scene = root.querySelector('#kgScene');
    ringEl = root.querySelector('#kgRing');
    sheetEl = root.querySelector('#kgSheet');

    root.querySelector('#kgClose').onclick = close;
    root.querySelector('#kgTonight').onclick = function () { var n = openCount(); if (n) openNight(n); };
    var heroGo = root.querySelector('#kgHeroGo');
    if (heroGo) heroGo.onclick = function () { hideHero(); playIntro(); };
    var lastBtn = root.querySelector('#kgLastBtn');
    if (lastBtn) lastBtn.onclick = function () { showLast(); };
    var lastX = root.querySelector('#kgLastClose');
    if (lastX) lastX.onclick = hideLast;
    root.querySelector('#kgLast').addEventListener('click', function (e) { if (e.target.id === 'kgLast') hideLast(); });
    root.querySelector('#kgNight').addEventListener('click', function (e) { if (e.target.id === 'kgNight') closeNight(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { if (cur) closeNight(); else close(); } });
    buildFlies(); buildStars(); buildRing();
    function fitScene() {
      var ph = root.querySelector('.kg-photo'); if (!ph) return;
      var portrait = root.clientHeight > root.clientWidth;
      if (portrait) {
        /* the icon, not the photo, decides the framing: shift the picture so the arch
           opening at 65.5% sits on the middle line of the phone */
        ph.style.setProperty('--kgsx', (-(0.655 - 0.50) * ph.offsetWidth).toFixed(0) + 'px');
        ph.style.setProperty('--kgsy', '0px');
      } else {
        ph.style.setProperty('--kgsx', '0px');
        ph.style.setProperty('--kgsy', '0px');
      }
    }
    fitScene(); window.addEventListener('resize', function () { fitScene(); dolly(prog); });
    root._fitScene = fitScene;
  }

  function buildFlies() {
    var w = root.querySelector('#kgFlies'); if (!w) return;
    var html = '', pos = [[18,52],[26,38],[38,62],[62,46],[80,58],[88,40],[47,34],[71,66],[33,70],[58,72]];
    for (var i = 0; i < pos.length; i++) html += '<i style="left:' + pos[i][0] + '%;top:' + pos[i][1] + '%;animation-delay:' + (i * 1.3) + 's;animation-duration:' + (8 + i % 4) + 's"></i>';
    w.innerHTML = html;
  }
  function buildStars() {
    var w = root.querySelector('#kgStars'), n = 90, html = '';
    for (var i = 0; i < n; i++) {
      var x = (i * 37 % 100) + (i % 5) * 0.6, y = (i * 53 % 62), sz = 1 + (i % 3) * 0.7;
      html += '<i style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;width:' + sz + 'px;height:' + sz + 'px;animation-delay:' + (i % 9) * 0.6 + 's"></i>';
    }
    w.innerHTML = html;
  }

  /* Candles stand on the edges of the stone path, two by two, receding toward the arch. */
  var PAIRS = 15;
  /* The candles follow the stone path: a curve from the bottom centre of the image,
     bending right and narrowing as it climbs to the arch. t=0 nearest, t=1 at the arch. */
  var P0 = [63, 80], P1 = [63.5, 70], P2 = [65.5, 61];
  function pathPoint(t) {
    var u = 1 - t;
    return {
      cx: u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0],
      cy: u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1],
      hw: 5.0 + (2.2 - 5.0) * t,
      sc: 1.0 + (0.34 - 1.0) * t
    };
  }
  function buildRing() {
    /* one measured line: a dim hairline the whole width, drawn solid up to tonight,
       with a single flame at its tip. Every night is still a tap target on the line. */
    var html = '<span class="kg-track"></span><span class="kg-fill" id="kgFill"></span>';
    for (var i = 1; i <= LAST; i++) {
      html += '<button class="kg-candle" type="button" data-n="' + i + '" aria-label="' + t('candle') + ' ' + f(i) + '"></button>';
    }
    ringEl.innerHTML = html;
    ringEl.addEventListener('click', function (e) {
      var b = e.target.closest('.kg-candle'); if (!b) return;
      var n = +b.getAttribute('data-n'); openNight(n);
    });
  }

  var prog = 0;
  /* A pure zoom about the icon would leave the near candles off-screen, so the world
     also pans up a little: the current night's candle stays in view until the last third. */
  function dolly(p) {
    prog = p;
    if (!root) return;
    var ph = root.querySelector('.kg-photo'); if (!ph) return;
    var cw = root.clientWidth || 1, ch = root.clientHeight || 1;
    var W = ph.offsetWidth, H = ph.offsetHeight;
    var sx = parseFloat(ph.style.getPropertyValue('--kgsx')) || 0;
    var sy = parseFloat(ph.style.getPropertyValue('--kgsy')) || 0;
    /* the icon sits at 65.5% / 45.5% of her photo; as the camera closes in, that point
       drifts to the middle of the screen so the last night lands centred */
    var ax = cw / 2 - W / 2 + sx + 0.655 * W;
    var ay = ch / 2 - H / 2 + sy + 0.455 * H;
    var panX = (cw / 2 - ax) * p;
    var panY = (ch * 0.44 - ay) * Math.pow(p, 2.2);
    ph.style.setProperty('--kgcx', panX.toFixed(1) + 'px');
    ph.style.setProperty('--kgcy', panY.toFixed(1) + 'px');
    /* slow for the first half of the season, then it closes the last few nights:
       night 15 reads about half the screen, the icon only fills the frame at the end */
    var grow = 1 + Math.pow(p, 1.05) * 1.18;    /* icon, on screen, 1 -> 2.18 */
    var world = 1 + p * 0.35;                    /* the garden itself, 1 -> 1.35 */
    ph.style.setProperty('--kgz', world.toFixed(3));
    var ni = ph.querySelector('.kg-niche');
    if (ni) ni.style.setProperty('--kgzI', (grow / world).toFixed(3));
    var cap = root.querySelector('#kgCap');
    if (cap && ni) {
      var r = ni.getBoundingClientRect();
      var top = Math.min(r.bottom + 26, ch - 168);
      cap.style.top = Math.round(top) + 'px';
    }
  }

  function paint() {
    if (!root) return;
    var oc = openCount(), done = 0;
    Object.keys(rows).forEach(function (k) { if (rows[k] && rows[k].answer) done++; });
    ringEl.querySelectorAll('.kg-candle').forEach(function (b) {
      var n = +b.getAttribute('data-n');
      var lit = n <= oc && (n <= LAST);
      b.classList.toggle('on', lit);
      b.classList.toggle('now', lit && n === oc);
      b.classList.toggle('locked', !lit);
      b.classList.toggle('done', !!(rows[n] && rows[n].answer));
      b.setAttribute('aria-label', t('candle') + ' ' + f(n) + (lit ? '' : ' — ' + t('locked')));
    });
    var nm = root.querySelector('#kgNightName'), chip = root.querySelector('#kgChip');
    if (nm) nm.textContent = oc >= 1 ? nightWord(oc) : t('before');
    if (chip) chip.textContent = oc >= 1 ? (f(oc) + ' ' + t('of') + ' ' + f(LAST)) : '';
    var ton = root.querySelector('#kgTonight');
    if (ton) ton.textContent = oc >= 1 ? t('enter') : t('enter');
    var fill = root.querySelector('#kgFill');
    if (fill) fill.style.width = (Math.max(0, Math.min(LAST, oc)) / LAST * 100).toFixed(2) + '%';
    var lb = root.querySelector('#kgLastBtn');
    if (lb) lb.classList.toggle('hidden', !(oc >= LAST));
    var stars = root.querySelectorAll('#kgStars i');
    stars.forEach(function (s, i) { s.classList.toggle('on', i < oc); });
    /* how far along the path she is: night 1 = start, the last night = the icon fills the view */
    dolly(LAST > 1 ? Math.min(1, Math.max(0, (oc - 1) / (LAST - 1))) : 0);
    root.classList.toggle('kg-complete', oc >= LAST && done >= LAST);
  }

  /* ---------- open / close ---------- */
  function isOpen() { return root && root.classList.contains('on'); }
  var introT = null;
  function playIntro() {
    if (!root) return;
    root.classList.remove('kg-intro');
    if (reduce) return;
    void root.offsetWidth;
    root.classList.add('kg-intro');
    clearTimeout(introT);
    introT = setTimeout(function () { root.classList.remove('kg-intro'); }, 3400);
  }
  async function open() {
    build(); paint();
    root.classList.add('on');
    root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (root._fitScene) root._fitScene();
    dolly(prog);
    var heroSeen = false;
    try { heroSeen = sessionStorage.getItem('kgHeroSeen') === '1'; } catch (e) { }
    if (heroSeen) hideHero(); else showHero();
    /* the icon keeps growing for about a second; place the caption again once it has
       settled, or a small icon early in the season leaves the caption on top of it */
    setTimeout(function () { if (root && root.classList.contains('on')) dolly(prog); }, 1200);
    playIntro();
    await loadRows(); paint();
    if (typeof user !== 'undefined' && !user) { /* guest: still enters, journal asks for sign-in */ }
  }
  function close() {
    if (!root) return;
    if (cur) { closeNight(); }
    root.classList.remove('on');
    root.classList.remove('kg-intro');
    clearTimeout(introT);
    root.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  function closeNight() {
    var was = cur;
    cur = 0;
    var p = root.querySelector('#kgNight');
    p.classList.remove('on'); p.setAttribute('aria-hidden', 'true');
    sheetEl.innerHTML = '';
    /* the last night closes the season: the sky she gathered, then one line */
    if (was === LAST && openCount() >= LAST) setTimeout(showLast, 240);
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
      '<div class="kg-eyebrow">' + t('season') + SEP + f(n) + ' ' + t('of') + ' ' + f(LAST) + '</div>' +
      '<div class="kg-date">' + esc(d ? (L === 'ar' ? d.weekday_ar : d['weekday_' + L]) + SEP + (L === 'ar' ? d.coptic : d.coptic_en) + SEP + d.gregorian : '') + '</div>' +
      '<h2>' + esc(field(d, 'theme')) + '</h2>' +
      '<p class="kg-line">' + esc(field(d, 'line')) + '</p>' +
      '<div class="kg-week">' + esc(field(d, 'week')) + (d && d.vigil ? SEP + (L === 'ar' ? 'ليلة سهر' : (L === 'fr' ? 'veillée' : 'vigil night')) : '') + '</div>' +
      (d && d.special ? '<div class="kg-special">' + esc(d.special['note_' + L] || d.special.note_ar || '') + '</div>' : '') +
      '<section class="kg-sec"><h3>' + t('listen') + '</h3>' +
      '<p class="kg-hymn">' + esc(d ? (d.hymn['name_' + L] || d.hymn.name_ar) : '') + '</p>' +
      '<p>' + esc(d ? (d.hymn['meaning_' + L] || d.hymn.meaning_ar) : '') + '</p>' +
      '<p class="kg-when"><b>' + t('hymnWhen') + ':</b> ' + esc(d ? (d.hymn['when_' + L] || d.hymn.when_ar) : '') + '</p>' +
      (d && d.hymn.source ? '<a class="kg-src" href="' + esc(d.hymn.source) + '" target="_blank" rel="noopener">' + t('source') + ' ↗</a>' : '') +
      '</section>' +
      '<section class="kg-sec"><h3>' + t('discover') + '</h3>' +
      '<blockquote class="kg-verse"><p>' + esc(verseTxt) + '</p><cite>' + esc(verseRef) + (verseTr ? SEP + esc(verseTr) : '') + '</cite></blockquote>' +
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
    /* The countdown card becomes the tile: its contents are hidden by CSS and the card
       itself carries the mosaic. That survives the site re-rendering the card's insides. */
    card.classList.add('kg-tilewrap');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', t('enter'));
    setCap(card);
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    if (!root) setInterval(refreshCap, 60000);
  }
  /* two lines on the tile: the season, then tonight in words */
  function setCap(card) {
    var oc = openCount();
    card.dataset.cap1 = t('season');
    card.dataset.cap2 = oc >= LAST ? t('lastTitle') : (oc ? t('tonight') + ' ' + f(oc) + ' ' + t('of') + ' ' + f(LAST) : dateStr(unlockAt(1)));
  }
  function refreshCap() {
    var c = document.getElementById('kiahkCard');
    if (c && c.dataset.kgDoor) setCap(c);
  }
  function watch() {
    decorate();
    /* the site builds its countdown card at different moments (first paint, after the
       dashboard opens, after a repaint), so watch the whole document and re-check */
    var lastDec = 0;
    if (window.MutationObserver) {
      new MutationObserver(function () {
        var n = Date.now(); if (n - lastDec < 400) return; lastDec = n; decorate();
      }).observe(document.body, { childList: true, subtree: true });
    }
    [400, 1200, 3000, 8000].forEach(function (ms) { setTimeout(decorate, ms); });
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('#kiahkCard');
    if (c) { e.preventDefault(); open(); }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  /* deep link: opening the site with #kiahk goes straight into the garden */
  function deepLink() { if ((location.hash || '').toLowerCase().indexOf('kiahk') > -1) open(); }
  window.addEventListener('hashchange', deepLink);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', deepLink); else setTimeout(deepLink, 400);

  window.KIAHK_UI = { open: open, close: close, openNight: openNight };
})();
