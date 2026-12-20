// 标题、信匣与终幕只读远征状态，结算由主游戏负责。
globalThis.createCinema=({get,action,resume})=>{
 const stage=document.getElementById('cinema'),shell=document.getElementById('shell')
 const ic=Crest.icon,S=Sound,L=Lore,roman=['Ⅰ','Ⅱ','Ⅲ','Ⅳ']
 const ctl=(cmd,html,label='',cls='')=>'<button type="button" data-film="'+cmd+'" class="'+cls+'"'+(label?' aria-label="'+label+'" title="'+label+'"':'')+'>'+html+'</button>'
 const digits=i=>String(i).padStart(2,'0')
 const image=(name,cls='')=>'<div class="sceneArt '+name+' '+cls+'" aria-hidden="true"></div>'
 const motes='<div aria-hidden="true" class="fireDust">'+Array.from({length:17},(_,i)=>'<i style="left:'+((i*173)%101)+'%;bottom:'+((i*89)%59-8)+'%;--flight:'+(7+i%11)+'s;--drift:'+(i%5*2-2)+'vw;--lag:-'+(i*2.33%13).toFixed(1)+'s"></i>').join('')+'</div>'
 const compass='<svg class="sunDial" aria-hidden="true" viewBox="-130 -130 260 260" fill="none" stroke="currentColor"><circle r="98" stroke-width=".6"/><circle r="93" stroke-dasharray=".4 4.47" stroke-width="4"/><circle r="89" stroke-width=".4"/><circle r="104" stroke-width=".6" stroke-dasharray="61 20.68" stroke-dashoffset="30.5"/>'+Array.from({length:8},(_,i)=>'<g transform="rotate('+(45*i)+')"><path d="M0-86L3.5-98L0-117L-3.5-98Z" stroke-width=".75"/><path fill="currentColor" stroke="none" d="M0-90L1.5-98L0-109L-1.5-98Z"/><circle cy="-123" r=".9"/></g>').join('')+'</svg>'
 const emblem='<div class="titleSeal">'+compass+'<h1 aria-label="烬塔"></h1></div><div class="titleSub"><i></i>长夜余火<i></i></div>'
 const ambient=()=>S.scene('title')
 let mode='',list=[],page=0,done=null,timer=0,auto=false,selected=0,ending=-1,review=false
 const active=()=>!stage.hidden
 function open(name,markup){
  clearTimeout(timer);mode=name
  shell.inert=true;stage.inert=false;stage.className=name;stage.hidden=false
  document.body.classList.add('showingFilm')
  stage.innerHTML=markup;stage.focus({preventScroll:true})
 }
 function close(){
  clearTimeout(timer);mode='';stage.hidden=true;stage.inert=false;stage.replaceChildren()
  document.body.classList.remove('showingFilm');shell.inert=false
 }
 const menuButtons=()=>[...stage.querySelectorAll('.filmPick:not(:disabled)')]
 function highlight(n,focus=false){
  const items=menuButtons()
  if(!items.length)return
  selected=(n+items.length)%items.length
  items.forEach((el,i)=>el.classList.toggle('current',i===selected))
  if(focus)items[selected].focus({preventScroll:true})
 }
 function title(n=0){
  const {run,opts,meta,level,difficulty,conflict}=get()
  const start=run.fresh&&!opts.prologue
  const saved=run.result||run.fresh?'余火营地　·　训练 '+level+' 阶':difficulty+'　·　第 '+digits(run.f)+' 层　·　Lv. '+run.p.lv
  const item=(key,icon,text)=>ctl(key,'<i></i>'+ic(icon)+'<span>'+text+'</span><i></i>','','filmPick')
  open('front',image('cover')+'<div class="frontShade"></div>'+motes+'<div class="frontBody">'+emblem+
    '<div class="titleMenu">'+item('begin',start?'play':'continue',start?'开始游戏':'继续游戏')+
    item('settings','settings','游戏设置')+item('gallery','gallery','余火画廊')+'</div>'+
    (start?'':'<div class="saveLine">'+ic('feather')+saved+'</div>')+'</div>'+
    '<div class="frontFoot"><span>VER. 4.0.5　深渊回响</span><i></i><span>'+(conflict?'存档写入已暂停':meta.wins?'结局　'+meta.endings.length+' / 4':'长夜第七年')+'</span></div>'+
    '<div class="filmTools">'+ctl('mute',ic(opts.mute?'mute':'sound'),opts.mute?'打开声音':'静音')+ctl('full',ic('full'),'切换全屏')+'</div>')
  highlight(n);ambient()
 }
 function gallery(){
  const {meta}=get()
  const cards=L.endings.map(([name],i)=>{
   const available=meta.endings.includes(i)
   const condition=['在塔顶作出选择','在塔顶作出选择','记名 7 次','记名、逐火各 4 次，收集 8 件遗物'][i]
   return '<button class="filmPick archiveItem" data-film="end'+i+'" '+(available?'':'disabled')+'>'+
    (available?image('z'+(i+5)):'')+'<b>'+roman[i]+'</b><span>'+(available?name:'封存的来信')+
    '<small>'+(available?'重温终幕':condition)+'</small></span>'+ic(available?'play':'ring')+'</button>'
  }).join('')
  open('archive',image('cover')+'<section class="archiveBody"><div class="archiveHead">'+ctl('back',ic('back')+'标题')+'<h2>余火画廊</h2><em>结局　'+meta.endings.length+' / 4</em></div><div class="archiveGrid">'+
    ctl('intro',image('courier')+'<span><small>序章</small>'+L.intro.title+'</span>'+ic('play'),'重温序章','archiveItem filmPick')+
    '<div class="archiveEnds">'+cards+'</div></div></section>')
  highlight(0);ambient()
 }
 // 叙述人、画面、台词、音效。每段独立计时，手动翻页从当前句重新计时。
 const opening=[
  ['z4','长夜第七年',L.opening[0],'knock'],
  ['z4','两短，一长',L.opening[1],'page'],
  ['courier','阿翎',L.opening[2],'seal'],
  ['courier','阿翎',L.opening[3]],
  ['z4','信封里',L.opening[4],'page'],
  ['pilgrim','余火营地',L.opening[5],'bell']
 ]
 const coda=[
  [['verdict','第三十响',L.endingPages[0][0]],['z5','守夜人',L.endingPages[0][1]],['z5','许多年后',L.endingPages[0][2],'knock']],
  [['verdict','第三十响',L.endingPages[1][0],'sunrise'],['z6','阿翎',L.endingPages[1][1],'bell'],['z6','火巷',L.endingPages[1][2]],['morning','窗外',L.endingPages[1][3],'knock']],
  [['verdict','第三十响',L.endingPages[2][0]],['z7','记名',L.endingPages[2][1],'sunrise'],['z7','万家灯火',L.endingPages[2][2]],['morning','阿翎',L.endingPages[2][3],'page']],
  [['verdict','第三十一响',L.endingPages[3][0],'knock'],['pilgrim','回声',L.endingPages[3][1],'bell'],['morning','第一个清晨',L.endingPages[3][2],'sunrise'],['z8','阿翎',L.endingPages[3][3],'seal'],['z8','门外',L.endingPages[3][4]]]
 ]
 function play(id,cb,replay=false){
  ending=id;done=cb;review=replay;page=0;auto=false
  list=id<0?opening:coda[id]
  open('film','<div class="exposures"></div><div class="subShade"></div>'+motes+'<div class="filmTitle"></div><div class="filmTools"></div><div class="caption" aria-live="polite"></div><div class="transport"></div>')
  S.scene(id<0?'prologue':'ending'+id)
  frame()
 }
 function finish(){
  const cb=done;done=null;close();if(cb)cb()
 }
 function schedule(){
  clearTimeout(timer)
  if(!auto||stage.classList.contains('clean')||document.hidden)return
  timer=setTimeout(()=>advance(1),Math.max(4300,2350+(list[page]?.[2].length||16)*133))
 }
 function controls(){
  const atEnd=page===list.length-1&&ending<0,card=page===list.length
  const label=review?'返回':ending>=0?'继续旅程':'进入营地'
  stage.querySelector('.filmTools').innerHTML=ctl('clean',ic('gallery'),'欣赏原画 · H')+ctl('auto',ic(auto?'pause':'auto')+(auto?'暂停':'自动'))+ctl('skip',ic('skip')+(review?'返回':'跳过'))
  stage.querySelector('.transport').innerHTML=(page?ctl('prev',ic('back'),'上一幕'):'<i></i>')+
    '<div class="reels" aria-hidden="true">'+list.map((_,i)=>'<i class="'+(page>=i?'burnt':'')+'"></i>').join('')+'</div>'+
    ctl('next',(atEnd||card?label:'继续')+ic('arrow'))
 }
 function frame(){
  const card=page===list.length
  const [art,who,line,sound]=list[Math.min(list.length-1,page)]
  const area=stage.querySelector('.exposures')
  if(area.dataset.scene!==art){
   area.dataset.scene=art
   while(area.children.length>1)area.firstChild.remove()
   area.insertAdjacentHTML('beforeend',image(art))
  }
  stage.classList.toggle('postmark',card)
  stage.querySelector('.filmTitle').innerHTML='<b>'+(ending<0?'序章':'终幕　'+roman[ending])+'</b><i></i>'+(ending<0?L.intro.title:L.endings[ending][0])
  const current=get().run,r=current.result??(current.ending!=null?{kills:current.p.kills,minutes:Math.round(current.minutes)}:null)
  stage.querySelector('.caption').innerHTML=card?
    '<div class="finalMark">'+ic('feather')+'<b>终 幕　'+roman[ending]+'</b><h2>'+L.endings[ending][0]+'</h2><span>'+
    (review||!r?'烬塔　·　长夜余火':'第 '+(get().meta.trips+Number(!current.result))+' 次远征　·　击败 '+r.kills+'　·　'+r.minutes+' 分钟')+'</span></div>':
    '<div class="filmWords"><b><i></i>'+who+'<i></i></b><p>'+line+'</p></div>'
  controls();S.play(card?'seal':sound||'page');schedule()
  const next=list.slice(page+1).find(beat=>beat[0]!==art)
  if(next){
   // Warm only the next visible backdrop. Unlocked endings are loaded on demand.
   let probe=stage.querySelector('.nextScene')
   if(!probe){probe=document.createElement('div');stage.append(probe)}
   probe.className='nextScene '+next[0]
  }
 }
 function advance(dir){
  if(page+dir<0)return
  if(page+dir>=list.length+(ending>=0?1:0))return finish()
  page+=dir;frame()
 }
 function act(key){
  const {run,opts,meta}=get()
  if(mode==='film'&&stage.classList.contains('clean')){
   stage.classList.remove('clean');schedule();return
  }
  switch(key){
   case 'begin':S.play('seal');if(run.fresh&&!opts.prologue)play(-1,resume);else{close();resume()}break
   case 'settings':action('settings');break
   case 'mute':{
    action('sound')
    const b=stage.querySelector('[data-film=mute]')
    b.innerHTML=ic(opts.mute?'mute':'sound')
    b.title=opts.mute?'打开声音':'静音';b.setAttribute('aria-label',b.title)
    break
   }
   case 'full':action('full');break
   case 'gallery':S.play('page');gallery();break
   case 'back':S.play('close');title(2);break
   case 'intro':play(-1,gallery,true);break
   case 'clean':stage.classList.add('clean');clearTimeout(timer);stage.focus({preventScroll:true});break
   case 'skip':finish();break
   case 'prev':advance(-1);break
   case 'next':advance(1);break
   case 'auto':auto=!auto;controls();schedule();break
   default:{
    const id=Number(key.slice(3))
    if(key.startsWith('end')&&meta.endings.includes(id))play(id,gallery,true)
   }
  }
 }
 stage.addEventListener('click',e=>{
  const b=e.target.closest('[data-film]')
  if(b&&!b.disabled)act(b.dataset.film)
  else if(mode==='film'&&!e.target.closest('.transport,.filmTools'))act('next')
 })
 const track=e=>{
  const el=e.target.closest('.filmPick:not(:disabled)')
  if(el)highlight(menuButtons().indexOf(el))
 }
 stage.addEventListener('pointermove',track);stage.addEventListener('focusin',track)
 document.addEventListener('visibilitychange',()=>{if(mode==='film')schedule()})
 function keys(e){
  const k=e.key.toLowerCase()
  if(['tab','f11','f5','f12'].includes(k))return
  if((k==='enter'||k===' ')&&e.target.closest('button')&&!e.repeat)return
  e.preventDefault()
  if(e.repeat)return
  if(mode==='film'){
   const key=({h:'clean',escape:'skip',arrowleft:'prev',arrowright:'next',enter:'next',' ':'next',a:'auto'})[k]
   if(key)act(key)
  }else if(k==='escape'&&mode==='archive')act('back')
  else if(k==='enter'||k===' ')menuButtons()[selected]?.click()
  else if(['arrowup','w','arrowleft','a','arrowdown','s','arrowright','d'].includes(k)){
   highlight(selected+(['arrowup','w','arrowleft','a'].includes(k)?-1:1),true)
  }
 }
 return {title,active,play,keys}
}
