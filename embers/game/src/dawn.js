// Visual layer. A reward has already been committed when any of these run.
// No presentation callback is allowed to grant stats or consume an input.
globalThis.Dawn=(()=>{
 'use strict'
 const moving=()=>document.body.classList.contains('motion')&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 const id=s=>document.getElementById(s)
 const short=()=>!moving()||document.body.classList.contains('haste')
 const dial='<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" aria-hidden="true"><circle r="79" stroke-width=".6"/><circle r="85" stroke-width="1.4" stroke-dasharray="63 26.01"/><circle r="76" stroke-width="2" stroke-dasharray=".45 4.525"/>'+
  Array.from({length:12},(_,i)=>'<g transform="rotate('+i*30+')"><path d="'+(i%3?'M-2-85L0-91 2-85 0-81Z':'M-3-84L0-98 3-84 0-72Z')+'" fill="currentColor" stroke="none"/></g>').join('')+'</svg>'
 const tint={赤焰:'#ff965e',铁壁:'#84bfe7',荆棘:'#7ed3ab',流金:'#f7c65c',星雷:'#a0aeff',远行:'#7ddccc',破阵:'#eb986e',剑诀:'#f7db98',余烬:'#e89b85',时轮:'#deb0eb',逐猎:'#edc48a'}
 let fx=null,expiry=0,lvShown=null
 function clear(){
  clearTimeout(expiry)
  if(fx){fx.remove();fx=null}
 }
 function ring(container,ink,delay=0){
  if(short()||!container)return
  const span=document.createElement('span')
  span.className='sunPulse'
  span.style.setProperty('--accent',ink)
  span.setAttribute('aria-hidden','true')
  span.innerHTML=dial
  container.append(span)
  const a=span.animate([
   {opacity:0,transform:'scale(.52) rotate(-26deg)'},
   {opacity:.85,offset:.23,transform:'scale(.93) rotate(-5deg)'},
   {opacity:0,transform:'scale(1.25) rotate(12deg)'}
  ],{duration:680,delay,easing:'cubic-bezier(.18,.64,.32,1)',fill:'both'})
  a.onfinish=a.oncancel=()=>span.remove()
 }
 function hit(selector,ink='#ffd493'){
  const el=document.querySelector(selector)
  if(!el||short())return
  el.animate([{boxShadow:'none'},{boxShadow:'inset 0 0 0 1px '+ink+', inset 0 0 16px '+ink+'44',offset:.23},{boxShadow:'none'}],{duration:700,easing:'ease-out'})
  const pic=el.querySelector('.pic')
  pic?.animate([{transform:'scale(.72)'},{transform:'scale(1.16)',offset:.32},{transform:'scale(1)'}],{duration:370,easing:'ease-out'})
 }
 // Benefits listed here are intrinsic equipment stat changes. Passives with
 // conditions (e.g. gold thresholds) are shown separately without guessing.
 function diff(item,prev){
  return [['atk','攻击'],['def','防御'],['maxHp','生命上限']].flatMap(([key,name])=>{
   const n=(item.stats[key]||0)-(prev?.stats[key]||0)
   return n?[name+' '+(n>0?'+':'')+n]:[]
  }).join('　')
 }
 function divineWords(item,set){
  const count=set?.count,bonuses=set?.bonuses
  if(!Number.isInteger(count)||count<1||count>4||!Array.isArray(bonuses)){
   return item.active?.name?'<small>主动技「'+item.active.name+'」</small>':''
  }
  const bonus=bonuses.find(b=>b.need>=count),lit=bonus?.need===count
  const marks=Array.from({length:4},(_,i)=>'<i'+(i<count?' class="lit"':'')+'></i>').join('')
  const track='<div class="divineCount"><div aria-hidden="true">'+marks+'</div>'+set.name+'套装　'+count+' / 4 件</div>'
  if(!bonus)return track
  const status=lit?'已激活「'+bonus.name+'」':'再凑 '+(bonus.need-count)+' 件就能激活「'+bonus.name+'」'
  return track+'<small class="divineBonus'+(lit?' active':'')+'"><strong>'+status+'</strong> '+bonus.desc+'</small>'
 }
 function forge(item,prev,icon,smith,set=null){
  clear()
  const evolved=item.tier>0&&item.level===1,ultimate=item.tier===2,divine=item.tier===3
  const plus=diff(item,prev)
  const copy=divine?'':ultimate?'主动技「'+item.active.name+'」':evolved?'被动 · '+item.passive:plus
  const selector=smith?'#dialog [data-go="arm-'+item.slot+'"]':'#shell [data-go="bag-'+item.slot+'"]'
  const compact=short()
  if(!evolved||(compact&&!divine)){
   hit(selector)
   Flare.reward(evolved?'unlock':'forge',item.name+'　'+item.grade,copy,icon(item))
   return
  }
  Flare.clear()
  fx=document.createElement('div')
  fx.setAttribute('role','status')
  fx.className='smithLight'+(divine?' divineSteel'+(compact?' divineStill':''):ultimate?' finalSteel':'')
  if(divine&&set?.id){
   fx.style.setProperty('--iron',set.color)
   fx.style.setProperty('--steelHue',[0,215,59,124,258,96][set.id]+'deg')
   fx.classList.add('attuned')
  }
  const old=prev&&!compact?icon(prev):'',stamp=divine?'神装进化':ultimate?'终极进化':'高级进化'
  const words='<div class="ironWords"><span>'+stamp+'</span><b>'+item.name+'</b>'+(plus||!divine?'<em>'+plus+'</em>':'')+
    (divine?divineWords(item,set):'<small>'+copy+'</small>')+'</div>'
  if(compact){
   fx.innerHTML='<div class="divineNotice">'+icon(item)+words+'</div>'
  }else{
   const sparks=Array.from({length:13},(_,i)=>{
    const theta=(i/12)*Math.PI,dx=Math.cos(theta)*(63+i*17%43),dy=-Math.sin(theta)*(.46+(i%5)*.12)*110
    return '<i style="--dx:'+dx.toFixed(1)+'px;--dy:'+dy.toFixed(1)+'px;--spin:'+(-i*15)+'deg"></i>'
   }).join('')
   fx.innerHTML='<div class="forgeSilk"><div class="ironSeal">'+dial+'<span class="oldIron">'+old+'</span><span class="newIron">'+icon(item)+'</span><div class="smithSparks">'+sparks+'</div></div>'+
    words+'</div>'
  }
  document.body.append(fx)
  Sound.play(divine||ultimate?'ascend':'temper')
  const current=fx
  const hold=divine?(compact?(document.body.classList.contains('haste')?1420:2560):3000):ultimate?2200:1790
  expiry=setTimeout(()=>{if(current===fx){clear();hit(selector,divine?set?.color||'#a9ffe2':undefined)}},hold)
 }
 function reveal(kind,player=null,refresh=false){
  clear()
  if(['imprint','treasure','vault','reveal','battle','duel','chest'].includes(kind))Flare.clear()
  if(kind==='level'){
   const ticket=player.lv+'-'+player.pending
   if(!refresh&&lvShown!==ticket){Flare.clear();Sound.play('reward-level');lvShown=ticket}
  }else lvShown=null
  if(short())return
  const dialog=id('dialog')
  if(kind==='level'||kind==='imprint'){
   const spot=dialog.querySelector('.dawnBanner')
   if(spot&&!refresh){
    ring(spot,'#ffcc78',80)
    spot.classList.add('newLight')
   }
  }
  const choices=dialog.querySelectorAll('.giftPick,.imprint,.kitPath')
  choices.forEach((el,i)=>{
   // Only paint the ornament. Cards never move underneath a click.
   const pic=el.querySelector('.pic')
   pic?.animate([{opacity:.65,transform:'scale(.78)'},{opacity:1,transform:'scale(1.07)',offset:.53},{opacity:1,transform:'none'}],
    {duration:335,delay:48*i,fill:'backwards',easing:'ease-out'})
  })
 }
 function gifts(choices,pic,link){
  return '<div class="giftChoices">'+choices.map((t,i)=>{
   const tier=t.level+1
   return '<button class="giftPick'+(t.links.length?' harmonize':'')+'" data-go="learn-'+t.id+'" style="--gem:'+(tint[t.school]||'#e9c18a')+'">'+
    '<span class="giftTop"><kbd>'+(i+1)+'</kbd>'+t.school+'</span><span class="giftSigil">'+dial+pic(t)+'</span>'+
    '<b>'+t.name+'</b><span class="giftEffect">'+t.desc+'</span>'+link(t)+
    '<span class="giftLearn">'+(t.level?'提升至 '+tier+' 级':t.max===1?'领悟':'领悟　1 / '+t.max)+'</span></button>'
  }).join('')+'</div>'
 }
 function header(kind,title,sub=''){
  return '<span class="dawnBanner '+kind+'"><span>'+title+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</span>'
 }
 document.addEventListener('keydown',clear,true)
 document.addEventListener('pointerdown',clear,{passive:true,capture:true})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()})
 return {clear,forge,gifts,hit,reveal,header,diff}
})()
