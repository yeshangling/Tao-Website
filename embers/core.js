'use strict';
/* Support older mobile WebViews without findLastIndex, or native <dialog>. */
function lastMatching(items, test) {
  for(let i=items.length-1;i>=0;i--) if(test(items[i],i))return i;
  return -1;
}
const wxBrowser=/MicroMessenger/i.test(navigator.userAgent);
const publicPage=(()=>{
  if(!/^https?:$/.test(location.protocol))return null;
  const h=location.hostname.toLowerCase();
  if(/^(?:localhost$|127\.|10\.|169\.254\.|0\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|\[|.*\.local$|.*\.localhost$)/.test(h)||!h.includes('.'))return null;
  const here=new URL(location.pathname,location.origin);
  if(here.pathname.endsWith('/index.html'))here.pathname=here.pathname.slice(0,-10);
  return here.href;
})();
if(publicPage){
  document.querySelector('meta[property="og:url"]').content=publicPage;
  document.querySelector('meta[property="og:image"]').content=new URL('assets/share.jpg',publicPage).href;
}
if(wxBrowser)document.documentElement.classList.add('in-chat');
for(const el of document.querySelectorAll('dialog')){
  if(el.showModal)continue;
  el.classList.add('legacy-sheet');
  el.setAttribute('role','dialog');
  el.setAttribute('aria-modal','true');
  el.setAttribute('tabindex','-1');
  if(!('open' in el))Object.defineProperty(el,'open',{get(){return this.hasAttribute('open')}});
  let trigger=null;
  el.showModal=()=>{
    if(el.open)return;
    trigger=document.activeElement;
    el.setAttribute('open','');
    document.body.classList.add('sheet-visible');
    el.style.zIndex=String(9200+document.querySelectorAll('dialog[open]').length);
    el.focus();
  };
  el.close=()=>{
    if(!el.open)return;
    el.removeAttribute('open');
    if(!document.querySelector('dialog[open]'))document.body.classList.remove('sheet-visible');
    if(trigger)trigger.focus({preventScroll:true});
    el.dispatchEvent(new Event('close'));
  };
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape'&&el.open&&el.contains(document.activeElement)){ev.stopImmediatePropagation();el.close()}
  });
}
