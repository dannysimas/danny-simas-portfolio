import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {parseHTML} from 'linkedom';
import portuguese from '../concepts/motion-lab/locales/pt-BR.js';
import content from '../concepts/motion-lab/content.js';
import {socialIcons} from '../concepts/motion-lab/social-icons.js';
import photomodes from '../concepts/motion-lab/photomodes-data.js';
import {createFavourites, favouritesKey} from '../concepts/motion-lab/wallpapers/favourites.mjs';
import {languageKey, languageUrl, normalizeLanguage, resolveLanguage, translate, translateDocument, localizeContent} from '../concepts/motion-lab/i18n-core.mjs';

const root = new URL('../concepts/motion-lab/', import.meta.url);
const read = file => fs.readFileSync(new URL(file, root), 'utf8');
const pages = ['index.html', 'wallpapers/index.html', 'photomodes/index.html', 'photo-mode-consulting/index.html', 'case-studies/gears-of-war-e-day/index.html'];
const unchanged = new Set(['DANNY', 'SIMAS', 'SIMAS.', 'DANNY SIMAS', 'Danny Simas', 'Menu', 'CLAIR OBSCUR: EXPEDITION 33', '@dannysimas', 'EXODUS', 'Phantom Blade Zero']);

test('explicit language wins; saved choice and disabled storage have predictable fallbacks', () => {
  const storage = {getItem: () => 'pt-BR'};
  assert.equal(resolveLanguage('https://dannysimas.com/', storage), 'pt-BR');
  assert.equal(resolveLanguage('https://dannysimas.com/?lang=en', storage), 'en');
  assert.equal(resolveLanguage('https://dannysimas.com/?lang=pt-br'), 'pt-BR');
  assert.equal(resolveLanguage('https://dannysimas.com/?lang=fr'), 'en');
  assert.equal(resolveLanguage('https://dannysimas.com/', {getItem() {throw Error('blocked');}}), 'en');
  const url = new URL(languageUrl('https://dannysimas.com/wallpapers/?wallpaper=abc#library', 'pt-BR'));
  assert.equal(url.searchParams.get('wallpaper'), 'abc');
  assert.equal(url.searchParams.get('lang'), 'pt-BR');
  assert.equal(url.hash, '#library');
});

