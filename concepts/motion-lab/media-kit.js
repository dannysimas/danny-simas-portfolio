import snapshot from './media-kit-snapshot.json';
import {validateMediaKit} from './media-kit-data.mjs';
import {language} from './i18n.js';

const dashboard = document.querySelector('#media-kit-stats');
if (dashboard) {
  const locale = language === 'pt-BR' ? 'pt-BR' : 'en-US';
  const compact = new Intl.NumberFormat(locale,{notation:'compact',maximumFractionDigits:1});
  const percent = new Intl.NumberFormat(locale,{maximumFractionDigits:1,style:'percent'});
  const date = new Intl.DateTimeFormat(locale,{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const regionNames = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames([locale],{type:'region'}) : null;
  const textPercent = num => percent.format(num/100);
  let lastDate = '';
  function render(data) {
    const v = validateMediaKit(data);
    if (!v || v.asOf < lastDate) return;
    lastDate = v.asOf;
    for (const el of dashboard.querySelectorAll('[data-kit-number]')) el.textContent=compact.format(v[el.dataset.kitNumber]);
    for (const el of dashboard.querySelectorAll('[data-kit-percent]')) el.textContent=textPercent(v[el.dataset.kitPercent]);
    dashboard.querySelector('[data-kit-age]').textContent=v.topAge;
    const el=dashboard.querySelector('[data-kit-date]');
    el.dateTime=v.asOf;
    el.textContent=date.format(new Date(v.asOf+'T00:00:00Z'));
    dashboard.querySelector('[data-kit-gender-bar]').style.setProperty('--share',v.maleShare+'%');
    const max = Math.max(1,...v.countries.map(c=>c.share));
    const list=dashboard.querySelector('[data-kit-countries]');
    const rows=v.countries.map(({code,share})=>{
      const li=document.createElement('li'),label=document.createElement('div'),name=document.createElement('span'),amount=document.createElement('strong'),track=document.createElement('div'),bar=document.createElement('i');
      label.className='kit-country-label';
      name.textContent=regionNames?.of(code)||code;
      amount.textContent=textPercent(share);
      label.append(name,amount);
      track.className='kit-country-track';
      track.setAttribute('aria-hidden','true');
      bar.style.setProperty('--share',(share/max*100)+'%');
      track.append(bar);li.append(label,track);return li;
    });
    list.replaceChildren(...rows);
  }
  // Render the last verified snapshot immediately. The public feed is optional;
  // missing or older data can never replace this snapshot with false values.
  render(snapshot);
  fetch('/api/media-kit',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(8000)})
    .then(res=>res.ok?res.json():null).then(data=>{if(data)render(data);}).catch(()=>{});
}
