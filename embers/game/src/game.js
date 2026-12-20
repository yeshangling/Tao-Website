(()=>{
'use strict'
const $=id=>document.getElementById(id),F=Forge,A=Art,L=Lore,S=Sound
const clone=o=>JSON.parse(JSON.stringify(o)),num=n=>String(n).padStart(2,'0'),now=()=>performance.now(),wait=n=>new Promise(r=>setTimeout(r,n))
const ic=Crest.icon
const touchUI=()=>matchMedia('(pointer:coarse), (max-width:700px)').matches
function pic(set,id,cls=''){return '<i class="pic '+set+' '+cls+'" style="background-position:'+((id%4)*100/3)+'% '+(Math.floor(id/4)*100/3)+'%"></i>'}
function itemPic(o,cls=''){return pic(...A.spriteInfo(o,run.f),cls+(o.invader?' invaderPic':''))}
const gearPic=(id,cls='')=>pic('gear',Math.floor(id/4)*4+[1,2,0,3][id%4],cls)
const talentPic=t=>pic('skills',({赤焰:1,铁壁:2,荆棘:5,流金:6,星雷:3,远行:14,破阵:0,剑诀:8,余烬:12,时轮:15,逐猎:10})[t.school]??11)
const button=(name,go,cls='',disabled=false,title='')=>'<button class="'+cls+'" data-go="'+go+'" '+(disabled?'disabled':'')+(title?' title="'+title+'" aria-label="'+title+'"':'')+'>'+name+'</button>'
const row=(ico,name,desc,btn='',cls='')=>'<div class="row '+cls+'">'+ico+'<div class="grow"><b>'+name+'</b><small>'+desc+'</small></div>'+btn+'</div>'
const bar=(n,m,cls)=>'<div class="bar '+cls+'"><i style="width:'+Math.min(n/m*100,100)+'%"></i></div>'
const tag=t=>'<span class="tag">'+t+'</span>',gold=t=>'<em>'+t+'</em>',hint=s=>'<div class="hint">'+s+'</div>',group=s=>'<div class="actions">'+s+'</div>'
const line=t=>'<h3>'+t+'</h3>', pane=t=>'<div class="pane">'+t+'</div>', banner=(n,txt='')=>'<div class="vista z'+n+'">'+txt+'</div>'
const difficulties=['旅人','骑士','永夜'], names={potion:'绯红药剂',gold:'金币堆',atk:'赤晶',def:'碧晶',key:'黄钥匙',bluekey:'蓝钥匙',door:'黄金门',bluedoor:'蓝铁门',bell:'镇魂钟',chest:'骑士宝箱',shop:'渡鸦商人',vault:'回声宝龛',event:'旧时回想',oracle:'占卜师',smith:'铁匠',treasure:'珍宝',stash:'密藏宝石',up:'上行阶梯',down:'下行阶梯'}
const giftLabels={xp:'经验',hp:'生命',maxHp:'生命上限',atk:'攻击',def:'防御',key:'黄钥匙',bluekey:'蓝钥匙',energy:'能量',rerolls:'重抽',gold:'金币'}
const giftText=obj=>Object.entries(obj).map(([k,v])=>giftLabels[k]+' +'+v).join('　')
const oldKey='embers.longnight.v1',storeKey='embers.longnight.v2', optDefault={music:.34,sfx:.6,mute:false,animate:true,loss:true,fast:false,quick:true}
let askCombat=false
let aura,inTown=false,saved=true,run,meta,opts,trial=null,steps=[],pos={},selection=0,focus=null,modal='',locked=false,mark,hover,trace,ani,skip,notice,toastId,labels=new Map(),lastTime=0,lastDraw=0,dirty=true
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0').toUpperCase()
const fresh=()=>({...F.newMeta(),trips:0,history:[],endings:[],best:1,foes:[],bosses:[],wins:0,lessons:[],ruinedCamp:true})
function newRun(dif=1,s=seed(),path=0,mode='normal',cycle=0,profile=meta){
 Legacy.ensure(profile)
 const p=F.newPlayer(F.newMeta(),dif)
 Pact.bind(p,Pact.origins[path]);if(path===3)F.grant(p,{bluekey:1})
 p.towerSeed=s
 if(mode!=='daily')Legacy.apply(profile,p)
 else{
   const start=Balance.stats(17)
   for(const k of ['maxHp','atk','def'])p.base[k]+=start[k]-({maxHp:320,atk:18,def:10})[k]
   Object.assign(p.base,{rank:17,wallXP:1,wallGold:1,wallHeal:1,smith:1,oracle:1})
   F.refresh(p);p.hp=p.maxHp
 }
 const world=cycle?2:1
 p.base.cycle=cycle
 if(cycle)F.grant(p,{gold:cycle*12})
 const room=Tower.create(s,1,p,3+world)
 return {seed:s,mode,world,cycle,pins:[],rescued:[],treasures:[],bells:0,memories:0,imprints:[],streak:0,path,oaths:[],eclipse:[],f:1,high:1,p,rooms:{1:room},...room.start,minutes:0,walked:0,notes:[],messages:[],vows:[0,0],lvlRoll:0,result:null}
}
const P=()=>run.p,R=()=>run.rooms[run.f],region=()=>run.f>30?3+Math.floor((run.f-31)/5):Math.floor((run.f-1)/10)
const at=(x,y)=>R().objects.find(o=>o.x===x&&o.y===y)
const find=k=>R().objects.find(o=>o.kind===k)
const has=id=>Explore.has(run,id),detected=()=>has(0),price=n=>Math.ceil(Math.max(1,n-(P().base.discount||0))*(has(3)?7:10)/10)
const foe=o=>F.enemy(P(),run.f,o.id,o.kind,o.invader,o.mimic)
const stairs=()=>R().rung&&!find('boss')
let previous=null,conflict=false,resetting=false
function stale(){
 if(conflict)return
 conflict=true;saved=false
 toast('另一窗口更新了存档。本窗口已停止自动保存，请导出进度或刷新。')
}
window.addEventListener('storage',event=>{
 if(event.key===storeKey&&event.newValue!==previous){stale();hud()}
})
function save(){
 if(trial||conflict||resetting)return
 try{
   if(localStorage.getItem(storeKey)!==previous){stale();return}
   const next=JSON.stringify({v:2,run,meta,opts})
   localStorage.setItem(storeKey,next);previous=next;saved=true
 }catch{saved=false}
}
function restoreRun(d){
 if(d.v===2){
   if(d.run.fresh&&!d.opts?.prologue&&!d.meta.trips&&!d.meta.rebuild?.stage){
     d.meta.ruinedCamp??=true;d.meta.lessons??=[]
   }
   return d.run
 }
 const r=newRun(1,d.run.seed)
 r.fresh=true
 setTimeout(()=>toast('已从旧版折算余烬与训练点，原存档仍保留在旧版。'),260)
 return r
}
function initialSave(){
 const profile=fresh(),first=newRun(1,seed(),0,'normal',0,profile)
 first.fresh=true
 return {v:2,run:first,meta:profile,opts:{...optDefault}}
}
function read(){
 let raw
 try{
   raw=previous=localStorage.getItem(storeKey)
   raw=raw||localStorage.getItem(oldKey)
   if(raw){
     const d=SaveCheck.parse(raw)
     meta=d.meta;opts={...optDefault,...d.opts};run=restoreRun(d)
     if(d.v===1)save()
     return
   }
 }catch{
   if(raw){
     try{localStorage.setItem(storeKey+'.backup',raw);toast('旧档未通过校验，已另存备份。')}catch{toast('旧档无法读取，请检查可用空间。')}
   }
 }
 const d=initialSave()
 meta=d.meta;opts=d.opts;run=d.run;save()
}
function volume(){S.volume(opts.mute?0:opts.music,opts.mute?0:opts.sfx)}
function ambient(){S.scene(run.result||inTown?'camp':['forest','forge','sky','forest','forge','sky','forge'][region()])}
function log(s){run.messages.unshift([run.f,s]);run.messages.length=Math.min(60,run.messages.length)}
function toast(s){clearTimeout(toastId);$('toast').innerHTML=s;$('toast').classList.add('show');toastId=setTimeout(()=>$('toast').classList.remove('show'),Math.min(4400,Math.max(2200,600+$('toast').textContent.length*85)))}
function say(s){clearTimeout(notice);$('notice').innerHTML=s;$('notice').classList.add('show');notice=setTimeout(()=>$('notice').classList.remove('show'),Math.min(4200,Math.max(1800,650+$('notice').textContent.length*80)))}
function pop(s,o=run,c='#ffe398'){
 if(opts.animate)Flare.burst(o,c)
 const el=document.createElement('b');el.textContent=s;el.style.cssText='left:'+Math.max(16,Math.min(84,(o.x+.5)*100/13))+'%;top:'+((o.y+.5)*100/13)+'%;color:'+c
 $('float').appendChild(el);setTimeout(()=>el.remove(),940)
}
const lossTxt=r=>!Number.isFinite(r.loss)?'不破防':r.loss?'−'+r.loss:'无伤'
function refreshLabels(){
 labels=new Map()
 if(detected()&&opts.loss)for(let o of R().objects)if(A.isFoe(o)){
   let e=foe(o),v=F.preview(P(),e,selection)
   labels.set(o,[v.ok?lossTxt(v):v.reason==='生命不足'?'致命':'不破防',!v.ok?'#ff5955':v.loss?'#ffb9a0':'#9cf4c4',!!e.affix])
 }
 dirty=true
}
function stat(icon,name,value,cls=''){return '<div class="stat '+cls+'">'+icon+'<span>'+name+'</span><strong>'+value+'</strong></div>'}
const deck=[['bag','行囊','B'],['stars','天赋','T'],['book','魔物志','M'],['atlas','地图','G'],['floors','飞羽','F'],['trial','试走','R'],['camp','返回营地','C']]
function skillButtons(sel,go='skill'){
 const p=P()
 return F.skills.map((s,i)=>button(pic('skills',i)+'<span>'+s.name+'</span><sub>'+ (i?'−'+s.cost:'+'+(1+(p.amp.recover||0)))+'</sub>',go+'-'+i,'skill '+(sel===i?'active':''),s.cost>p.energy,s.name+' ['+(1+i)+']　'+s.desc)).join('')
}
function chapterBadge(r){
 const stranger=r.objects.find(o=>o.invader)
 if(stranger)return '<span class="sceneBadge violet">异焰乱入 · 来自 '+stranger.invader+' 层</span>'
 if(r.objects.some(o=>o.guarded))return '<span class="sceneBadge ready">守卫已败 · 可取宝石</span>'
 if(r.objects.some(o=>o.kind==='stash'))return '<span class="sceneBadge">'+(has(2)?r.axe?'密藏 · 斧已用':'密藏 · 可开墙':'密藏 · 需开墙斧')+'</span>'
 return ''
}
function hud(){
 aura=Halo.apply(meta)
 const p=P(),r=R(),f=run.f,boss=find('boss')
 if(F.skills[selection].cost>p.energy)selection=0
 $('tools').innerHTML=[['help','玩法说明'],['sound',opts.mute?'开启声音':'静音'],['full','切换全屏'],['settings','设置与存档']].map(([k,n])=>button(ic(k==='sound'&&opts.mute?'mute':k),k,'tool',false,n)).join('')
 $('floor').innerHTML='<b>'+L.regions[region()]+'</b><i></i><em>第 '+num(f)+' 层</em>'
 $('heroName').innerHTML='<b>'+Pact.origins[run.path||0].name+'</b><em>Lv. '+num(p.lv)+'</em>'
 $('stats').innerHTML='<div class="bars"><div class="pair">'+ic('heart','red')+'生命<strong>'+p.hp+' <small>/ '+p.maxHp+'</small></strong></div>'+bar(p.hp,p.maxHp,'hp')+'<div class="pair">'+ic('stars','cyan')+'经验<strong>'+p.xp+' <small>/ '+F.need(p)+'</small></strong></div>'+bar(p.xp,F.need(p),'xp')+'</div><div class="figures">'+
 stat(ic('sword','orange'),'攻击',p.atk)+stat(ic('shield','blue'),'防御',p.def)+stat(pic('loot',1),'金币',p.gold)+stat(ic('camp','orange'),'余烬',p.embers)+stat(pic('loot',4),'黄钥匙',p.key)+stat(pic('loot',5),'蓝钥匙',p.bluekey)+'</div>'
 $('skills').innerHTML='<div class="pair skillhead">'+ic('bolt')+'战技<span class="energy">'+Array.from({length:p.maxEnergy},(_,i)=>'<i class="'+(i<p.energy?'on':'')+'"></i>').join('')+'</span><small>'+p.energy+'/'+p.maxEnergy+'</small></div><div class="skillbar">'+skillButtons(selection)+'</div>'
 $('chapter').className='chapter z'+region()
 $('chapter').innerHTML='<small>第'+['一','二','三','四','五','六','七'][region()]+'章　·　'+L.acts[region()]+'</small><b>'+r.name+'</b>'+chapterBadge(r)
 const task=(kind,done,text)=>button((done?ic('check'):itemPic(find(kind)||{kind}))+'<span>'+text+'</span>'+(done?'':ic('target')),'locate-'+kind,'goal '+(done?'done':''),done)
 const treasure=find('treasure'),memoryGoal=f===1&&r.rung&&p.base.rank===2&&!!find('event')
 const keyGoal=treasure?'treasure':!r.rung?'bell':memoryGoal?'event':boss?'boss':'up'
 const mission=treasure?Explore.treasures[treasure.id].name:!r.rung?'镇魂钟':memoryGoal?'旧时回想 +1 点':boss?'首领':'上行阶梯'
 $('tasks').innerHTML=line(ic('target')+'本层目标'+button('珍宝 '+run.treasures.length+'/6 '+ic('arrow'),'treasures','inline'))+
 (treasure?task('treasure',false,'取得'+mission):memoryGoal?task('event',false,'旧时回想 · +1 点'):task('bell',r.rung,'敲响镇魂钟'))+
 (treasure&&!r.rung?task('bell',false,'敲响镇魂钟'):boss?task('boss',false,'击败'+foe(boss).name):task('up',false,f===50?'点亮归途':f===30&&!run.abyss?'抵达塔顶':'前往第 '+num(f+1)+' 层'))
 $('loadout').innerHTML=line(ic('shield')+'骑士装备'+button('管理 '+ic('arrow'),'bag','inline'))+armory.slots(p)
 const latest=run.messages[0]
 $('diary').innerHTML=line(ic('story')+'远征日志'+ic('arrow'))+'<span>'+(!run.read?'“哥哥，我在塔顶。上楼前记得敲钟。”':latest?latest[1]:'信封里的羽毛还暖着。')+'</span>'
 $('dock').innerHTML=deck.map(([k,n,key])=>button(ic(k)+'<span>'+(trial&&k==='trial'?'结束<span class="trialTail">试走</span>':n)+'</span><kbd>'+key+'</kbd>',k,k==='trial'&&trial?'lit':k==='camp'&&!trial&&expected?.points?'glowDot':'',false,k==='camp'?(trial?'结束试走后可返回营地':'返回营地 · 保留当前远征 [C]'):'')).join('')
 $('mobileActions').innerHTML=button('目标 · '+mission+ic('target'),'locate-'+keyGoal)+button(ic('ring')+'珍宝 '+run.treasures.length,'treasures')+button(ic('story')+'日志','story')
 $('base').innerHTML='<span>'+ic('ring')+(run.mode==='daily'?'每日 '+Pact.score(run)+' 分':difficulties[p.difficulty]+(run.rites?.length?' 逆风 '+run.rites.length:''))+'　·　'+p.base.rank+' 阶　·　种子 '+run.seed+'</span><span>'+ic('bolt')+' 训练点 +'+(run.bells+run.memories)+'　·　'+(run.boon?fates[run.boon.id].name+' 余 '+run.boon.left+' 战':'WASD 移动　/　1–4 战技　/　Tab 地图')+'</span><span>'+ic(trial?'trial':saved?'check':'x')+(trial?'试走不存档':saved?'已自动存档':'存档不可用，请导出')+'</span>'
 $('trial').innerHTML=trial?button('试走中　生命 '+diff('hp')+'　金币 '+diff('gold')+'　·　结束','trial'):''
 document.body.dataset.realm=region()
 document.body.classList.toggle('testing',!!trial)
 document.body.classList.toggle('motion',opts.animate)
 document.body.classList.toggle('haste',opts.fast)
 refreshLabels()
 mentor.update()
}
function diff(k){let v=P()[k]-trial.p[k];return v>0?'+'+v:v}
let expected=null
function checkRewards(){
 const gain=run.bells+run.memories
 expected=run.result||run.fresh?null:{points:gain,gain,unlocks:[],status:Legacy.status(meta)}
}
function sync(){checkRewards();save();hud()}
function show(id,title,content,cls='',force=false){
 $('shell').inert=true
 if(cinema.active())$('cinema').inert=true
 modal=id;locked=force;steps=[];sweep=null;hover=trace=null;$('tip').hidden=true
 $('modal').hidden=false
 $('dialog').className='frame '+cls
 $('dialog').dataset.scene=id
 $('dialog').innerHTML='<div class="modalHead"><h2 id="modalTitle">'+title+'</h2>'+(force?'':button(ic('close'),'close','dismiss',false,'关闭 Esc'))+'</div><div class="content">'+content+'</div>'
 $('dialog').querySelector('.content').scrollTop=0
 const flavor={vault:'unlock',treasure:'unlock',chest:'gift',reveal:'boss',result:'rank',letter:'gift'}[id]
 if(flavor&&!opts.fast)Flare.decorate($('dialog'),flavor)
 Dawn.reveal(id,P(),id==='level'&&run.lvlRoll>0)
 $('dialog').setAttribute('tabindex','-1');$('dialog').focus({preventScroll:true})
 mentor.update()
}
function hide(internal=false){
 if(locked&&!internal)return
 mentor.update()
 if(!internal&&modal==='reset')return settings()
 if(modal==='shop')shopping=null
 if(!internal&&modal==='inscribe')return shop()
 if(!internal&&modal==='depth'&&P().pending){hide(true);return checkProgress()}
 if(!internal&&modal==='finale'&&P().pending){hide(true);return checkProgress()}
 if(cinema.active()){
   modal='';focus=null;locked=false;$('modal').hidden=true;cinema.title(1);return
 }
 if(!internal&&inTown&&modal!=='camp')return camp()
 inTown=false
 $('shell').inert=false
 modal='';focus=null;locked=false;$('modal').hidden=true
 ambient();dirty=true
 if(!internal&&run.result)camp()
}
function checkProgress(){
 if(run.result||run.fresh)camp()
 else if(run.ending!=null&&!run.abyss)passage()
 else if(offering())imprintView()
 else if(run.rescueDue!=null)rescueView()
 else if(run.coreDue)coreView()
 else if(run.unread!=null)bossStory()
 else if(run.verdictDue)verdictView()
 else if(P().pending)level()
 else if(sweep)stepSweep()
}
// Pathfinding prefers already clear tiles, falling back to a route to the first decision.
const dirs=[[0,-1],[-1,0],[1,0],[0,1]]
const same=(a,b)=>a.x===b.x&&a.y===b.y
const pickups=['atk','def','key','bluekey','gold','potion']
function route(x,y){
 if(R().grid[y]?.[x]!=='.')return null
 if(run.x===x&&run.y===y)return [{x,y}]
 const q=[{x:run.x,y:run.y,c:0,path:[]}],cost=new Map()
 while(q.length){
  q.sort((a,b)=>b.c-a.c)
  let u=q.pop(),idx=u.x+u.y*13
  if(cost.has(idx))continue
  if(u.x===x&&u.y===y)return u.path
  cost.set(idx,u.c)
  for(let [dx,dy] of dirs){
   let a=u.x+dx,b=u.y+dy
   if(R().grid[b]?.[a]!=='.'||cost.has(a+b*13))continue
   let o=at(a,b),extra=0
   if(o&&!o.used&&!(a===x&&b===y))extra=o.invader?1500:pickups.includes(o.kind)?(o.kind==='potion'?18:2):['shop','down','up','smith','oracle'].includes(o.kind)?4:100
   q.push({x:a,y:b,c:u.c+extra+1,path:u.path.concat({x:a,y:b})})
  }
 }
 return null
}
function plan(x,y){
 if(R().grid[y]?.[x]!== '#')return route(x,y)
 const w=Explore.describe(run,x,y)
 if(!w||w.kind==='wall'&&!has(2))return null
 let path=dirs.map(([dx,dy])=>x+dx===run.x&&y+dy===run.y?[]:route(x+dx,y+dy))
   .filter(Boolean).sort((a,b)=>routeWeight(a)-routeWeight(b))[0]
 if(!path)return null
 return path.concat({x,y,wall:true})
}
function routeWeight(path){
 return path.length+path.reduce((n,c)=>{
  const k=at(c.x,c.y)?.kind
  return n+(k&&!['shop','down','up','smith','oracle',...pickups].includes(k)?100:0)
 },0)
}
function go(x,y,ask=false){
 if(modal||ani||run.result)return
 sweep=null;askCombat=ask
 const path=plan(x,y)
 if(!path){if(Explore.warded(R(),x,y))say('先打倒守卫，才能解开封印');S.play('blocked');return}
 steps=path;trace=null;hover=null;$('tip').hidden=true;next()
}
function moveTo(o){
 if(!same(run,o)){
  const start=now(),len=!opts.animate||reduced.matches?15:opts.fast?21:54
  // Preserve the gait across adjacent steps. Never extend a step to show a frame.
  const walkStart=start-(pos.start||0)<125 ? pos.walkStart??start : start
  pos={x:run.x,y:run.y,from:{x:run.x,y:run.y},left:o.x===run.x?pos.left:o.x<run.x,to:{x:o.x,y:o.y},start,walkStart,len,moving:true}
  run.x=o.x;run.y=o.y;run.walked++
  S.play('step')
 }
 dirty=true
}
function erase(o){const r=R();r.objects=r.objects.filter(t=>t!==o)}
function next(){
 if(modal||!steps.length)return
 const a=steps.shift(),o=at(a.x,a.y),k=o?.kind
 if(a.wall){steps=[];return wallView(a)}
 if(!o||o.used||(steps.length&&['shop','up','down','smith','oracle','vault'].includes(k))){moveTo(a);save();return}
 if(pickups.includes(k)){
  if(Explore.guard(R(),o)){steps=[];say('先打倒冒紫焰的守卫');return}
  let desc=k==='potion'&&!F.canPotion(P())?'':F.pickup(P(),k,run.f)
  moveTo(a)
  if(desc){
   erase(o);S.play(k==='potion'?'heal':k==='gold'?'gold':k.endsWith('key')?'key':'gem')
   pop(desc,a,k==='potion'?'#86ffb4':'#fff4ae');log(desc);sync()
  }else{if(!steps.length)say(F.canPotion(P())?'生命已满，药剂留在原地':'魔剑不让你喝药');save()}
  return
 }
 const onward=steps
 steps=[];focus=o
 if(A.isFoe(o)){
   strategy=0;activeMask=0
   if(shopping&&shopping.target!==o)shopping=null
   if(o.mimic&&Depths.flee(R(),o,run)){jump();sync();say('宝箱跑了！打开地图找它（G）');return}
   if((sweep||opts.quick&&!askCombat&&!mentor.firstFight())&&o.kind!=='boss'){
     const forecast=F.preview(P(),foe(o),selection)
     if(forecast.ok&&forecast.loss===0){eclipse=false;fight(true);if(!modal&&!sweep&&onward.length)steps=onward;return}
   }
   battle(o,selection);return
 }
 if(['shop','smith','oracle'].includes(k)){moveTo(o);save()}
 if(k==='door'||k==='bluedoor'){
  let key=k==='door'?'key':'bluekey'
  const keyHere=!P()[key]&&find(key)
  const message=P()[key]?'消耗 1 把钥匙。这扇门以后都开着。':keyHere?'本层还有一把'+names[key]+'。':'还缺一把'+names[key]+'。别的楼层也可以找找。'
  show('door',names[k],row(itemPic(o),names[key]+' × '+P()[key],message)+group(button('返回','close')+(keyHere?button('标出'+names[key],'keyspot','primary'):button('开启','unlock','primary',!P()[key]))))
 }else if(k==='up'){
  if(!stairs()){say(!R().rung?'先敲响本层镇魂钟':'击败首领后才能上楼');locate(!R().rung?'bell':'boss');return}
  if(run.f===30&&!run.abyss)return finale()
  if(run.f===50)return epilogue()
  ascend(run.f+1)
 }else if(k==='down')ascend(run.f-1)
 else if(k==='bell'){
  R().rung=true;run.bells++
  const pulse=run.f%5===0&&!has(4)?Math.min(2,P().maxEnergy-P().energy):0
  if(has(4)||pulse)F.grant(P(),{energy:has(4)?P().maxEnergy:pulse})
  erase(o);moveTo(o);S.play('bell');if(opts.animate)Flare.burst(o,'#ffd373',32)
  const v=run.rooms[run.f-1]?.objects.some(a=>a.kind==='vault')
  const t='训练点 +1　'+(has(4)?'能量充满　':pulse?'能量 +'+pulse+'　':'')+(find('boss')?'首领在等你':'上行阶梯已开启')
  run.imprintDue=run.f<=26&&run.f%5===1
  const home=run.mode==='daily'?null:Rebuild.help(meta,run)
  if(home){run.rescueDue=home.id;syncAllies();log(home.name+' 已经动身回营了。')}
  log(t);say(t+(v?'<br>上一层的回声宝龛已解锁':''));sync()
  if(run.imprintDue||run.rescueDue!=null)checkProgress()
 }else if(k==='delve')delveView(o)
 else if(k==='chest')openChest(o)
 else if(k==='smith')armory.open('smith')
 else if(k==='oracle')oracle()
 else if(k==='treasure'){
   const t=Explore.claim(run,o)
   if(!t)return
   erase(o);moveTo(o);log('珍宝 · '+t.name);sync()
   Flare.reward('unlock','珍宝 · '+t.name,t.desc,pic('extras',t.id))
   if(t.id===0){
     if(meta.lensKnown&&!trial)return
     if(!trial){meta.lensKnown=true;save()}
   }
   show('treasure','寻获珍宝',treasureRow(t,true)+hint(t.id===1?'点「飞羽」选楼层。想找回想或宝龛，直接点「飞羽引路」里的目标就好。':t.id===2?'第 4、7、8 层都有密藏。用飞羽回去，打开地图找入口。每层只能劈一面墙。':'这趟远征里一直有效。点「珍宝」可随时查看。')+group(button('收好','close','primary')+([1,2].includes(t.id)?button('飞羽引路','floors'):'')))
 }else if(k==='stash'){
   const reward=Explore.stash(run.f)
   erase(o);moveTo(o);F.grant(P(),reward);log('密藏 · '+giftText(reward));sync()
   Flare.reward('unlock','密藏宝石',giftText(reward),pic('extras',11))
 }
 else if(k==='shop')shop()
 else if(k==='event')eventView()
 else if(k==='vault'){
   if(!run.rooms[run.f+1]?.rung){
    moveTo(o);save();say('敲响第 '+(run.f+1)+' 层镇魂钟后，回此领取遗物');return
   }
   const it=F.vault(P(),run.seed+'-vault-'+run.f)
   if(it){let links=activeLinks();F.collect(P(),it.id);log('获得遗物「'+it.name+'」');announceLinks(links)||Flare.reward('unlock',it.name,it.desc,pic('sigils',it.id%16))}
   else F.grant(P(),{gold:50})
   erase(o);moveTo(o);sync()
   show('vault','回声宝龛',it?row(pic('sigils',it.id%16),it.name+'　'+tag(it.school),it.desc)+hint('这趟远征都有效。打开「天赋」（T），看看它能和什么共鸣。')+group(button('收好','close','primary')):hint('金币 +50'))
 }
}
function locate(k){
 const o=find(k)
 if(!o)return
 mark={...o,until:now()+2300};dirty=true
}
function jump(){
 $('tip').hidden=true;pos={x:run.x,y:run.y};steps=[];mark=trace=hover=null;focus=null;dirty=true
}
function ascend(f){
 if(f<1||f>(run.abyss?50:30))return
 const first=!run.rooms[f]
 if(first){
  if(f!==run.high+1||run.f!==run.high||!stairs())return
  run.rooms[f]=Tower.create(run.seed,f,P(),run.world?3+run.world:3);run.high=f
  if(f===30)syncAllies()
  const interest=F.interest(P(),f)
  if(interest){toast('黑市利息 +'+interest+' 金');log('账本欠款 '+P().base.debt+' 金')}
 }
 run.f=f
 const r=R()
 run.x=r.start.x;run.y=r.start.y
 jump();ambient();S.play(first?'stairs':'warp')
 log((first?'抵达':'重返')+r.name);sync()
 say('第 '+num(f)+' 层　·　'+r.name)
 if(first&&f>30&&f%5===1){
   const a=Depths.region(f)
   show('depth',a.name,banner(region())+line(a.rule)+pane(a.desc)+hint('前方守关 · '+a.boss)+group(button('往深处走','close','primary')))
 }else if(first){
   const visitor=r.objects.find(o=>o.invader)
   if(visitor)say('异焰乱入 · '+visitor.invader+' 层的守卫　可绕行')
   else if(r.objects.some(o=>o.kind==='stash'))say('发现密藏　·　'+(has(2)?'打开地图找可劈开的墙':'拿到九层的开墙斧再回来'))
 }
 if(opts.animate&&!reduced.matches){$('board').animate([{opacity:.25,transform:'scale(.98)'},{opacity:1,transform:'none'}],{duration:380})}
}
function interact(){
 const standing=at(run.x,run.y)
 if(standing&&!standing.used)return go(run.x,run.y)
 let n=dirs.map(([dx,dy])=>at(run.x+dx,run.y+dy)).filter(Boolean)
 if(!n.length)return say('靠近目标后按空格，或直接点选格子')
 if(n.length===1)return go(n[0].x,n[0].y)
 show('near','选择目标',n.map(o=>button(itemPic(o)+(A.isFoe(o)?foe(o).name:o.kind==='delve'?Depths.delve(o.id).name:names[o.kind]),'walk-'+o.x+'-'+o.y,'walk')).join(''))
}
function desc(o){
 let e=A.isFoe(o)?foe(o):null
 if(e){
  let r=F.preview(P(),e,selection)
  if(!detected())return '<b>'+e.name+'　'+gold(e.tag)+'</b><div>生命 '+e.hp+'　攻击 '+e.atk+'　防御 '+e.def+'</div>'+e.desc
  return '<b>'+e.name+'　'+gold(e.tag)+'</b><div>生命 '+e.hp+'　攻击 '+e.atk+'　防御 '+e.def+'</div>'+e.desc+'<div class="mint">'+F.skills[selection].name+'　'+(r.ok?lossTxt(r)+'　战后 '+r.after:r.reason)+'</div>'
 }
 if(o.kind==='delve'){const t=Depths.delve(o.id);return '<b>'+t.name+'</b><div>'+t.desc+'</div>'}
 if(o.kind==='treasure'){const t=Explore.treasures[o.id];return '<b>珍宝 · '+t.name+'</b><div>'+t.desc+'</div>'}
 if(o.guarded)return '<b>异焰宝石 · '+names[o.kind]+'</b><div>'+F.pickupText(P(),o.kind,run.f)+'　'+(Explore.guard(R(),o)?'击败紫焰守卫后领取':'封印已解')+'</div>'
 if(o.kind==='stash')return '<b>密藏宝石</b><div>第 9 层能拿到开墙斧。点地图查看入口。</div>'+giftText(Explore.stash(run.f))
 return '<b>'+names[o.kind]+'</b><div>'+(F.pickupText(P(),o.kind,run.f)||({
    up:stairs()?'上楼':!R().rung?'需先敲响镇魂钟':'需先击败首领',down:'下楼',shop:'货卖不完。买哪样，哪样就涨价',chest:'免费锻造一次，或折成 15 金',oracle:'花金币选一道星兆，持续 5 战',smith:'花金币升级或进化装备',bell:'训练点 +1。上一层若有宝龛，敲钟后解锁'+(has(4)?'，回满能量':run.f%5===0?'，回复 2 能量':''),door:'消耗一把黄钥匙',bluedoor:'消耗一把蓝钥匙',event:'读完选一项，训练点 +1',vault:run.rooms[run.f+1]?.rung?'已解锁 · 领取一件遗物':'敲响第 '+(run.f+1)+' 层镇魂钟后回访'
 })[o.kind])+'</div>'
}
function screenCell(e){
 const rect=$('map').getBoundingClientRect()
 return {x:Math.floor((e.clientX-rect.left)/rect.width*13),y:Math.floor((e.clientY-rect.top)/rect.height*13)}
}
function tooltip(e,a){
 let tip=$('tip'),o=at(a.x,a.y);const wall=!o&&Explore.describe(run,a.x,a.y)
 tip.hidden=!(o||wall&&(wall.kind!=='wall'||has(2)))
 if(tip.hidden)return
 tip.innerHTML=o?desc(o):'<b>'+wall.name+'</b><div>'+wall.desc+'</div>'
 const finger=e.pointerType!=='mouse',height=tip.offsetHeight
 const top=finger?(e.clientY-height>=44?e.clientY-height-36:e.clientY+42):
   e.clientY+height+24<innerHeight?e.clientY+19:e.clientY-height-15
 tip.style.left=Math.max(8,Math.min(e.clientX+(finger?-tip.offsetWidth/2:16),innerWidth-tip.offsetWidth-10))+'px'
 tip.style.top=Math.max(5,Math.min(top,innerHeight-height-8))+'px'
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let lastArt=-1
reduced.addEventListener?.('change',()=>{dirty=true})
function loop(t){
 if(cinema.active()){lastTime=t;requestAnimationFrame(loop);return}
 const ready=A.revision+(globalThis.Actors?.revision||0)
 if(lastArt!==ready){lastArt=ready;dirty=true}
 if(mark&&mark.until<=t){mark=null;dirty=true}
 if(pos.strike){
   if(modal||reduced.matches||t-pos.strike.start>=pos.strike.length)delete pos.strike
   dirty=true
 }
 if(!document.hidden&&(!modal||dirty||pos.moving)){
  if(pos.moving){
    let u=Math.min(1,Math.max(0,(t-pos.start)/pos.len))
    pos.x=pos.from.x+(pos.to.x-pos.from.x)*u;pos.y=pos.from.y+(pos.to.y-pos.from.y)*u
    if(u>=1){pos.moving=false;next();mentor.update()}
    dirty=true
  }else if(!modal&&steps.length)next()
  const animate=opts.animate&&!reduced.matches
  if(dirty||animate&&t-lastDraw>32){
   A.draw({room:R(),f:run.f,aura},animate?t:0,labels,steps.length?steps:trace,hover,pos,mark&&mark.until>t?mark:null)
   dirty=false;lastDraw=t
  }
 }
 if(lastTime&&!inTown&&!run.fresh&&!run.result&&!document.hidden&&!trial)run.minutes+=Math.min(t-lastTime,250)/60000
 lastTime=t;requestAnimationFrame(loop)
}
function damageMeter(r){
 const kinds=[['phys','物理','#ece0be'],['fire','火','#ff936e'],['ice','冰','#87e3ff'],['bolt','雷','#c7a1ff'],['extra','追伤','#80dcbd'],['reflect','反伤','#e99bba']]
 const hits=kinds.filter(([k])=>r.parts[k]>0),total=hits.reduce((sum,[k])=>sum+r.parts[k],0)
 if(!total)return ''
 return '<div class="meter"><div class="meterLine">'+hits.map(([k,n,c])=>'<i style="width:'+r.parts[k]*100/total+'%;background:'+c+'"></i>').join('')+'</div>'+
 '<div class="meterKey">'+hits.map(([k,n,c])=>'<span style="color:'+c+'">'+n+' '+r.parts[k]+'</span>').join('')+'</div></div>'
}
function itemName(e){return e.name+'　'+tag(e.tag)}
function enemyStats(e){
 return '生命 '+e.hp+'　攻击 '+e.atk+'　防御 '+e.def+'　弱点 '+gold(e.weak)
}
let eclipse=false,activeMask=0
function battleAdvice(p,e,r){
 const rank=p.base.rank
 if(run.f===1&&e.id===7&&rank===1){
   const armor=p.atk<=e.def&&r.reason==='无法击穿'?'攻击 '+p.atk+' 没超过防御 '+e.def+'。':''
   return armor+'回营后选「结束远征」，再找赤砚用 1 训练点升到二阶。'
 }
 if(run.f===2&&e.id===6){
   const left=k=>run.rooms[1]?.objects.some(o=>o.kind===k)
   if(rank<3)return left('event')?'先回一层读右下角那本书，结算后找赤砚升阶。':'敲钟、读回想攒训练点，回营升到三阶再来。'
   if(left('chest')||left('atk'))return '回一层，'+[left('chest')?'左上角开箱选骑士剑':'',left('atk')?'右上角取赤晶':''].filter(Boolean).join('，')+'。'
   if(p.energy<3&&left('event'))return '去一层右下角签收来信，补充生命和能量。'
   if(p.energy<3)return '下楼用平斩打赢几场，攒够 3 点能量再用落雷。'
 }
 return '先暂避，换个战技再试试。'
}
function battle(o,sel,awaken=false){
 Duel.clearQuick()
 const sc=modal==='battle'?$('dialog').querySelector('.content').scrollTop:0
 const detail=modal==='battle'&&$('dialog').querySelector('.duelDetail[open]')
 const guide=modal==='battle'&&$('battleGuide')&&!$('battleGuide').hidden
 focus=o;selection=sel;eclipse=awaken&&o.kind==='boss'
 const p=P(),e=eclipse?F.eclipse(foe(o)):foe(o),scan=detected()
 const moves=F.skills.map(sk=>({sk,v:F.preview(p,e,sk.id,activeMask,strategy)})),r=moves[sel].v
 if(o.kind==='boss'&&modal!=='battle')S.scene('boss')
 const safer=!r.ok&&scan?moves.filter(t=>t.v.ok).sort((a,b)=>a.v.loss-b.v.loss||a.sk.cost-b.sk.cost)[0]:null
 const cards=moves.map(({sk:s,v},i)=>{
   const cost=i?'−'+s.cost:'+'+(1+(p.amp.recover||0))
   return button(pic('skills',i)+'<span>'+s.name+' <small>'+cost+'</small></span><b class="'+(!scan?'':v.loss||!v.ok?'red':'mint')+'">'+(scan?v.ok?lossTxt(v):v.reason:'未检测')+'</b>','cast-'+i,i===sel?'active':'',p.energy<s.cost)
 }).join('')
 const guideText='<div id="battleGuide" '+(guide?'':'hidden')+'>'+
 '<p><b>选招</b>　点一张战技卡，或按 1 到 4 换招。金色数字是能量变化。平斩赢了回能量，其他招式花能量。'+(scan?'红字是这场要掉的血，战后回血另算。':'捡到一层的战力检测仪，就能比较每招会掉多少血。')+'</p>'+
 '<p><b>出战</b>　点「出战」或按回车，整场自动打完。可以开倍速，也可以跳过演出，结果都一样。'+(opts.quick?'用当前这招能无伤打赢，普通战斗就会直接结算。':'')+'</p>'+
 '<p><b>暂避</b>　退回地图，不扣血，也不花能量。选「死战并回营」会战死，随后结算。</p></div>'
 const losing=!r.ok&&['生命不足','无法击穿'].includes(r.reason)
 const end=losing?F.lastStand(p,e,sel,activeMask,strategy):null
 const trace=end||r
 const turns=t=>t.log.map((v,i)=>'<div class="turn"><span>'+(i+1)+'</span><span>造成 '+v.hit+'</span><span>承受 '+v.counter+'</span><span>'+v.note+'</span></div>').join('')
 const recap=scan?'<details class="duelDetail"><summary>逐回合推演　·　'+trace.rounds+' 回合</summary>'+damageMeter(trace)+
 (end?.previous?turns(end.previous)+line('沙漏逆转 · 再战'):'')+turns(trace)+(end?hint(end.summary):'')+'</details>':''
 const advice=losing&&!safer?battleAdvice(p,e,r):''
 const penalty=r.ok?'<div class="forecast"><span>'+(r.loss?'承伤 <b class="red">'+r.loss+'</b>':'<b class="mint">无伤</b>')+'</span>'+(r.heal?'<span>回复 <b>+'+r.heal+'</b></span>':'')+'<span>生命 <b>'+p.hp+(p.hp===r.after?' / '+r.maxHp:' → '+gold(r.after))+'</b>'+(r.lv>p.lv?' '+tag('升级'):'')+'</span></div>':
 hint(safer?'换用「'+gold(safer.sk.name)+'」可获胜，战后还剩 '+gold(safer.v.after)+' 生命。':'<span class="red">'+r.reason+'。</span>'+advice)
 const challenge=o.kind==='boss'?'<div class="challenge '+(eclipse?'awakened':'')+'"><div>'+gold(eclipse?'蚀相已唤醒':'可选挑战 · 蚀相')+'<small>首领会变强。打赢后多拿 12 余烬、1 次重抽和蚀印。</small>'+eclipseCost(p,o,sel)+'</div>'+button(eclipse?'恢复常态':'唤醒蚀相','awaken')+'</div>':''
 const banner=o.kind==='boss'?Lords.panel(e):'<div class="enemy encounter z'+region()+'">'+itemPic(o,'large')+'<div><h3>'+e.name+'</h3>'+tag(e.tag)+'<span>弱点 · '+gold(e.weak)+'</span><div class="foeStats"><span>生命 '+e.hp+'</span><span>攻击 '+e.atk+'</span><span>防御 '+e.def+'</span></div></div></div>'
 show('battle',o.kind==='boss'?'首领战':'战斗预演','<div class="foeBrief">'+banner+
 '<div class="foeMove">'+e.desc+'</div>'+tactics(p,e)+challenge+
 '<div class="rewards">'+pic('loot',1)+' +'+r.gold+'　'+ic('stars','cyan')+' 经验 +'+e.xp+'　'+ic('camp','orange')+' 余烬 +'+e.embers+'</div>'+
 '</div><div class="moveBrief"><div class="chooseMove"><b>选择战技</b><button id="howFight" type="button" data-go="howfight" aria-controls="battleGuide" aria-expanded="'+!!guide+'">如何战斗</button><span>'+ic('bolt')+' 能量 '+gold(p.energy+' / '+p.maxEnergy)+'</span></div>'+
 guideText+'<div class="casts">'+cards+'</div><div class="moveDesc">'+F.skills[sel].desc+'</div>'+mentor.battleTip(end?.defeat&&!safer,moves,sel,scan,o.invader)+'</div>'+armory.actives(p,activeMask)+supplyLink(p,r)+
 (scan?penalty+recap:hint('一层入口附近有面镜子。捡起战力检测仪，就能提前看战损。'))+boonPanel()+
 group(button('暂避','close')+(safer?button('换用'+safer.sk.name,'recommend-'+safer.sk.id,'primary'):end?.defeat?trial?button('结束试走','trial'):button('死战并回营','lose','danger'):end?.stalemate?button('僵局 · 返回地图','close'):button(touchUI()?'出战':'出战　↵','fight','primary',!r.ok))),'wide battlePanel')
 const dlg=$('dialog'),body=dlg.querySelector('.content'),actions=body.lastElementChild
 const foot=document.createElement('div')
 foot.className='content combatFoot'
 if(scan){
   const note=r.ok?'<span>战后 '+gold(r.after)+' 生命</span> <span>'+gold(r.energy)+' 能量</span>':'<span class="red">'+(end?.stalemate?'双方都无法取胜':end?.fatal?'第 '+end.fatal.round+' 回合致命':r.reason)+'</span>'
   foot.innerHTML='<div class="costNote">'+note+'</div>'
 }
 foot.append(actions);dlg.append(foot)
 if(detail&&body.querySelector('.duelDetail'))body.querySelector('.duelDetail').open=true
 const learn=mentor.firstFight()
 dlg.classList.toggle('firstBout',learn)
 if(learn&&scan&&r.ok&&r.loss){
   const better=moves.find(m=>m.v.ok&&!m.v.loss)
   if(better)body.querySelector('[data-go="cast-'+better.sk.id+'"]')?.classList.add('suggestCast')
 }
 body.scrollTop=sc
 hud()
}
function duelCue(type,sel){
 if(type==='fatalWind'||type==='fatalHit'){S.play(type);return}
 if(S.duel)S.duel(type,sel)
 else if(type!=='wind'||sel)S.play(({wind:'skill',impact:'hit',hurt:'hurt',finish:'kill',quick:'hit'})[type])
}
async function playDuel(o,e,r,life,max,sel,lethal=false){
 skip=false;ani=true
 try{
   const sprite=A.spriteInfo(o,run.f)
   const body=Duel.stage({life,max,sel,foe:e,zone:region(),hero:Pact.origins[run.path||0].name,sprite,pic,bar,lethal})
   show('duel',pic('skills',sel)+F.skills[sel].name+(lethal?'　·　死战':''),body+group('<button type="button" id="duelRate" aria-label="切换战斗速度">×1 倍速</button>'+button(touchUI()?'跳过演出':'跳过演出　↵','skip','primary')),'duelWindow',true)
   return await Duel.run({result:r,life,max,foe:e,sprite,lethal,repeat:lethal&&meta.rebuild?.deaths>1,fast:opts.fast,skip:()=>skip,cue:duelCue,lord:(index,beat)=>S.lord?.(index,beat)})
 }catch(err){console.error('战斗演出未完成',err)}
 finally{ani=false}
}
async function fight(quick=false){
 if(ani||!focus||!R().objects.includes(focus))return
 Duel.clearQuick()
 const o=focus,e=eclipse?F.eclipse(foe(o)):foe(o),p=P(),life=p.hp,max=p.maxHp,sel=selection,r=F.fight(p,e,sel,activeMask,strategy)
 if(!r.ok)return
 Legacy.win(run,e)
 Debrief.record(run,e,r);battleNotes(r,o)
 if(run.boon&&!--run.boon.left){shiftBoon(run.boon.id,-1);log('星兆消散 · '+fates[run.boon.id].name);delete run.boon}
 run.streak=r.loss===0?(run.streak||0)+1:0
 const origin={x:run.x,y:run.y,left:o.x===run.x?pos.left:o.x<run.x}
 erase(o);run.x=o.x;run.y=o.y;run.walked++
 if(o.kind==='boss')run.unread=run.f/5-1
 if(e.awakened){
   (run.eclipse??=[]).push(e.id);F.grant(p,{rerolls:1})
   if(!trial)recordSeals()
 }
 const name=foe(o).name
 if(!trial&&!meta.foes.includes(name))meta.foes.push(name)
 log('击败'+e.name+'　'+lossTxt(r)+'　金币 +'+r.gold)
 selection=0;save()
 if(Duel.moving(opts)&&!quick)await playDuel(o,e,r,life,max,sel)
 else duelCue(quick?'quick':'finish',sel)
 hide(true);jump();pos.left=origin.left;sync()
 if(quick||!Duel.moving(opts)){
   const moving=Duel.moving(opts)
   if(moving){
     pos.strike={origin,foe:A.spriteInfo(o,run.f),start:now(),length:opts.fast?156:255}
     Duel.quick($('float'),o,sel,opts.fast)
   }
   const el=document.createElement('b')
   el.className='quickResult'+(moving?'':' still');el.textContent=lossTxt(r)
   if(r.loss)el.style.color='#ffac8e'
   el.style.left=(o.x+.5)*100/13+'%';el.style.top=(o.y+.5)*100/13+'%'
   $('float').append(el);setTimeout(()=>el.remove(),680)
 }
 if(quick&&meta.ruinedCamp&&!trial&&run.f===1&&p.kills===1&&p.base.rank>=2&&!meta.lessons?.includes('skip')&&!meta.lessons?.includes('apprentice')){
   mentor.mark('apprentice');say('无伤快战 · 获胜'+e.name+'<br>可在设置中关闭快战')
 }
 if(!quick)say('承伤 '+r.loss+'　回复 '+r.heal+'　生命 '+p.hp+' / '+p.maxHp+(r.summary?'<br>'+r.summary:''))
 if(o.invader)Flare.reward('unlock','异焰消散 · 宝石解封',e.name+'　·　'+lossTxt(r),itemPic(o))
 else if(o.kind==='boss')Flare.reward('boss',e.awakened?'蚀相击破':'首领击破',e.name+'　·　'+lossTxt(r),itemPic(o))
 else if(run.streak>=3&&(run.streak===3||run.streak%5===0))Flare.reward('synergy','无伤连胜 × '+run.streak,'生命 '+p.hp+'　·　金币 +'+r.gold,pic('skills',0))
 checkProgress()
}
function activeLinks(){return F.synergies(P()).filter(t=>t.active)}
function announceLinks(before){
 const links=activeLinks().filter(t=>!before.some(v=>v.id===t.id))
 if(!links.length)return false
 for(const t of links)log('共鸣 · '+t.name+'　'+t.desc)
 Flare.reward('synergy',links.map(v=>v.name).join(' · '),links[0].desc)
 hud();save();return true
}
function linkText(t){
 if(!t.links.length)return ''
 return F.synergies(P()).filter(s=>t.links.includes(s.name)).map(v=>'<small class="linkOn">'+ic('stars')+' 即刻共鸣 · '+v.name+'　'+v.desc+'</small>').join('')
}
function offering(){
 if(run.imprintDue)return run
 // Old saves may already have rung several bells. Their effects start here.
 const held=run.imprints||[],f=1+held.length*5
 if(f>26||f>run.high||!run.rooms[f]?.rung)return null
 const r={...run,f,imprints:held.slice(),imprintDue:true}
 return Imprints.choices(r).some(t=>!held.includes(t.id)&&r.p.base.capacity+(t.base.capacity||0)>=3)?r:null
}
function imprintView(){
 const source=offering(),previews=[]
 if(!source)return
 const cards=Imprints.choices(source).map((t,i)=>{
  const n=Imprints.count(run,i),path=Imprints.paths[i],q=clone(P())
  const chosen=Imprints.take({...source,p:q,imprints:[...(run.imprints||[])]},t.id)
  if(chosen)previews.push({name:t.name,q})
  const rows=path.bonds.map(b=>'<small class="'+(n>=b.n?'done':n===b.n-1?'almost':'')+'">'+(b.n<=n?'✓ ':b.n===n+1?'✦ ':'◇ ')+b.n+' 枚　'+b.desc+'</small>').join('')
  const slot='<span class="beads">'+[0,1,2,3].map(k=>'<i class="'+(k<n?'on':k===n?'plus':'')+'"></i>').join('')+'</span>'
  return '<button class="imprint" style="--tint:'+path.color+'" data-go="imprint-'+t.id+'" '+(!chosen?'disabled':'')+'><span>'+path.name+'　'+(n+1)+' 枚</span>'+pic('sigils',t.icon)+'<b>'+t.name+'</b><span>'+t.desc+'</span>'+slot+'<span class="bonuses">'+rows+'</span><strong>'+(chosen?(chosen.bond?'激活共鸣':'刻入命印')+(touchUI()?'':'　['+(i+1)+']'):'能量上限不足')+'</strong></button>'
 }).join('')
 const text=source!==run?'这座钟还有一枚命印没选。':run.f===1&&P().base.rank===1?'挑一枚命印，这趟远征都能用。刚拿到的训练点，战死也能带回去。':run.f===1&&P().base.rank===3?'上二层前留 3 点能量。用落雷，守门人前两轮都没法还手。':'同系命印凑到 2 枚、4 枚，各共鸣一次。'
 show('imprint',Dawn.header('vow','钟鸣授印','第 '+num(source.f)+' 层'+(source===run?'　·　训练点 +1':'')),hint(text)+'<div class="imprintList">'+cards+'</div>'+compare(previews),'broad covenant',true)
}
function inheritance(){
 const s=Legacy.status(meta),p=Balance.stats(s.rank)
 return '训练 '+s.rank+' 阶　·　基础生命 '+p.maxHp+'　攻击 '+p.atk+'　防御 '+p.def
}
function legacyPanel(){
 return pane((run.mode==='daily'?'每日统一训练':'本局训练')+' '+P().base.rank+' 阶　'+gold('镇魂钟 '+run.bells+'　旧时回想 '+run.memories+'　训练点 +'+(run.bells+run.memories)))+boonPanel()
}
function imprintsPanel(){
 const held=run.imprints||[]
 return line('钟鸣命印　'+held.length+' / 6')+held.map(id=>{
   const t=Imprints.list[id],path=Imprints.paths[t.path]
   return row(pic('sigils',t.icon),t.name+'　'+tag(path.name),t.desc)
 }).join('')+Imprints.paths.map((t,i)=>{
   const n=Imprints.count(run,i)
   return row(pic('sigils',t.icon),'<span style="color:'+t.color+'">'+t.name+'　'+n+' 枚</span>',t.bonds.map(b=>b.n<=n?gold('✦ '+b.desc):b.n+' 枚 · '+b.desc).join('<br>'))
 }).join('')+hint('第 1、6、11、16、21、26 层敲钟时选择。已敲过的钟无法重选。')
}
function level(){
 let p=P(),choices=F.levelChoices(p,run.seed+'-lv-'+(p.lv-p.pending)+'-'+run.lvlRoll)
 if(!choices.length){p.pending=0;F.grant(p,{atk:2});sync();hide(true);return}
 const lv=p.lv-p.pending+1
 const title=Dawn.header('rise','骑士升级　<em>Lv. '+num(lv)+'</em>','攻击 +1　 防御 +1　 生命上限 +12')
 show('level',title,line('选择一项天赋'+(p.pending>1?'　还可选 '+p.pending+' 次':''))+
 Dawn.gifts(choices,talentPic,linkText)+
 compare(choices.map(t=>{const q=clone(p);F.learn(q,t.id);return {name:t.name,q}}))+
 group(button(ic('undo')+' 重抽　× '+p.rerolls,'reroll','',!p.rerolls)),'broad awakening',true)
}
function bossStory(){
 const [title,text]=L.bosses[run.unread],pact=Pact.oaths[run.unread]
 show('reveal','钟声之后',(run.unread===5?'<div class="sunVerdict"></div>':banner(region()))+line(title)+'<p class="prose">'+text+'</p>'+
 (pact?line('首领契约 · 仅限本次远征')+row(pic('skills',pact.pic),pact.name,pact.desc):'')+
 group((pact?button('接受契约','swear','primary'):'')+button(pact?'拒绝契约':'收入手记','record',pact?'':'primary')),'wide',true)
}
function compare(options){
 if(!detected()||!options.length)return ''
 const ps=[{name:'当前',q:P()},...options]
 const dist=o=>Math.abs(run.x-o.x)+Math.abs(run.y-o.y)+(o.invader?100:0)
 const entries=R().objects.filter(A.isFoe).sort((a,b)=>dist(a)-dist(b)).map(o=>[o,run.f])
 const target=(Math.floor(run.f/5)+1)*5
 if(!find('boss')&&target<=(run.abyss?50:30))entries.push([{kind:'boss'},target])
 if(!entries.length)return ''
 const rows=entries.map(([o,f])=>{
   const cost=ps.map(({q})=>F.preview(q,F.enemy(q,f,o.id,o.kind,o.invader,o.mimic),selection))
   const best=Math.min(...cost.map(v=>v.ok?v.loss:Infinity))
   const e=F.enemy(P(),f,o.id,o.kind,o.invader,o.mimic)
   return '<tr><td>'+pic(...A.spriteInfo(o,f))+' '+(f!==run.f?f+' 层':'')+e.name+'</td>'+
   cost.map((v,i)=>'<td class="'+(i&&v.ok&&v.loss===best&&v.loss<cost[0].loss?'mint':!v.ok||v.loss>cost[0].loss?'red':'')+'">'+(v.ok?lossTxt(v):v.reason==='生命不足'?'致命':'不破防')+'</td>').join('')+'</tr>'
 }).join('')
 return '<details class="compare"><summary>战损对照 · '+F.skills[selection].name+'</summary><table><thead><tr><th>魔物</th>'+ps.map(t=>'<th>'+t.name+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table>'+hint('每行都从你现在的生命和能量算起，上一场的战损不会带到下一行。')+'</details>'
}
function treasureRow(t,owned=has(t.id)){
 const visited=run.rooms[t.floor],here=t.floor===run.f
 const state=owned?'已取得':visited?'待拾取':'未抵达'
 const btn=owned?(t.id===1?button('层间地图','floors','toFloor'):tag('生效中')):here?button('定位','findtreasure'):visited&&has(1)?button('飞渡','warp-'+t.floor):ic('ring')
 return '<article class="treasureCase '+(owned?'treasureOn':visited?'revealed':'sealedCase')+'">'+
   '<div class="relicSocket">'+pic('extras',t.id)+'</div><div class="grow"><span>'+num(t.floor)+' 层　·　'+state+'</span><b>'+t.name+'</b></div>'+btn+
   '<small>'+t.desc+'</small></article>'
}
function treasures(){
 show('treasures','珍宝册　'+gold(run.treasures.length+' / 6'),hint('珍宝只管这一趟。拿到飞羽后，点楼层就能回去捡漏。')+
 '<div class="treasureShelf">'+Explore.treasures.map(t=>treasureRow(t)).join('')+'</div>'+
 (has(2)?pane('开墙斧　·　'+(R().axe?'本层已使用':'还能用。点普通内墙，或用方向键撞墙，再确认是否劈开')):'')+
 group(button('返回','close')),'broad')
}
function wallView(a){
 const info=Explore.describe(run,a.x,a.y)
 if(!info||!Explore.canOpen(run,a.x,a.y)){
   if(Explore.warded(R(),a.x,a.y))say('先打倒守卫，才能解开封印')
   else if(info)say(info.kind==='shortcut'?'生命不足，无法穿过暗道':'本层已经使用过开墙斧')
   S.play('blocked');return
 }
 if(info.kind==='wallGold'||info.kind==='wallXP'||info.kind==='secret')return openWall(a)
 focus=a
 const axe=info.kind==='wall'
 const cache=find('stash')
 const advice=cache?(Math.abs(cache.x-a.x)+Math.abs(cache.y-a.y)===1?'墙后就是密藏。':'密藏在另一面墙后。现在用掉斧子，这层的密藏就拿不到了。先打开地图（G）找入口。'):'每层只能劈开一面墙。离开后再回来也一样。'
 show('wall',axe?'开墙斧 · 每层一次':info.name,row(pic('extras',info.icon),info.name,info.desc)+(axe?hint(advice):hint('当前生命 '+P().hp+' / '+P().maxHp))+
 group(button('保留','close')+button(axe?'劈开':info.kind==='shortcut'?'挤过暗道':'饮用','openwall','primary')))
}
function openWall(a){
 if(Math.abs(run.x-a.x)+Math.abs(run.y-a.y)!==1)return
 const t=Explore.open(run,a.x,a.y)
 if(!t)return
 if(modal)hide(true)
 const msg=t.kind==='wall'?'墙塌了，路通了':t.kind==='secret'?'星痕碎裂，暗室开启':t.kind==='shortcut'?'暗道开启　生命 −'+Math.abs(t.delta.hp):giftText(t.delta)
 log(t.name+' · '+msg);moveTo(a);sync();pop(msg,a)
 Flare.reward('gift',t.name,msg,pic('extras',t.icon));checkProgress()
}
const fates=[
 {name:'炬星',desc:'攻击 +9，每场首击追伤 +30。',pic:1,base:{atk:9,first:30}},
 {name:'长城',desc:'防御 +8，每场首次受伤减 20 点。',pic:2,base:{def:8,guard:20}},
 {name:'返青',desc:'获胜后回复 45 生命。敌人每次出手，反刺 6 点。',pic:5,base:{drain:45,thorn:6}},
 {name:'裂云',desc:'攻击无视 12 点防御。除平斩外，每击追伤 +9。',pic:3,base:{shred:12,spark:9}},
 {name:'夜猎',desc:'面对精锐和首领时，攻防各 +14。',pic:0,base:{boss:14,elite:14}},
 {name:'星雨',desc:'每击追加冰、火、雷伤害，各 5 点。',pic:9,base:{fire:5,ice:5,bolt:5}}
]
function boonPanel(){
 const b=run.boon
 if(!b)return ''
 const t=fates[b.id]
 return row(pic('skills',t.pic),'星兆 · '+t.name+'　'+tag('余 '+b.left+' 战'),t.desc)
}
const oraclePrice=()=>price(24+run.f+run.high)
function oracle(){
 const cost=oraclePrice()
 const ids=[0,1,2].map((i)=>((run.f-3)/5+i*2)%6)
 show('oracle','占卜师 · 缇娅',row(pic('extras',7,'large'),'“先别动。你肩上沾了颗星，我替你摘下来。”','星兆持续 5 战。底价 24 金，另加当前层数和本局最高层数。'+(has(3)?'　贵宾七折':''),gold(P().gold+' 金'),'visitorHead z2')+boonPanel()+
 (run.boon?hint('换一颗，原来的星兆就消失了。走路和上下楼都不算次数。'):'')+
 ids.map(i=>{const t=fates[i];return row(pic('skills',t.pic),t.name,t.desc,button(cost+' 金','divine-'+i,'primary',F.wallet(P())<cost))}).join('')+
 group(button('离开','close')),'wide')
}
function shiftBoon(id,m){
 for(const [k,v] of Object.entries(fates[id].base))P().base[k]=(P().base[k]||0)+v*m
 F.refresh(P())
}
function divine(i){
 if(modal!=='oracle'||!fates[i]||!F.pay(P(),oraclePrice()))return
 if(run.boon)shiftBoon(run.boon.id,-1)
 run.boon={id:i,left:5};shiftBoon(i,1);log('未来五战 · '+fates[i].name)
 hide();sync();Flare.reward('unlock','星兆 · '+fates[i].name,'持续五战',pic('skills',fates[i].pic))
}
function nearestSupply(){
 if(!has(1))return null
 return Object.keys(run.rooms).map(Number).filter(f=>{const room=run.rooms[f],s=RouteGuide.target(room,'shop');return s&&safePath(room,room.start,s)}).map(f=>{
  const item=F.shop(P(),f,'').find(v=>v.id==='potion')
  return {f,cost:item.cost}
 }).sort((x,y)=>x.cost-y.cost||y.f-x.f)[0]
}
function supplyLink(p,v){
 if(v.ok&&v.loss<p.hp*.45||p.hp>=p.maxHp||!detected())return ''
 const shop=nearestSupply()
 if(!shop||F.wallet(p)<shop.cost||!F.canPotion(p))return ''
 return button(pic('loot',2)+'<span>还可补给　'+shop.f+' 层药剂 '+shop.cost+' 金</span><strong>'+p.gold+' 金　'+ic('arrow')+'</strong>','supply-'+shop.f,'supplyLink')
}
function shop(){
 const p=P(),stock=F.shop(p,run.f,run.seed+'-market-'+run.f)
 show('shop','渡鸦商人　'+gold(p.gold+' 金'),shopReturn()+abyssTrade()+(p.amp.ledger?hint('欠账 '+(p.base.debt||0)+' 金 · 可动用 '+F.wallet(p)+' 金。每到新层，欠款增加 8%。'):'')+row(pic('mobs',9),'“还有没有？有啊。再拿一件可就不是这个价喽。”','货不限量。买哪样，哪样就在这家店涨价。基础价最低打四折。'+(has(3)?'　贵宾另享七折。':'　每五层一间店。'),'','visitorHead z0')+
 stock.map(t=>row(['energy','rerolls'].includes(t.id)?pic('skills',t.id==='energy'?3:15):itemPic({kind:t.id}),t.name+'　'+tag('已购 '+t.count),t.desc+'　'+gold('下次 '+t.nextCost+' 金'),
 cart(p,t))).join('')+
 compare(['atk','def'].flatMap(id=>{let q=clone(p);return F.buy(q,run.f,run.seed+'-market-'+run.f,id)?[{name:id==='atk'?'购赤晶':'购碧晶',q}]:[]}))+group(button('离开','close')),'wide')
}
function onUpgrade(source,slot,item,previous){
 const set=Evolution.divineSet(P(),item.set)
 log((item.tier===3?'铸成':previous?'重铸':'取得')+'「'+item.name+'」　'+item.grade+'　'+Dawn.diff(item,previous))
 if(item.tier===3){
  const bonus=set.bonuses.find(b=>b.need===set.count)
  if(bonus)log(set.name+' '+set.count+' 件 · '+bonus.name+'　'+bonus.desc)
 }
 if(source==='chest')claimForge()
 sync()
 if(source==='smith')armory.open('smith')
 Dawn.forge(item,previous,armory.icon,source==='smith',set)
}
function talents(tab=0){
 const p=P(),have=m=>m.type==='talent'?p.talents[m.id]:p.relics.includes(m.id)
 const combos=F.synergies(p).map(t=>({...t,missing:t.members.filter(m=>!have(m)).length})).sort((a,b)=>a.missing-b.missing)
 const xs=[F.talents(p),F.relics(p),combos,run.imprints||[]]
 show('stars','星火回路','<div class="tabs">'+['天赋','遗物','联动','命印'].map((t,i)=>button(t+' '+(i===2?xs[i].filter(v=>v.active).length:xs[i].length),'stars-'+i,i===tab?'active':'')).join('')+'</div>'+
 (tab===0?riteList()+legacyPanel()+group(button(ic('book')+' 本局战报','debrief'))+line('出身与契约')+[Pact.origins[run.path||0],...(run.oaths||[]).map(id=>Pact.oaths[id])].map(t=>row(pic('skills',t.pic),t.name,t.desc)).join('')+line('远征天赋'):'')+
 (tab===3?imprintsPanel():xs[tab].map(t=>tab===2?row(ic('stars',t.active?'orange':t.missing===1?'cyan':''),t.name+'　'+(t.active?gold('已共鸣'):tag('缺 '+t.missing+' 项')),t.members.map(m=>have(m)?'<span class="mint">✓ '+m.name+'</span>':(m.type==='talent'?'天赋 · ':'遗物 · ')+m.name).join(' + ')+'<br>'+t.desc):row(tab===1?pic('sigils',t.id%16):talentPic(t),t.name+'　'+tag(t.school)+(t.level?gold('　'+t.level+' / '+t.max):''),t.desc)).join('')||
 pane(tab===0?'每次升级，从 3 项天赋里挑 1 项。远征结束时清空。':'紫色的回声宝龛藏有遗物。敲响下一层的镇魂钟，再回来取走它。'))+(tab===3?'':hint('把列出的天赋或遗物凑齐就能共鸣。几组可以同时生效。')),'wide')
}
function book(all=false){
 let p=P(),listed=[]
 if(all){
  for(let i=0;i<3;i++)for(let j=0;j<8;j++)listed.push([F.enemy(p,10*i+1,j),i?pic('higher',j+(i-1)*8):pic('mobs',j)])
  for(let f=31;f<=Math.max(run.high,meta.best);f+=5)for(let j=0;j<8;j++)listed.push([F.enemy(p,f,j),pic(...A.spriteInfo({kind:'enemy',id:j},f))])
  for(let i=1;i<=(Math.max(meta.best,run.high)>30?10:6);i++)listed.push([F.enemy(p,5*i,0,'boss'),pic(...A.spriteInfo({kind:'boss',id:i-1},5*i))])
 }else for(const o of R().objects.filter(A.isFoe))listed.push([foe(o),itemPic(o),o])
 show('book','魔物志','<div class="tabs">'+button(detected()?'本层战损':'本层敌人','book',all?'':'active')+button(Math.max(run.high,meta.best)>30?'七境图鉴':'三境图鉴','book-all',all?'active':'')+'</div>'+
 (listed.map(([e,img,o])=>{
  let v=F.preview(p,e,selection)
  return row(img,itemName(e),(all?L.regions[e.floor>30?3+Math.floor((e.floor-31)/5):Math.floor((e.floor-1)/10)]+' · '+e.lore+'<br>':enemyStats(e)+'<br>')+e.desc,
    all?(meta.foes.includes(e.name)?tag('已击败'):''):button((detected()?(v.ok?lossTxt(v):v.reason)+'　':'')+'前往预演','walk-'+o.x+'-'+o.y))
 }).join('')||pane('这层安静下来了。'))+hint(all?'图鉴按区域收录魔物和首领。实际数值和词缀请看本层敌人。':!detected()?'取得第一层的战力检测仪后可查看战损。':'战损按「'+F.skills[selection].name+'」估算。路上遇到阻碍会先停下。'),'wide')
}
function returnGuide(){
 if(!has(1))return ''
 const visits=RouteGuide.targets(run),buckets=[['potion','药水'],['shop','商人'],['smith','铁匠'],['oracle','占卜']]
 const order=Object.keys(run.rooms).map(Number).sort((a,b)=>b-a)
 const quick=(f,k,n)=>button(num(f)+' 层 · '+n,'route-'+f+'-'+k,'guideLink')
 const relics=visits.map(t=>quick(t.f,t.kind,({stash:'密藏',event:'回想',treasure:'珍宝',vault:'宝龛',invader:'异焰守卫',guarded:'守护宝石'})[t.kind]))
 const sites=buckets.map(([k,n])=>{
   const available=order.filter(i=>RouteGuide.target(run.rooms[i],k))
   if(!available.length)return ''
   let f=available[0]
   if(k==='shop'){
     const amount=i=>F.shop(P(),i,'').find(t=>t.id==='potion').cost
     f=available.sort((a,b)=>amount(a)-amount(b))[0]
     n+=' · 药 '+amount(f)+' 金'
   }
   return quick(f,k,n)
 }).join('')
 return '<div class="returnGuide">'+line('飞羽引路')+hint('点目标就能飞过去。碰上锁门、密藏外墙或会掉血的战斗，会先停下来。')+
  '<div>'+sites+'</div>'+(relics.length?'<div>'+relics.join('')+'</div>':'')+'</div>'
}
function floors(){
 let rooms=Object.keys(run.rooms).map(Number).reverse()
 show('floors','层间地图',routeTools()+(has(1)?returnGuide():hint('第 5 层能捡到飞羽。现在先走楼梯，金色上楼，蓝色下楼。'))+rooms.map(i=>{
   let r=run.rooms[i],list=r.objects.map(o=>o.kind),remaining=list.filter(k=>['enemy','elite','boss'].includes(k)).length
   return row(pic('loot',i===run.f?10:11),num(i)+'　'+r.name+'　'+(r.rung?gold('已鸣钟'):'未鸣钟'),'敌人 '+remaining+'　'+(list.includes('chest')?'宝箱　':'')+(list.includes('shop')?'商人　':'')+(list.includes('event')?'旧时回想　':'')+(list.includes('treasure')?gold('珍宝　'):'')+(list.includes('smith')?'铁匠　':'')+(list.includes('oracle')?'占卜师　':'')+(r.objects.some(t=>t.invader)?'<span class="riftText">乱入　</span>':'')+(list.includes('stash')?gold('密藏　'):'')+(has(2)&&!r.axe?'斧可用　':'')+(list.includes('vault')?(run.rooms[i+1]?.rung?gold('宝龛可领'):'宝龛封印'):''),button(i===run.f?'所在层':has(1)?'飞渡':'缺飞羽','warp-'+i,'',i===run.f||!has(1)))
 }).join(''))
}
function eventView(){
 let it=L.scene(run.f,meta)
 show('event','旧时回想 · '+it.title,thread(true)+hint('选哪一个都得 '+gold('1 训练点')+'。')+(it.count>=3?'':banner(region()))+remembrance(it)+it.choices.map((t,j)=>button('<b>'+t.name+'</b><small>'+t.vow+'　·　'+(giftText(t.gift)||'训练点 +1')+'</small>','choose-'+j,'choice')).join(''))
 S.play('story')
}
function choose(j){
 let o=focus,it=L.scene(run.f,meta),t=it.choices[j]
 F.grant(P(),t.gift);run.memories++;if(run.f<=30)run.vows[j]++;run.notes.unshift([run.f,it.title,it.text+'\n\n「'+t.name+'」\n'+t.result]);log('回声 · '+it.title+'　'+t.vow+' +1')
 erase(o);moveTo(o);sync();S.play('level')
 show('letter',it.title,'<p class="prose">'+t.result+'</p>'+pane(t.vow+' +1　'+giftText(t.gift)+'　'+gold('训练点 +1'))+thread()+trackingButtons()+group(button('继续前行','close','primary')))
}
function story(history=false){
 if(!run.read){run.read=true;sync()}
 const notes=[...run.notes,[0,L.intro.title,L.intro.text]]
 show('story','远征日志',(run.notes.length?banner(region()):banner(4))+'<div class="tabs">'+button('旅途手记','story',!history?'active':'')+button('行动记录','story-log',history?'active':'')+'</div>'+
 (history?(run.messages.map(v=>'<div class="record">'+gold(num(v[0])+' 层')+v[1]+'</div>').join('')||hint('这页还是空的。')):
 thread()+trackingButtons()+journeyInfo()+notes.map(([f,title,body],i)=>'<details '+(i?'':'open')+'><summary>'+(f?num(f)+' 层':'序章')+'　'+title+'</summary><p class="prose">'+body+'</p></details>').join('')),'wide')
}
function trialMode(){
 if(!trial){
  trial=run;run=clone(run);jump();hud();S.play('warp');say(touchUI()?'再点「结束」，可回溯或保留路线。':'试走中。再按 R 选回溯，或保留这段路。');return
 }
 show('trial','试走结果',hint('第 '+trial.f+' 层 → 第 '+run.f+' 层　·　行走 '+(run.walked-trial.walked)+' 步　·　击败 '+(P().kills-trial.p.kills)+' 名敌人')+pane(['hp','atk','def','gold','key','bluekey','energy'].map(k=>giftLabels[k]+' '+gold(diff(k))).join('　'))+hint('「回溯」会退回试走前，刚才花的钱也会还给你。「保留路线」会把这段进度存下来。')+group(button('回溯','rewind')+button('保留路线','commit','primary')))
}
function recordSeals(){
 meta.bosses=[...new Set([...(meta.bosses||[]),...(run.eclipse||[])])]
}
function finishTrial(keep){
 if(!keep)run=trial
 else for(const [n,r] of Object.entries(run.rooms)){
   const raw=Tower.reference(run.seed,Number(n),P(),r)
   for(const o of raw.objects.filter(A.isFoe)){
    if(r.objects.some(v=>same(v,o)))continue
    const name=F.enemy(P(),Number(n),o.id,o.kind,o.invader,o.mimic).name
    if(!meta.foes.includes(name))meta.foes.push(name)
   }
 }
 if(keep)recordSeals()
 trial=null;hide(true);selection=0;jump();sync();S.play('warp');ambient()
}
const availableEndings=()=>[true,true,run.vows[0]>=7,run.vows[0]>=4&&run.vows[1]>=4&&P().relics.length>=8]
function finale(){
 if(trial)return trialMode()
 const choices=availableEndings()
 S.scene('verdict')
 show('finale','第三十响','<div class="sunVerdict"></div>'+thread()+hint(run.vows[0]+run.vows[1]<15?'楼下还有没读过的回想。想补上，可以先回去。':'塔里这 15 段回想都读过了。想换个选法，得等下次远征。')+
 '<p class="prose">七年前的你还伸着手，等你把太阳交给他。\n你摸到披风上那颗铜纽扣，想起信里最后一句话。\n“你还记得阿翎吗？”\n他收回手，用指节在窗框上敲了三下。\n两短，一长。</p><div class="sunChoices">'+L.endings.map((t,j)=>button('<b>'+['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][j]+'</b>'+(choices[j]?t[2]:j===2?'需记名 7 次':'需记名和逐火各 4 次，收集 8 件遗物'),'ending-'+j,'choice',!choices[j])).join('')+'</div>','wide verdictPanel')
}
function settle(reason,j=run.ending??null){
 if(run.result||trial||run.fresh)return
 const win=j!==null,p=P(),before=Halo.list(meta)
 Legacy.settle(meta,run,win)
 Rebuild.settle(meta,run,win)
 const riteBonus=Rites.settle(meta,run,win)
 if(win){
  meta.wins++;p.embers+=30
  if(!meta.endings.includes(j))meta.endings.push(j)
 }
 meta.trips++;meta.embers+=p.embers;meta.best=Math.max(run.high,meta.best)
 const points=Pact.score(run,win)
 if(run.mode==='daily'){meta.daily??={};meta.daily[run.seed]=Math.max(points,meta.daily[run.seed]||0)}
 run.result={reason,j,cleared:!!run.cleared,cycle:run.cycle||0,points,riteBonus,rites:run.rites||[],mode:run.mode||'normal',path:run.path||0,seed:run.seed,high:run.high,kills:p.kills,score:p.embers,difficulty:p.difficulty,minutes:Math.round(run.minutes)}
 meta.history.unshift(run.result);meta.history.length=Math.min(20,meta.history.length)
 const unlocked=Halo.list(meta).filter(t=>t.open&&!before[t.id].open)
 if(unlocked.length)run.legacy.receipt.lines.push('星辉解锁 · '+unlocked.map(t=>t.name).join('、'))
 sync()
}
function result(){
 const r=run.result,w=r.j!=null,u=run.legacy?.receipt
 const receipt=u?'<div class="receipt">'+u.lines.map(t=>'<div>'+ic('stars')+t+'</div>').join('')+'</div>':''
 show('result',w?(run.cleared?'深渊归来 · ':'结局 · ')+L.endings[r.j][0]:r.reason,banner(w?5+r.j:3)+pane((run.mode==='daily'?'今日得分 '+r.points+'　':'')+'抵达 '+r.high+' 层　击败 '+r.kills+'　余烬 +'+r.score+'　历时 '+r.minutes+' 分钟')+receipt+(r.rites?.length?pane('逆风试炼 · 额外 '+gold(r.riteBonus.extra+' 余烬')+(r.riteBonus.medals.length?'<br>首胜勋章　'+gold(r.riteBonus.medals.join('、')):'')+'　已计入总额'):'')+group(button('回到营地','camp','primary')),'wide',true)
 if(!w){S.scene('camp');S.play('lose')}
 if(r.riteBonus?.medals.length)Flare.reward('unlock','逆风勋章 · '+r.riteBonus.medals.length,r.riteBonus.medals.join('、'),pic('sigils',8))
 if(u?.points)Flare.reward('rank','训练点 +'+u.points,'镇魂钟 '+run.bells+'　旧时回想 '+run.memories,pic('extras',13))
}
function camp(){
 if(trial)return trialMode()
 inTown=true;ambient();town.open()
}
function restoreCamp(){
 if(modal!=='camp'||trial||conflict||FallScene.active()||!Rebuild.canRestore(meta))return
 if(!Rebuild.restore(meta))return
 sync()
 CampRuins.requestRepair()
 S.play('seal')
 camp()
}
function haloView(){
 const cards=Halo.list(meta).map(t=>{
   const state=!t.open?t.need:t.id===aura.id?'当前星辉':'装备'
   return '<button class="haloChoice '+(t.id===aura.id?'worn':'')+'" style="--halo:'+t.color+'" data-go="wearhalo-'+t.id+'" '+(!t.open?'disabled':'')+'><i class="orbit">'+pic('mobs',8)+'</i><b>'+t.name+'</b><small>'+state+'</small></button>'
 }).join('')
 show('halo','骑士星辉',hint('训练升阶、击败蚀相首领、完成试炼或收集结局，都能解锁星辉。星辉只改变外观。')+'<div class="haloGrid">'+cards+'</div>'+group(button(meta.halo==null?'自动换装中':'自动换装','wearhalo-auto','',meta.halo==null)+button('回营地','camp','primary')),'broad')
}
function history(){
 show('history','旅人档案',pane('最高 '+Math.max(meta.best,run.high)+' 层　已结算 '+meta.trips+' 局　登顶 '+meta.wins+' 次')+group(button(ic('stars')+'星辉外观 · '+aura.name,'aura')+button(ic('book')+'本局战报','debrief'))+line('结局 '+meta.endings.length+' / 4')+L.endings.map((t,i)=>button(meta.endings.includes(i)?t[0]:'未解锁','recall-'+i,'compact',!meta.endings.includes(i))).join('')+riteHall()+line('蚀相战绩　'+(meta.bosses||[]).length+' / 10')+'<div class="seals">'+Array.from({length:10},(_,i)=>'<div class="'+((meta.bosses||[]).includes(i)?'unlocked':'')+'">'+pic(...A.spriteInfo({kind:'boss',id:i},(i+1)*5))+'<small>'+F.enemy(P(),(i+1)*5,0,'boss').name+'</small></div>').join('')+'</div>'+hint('在首领战预演中选择唤醒蚀相，战胜强化后的首领即可留下蚀印。')+line('最近二十次远征')+meta.history.map((r,i)=>row(ic('ring'),r.reason+' · '+(r.mode==='daily'?'每日 '+r.points+' 分':difficulties[r.difficulty]),r.seed+(r.rites?.length?' · 逆风 '+r.rites.length:'')+'　'+r.high+' 层　'+r.kills+' 击败　'+r.minutes+' 分钟',button('重走此塔','replay-'+i))).join('')+group(button('回到营地','camp')))
}
function riteMenu(ids){
 const choices=Rites.list(meta)
 return '<details class="riteMenu" '+(ids.length?'open':'')+'><summary>逆风试炼　'+gold('余烬 +<span id="riteRate">'+ids.length*15+'</span>%')+'　·　可选</summary>'+
 hint('每选一项，打怪赚的余烬就多 15%。带着这项试炼首次登顶，还能拿到勋章和 30 余烬。')+
 '<div class="origins">'+choices.map(t=>'<label class="'+(t.open?'':'muted')+'"><input name="rite" type="checkbox" value="'+t.id+'" '+(!t.open?'disabled':ids.includes(t.id)?'checked':'')+'>'+t.name+'　'+(t.won?gold('✦ 首胜'):!t.open?tag('训练阶 '+t.rank):'')+'<small>'+t.desc+'</small></label>').join('')+'</div></details>'
}
function riteHall(){
 const choices=Rites.list(meta)
 return line('逆风勋章　'+choices.filter(t=>t.won).length+' / 4')+'<div class="riteHall">'+choices.map(t=>'<div class="'+(t.won?'won':'')+'">'+pic('sigils',t.pic)+'<b>'+t.name+'</b><small>'+(t.won?'已征服':t.open?'已开放':'训练阶 '+t.rank+' 开放')+'</small></div>').join('')+'</div>'+hint('普通远征出发前，展开「逆风试炼」勾选挑战。可以一次选好几项，登顶就能领对应的勋章。')
}
function riteList(){
 if(!run.rites?.length)return ''
 return line('逆风试炼　'+gold('余烬 +'+run.rites.length*15+'%'))+Rites.list(meta).filter(t=>run.rites.includes(t.id)).map(t=>row(pic('sigils',t.pic),t.name,t.desc)).join('')+hint('按当前进度，额外结算 '+Rites.bonus(run)+' 余烬。每项首次登顶再多获得 30 余烬。')
}
function newGame(s='',dif=1,path=0,ids=[]){
 if(trial)return trialMode()
 show('new','启程',banner(3)+line('选择难度')+'<div class="choices">'+['适合先认路、练手。','卡住了就回楼下找补给。','先升阶，再点亮「猎王」。'].map((t,i)=>'<label><input type="radio" name="difficulty" value="'+i+'" '+(i===dif?'checked':'')+'>'+difficulties[i]+'<small>'+t+'</small></label>').join('')+'</div>'+line('选择出身')+'<div class="origins">'+Pact.origins.map((t,j)=>'<label><input type="radio" name="path" value="'+j+'" '+(path===j?'checked':'')+'>'+t.name+'<small>'+t.desc+'</small></label>').join('')+'</div>'+cycleMenu()+riteMenu(ids)+line('高塔种子')+'<input id="seed" maxlength="8" autocomplete="off" placeholder="留空随机，或填 8 位字母或数字" value="'+s+'">'+hint(run.result||run.fresh?inheritance():'确认出发会结束这一趟并结算。余烬和营地强化保留，地图、装备和天赋从头开始。')+group(button('每日挑战','daily')+button('沿用本塔','reuse')+button('确认出发','start','primary')),'wide')
}
function dailyChallenge(){
 if(trial)return trialMode()
 let d=Pact.daily(),t=Pact.origins[d.path]
 show('daily','每日挑战 · '+d.seed,banner(region())+row(pic('skills',t.pic),t.name+'　'+tag('骑士难度'),t.desc)+
 hint('今天大家爬同一座塔，出身相同，训练都是 17 阶。三种特殊墙、铁匠和占卜师都已开放。营地强化暂时停用，收获照常带回。可以反复挑战，只记最高分。')+
 pane('每层 100 分，每击败一名敌人 10 分，每件遗物 55 分，每篇手记 20 分，每枚蚀印 250 分。登顶另加 2000 分。登顶步数奖从 1800 分起，每走一步扣 1 分，最低 0 分。')+
 hint('今日纪录　'+(meta.daily?.[d.seed]||0)+' 分'+(run.result||run.fresh?'':'　　出发将结算当前远征。'))+
 group(button('返回','new')+button('开始挑战','start-daily','primary')))
}
function settings(){
 const sliders=[['music','音乐'],['sfx','音效']].map(([k,n])=>'<label class="slider">'+ic(k==='music'?'music':'sound')+n+'<input type="range" value="'+Math.round(opts[k]*100)+'" data-vol="'+k+'"><output>'+Math.round(opts[k]*100)+'</output></label>').join('')
 show('settings',ic('settings')+' 设置与存档',sliders+[['mute','静音'],['animate','动态效果'],['loss','地图战损','获得战力检测仪后生效'],['fast','加快行走与战斗'],['quick','无伤快战','当前战技可以无伤获胜时，直接结算']].map(([k,n,note])=>row('',n,note||'','<button role="switch" aria-label="'+n+'" aria-checked="'+opts[k]+'" data-go="toggle-'+k+'"><i></i></button>')).join('')+hint(conflict?'另一窗口已有更新，本窗口的存档写入已暂停。请先导出备份，再刷新载入最新进度。':saved?'进度自动保存在当前浏览器。换设备或更新前请导出备份。':'自动存档不可用，请手动导出。')+
 group(button('导出存档','export','',!!trial)+button('导入存档','import','',!!trial||conflict)+button('全屏','full'))+(cinema.active()?group(button(ic('back')+'返回标题','close','primary')):group(button('玩法说明','help')+button('营地','camp')+button('新远征','new','primary',!!trial)+button('返回标题','title','',!!trial)))+
 '<div class="resetLine"><span>'+(trial?'请先结束试走':conflict?'请刷新后再操作':'清空所有进度，恢复默认设置')+'</span>'+button('重置游戏','reset','resetButton',!!trial||conflict)+'</div>'+hint('烬塔 · 长夜余火　4.0.6　深渊回响'),'soundPanel')
}
function resetGame(confirm){
 if(trial||resetting||modal!==(confirm?'reset':'settings'))return
 if(conflict){settings();return}
 if(!confirm){
   show('reset','确定重置游戏？',
     pane('远征 '+meta.trips+' 次 · 训练 '+Legacy.status(meta).rank+' 阶 · 结局 '+meta.endings.length+'/4')+
     hint('当前远征、营地成长、装备、成就和所有记录都将清空。音量与操作设置将恢复默认，游戏会回到初始标题画面。')+
     '<p class="resetWarning">重置无法撤销。游戏内的旧存档和备份也会删除，已导出的文件不受影响。</p>'+
     group(button('取消','settings','primary')+button('导出存档','export')+button('确认重置','reset-confirm','danger resetButton')),'soundPanel')
   $('dialog').querySelector('[data-go="settings"]').focus({preventScroll:true})
   return
 }
 // Commit a complete fresh save before removing fallback copies. Never let pagehide write the old run back.
 const clean=JSON.stringify(initialSave())
 try{
   if(localStorage.getItem(storeKey)!==previous){stale();settings();return}
   localStorage.setItem(storeKey,clean)
 }catch{toast('无法写入新存档，未重置。请检查浏览器存储权限和可用空间。');return}
 resetting=true
 try{
   localStorage.removeItem(oldKey)
   localStorage.removeItem(storeKey+'.backup')
 }catch{
   show('resetDone','已重置当前进度',hint('浏览器未能清除旧版备份。请检查存储权限。')+group(button('返回标题','reload','primary')),'soundPanel',true)
   return
 }
 location.reload()
}
function help(){
 const keys=[['Q','清理无伤敌人'],['G / Tab','战术地图'],['F','层间飞渡'],['M','魔物志'],['B','装备行囊'],['T','天赋战报'],['J','珍宝册'],['R','试走回溯'],['C','回营'],['1–4','切换战技'],['空格','交互'],['回车','确认出战'],['Esc','返回']]
 const sheet=touchUI()?'<p class="touchGuide"><b>轻点</b>走到目标　<b>滑动</b>走一格<br><b>长按</b>查看详情，拖动换格，松开不走。</p>':'<div class="keySheet">'+keys.map(([k,n])=>'<span><kbd>'+k+'</kbd>'+n+'</span>').join('')+'</div>'
 show('help','旅人指南',banner(0)+group(button(ic('feather')+'新手图解 · 营地与第一层','handbook','primary'))+sheet+line('先找到这一层的钟')+(touchUI()?'<p>点目标可自动寻路。开门、开箱和有战损的战斗会先问你。地图太小时，点底部「地图」放大查看。</p>':'<p>点一块地砖就会走过去。也能在地图上滑动，或用方向键、WASD 移动。把鼠标停在格子上，或用手指长按，就能看详情。开门、开箱和会掉血的战斗都会先问你。找不到路就点目标。</p>')+
 row(pic('loot',9),'镇魂钟与楼梯','每层敲钟后，走金色楼梯上楼。想回去，走蓝色楼梯。每 5 层有首领守门，这一层敲钟能回 2 点能量，还得打赢首领才能上楼。第 5 层捡到飞羽后，可以按 F 传送。')+
 row(ic('atlas'),'战术地图 · G / Tab','点目标看路线。从第 3 层起，偶尔有高层魔物带着紫焰来守宝石。可以先绕开，拿到飞羽再回来。')+
 row(pic('loot',13),'回声宝龛','记下紫色宝龛的位置，敲响下一层的钟，再回来取遗物。用飞羽能直接找到已解锁的宝龛。')+
 row(pic('loot',12),'旧时回想','每个奇数层都有一本发光的书。同一趟远征里，选够 7 次「记名」，塔顶就多一个选择。「记名」和「逐火」各选满 4 次，再带上 8 件遗物，还能解锁另一个结局。')+
 line('战斗与成长')+row(pic('skills',0),'如何出战','点战技或按 1 到 4 换招。红色数字是这一场要掉的血，战后回血另算。点「出战」就会自动打完，倍速和跳过都不影响结果。选「暂避」退回地图，不扣血也不花能量。')+'<p>通常你先出手。遇到「先攻」，敌人会抢先一步。基础物理伤害等于攻击减防御，最低为零。命中弱点时，对应的元素伤害提高 50%。第 1 层拿到战力检测仪后，地图会显示预计承伤，战前可逐回合推演。</p>'+
 F.skills.map(s=>row(pic('skills',s.id),s.name+'　'+tag(s.cost?'耗能 '+s.cost:'回能'),s.desc)).join('')+
 '<p>每次升级选一项天赋。每个骑士宝箱可免费锻造一次，或折成 15 金。满血时走过药水会把它留在原地，受伤后再回来取。</p>'+
 row(pic('sigils',0),'钟鸣命印','第 1 层敲钟选一枚，此后每 5 层再选，共 6 枚。赤日主攻，霜月主守，辰星擅长攒钱和钥匙。同系满 2 枚、4 枚各共鸣一次。按 1 至 3 可选命印或天赋。')+
 row(pic('mobs',3),'魔物词缀','第 3 层起，精锐和部分魔物带有菱形印记。你带的钥匙越多，「锁魂」加防越高。能量不足 2 时，小心「追魂」先攻。击败带词缀的敌人多得 3 金。')+
 line('深渊回响')+
 row(pic('sigils',11),'神装与余火遗物','终极装备再锻造一次就成了神装。同套穿满两件、四件各有加成。第 5 层起，每隔十层打赢首领，可以挑一件余火遗物。')+
 row(pic('extras',1),'带着黎明继续走','普通远征到了第 30 层，选完结局可以回营，也可以进深渊继续爬到第 50 层。在深渊战死，主线结局仍然保留。之后读回想还有训练点，誓言已经定了。')+
 row(pic('loot',11),'少走几步','按 Q 只用平斩清理安全路径上的无伤敌人。按 G 标记想再来的地方，按 F 找回路标、收取已解锁且道路畅通的宝龛。')+
 line('回营与成长')+hint('按 C 或点「返回营地」可以歇脚，选「继续远征」就能回到原处。想花这趟赚的余烬和训练点，要选「结束远征」。战死会自动结算。中途回营升级，下次普通远征才生效。')+
 row(pic('loot',3),'重建长街','刚到营地时，街上只有赤砚。第一次结算后点「修理营地」，街坊会搬回来，观象台也会开门。敲钟得木材，打赢两场得铁，读回想得布。')+
 row(pic('extras',13),'训练场 · 赤砚','每座镇魂钟、每篇旧时回想各给 1 训练点。升阶永久提升基础生命、攻击和防御。第一趟先敲钟，回来用 1 点升到二阶。第二趟别漏掉第 1 层右下角的回想。')+
 row(ic('stars'),'观象台 · 弦月','攒够 2 余烬，找弦月点亮「炉心余温」，往后每打赢一场都能回血。「奇遇」里能解锁铁匠、占卜师和三种特殊墙。解锁后走到墙边，碰一下试试。')+
 line('珍宝与锻造')+
 row(pic('extras',2),'珍宝册 · J','珍宝只在本次远征生效。第 9 层拿到开墙斧后，点普通内墙，走近后确认。每层只能劈一面墙。主塔有 11 处密藏，先按 G 看好入口。')+
 row(pic('ascended',8),'装备进化 · B','基础 Ⅲ 再锻造一次，就能选被动。进化到高级 Ⅰ 后开始算击杀。打赢 24 场且装备升到高级 Ⅲ，再锻造就能选主动技。一场战斗可以同时开几个主动技，要赢够场次才能再用。')+
 row(pic('ascended',11),'长明神装','终极装备再锻造一次即成神装，原有技能和冷却保留。不同路线可混搭。'+Evolution.divineSet(P()).bonuses.map(b=>b.need+' 件「'+b.name+'」'+b.desc+'。').join(''))+
 row(pic('extras',6),'塔中商旅','每 5 层有一位商人，不会断货。每次只涨本店同种商品的价格。铁匠可连续锻造，占卜师的星兆持续 5 战。第 14 层拿到「商店 VIP」后，三处都打七折。')+
 row(pic('sigils',7),'深渊商人 · 换铭','进入深渊后，到任一商店可花金币替换神装套系。每次只换一件，技能、属性和冷却保留。也能出钱给全套装备缩短冷却。')+
 line('想试试别的走法？')+
 row(pic('skills',0),'无伤快战','用当前这招能无伤打赢，就会跳过普通战斗的预演，能量照扣。想自己选招，按住 Shift 点敌人，或从魔物志前往。首领战仍有预演。快战可在设置里关闭。')+
 row(ic('undo'),'试走 · R',touchUI()?'点底部「试走」，再点「结束」选择保留或回溯。试走期间不存档。':'按 R 试走，买东西、开门、打怪都可以试。再按 R 选择保留或回溯。试走期间不存档，退出重进会回到试走前。')+
 row(ic('camp'),'余火长街 · C','点路面走动，点店主交谈。也可以直接点店名。天赋页和营地里都能看战报，点左上角的烬塔可打开远征菜单。')+group(button('明白了','close','primary')),'wide')
}
let pendingImport
function exportSave(){
 const a=document.createElement('a')
 a.download='烬塔-'+run.seed+'-'+num(run.high)+'.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify({v:2,run,meta,opts})],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
$('fileIn').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 try{
   if(file.size>2e6||trial)throw Error()
   const d=SaveCheck.parse(await file.text()),r=d.run,p=r.p
   pendingImport=d
   show('restore','恢复存档',pane('种子 '+r.seed+' · 第 '+r.f+' 层 · Lv. '+p.lv)+hint((d.v===1?'旧版远征会结算回营，旧训练费用退还余烬。':'')+'将替换本地进度及营地档案。建议事先导出备份。')+group(button('取消','settings')+button('恢复','restore','primary')))
 }catch{toast('存档无法读取，请选择完整的烬塔存档。')}
}
// Expedition choices are persisted; navigation and combat previews are ephemeral.
let sweep=null,shopping=null,strategy=0
function syncAllies(){
 if(run.mode!=='daily'){Object.assign(P().base,Rebuild.allies(meta,run));F.refresh(P())}
}
function cycleMenu(){
 if(!meta.wins)return ''
 return line('命运轮回')+'<select id="cycle" aria-label="轮回层级">'+Array.from({length:Math.min(5,meta.wins)+1},(_,i)=>'<option value="'+i+'">'+(i?'轮回 '+i+'　敌人生命 +'+5*i+'% · 攻击 +'+3*i+'%':'初火　·　常规远征')+'</option>').join('')+'</select>'+hint('每次登顶开启一轮，最多五轮。第三层起增强敌人，塔中多出暗道、游商与晶石，起行时多带 '+gold('每轮 12 金')+'。')
}
function rescueView(){
 const t=Rebuild.residents[run.rescueDue]
 show('rescue','灯下有人',row(pic('mobs',9,'large'),t.name,t.role)+pane(t.text)+hint(t.reply||'先回营等我。')+group(button('送往营地','escort','primary')),'',true)
}
function coreOptions(){return F.coreChoices(P(),run.seed+'-core-'+run.f)}
function coreView(){
 const list=coreOptions()
 if(!list.length){delete run.coreDue;sync();return checkProgress()}
 show('core','余火遗物 · 三选一',hint('挑一件带走，直到这趟远征结束。选契约前，先看看要付什么代价。')+
 list.map(t=>button(pic('sigils',t.id%16)+'<span><b>'+t.name+'　'+tag(t.school)+'</b><small>'+t.desc+'</small></span>','acceptcore-'+t.id,'choice coreChoice')).join('')+group(button('放弃遗物 · 取 40 金','acceptcore-0')),'wide',true)
}
function acceptCore(i){
 if(modal!=='core'||!run.coreDue)return
 const t=coreOptions().find(t=>t.id===i)
 if(i&&(!t||!F.collect(P(),i)))return
 if(!i)F.grant(P(),{gold:40})
 if(t)log('余火遗物 · '+t.name+'　'+t.desc)
 delete run.coreDue;hide(true);sync()
 if(i)Flare.reward('unlock',t.name,t.desc,pic('sigils',i%16))
 checkProgress()
}
function verdictView(){
 show('verdict','黑龙坠落',banner(5)+pane('窗外那只手还伸着，在等你答话。')+
 group(button('整理行装 · 再走走','verdictwalk')+(stairs()?button('去窗前 · 选择结局','verdictnow','primary'):button('先敲钟','verdictwalk','primary'))),'wide',true)
}
function passage(){
 const t=L.endings[run.ending]
 show('passage','钟声以外',banner(5+run.ending)+line('已达成 · '+t[0])+'<p class="prose">你刚要关窗，脚底下又传来一声钟响。\n低头一看，台阶尽头全是水。水底下，钟还在晃。</p>'+
 pane('进深渊能带上装备和遗物，楼下也还能回去。就算在深渊战死，刚才的结局也会保留。回营时再一起结算余烬、物资和训练点。')+
 group(button('带着黎明回营','endhere')+button('循声下潜 · 31—50 层','deeper','primary')),'wide',true)
}
function epilogue(){
 if(trial)return trialMode()
 run.cleared=true
 run.notes.unshift([50,...L.afterglow])
 settle('长夜尽头')
 S.scene('verdict')
 show('epilogue',L.afterglow[0],'<div class="sunVerdict"></div><p class="prose">'+L.afterglow[1]+'</p>'+pane('带回 '+run.bells+' 声钟响　·　'+run.memories+' 段回想　·　'+P().kills+' 场胜利')+group(button('回营报平安','enddeep','primary')),'wide',true)
}
function thread(choosing=false){
 if(run.ending!=null)return hint('已抵达 · '+L.endings[run.ending][0]+'　再读回想还能拿训练点，结局已经定了。')
 const c=L.postcards(meta,run).find(t=>t.tracked)
 const n=15-run.vows[0]-run.vows[1],a=run.vows[0],b=run.vows[1]
 const miss=[Math.max(0,4-a),Math.max(0,4-b)]
 const balance=miss.reduce((a,b)=>a+b,0)
 let text=c?'明信片 · '+c.progress+(c.ready?'　已达成条件':''):'记名 '+a+'　逐火 '+b+'　遗物 '+P().relics.length
 if(choosing)text+='　·　还可选择 '+n+' 次'
 if(c?.id===2&&a<7)text+=n<7-a?'。剩下的回想不够凑满 7 次记名了，下趟再试。':n===7-a?'。接下来都选「记名」，就能凑够 7 次。':'。还差 '+(7-a)+' 次记名。'
 if((!c||c.id===3)&&balance){
   if(n<balance)text+='。剩下的回想不够两边各选 4 次了。'
   else if(n===balance)text+='。'+(n===1?'最后一次机会，':'想让记名和逐火各满 4 次，')+'还需'+miss.map((v,j)=>v?v+' 次'+['记名','逐火'][j]:'').filter(Boolean).join('、')+'。'
 }
 if(!n&&balance===0&&P().relics.length<8)text+='。还差 '+(8-P().relics.length)+' 件遗物，查看飞羽里的宝龛。'
 return '<div class="thread">'+text+'</div>'
}
function trackingButtons(){
 if(run.ending!=null||trial||!run.memories&&!meta.rebuild?.echoes?.some(Boolean))return ''
 const cards=L.postcards(meta,run).slice(2)
 return group(cards.map(c=>button((c.tracked?'取消追踪 · ':'追踪 · ')+(c.id===2?'记名七次':'两边各四次'),'follow-'+c.id,c.tracked?'primary':'')).join(''))
}
function journeyInfo(){
 const w=run.world&&Depths.world(run.seed,run.world),d=run.f>30&&Depths.region(run.f)
 return (w?row(pic('sigils',w.id+4),(run.cycle?'轮回 '+run.cycle+' · ':'')+w.name,w.desc):'')+
 (d?row(pic('skills',3),d.rule,d.desc):'')+hint('本次带回　'+Rebuild.haul(run).text)
}
function remembrance(it){
 const text='<p class="prose">'+it.text+'</p>'
 return it.count>=3?'<details><summary>展开回想 · 已读 '+it.count+' 次</summary>'+text+'</details>':text
}
function recordLastStand(p,e,sel,r){
 const v=F.preview(p,e,sel,activeMask,strategy)
 const shop=nearestSupply(),money=F.wallet(p)
 const route=run.f===1&&run.bells&&p.base.rank===1?'在营地找赤砚，花 1 训练点升到二阶。':!F.canPotion(p)?'饥饿魔剑让你喝不了普通药水。下回先挑能无伤打赢的敌人，靠魔剑战后回血。':shop&&money>=shop.cost&&p.hp<p.maxHp?'第 '+shop.f+' 层的药卖 '+shop.cost+' 金。下次开战前，可以先用飞羽回商店补血。':v.reason==='无法击穿'?'先取赤晶，或试一试能穿透防御的战技。':p.energy<3?'下回可以留 3 点能量用落雷。先看一眼，敌人怕不怕麻痹。':'下回碰上强敌，先看看楼下有没有漏掉的宝龛和密藏。'
 run.lastStand='第 '+run.f+' 层 · '+e.name+'　'+F.skills[sel].name+' · '+(v.reason||'战败')+'。开战时生命 '+p.hp+' / '+p.maxHp+'，能量 '+p.energy+'，金币 '+p.gold+'。'+(r.previous?'沙漏回溯后，':'')+r.summary+route
}
async function fallInBattle(o){
 if(modal!=='battle'||ani||trial||run.result||!o||!R().objects.includes(o))return
 const p=P(),life=p.hp,max=p.maxHp,sel=selection,e=eclipse?F.eclipse(foe(o)):foe(o)
 const r=F.lastStand(p,e,sel,activeMask,strategy)
 if(!r?.defeat)return battle(o,sel,eclipse)
 recordLastStand(p,e,sel,r)
 // Commit before the replay. Reloading, skipping or losing focus cannot pay out twice.
 p.hp=0;settle('倒在第 '+run.f+' 层')
 Duel.clearQuick()
 const fast=Duel.moving(opts)?await playDuel(o,e,r,life,max,sel,true):opts.fast
 locked=true;modal='fallen';focus=null
 try{
   FallScene.play({enemy:e.name,floor:num(run.f),region:region(),points:run.bells+run.memories,
     embers:run.result.score,fatal:r.fatal,opts:{...opts,fast:fast??opts.fast},repeat:meta.rebuild?.deaths>1,wake:camp,done:mentor.update})
 }finally{Duel.clearFatal()}
}
function battleNotes(r,o){
 if(r.returnLight?.count){
   const l=run.lightLog??={count:0,blocked:0,reflected:0}
   for(const k of Object.keys(l))l[k]+=r.returnLight[k]||0
   log('回光 · 抵消 '+r.returnLight.blocked+'　反击 '+r.returnLight.reflected)
 }
 if(r.summary)log(r.summary)
 if(r.phase)log('第 '+r.phase.round+' 回合 · '+r.phase.name+'　'+r.phase.desc)
 if(o.mimic){log('宝箱怪额外掉落 '+(35+run.f*2)+' 金')}
}
function tactics(p,e){
 const opts=F.strategies(p,e)
 if(!opts.length)return ''
 const entry=opts[strategy]
 return '<div class="dragonPlan">'+line('半血时的抉择')+group(opts.map(t=>button(t.name,'strategy-'+t.id,t.id===strategy?'primary':'')).join(''))+hint(entry.desc)+'</div>'
}
function eclipseCost(p,o,sel){
 if(!detected())return ''
 const plain=foe(o),v=[plain,F.eclipse(plain)].map(e=>F.preview(p,e,sel,activeMask,strategy))
 const loss=x=>x.ok?x.loss:x.reason==='生命不足'?'致命':x.reason
 return '<small>承伤　常态 '+loss(v[0])+' → 蚀相 '+loss(v[1])+(v.every(t=>t.ok)?'　差额 '+(v[1].loss>=v[0].loss?'+':'')+(v[1].loss-v[0].loss):'')+'</small>'
}
// Only step on open ground while sweeping. Doors, items, shrines, patrols and choices stay untouched.
function safePath(room,start,end){
 const seen=new Set(),queue=[{x:start.x,y:start.y,path:[]}]
 const walls=new Set(room.objects.filter(t=>!t.used&&!['shop','smith','oracle','up','down'].includes(t.kind)).map(t=>t.x+t.y*13))
 for(const cur of queue){
   const id=cur.x+cur.y*13
   if(seen.has(id))continue
   seen.add(id)
   if(same(cur,end))return cur.path
   if(room.grid[cur.y]?.[cur.x]!=='.'||cur.path.length&&walls.has(id))continue
   for(const [dx,dy] of dirs){
     const next={x:cur.x+dx,y:cur.y+dy}
     if(room.grid[next.y]?.[next.x]==='.')queue.push({...next,path:[...cur.path,next]})
   }
 }
 return null
}
function stepSweep(){
 const task=sweep
 if(!task)return
 if(modal||task.run!==run||task.f!==run.f||!detected()||P().pending){sweep=null;return}
 const targets=[]
 for(const o of R().objects.filter(t=>A.isFoe(t)&&!t.invader&&!t.mimic&&t.kind!=='boss')){
   const v=F.preview(P(),foe(o),0)
   if(v.ok&&!v.loss){
     const path=safePath(R(),run,o)
     if(path)targets.push(path)
   }
 }
 if(!targets.length){
   sweep=null
   return say(P().kills>task.k?'清理完毕　·　无伤 '+(P().kills-task.k)+' 战':'没有可直接抵达的无伤目标')
 }
 selection=0;askCombat=false;steps=targets.sort((a,b)=>a.length-b.length)[0]
}
function vaults(){
 const out=[]
 if(has(1))for(const [key,room] of Object.entries(run.rooms)){
   const f=Number(key)
   if(!run.rooms[f+1]?.rung)continue
   for(const t of room.objects)if(t.kind==='vault'&&safePath(room,f===run.f?run:room.start,t))out.push({room,f,t})
 }
 return out
}
function collectVaults(){
 const list=vaults()
 if(!list.length)return floors()
 const links=activeLinks(),draw=[]
 for(const {f,t,room} of list){
   const it=F.vault(P(),run.seed+'-vault-'+f)
   if(it)F.collect(P(),it.id)
   else F.grant(P(),{gold:50})
   room.objects=room.objects.filter(o=>o!==t)
   const name=f+' 层 · '+(it?.name||'50 金')
   log('飞羽取回 '+name)
   draw.push(row(pic('sigils',(it?.id??0)%16),name,it?.desc||'宝龛已空'))
 }
 sync();announceLinks(links);S.play('gift')
 show('vault','飞羽归来',draw.join('')+group(button('收好','close','primary')))
}
function routeTools(){
 const count=vaults().length
 const pins=(run.pins||[]).map((t,j)=>{
   const o=run.rooms[t.f].objects.find(o=>same(t,o))
   const title=o?(A.isFoe(o)?F.enemy(P(),t.f,o.id,o.kind,o.invader,o.mimic).name:o.kind==='delve'?Depths.delve(o.id).name:names[o.kind]):'路标'
   return button(t.f+' 层 · '+title,'visit-'+j,'guideLink',t.f!==run.f&&!has(1))
 }).join('')
 const home=run.forgeDebt===1&&has(2)&&has(1)?button('1 层 · 给铁匠看开墙斧','returnaxe','guideLink'):''
 return group(button('无伤清场 · Q','sweep','',!detected())+(has(1)?button('收取宝龛 × '+count,'gathervault','primary',!count):''))+hint('清场只用平斩，绕过首领、乱入和宝箱怪。移动或 Esc 中止。飞羽只取路上没有阻挡的宝龛。')+
 (pins||home?line('再访')+'<div class="returnGuide"><div>'+home+pins+'</div></div>':'')
}
function bulk(p,t,max){
 const q=clone(p),market=run.seed+'-market-'+run.f
 let cost=0,n=0
 for(;n<max;n++){
   const x=F.shop(q,run.f,market).find(x=>x.id===t.id)
   if(!F.buy(q,run.f,market,t.id))break
   cost+=x.cost
 }
 return {cost,n,q}
}
function cart(p,t){
 const fill=t.id==='energy'||t.id==='potion',pack=bulk(p,t,fill?100:5)
 const full=t.id==='energy'?pack.q.energy===p.maxEnergy:pack.q.hp===p.maxHp
 return '<div class="bulk">'+button(t.cost+' 金','buy-'+t.id,'',!pack.n)+(pack.n>1?button((fill&&full?'补满':'')+'×'+pack.n+' · '+pack.cost+' 金','buy-'+t.id+'-'+pack.n,'multi'):'')+'</div>'
}
function abyssTrade(){
 if(!run.abyss)return ''
 const a=P().gear,any=a.some(g=>g?.tier===3),cool=a.some(g=>g?.cd)
 if(!any&&!cool)return ''
 return '<div class="abyssTrade">'+line('深渊商会')+hint('换铭只换套系，原有技能和冷却保留。每次淬火令全身装备冷却各减少一场，价格随次数上涨。')+
 group((any?button('神装换铭 · '+price(620)+' 金','inscribe','',F.wallet(P())<price(620)):'')+button('淬火 −1 · '+temperPrice()+' 金','temper','',!cool||F.wallet(P())<temperPrice()))+'</div>'
}
const temperPrice=()=>price(320+(P().base.tempered||0)*150)
function inscribe(slot){
 const p=P(),n=price(620),sets=Evolution.sets(p),item=Evolution.item(p,slot)
 const slots=p.gear.map((g,i)=>g?.tier===3?button(Evolution.item(p,i).name,'inscribe-'+i,i===slot?'primary':''):'').join('')
 show('inscribe','神装换铭',hint('每件 '+n+' 金 · 可用 '+F.wallet(p)+' 金。保留技能和冷却。')+group(slots)+
 (item?.tier===3?sets.map(t=>row(pic('sigils',t.id+4),t.name+' · '+t.count+' 件'+(t.id===item.set?'　已穿戴':' → '+(t.count+1)+' 件'),t.bonuses.map(a=>a.need+' 件 '+a.desc).join('<br>'),button('换铭','remake-'+slot+'-'+t.id,'',t.id===item.set||F.wallet(p)<n))).join(''):hint('先选一件神装。'))+
 group(button('回到商店','tradestop')),'wide')
}
function shopReturn(){
 return shopping&&shopping.run===run?group(button('返回 '+shopping.f+' 层 · '+shopping.name,'resupply','primary')):''
}
function returnFromShop(){
 const t=shopping
 if(modal!=='shop'||!t||t.run!==run)return
 shopping=null;hide();if(t.f!==run.f)ascend(t.f)
 run.x=t.x;run.y=t.y;jump();sync()
 const enemy=at(t.target.x,t.target.y)
 if(enemy&&A.isFoe(enemy)){activeMask=t.mask;strategy=t.strategy;battle(enemy,t.sel,t.eclipse)}
}
function curseCost(){
 return run.world&&run.f%3===0&&Depths.world(run.seed,run.world).id===0?Math.ceil(P().maxHp*.06):0
}
const chestKey=o=>run.f+'-'+o.x+'-'+o.y
function openChest(o){
 if(o.kind==='delve'||!curseCost()||run.double?.[chestKey(o)])return armory.open('chest')
 const cost=curseCost()
 show('curse','诅咒宝箱',row(itemPic(o,'large'),'箱盖上有两个掌印','付出 '+cost+' 生命，获得两次锻造。每次也能折成 15 金。')+hint('也可以压住诅咒，只取一次普通奖励。')+group(button('压住诅咒','safebox')+button('献血 · 双份','bloodbox','primary',P().hp<=cost)))
}
function claimForge(){
 const o=focus
 if(o.kind==='delve'){
   if(run.forgeDebt!==1){run.forgeDebt=1;log('铁匠 · 找到开墙斧，带回来给他看看。')}
   else{run.forgeDebt=2;erase(o);moveTo(o)}
 }else if(run.double?.[chestKey(o)]===2){
   run.double[chestKey(o)]=1
   say('还可再锻造一次')
 }else{
   if(run.double?.[chestKey(o)])delete run.double[chestKey(o)]
   erase(o);moveTo(o)
 }
 hide()
}
function offers(id){
 const p=P(),wound=Math.ceil(p.maxHp*.1)
 return [
  [],
  [['一小袋金子',{gold:65+run.f*2},wound],['带血的磨刀石',{atk:4},wound+25]],
  [['把火捧在手里',{energy:3}],['往火里投钱',{maxHp:50,hp:50},0,25]],
  [['向剑尖起誓',{atk:3}],['向断口起誓',{def:2,maxHp:14}]],
  [['喝下倒影',{hp:Math.ceil(p.maxHp*.22)}],['把瓶子留给他',{rerolls:2,energy:1}]],
  [['换把蓝钥匙',{bluekey:1},0,0,1],['买下砝码',{def:3},0,38]]
 ][id]
}
function delveView(o){
 const t=Depths.delve(o.id)
 if(!o.id){
   const next=run.forgeDebt===1
   return show('delve',t.name,banner(1)+pane(next?has(2)?'“瞧见这道缺口没？我师父砍的。行了，斧子还你。说好了，再替你打一次。”':'“九层有把开墙斧。捡着了拿回来给我瞧瞧，我再给你打一次，不收钱。”':'“伤的是脚，手又没伤。挑一样，我替你打。”')+group(button('离开','close')+button(next?'递过开墙斧 · 不消耗':'免费锻造','smithgift','primary',next&&!has(2))))
 }
 show('delve',t.name,pane(t.desc)+offers(o.id).map(([name,g,h=0,m=0,k=0],i)=>button('<b>'+name+'</b><small>'+giftText(g)+(h?'　生命 −'+h:'')+(m?'　金币 −'+m:'')+(k?'　黄钥匙 −'+k:'')+'</small>','delvetake-'+i,'choice',P().hp<=h||F.wallet(P())<m||P().key<k)).join('')+group(button('稍后再来','close')))
}
function takeOffer(i){
 if(modal!=='delve'||!focus?.id)return
 const [name,g,h=0,m=0,k=0]=offers(focus.id)[i],p=P()
 if(p.hp<=h||p.key<k||m&&!F.pay(p,m))return
 p.hp-=h;p.key-=k;F.grant(p,g);erase(focus);moveTo(focus);hide()
 log(name+'　'+giftText(g));sync();say(giftText(g));S.play('gift')
}
function action(code){
 if(ani){skip=true;return}
 const [cmd,a,b]=code.split('-'),i=Number(a),p=P(),o=focus
 if(!['sound','learn','evolve','imprint','arm','fight'].includes(cmd))S.play(cmd==='close'?'close':'click')
 if(!trial&&town.handle(cmd,a))return
 if(armory.handle(cmd,a,b))return
 switch(cmd){
 case 'deeper':
   if(modal==='passage'&&!run.abyss&&run.ending!=null){
     hide(true);run.abyss=true;ascend(31)
   }break
 case 'endhere':if(modal==='passage'){settle(L.endings[run.ending][0]);result()}break
 case 'enddeep':if(modal==='epilogue')result();break
 case 'verdictnow':case 'verdictwalk':
   if(modal==='verdict'){delete run.verdictDue;hide(true);sync();if(cmd==='verdictnow'&&stairs())finale();else checkProgress()}break
 case 'acceptcore':acceptCore(i);break
 case 'escort':if(modal==='rescue'){delete run.rescueDue;hide(true);sync();checkProgress()}break
 case 'follow':
   if(!trial&&Rebuild.track(meta,meta.rebuild.track===i?-1:i)){
    sync()
    if(modal==='story')story()
    else{const body=$('dialog').querySelector('.content'),buttons=body.lastElementChild
     body.querySelector('.thread')?.remove()
     buttons.previousElementSibling?.classList.contains('actions')&&buttons.previousElementSibling.remove()
     buttons.insertAdjacentHTML('beforebegin',thread()+trackingButtons())}
   }break
 case 'pin':if(modal==='atlas'){Atlas.pin(run,i,b);sync();show('atlas','战术地图',Atlas.render(run,i,b,plan),'atlasDialog')}break
 case 'visit':case 'returnaxe':{
   const t=cmd==='visit'?run.pins?.[i]:run.rooms[1].objects.find(t=>t.kind==='delve'&&!t.id),f=t?.f||1
   if(t&&modal==='floors'&&(f===run.f||has(1))){hide();if(f!==run.f)ascend(f);go(t.x,t.y)}break
 }
 case 'sweep':
   if(detected()&&(!modal||modal==='floors')){if(modal)hide();steps=[];sweep={run,f:run.f,k:P().kills};stepSweep()}
   else say('先在第一层找到战力检测仪')
   break
 case 'gathervault':if(modal==='floors')collectVaults();break
 case 'strategy':if(modal==='battle'&&F.strategies(p,foe(o))[i]){strategy=i;battle(o,selection,eclipse)}break
 case 'resupply':returnFromShop();break
 case 'temper':
   if(modal==='shop'&&run.abyss&&p.gear.some(g=>g?.cd)&&F.pay(p,temperPrice())){
     p.base.tempered=(p.base.tempered||0)+1
     for(const g of p.gear)if(g?.cd)g.cd--
     F.refresh(p);log('淬火 · 全身装备冷却 −1');sync();shop();toast('淬火完成　·　冷却 −1')
   }break
 case 'inscribe':
   if(run.abyss&&['shop','inscribe'].includes(modal))inscribe(Number.isInteger(i)?i:p.gear.findIndex(g=>g?.tier===3))
   break
 case 'tradestop':if(modal==='inscribe')shop();break
 case 'remake':{
   const id=Number(b),old=Evolution.item(p,i)
   if(modal==='inscribe'&&run.abyss&&old?.tier===3&&id!==old.set&&Evolution.sets(p)[id]&&F.pay(p,price(620))){
     p.gear[i].set=id
     if(!Evolution.divineSet(p,4).bonuses[1].active){p.base.ravenLeft=0;p.base.ravenAtk=0}
     F.refresh(p)
     const item=Evolution.item(p,i)
     log('换铭 · '+old.name+' → '+item.name)
     sync();shop();Dawn.forge(item,old,armory.icon,true,Evolution.divineSet(p,id))
   }break
 }
 case 'delvetake':takeOffer(i);break
 case 'smithgift':if(modal==='delve'&&o.id===0)armory.open('chest');break
 case 'bloodbox':case 'safebox':{
   if(modal!=='curse'||o.kind!=='chest')break
   if(cmd==='bloodbox'){
    const cost=curseCost()
    if(p.hp<=cost)break
    p.hp-=cost;(run.double??={})[chestKey(o)]=2
    log('诅咒宝箱 · 生命 −'+cost);sync()
   }
   armory.open('chest');break
 }
 case 'close':hide();break
 case 'help':help();break
 case 'howfight':{
   if(modal!=='battle')break
   const guide=$('battleGuide')
   guide.hidden=!guide.hidden
   $('howFight').setAttribute('aria-expanded',String(!guide.hidden))
   if(!guide.hidden)guide.scrollIntoView({block:'nearest'})
   break
 }
 case 'skiproute':if(modal==='camp'){mentor.mark('skip');$('dialog').querySelector('.skipRoute')?.remove();mentor.update()}break
 case 'handbook':if(modal==='help')mentor.open();break
 case 'taught':if(modal==='battle'){mentor.mark(a);$('dialog').querySelector('.lessonCombat')?.remove()}break
 case 'full':{
  let request=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.()
  if(request)request.catch(()=>toast('当前设备暂不支持全屏'))
  else toast('请在浏览器中选择添加到主屏幕')
  break
 }
 case 'sound':opts.mute=!opts.mute;volume();hud();save();break
 case 'settings':settings();break
 case 'reset':resetGame(a==='confirm');break
 case 'reload':if(resetting)location.reload();break
 case 'title':if(!trial){hide(true);jump();save();cinema.title()}break
 case 'toggle':{
  const el=$('dialog').querySelector('[data-go="toggle-'+a+'"]')
  if(el){opts[a]=!opts[a];volume();el.setAttribute('aria-checked',String(opts[a]));sync()}
  break
 }
 case 'export':exportSave();break
 case 'import':$('fileIn').click();break
 case 'restore':
  if(pendingImport&&!conflict){
    meta=pendingImport.meta;run=restoreRun(pendingImport);pendingImport=null;selection=0;trial=null;hide(true);jump();sync();if(!cinema.active())checkProgress();toast('存档已恢复')
  }break
 case 'home':show('home','烬塔 · 长夜余火',banner(4)+group(button('继续远征','close','primary')+button('新的远征','new')+button('每日挑战','daily'))+group(button('日志','story')+button('营地','camp')+button('设置','settings')+button('指南','help')+button('返回标题','title','',!!trial)));break
 case 'bag':armory.open('bag',a==null?undefined:i);break
 case 'stars':talents(i||0);break
 case 'book':book(a==='all');break
 case 'atlas':{
  const f=i||run.f
  if(!run.result&&run.rooms[f])show('atlas','战术地图',Atlas.render(run,f,b,plan),'atlasDialog')
  break
 }
 case 'atlasgo':{
  if(modal!=='atlas'||run.f!==i)break
  const t=Atlas.target(run,i,b)
  if(t){hide();go(t.x,t.y)}
  break
 }
 case 'floors':floors();break
 case 'locate':locate(a);break
 case 'walk':hide();go(i,Number(b),true);break
 case 'supply':case 'route':{
  const stock=cmd==='supply'
  if(modal!==(stock?'battle':'floors')||!has(1)||!run.rooms[i])break
  const dest=RouteGuide.target(run.rooms[i],stock?'shop':b)
  if(!dest)break
  if(stock){
    shopping={run,f:run.f,x:run.x,y:run.y,target:o,name:foe(o).name,sel:selection,mask:activeMask,strategy,eclipse}
    hide();ascend(i)
    const path=safePath(R(),run,dest)
    if(path?.length){steps=path;next()}else shop()
  }else{hide();if(i!==run.f)ascend(i);go(dest.x,dest.y)}
  break
 }
 case 'warp':if(has(1)&&run.rooms[i]){hide();ascend(i)}break
 case 'story':story(a==='log');break
 case 'skill':if(p.energy>=F.skills[i].cost){selection=i;hud();say(F.skills[i].name+'　'+F.skills[i].desc)}break
 case 'recommend':case 'cast':if(p.energy>=F.skills[i].cost)battle(o,i,eclipse);break
 case 'awaken':battle(o,selection,!eclipse);S.play(eclipse?'boss':'warp');break
 case 'keyspot':{
   if(modal==='door'&&o){
     const key=o.kind==='door'?'key':'bluekey'
     hide();locate(key)
   }
   break
 }
 case 'unlock':
  if(o&&p[o.kind==='door'?'key':'bluekey']>0){
   F.grant(p,{[o.kind==='door'?'key':'bluekey']:-1});erase(o);moveTo(o);hide();S.play('door');log('开启'+names[o.kind]);sync()
  }break
 case 'fight':fight();break
 case 'lose':
   if(trial){toast(touchUI()?'先结束试走，选择回溯或保留路线。':'试走不结算，按 R 回溯或保留路线。');break}
   fallInBattle(o)
   break
 case 'swear':{
   const vow=Pact.oaths[run.unread];Pact.bind(p,vow);(run.oaths??=[]).push(run.unread);log('缔结契约 · '+vow.name);Flare.reward('unlock',vow.name,vow.desc,pic('skills',vow.pic))
   // fall through to the same single-use story acknowledgement
  }
 case 'record':if(run.f%10===5)run.coreDue=true;if(run.f===30&&!trial)run.verdictDue=true;run.notes.unshift([run.f,...L.bosses[run.unread]]);run.unread=null;hide(true);sync();checkProgress();break
 case 'learn':{
   const before=activeLinks()
   if(F.learn(p,i)){
    const it=F.talents(p).find(v=>v.id===i)
    log('领悟天赋「'+it.name+'」');run.lvlRoll=0;hide(true);sync();checkProgress()
    if(!p.pending){
      announceLinks(before)||Flare.reward('gift',it.name+'　'+it.level+' 级',it.desc,talentPic(it))
      Dawn.hit('#dock [data-go="stars"]')
    }
   }break
 }
 case 'infuse':
  if(modal==='chest'&&o&&p.gear.every(g=>g?.tier===3)){
    for(const g of p.gear)g.cd=Math.max(0,(g.cd||0)-1)
    F.grant(p,{energy:2});log('注入余火 · 装备冷却 −1，能量 +2');claimForge();sync();say('装备冷却 −1　能量 +2');S.play('heal')
  }break
 case 'sell':
  if(modal==='chest'&&(o?.kind==='chest'||o?.kind==='delve'&&o.id===0)){F.grant(p,{gold:15});log('宝箱折金 +15');claimForge();S.play('gold');sync()}
  break
 case 'reroll':
   if(!p.rerolls||modal!=='level')return
   p.rerolls--;run.lvlRoll++;level();sync();break
 case 'buy':{
  const sc=$('dialog').querySelector('.content').scrollTop
  const quantity=Number(b)||1
  if(modal==='shop'&&quantity<=100&&bulk(p,{id:a},quantity).n===quantity){for(let j=0;j<quantity;j++)F.buy(p,run.f,run.seed+'-market-'+run.f,a);S.play('gold');sync();shop();$('dialog').querySelector('.content').scrollTop=sc}
  break
 }
 case 'active':
   if(modal==='battle'){activeMask^=1<<i;battle(o,selection,eclipse)}
   break
 case 'divine':divine(i);break
 case 'treasures':treasures();break
 case 'findtreasure':hide();locate('treasure');break
 case 'openwall':openWall(o);break
 case 'choose':choose(i);break
 case 'trial':if(modal)hide();trialMode();break
 case 'commit':case 'rewind':finishTrial(cmd==='commit');break
 case 'ending':
   if(modal==='finale'&&!run.result&&availableEndings()[i]&&run.f===30&&stairs()){
     run.ending=i;hide(true)
     if(run.mode==='daily'){settle(L.endings[i][0],i);cinema.play(i,result)}
     else{sync();cinema.play(i,passage)}
   }break
 case 'camp':camp();break
 case 'aura':haloView();break
 case 'wearhalo':{
   const t=Halo.list(meta)[i]
   if(a==='auto')delete meta.halo
   else if(t?.open)meta.halo=i
   else break
   sync();haloView();Flare.reward('gift','星辉 · '+aura.name,'已用于营地、登塔和战斗',pic('mobs',8))
   break
 }
 case 'depart':
   if(run.fresh){run=newRun(1,run.seed);selection=0;jump();S.play('stairs')}
   hide(true);sync();checkProgress();break
 case 'imprint':{
   const source=offering(),pick=source&&Imprints.take(source,i)
   if(!pick)break
   run.imprints=source.imprints;run.imprintDue=false
   const {t,bond}=pick,path=Imprints.paths[t.path]
   log('刻入命印 · '+t.name+(bond?'　'+path.name+'共鸣 · '+bond.desc:''))
   hide(true);sync()
   Flare.reward(bond?'synergy':'gift',bond?path.name+'共鸣 · '+bond.n+' 印':t.name,bond?bond.desc:t.desc,pic('sigils',t.icon))
   checkProgress();break
 }
 case 'history':history();break
 case 'debrief':show('debrief','远征战报　·　第 '+num(run.high)+' 层',Debrief.render(run)+group(button('返回','close','primary')),'broad');break
 case 'recall':if(meta.endings.includes(i)){hide(true);cinema.play(i,()=>{inTown=true;ambient();history()},true)}break
 case 'retire':
   show('retire','返回营地',hint('将结束当前远征，带回 '+(run.bells+run.memories)+' 训练点和 '+(p.embers+Rites.bonus(run)+(run.ending!=null?30*(1+(run.rites||[]).filter(id=>!meta.rites?.includes(id)).length):0))+' 余烬。'+(run.ending!=null?'保留主线结局「'+L.endings[run.ending][0]+'」。':'营地强化永久保留。'))+pane(Rebuild.haul(run).text||'这次没有带回物资。')+group(button('取消','camp')+button('结束远征','finish','primary')));break
 case 'finish':settle('主动回营');result();break
 case 'replay':newGame(meta.history[i].seed,meta.history[i].difficulty,meta.history[i].path||0,meta.history[i].rites||[]);break
 case 'new':newGame('',p.difficulty,run.path||0);break
 case 'daily':dailyChallenge();break
 case 'reuse':$('seed').value=run.seed;break
 case 'start':{
   const daily=a==='daily'?Pact.daily():null
   let s=daily?.seed||$('seed').value.trim().toUpperCase()||seed()
   if(!/^[0-9A-Z]{8}$/.test(s)){toast('种子应为 8 位数字或英文字母');break}
   const d=daily?1:Number(document.querySelector('input[name=difficulty]:checked').value)
   const path=daily?daily.path:Number(document.querySelector('input[name=path]:checked').value)
   const ids=daily?[]:[...document.querySelectorAll('input[name=rite]:enabled:checked')].map(t=>Number(t.value))
   if(!run.result&&(run.walked||p.kills||p.embers))settle('主动回营')
   run=newRun(d,s,path,daily?'daily':'normal',daily?0:Number($('cycle')?.value||0));if(!daily)Rites.apply(meta,run,ids);selection=0;hide(true);jump();
   const world=Depths.world(run.seed,run.world)
   run.read=true;log(world.name+' · '+world.desc);sync();S.play('stairs');say(world.name+'<br>'+world.desc);break
 }
 }
}
// A touch on the board may open a choice on pointerup. Ignore that tap's
// synthesized click if it lands on the newly mounted dialog.
let boardTap=null
document.addEventListener('pointerdown',()=>{boardTap=null;S.start()},{passive:true,capture:true})
document.addEventListener('click',e=>{
 const last=boardTap
 boardTap=null
 if(last&&e.detail&&now()-last.t<800&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<12){
   e.preventDefault();e.stopImmediatePropagation()
 }
},true)
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-go]')
 if(FallScene.active()){
   if(btn?.dataset.go==='skipfall')FallScene.skip()
   return
 }
 if(e.target.closest('#dialog [data-act="restoreCamp"]'))return restoreCamp()
 if(btn&&!btn.disabled){
   if(modal&&!btn.closest('#modal')||!modal&&btn.closest('#modal'))return
   action(btn.dataset.go)
 }else if(e.target===$('modal')&&!locked)hide()
})
document.addEventListener('toggle',e=>{
 if(e.target.matches?.('details.compare[open],details[open]:has(table)'))requestAnimationFrame(()=>e.target.scrollIntoView({block:'start',behavior:opts.animate&&!reduced.matches?'smooth':'instant'}))
},true)
document.addEventListener('input',e=>{
 if(e.target.name==='rite')$('riteRate').textContent=document.querySelectorAll('input[name=rite]:checked').length*15
 if(e.target.dataset.vol){opts[e.target.dataset.vol]=e.target.value/100;e.target.nextElementSibling.textContent=e.target.value;volume();save()}
})
const map=$('map')
let tap=null,hold=0
function inspectCell(e,a){
 if(a.x<0||a.x>=13||a.y<0||a.y>=13){noTip();return}
 if(!hover||!same(a,hover)){trace=plan(a.x,a.y);hover=a;dirty=true}
 tooltip(e,a)
}
map.addEventListener('pointerdown',e=>{
 if(e.button!==0||modal||!e.isPrimary||tap)return
 map.setPointerCapture(e.pointerId)
 tap={id:e.pointerId,x:e.clientX,y:e.clientY,cell:screenCell(e)}
 if(e.pointerType!=='mouse')hold=setTimeout(()=>{if(tap&&!modal){tap.held=true;inspectCell(e,tap.cell)}},340)
})
map.addEventListener('contextmenu',e=>{if(touchUI())e.preventDefault()})
map.addEventListener('pointermove',e=>{
 if(tap&&e.pointerId!==tap.id)return
 if(tap?.held&&!modal){inspectCell(e,screenCell(e));return}
 if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>12)clearTimeout(hold)
 if(modal||e.pointerType!=='mouse')return
 const a=screenCell(e)
 if(hover&&same(a,hover)){tooltip(e,a);return}
 trace=plan(a.x,a.y);hover=trace?a:null;dirty=true
 tooltip(e,a);map.style.cursor=trace?'pointer':'default'
})
function noTip(){trace=hover=null;dirty=true;$('tip').hidden=true}
map.onpointerleave=noTip
map.onpointercancel=map.onlostpointercapture=e=>{if(tap?.id===e.pointerId){clearTimeout(hold);tap=null;noTip()}}
map.onpointerup=e=>{
 if(tap?.id!==e.pointerId)return
 clearTimeout(hold);noTip()
 boardTap={t:now(),x:e.clientX,y:e.clientY}
 const a=tap;tap=null;if(!a||a.held||modal)return
 const x=e.clientX-a.x,y=e.clientY-a.y
 if(e.pointerType!=='mouse'&&Math.hypot(x,y)>20){
   let h=Math.abs(x)>Math.abs(y);go(run.x+(h?Math.sign(x):0),run.y+(h?0:Math.sign(y)))
 }else if(Math.hypot(x,y)<20)go(a.cell.x,a.cell.y,e.shiftKey)
}
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 const k=e.key.toLowerCase(),n=Number(k)-1
 S.start()
 if(mentor.keys(e))return
 if(FallScene.active()){
  if(k!=='tab')e.preventDefault()
  if(!e.repeat&&['escape','enter',' '].includes(k))FallScene.skip()
  return
 }
 if(cinema.active()&&!modal){cinema.keys(e);return}
 if(e.key==='Escape'){e.preventDefault();if(sweep){steps=[];sweep=null;return}if(ani)skip=true;else if(modal)hide();else if(steps.length)steps=[];else action('home');return}
 if(e.target.tagName==='INPUT'||(k==='enter'||k===' ')&&e.target.closest('button,summary'))return
 if(ani){if(k==='enter'||k===' ')skip=true;return}
 if(!e.repeat&&!e.shiftKey&&(k==='g'||k==='tab')&&!modal){e.preventDefault();action('atlas');return}
 if(modal){
  if(modal==='atlas'&&!e.repeat&&k==='g'){e.preventDefault();hide();return}
  if(modal==='camp'&&(k==='h'||k==='?')){e.preventDefault();help();return}
  if(modal==='camp'&&town.keys(k)){e.preventDefault();return}
  if((modal==='imprint'||modal==='level')&&n>=0&&n<3&&!e.repeat){
    const go=modal==='level'?'learn':'imprint'
    $('dialog').querySelectorAll('[data-go^="'+go+'-"]')[n]?.click();return
  }
  if(modal==='battle'&&!e.repeat){
    if(k==='enter'||k===' '){e.preventDefault();if(F.preview(P(),eclipse?F.eclipse(foe(focus)):foe(focus),selection,activeMask,strategy).ok)action('fight')}
    else if(n>=0&&n<=3)action('cast-'+n)
  }
  return
 }
 let dir=['w','a','d','s'].indexOf(k)
 if(dir<0)dir=['arrowup','arrowleft','arrowright','arrowdown'].indexOf(k)
 if(dir>=0){
  e.preventDefault();if(pos.moving&&e.repeat)return
  const [dx,dy]=dirs[dir];steps=[];go(run.x+dx,run.y+dy,e.shiftKey);return
 }
 if(e.repeat)return
 if(k===' '||k==='enter'){e.preventDefault();interact()}
 else if(n>=0&&n<=3)action('skill-'+n)
 else if(k==='q')action('sweep')
 else if(k==='h'||k==='?')help()
 else if(k==='j')treasures()
 else{const quick=deck.find(v=>v[2]===k.toUpperCase());if(quick)action(quick[0])}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();noTip()}else dirty=true})
window.addEventListener('pagehide',save)
window.addEventListener('load',()=>dirty=true)
const armory=createArmory({get:()=>({run,modal,detected:detected()}),show,button,pic,gearPic,ic,tag,gold,row,hint,group,line,sync,toast,close:hide,onUpgrade,price,compare})
const town=createCamp({get:()=>({meta,run,opts,modal,expected}),show,button,pic,gearPic,ic,bar,tag,gold,row,hint,group,line,sync,toast,talentPic})
const cinema=createCinema({
 get:()=>({meta,run,opts,conflict,level:Legacy.status(meta).rank,difficulty:difficulties[P().difficulty]}),
 action,resume:()=>{
  if(run.fresh&&!opts.prologue){opts.prologue=true;save()}
  jump();ambient();hud();checkProgress()
 }
})
const mentor=createMentor({
 get:()=>({meta,run,opts,modal,trial,blocked:cinema.active()||ani||FallScene.active()||!modal&&(pos.moving||steps.length||sweep)}),
 save,go,ic,pic,itemPic,foe
})
read();volume();Flare.motes();jump();checkRewards();hud();cinema.title();requestAnimationFrame(loop)
if(/^https?:/.test(location.protocol)&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
})()

