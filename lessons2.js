/* Languway German – extended lessons: second part in every lesson (more grammar, second text, second dialogue, more sentences, second writing task, grammar drills). Does nothing for a level without extra content. */
(function () {
  'use strict';
  var LG = window.LG, C = LG.C, esc = LG.esc, ic = LG.ic, R = LG.stepRender, sp = LG.spBtn;
  function cat(a, b) { return { html: a.html + b.html, mount: function (box) { if (a.mount) a.mount(box); if (b.mount) b.mount(box); } }; }
  function helpTxt(g) { var h = LG.helper(); if (h === 'none') return ''; var t = h === 'ar' ? g.ar : g.en; if (!t) return ''; return '<details class="enhelp" data-nt="1" dir="' + (h === 'ar' ? 'rtl' : 'ltr') + '"><summary>' + (h === 'ar' ? 'شرح بالعربية' : 'Explanation in English') + '</summary>' + esc(t) + '</details>'; }

  var og = R.grammar;
  R.grammar = function (n, lv) {
    var a = og(n, lv); if (!lv.gr2) return a;
    return { html: a.html + lv.gr2.map(function (g) {
      return '<div class="card gr"><span class="tag">Teil 2</span><h2>' + esc(g.t) + '</h2>' + helpTxt(g) + g.p.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '<h3>Beispiele</h3><ul class="exlist">' + g.ex.map(function (x) { return '<li>' + sp(x) + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul></div>';
    }).join('') };
  };

  var ol = R.listen;
  R.listen = function (n, lv) {
    var a = ol(n, lv); if (!lv.ls2) return a; var ls = lv.ls2;
    var b = { html: '<div class="card"><span class="tag">Teil 2</span><h2>' + esc(ls.title) + '</h2><div class="row"><button class="btn" id="playall2">' + ic('play') + ' Dialog abspielen</button><button class="btn soft" id="showtxt2">Text anzeigen</button></div><div class="dlg" id="dlg2" hidden>' + ls.lines.map(function (l, i) { return '<div class="ln ' + (/^B:/.test(l) ? 'b' : '') + '" data-i="' + i + '">' + esc(l) + '</div>'; }).join('') + '</div></div><div class="card" id="lq2"></div>',
      mount: function (box) {
        LG.$('#playall2', box).onclick = function () { LG.playLines(ls.lines, LG.settings.rate || .9, function (i) { LG.$$('#dlg2 .ln', box).forEach(function (l) { l.classList.toggle('playing', +l.dataset.i === i); }); }); };
        LG.$('#showtxt2', box).onclick = function () { var d = LG.$('#dlg2', box); d.hidden = !d.hidden; this.textContent = d.hidden ? 'Text anzeigen' : 'Text verbergen'; };
        LG.quiz({ root: LG.$('#lq2', box), qs: C.extraListen(lv, Math.random).map(function (q) { return C.prepareQ(q); }), feedback: true, title: 'Fragen zum Hören (2)' });
      } };
    return cat(a, b);
  };

  var osp = R.speak;
  R.speak = function (n, lv) {
    var a = osp(n, lv); if (!lv.sp2) return a;
    return { html: a.html + '<div class="card"><span class="tag">Teil 2</span><h3>Noch mehr Sätze</h3></div>' + lv.sp2.map(function (t, i) { return '<div class="speak" data-i="' + (100 + i) + '"><div class="txt">' + esc(t) + '</div><div class="row"><button class="btn sm soft" data-act="speak" data-say="' + esc(t) + '">' + ic('speaker') + ' Anhören</button></div></div>'; }).join(''), mount: a.mount };
  };

  var ore = R.read;
  R.read = function (n, lv) {
    var a = ore(n, lv); if (!lv.rd2) return a; var rd = lv.rd2;
    var b = { html: '<div class="card"><span class="tag">Teil 2</span><h2>' + esc(rd.title) + '</h2><div class="readtext">' + esc(rd.text) + '</div><div class="row">' + sp(rd.text, 'Text vorlesen') + '<button class="btn soft sm" id="entr2">Englische Übersetzung</button></div><p class="note" id="enbox2" hidden style="margin-top:10px">' + esc(rd.en) + '</p></div><div class="card" id="rq2"></div>',
      mount: function (box) {
        LG.$('#entr2', box).onclick = function () { var e = LG.$('#enbox2', box); e.hidden = !e.hidden; };
        LG.quiz({ root: LG.$('#rq2', box), qs: C.extraRead(lv, Math.random).map(function (q) { return C.prepareQ(q); }), feedback: true, title: 'Fragen zum Text (2)' });
      } };
    return cat(a, b);
  };

  var ow = R.write;
  R.write = function (n, lv) {
    var a = ow(n, lv); if (!lv.wr2) return a; var parts = lv.wr2.split('|');
    var b = { html: '<div class="card"><span class="tag">Teil 2</span><h2>Zweite Schreibaufgabe</h2><p><b>' + esc(parts[0]) + '</b></p><textarea class="write" id="wr2" placeholder="Schreibe hier auf Deutsch …" aria-label="Deine Antwort"></textarea><div class="row" style="margin-top:10px"><button class="btn" id="wrcheck2">Prüfen</button></div><div id="wrfb2"></div></div>',
      mount: function (box) {
        LG.$('#wrcheck2', box).onclick = function () {
          var ta = LG.$('#wr2', box), fb = LG.$('#wrfb2', box), txt = ta.value.trim(), low = txt.toLowerCase(), words = txt ? txt.split(/\s+/).length : 0, miss = [];
          parts.slice(1).join(',').split(',').filter(Boolean).forEach(function (g) { if (!g.split('/').some(function (x) { return low.indexOf(x.trim().toLowerCase()) > -1; })) miss.push(g.replace(/\//g, ' / ')); });
          if (words < 5) { fb.innerHTML = '<div class="feedback no">Schreibe mindestens fünf Wörter – am besten zwei bis drei Sätze.</div>'; return; }
          fb.innerHTML = miss.length ? '<div class="feedback no">Fast! Versuche noch diese Elemente zu verwenden: <b>' + esc(miss.join(', ')) + '</b>.</div>' : '<div class="feedback ok">Sehr gut! Alle Aufgabenelemente sind enthalten. Prüfe noch Artikel, Endungen und die Verbposition.</div>';
        };
      } };
    return cat(a, b);
  };

  var op = R.practice;
  R.practice = function (n, lv) {
    if (!lv.dr || !lv.dr.length) return op(n, lv);
    var ws = LG.levelWords(n), rnd = Math.random, wq = C.shuffle(C.wordQuestions(ws, LG.P.words, rnd), rnd).slice(0, 6), dq = C.shuffle(C.drills(lv), rnd).slice(0, 8), qs = C.shuffle(wq.concat(dq), rnd).map(function (q) { return C.prepareQ(q); });
    return { html: '<div class="card" id="pq"></div>', mount: function (box) { LG.quiz({ root: LG.$('#pq', box), qs: qs, feedback: true, title: 'Übung', retryOnly: true, onDone: function () { LG.markStep(n, 'practice'); }, words: true }); } };
  };
})();
