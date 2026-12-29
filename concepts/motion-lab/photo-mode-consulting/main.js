import '../navigation.js';
import {t} from '../i18n.js';
import '../analytics.js';
import '../graphic-details.js';
import content from '../content.js';
import {socialIcons} from '../social-icons.js';

for (const group of document.querySelectorAll('.social-links')) {
  for (const [name, url] of content.socials) {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', name);
    link.title = name;
    link.innerHTML = socialIcons[name];
    group.append(link);
  }
}

const menu = document.querySelector('#site-menu');
const trigger = document.querySelector('#menu-toggle');
trigger.addEventListener('click', () => {
  menu.showModal();
  document.body.classList.add('modal-open');
});
document.querySelector('#close-menu').addEventListener('click', () => menu.close());
menu.addEventListener('close', () => {
  document.body.classList.remove('modal-open');
  trigger.focus({preventScroll: true});
});
menu.querySelectorAll('nav a').forEach(link => link.addEventListener('click', () => menu.close()));

// Keep the original link for modified clicks and browsers without JavaScript.
function isPlainClick(event) {
  return !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
}

// Only contact YouTube after the visitor chooses to play the walkthrough.
for (const panel of document.querySelectorAll('.inline-player')) {
  const cover = panel.closest('.prototype').querySelector('.prototype-frame');
  const link = cover.querySelector('.walkthrough');
  if (link.dataset.video) continue;
  const source = new URL(link.href);
  const id = source.searchParams.get('v');
  if (source.origin !== 'https://www.youtube.com' || !/^[\w-]{11}$/.test(id)) continue;

  const game = cover.querySelector('h2').textContent;
  const label = t('Play video for {game}', {game});
  link.setAttribute('aria-label', label);
  panel.querySelector('a').href = link.href;
  link.addEventListener('click', event => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    const video = document.createElement('iframe');
    video.title = label;
    video.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    video.referrerPolicy = 'strict-origin-when-cross-origin';
    video.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&start=0`;
    cover.hidden = true;
    panel.hidden = false;
    panel.prepend(video);
    video.focus({preventScroll: true});
  });
  panel.querySelector('button').addEventListener('click', () => {
    panel.querySelector('iframe').remove();
    panel.hidden = true;
    cover.hidden = false;
    link.focus({preventScroll: true});
  });
}

// Local videos use the existing dialog.
const player = document.querySelector('#prototype-player');
if (typeof player.showModal === 'function') {
  const fallback = player.querySelector('a');
  for (const link of document.querySelectorAll('.walkthrough[data-video]')) {
    const source = link.dataset.video.trim();
    if (!source) continue;
    const frame = link.closest('.prototype-frame');
    const game = frame.querySelector('h2').textContent;
    const label = t('Play video for {game}', {game});
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-label', label);
    link.addEventListener('click', event => {
      if (!isPlainClick(event)) return;
      event.preventDefault();
      player.querySelector('h2').textContent = game;
      fallback.href = link.href;
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.setAttribute('aria-label', label);
      const still = frame.querySelector('img');
      if (still) video.poster = still.src;
      video.src = source;
      fallback.before(video);
      player.showModal();
      document.body.classList.add('modal-open');
      // If the browser declines playback, the native controls remain available.
      video.play().catch(() => {});
    });
  }
  player.querySelector('button').addEventListener('click', () => player.close());
  player.addEventListener('close', () => {
    const video = player.querySelector('video');
    if (!video) return;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
    document.body.classList.remove('modal-open');
  });
}

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const updateMotion = () => document.body.classList.toggle('reduced', motion.matches);
motion.addEventListener('change', updateMotion);
updateMotion();

const header = document.querySelector('header');
const updateHeader = () => header.classList.toggle('scrolled', scrollY > 40);
window.addEventListener('scroll', updateHeader, {passive: true});
updateHeader();

// The two presets also work without JavaScript. Enable fine control once the
// sliders are connected, keeping each mode’s adjustments when switching views.
const study = document.querySelector('.framing-study');
const controls = study.querySelector('.camera-controls');
for (const slider of controls.querySelectorAll('input')) {
  const update = () => study.style.setProperty('--' + slider.name, slider.value);
  slider.addEventListener('input', update);
  update();
}
controls.hidden = false;

// Reveal studio content just once as it enters the viewport. Keep content
// readable if observers are unavailable, and immediately expose focused items.
if (!motion.matches && 'IntersectionObserver' in window) {
  const groups = [
    ['.studio-press', 0],
    ['.prototype', 120],
    ['.review > .eyebrow, .review > .studio-columns > div', 0],
    ['.review-steps li', 90],
    ['.sample-heading, .framing-study, .sample-notes', 80],
    ['.design-support', 0],
    ['.evidence > .eyebrow, .evidence .studio-columns > div', 100],
    ['.bio > *, .studio-contact > *', 80],
  ];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('studio-revealed');
      observer.unobserve(entry.target);
    }
  }, {threshold: .03, rootMargin: '0px 0px -3% 0px'});
  const targets = [];
  for (const [selector, stagger] of groups) {
    document.querySelectorAll(selector).forEach((element, index) => {
      element.style.setProperty('--studio-delay', Math.min(index * stagger, 240) + 'ms');
      element.classList.add('studio-motion-target');
      targets.push(element);
      observer.observe(element);
    });
  }
  motion.addEventListener('change', () => {
    if (!motion.matches) return;
    observer.disconnect();
    targets.forEach(element => element.classList.add('studio-revealed'));
  });
}