test('every translation preserves its interpolation values', () => {
  const tokens = value => [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
  for (const [english, pt] of Object.entries(portuguese)) assert.deepEqual(tokens(pt), tokens(english), english);
  assert.equal(translate('Download {game} photomode', {game: 'Kingdom Hearts 3'}, 'pt-BR'), 'Baixar modo foto de Kingdom Hearts 3');
  assert.equal(translate('Copy this link: {url}', {url: 'https://example.com/{game}'}, 'pt-BR'), 'Copie este link: https://example.com/{game}');
  assert.equal(translate('constructor', {}, 'pt-BR'), 'constructor');
});

test('browser preference order selects Portuguese regional variants and preserves explicit choices', () => {
  const url = 'https://dannysimas.com/';
  for (const locale of ['pt', 'pt-BR', 'pt-PT', 'pt-AO', 'PT-br']) {
    assert.equal(resolveLanguage(url, undefined, [locale, 'en-US']), 'pt-BR');
  }
  assert.equal(resolveLanguage(url, undefined, ['en-GB', 'pt-BR']), 'en');
  assert.equal(resolveLanguage(url, undefined, ['fr-FR', 'pt-PT', 'en']), 'pt-BR');
  assert.equal(resolveLanguage(url, undefined, ['fr-FR', 'de-DE']), 'en');
  assert.equal(resolveLanguage(url, undefined, []), 'en');
  assert.equal(resolveLanguage(url, {getItem() {throw Error('blocked');}}, ['pt-BR']), 'pt-BR');
  assert.equal(resolveLanguage(url, {getItem: () => 'en'}, ['pt-BR']), 'en');
  assert.equal(resolveLanguage(url, {getItem: () => 'pt-BR'}, ['en-US']), 'pt-BR');
  assert.equal(resolveLanguage(url + '?lang=en', {getItem: () => 'pt-BR'}, ['pt-BR']), 'en');
  assert.equal(resolveLanguage(url + '?lang=pt-BR', {getItem: () => 'en'}, ['en-US']), 'pt-BR');
  assert.equal(resolveLanguage(url + '?lang=fr', {getItem: () => 'invalid'}, ['pt-BR']), 'pt-BR');
});

for (const page of pages) test(`${page}: all authored static text has Portuguese coverage; links and control values survive`, () => {
  const {document} = parseHTML(read(page));
  document.normalize();
  const nodes = [];
  function visit(node) {
    if (['SCRIPT', 'STYLE'].includes(node.tagName)) return;
    if (node.nodeType === 3 && /[A-Za-z]/.test(node.textContent)) {
      const text = node.textContent.trim();
      assert.ok(Object.hasOwn(portuguese, text) || unchanged.has(text), `Missing: ${text}`);
      nodes.push([node, text]);
    }
    if (node.nodeType === 1) for (const key of ['aria-label', 'alt', 'title', 'placeholder']) {
      const text = node.getAttribute(key);
      if (text) assert.ok(Object.hasOwn(portuguese, text) || unchanged.has(text), `Missing ${key}: ${text}`);
    }
    for (const child of node.childNodes) visit(child);
  }
  visit(document);
  const links = [...document.querySelectorAll('[href]')].map(node => [node, node.getAttribute('href')]);
  const values = [...document.querySelectorAll('option')].map(node => [node, node.value]);
  translateDocument(document.documentElement, 'pt-BR');
  for (const [node, english] of nodes) assert.equal(node.textContent.trim(), portuguese[english] ?? english);
  for (const [node, href] of links) assert.equal(node.getAttribute('href'), href);
  for (const [node, value] of values) assert.equal(node.value, value);
  assert.ok(document.querySelector('title').textContent.includes('Danny Simas'));
  if (page.includes('photomodes')) {
    const notes = document.querySelector('.photomode-terms').textContent;
    assert.match(notes, /obrigatório dar crédito a @dannysimas como criador/);
    assert.match(notes, /Correções e futuras atualizações não são garantidas/);
    assert.match(notes, /arquivo README incluído/);
  }
});

test('portfolio data is fully translated while names, art and destinations remain unchanged', () => {
  const translated = localizeContent(content, 'pt-BR');
  assert.deepEqual(translated.socials, content.socials);
  const text = [...content.about, ...content.folders.map(x => x.type), ...content.stats.flatMap(x => x.slice(0, 2)), ...content.collabs.map(x => x[0]), ...content.faqs.flatMap(x => [x.question, x.answer]), ...content.media.flatMap(([title, items]) => [title, ...items])];
  for (const value of text) assert.ok(Object.hasOwn(portuguese, value), value);
  translated.folders.forEach((folder, i) => {assert.equal(folder.title, content.folders[i].title);assert.deepEqual(folder.images, content.folders[i].images);});
  assert.deepEqual(localizeContent(content, 'en'), content);
});

// DOM integration checks, without a browser or network: execute the real rendering
// and interaction code. Only layout/animation, network and unsupported DOM APIs are stubbed.
function pageContext(page, lang, {languages = ['en-US'], browserLanguage = 'en-US', savedLanguage, storageBlocked = false} = {}) {
  const {document, window} = parseHTML(read(page));
  const location = new URL(`https://dannysimas.com/${page.replace('index.html', '')}${lang ? '?lang=' + lang : ''}`);
  for (const link of document.querySelectorAll('a[href]')) link.href = new URL(link.getAttribute('href'), location).href;
  for (const select of document.querySelectorAll('select')) {
    Object.defineProperty(select, 'value', {
      configurable: true,
      get() {return this.querySelector('option[selected]')?.value ?? this.querySelector('option')?.value ?? '';},
      set(value) {for (const option of this.querySelectorAll('option')) {if (option.value === value) option.setAttribute('selected', '');else option.removeAttribute('selected');}}
    });
  }
  for (const node of document.querySelectorAll('*')) {node.scrollTo = () => {};node.focus = () => {};}
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.showModal = () => {dialog.open = true;};
    dialog.close = () => {dialog.open = false;dialog.dispatchEvent(new window.Event('close'));};
  }
  document.fonts = {ready: {then() {}}};
  const saved = new Map(savedLanguage ? [[languageKey, savedLanguage]] : []);
  const localStorage = {
    getItem: key => {if (storageBlocked) throw Error('blocked');return saved.get(key);},
    setItem: (key, value) => {if (storageBlocked) throw Error('blocked');saved.set(key, value);}
  };
  const context = vm.createContext({document, location, URL, console, localStorage,
    languageKey, languageUrl, normalizeLanguage, resolveLanguage, translate, translateDocument, localizeContent, createFavourites, favouritesKey,
    sourceContent: content, content, photomodes, socialIcons,
    innerWidth: 390, innerHeight: 844, scrollY: 0, performance,
    addEventListener() {}, requestAnimationFrame() {}, scrollTo() {}, scrollBy() {},
    matchMedia: () => ({matches: false, addEventListener() {}}),
    IntersectionObserver: class {observe() {} unobserve() {} disconnect() {}},
    ResizeObserver: class {observe() {}}, MutationObserver: class {observe() {}},
    Image: class {}, setupHeroStack: () => ({render: () => false}), setupMarquee() {},
    readWallpaperCache: () => null, writeWallpaperCache() {}, catalogSignature: x => JSON.stringify(x),
    startWallpaperSync: options => {context.syncOptions = options;return {flush() {}};},
    navigator: {languages, language: browserLanguage, clipboard: {writeText: async () => {}}},
    history: {replaceState: (_, __, url) => {context.location = new URL(url);}},
    source: JSON.parse(read('wallpapers/catalog.json')),
    AbortSignal, FormData: class {}, fetch: async () => ({ok: true})
  });
  context.window = context;
  const run = file => {
    const script = read(file).replace(/^\uFEFF?import .*;\r?$/gm, '').replace(/^export /gm, '');
    vm.runInContext(file === 'i18n.js' ? script : `(() => {${script}\n})();`, context, {filename: file});
  };
  run('i18n.js');
  return {context, document, window, run, saved};
}

