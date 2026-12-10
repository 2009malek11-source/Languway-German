/* Languway German – connection layer to the central LANGUWAY project (identity, site-scoped data, anonymous statistics, error monitor, web push).
   Completely inert until central-config.js holds real values. No keys are invented, no service-role key is ever used in the browser. */
(function () {
  'use strict';
  var LG = window.LG, cfg = Object.assign({ enabled: false, siteId: 'german', url: '', anonKey: '', auth: false, stats: true, vapidPublicKey: '', accountUrl: '' }, window.LG_CENTRAL || {});
  var valid = !!cfg.enabled && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.url) && String(cfg.anonKey).length > 20 && /^(english|spanish|german|french)$/.test(cfg.siteId);
  var SK = 'lg.central.sess', QK = 'lg.central.q';
  function ls(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsw(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  function lsd(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  function err(code, x) { var e = { code: code }; if (x) for (var k in x) e[k] = x[k]; return e; }
  var C = LG.central = { cfg: cfg, enabled: valid, authOn: valid && !!cfg.auth, queue: [] };

  /* ---------- low-level calls (anon key only, optional user token) ---------- */
  function call(path, opt, token) {
    var ctl = window.AbortController ? new AbortController() : null, t = ctl && setTimeout(function () { ctl.abort(); }, 20000);
    var h = { 'content-type': 'application/json', apikey: cfg.anonKey, Authorization: 'Bearer ' + (token || cfg.anonKey) };
    return fetch(cfg.url + path, { method: opt.method || 'POST', keepalive: !!opt.keepalive, signal: ctl ? ctl.signal : undefined, headers: h, body: opt.body === undefined ? undefined : JSON.stringify(opt.body) })
      .then(function (r) { if (t) clearTimeout(t); return r.text().then(function (x) { var j = null; try { j = x ? JSON.parse(x) : null; } catch (e) { /* not json */ } return { ok: r.ok, status: r.status, json: j }; }); }, function () { if (t) clearTimeout(t); throw err('network'); });
  }
  function rpc(fn, args, token, keepalive) { return call('/rest/v1/rpc/' + fn, { body: args, keepalive: keepalive }, token); }

  /* ---------- LANGUWAY ID (Supabase Auth, e-mail + password) ---------- */
  function sess() { return ls(SK, null); }
  function setSess(a, email, name) {
    var s = { access: a.access_token, refresh: a.refresh_token, exp: Date.now() + (a.expires_in || 3600) * 1000 - 30000, email: email || (a.user && a.user.email) || '', name: name || (a.user && a.user.user_metadata && a.user.user_metadata.name) || '' };
    lsw(SK, s); return s;
  }
  function fresh() {
    var s = sess(); if (!s) return Promise.reject(err('session'));
    if (Date.now() < s.exp) return Promise.resolve(s);
    return call('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: s.refresh } }).then(function (r) {
      if (!r.ok || !r.json || !r.json.access_token) { lsd(SK); throw err('session'); } return setSess(r.json, s.email, s.name);
    });
  }
  function authErr(r) {
    var m = String((r.json && (r.json.msg || r.json.error_description || r.json.message)) || '').toLowerCase();
    if (/invalid login|invalid credentials/.test(m)) return err('bad_login');
    if (/already|registered/.test(m)) return err('username_taken');
    if (/confirm/.test(m)) return err('verify_email');
    if (/rate|too many|seconds/.test(m)) return err('rate_limited', { wait: 60 });
    return err('server_error');
  }
  function progress(token) { return rpc('site_progress_get', { p_site: cfg.siteId }, token).then(function (r) { return r.ok && r.json ? r.json : {}; }); }
  function login(email, pass) {
    return call('/auth/v1/token?grant_type=password', { body: { email: email, password: pass } }).then(function (r) {
      if (!r.ok || !r.json || !r.json.access_token) throw authErr(r);
      var s = setSess(r.json); return progress(s.access).then(function (p) { return { ok: true, name: s.name || s.email.split('@')[0], username: s.email, token: s.access, progress: p }; });
    });
  }
  function signup(name, email, pass) {
    return call('/auth/v1/signup', { body: { email: email, password: pass, data: { name: name, site: cfg.siteId, consent_version: 'draft-1', consent_at: new Date().toISOString() } } }).then(function (r) {
      if (!r.ok) throw authErr(r);
      if (!r.json || !r.json.access_token) throw err('verify_email'); /* e-mail confirmation required: the person must click the link first */
      var s = setSess(r.json, email, name); return { ok: true, name: name, username: email, token: s.access, progress: {} };
    });
  }
  var map = {
    german_signup: function (a) { return signup(a.p_name, a.p_user, a.p_pass); },
    german_login: function (a) { return login(a.p_user, a.p_pass); },
    german_session: function () { return fresh().then(function (s) { return progress(s.access).then(function (p) { return { ok: true, name: s.name || s.email.split('@')[0], username: s.email, progress: p }; }); }, function () { return { ok: false, error: 'session' }; }); },
    german_save: function (a, keep) { return fresh().then(function (s) { return rpc('site_progress_put', { p_site: cfg.siteId, p_data: a.p_data }, s.access, keep).then(function (r) { return r.ok ? { ok: true } : { ok: false, error: r.status === 401 ? 'session' : 'server_error' }; }); }, function () { return { ok: false, error: 'session' }; }); },
    german_logout: function () { var s = sess(); lsd(SK); return s ? call('/auth/v1/logout', { keepalive: true }, s.access).then(function () { return { ok: true }; }, function () { return { ok: true }; }) : Promise.resolve({ ok: true }); },
    german_change_password: function (a) { var s = sess(); if (!s) return Promise.resolve({ ok: false, error: 'session' }); return login(s.email, a.p_old).then(function () { return fresh(); }).then(function (t) { return call('/auth/v1/user', { method: 'PUT', body: { password: a.p_new } }, t.access); }).then(function (r) { return r.ok ? { ok: true } : { ok: false, error: 'server_error' }; }, function (e) { return { ok: false, error: e.code === 'bad_login' ? 'bad_password' : e.code }; }); },
    german_delete_account: function (a) { var s = sess(); if (!s) return Promise.resolve({ ok: false, error: 'session' }); return login(s.email, a.p_pass).then(function () { return fresh(); }).then(function (t) { return rpc('site_delete_my_data', { p_site: cfg.siteId }, t.access); }).then(function (r) { lsd(SK); return r.ok ? { ok: true } : { ok: false, error: 'server_error' }; }, function (e) { return { ok: false, error: e.code === 'bad_login' ? 'bad_password' : e.code }; }); },
    german_issue_cert: function (a) { return fresh().then(function (s) { return rpc('site_issue_cert', { p_site: cfg.siteId, p_kind: a.p_kind, p_n: a.p_n }, s.access).then(function (r) { return r.json || { ok: false, error: 'server_error' }; }); }); },
    german_verify: function (a) { return rpc('site_verify_cert', { p_site: cfg.siteId, p_code: a.p_code }).then(function (r) { return r.json || { ok: false, error: 'server_error' }; }); }
  };
  C.recover = function (email) { return call('/auth/v1/recover', { body: { email: email } }).then(function (r) { if (!r.ok) throw authErr(r); return true; }); };
  C.email = function () { var s = sess(); return s ? s.email : ''; };
  if (C.authOn) { var origRpc = LG.rpc; LG.rpc = function (fn, args, keep) { return map[fn] ? map[fn](args || {}, keep) : origRpc(fn, args, keep); }; }
  LG.userOk = function (u) { return C.authOn ? /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(u) : /^[A-Za-z0-9_.-]{3,20}$/.test(u); };
  /* the local login stores the user name in lower case; e-mail addresses are accepted as typed */

  /* ---------- anonymous statistics, performance and errors ---------- */
  function statsOn() { return valid && cfg.stats !== false && LG.settings.stats !== false && !!(LG.consent && LG.consent.allow('stats')); }
  function dev() { return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'mobile' : 'desktop'; }
  function browser() { var u = navigator.userAgent; return /Edg\//.test(u) ? 'edge' : /OPR\//.test(u) ? 'opera' : /Firefox\//.test(u) ? 'firefox' : /Chrome\//.test(u) ? 'chrome' : /Safari\//.test(u) ? 'safari' : 'other'; }
  function osName() { var u = navigator.userAgent; return /Android/.test(u) ? 'android' : /iPhone|iPad|iPod/.test(u) ? 'ios' : /Windows/.test(u) ? 'windows' : /Mac OS/.test(u) ? 'macos' : /CrOS/.test(u) ? 'chromeos' : /Linux/.test(u) ? 'linux' : 'other'; }
  function scr() { var w = window.innerWidth || 1024; return w < 400 ? 'xs' : w < 600 ? 's' : w < 1000 ? 'm' : w < 1400 ? 'l' : 'xl'; }
  function pwa() { try { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone ? 'yes' : 'no'; } catch (e) { return 'no'; } }
  function net() { try { return (navigator.connection && navigator.connection.effectiveType) || ''; } catch (e) { return ''; } }
  function base() { var l = LG.learner && LG.learner.get && LG.learner.get(); return { d: dev(), b: browser(), os: osName(), scr: scr(), pwa: pwa(), net: net(), v: 'german', ui: LG.lang ? LG.lang() : '', ab: l ? l.age : '', day: new Date().toISOString().slice(0, 10) }; }
  var timer = 0, sentErr = {}, errCount = 0;
  C.track = function (name, props) {
    var ev = Object.assign(base(), { n: String(name).slice(0, 40) }, props || {});
    if (!statsOn()) { C.queue.push(ev); if (C.queue.length > 40) C.queue.shift(); return; }
    var q = ls(QK, []); q.push(ev); if (q.length > 100) q.shift(); lsw(QK, q); clearTimeout(timer); timer = setTimeout(C.flush, 15000);
  };
  C.flush = function (keep) {
    if (!statsOn()) return; var q = ls(QK, []); if (!q.length || navigator.onLine === false) return; lsd(QK);
    rpc('central_log', { p_site: cfg.siteId, p_events: q }, null, !!keep).then(function (r) { if (!r.ok) { var o = ls(QK, []); lsw(QK, q.concat(o).slice(-100)); } }, function () { var o = ls(QK, []); lsw(QK, q.concat(o).slice(-100)); });
  };
  function scrub(s) {
    return String(s || '').replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, '[jwt]').replace(/(password|passwort|token|apikey|api_key|key|secret|authorization)["'=:\s]+[^\s"',;]+/gi, '$1=[x]').replace(/([?#][^\s)]*)/g, '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[mail]').slice(0, 400);
  }
  C.reportError = function (kind, msg, stack) {
    var m = scrub(msg), h = kind + m; if (sentErr[h] || errCount >= 15) return; sentErr[h] = 1; errCount++;
    if (!statsOn()) return;
    rpc('central_log_error', { p_site: cfg.siteId, p_errors: [Object.assign(base(), { kind: kind, msg: m, stack: scrub(stack).slice(0, 600), route: LG.curRoute ? LG.curRoute.name : '' })] }).catch(function () { /* never throw from the monitor */ });
  };
  window.addEventListener('error', function (e) { C.reportError('js', e.message, e.error && e.error.stack); });
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason; C.reportError('promise', r && (r.message || r.code || r), r && r.stack); });
  window.addEventListener('load', function () { setTimeout(function () { try { var n = performance.getEntriesByType('navigation')[0]; if (n) C.track('perf', { load: Math.round(n.loadEventEnd), dom: Math.round(n.domContentLoadedEventEnd), ttfb: Math.round(n.responseStart) }); } catch (e) { /* ignore */ } }, 0); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') C.flush(true); });

  document.addEventListener('securitypolicyviolation', function (e) { if (valid && String(e.blockedURI).indexOf(cfg.url) === 0 && window.console) console.warn('Languway: add ' + cfg.url + ' to connect-src in the Content-Security-Policy of index.html to enable the central connection.'); });
  /* what is measured: sections opened, lesson steps and tests finished (no names, no content) */
  var oRender = LG.render; if (oRender) LG.render = function (view, name) { C.track('view', { s: name }); return oRender.apply(this, arguments); };
  var oMark = LG.markStep; if (oMark) LG.markStep = function (n, step) { C.track('step', { s: step, lv: n }); C.track('lesson_done', { id: 'L' + n + '-' + step }); if (window.LWLearn) window.LWLearn.done('german'); return oMark.apply(this, arguments); };
  /* lesson opened (route #/level/N) and quiz results: only the lesson id and the percentage, never answers */
  var oRender2 = LG.render; if (oRender2) LG.render = function (view, name) { if ((name === 'level' || name === 'lesson') && LG.curRoute && LG.curRoute.params && +LG.curRoute.params[0] > 0) C.track('lesson_open', { id: 'L' + (+LG.curRoute.params[0]) }); return oRender2.apply(this, arguments); };
  var oQuiz = LG.quiz; if (oQuiz) LG.quiz = function (cfg) { if (cfg && cfg.onDone) { var od = cfg.onDone; cfg.onDone = function (res) { try { var m = /#\/level\/(\d+)/.exec(location.hash || ''); C.track('quiz_done', { id: m ? 'L' + m[1] : 'other', sc: res && res.pct, tg: 100 }); } catch (e) { /* ignore */ } return od.apply(this, arguments); }; } return oQuiz.apply(this, arguments); };
  /* session heartbeat: start + a ping every minute while the page is visible (needs the statistics consent) */
  var SID = ''; try { SID = sessionStorage.getItem('lg.sid') || ''; if (!SID) { SID = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(12)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); sessionStorage.setItem('lg.sid', SID); } } catch (e) { SID = ''; }
  function beat() {
    if (!SID || !statsOn() || document.visibilityState === 'hidden') return;
    var b = base(), i = { d: b.d, b: b.b, os: b.os, scr: b.scr, w: window.innerWidth, h: window.innerHeight, dl: (navigator.language || '').slice(0, 10), pwa: b.pwa, net: b.net, ui: b.ui, v: 'german' };
    try { if (navigator.connection && navigator.connection.rtt != null) i.rtt = navigator.connection.rtt; var nv = performance.getEntriesByType('navigation')[0]; if (nv && nv.loadEventEnd) { i.load = Math.round(nv.loadEventEnd); i.ttfb = Math.round(nv.responseStart); } } catch (e) { /* ignore */ }
    var se = sess(), tok = se && se.exp > Date.now() ? se.access : null;
    rpc('central_session', { p_site: cfg.siteId, p_sid: SID, p_info: i }, tok).catch(function () { /* never break the app */ });
  }
  setTimeout(beat, 2500); setInterval(beat, 60000);

  /* ---------- Web Push (needs auth, a VAPID key and the central edge function; asks for permission first) ---------- */
  function b64(s) { var p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  C.pushSupported = function () { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; };
  C.pushReady = function () { return C.authOn && !!cfg.vapidPublicKey && C.pushSupported(); };
  C.pushSubscribe = function () {
    if (!C.pushReady()) return Promise.reject(err('push_unavailable'));
    return Notification.requestPermission().then(function (p) {
      if (p !== 'granted') throw err('push_denied');
      return navigator.serviceWorker.ready;
    }).then(function (reg) { return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(cfg.vapidPublicKey) }); }); })
      .then(function (sub) { return fresh().then(function (s) { return rpc('site_push_subscribe', { p_site: cfg.siteId, p_sub: sub.toJSON() }, s.access); }); })
      .then(function (r) { if (!r.ok) throw err('server_error'); LG.setSetting('push', true); return true; });
  };
  C.pushUnsubscribe = function () {
    return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      var ep = sub && sub.endpoint; return (sub ? sub.unsubscribe() : Promise.resolve()).then(function () { return ep ? fresh().then(function (s) { return rpc('site_push_unsubscribe', { p_site: cfg.siteId, p_endpoint: ep }, s.access); }) : null; });
    }).then(function () { LG.setSetting('push', false); return true; });
  };

  /* ---------- settings card: privacy, statistics, push, account ---------- */
  LG.centralSec = function (sec) {
    var st = LG.settings.stats !== false, push = !!LG.settings.push;
    var tog = function (id, t, d, on) { return '<div class="setrow"><div><b>' + t + '</b><div class="muted" style="font-size:13px">' + d + '</div></div><button type="button" class="switchbtn' + (on ? ' on' : '') + '" id="' + id + '" role="switch" aria-checked="' + on + '"><i></i></button></div>'; };
    var conn = valid ? 'Mit der LANGUWAY-Zentrale verbunden.' : 'Noch nicht mit der LANGUWAY-Zentrale verbunden. Die Verbindung wird eingerichtet, sobald die offiziellen Daten vorliegen.';
    return sec('privacy', 'info', 'Datenschutz und Zentrale', 'Statistik, Push, Konto',
      '<p class="muted" style="font-size:14px">' + conn + '</p>' +
      tog('s-stats', 'Anonyme Statistik', 'Nur Bereich, Gerätetyp, Browser, Fehler und Ladezeit – ohne Name, E-Mail oder Lerninhalte.', st) +
      (C.pushReady() ? tog('s-push', 'Push-Benachrichtigungen', 'Wichtige Hinweise und Lern-Erinnerungen auch bei geschlossener App. Du kannst sie jederzeit ausschalten.', push) : '<p class="muted" style="font-size:14px">Push-Benachrichtigungen werden verfügbar, sobald das LANGUWAY-Konto und der Push-Dienst der Zentrale eingerichtet sind.</p>') +
      (C.authOn ? '<div class="setrow"><div><b>LANGUWAY-Konto</b><div class="muted" style="font-size:13px" data-nt="1">' + LG.esc(C.email()) + '</div></div>' + (cfg.accountUrl ? '<a class="btn sm soft" target="_blank" rel="noopener" href="' + LG.esc(cfg.accountUrl) + '">Mein Konto</a>' : '') + '</div>' : '') +
      '<div class="setrow"><div><b>Cookie- und Datenauswahl</b><div class="muted" style="font-size:13px">Externe Fotos und Statistik jederzeit ändern.</div></div><button type="button" class="btn sm soft" id="s-cookie">Öffnen</button></div>' +
      '<div class="setrow"><div><b>Meine Daten herunterladen</b><div class="muted" style="font-size:13px">Lernstand und Einstellungen als Datei (JSON).</div></div><button type="button" class="btn sm soft" id="s-export">Herunterladen</button></div>' +
      '<div class="setrow"><div><b>Daten löschen oder Auskunft anfordern</b><div class="muted" style="font-size:13px">Konto in der App löschen oder per E-Mail anfragen.</div></div><a class="btn sm soft" href="daten-loeschen.html" target="_blank" rel="noopener">Öffnen</a></div>' +
      '<p class="muted" style="font-size:13px">Dein Lernfortschritt gehört nur zu Languway German. Er wird nicht mit anderen Sprachen vermischt.</p>');
  };
  LG.centralMount = function (root) {
    var ck = LG.$('#s-cookie', root); if (ck) ck.onclick = function () { LG.consent.open(); };
    var ex = LG.$('#s-export', root); if (ex) ex.onclick = function () {
      var data = { app: 'Languway German', exported: new Date().toISOString(), account: LG.S.user ? { name: LG.S.user.name, username: LG.S.user.username } : null, learner: LG.pg.learner || null, settings: Object.assign({}, LG.settings, { voice: undefined }), progress: LG.pg };
      delete data.settings.aiKey; delete data.settings.apiKey;
      var b = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'languway-german-daten.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    };
    var b = LG.$('#s-stats', root); if (b) b.onclick = function () { var on = LG.settings.stats === false; LG.setSetting('stats', on); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); if (!on) lsd(QK); LG.toast(on ? 'Statistik ist an.' : 'Statistik ist aus.'); };
    var p = LG.$('#s-push', root); if (p) p.onclick = function () { var want = !LG.settings.push; (want ? C.pushSubscribe() : C.pushUnsubscribe()).then(function () { p.classList.toggle('on', want); p.setAttribute('aria-checked', want); LG.toast(want ? 'Push ist an.' : 'Push ist aus.'); }, function (e) { LG.toast(e && e.code === 'push_denied' ? 'Du hast Benachrichtigungen nicht erlaubt.' : 'Push konnte nicht aktiviert werden.', true); }); };
  };
})();
