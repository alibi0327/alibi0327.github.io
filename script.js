const projectCases = {
  1:{title:'Презентация проектов на уровне государственных органов',text:'Подготовка и защита крупных образовательных и технологических инициатив для государственных заказчиков и руководителей.',items:[['Роль','Подготовка проекта и презентация решения'],['Фокус','Ценность, техническая концепция и реализация'],['Коммуникации','Государственные заказчики и руководители'],['Результат','Понятное представление сложного проекта для принятия решения']]},
  2:{title:'Оснащение 24 «Комфортных школ»',text:'Комплексное сопровождение проекта оснащения современных образовательных учреждений.',items:[['Масштаб','24 школы'],['Контур','Мебель, IT, интерактивное оборудование, STEM'],['Управление','Поставки, подрядчики, сроки и внедрение'],['Результат','Комплексное оснащение объектов']]},
  3:{title:'Оснащение учебных кабинетов',text:'Проектирование и внедрение компьютерных классов, серверного и мультимедийного оборудования.',items:[['Масштаб','100+ кабинетов'],['Этапы','Подбор → поставка → монтаж → настройка'],['Фокус','Работоспособность инфраструктуры'],['Результат','Готовые к эксплуатации учебные пространства']]},
  4:{title:'Внедрение STEM-лабораторий',text:'Оснащение и запуск образовательных пространств для робототехники, программирования и инженерных дисциплин.',items:[['Направления','Robotics, Arduino, STEM'],['Формат','Оборудование + внедрение'],['Пользователи','Преподаватели и учащиеся'],['Результат','Запущенная образовательная среда']]},
  5:{title:'Консалтинг образовательных организаций',text:'От задачи заказчика до технического решения и сопровождения закупки.',items:[['Фокус','Технические решения'],['Работа','Подбор оборудования и консультации'],['Сегмент','Образовательные организации / B2G'],['Результат','Обоснованное и реализуемое решение']]},
  6:{title:'Инженерные проекты',text:'Техническое сопровождение внедрения оборудования на объекте.',items:[['Этапы','Монтаж, настройка, пусконаладка'],['Контроль','Качество и готовность системы'],['Команда','Инженеры и монтажные специалисты'],['Результат','Сдача работоспособного решения заказчику']]}
};
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement, theme=$('#theme'), menu=$('#menu'), nav=$('#main-nav');
function syncTheme(){const light=root.dataset.theme==='light';theme.textContent=light?'☾':'☼';theme.setAttribute('aria-label',I18N.t(light?'Включить тёмную тему':'Включить светлую тему'));theme.title=theme.getAttribute('aria-label');$('meta[name="theme-color"]').content=light?'#f8f7f3':'#0e141c';}
syncTheme();theme.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';try{localStorage.setItem('alibi-theme',root.dataset.theme)}catch(e){}syncTheme()});
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label',I18N.t('Открыть меню'));menu.textContent='☰'}
menu.addEventListener('click',()=>{if(nav.classList.contains('open'))closeMenu();else{nav.classList.add('open');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label',I18N.t('Закрыть меню'));menu.textContent='×'}});$$('#main-nav a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}});document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu()});
const sections=$$('main>section[id]'), links=$$('#main-nav a'), progress=$('#progress'), topBtn=$('#toTop');let queued=false, activeView='';
function updateScroll(){queued=false;const scroll=window.scrollY,max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?Math.min(100,scroll/max*100):0)+'%';topBtn.classList.toggle('show',scroll>400)}
function queueScroll(){if(!queued){queued=true;requestAnimationFrame(updateScroll)}}
window.addEventListener('scroll',queueScroll,{passive:true});window.addEventListener('resize',queueScroll);
const groups={home:['home','about'],experience:['experience'],portfolio:['portfolio','digital'],skills:['skills','certificates'],contact:['contact']};
function groupOf(id){return Object.keys(groups).find(k=>groups[k].includes(id))||'home'}
function showView(id,moveFocus=false){
 const target=sections.find(s=>s.id===id)||sections[0], group=groupOf(target.id), changed=activeView!==group;
 activeView=group;
 for(const s of sections){s.hidden=!groups[group].includes(s.id);s.classList.remove('view-enter');if(changed&&!s.hidden)s.classList.add('view-enter')}
 for(const a of links){if(a.dataset.view===group)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 closeMenu();
 if(moveFocus){target.setAttribute('tabindex','-1');target.focus({preventScroll:true})}
 if(target.id===group)window.scrollTo({top:0,behavior:'instant'});else target.scrollIntoView({block:'start',behavior:'instant'});
 queueScroll();
}
root.classList.add('minimal-ready');
showView(location.hash.slice(1));window.addEventListener('hashchange',()=>showView(location.hash.slice(1),true));
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.hash.slice(1);if(!sections.some(s=>s.id===id))return;e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);showView(id,true)});
window.addEventListener('popstate',()=>showView(location.hash.slice(1),true));
topBtn.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
const filters=$$('.filters button'), cards=$$('#portfolio .project');filters.forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.filter;filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));let n=0;cards.forEach(c=>{const visible=f==='all'||c.dataset.category===f;c.hidden=!visible;if(visible){n++;c.classList.remove('reveal');requestAnimationFrame(()=>c.classList.add('reveal'))}});$('#filter-count').textContent=I18N.count(n,cards.length);queueScroll()}));$('#filter-count').textContent=I18N.count(cards.length,cards.length);
const modal=$('#projectModal');let lastTrigger;$$('.project-more').forEach(b=>b.addEventListener('click',()=>{const d=projectCases[b.dataset.project];if(!d)return;lastTrigger=b;$('#modalTitle').textContent=I18N.t(d.title);$('#modalText').textContent=I18N.t(d.text);const grid=$('#modalGrid');grid.replaceChildren();d.items.forEach(([key,value])=>{const row=document.createElement('div'),k=document.createElement('b'),v=document.createElement('span');k.textContent=I18N.t(key);v.textContent=I18N.t(value);row.append(k,v);grid.append(row)});modal.showModal();document.body.style.overflow='hidden';$('#modalClose').focus()}));$('#modalClose').addEventListener('click',()=>modal.close());modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});modal.addEventListener('close',()=>{document.body.style.overflow='';lastTrigger?.focus()});

const form = $('#contact-form'), send = $('#send-message'), formStatus = $('#form-status');
function syncFormLanguage(){form.elements._subject.value=I18N.t('Сообщение с портфолио');form.elements._next.value=new URL('thanks.html?lang='+I18N.lang, 'https://alibi0327.github.io/').href;}
function syncLanguage(){syncTheme();menu.setAttribute('aria-label',I18N.t(nav.classList.contains('open')?'Закрыть меню':'Открыть меню'));$('#filter-count').textContent=I18N.count(cards.filter(c=>!c.hidden).length,cards.length);syncFormLanguage();if(modal.open)modal.close();}
document.addEventListener('languagechange',syncLanguage);
$$('[data-lang]').forEach(b=>b.addEventListener('click',()=>I18N.set(b.dataset.lang)));
I18N.set(I18N.lang);
form.addEventListener('submit',()=>{syncFormLanguage();send.disabled=true;formStatus.hidden=false;formStatus.textContent=I18N.t('Отправка…');});
window.addEventListener('pageshow',()=>{send.disabled=false;formStatus.hidden=true;});
