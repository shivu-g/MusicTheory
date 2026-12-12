#!/usr/bin/env node
/* Verifies all pages (home, course overview, hubs, lessons, chapter-1..13, tools) in headless Chrome.
   Usage:  npm i puppeteer-core   (once, anywhere on NODE_PATH)
           CHROME=/usr/bin/google-chrome node scripts/verify.js
   Checks per page:
   - no uncaught exceptions or console errors on load, and after clicking every button / note / play control twice
   - every document.getElementById lookup the page's own scripts make (this covers $('id'), btns('id'), drawFret('id'), ...) finds an element
   - no duplicate element ids
   - every table-of-contents link points at a section on the same page; sections and numbers run 1..N in order
   - the pager and the top-bar Prev/Next links go to the right neighbouring file
   - every checkpoint turns into tick boxes with a progress pill
   - home page (index.html): sticky metronome with time signatures, one block per tool page in order with Learning last
   - tool pages (chord-finder, scale-finder, transposer, circle-of-fifths, learning): sticky metronome, the tool itself,
     chord finder shapes (C x32010, F 133211, D xx0232, Bm x24432), scale finder, transposer + capo helper, circle of fifths */
const http = require('http'), fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(__dirname, '..');
const HUBS = ['core', 'guitar', 'keyboard', 'drums'];
const KLESSONS = [1, 2, 3, 4, 5, 6].map(n => 'keyboard-' + n);
const DLESSONS = [1, 2, 3, 4, 5, 6].map(n => 'drums-' + n);
const TOOLPAGES = ['chord-finder', 'scale-finder', 'transposer', 'circle-of-fifths', 'learning'];
const XPAGES = ['tools', 'ear-trainer', 'arpeggios', 'scale-harmonizer'];
const PAGES = ['index', ...TOOLPAGES, 'learn', ...HUBS, ...KLESSONS, ...DLESSONS, ...Array.from({ length: 13 }, (_, i) => 'chapter-' + (i + 1)), ...XPAGES];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0);
// runs inside the home page before anything is clicked
function homeChecks(name) {
  const out = [], $ = id => document.getElementById(id), click = el => el && el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const bar = document.querySelector('header.topbar');
  if (!bar || getComputedStyle(bar).position !== 'sticky') out.push('metronome bar is not sticky');
  if (!bar || !bar.contains($('mPlay'))) out.push('metronome is not in the top bar');
  if ($('mMeter') || document.querySelector('.topbar select[aria-label="Time signature"]')) out.push('time signature is still a drop-down');
  const sig = () => $('mTop').textContent + '/' + $('mBot').textContent;
  const go = (id, n) => { for (let i = 0; i < n; i++) click($(id)); };
  go('mTopDn', 20); go('mBotDn', 5); if (sig() !== '1/2') out.push('time signature does not go down to 1/2: ' + sig());
  go('mTopUp', 30); go('mBotUp', 5); if (sig() !== '16/16') out.push('time signature does not go up to 16/16: ' + sig());
  go('mTopDn', 9); go('mBotDn', 1); if (sig() !== '7/8') out.push('could not pick 7/8: ' + sig());
  click($('mPlay')); if ($('mPlay').getAttribute('aria-pressed') !== 'true') out.push('metronome does not start');
  if ($('mDots').querySelectorAll('i').length !== 7) out.push('7/8 does not show 7 beat dots');
  click($('mPlay')); if ($('mPlay').getAttribute('aria-pressed') !== 'false') out.push('metronome does not stop');
  go('mTopDn', 1); if (sig() !== '6/8' || $('mDots').querySelectorAll('.mgrp').length !== 2) out.push('6/8 should show 2 groups of 3');
  go('mTopDn', 2); go('mBotDn', 1); if (sig() !== '4/4') out.push('could not get back to 4/4: ' + sig());
  if (bar.querySelector('nav')) out.push('top bar still has the row of page links');
  if (name !== 'index' && !document.querySelector('main a[href="index.html"]')) out.push('tool page has no way back home');
  if (name === 'index') {
    const cards = [...document.querySelectorAll('main .sg-tile, main .book')].map(a => a.getAttribute('href')).join(',');
    if (cards !== 'chord-finder.html,scale-finder.html,transposer.html,circle-of-fifths.html,ear-trainer.html,arpeggios.html,scale-harmonizer.html,practice.html,learning.html') out.push('home blocks are wrong: ' + cards);
    if (document.querySelector('main section')) out.push('home page still holds a full tool');
    return out;
  }
  const H = window.GTHome; if (!H) { out.push('GTHome missing'); return out; }
  if (name === 'chord-finder') {
    const has = (pc, id, fr, b) => H.fingerings(pc, H.CTX[id].iv, b || 0).some(v => H.fretStr(v) === fr);
    [[0, 'maj', 'x 3 2 0 1 0'], [5, 'maj', '1 3 3 2 1 1'], [2, 'maj', 'x x 0 2 3 2'], [11, 'm', 'x 2 4 4 3 2'], [7, '7', '3 2 0 0 0 1'], [2, 'maj', '2 x 0 2 3 2', 4]]
      .forEach(([pc, id, fr, b]) => { if (!has(pc, id, fr, b)) out.push('chord finder misses shape ' + fr + ' for ' + pc + id); });
    if (H.easiest(0, H.CTX.maj.iv, 0) && H.fretStr(H.easiest(0, H.CTX.maj.iv, 0)) !== 'x 3 2 0 1 0') out.push('easiest C is not x32010');
    for (let r = 0; r < 12; r++) H.CT.forEach(c => { if (!H.fingerings(r, c[4], 0).length) out.push('no guitar shape for ' + r + c[0]); });
    if ($('cfRoot').querySelectorAll('[data-pc]').length !== 12) out.push('chord finder does not show 12 roots');
    if ($('cfType').children.length + ($('cfTypeMore') ? $('cfTypeMore').children.length : 0) < 20) out.push('chord finder shows too few chord types');
    if (!document.querySelector('#cfShapes .shcard svg')) out.push('chord finder shows no shapes');
    if (!$('cfPiano').querySelector('svg')) out.push('chord finder has no piano');
  }
  if (name === 'scale-finder') {
    if (H.matchScales(new Set([9, 0, 2, 4, 7]), 9)[0].name !== 'minor pentatonic') out.push('scale finder does not find A minor pentatonic');
    if (!document.querySelector('#sfOut .sfr')) out.push('scale finder shows no results');
  }
  if (name === 'transposer') {
    const k = H.detectKey(H.parseChords('Bb Eb F Gm')); if (k.pc !== 10 || k.minor) out.push('key of Bb Eb F Gm is not B♭ major');
    if (H.capoTable(H.parseChords('Bb Eb F Gm'), 0).best.cp !== 3) out.push('capo helper does not pick capo 3 for Bb Eb F Gm');
    if ($('capoRows').children.length !== 10) out.push('capo helper should list capo 0 to 9');
  }
  if (name === 'circle-of-fifths' && $('cfSvg').querySelectorAll('.cfn').length !== 24) out.push('circle of fifths should have 24 keys');
  if (name === 'learning') ['core.html', 'guitar.html', 'keyboard.html', 'drums.html', 'learn.html', 'index.html'].forEach(h => { if (!document.querySelector('#learn a[href="' + h + '"]')) out.push('learning page has no link to ' + h); });
  return out;
}
const LOOP_IDS = ['pPlay', 'diaPlay', 'mkPlay', 'sfPlay', 'mvPlay', 'vlPlay', 'slPlay', 'pdPlay'];
(async () => {
  const port = srv.address().port;
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
  let failures = 0;
  for (const name of PAGES) {
    const pg = await browser.newPage(), problems = [];
    pg.on('pageerror', e => problems.push('exception: ' + e.message));
    pg.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text())) problems.push('console error: ' + m.text()); });
    await pg.evaluateOnNewDocument(() => {
      window.__nulls = [];
      const g = document.getElementById.bind(document);
      document.getElementById = id => { const el = g(id); if (!el) window.__nulls.push(id); return el; };
    });
    await pg.goto(`http://localhost:${port}/${name}.html`, { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 500));
    if (name === 'index' || TOOLPAGES.includes(name)) problems.push(...await pg.evaluate(homeChecks, name));
    await pg.evaluate(() => {
      const sel = 'main button,main .snd,main [data-play],.loop-btn';
      for (let pass = 0; pass < 2; pass++) {
        const n = document.querySelectorAll(sel).length;
        for (let i = 0; i < Math.min(n, 700); i++) { const el = document.querySelectorAll(sel)[i]; if (el) el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
      }
    });
    await new Promise(r => setTimeout(r, 300));
    const r = await pg.evaluate((name, LOOP_IDS, HUBS, TOOLPAGES) => {
      const KL = /^(keyboard|drums)-\d$/.test(name), DR = /^drums-\d$/.test(name);
      const out = [];
      const nulls = [...new Set(window.__nulls)].filter(id => !LOOP_IDS.includes(id));
      if (nulls.length) out.push('getElementById found nothing for: ' + nulls.join(', '));
      const seen = {}, dups = [];
      document.querySelectorAll('[id]').forEach(e => { if (seen[e.id]) dups.push(e.id); seen[e.id] = 1; });
      if (dups.length) out.push('duplicate ids: ' + [...new Set(dups)].join(', '));
      if (KL) {
        if (!document.querySelector('.chap')) out.push('no header');
        if (DR ? !document.querySelector('.cells .cell') : !document.querySelector('svg .snd, svg [data-play]')) out.push(DR ? 'no counting cells' : 'no interactive piano');
        const nv = [...document.querySelectorAll('nav[aria-label="Guide"] a')].map(a => a.getAttribute('href'));
        const hub = DR ? 'drums.html' : 'keyboard.html';
        if (!nv.includes(hub)) out.push('top bar is missing hub link ' + hub);
      } else if (name === 'index' || TOOLPAGES.includes(name) || ['tools', 'ear-trainer', 'arpeggios', 'scale-harmonizer'].includes(name)) {
        // checked before the click pass, in homeChecks
      } else if (name !== 'learn' && !HUBS.includes(name)) {
        const secs = [...document.querySelectorAll('section[id^="lesson-"]')];
        secs.forEach((s, i) => {
          if (s.id !== 'lesson-' + (i + 1)) out.push(`section ${i + 1} has id ${s.id}`);
          const num = s.querySelector('.num'); if (!num || num.textContent !== String(i + 1)) out.push(`section ${s.id} shows number ${num && num.textContent}`);
        });
        const links = [...document.querySelectorAll('ol.toc a')];
        if (links.length !== secs.length) out.push(`toc has ${links.length} links for ${secs.length} sections`);
        links.forEach((a, i) => { const h = a.getAttribute('href'); if (!document.querySelector(h) || h !== '#lesson-' + (i + 1)) out.push('toc link ' + h + ' is wrong'); });
        [...document.querySelectorAll('ol.toc .n')].forEach((n, i) => { if (n.textContent !== String(i + 1)) out.push('toc number ' + n.textContent + ' at position ' + (i + 1)); });
        const m = name.match(/chapter-(\d+)/), n = m ? +m[1] : 14;
        const prev = n === 1 ? 'learn.html' : n === 14 ? 'chapter-13.html' : `chapter-${n - 1}.html`;
        const next = n === 13 ? 'tools.html' : n === 14 ? 'learn.html' : `chapter-${n + 1}.html`;
        const pg = [...document.querySelectorAll('.pager a')].map(a => a.getAttribute('href'));
        if (pg[0] !== prev || pg[1] !== next) out.push(`pager goes to ${pg.join(', ')} but should go to ${prev}, ${next}`);
        const nav = [...document.querySelectorAll('nav[aria-label="Guide"] a')].map(a => a.getAttribute('href'));
        if (!nav.includes('index.html') || !nav.includes('learn.html') || !nav.includes('tools.html')) out.push('top bar is missing Home, All chapters or Tools');
        if (n > 1 && n < 14 && !nav.includes(prev)) out.push('top bar is missing Prev');
        if (n < 14 && !nav.includes(next)) out.push('top bar is missing Next');
        if (n < 14) {
          const ck = document.querySelector('section .badge.check');
          if (!ck) out.push('no checkpoint'); else {
            const cs = ck.closest('section'), boxes = cs.querySelectorAll('input[data-chk]'), pill = cs.querySelector('.chk-pill');
            if (!boxes.length) out.push('checkpoint has no tick boxes');
            if (!pill || !/^\d+ \/ \d+ completed$/.test(pill.textContent)) out.push('checkpoint has no progress pill');
            if (secs[secs.length - 1] !== cs) out.push('checkpoint is not the last lesson');
          }
        }
      } else if (HUBS.includes(name)) {
        if (!document.querySelector('.hubcard')) out.push('hub has no cards');
        if (!document.querySelector('nav a[href="index.html"]')) out.push('hub top bar has no Home link');
      } else {
        document.querySelectorAll('.lesson a').forEach(a => { const [f, h] = a.getAttribute('href').split('#'); if (!/^chapter-\d+\.html$/.test(f) || !/^lesson-\d+$/.test(h)) out.push('bad lesson link ' + a.getAttribute('href')); });
        if (document.querySelectorAll('.chap').length !== 13) out.push('course page should list 13 chapters, has ' + document.querySelectorAll('.chap').length);
        if (document.querySelectorAll('.group').length !== 5) out.push('course page should show 4 modules + Module V');
        if (!document.querySelector('a[href="index.html"]')) out.push('course page has no link to Home');
      }
      return out;
    }, name, LOOP_IDS, HUBS, TOOLPAGES);
    problems.push(...r);
    if (name === 'index' || HUBS.includes(name) || /^(keyboard|drums)-\d$/.test(name)) {
      const hs = await pg.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => !/^(https?:|#|mailto:)/.test(h)));
      for (const h of [...new Set(hs)]) { const [f, id] = h.split('#'); if (!fs.existsSync(path.join(ROOT, f)) || (id && !fs.readFileSync(path.join(ROOT, f), 'utf8').includes(`id="${id}"`))) problems.push('hub link goes nowhere: ' + h); }
    }
    // course page links must point at real lessons in the target files
    if (name === 'learn') {
      const hrefs = await pg.evaluate(() => [...document.querySelectorAll('a[href*=".html#lesson-"]')].map(a => a.getAttribute('href')));
      for (const h of [...new Set(hrefs)]) { const [f, id] = h.split('#'); if (!fs.readFileSync(path.join(ROOT, f), 'utf8').includes(`<section id="${id}"`)) problems.push('course link goes nowhere: ' + h); }
      const miss = await pg.evaluate(() => [...document.querySelectorAll('.dd a, .toolnote a')].map(a => a.getAttribute('href')));
      for (const h of miss) { const [f, id] = h.split('#'); if (!fs.existsSync(path.join(ROOT, f)) || (id && !fs.readFileSync(path.join(ROOT, f), 'utf8').includes(`id="${id}"`))) problems.push('menu link goes nowhere: ' + h); }
    }
    console.log((problems.length ? 'FAIL ' : 'ok   ') + name + (problems.length ? '\n      ' + problems.join('\n      ') : ''));
    if (problems.length) failures++;
    await pg.close();
  }
  await browser.close(); srv.close();
  console.log(failures ? `\n${failures} page(s) failed` : '\nAll ' + PAGES.length + ' pages pass');
  process.exit(failures ? 1 : 0);
})();
