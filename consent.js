/* Languway German – consent manager: essential storage always on; external photos (Wikimedia) and anonymous statistics only after an explicit choice */
(function () {
  'use strict';
  var LG = window.LG, KEY = 'lg.consent', VER = 1;
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && v.v === VER ? v : null; } catch (e) { return null; } }
  function write(c) { try { localStorage.setItem(KEY, JSON.stringify({ v: VER, media: !!c.media, stats: !!c.stats, ts: Date.now() })); } catch (e) { /* storage blocked: choice lasts for this visit only */ mem = { v: VER, media: !!c.media, stats: !!c.stats }; } }
  var mem = null, listeners = [];
  LG.consent = {
    get: function () { return read() || mem; },
    allow: function (cat) { var c = read() || mem; return !!(c && c[cat]); },
    onChange: function (f) { listeners.push(f); },
    set: function (c) { write(c); listeners.forEach(function (f) { try { f(c); } catch (e) { /* ignore */ } }); },
    open: function () { show(true); }
  };
  function close() { var d = document.getElementById('consent'); if (d) d.remove(); document.body.classList.remove('consent-open'); }
  function show(forceDetail) {
    if (document.getElementById('consent')) return;
    var cur = read() || mem || { media: false, stats: false }, d = document.createElement('div'); d.id = 'consent'; d.className = 'consent'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'cs-t');
    function row(id, t, s, on, locked) { return '<label class="cs-row"><span><b>' + t + '</b><small>' + s + '</small></span><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + (locked ? ' disabled' : '') + '></label>'; }
    function render(detail) {
      d.innerHTML = '<div class="consent__box"><h2 id="cs-t">Deine Daten, deine Wahl</h2>' +
        '<p>Die App nutzt keine Cookies und keine Werbung. Sie speichert nur im Browser, was zum Lernen nötig ist. Zwei Dinge laufen nur mit deiner Zustimmung. Lies mehr in der <a href="datenschutz.html">Datenschutzerklärung</a> und der <a href="cookies.html">Cookie-Richtlinie</a>.</p>' +
        (detail ? '<div class="cs-list">' + row('cs-n', 'Notwendig', 'Anmeldung, Lernstand, Einstellungen, Offline-Betrieb. Immer an.', true, true) + row('cs-m', 'Externe Fotos', 'Bilder zu Wörtern von Wikimedia. Wikimedia sieht dabei deine IP-Adresse.', cur.media) + row('cs-s', 'Anonyme Statistik und Fehler', 'Bereich, Gerätetyp, Ladezeit, Fehlermeldungen. Ohne Name und Lerninhalte.', cur.stats) + '</div>' : '') +
        '<div class="cs-btns">' + '<button type="button" class="csb" data-a="no">Alle ablehnen</button>' + (detail ? '<button type="button" class="csb" data-a="save">Auswahl speichern</button>' : '<button type="button" class="csb" data-a="set">Einstellungen</button>') + '<button type="button" class="csb" data-a="yes">Alle akzeptieren</button></div></div>';
      d.querySelectorAll('.csb').forEach(function (b) {
        b.onclick = function () {
          var a = b.getAttribute('data-a');
          if (a === 'set') return render(true);
          var c = a === 'yes' ? { media: true, stats: true } : a === 'no' ? { media: false, stats: false } : { media: d.querySelector('#cs-m').checked, stats: d.querySelector('#cs-s').checked };
          LG.consent.set(c); close(); if (LG.toast) LG.toast('Deine Auswahl ist gespeichert.');
        };
      });
      var f = d.querySelector('.csb'); if (f) f.focus();
    }
    document.body.appendChild(d); document.body.classList.add('consent-open'); render(!!forceDetail);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && read()) close(); });
  }
  /* consent changes take effect at once */
  LG.consent.onChange(function (c) { if (c.media && LG.route) setTimeout(function () { LG.route(); }, 50); if (!c.stats) { try { localStorage.removeItem('lg.central.q'); } catch (e) { /* ignore */ } } });
  /* route: #/consent opens the dialog (links in the static pages use it) */
  LG.views.consent = function () { setTimeout(function () { LG.go('/'); setTimeout(function () { LG.consent.open(); }, 80); }, 0); return { title: 'Cookie-Einstellungen', bare: true, html: '' }; };
  /* first visit: ask once the splash is gone */
  function first() { if (LG.consent.get()) return; if (document.getElementById('langask') || document.getElementById('splash')) return void setTimeout(first, 700); show(false); }
  if (document.readyState === 'complete') setTimeout(first, 600); else window.addEventListener('load', function () { setTimeout(first, 600); });
})();
