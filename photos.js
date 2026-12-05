/* Languway German – photo resolver with fallbacks: bundled file -> Wikipedia -> Wikimedia Commons -> (caller shows its own symbol/artwork) */
(function () {
  'use strict';
  var LG = window.LG, manifest = null, mfetch = null, down = {};
  function getManifest() {
    if (manifest) return Promise.resolve(manifest);
    if (!mfetch) mfetch = fetch('img-manifest.json', { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (j) { manifest = (j && typeof j === 'object') ? j : {}; return manifest; });
    return mfetch;
  }
  function okUrl(u) { return typeof u === 'string' && /^https:\/\/upload\.wikimedia\.org\//.test(u); }
  function usable(n) { return !down[n] || Date.now() - down[n] > 120000; }
  function wikipedia(titles, size) {
    var url = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=' + size + '&redirects=1&format=json&origin=*&titles=' + encodeURIComponent(titles.join('|'));
    return fetch(url, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); }).then(function (j) {
      var out = {}; if (!j || !j.query) return out; var q = j.query, to = {}, by = {};
      (q.normalized || []).forEach(function (n) { to[n.from] = n.to; }); (q.redirects || []).forEach(function (n) { to[n.from] = n.to; });
      Object.keys(q.pages || {}).forEach(function (k) { var p = q.pages[k]; by[p.title] = p.thumbnail && okUrl(p.thumbnail.source) ? p.thumbnail.source : 0; });
      titles.forEach(function (t) { var f = t; for (var n = 0; n < 3 && to[f]; n++) f = to[f]; if (by[f] !== undefined) out[t] = by[f]; });
      return out;
    });
  }
  /* Commons: used only when Wikipedia itself could not be reached */
  function commons(t, size) {
    var url = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=1&gsrsearch=' + encodeURIComponent(t + ' filetype:bitmap') + '&prop=imageinfo&iiprop=url&iiurlwidth=' + size + '&format=json&origin=*';
    return fetch(url, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); }).then(function (j) {
      var u = 0; if (j && j.query && j.query.pages) Object.keys(j.query.pages).forEach(function (k) { var ii = j.query.pages[k].imageinfo; if (ii && ii[0] && okUrl(ii[0].thumburl)) u = ii[0].thumburl; });
      return u;
    }).catch(function () { return undefined; });
  }
  /* LG.photos(titles, size, cb): cb(title, url|0) for every title that could be decided */
  LG.photos = function (titles, size, cb) {
    if (!window.fetch || !titles.length) return Promise.resolve();
    return getManifest().then(function (m) {
      var rest = [];
      titles.forEach(function (t) { if (m[t]) cb(t, m[t]); else rest.push(t); });
      if (!rest.length || navigator.onLine === false) return;
      if (!(LG.consent && LG.consent.allow('media'))) return; /* external photos only after consent */
      var jobs = []; for (var i = 0; i < rest.length; i += 50) jobs.push(rest.slice(i, i + 50));
      return Promise.all(jobs.map(function (ts) {
        var p = usable('wp') ? wikipedia(ts, size).then(function (o) { down.wp = 0; Object.keys(o).forEach(function (t) { cb(t, o[t]); }); }) : Promise.reject(new Error('down'));
        return p.catch(function () {
          down.wp = Date.now();
          if (!usable('cm')) return;
          return ts.slice(0, 20).reduce(function (chain, t) { return chain.then(function () { return commons(t, size).then(function (u) { if (u === undefined) down.cm = Date.now(); else cb(t, u); }); }); }, Promise.resolve());
        });
      }));
    });
  };
})();
