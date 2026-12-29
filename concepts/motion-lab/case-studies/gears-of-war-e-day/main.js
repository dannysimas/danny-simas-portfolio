import '../../navigation.js';
import '../../analytics.js';
import '../../i18n.js';
import content from '../../content.js';
import {socialIcons} from '../../social-icons.js';
for (const group of document.querySelectorAll('.social-links')) {
  for (const [name, url] of content.socials) {
    const link = document.createElement('a');
    link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', name); link.title = name;
    link.innerHTML = socialIcons[name]; group.append(link);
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
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const updateMotion = () => document.body.classList.toggle('reduced', motion.matches);
updateMotion();
motion.addEventListener('change', updateMotion);
