#!/usr/bin/env node
/* Optional: bundle all photos into the site so it needs NO external source.
   Run once on a computer with internet:   node fetch-images.js
   Downloads each photo from Wikipedia into this folder (p-<name>.jpg), writes img-manifest.json and CREDITS.txt (author + licence).
   Only freely licensed images (CC / public domain) are kept. Then upload the new files with the rest of the site. */
const fs = require('fs'), https = require('https');
const get = (u) => new Promise((res, rej) => https.get(u, { headers: { 'User-Agent': 'LanguwayGerman/1.0 (image bundler)' } }, r => {
  if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return res(get(r.headers.location));
  const b = []; r.on('data', d => b.push(d)); r.on('end', () => res({ s: r.statusCode, b: Buffer.concat(b) }));
}).on('error', rej));
const WT = JSON.parse(fs.readFileSync('visual.js', 'utf8').match(/var WT = (\{[\s\S]*?\});/)[1]);
const titles = [...new Set(Object.values(WT))];
const slug = t => 'p-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
(async () => {
  const man = {}, credits = [];
  for (const t of titles) {
    try {
      const j = JSON.parse((await get('https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail|name&pithumbsize=360&redirects=1&format=json&titles=' + encodeURIComponent(t))).b);
      const p = Object.values(j.query.pages)[0]; if (!p.thumbnail) continue;
      const info = JSON.parse((await get('https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=extmetadata&format=json&titles=' + encodeURIComponent('File:' + p.pageimage))).b);
      const md = (Object.values(info.query.pages)[0].imageinfo || [{}])[0].extmetadata || {};
      const lic = (md.LicenseShortName || {}).value || '';
      if (!/CC|public domain|PD|Copyrighted free use/i.test(lic)) { console.log('skip (licence)', t, lic); continue; }
      const img = await get(p.thumbnail.source); if (img.s !== 200) continue;
      const f = slug(t) + '.jpg'; fs.writeFileSync(f, img.b); man[t] = f;
      credits.push([f, t, (md.Artist || {}).value ? md.Artist.value.replace(/<[^>]+>/g, '') : 'unknown', lic, 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(p.pageimage)].join('\t'));
      console.log('ok', t);
    } catch (e) { console.log('fail', t, e.message); }
  }
  fs.writeFileSync('img-manifest.json', JSON.stringify(man, null, 1));
  fs.writeFileSync('CREDITS.txt', 'file\ttitle\tauthor\tlicence\tsource\n' + credits.join('\n') + '\n');
  console.log('done:', Object.keys(man).length, 'of', titles.length);
})();
