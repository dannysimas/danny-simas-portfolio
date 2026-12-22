import photomodes from './photomodes-data.js';
import {language, t} from './i18n.js';
const list=document.querySelector('#photomode-list');
function element(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=t(text);return el}
function safeUrl(value){if(!value)return null;try{const url=new URL(value,location.href);return ['http:','https:'].includes(url.protocol)?url:null}catch{return null}}
function configureDownload(link,url,mode){link.href=url.href;link.setAttribute('aria-label',t('Download {game} photomode',{game:mode.game}));if(url.origin===location.origin){link.download=mode.fileName||''}else{link.target='_blank';link.rel='noopener noreferrer'}}
const releaseDate = new Intl.DateTimeFormat(language === 'pt-BR' ? 'pt-BR' : 'en-US', {
  year: 'numeric', month: language === 'pt-BR' ? '2-digit' : 'short', day: '2-digit', timeZone: 'UTC'
});

function releaseDetails(mode) {
  const meta = element('dl', 'photomode-meta');
  function add(label, value) {
    const group = element('div');
    const field = element('dd');
    field.append(value);
    group.append(element('dt', '', label), field);
    meta.append(group);
  }
  function date(iso) {
    const time = element('time');
    time.setAttribute('datetime', iso);
    time.textContent = releaseDate.format(new Date(iso));
    return time;
  }
  add('Version', mode.version);
  add('Uploaded', date(mode.uploaded));
  add('Last updated', date(mode.updated ?? mode.uploaded));
  return meta;
}

if(list){
  photomodes.forEach((mode,index)=>{
    const number=String(index+1).padStart(2,'0');
    const article=element('article','photomode-card reveal');article.id='photomode-'+mode.id;article.setAttribute('aria-labelledby',article.id+'-title');
    const download=safeUrl(mode.downloadUrl);
    const visual=element(download?'a':'div','photomode-visual');if(download){visual.classList.add('photomode-cover-link');configureDownload(visual,download,mode)}else{visual.setAttribute('aria-hidden','true')}
    const preview=safeUrl(mode.preview);
    if(preview){visual.classList.add('photomode-cover');const img=element('img');img.src=preview.href;img.alt='';img.width=600;img.height=900;img.loading='lazy';img.decoding='async';visual.append(img)}
    else{visual.classList.add('photomode-abstract');visual.append(element('span','photomode-number',number),element('span','photomode-reticle'),element('span','photomode-visual-label','PM / '+number),element('span','photomode-visual-caption','DANNY SIMAS / PHOTOMODES'));}
    if(download){
      const overlay=element('span','photomode-cover-overlay'),label=element('span','photomode-cover-cta'),surface=element('span','photomode-cover-surface'),heading=element('span','photomode-cover-title','DOWNLOAD');overlay.setAttribute('aria-hidden','true');
      const icon=document.createElementNS('http://www.w3.org/2000/svg','svg'),arrow=document.createElementNS('http://www.w3.org/2000/svg','path');icon.setAttribute('viewBox','0 0 48 48');icon.setAttribute('aria-hidden','true');arrow.setAttribute('d','M24 8v30M10 24l14 14 14-14');icon.append(arrow);heading.append(icon);
      surface.append(element('span','photomode-cover-eyebrow','FREE PHOTOMODE'),heading,element('span','photomode-cover-detail','READ THE README'));label.append(surface);overlay.append(label);visual.append(overlay);
    }
    const body=element('div','photomode-card-body');body.append(element('p','eyebrow','CUSTOM PHOTOMODE'));
    const title=element('h3');title.id=article.id+'-title';title.setAttribute('aria-label',mode.game);
    (mode.lines||[mode.game]).forEach(line=>title.append(element('span','',line)));body.append(title);
    if(download && mode.version && mode.uploaded)body.append(releaseDetails(mode));
    if(download){
      const link=element('a','photomode-download','Download photomode');configureDownload(link,download,mode);
      const icon=element('span','','\u2193');icon.setAttribute('aria-hidden','true');link.append(icon);body.append(link);
    }else{
      const pending=element('p','photomode-pending');const dot=element('span','');dot.setAttribute('aria-hidden','true');pending.append(dot,document.createTextNode(t('Download coming soon')));body.append(pending);
    }
    if(mode.platform||mode.compatibility||mode.requirements?.length||mode.installation?.length){
      const details=element('details','photomode-setup'),summary=element('summary','','Setup & compatibility'),content=element('div','photomode-setup-content');
      const icon=element('span','','+');icon.setAttribute('aria-hidden','true');summary.append(icon);details.append(summary);
      if(mode.platform || mode.compatibility){
        content.append(element('h4', '', 'Compatibility'));
        if(mode.platform)content.append(element('p', 'photomode-platform', [mode.platform, mode.build].filter(Boolean).map(value => t(value)).join(' · ')));
        if(mode.compatibility)content.append(element('p', '', mode.compatibility));
      }
      if(mode.requirements?.length){content.append(element('h4','','Requirements'));const requirements=element('ul');mode.requirements.forEach(line=>requirements.append(element('li','',line)));content.append(requirements)}
      for(const resource of mode.resourceLinks||[]){const url=safeUrl(resource.url);if(url){const link=element('a','photomode-resource',resource.label);link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';content.append(link)}}
      if(mode.installation?.length){content.append(element('h4','','Installation'));const steps=element('ol');mode.installation.forEach(line=>steps.append(element('li','',line)));content.append(steps)}
      if(mode.controls){content.append(element('h4','','Quick controls'),element('p','',mode.controls))}
      content.append(element('p','photomode-readme-note','Details from the included README. Read the full file before installing.'));
      details.append(content);body.append(details);
    }
    const discussion=element('a','photomode-discussion-link','Questions & comments');discussion.href='#photomode-discussion';discussion.dataset.discussionGame=mode.id;body.append(discussion);
    article.append(visual,body);list.append(article);
  });
}
