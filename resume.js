'use strict';
const cv = document.getElementById('cv');
const statusEl = document.getElementById('status');
const format = document.getElementById('format');
const printBtn = document.getElementById('print');
const reloadBtn = document.getElementById('reload');
const source = new URL('index.html', document.baseURI);
let data = null;
const all = (root, selector) => [...root.querySelectorAll(selector)];
function content(node) {
  if (!node) return '';
  const copy = node.cloneNode(true);
  copy.querySelectorAll('br').forEach(br => br.replaceWith(' '));
  return copy.textContent.replace(/\s+/g, ' ').trim();
}
const val = (root, selector) => content(root.querySelector(selector));
function url(value) {
  if (!value) return '';
  const u = new URL(value, source);
  return ['http:', 'https:', 'mailto:', 'tel:'].includes(u.protocol) ? u.href : '';
}
function parse(doc) {
  const name = val(doc, '#home h1');
  const title = val(doc, '#home .hero-copy h2');
  const jobs = all(doc, '#experience .job').map(j => ({date:val(j,'.date'),current:val(j,'.current'),title:val(j,'h3'),company:val(j,'h4'),sites:all(j,'.employer-site').map(a=>({label:content(a).replace(/\s*↗$/,''),href:url(a.getAttribute('href'))})).filter(a=>a.href),summary:val(j,'.job-body > p'),details:[...new Set(all(j,'details li').map(content).filter(Boolean))]}));
  if (!name || !title || !jobs.length) throw new Error(I18N.t('Структура портфолио изменилась: не найдены имя, специализация или опыт работы.'));
  const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
  const portfolio = url(canonical || './');
  return {name,title,portfolio,photo:url(doc.querySelector('#home .portrait img')?.getAttribute('src')),photoFallback:url(doc.querySelector('#home .portrait img')?.getAttribute('data-fallback')),
    location:val(doc,'#contact .location'),
    contacts:all(doc,'#contact .contact-info > a').map(a=>({label:val(a,'span'),text:val(a,'strong'),href:url(a.getAttribute('href'))})),
    profile:all(doc,'#about .profile-copy > p').map(content),
    metrics:all(doc,'#home .metric').map(m=>({number:val(m,'strong'),label:val(m,'span:not(.metric-no)')})),jobs,
    skills:all(doc,'#skills .competency-list > div').map(s=>({title:val(s,'b'),summary:val(s,'small')})),
    tools:all(doc,'#skills .toolbox .chips span').map(content),
    education:val(doc,'#certificates .section-head > p') || val(doc,'#about .info-box p'),
    projects:all(doc,'#portfolio .project, #digital .project').map(p=>({title:val(p,'h3'),summary:val(p,'.project-body > p'),result:val(p,'.project-bottom strong'),href:url(p.querySelector('.project-bottom a')?.getAttribute('href'))})),
    certs:all(doc,'#certificates .cert').map(c=>({title:val(c,'h3'),summary:val(c,'.cert-body p'),href:url(c.querySelector('.cert-body a')?.getAttribute('href'))}))};
}
function el(tag,text,cls){const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;}
function add(parent,tag,text,cls){const node=el(tag,text,cls);parent.append(node);return node;}
function link(parent,text,href){if(!href){parent.append(document.createTextNode(text));return;}const a=add(parent,'a',text);a.href=href;return a;}
function section(title){const s=add(cv,'section');add(s,'h2',I18N.t(title));return s;}
function render(){
  if(!data)return;const d=data, full=format.value==='full';cv.replaceChildren();
  const header=add(cv,'header',null,'cv-header');const identity=add(header,'div',null,'identity');
  add(identity,'h1',d.name);add(identity,'p',d.title,'role');
  const contacts=add(identity,'div',null,'contacts');if(d.location)add(contacts,'span',d.location);
  d.contacts.filter(c=>c.text && c.label!=='WhatsApp').forEach(c=>link(contacts,c.text,c.href));
  if(d.portfolio)link(contacts,new URL(d.portfolio).hostname,d.portfolio);
  if(d.photo){const img=add(header,'img');img.alt=d.name;img.width=90;img.height=110;if(d.photoFallback)img.addEventListener('error',()=>{img.src=d.photoFallback;},{once:true});img.src=d.photo;}
  if(d.profile.length){const s=section('Профессиональный профиль');d.profile.forEach(p=>add(s,'p',p));}
  if(d.metrics.length){const metrics=add(cv,'div',null,'metrics');d.metrics.forEach(m=>{const item=add(metrics,'div',null,'metric');add(item,'strong',m.number);add(item,'span',m.label);});}
  const work=section('Опыт работы');d.jobs.forEach(j=>{const item=add(work,'article',null,'entry');add(item,'div',j.date+(j.current?' · '+j.current:''),'date');add(item,'h3',j.title);const employer=add(item,'p',j.company,'company');j.sites.forEach(site=>{employer.append(document.createTextNode(' · '));link(employer,site.label,site.href);});if(j.summary)add(item,'p',j.summary);if(full&&j.details.length){const ul=add(item,'ul');j.details.forEach(t=>add(ul,'li',t));}});
  if(d.skills.length){const s=section('Ключевые компетенции');const list=add(s,'div',null,'skills');d.skills.forEach(x=>{const item=add(list,'div',null,'skill');add(item,'strong',x.title);add(item,'p',x.summary);});}
  if(d.tools.length)add(section('Технологии и инструменты'),'p',d.tools.join(' · '));
  if(d.projects.length){const s=section('Реализованные проекты');const list=add(s,'div',null,'projects');d.projects.forEach(p=>{const item=add(list,'article',null,'entry project');const h=add(item,'h3');link(h,p.title,p.href);if(full&&p.summary)add(item,'p',p.summary);if(p.result)add(item,'p',p.result,'result');});}
  if(d.education||d.certs.length){const s=section('Образование и сертификаты');if(d.education)add(s,'p',d.education);if(d.certs.length){const list=add(s,'ul',null,'certs');d.certs.forEach(c=>{const li=add(list,'li');link(li,c.title,c.href);if(full&&c.summary)add(li,'p',c.summary);});}}
  add(cv,'footer',I18N.t('Сформировано из портфолио')+' · '+new Intl.DateTimeFormat(I18N.locale,{dateStyle:'long'}).format(new Date()),'cv-footer');
  cv.hidden=false;document.title='CV — '+d.name;
}
async function load(){
  data=null;cv.hidden=true;printBtn.disabled=true;format.disabled=true;reloadBtn.disabled=true;statusEl.textContent=I18N.t('Загрузка актуальных данных портфолио…');statusEl.classList.remove('error');
  try{
    const response=await fetch(source,{cache:'no-store',credentials:'same-origin'});
    if(!response.ok)throw new Error('HTTP '+response.status);
    const doc=new DOMParser().parseFromString(await response.text(),'text/html');I18N.apply(doc);data=parse(doc);render();
    statusEl.textContent=I18N.t('Данные загружены с сайта:')+' '+new Date().toLocaleString(I18N.locale)+'. '+I18N.t('Для PDF выберите «Сохранить как PDF» в окне печати.');
    format.disabled=false;printBtn.disabled=false;
  }catch(error){statusEl.classList.add('error');statusEl.textContent=I18N.t('Не удалось сформировать актуальное CV.')+' '+(location.protocol==='file:'?I18N.t('Откройте портфолио на GitHub Pages или через локальный HTTP-сервер.'):I18N.t('Проверьте подключение и нажмите «Обновить данные».')+' '+error.message);}
  finally{reloadBtn.disabled=false;}
}
format.addEventListener('change',render);reloadBtn.addEventListener('click',load);
printBtn.addEventListener('click',async()=>{if(!data)return;printBtn.disabled=true;try{await Promise.all([...cv.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));await document.fonts.ready;window.print();}finally{printBtn.disabled=false;}});
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>I18N.set(b.dataset.lang)));
I18N.set(I18N.lang);
document.addEventListener('languagechange',load);
load();
