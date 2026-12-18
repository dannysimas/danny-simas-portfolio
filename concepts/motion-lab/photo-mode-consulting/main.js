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

// Keep reel links intact for unconfigured cards, modified clicks and browsers
// without dialog support. Load local media only in response to a play request.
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
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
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