for (const page of pages) test(`${page}: browser detection translates first visits without saving an automatic choice`, () => {
  const {document, window, saved} = pageContext(page, undefined, {languages: ['pt-PT', 'en-US']});
  assert.equal(document.documentElement.lang, 'pt-BR');
  assert.equal(saved.has(languageKey), false);
  assert.equal(document.querySelector('.language-switch [aria-current]').textContent, 'PT-BR');
  assert.ok([...document.querySelectorAll('a[href]')].filter(link => {
    const url = new URL(link.href, 'https://dannysimas.com');
    return url.origin === 'https://dannysimas.com' && !link.closest('.language-switch');
  }).every(link => !new URL(link.href, 'https://dannysimas.com').searchParams.has('lang')));
  // Selecting even the detected language is now a deliberate, remembered choice.
  const selected = document.querySelector('.language-switch [aria-current]');
  const click = new window.Event('click', {cancelable: true});
  selected.dispatchEvent(click);
  assert.equal(saved.get(languageKey), 'pt-BR');
  assert.equal(click.defaultPrevented, false);
  assert.equal(new URL(selected.href).searchParams.get('lang'), 'pt-BR');
  const returning = pageContext(page, undefined, {languages: ['pt-BR'], savedLanguage: 'en'});
  assert.equal(returning.document.documentElement.lang, 'en');
  const english = pageContext(page, undefined, {languages: ['en-US', 'pt-BR']});
  assert.equal(english.document.documentElement.lang, 'en');
});

test('single-language browsers and disabled storage still support automatic language and manual links', () => {
  const {document, window, saved} = pageContext('index.html', undefined, {languages: [], browserLanguage: 'pt-BR', storageBlocked: true});
  assert.equal(document.documentElement.lang, 'pt-BR');
  const english = document.querySelector('.language-switch a[lang="en"]');
  english.dispatchEvent(new window.Event('click', {cancelable: true}));
  assert.equal(new URL(english.href).searchParams.get('lang'), 'en');
  assert.equal(saved.size, 0);
  const next = pageContext('index.html', 'en', {languages: ['pt-BR'], storageBlocked: true});
  assert.equal(next.document.documentElement.lang, 'en');
  assert.equal(new URL(next.document.querySelector('a[href*="/wallpapers/"]').href).searchParams.get('lang'), 'en');
});

