import {card} from './cards.js';
import {translate, msg} from './translation.js';
const page=document.body.dataset.page;
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const lang=$('#locale');
const saved=localStorage.getItem('hub.locale') || navigator.language;
const locale=lang.value=saved.startsWith('zh')?'zh-CN':saved.startsWith('ja')?'ja':'en';
document.documentElement.lang=locale;
lang.onchange=()=>{localStorage.setItem('hub.locale',lang.value);location.reload()};
translate(locale);
const get=async file=>{
  const response=await fetch(new URL(file,import.meta.url),{cache:'no-cache'});
  if(!response.ok)throw Error('Unavailable');
  return response.json();
};
function mark(dest){
  for(const a of $$('[data-to]')){
    if(a.dataset.to===dest)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
const hash=()=>location.hash.slice(1);
mark(page==='project'?'gallery':page);
function tabs(active){
  for(const tab of $$('[data-tab]')){
    if(tab.dataset.tab===active)tab.setAttribute('aria-current','page');
    else tab.removeAttribute('aria-current');
  }
}
if(page==='home'){
  const update=()=>{
    let dest='home';
    for(const name of ['about','process'])if(document.getElementById(name).getBoundingClientRect().top<=$('.nav').offsetHeight+18)dest=name;
    mark(dest);
  };
  const anchor=()=>{
    const wide=locale==='zh-CN' && window.innerWidth>850;
    for(const el of $$('[data-anchor]')){
      el.removeAttribute('id');
    }
    for(const el of $$(wide?'.marker':'.dm-card[data-anchor]'))el.id=el.dataset.anchor;
    if(['timeline','requirements','judging','prizes'].includes(hash()))document.getElementById(hash())?.scrollIntoView();
    update();
  };
  anchor();
  addEventListener('load',anchor);
  matchMedia('(max-width:850px)').addEventListener('change',anchor);
  addEventListener('scroll',update,{passive:true});
}
if(page==='submit'){
  // Only use a validated pair of test forms in a single private preview tab.
  const [initial, pair] = hash().split('?test=');
  const formsReady = (async () => {
    if(pair && ['app','project'].includes(initial)){
      history.replaceState(null, '', '#'+initial);
      const {testForms} = await import('./test-forms.js');
      const forms = await testForms(pair);
      if(!forms)throw Error('Unknown test form');
      return {...forms, test:true};
    }
    return get('forms.json');
  })();
  const show=()=>{
    tabs(hash());
    for(const pane of $$('.entry')){
      pane.hidden=pane.id!==hash();
      if(pane.hidden||pane.dataset.loaded)continue;
      pane.dataset.loaded='true';
      const note=document.createElement('p');
      note.className='note';note.role='status';note.textContent=msg('loading');pane.append(note);
      formsReady.then(forms=>{
        if(!forms[pane.id]){note.textContent=msg('closed');return}
        const a=document.createElement('a'),frame=document.createElement('iframe');
        a.href=forms[pane.id];a.target='_blank';a.rel='noopener';a.textContent=msg('open');
        frame.src=a.href+'?embedded=true';frame.title=pane.querySelector('h2').textContent;
        if(forms.test)note.textContent=msg('privateTest');
        else note.remove();
        pane.append(a,frame);
      }).catch(()=>note.textContent=msg('failed'));
    }
  };
  addEventListener('hashchange',show);show();
}
function project(p){
  const a=document.createElement('a');
  a.className='project-card';a.href='./projects/'+p.slug+'/';
  const img=document.createElement('img');img.src=p.cover;img.alt='';img.loading='lazy';img.onerror=()=>img.hidden=true;
  const text=document.createElement('div');
  for(const [tag,value] of [['small',p.category+' · '+p.author],['h3',p.name],['p',p.summary]]){
    const line=document.createElement(tag);line.textContent=value;text.append(line);
  }
  a.append(img,text);return a;
}
async function gallery(){
  const status=$('#status'),grid=$('#grid');
  const results=await Promise.allSettled([get('apps.json'),get('projects.json'),get(locale+'.json'),
    get('https://cardputer.cc/generated/registry.json')]);
  const [packages,projects,dict,registry]=results.map(r=>r.value);
  const names=new Set(packages);
  const apps=registry?.apps?.filter(a=>a.review?.status==='approved' && names.has(a.download?.package));
  const render=()=>{
    const type=['apps','projects'].includes(hash())?hash():'';
    tabs(type);grid.replaceChildren();
    let failed=false;
    if(type!=='projects'){
      if(!apps||!dict||!packages)failed=true;
      else for(const app of apps)grid.insertAdjacentHTML('beforeend',card(app,locale,dict));
    }
    if(type!=='apps'){
      if(!projects)failed=true;
      else for(const p of projects)grid.append(project(p));
    }
    status.textContent=failed?msg('failed'):grid.childElementCount?'':msg('empty');
  };
  const key='pi-gallery-position';
  const pos=JSON.parse(sessionStorage.getItem(key)||'null');
  const recent=pos && Date.now()-pos.at<3600000;
  if(recent && !hash() && ['apps','projects'].includes(pos.hash)){
    history.replaceState(null,'','#'+pos.hash);
  }
  render();addEventListener('hashchange',render);
  if(recent && pos.hash===hash())scrollTo(0,pos.y);
  sessionStorage.removeItem(key);
  grid.onclick=e=>{
    if(e.target.closest('a'))sessionStorage.setItem(key,JSON.stringify({hash:hash(),y:scrollY,at:Date.now()}));
  };
}
if(page==='gallery')gallery().catch(()=>$('#status').textContent=msg('failed'));
