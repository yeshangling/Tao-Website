// 路标不暂停移动，只有主动翻看的图解占用对话框。
globalThis.createMentor=ui=>{
 'use strict'
 const {get,save,go,ic,pic,itemPic,foe}=ui
 const $=id=>document.getElementById(id),root=$('mentor')
 const names=['训练场','观象台','驿站','珍宝阁','熔炉坊','藏书阁']
 const notes=[
  '敲一座钟、读一篇回想，各得 1 训练点。攒够了来找我升阶。',
  '打赢魔物带回的余烬，可以拿来点亮星图。点亮「炉心余温」，战后就能回血。',
  '你的信我都收着呢。街坊托你办的事，办好了也来找我。',
  '找不到飞羽了？我这本册子上记着每件珍宝在哪一层。',
  '拿不准这把剑该怎么锻？先翻翻图谱，挑把顺手的。',
  '哪几样天赋和遗物能共鸣，我都记下了。翻折角的那几页。'
 ]
 const btn=(key,text,cls='')=>'<button type="button" class="'+cls+'" data-lesson="'+key+'">'+text+'</button>'
 const lessons=()=>get().meta.lessons
 const seen=k=>!lessons()||lessons().includes(k)||lessons().includes('skip')
 function mark(k){
  if(!seen(k)){lessons().push(k);save()}
 }
 let mode='',page=0,kind='',target=null,anchor=null,pending=false,previous=null
 const book=()=>mode==='book'
 const portrait=i=>'<i aria-hidden="true" class="tutorFace portrait'+i+'"></i>'
 function hosts(i){
  return [i,i+1,i+2].map(j=>[portrait(j),Legacy.npcs[j].name+'　·　'+names[j],notes[j]])
 }
 const pages=[
  ['小雀的路书','先认认街坊','眼下只有赤砚在。头一趟远征结束后，点「修理营地」，大伙儿就能搬回来。',()=>hosts(0)],
  ['小雀的路书','沿街再走几步','点路面走过去，点人就能聊。也可以直接点店名，或按数字键 1 到 6。',()=>hosts(3)],
  ['塔中路标','先找钟，再找楼梯','想去哪儿就点哪块地砖，也能用方向键或 WASD 走。长按格子看详情。',()=>[
    [itemPic({kind:'treasure',id:0}),'珍宝 · 战力检测仪','先捡镜子，地图上就能看出打哪只怪会掉多少血。珍宝只管这一趟。'],
    [itemPic({kind:'bell'}),'镇魂钟','每层敲一次，楼梯就会亮，得 1 训练点。发光的书是旧时回想，读完再得 1 点。回营结算后就能用。'],
    [itemPic({kind:'up'}),'上行阶梯','金色上楼，蓝色下楼。每五层有首领守门，敲钟、打赢首领才能上楼。']
  ]],
  ['赤砚的叮嘱','出剑之前','别见一只打一只。路边的能绕就绕，留点血对付守楼梯的。',()=>[
    [itemPic({kind:'enemy',id:0}),'魔物','通常你先出手，魔物没倒就会还手。打赢了能拿金币、经验和余烬。'],
    [pic('skills',0),'战技与能量','点战技或按 1 到 4 选招。平斩打赢了能回能量，别的招式要花能量。点「出战」就会自动打完。'],
    [ic('camp'),'带着钟声回家','「暂避」不扣血。点右下角「返回营地」，再选「结束远征」就能结算。战死也能带回余烬和训练点。']
  ]]
 ]
 function renderBook(){
  const [over,title,sub,list]=pages[page],last=page===pages.length-1
  root.hidden=false;root.className='lessonBook';root.dataset.step=mode
  root.setAttribute('role','dialog');root.setAttribute('aria-modal','true')
  root.innerHTML='<section class="routeBook"><header>'+ic('feather')+over+'<small>0'+(page+1)+'　/　0'+pages.length+'</small></header>'+
   '<h2 id="mentorTitle">'+title+'</h2><p>'+sub+'</p><div class="lessonRows">'+list().map(([icon,label,copy])=>
   '<div>'+icon+'<section><b>'+label+'</b><p>'+copy+'</p></section></div>').join('')+'</div>'+
   '<div class="lessonButtons">'+btn('exit','关闭','lessonSkip')+
   (page?btn('prev','上一页'):'')+btn(last?'done':'next',last?'返回指南':'下一页','lessonGo')+'</div></section>'
  root.focus({preventScroll:true})
 }
 function open(){
  if(book())return
  dismiss()
  previous=document.activeElement
  mode='book';page=0
  $('modal').inert=true
  renderBook()
 }
 function dismiss(){
  if(!mode)return
  if(anchor)anchor.classList.remove('lessonTarget')
  if(book()){
   $('modal').inert=false
   ;(previous?.isConnected?previous:$('dialog')).focus({preventScroll:true})
  }
  previous=target=anchor=null;kind=mode=''
  root.hidden=true;root.innerHTML='';root.className=''
  root.removeAttribute('aria-modal');root.removeAttribute('data-step')
 }
 function handle(key){
  if(!mode)return
  const before=mode,which=kind,obj=target
  if(key==='next'||key==='prev'){
   if(book()){page=Math.max(0,Math.min(pages.length-1,page+(key==='prev'?-1:1)));renderBook()}
   return
  }
  dismiss()
  if(key==='skip'){mark('skip');return}
  if(before==='book')return
  if(key==='hide'||key==='go'&&['home','embers'].includes(which))mark(which)
  if(key==='go'&&obj){
   if(obj instanceof HTMLElement)obj.click()
   else if(get().run.rooms[get().run.f].objects.includes(obj))go(obj.x,obj.y,true)
  }
  if(key==='hide')update()
 }
 function keys(e){
  if(!book())return false
  const k=e.key
  if(k==='Tab')return true
  if(k==='Escape'){e.preventDefault();handle('exit');return true}
  if((k==='Enter'||k===' ')&&e.target.closest('button'))return true
  e.preventDefault()
  if(e.repeat)return true
  if(k==='ArrowLeft')handle('prev')
  if(['ArrowRight','Enter',' '].includes(k))handle(page===pages.length-1?'done':'next')
  return true
 }
 root.addEventListener('click',e=>{
  e.stopPropagation()
  const b=e.target.closest('button[data-lesson]')
  if(b){Sound.play('click');handle(b.dataset.lesson)}
 })
 // Position relative to the actual canvas, including non-square phone layouts.
 function place(){
  if(mode!=='note')return
  const box=root.querySelector('section'),ring=root.querySelector('.lessonRing')
  const w=innerWidth,h=innerHeight
  const mobile=!anchor&&w<=960
  box.classList.toggle('touchCue',mobile)
  if(mobile){
   const mast=document.querySelector('#shell header').getBoundingClientRect()
   box.style.width=mast.width+'px'
   box.style.left=mast.left+'px'
   box.style.top=mast.top+'px'
   box.style.height=mast.height+'px'
   const m=$('map').getBoundingClientRect(),s=m.width/13
   ring.style.cssText='left:'+(m.left+s*target.x)+'px;top:'+(m.top+s*target.y)+'px;width:'+s+'px;height:'+s+'px'
   return
  }
  box.style.height=''
  let r
  if(anchor){
   if(!anchor.isConnected){dismiss();return}
   r=anchor.getBoundingClientRect()
  }else{
   const m=$('map').getBoundingClientRect(),s=m.width/13
   r={left:m.left+s*target.x,top:m.top+s*target.y,width:s,height:s}
   r.bottom=r.top+s
   ring.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+s+'px;height:'+s+'px'
  }
  // 竖直通路留给玩家和门卫。宽屏把路标贴在头像上，窄屏放到目标对侧。
  const side=document.querySelector('#shell .portrait').getBoundingClientRect()
  const dock=!anchor&&side.width>=200&&side.height>=125
  const camp=anchor&&$('streetScene')?.getBoundingClientRect()
  box.style.width=dock?side.width-10+'px':''
  const compact=camp&&(camp.width<650||camp.height<345)
  box.classList.toggle('cueBand',!!compact)
  if(compact)box.style.width=Math.min(420,camp.width-6)+'px'
  const b=box.getBoundingClientRect(),map=$('map').getBoundingClientRect()
  let x,y
  if(camp){
   x=camp.left+(camp.width-b.width)/2
   y=camp.top+Math.min(48,camp.height*.12)
   if(compact){
    const menus=$('village').querySelector('.streetMenus')?.getBoundingClientRect()
    y=menus?menus.bottom+3:camp.top+5
   }else if(camp.width>870){
    x=camp.right-b.width-18
    y=camp.top+60
   }
  }else if(dock){
   x=side.left+5;y=side.top+6
  }else{
   x=map.left+(map.width-b.width)/2
   y=kind==='stairs'?Math.min(map.bottom-b.height-6,h-b.height-15):Math.max(9,map.top-b.height+8)
   if(y<r.bottom+5&&y+b.height>r.top-5)y=r.top>b.height+12?r.top-b.height-12:r.bottom+10
  }
  box.style.left=Math.max(7,Math.min(w-b.width-7,x))+'px'
  box.style.top=Math.max(6,Math.min(h-b.height-6,y))+'px'
 }
 function note(key,obj,icon,name,desc,cta){
  if(!obj||seen(key)){dismiss();return}
  if(mode==='note'&&kind===key&&obj===target){place();return}
  dismiss();mode='note';kind=key;target=obj
  root.hidden=false;root.className='lessonNote';root.dataset.step=key
  root.setAttribute('role','region')
  if(obj instanceof HTMLElement){anchor=obj;anchor.classList.add('lessonTarget')}
  root.innerHTML=(anchor?'':'<i class="lessonRing" aria-hidden="true"></i>')+
   '<section><header>'+icon+'<b id="mentorTitle">'+name+'</b>'+btn('skip','跳过引导','lessonSkip')+'</header>'+
   '<p>'+desc+'</p><div class="lessonButtons">'+(cta?btn('hide','知道了')+btn('go',cta,'lessonGo'):btn('hide','知道了','lessonGo'))+'</div></section>'
  if(!anchor){
   const r=get().run
   const copy={
    lens:'金圈里是你。捡起镜子看战损。',
    enemy:'点魔物选招。打赢能拿金币和余烬。',
    bell:r.p.kills===1?'打赢蝙蝠再敲钟，能得 1 训练点。':'敲响镇魂钟，楼梯就开了。',
    stairs:desc.includes('暂避')?'打不过就暂避，回营后选「结束远征」。':'金阶能上楼。每五层有首领把守。',
    memory:'翻开右下角的书，拿 1 训练点。',
    down:r.memories?'蓝阶下楼，金阶上楼。东西都还在。':'蓝阶回一层。右下的书值 1 训练点。'
   }
   const line=document.createElement('span')
   line.className='touchCopy';line.textContent=copy[key]||desc
   root.querySelector('section').prepend(line)
   const hide=root.querySelector('[data-lesson=hide]')
   hide.setAttribute('aria-label','收起这条提示')
   if(cta)root.querySelector('[data-lesson=go]').dataset.short=({enemy:'选招',lens:'拾取',bell:'去敲钟',memory:'回想'})[key]||cta
  }
  if(anchor){
   const compact={
    home:'花 1 点，升到二阶',repair:'修好屋顶，弦月就回来',
    bank:'结算后才能用训练点',embers:cta?'用余烬换战后回血':'打赢魔物能赚余烬'
   }
   root.querySelector('section').insertAdjacentHTML('beforeend','<span class="cueCopy">'+compact[key]+'</span>'+btn('hide','×','bandClose'))
   root.querySelector('.bandClose').setAttribute('aria-label','收起这条提示')
  }
  place()
 }
 function atCamp(meta,run){
  const q=s=>$('dialog').querySelector(s),closed=Rebuild.closed(meta),s=Legacy.status(meta)
  if(q('[data-repair="building"]'))return dismiss()
  if(closed&&run.fresh){
   const link=q('.streetLinks')
   if(link&&!q('.skipRoute'))link.insertAdjacentHTML('beforeend','<button type="button" data-go="skiproute" class="skipRoute">跳过引导</button>')
   return dismiss()
  }
  if(closed&&Rebuild.canRestore(meta)){
   return note('repair',q('[data-act="restoreCamp"]'),portrait(0),'赤砚 · 修好长街',
    '搭把手，把屋顶补上，弦月就能搬回观象台了。余烬你留着，修屋用不着。','修理营地')
  }
  if(closed&&!run.result&&run.bells&&!seen('bank')){
   return note('bank',q('[data-go="retire"]'),pic('loot',9),'还要接着爬吗？',
    '想用刚拿到的训练点和材料，就选「结束远征」。还想上楼，选「继续远征」。','去结算')
  }
  if(!closed&&meta.ruinedCamp&&run.result&&meta.trips<=2){
   if(s.rank===1&&s.ready&&!seen('home')){
    return note('home',q('.school0'),portrait(0),'赤砚 · 我听到钟声了',
     '用 1 点升到二阶。下回遇上重骑，你就能砍动那身甲了。','去升阶')
   }
   if(!s.studied&&!seen('embers')){
    const offer=Legacy.studies(meta)[0]
    return note('embers',q('.school1'),portrait(1),'弦月 · 观象台开门了',
     meta.embers>=offer.cost?'用 '+offer.cost+' 余烬点亮「'+offer.name+'」，下次出发，每打赢一场就能回点血。':'下趟打赢魔物，带点余烬回来。我替你点颗星，往后打赢了就能回血。',meta.embers>=offer.cost?'去观象台':null)
   }
  }
  dismiss()
 }
 function refresh(){
  if(book())return
  const {meta,run,modal,trial,blocked}=get()
  if(!lessons()||seen('skip')||blocked||trial){dismiss();return}
  if(modal==='camp')return atCamp(meta,run)
  if(modal||run.fresh||run.result||run.mode==='daily')return dismiss()
  const room=run.rooms[run.f],find=k=>room.objects.find(o=>o.kind===k)
  if(run.f===2&&run.high===2&&!seen('down')){
   const down=find('down')
   if(down&&Math.abs(down.x-run.x)+Math.abs(down.y-run.y)<=1){
    return note('down',down,itemPic(down),'蓝色下楼，金色上楼',run.memories?'楼下没捡的东西都还在。点蓝色楼梯就能回去。':'点蓝色楼梯回一层。右下角有本书，读完多得 1 训练点。',null)
   }
   mark('down')
  }
  if(run.f!==1)return dismiss()
  const lens=find('treasure'),bell=find('bell'),up=find('up'),memory=find('event')
  const enemy=room.objects.find(o=>o.kind==='enemy'&&!o.invader&&o.x===6&&o.y===8)
  const guard=room.objects.find(o=>o.kind==='enemy'&&o.x===6&&o.y===5)
  if(memory&&room.rung&&!guard&&run.p.base.rank===2&&meta.ruinedCamp&&!seen('memory')){
   return note('memory',memory,itemPic(memory),'旧时回想 · 再拿 1 点',
    '点右下角那本书，读完多得 1 训练点。凑够了就回营找赤砚升三阶。','去找书')
  }
  if(run.high!==1||(meta.trips&&(!meta.ruinedCamp||meta.legacy?.bells||run.p.base.rank>1)))return dismiss()
  if(lens){
   note('lens',lens,itemPic(lens),'第一件珍宝','金圈里是你。点上方的镜子，或按 ↑ 捡起来。它能让你看见战损。','拾取镜子')
  }else if(enemy&&!run.p.kills){
   note('enemy',enemy,itemPic(enemy),foe(enemy).name+' · 拦路的魔物','点它看看哪招掉血少。打赢了有经验、金币和余烬。','看战斗预演')
  }else if(bell&&run.p.kills){
   note('bell',bell,itemPic(bell),'镇魂钟 · 训练点 +1',run.p.kills===1?'金钟前还挡着一只。打赢它，再点钟。':'点金钟。敲响了，楼梯就开了。','朝钟走')
  }else if(up&&room.rung){
   note('stairs',up,itemPic(up),'金阶通往二层',guard?'打不过重骑就点「暂避」。点右下角「返回营地」，再选「结束远征」。':'点金色阶梯上楼。每五层还要打倒首领。',null)
  }else dismiss()
 }
 document.addEventListener('campRestored',update)
 function update(){
  if(pending)return
  pending=true
  queueMicrotask(()=>{pending=false;refresh()})
 }
 function firstFight(){
  const {meta,run,trial}=get()
  return !seen('battle')&&!trial&&(!meta.trips||meta.ruinedCamp&&!meta.legacy?.kills)&&!run.p.kills&&run.f===1&&run.mode==='normal'
 }
 function battleTip(dead,moves,sel,scan,invader){
  const {meta,run,trial}=get()
  if(trial||seen('skip')||run.mode==='daily')return ''
  if(invader&&!seen('intruder')){
   return tip('intruder','这家伙从第 '+invader+' 层闯下来的，比这层的魔物厉害。先绕过去，等装备好了再回来拿宝石。')
  }
  if(dead&&!seen('danger')&&meta.ruinedCamp&&!meta.rebuild?.deaths&&meta.trips<=1){
   return tip('danger','这场打不赢。「暂避」不扣血。选「死战并回营」会战死，训练点、余烬和材料都能带回去。')
  }
  if(!firstFight()){
   if(meta.ruinedCamp&&run.f===1&&run.p.kills===1&&!meta.trips&&!seen('auto')&&get().opts.quick){
    return tip('auto','平斩打赢能回 1 点能量。以后用当前这招能无伤取胜，就会自动快战。')
   }
   return ''
  }
  const {v}=moves[sel],other=moves.find(m=>m.v.ok&&!m.v.loss)
  if(scan&&v.ok&&v.loss&&other){
   return tip('battle','红字是你会掉的血。点「'+other.sk.name+'」'+(other.sk.cost?'，花 '+other.sk.cost+' 点能量':'')+'就能无伤。点「出战」后自动打完。')
  }
  if(scan&&v.ok&&!v.loss)return tip('battle','这招能无伤打赢。点「出战」就会自动打完。想退就点「暂避」，不花能量。')
  return tip('battle','先点一张战技卡，再点「出战」，这一场会自动打完。想退就点「暂避」。')
 }
 function tip(key,text){
  return '<div class="lessonCombat"><b>赤砚</b><span>'+text+'</span><button data-go="taught-'+key+'" aria-label="收起提示">'+ic('close')+'</button></div>'
 }
 window.addEventListener('resize',place)
 window.addEventListener('scroll',place,true)
 return {update,open,keys,mark,firstFight,battleTip}
}