for (const lang of ['en', 'pt-BR']) {
  test(`${lang}: language links preserve the current preview and remember the choice`, () => {
    const {context, document, window, saved} = pageContext('wallpapers/index.html', lang);
    const other = lang === 'en' ? 'pt-BR' : 'en';
    assert.equal(document.documentElement.lang, lang);
    assert.equal(saved.get(languageKey), lang);
    context.location.searchParams.set('wallpaper', 'shared-image');
    const link = [...document.querySelectorAll('.language-switch a')].find(node => node.lang === other);
    link.dispatchEvent(new window.Event('click', {cancelable: true}));
    assert.equal(new URL(link.href).searchParams.get('wallpaper'), 'shared-image');
    assert.equal(new URL(link.href).searchParams.get('lang'), other);
    assert.equal(saved.get(languageKey), other);
  });

  for (const page of pages) test(`${lang}: ${page} lists For Studios fourth in Explore with the underwater preview`, () => {
    const {document, window, run} = pageContext(page, lang, {storageBlocked: true});
    run('navigation.js');
    const menu = document.querySelector('#site-menu');
    const links = [...menu.querySelectorAll('.menu-primary a')];
    assert.equal(links.length, 9);
    assert.deepEqual(links.slice(2, 5).map(link => link.dataset.preview), ['photomodes', 'photo-mode-consulting', 'about']);
    const studios = links[3];
    assert.equal(studios.querySelector('.menu-index').textContent, '04');
    assert.equal(studios.querySelector('.menu-text').textContent, lang === 'pt-BR' ? 'Para Estúdios' : 'For Studios');
    assert.equal(studios.href, `https://dannysimas.com/photo-mode-consulting/?lang=${lang}`);
    if (page === 'photo-mode-consulting/index.html') assert.equal(menu.querySelector('.is-previewed'), studios);
    links[2].dispatchEvent(new window.Event('pointerenter'));
    studios.dispatchEvent(new window.Event('focus'));
    assert.equal(menu.querySelector('.is-previewed'), studios);
    assert.equal(menu.querySelector('.menu-art-caption strong').textContent, lang === 'pt-BR' ? 'Consultoria em Modo Foto' : 'Photo Mode Consulting');
    assert.equal(menu.querySelector('.menu-art img[data-preview="photo-mode-consulting"]').getAttribute('src'), '/wallpapers/assets/ab910a0aabc133fb08-preview.jpg');
  });

  test(`${lang}: the studio slideshow respects motion preferences and visibility`, () => {
    const {context, document, window, run} = pageContext('index.html', lang);
    const scene = document.querySelector('.studio-scene');
    assert.equal(scene.querySelector('button'), null);
    const photos = [...scene.querySelectorAll('img')];
    const current = () => photos.indexOf(scene.querySelector('.is-current'));
    const listeners = [];
    const preference = {matches: true, addEventListener: (_, fn) => listeners.push(fn)};
    context.matchMedia = () => preference;
    let onVisibility, advance;
    context.IntersectionObserver = class {
      constructor(callback) { this.callback = callback; }
      observe(element) { if (element === scene) onVisibility = this.callback; }
    };
    context.setInterval = (fn, ms) => { assert.equal(ms, 3000); advance = fn; return 1; };
    context.clearInterval = () => { advance = undefined; };
    run('navigation.js');
    run('main.js');

    onVisibility([{intersectionRatio: 1}]);
    assert.equal(current(), 0);
    assert.equal(advance, undefined);
    assert.ok(photos.slice(1).every(photo => !photo.hasAttribute('src')));
    preference.matches = false;
    listeners.forEach(fn => fn(preference));
    photos.forEach((photo, index) => {
      assert.ok(photo.hasAttribute('src'));
      Object.defineProperty(photo, 'complete', {value: true});
      Object.defineProperty(photo, 'naturalWidth', {value: index === 2 ? 0 : 900});
    });

    advance();
    assert.equal(current(), 1);
    onVisibility([{intersectionRatio: 0}]);
    assert.equal(advance, undefined);
    onVisibility([{intersectionRatio: 1}]);
    assert.equal(current(), 1);
    advance();
    assert.equal(current(), 3, 'skip a failed image');
    advance();
    assert.equal(current(), 0, 'loop back to the rider');
    document.hidden = true;
    document.dispatchEvent(new window.Event('visibilitychange'));
    assert.equal(advance, undefined);
    document.hidden = false;
    document.dispatchEvent(new window.Event('visibilitychange'));
    assert.equal(typeof advance, 'function');
    onVisibility([{intersectionRatio: 0}]);
    assert.equal(advance, undefined);
  });

  test(`${lang}: featured recognition has two featured artwork cards, nine evidence links and four studio notes`, () => {
    const {document} = pageContext('index.html', lang);
    const section = document.querySelector('#recognition');
    const cards = [...section.querySelectorAll('.recognition-feature')];
    assert.equal(cards.length, 2);
    assert.deepEqual(cards.map(card => card.querySelector('img').getAttribute('src')), ['/images/recognition/gears-of-war-e-day.webp', '/images/recognition/phantom-blade-zero.webp']);
    assert.equal(section.querySelectorAll('.recognition-entry').length, 4);
    assert.deepEqual([...section.querySelectorAll('a[target="_blank"]')].map(link => link.href), [
      'https://x.com/GearsofWar/status/2119876369844961421',
      'https://www.gamersky.com/news/202611/2243536.shtml',
      'https://www.ali213.net/news/html/2026-11/1053383.html',
      'https://x.com/dannysimass/status/2136910039390486762',
      'https://www.halowaypoint.com/news/spotlight-august-7-2026',
      'https://www.instagram.com/p/Dg78OEmGsGF/',
      'https://www.instagram.com/p/DhGLjpFAOJk/',
      'https://www.instagram.com/p/Dha027hiRIL/?img_index=1',
      'https://www.instagram.com/p/DX94obbTfRk/'
    ]);
    for (const a of section.querySelectorAll('a[target="_blank"]')) {
      assert.equal(a.target, '_blank');
      assert.match(a.rel, /noopener/);
    }
    assert.equal(section.querySelector('h2').textContent.replace(/\s+/g, ' '), lang === 'pt-BR' ? 'IMPRENSA ERECONHECIMENTO.' : 'PRESS &RECOGNITION.');
    assert.ok(!section.textContent.includes('Razer'));
    assert.ok(!section.textContent.includes('S-GAME'));
  });

  test(`${lang}: studio hero shortcut, case study and editorial press links remain accessible`, () => {
    const {document: home} = pageContext('index.html', lang, {storageBlocked: true});
    const shortcut = home.querySelector('.hero-actions .hero-studios');
    assert.equal(shortcut.href, `https://dannysimas.com/photo-mode-consulting/?lang=${lang}`);
    assert.equal(home.querySelector('.hero-actions .hero-explore').hasAttribute('data-open-menu'), true);
    const caseLink = home.querySelector('.recognition-commission a[href*="case-studies"]');
    assert.equal(caseLink.href, `https://dannysimas.com/case-studies/gears-of-war-e-day/?lang=${lang}`);
    const {document: consulting} = pageContext('photo-mode-consulting/index.html', lang, {storageBlocked: true});
    const press = consulting.querySelector('.studio-press');
    assert.equal(press.nextElementSibling.id, 'prototypes');
    assert.deepEqual([...press.querySelectorAll('a')].map(a => a.href), [
      'https://www.gamersky.com/news/202611/2243536.shtml', 'https://www.ali213.net/news/html/2026-11/1053383.html'
    ]);
    assert.ok([...press.querySelectorAll('a')].every(a => a.target === '_blank' && a.rel.includes('noopener')));
    const {document: study} = pageContext('case-studies/gears-of-war-e-day/index.html', lang, {storageBlocked: true});
    assert.equal(study.querySelector('.case-back').href, `https://dannysimas.com/?lang=${lang}#recognition`);
    assert.deepEqual([...study.querySelectorAll('.case-links a[target="_blank"]')].map(a => a.href), ['https://x.com/GearsofWar/status/2119876369844961421', 'https://www.instagram.com/p/DfiFovSPjoo/']);
    assert.equal(study.querySelector('.case-art img').getAttribute('src'), '/images/recognition/gears-of-war-e-day.webp');
    assert.equal(study.querySelector('.case-links a[href*="#contact"]').href, `https://dannysimas.com/?lang=${lang}#contact`);
  });

  test(`${lang}: the homepage links to consulting directly after collaborations`, () => {
    const {document} = pageContext('index.html', lang, {storageBlocked: true});
    const section = document.querySelector('#collabs + #for-studios');
    assert.equal(section.nextElementSibling.id, 'recognition');
    const link = section.querySelector('a');
    assert.equal(link.href, `https://dannysimas.com/photo-mode-consulting/?lang=${lang}`);
    assert.equal(link.textContent, lang === 'pt-BR' ? 'Conheça a consultoria' : 'Explore consulting');
    assert.ok(link.classList.contains('signature-cta'));
    assert.equal(link.querySelector('.signature-arrow path').getAttribute('d'), 'M6 42 42 6M6 6h36v36');
    assert.equal(section.querySelector('h2').textContent, lang === 'pt-BR' ? 'APERFEIÇOE O MODO FOTO.' : 'BUILD A BETTER PHOTO MODE.');
  });

  test(`${lang}: studio and contact links keep the selected language without storage`, () => {
    const options = {storageBlocked: true};
    const downloads = pageContext('photomodes/index.html', lang, options).document;
    const links = downloads.querySelectorAll('a.studio-link');
    assert.equal(links.length, 1);
    assert.equal(links[0].href, `https://dannysimas.com/photo-mode-consulting/?lang=${lang}`);

    const {document} = pageContext('photo-mode-consulting/index.html', lang, options);
    const contact = document.querySelectorAll('main .solid-link');
    assert.equal(contact.length, 2);
    for (const link of contact) assert.equal(link.href, `https://dannysimas.com/?lang=${lang}#contact`);
    for (const link of contact) {
      assert.ok(link.classList.contains('signature-cta'));
      assert.equal(link.querySelector('.signature-arrow path').getAttribute('d'), 'M6 42 42 6M6 6h36v36');
    }
    const meta = property => document.querySelector(`meta[property="${property}"]`).content;
    assert.equal(meta('og:title'), document.title);
    assert.equal(meta('og:description'), document.querySelector('meta[name="description"]').content);
    assert.match(meta('og:description'), lang === 'pt-BR' ? /modo foto/i : /Photo Mode/);
    assert.equal(meta('og:url'), document.querySelector('link[rel="canonical"]').href);
  });

  test(`${lang}: each studio example points to its own work`, () => {
    const {document} = pageContext('photo-mode-consulting/index.html', lang);
    const exodus = document.querySelector('.exodus .walkthrough');
    const phantom = document.querySelector('.phantom-blade .walkthrough');
    const jump = document.querySelector('.photomodes-intro .text-link');
    assert.equal(jump.href, `https://dannysimas.com/photo-mode-consulting/?lang=${lang}#prototypes`);
    assert.equal(jump.hasAttribute('target'), false);
    assert.equal(exodus.href, 'https://www.youtube.com/watch?v=XXG-2mOnUB4');
    assert.equal(phantom.href, 'https://www.instagram.com/reel/DfhfjwMR3oy/');
    const downloads = pageContext('photomodes/index.html', lang);
    downloads.run('photomodes.js');
    for (const [play, game] of [[exodus, 'EXODUS'], [phantom, 'Phantom Blade Zero']]) {
      const card = play.closest('#prototypes .prototype');
      assert.equal(card.querySelectorAll('.prototype-features li').length, 3);
      assert.ok(play.getAttribute('aria-label').includes(game));
      assert.equal(play.textContent, lang === 'pt-BR' ? 'Ver vídeo' : 'Play video');
      const details = new URL(card.querySelector('.text-link').href);
      assert.equal(details.pathname, '/photomodes/');
      assert.equal(details.searchParams.get('lang'), lang);
      const destination = downloads.document.getElementById(details.hash.slice(1));
      assert.equal(destination.querySelector('h3').getAttribute('aria-label'), game);
      assert.ok(destination.querySelector('a.photomode-download'));
    }
  });

  test(`${lang}: covers load without video requests and the Phantom Blade reel stays external`, () => {
    const {document, window, run} = pageContext('photo-mode-consulting/index.html', lang);
    const links = document.querySelectorAll('.prototype-frame .walkthrough');
    assert.equal(links.length, 2);
    run('photo-mode-consulting/main.js');
    const phantom = document.querySelector('.phantom-blade .walkthrough');
    assert.equal(phantom.target, '_blank');
    assert.equal(phantom.hasAttribute('aria-haspopup'), false);
    const click = new window.Event('click', {cancelable: true});
    phantom.dispatchEvent(click);
    assert.equal(click.defaultPrevented, false);
    assert.equal(document.querySelector('main video, main iframe, #prototype-player video'), null);
    for (const [card, name] of [['.exodus', 'exodus'], ['.phantom-blade', 'phantom-blade-zero']]) {
      const cover = document.querySelector(`${card} .prototype-frame img`);
      assert.equal(cover.getAttribute('src'), `/images/photomodes/${name}-landscape.jpg`);
      assert.equal(cover.getAttribute('width'), '1232');
      assert.equal(cover.getAttribute('height'), '706');
      assert.ok(cover.alt);
    }
  });

  test(`${lang}: EXODUS plays inline from the beginning and closing restores the cover`, () => {
    const {document, window, run} = pageContext('photo-mode-consulting/index.html', lang);
    const cover = document.querySelector('.exodus .prototype-frame');
    const link = cover.querySelector('.walkthrough');
    const panel = document.querySelector('.exodus .inline-player');
    run('photo-mode-consulting/main.js');
    const label = translate('Play video for {game}', {game: 'EXODUS'}, lang);
    assert.equal(link.getAttribute('aria-label'), label);
    const modified = new window.Event('click', {cancelable: true});
    modified.ctrlKey = true;
    link.dispatchEvent(modified);
    assert.equal(modified.defaultPrevented, false);
    assert.equal(panel.querySelector('iframe'), null);
    assert.equal(panel.hidden, true);

    for (let i = 0; i < 2; i++) {
      const click = new window.Event('click', {cancelable: true});
      link.dispatchEvent(click);
      assert.equal(click.defaultPrevented, true);
      assert.equal(cover.hidden, true);
      assert.equal(panel.hidden, false);
      assert.equal(document.querySelectorAll('iframe').length, 1);
      const video = panel.querySelector('iframe');
      assert.equal(video.title, label);
      const url = new URL(video.src);
      assert.equal(url.origin + url.pathname, 'https://www.youtube-nocookie.com/embed/XXG-2mOnUB4');
      assert.equal(url.searchParams.get('start'), '0');
      assert.equal(url.searchParams.get('autoplay'), '1');
      assert.equal(url.searchParams.get('playsinline'), '1');
      assert.equal(panel.querySelector('a').href, link.href);
      assert.equal(panel.querySelector('button').getAttribute('aria-label'), lang === 'pt-BR' ? 'Fechar vídeo' : 'Close video');
      panel.querySelector('button').click();
      assert.equal(document.querySelector('iframe'), null);
      assert.equal(cover.hidden, false);
      assert.equal(panel.hidden, true);
    }
  });

  test(`${lang}: only the configured prototype opens its video and releases it on close`, () => {
    const {document, window, run} = pageContext('photo-mode-consulting/index.html', lang);
    const player = document.getElementById('prototype-player');
    const link = document.querySelector('.exodus .walkthrough');
    link.dataset.video = '/test/example.mp4';
    const create = document.createElement.bind(document);
    const calls = [];
    document.createElement = tag => {
      const element = create(tag);
      if (tag === 'video') {
        element.play = async () => {calls.push('play');};
        element.pause = () => calls.push('pause');
        element.load = () => calls.push('load');
      }
      return element;
    };
    run('photo-mode-consulting/main.js');
    assert.equal(player.querySelector('video'), null);
    assert.equal(link.getAttribute('aria-haspopup'), 'dialog');
    assert.equal(link.getAttribute('aria-label'), translate('Play video for {game}', {game: 'EXODUS'}, lang));
    assert.equal(document.querySelector('.phantom-blade .walkthrough').hasAttribute('aria-haspopup'), false);
    const modified = new window.Event('click', {cancelable: true});
    modified.ctrlKey = true;
    link.dispatchEvent(modified);
    assert.equal(modified.defaultPrevented, false);
    assert.equal(player.querySelector('video'), null);
    const click = new window.Event('click', {cancelable: true});
    link.dispatchEvent(click);
    assert.equal(click.defaultPrevented, true);
    assert.equal(player.open, true);
    assert.equal(player.querySelector('video').src, link.dataset.video);
    assert.equal(player.querySelector('video').poster, document.querySelector('.exodus img').src);
    assert.equal(player.querySelector('h2').textContent, 'EXODUS');
    assert.equal(player.querySelector('a').href, link.href);
    assert.deepEqual(calls, ['play']);
    player.querySelector('button').dispatchEvent(new window.Event('click'));
    assert.equal(player.open, false);
    assert.equal(player.querySelector('video'), null);
    assert.equal(document.body.classList.contains('modal-open'), false);
    assert.deepEqual(calls, ['play', 'pause', 'load']);
  });

  test(`${lang}: the sample review compares orbit and free cameras`, () => {
    const {document} = pageContext('photo-mode-consulting/index.html', lang);
    const example = document.getElementById('sample-review');
    assert.equal(example.querySelector('.diagram-label').textContent, translate('Illustrative diagram', {}, lang));
    const options = [...example.querySelectorAll('input[type="radio"][name="camera"]')];
    assert.deepEqual(options.map(input => input.value), ['orbit', 'free']);
    assert.deepEqual(options.filter(input => input.hasAttribute('checked')).map(input => input.value), ['orbit']);
    const notes = options.map(input => document.getElementById(input.getAttribute('aria-describedby')).textContent);
    assert.deepEqual(notes, ['Aim locked', 'Free aim'].map(text => translate(text, {}, lang)));
    assert.deepEqual(options.map(input => input.parentNode.textContent),
      ['Orbit camera', 'Free camera'].map(text => translate(text, {}, lang)));
  });

  test(`${lang}: the camera diagram has separate orbit, slide and aim controls`, () => {
    const {document, window, run} = pageContext('photo-mode-consulting/index.html', lang);
    run('photo-mode-consulting/main.js');
    const study = document.querySelector('.framing-study');
    const controls = study.querySelector('.camera-controls');
    assert.equal(controls.hidden, false);
    for (const [name, value] of [['orbit', '30'], ['slide', '60'], ['aim', '-15']]) {
      const slider = controls.querySelector(`input[name="${name}"]`);
      slider.value = value;
      slider.dispatchEvent(new window.Event('input'));
    }
    assert.equal(study.style.getPropertyValue('--orbit'), '30');
    assert.equal(study.style.getPropertyValue('--slide'), '60');
    assert.equal(study.style.getPropertyValue('--aim'), '-15');
  });

  test(`${lang}: photomode downloads keep their exact URLs and game names`, () => {
    const {document, run} = pageContext('photomodes/index.html', lang);
    run('photomodes.js');
    run('photomodes/main.js');
    assert.equal(document.querySelectorAll('.photomode-card').length, photomodes.length);
    const count = String(photomodes.length).padStart(2, '0');
    assert.equal(document.querySelector('#photomode-count').textContent, translate('{count} PHOTOMODES', {count}, lang));
    photomodes.forEach(mode => {
      const card = document.getElementById('photomode-' + mode.id);
      assert.equal(card.querySelector('h3').getAttribute('aria-label'), mode.game);
      for (const link of card.querySelectorAll('.photomode-cover-link,.photomode-download')) {
        assert.equal(link.href, mode.downloadUrl);
        assert.equal(link.getAttribute('aria-label'), translate('Download {game} photomode', {game: mode.game}, lang));
      }
    });
    assert.match(document.querySelector('.photomode-cover-title').textContent, lang === 'pt-BR' ? /BAIXAR/ : /DOWNLOAD/);
  });

  test(`${lang}: photomode cards separate release details from platform and build information`, () => {
    const {document, run} = pageContext('photomodes/index.html', lang);
    run('photomodes.js');
    for (const mode of photomodes.filter(mode => mode.downloadUrl)) {
      const card = document.getElementById('photomode-' + mode.id);
      const meta = card.querySelector('.photomode-meta');
      assert.deepEqual([...meta.querySelectorAll('dt')].map(label => label.textContent),
        lang === 'pt-BR' ? ['Versão', 'Publicado', 'Atualizado'] : ['Version', 'Uploaded', 'Last updated']);
      assert.match(mode.version, /^\d+(?:\.\d+)*$/);
      assert.equal(meta.querySelector('dd').textContent, mode.version);
      const dates = [...meta.querySelectorAll('time')];
      assert.deepEqual(dates.map(date => date.getAttribute('datetime')), [mode.uploaded, mode.updated ?? mode.uploaded]);
      assert.ok(!mode.updated || mode.updated >= mode.uploaded);
      for (const date of dates) {
        assert.match(date.textContent, lang === 'pt-BR' ? /^\d{2}\/\d{2}\/\d{4}$/ : /^[A-Z][a-z]{2} \d{2}, \d{4}$/);
      }
      const setup = card.querySelector('.photomode-setup').textContent;
      for (const detail of [mode.platform, mode.build].filter(Boolean)) {
        assert.ok(setup.includes(translate(detail, {}, lang)));
        assert.ok(!meta.textContent.includes(translate(detail, {}, lang)));
      }
    }
  });

  test(`${lang}: EXODUS identifies the Steam demo before download and shows its supported build`, () => {
    const {document, run} = pageContext('photomodes/index.html', lang);
    run('photomodes.js');
    const card = document.getElementById('photomode-exodus');
    assert.equal(card.querySelector('h3 span:last-child').textContent, lang === 'pt-BR' ? 'DEMO DA STEAM' : 'STEAM DEMO');
    assert.match(card.querySelector('.photomode-setup').textContent, /26657393/);
    const download = new URL(card.querySelector('.photomode-download').href);
    assert.equal(download.searchParams.get('dl'), '1');
    assert.equal(card.querySelector('.photomode-cover-link').href, download.href);
    assert.equal(card.querySelector('.photomode-discussion-link').dataset.discussionGame, 'exodus');
  });

  test(`${lang}: favourites work on cards, in previews and with existing game filters`, () => {
    const {document, window, run, saved} = pageContext('wallpapers/index.html', lang);
    run('wallpapers/main.js');
    const select = document.querySelector('#game-filter');
    select.value = 'Resident Evil';select.dispatchEvent(new window.Event('change'));
    const button = document.querySelector('[data-favourite]'), id = button.dataset.favourite;
    button.dispatchEvent(new window.Event('click', {bubbles: true}));
    assert.equal(button.getAttribute('aria-pressed'), 'true');
    assert.equal(document.querySelector('#wallpaper-viewer').open, undefined);
    assert.ok(JSON.parse(saved.get(favouritesKey)).ids.includes(id));
    document.querySelector('#favourites-filter').dispatchEvent(new window.Event('click'));
    assert.equal(document.querySelectorAll('.wallpaper-card').length, 1);
    document.querySelector('[data-open]').dispatchEvent(new window.Event('click', {bubbles: true}));
    const preview = document.querySelector('#favourite-wallpaper');
    assert.equal(preview.getAttribute('aria-pressed'), 'true');
    preview.dispatchEvent(new window.Event('click'));
    assert.equal(preview.getAttribute('aria-pressed'), 'false');
    assert.equal(document.querySelectorAll('.wallpaper-card').length, 0);
    assert.equal(document.querySelector('#empty-state h2').textContent, translate('No favourites to show.', {}, lang));
    assert.equal(select.value, 'Resident Evil');
    assert.equal(document.querySelector('#wallpaper-viewer').open, true);
    document.querySelector('#close-wallpaper').dispatchEvent(new window.Event('click'));
    document.querySelector('#empty-reset').dispatchEvent(new window.Event('click'));
    assert.equal(document.querySelector('#favourites-filter').getAttribute('aria-pressed'), 'false');
    assert.ok(document.querySelectorAll('.wallpaper-card').length > 1);
  });

  test(`${lang}: wallpaper game filtering, preview, zoom, reset and live refresh stay functional`, () => {
    const {context, document, window, run} = pageContext('wallpapers/index.html', lang);
    run('wallpapers/main.js');
    const select = document.querySelector('#game-filter');
    assert.equal(select.querySelector('option').textContent, translate('All games', {}, lang));
    select.value = 'Resident Evil';
    select.dispatchEvent(new window.Event('change'));
    const titles = [...document.querySelectorAll('.wallpaper-info h2')];
    assert.ok(titles.length > 0);
    assert.ok(titles.every(node => node.textContent === 'Resident Evil'));
    context.syncOptions.onUpdate({items: context.source});
    assert.equal(select.value, 'Resident Evil');
    const image = document.querySelector('[data-open]');
    image.dispatchEvent(new window.Event('click', {bubbles: true}));
    assert.equal(document.querySelector('#wallpaper-title').textContent, 'Resident Evil');
    const item = context.source.find(item => item.id === image.dataset.open);
    assert.equal(new URL(document.querySelector('#download-wallpaper').getAttribute('href')).href, new URL(item.download).href);
    assert.equal(context.location.searchParams.get('lang'), lang);
    document.querySelector('#zoom-wallpaper').dispatchEvent(new window.Event('click'));
    assert.equal(document.querySelector('#zoom-wallpaper').textContent, translate('Fit to screen', {}, lang));
    document.querySelector('#reset-filters').dispatchEvent(new window.Event('click'));
    assert.equal(select.value, 'all');
  });

  test(`${lang}: portfolio, collections, navigation and form feedback are localized`, async () => {
    const {context, document, window, run} = pageContext('index.html', lang);
    run('navigation.js');
    // main.js declares its own content binding from the localized source.
    run('main.js');
    assert.equal(document.querySelector('.menu-text').textContent, translate('Selected work', {}, lang));
    assert.equal(document.querySelectorAll('.archive-footer a').length, 0);
    assert.ok(document.querySelector('.archive-footer .archive-note'));
    assert.equal(document.querySelectorAll('.wallpaper-callout').length, 0);
    assert.equal(document.querySelectorAll('.language-switch').length, 2);
    assert.equal(document.querySelector('.faq-list summary').firstChild.textContent, translate(content.faqs[0].question, {}, lang));
    assert.equal(document.querySelectorAll('#collabs .partner-group').length,4);
    assert.equal(document.querySelectorAll('#collabs .partner-tile img').length,18);
    assert.equal(document.querySelectorAll('#collabs .partner-filters').length,0);
    assert.ok(document.querySelector('#collabs img[alt="NothingProjector"]'));
    assert.ok(document.querySelector('#collabs img[alt="IO Interactive Partner Program"]'));
    const talents = [...document.querySelectorAll('#recognition .recognition-talent')];
    assert.deepEqual(talents.map(card => card.querySelector('h4').textContent), ['Deborah Ann Woll','Sara Wijayanto']);
    assert.equal(talents[0].querySelector('.eyebrow').textContent, translate('Instagram Collaborations', {}, lang));
    assert.equal(talents[1].querySelector('.eyebrow').textContent, translate('Commissioned Artwork / May 2026', {}, lang));
    assert.deepEqual(talents.map(card => [...card.querySelectorAll('footer a')].map(link => link.getAttribute('href'))), [
      ['https://www.instagram.com/p/Dg78OEmGsGF/','https://www.instagram.com/p/DhGLjpFAOJk/','https://www.instagram.com/p/Dha027hiRIL/?img_index=1'],
      ['https://www.instagram.com/p/DX94obbTfRk/']
    ]);

    document.querySelector('.piece').dispatchEvent(new window.Event('click'));
    assert.equal(document.querySelector('#collection-title').textContent, content.folders[0].title);
    assert.match(document.querySelector('#collection-meta').textContent, lang === 'pt-BR' ? /imagens/ : /images/);
    const form = document.querySelector('#contact-form');form.reset = () => {};
    form.dispatchEvent(new window.Event('submit', {cancelable: true}));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(document.querySelector('.form-status').textContent, translate('Message sent. I’ll get back to you soon.', {}, lang));
    context.fetch = async () => {throw Error('offline');};
    form.dispatchEvent(new window.Event('submit', {cancelable: true}));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(document.querySelector('.form-status').textContent, translate('Something went wrong. Please try again, or contact me through Instagram.', {}, lang));
    assert.equal(form.querySelector('[type=submit]').disabled, false);
  });
}
