/* Languway German – learner profile (age, goal, time), adaptive settings, study plan and dictation trainer */
(function () {
  'use strict';
  var LG = window.LG, C = LG.C, esc = LG.esc, ic = LG.ic;
  /* ---------- profile ---------- */
  var BANDS = {
    kid:    { de: 'Unter 13', hint: 'Kurze Übungen, große Schrift, langsame Sprache, viel Lob. Bitte lerne gemeinsam mit einem Elternteil.', q: 6, rate: 0.8, font: 'l', calm: false },
    teen:   { de: '13 – 17', hint: 'Kurze, abwechslungsreiche Übungen und klare Ziele – passend zu Schule und Alltag.', q: 8, rate: 0.9, font: 'm', calm: false },
    adult:  { de: '18 – 49', hint: 'Zügiges Tempo, längere Übungen, Fokus auf Beruf, Alltag und Prüfungen.', q: 10, rate: 0.95, font: 'm', calm: false },
    senior: { de: '50 und älter', hint: 'Ruhiges Tempo, große Schrift, langsame Sprache und weniger Bewegung auf dem Bildschirm.', q: 8, rate: 0.8, font: 'l', calm: true }
  };
  var GOALS = { alltag: 'Alltag und Reisen', beruf: 'Beruf und Arbeit', pruefung: 'Prüfung (Goethe, telc, TestDaF)', schule: 'Schule und Studium', hobby: 'Hobby und Kultur' };
  var MINS = { 5: 20, 10: 30, 20: 50, 30: 80 };           /* minutes per day -> XP goal */
  var TARGETS = { A1: 5, A2: 10, B1: 15, B2: 20, C1: 25 }; /* last level of each stage */
  var MIN_PER_LESSON = 12;
  var LESSONS_PER_LEVEL = 8;

  LG.learner = {
    BANDS: BANDS, GOALS: GOALS, MINS: MINS, TARGETS: TARGETS,
    get: function () { return (LG.pg && LG.pg.learner) || null; },
    band: function () { var l = this.get(); return BANDS[l && l.age] || BANDS.adult; },
    qCount: function (n) { return Math.min(n, this.band().q); },
    /* applies the age profile to the device settings (only when the person saves the profile) */
    apply: function (p) {
      var b = BANDS[p.age] || BANDS.adult;
      LG.setSetting('rate', b.rate); LG.setSetting('fontSize', b.font); LG.setSetting('calm', !!b.calm); LG.setSetting('goal', MINS[p.min] || 50);
      if (p.age === 'kid') LG.setSetting('stats', false);
      LG.setSetting('autoSpeak', p.age === 'kid' || p.age === 'senior' || LG.settings.autoSpeak);
      try { var h = document.documentElement; h.style.fontSize = { s: '15px', m: '', l: '18px' }[b.font] || ''; h.classList.toggle('calm', !!b.calm); } catch (e) { /* ignore */ }
    },
    set: function (p) {
      var old = this.get() || {};
      LG.pg.learner = { age: p.age, goal: p.goal, min: +p.min, target: p.target || old.target || 'B1', ts: old.ts || Date.now(), planFrom: old.planFrom || { ts: Date.now(), level: C.currentLevel(LG.pg) } };
      this.apply(LG.pg.learner); LG.save(true);
    },
    cheer: function (pct) {
      var a = (this.get() || {}).age;
      var hi = { kid: 'Super gemacht! Du bist ein Sprachstar.', teen: 'Stark! Weiter so.', adult: 'Sehr gut. Du bist auf dem richtigen Weg.', senior: 'Sehr schön gemacht. Schritt für Schritt kommst du weiter.' };
      var lo = { kid: 'Fast! Probiere es noch einmal – du schaffst das.', teen: 'Noch nicht ganz. Ein zweiter Versuch lohnt sich.', adult: 'Noch nicht sicher. Wiederhole die schwierigen Stellen.', senior: 'Das war schwierig. Üben wir es in Ruhe noch einmal.' };
      return (pct >= 75 ? hi : lo)[a] || (pct >= 75 ? hi.adult : lo.adult);
    }
  };

  /* interface language leans towards German as the level rises (optional, chosen in the study plan) */
  var oLang = LG.lang;
  LG.lang = function () {
    var l = oLang(), at = +LG.settings.uiFadeAt || 0;
    if (l !== 'de' && at && LG.S && LG.S.user && LG.pg && C.currentLevel(LG.pg) >= at) return 'de';
    return l;
  };

  /* shorter practice rounds for younger / older learners */
  var oq = LG.quiz;
  LG.quiz = function (cfg) {
    if (cfg && cfg.title === 'Übung' && cfg.qs && LG.learner.get()) cfg.qs = cfg.qs.slice(0, Math.max(4, LG.learner.qCount(cfg.qs.length)));
    return oq.apply(this, arguments);
  };

  /* ---------- plan maths ---------- */
  function lessonsLeft(target) {
    var cur = C.currentLevel(LG.pg), end = TARGETS[target] || 15, left = 0;
    for (var n = cur; n <= end; n++) { if (LG.pg.passed && LG.pg.passed[n]) continue; left += LESSONS_PER_LEVEL; }
    return left;
  }
  LG.planInfo = function () {
    var p = LG.learner.get(); if (!p) return null;
    var left = lessonsLeft(p.target), perDay = Math.max(1, Math.floor(p.min / MIN_PER_LESSON * 10) / 10);
    var days = Math.ceil(left / perDay * 1.0 * (7 / 6)); /* one lighter day per week */
    var done = new Date(); done.setDate(done.getDate() + days);
    var from = p.planFrom || { ts: Date.now(), level: 1 }, end = TARGETS[p.target] || 15, span = Math.max(1, end - from.level + 1);
    var passed = 0; for (var n = from.level; n <= end; n++) if (LG.pg.passed && LG.pg.passed[n]) passed++;
    var elapsed = Math.max(0, (Date.now() - from.ts) / 864e5), totalDays = elapsed + days, expect = totalDays > 0 ? span * (elapsed / totalDays) : 0;
    return { left: left, days: days, weeks: Math.ceil(days / 7), done: done, passed: passed, span: span, expect: expect, behind: Math.max(0, Math.round((expect - passed) * 10) / 10) };
  };
  var DAYS = [['Mo', 'Lektion', 'Eine neue Lektion lernen.', '/levels'], ['Di', 'Lektion', 'Die nächste Lektion lernen.', '/levels'], ['Mi', 'Wiederholen', 'Fällige Wörter wiederholen.', '/review'], ['Do', 'Lektion', 'Eine neue Lektion lernen.', '/levels'], ['Fr', 'Hören', 'Diktat und Hörübung.', '/dictation'], ['Sa', 'Test', 'Stufentest oder Prüfung ablegen.', '/tests'], ['So', 'Leicht', 'Ein Spiel oder ein Gespräch mit dem Tutor.', '/game']];
  function fmtDate(d) { return d.toLocaleDateString(LG.lang() === 'ar' ? 'ar' : LG.lang() === 'en' ? 'en-GB' : 'de-DE', { day: 'numeric', month: 'long', year: 'numeric' }); }

  /* ---------- Lernplan page ---------- */
  LG.views.plan = function () {
    var p = LG.learner.get() || { age: 'adult', goal: 'alltag', min: 20, target: 'B1' }, saved = !!LG.learner.get();
    var radios = function (name, map, cur) { return '<div class="lvlcards">' + Object.keys(map).map(function (k) { var v = map[k]; var t = typeof v === 'string' ? v : v.de; return '<label class="lvlcard"><input type="radio" name="' + name + '" value="' + k + '"' + (String(k) === String(cur) ? ' checked' : '') + '><span><b data-nt="1">' + esc(t) + '</b>' + (v.hint ? '<small>' + esc(v.hint) + '</small>' : '') + '</span></label>'; }).join('') + '</div>'; };
    var minsLbl = { 5: '5 Minuten – locker', 10: '10 Minuten – regelmäßig', 20: '20 Minuten – gut', 30: '30 Minuten – intensiv' };
    var tgt = {}; Object.keys(TARGETS).forEach(function (k) { tgt[k] = 'Bis ' + k; });
    var info = saved ? LG.planInfo() : null, status = '', week = '';
    if (info) {
      var pct = Math.min(100, Math.round(info.passed / info.span * 100));
      status = '<div class="card plan"><div class="plan__top"><div class="plan__ring" style="--p:' + pct + '"><div>' + pct + ' %</div></div><div><h3>Dein Ziel: ' + esc(p.target) + '</h3><p class="muted">' + info.left + ' Lektionen bis zum Ziel · etwa ' + info.weeks + ' Wochen bei ' + p.min + ' Minuten pro Tag.</p><p><b>Voraussichtlich fertig:</b> ' + esc(fmtDate(info.done)) + '</p></div></div>' +
        '<p class="note">' + (info.behind >= 1 ? 'Du liegst etwa ' + Math.ceil(info.behind) + ' Stufe(n) hinter dem Plan. Mehr Zeit pro Tag oder ein späteres Ziel helfen.' : 'Du bist im Plan.') + ' ' + esc(LG.learner.cheer(info.behind >= 1 ? 0 : 100)) + '</p></div>';
      week = '<div class="card"><h3>Deine Woche</h3><div class="weekplan">' + DAYS.map(function (d, i) { var today = ((new Date().getDay() + 6) % 7) === i; return '<a class="weekplan__d' + (today ? ' on' : '') + '" href="#' + d[3] + '"><span>' + d[0] + '</span><b>' + d[1] + '</b><small>' + d[2] + '</small></a>'; }).join('') + '</div></div>';
    }
    return { title: 'Lernplan', heading: 'Lernplan', html:
      status + week +
      '<div class="card onb"><h3>Wer lernt?</h3><p class="muted">Alter, Ziel und Zeit bestimmen Tempo, Länge der Übungen, Schrift und Sprechgeschwindigkeit. Das Alter wird nur als Gruppe gespeichert, nie das Geburtsdatum.</p>' +
      '<h4>Alter</h4>' + radios('age', BANDS, p.age) +
      '<h4>Ziel</h4><select id="pgoal" class="wsel" data-nt="1">' + Object.keys(GOALS).map(function (k) { return '<option value="' + k + '"' + (k === p.goal ? ' selected' : '') + '>' + esc(GOALS[k]) + '</option>'; }).join('') + '</select>' +
      '<h4>Zeit pro Tag</h4>' + radios('min', minsLbl, p.min) +
      '<h4>Zielniveau</h4>' + radios('target', tgt, p.target) +
      '<h4>Oberfläche wird deutscher</h4><p class="muted" style="font-size:14px">Wenn du Englisch oder Arabisch als Oberfläche nutzt, wechseln Menüs und Hinweise ab einer Stufe automatisch auf Deutsch. So gewöhnst du dich Schritt für Schritt.</p><select id="pfade" class="wsel" data-nt="1"><option value="0">Nein, meine Sprache behalten</option><option value="11">Ab Stufe 11 (B1)</option><option value="16">Ab Stufe 16 (B2)</option><option value="21">Ab Stufe 21 (C1)</option></select>' +
      '<div class="row" style="margin-top:14px"><button class="btn" id="psave">' + (saved ? 'Plan aktualisieren' : 'Plan erstellen') + '</button></div></div>',
      mount: function (root) {
        LG.$('#pfade', root).value = String(+LG.settings.uiFadeAt || 0);
        LG.$('#psave', root).onclick = function () {
          var g = function (n) { return (root.querySelector('input[name=' + n + ']:checked') || {}).value; };
          LG.learner.set({ age: g('age'), goal: LG.$('#pgoal', root).value, min: g('min'), target: g('target') });
          var fade = +LG.$('#pfade', root).value || 0, changed = (+LG.settings.uiFadeAt || 0) !== fade; LG.setSetting('uiFadeAt', fade);
          LG.toast('Dein Lernplan ist gespeichert.'); if (changed) setTimeout(function () { location.reload(); }, 600); else LG.route();
        };
      } };
  };

  /* ---------- Dictation trainer ---------- */
  function pool() {
    var n = C.currentLevel(LG.pg), ws = LG.P.words.filter(function (w) { return w.level <= n && w.ex && w.ex.split(' ').length >= 3 && w.ex.split(' ').length <= 14; });
    ws.sort(function (a, b) { return b.level - a.level; });
    var recent = ws.slice(0, 60); return C.shuffle(recent.length >= 8 ? recent : ws, Math.random);
  }
  function words(s) { return s.replace(/[.,!?;:„“"()]/g, ' ').split(/\s+/).filter(Boolean); }
  function same(a, b) { return a === b; }
  function diff(target, typed) {
    var t = words(target), u = words(typed), ok = 0;
    var out = t.map(function (w, i) { var good = u[i] !== undefined && same(w, u[i]); if (good) ok++; return '<span class="dx ' + (good ? 'ok' : 'no') + '">' + esc(w) + '</span>'; }).join(' ');
    var typedOnly = u.length > t.length ? ' <span class="dx extra">' + esc(u.slice(t.length).join(' ')) + '</span>' : '';
    return { html: out + typedOnly, ok: ok, total: t.length, exact: ok === t.length && u.length === t.length };
  }
  LG.views.dictation = function () {
    return { title: 'Diktat', heading: 'Diktat', html: '<div class="crumb"><a href="#/levels">Lernen</a> › Diktat</div><div class="card" id="dbox"></div>', mount: function (root) {
      var box = LG.$('#dbox', root), items = [], i = 0, score = 0, slow = LG.learner.get() && /^(kid|senior)$/.test(LG.learner.get().age);
      function intro() {
        box.innerHTML = '<div class="qbox result"><h2>Diktat</h2><p class="muted">Du hörst einen Satz und schreibst ihn auf. Achte auf Groß- und Kleinschreibung und auf Umlaute. Das trainiert Hören, Rechtschreibung und Wortschatz zugleich.</p>' +
          '<label class="kchip" style="display:inline-flex"><input type="checkbox" id="dslow"' + (slow ? ' checked' : '') + '><span>Langsam sprechen</span></label><div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="dgo">Diktat starten</button></div></div>';
        LG.$('#dgo', box).onclick = function () { slow = LG.$('#dslow', box).checked; items = pool().slice(0, LG.learner.get() ? LG.learner.qCount(8) : 6); if (!items.length) { box.innerHTML = '<p>Noch keine Sätze. Lerne zuerst eine Lektion.</p>'; return; } i = 0; score = 0; ask(); };
      }
      function play() { LG.speak(items[i].ex, { rate: slow ? 0.65 : (LG.settings.rate || 0.9) }); }
      function ask() {
        var w = items[i];
        box.innerHTML = '<div class="qbox"><div class="qhead"><span class="qk">Diktat</span><div class="bar"><i style="width:' + Math.round(i / items.length * 100) + '%"></i></div><b>' + (i + 1) + '/' + items.length + '</b></div>' +
          '<div class="row" style="justify-content:center;margin:12px 0"><button class="btn" id="dplay">' + ic('speaker') + ' Satz anhören</button></div>' +
          '<textarea class="write" id="dtxt" rows="2" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Schreibe, was du hörst …" aria-label="Dein Satz"></textarea><div class="row" style="margin-top:10px"><button class="btn" id="dchk">Prüfen</button></div></div>';
        LG.$('#dplay', box).onclick = play; LG.$('#dchk', box).onclick = check; setTimeout(play, 250); LG.$('#dtxt', box).focus();
      }
      function check() {
        var typed = LG.$('#dtxt', box).value.trim(); if (!typed) return LG.toast('Schreibe zuerst, was du hörst.', true);
        var w = items[i], d = diff(w.ex, typed); if (d.exact) score++;
        box.innerHTML = '<div class="qbox"><div class="feedback ' + (d.exact ? 'ok' : 'no') + '">' + (d.exact ? 'Richtig!' : 'Fast. ' + d.ok + ' von ' + d.total + ' Wörtern stimmen.') + '</div><p class="dline">' + d.html + '</p><p class="muted">Richtig: <b>' + esc(w.ex) + '</b></p><p class="muted">Wort der Lektion: ' + esc(w.display) + ' – ' + esc(w.en) + '</p><div class="row"><button class="btn sm soft" id="dagain">' + ic('speaker') + ' Noch einmal</button><button class="btn" id="dnext">' + (i + 1 < items.length ? 'Weiter ›' : 'Ergebnis') + '</button></div></div>';
        LG.$('#dagain', box).onclick = play;
        LG.$('#dnext', box).onclick = function () { i++; if (i < items.length) ask(); else finish(); };
      }
      function finish() {
        var pct = Math.round(score / items.length * 100); LG.addXP(5 + score * 3); LG.markSkill && LG.markSkill('Hören'); LG.save();
        box.innerHTML = '<div class="qbox result"><h2>' + score + ' von ' + items.length + ' richtig</h2><div class="ring" style="--p:' + pct + '"><div>' + pct + ' %</div></div><p>' + esc(LG.learner.cheer(pct)) + '</p><p class="muted">+' + (5 + score * 3) + ' XP</p><div class="row" style="justify-content:center"><button class="btn" id="dre">Noch ein Diktat</button><a class="btn soft" href="#/">Start</a></div></div>';
        LG.$('#dre', box).onclick = intro;
      }
      intro();
    } };
  };
})();
