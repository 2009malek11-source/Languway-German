/* starts the app after all scripts have loaded – only once the newest build is confirmed (dots stay visible meanwhile) */
(function () {
  'use strict';
  function start() { LG.boot(); }
  function fresh() {
    var done = false;
    function go() { if (!done) { done = true; start(); } }
    if (!window.fetch || !navigator.onLine) return go();
    var t = window.setTimeout(go, 9000), flag = 'lg.reloaded';
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (v) {
      window.clearTimeout(t);
      var seen = ''; try { seen = sessionStorage.getItem(flag) || ''; } catch (e) { /* ignore */ }
      if (v && v.build && v.build !== window.LG_BUILD && seen !== v.build) {
        try { sessionStorage.setItem(flag, v.build); } catch (e) { /* ignore */ }
        var jobs = [];
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
        if (window.caches) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
        Promise.all(jobs).catch(function () { /* ignore */ }).then(function () { location.reload(); });
        return;
      }
      go();
    }).catch(function () { window.clearTimeout(t); go(); });
  }
  fresh();
})();
