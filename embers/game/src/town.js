// 余火营地。街道和镜头坐标只在当前会话使用，不写入远征。
globalThis.createCamp=function(ui){
 'use strict'
 const {get,show,button:btn,pic,gearPic,ic,bar,tag,gold,row,hint,group,line,sync,toast,talentPic}=ui
 const F=Forge,G=Legacy,B=Rebuild,$=s=>document.getElementById(s)
 const stalls=['训练场','观象台','驿站','珍宝阁','熔炉坊','藏书阁']
 const icons=['sword','stars','story','ring','shield','book']
 const trades=['用训练点提升生命和攻防','花余烬解锁永久强化','收信、回信，查街坊的委托','查珍宝在哪层、怎么用','查看装备进化路线','看天赋和遗物怎么搭配']
 const lore=[
  ['你归第七队。墙上那六面旗，每队只回来一个。现在都跟我一块儿带新兵。','阿翎拿根绳子来给你订盔甲，说照着你胳膊量的。我一抻，好家伙，两米！','明早不点名。带上你妹妹，找个好地方看日出。'],
  ['从前每见一颗新星，我就在图上点一下。七年了，这支笔连削都没削过。','你敲一回钟，我就能添一颗星。小雀已经替我订了两打铅笔。','等天亮了，我也想睡个懒觉。观象台的窗帘可得换厚点儿。'],
  ['师父教我敲门，两短，一长。咦，你怎么也会？','有封信只写了「明天收」。我每天出门都带着，万一呢？','师父回信啦！你摸摸，邮戳还没干。'],
  ['临走都说「扔了吧」。一回来，头一件事就是上我这儿找。','这截毛线是阿翎留下的。她说你走路费袜子，回来准得补袜跟。','门外那盏灯，我添了七年的油。今晚总算能吹熄了。'],
  ['盔甲坏了我再给你打一副。你小子可得整个儿回来。','小时候我把师父的铜铃拆了，想看看声音藏在哪儿。他罚我在风口站了一宿。','炉子一静下来，嘿，还真能听见檐底下有鸟叫。'],
  ['你妹妹寄来的信，我都拿来当书签。后来信太多，我又买了几本书。','名册叫人撕去半页。好在阿翎下笔重，我拿炭笔在底下那页轻轻一扫，名字全在。','最后一页我空着。天一亮，谁想写就来，笔搁在书脊上了。']
 ]
 // One unit equals 1% of the street's height. Horizontal coordinates stay
 // stable across screen rotation and when returning from a shop.
 const length=380,doors=[35,97,159,221,283,345],posts=[2,127,268,395]
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 const sigil=i=>pic('sigils',i%16)
 const directions={w:[0,-1],s:[0,1],a:[-1,0],d:[1,0],arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}
 let x=68,y=89,facing=1,focus=0,page=0,gossip=false,street,taskView=false,opened=-1,neighbor=-1
 const closed=meta=>B.closed(meta)
 const canRestore=meta=>B.canRestore(meta)
 const gate=()=>$('dialog').querySelector('.campDepart .primary')?.click()
 function nearest(){
   return (closed(get().meta)?doors.slice(0,2):doors).reduce((best,X,i)=>Math.abs(x-X)<Math.abs(x-doors[best])?i:best,0)
 }
 function enter(i,instant=false){
   if(i&&closed(get().meta)){if(i===1&&!instant)gate();return}
   if(instant){
     facing=x>doors[i]?-1:1
     x=doors[i]-facing*15;y=83
   }
   street?.stop()
   focus=i;gossip=taskView=false;page=0;opened=neighbor=-1
   Sound.play('story');panel()
 }
 // 每位返乡者的职业小像。长街和名册共用一组像素剪影，配色、帽子和手持物各异。
 function local(id){
   const [coat,light,hair,cap,tool]=[
    ['#49655b','#96c896','#693f29','M6 9V5H9V3H18V5H20V9H24V11H4V9Z','<path fill="#c69a63" d="M21 9h2v17h-2z"/><path fill="#bdcbd2" d="M19 8h7v6h-3v-2h-4z"/>'],
    ['#954655','#ffc275','#463449','M4 9V6H6V4H10V2H17V4H20V6H22V10H18V8H8V11H2V9Z','<path fill="#d6e1d0" d="M6 18h16v2h-2v3H8v-3H6zm6-4h1v3h-1zm4-1h1v3h-1z"/>'],
    ['#385579','#78bfd1','#47364b','M4 10V7H6V4H12V2H17V4H19V9H23V11H5Z','<path fill="#b98240" d="M19 11h2v15h-2zm0 0h6v3h-1v-2h-5zM21 14h6v8h-6z"/><path fill="#fff595" d="M22 15h4v5h-4z"/>'],
    ['#6d4276','#e995a6','#693832','M9 6V3H12V1H16V3H19V7H17V5H12V7Z','<path fill="#fea4ac" d="M13 17h9v8h-7v-3h-2z"/><path fill="#ffe6ab" d="M13 18h9v1h-9zm2 4h7v1h-7z"/>'],
    ['#644535','#d5a665','#d9c19a','M7 6V3H11V2H17V3H20V7H18V5H9V7Z','<path fill="#f6efce" d="M10 13h2v2h6v-2h2v6h-3v2h-4v-2h-3z"/><path fill="#be8547" d="M20 12h2v16h-2zm-2 0h6v2h-6z"/>'],
    ['#7a313a','#ffe189','#382b3a','M4 8V4H8V6H10V4H13V8H9V10H6V8Z','<path fill="#a5793e" d="M18 13h2v12h-2zm0 0h7v2h-7z"/><path fill="#ff8442" d="M21 15h6v7h-6z"/><path fill="#ffe8a5" d="M22 16h4v4h-4z"/>']
   ][id]
   return '<svg aria-hidden="true" viewBox="0 0 28 30" class="returner local'+id+'" shape-rendering="crispEdges">'+
     '<path fill="#151828" d="M8 14V6H20V14H18V16H21V24H19V29H14V25H12V29H7V25H5V18H7V14Z"/>'+
     '<path fill="'+hair+'" d="M5 8H7V5H17V6H20V11H18V15H7V13H5Z"/>'+
     '<path fill="#e1a174" d="M10 10H19V14H17V16H10Z"/><path fill="#ffcc8c" d="M12 10h7v4h-7z"/>'+
     '<path fill="#3f2c2c" d="M13 11h1v2h-1zm4 0h1v2h-1z"/>'+
     '<path fill="'+coat+'" d="M8 16H18V18H20V24H17V26H6V19H8Z"/>'+
     '<path fill="'+light+'" d="M8 15h4v2h6v1h-7v-1H8zm3 4h2v5h-2zM7 24h11v1H7z"/>'+
     '<path fill="'+light+'" d="'+cap+'"/><path fill="#c88750" d="M7 21h3v2H7zm10-1h3v2h-3z"/>'+tool+'</svg>'
 }
 function village(flags,meta,mail,work){
   const site=B.status(meta),homes=meta.rebuild.homes,stage=site.stage
   const ruins=closed(meta),ready=canRestore(meta)
   const shops=G.npcs.slice(0,ruins?1:6).map((n,i)=>{
     const style='left:'+100*doors[i]/length+'%;--delay:-'+(i*.47)+'s'
     const resident=!ruins&&homes.includes(i)?'<button class="localNeighbor" data-go="neighbor-'+i+'" aria-label="和'+B.residents[i].name+'说话">'+local(i)+'<span>'+B.residents[i].name+'</span></button>':''
     const decor=(!stage&&!ruins?'<i class="patchBoards"></i>':'')+
       (stage>=3?'<i class="streetTable"></i>':'')+(stage>=4?'<i class="lampRow"></i>':'')+
       (stage>=5?'<i class="eaveBell"></i>':'')+(stage>=6?'<i class="festival"></i>':'')
     return '<div class="streetLot lot'+i+'" style="'+style+'">'+(ruins?'':'<i class="facade portrait'+i+'"></i><i class="porchLight"></i>')+
       decor+resident+
       '<button class="streetHost" data-go="meet-'+i+'" aria-label="走到'+n.name+'身边，进入'+stalls[i]+'"><i class="streetBody portrait'+i+'"></i>'+
       '<span class="sign">'+ic(icons[i])+(ruins?'赤砚 · 升阶':stalls[i])+(flags[i]?'<b>!</b>':'')+'</span></button></div>'
   }).join('')+(ruins?'<div class="streetLot lot1" style="left:'+100*doors[1]/length+'%">'+
     '<button class="ruinGate" data-go="ruingate" aria-label="走到塔门前，踏上远征"><span class="sign">'+ic('arrow')+'塔门</span></button></div>':'')
   const links=ruins?'<span class="ruinWords"><b>赤砚</b>'+(ready?'“梯子我扶着，你先补屋顶。”':get().expected?'“选「结束远征」，带回物资才能修理。”':'“别跟重骑硬拼。敲了钟就回来找我升阶。”')+'</span>':
     stalls.map((name,i)=>'<button data-go="visit-'+i+'" class="villager v'+i+'" aria-label="直达'+name+' · '+G.npcs[i].name+'" title="'+(i+1)+' · '+G.npcs[i].name+' · '+trades[i]+'">'+
     '<em>'+(i+1)+'</em><span>'+name+'</span>'+(flags[i]?'<i class="sunDot"></i>':'')+'</button>').join('')
   const lamps=ruins?'':posts.map((p,i)=>'<i class="streetLamp lamp'+i+'" style="left:'+100*p/length+'%"></i>').join('')
   const arrow=(d,label)=>'<button class="streetEdge" data-dir="'+d+'" aria-label="'+label+'">'+ic('arrow')+'</button>'
   const embers=Array.from({length:7},(_,i)=>'<i class="midge" style="left:'+(8+i*51%88)+'%;top:'+(45+i*31%43)+'%;animation-delay:-'+i*1.7+'s"></i>').join('')
   const rail=ruins?'':'<div class="streetMenus">'+
     btn(ic('camp')+'<span>重建</span> '+stage+'/6'+(site.can?'<i class="sunDot"></i>':''),'village-0','villageLink'+(site.can?' doable':''),false,'重建长街 · '+site.name)+
     btn(ic('book')+'委托'+(work?' '+work:''),'village-1','villageLink'+(work?' doable':''))+
     btn(ic('story')+(mail?'新信 '+mail:'信箱'),'visit-2','villageLink mailbox'+(mail?' hasLetter':''))+'</div>'
   return '<div id="village" class="phase'+stage+'" data-ruins="'+ruins+'">'+rail+'<div id="streetScene" tabindex="0" role="region" aria-label="'+
     (ruins?'左边找赤砚升阶，右边进塔。按方向键走动，按空格交互。':'余火长街。按方向键走动，按空格交谈。')+'">'+
     '<i class="streetSky"></i><div class="streetStrip"><i class="streetRoad"></i>'+shops+'<i id="waymark" hidden></i>'+
     '<div id="traveller"><i class="streetPose"></i></div></div><div class="streetFront">'+lamps+'</div>'+(ruins?'':embers)+
     arrow(-1,'向左走')+arrow(1,'向右走')+'</div><div class="streetLinks" aria-label="'+(ruins?'赤砚的嘱咐':'营地直达')+'">'+links+'</div></div>'
 }
 function mount(scene){
   const find=s=>scene.querySelector(s),strip=find('.streetStrip'),sky=find('.streetSky'),hero=find('#traveller')
   const front=find('.streetFront'),pose=find('.streetPose'),mark=find('#waymark')
   const lots=[...scene.querySelectorAll('.streetLot')],links=[...$('village').querySelectorAll('.villager')]
   const edges=[...scene.querySelectorAll('.streetEdge')],lamps=[...front.children]
   const held=new Set()
   const {opts,meta}=get(),ruins=closed(meta),endX=ruins?137:length-9
   const animate=opts.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches
   const backdrop=CampRuins.mount(scene,{ruins,animate,fast:opts.fast,length})
   let raf=0,aim=null,pointer=null,steer=0,speed=0,clock=0,stride=0,step=0,lastFocus=-1
   let view=0,offset=0,unit=0,skyW=0
   const alive=()=>scene.isConnected&&get().modal==='camp'
   function size(){
     if(!alive()){stop();return}
     unit=scene.clientHeight/100
     if(!unit)return
     scene.style.setProperty('--sv',unit+'px')
     view=Math.min(length,scene.clientWidth/unit)
     skyW=Math.max(250,view+40)
     sky.style.width=skyW*unit+'px'
     strip.style.width=front.style.width=length*unit+'px'
     backdrop?.resize(unit,view)
     paint()
   }
   function paint(walk=false){
     offset=clamp(x-view/2,0,Math.max(0,length-view))
     const parallax=22*offset/Math.max(1,length-view)
     const skyX=clamp(75-view*.43+offset*.21,0,skyW-view)
     sky.style.transform='translate3d('+(-skyX*unit)+'px,0,0)'
     strip.style.transform='translate3d('+(-offset*unit)+'px,0,0)'
     front.style.transform='translate3d('+((-offset-parallax)*unit)+'px,0,0)'
     backdrop?.pan(offset)
     hero.style.left=x/length*100+'%';hero.style.top=y+'%'
     hero.style.setProperty('--scale',String(.91+(y-76)*.008))
     hero.classList.toggle('west',facing<0)
     hero.classList.toggle('walking',walk)
     const frame=walk&&animate?1+Math.floor(stride/5.6)%6:0
     pose.style.backgroundPosition=(frame%4*100/3)+'% '+(frame<4?0:100)+'%'
     const i=nearest()
     if(lastFocus!==i){
       if(lastFocus>=0){links[lastFocus]?.removeAttribute('aria-current');lots[lastFocus].classList.remove('closest')}
       lastFocus=i;links[i]?.setAttribute('aria-current','location');lots[i].classList.add('closest')
       const sign=$('nearShop')
       if(sign)sign.textContent=G.npcs[i].name+' · '+trades[i]
     }
     edges[0].disabled=x<=9;edges[1].disabled=x>=endX
     for(const [i,p] of posts.entries())if(lamps[i]){
       const pX=p-parallax
       lamps[i].classList.toggle('faint',Math.abs(pX-x)<17||doors.some(d=>Math.abs(d-pX)<14))
     }
   }
   function move(dx,dy){
     const oldX=x,oldY=y
     x=clamp(x+dx,9,endX);y=clamp(y+dy,76,94)
     const dist=Math.hypot(x-oldX,(y-oldY)*1.6)
     if(Math.abs(dx)>.01)facing=Math.sign(dx)
     stride+=dist;step+=dist
     if(step>=16.8&&animate){Sound.play('step');step%=16.8}
     return dist
   }
   function stop(){
     cancelAnimationFrame(raf);raf=0;held.clear();pointer=null;steer=0;aim=null
     observer.disconnect()
     backdrop?.stop()
   }
   function reset(){
     held.clear();pointer=null;steer=0;aim=null;mark.hidden=true
     cancelAnimationFrame(raf);raf=0
     if(alive())paint()
   }
   function tick(time){
     raf=0
     if(!alive()){stop();return}
     const dt=clamp((time-clock)/1000,0,.06);clock=time
     let dist=0
     if(aim){
       const dx=aim.x-x,dy=aim.y-y,n=Math.hypot(dx,dy*1.6)
       const k=n===0||!animate?1:Math.min(1,speed*dt/n)
       dist=move(dx*k,dy*k)
       if(k===1){
         let it=aim.visit;aim=null;mark.hidden=true
         if(it>=0){facing=doors[it]>=x?1:-1;paint();enter(it);return}
       }
     }else{
       let dx=steer,dy=0
       for(const k of held){dx+=directions[k][0];dy+=directions[k][1]}
       const factor=(opts.fast?112:65)*dt/Math.max(1,Math.hypot(dx,dy))
       dist=move(dx*factor,dy*factor*.5)
     }
     const more=aim||held.size||steer
     paint(!!more&&dist>0)
     if(more)raf=requestAnimationFrame(tick)
   }
   function start(){
     scene.focus({preventScroll:true})
     if(!raf){clock=performance.now();raf=requestAnimationFrame(tick)}
   }
   function go(X,Y,visit=-1){
     reset()
     aim={x:clamp(X,9,endX),y:clamp(Y,76,94),visit}
     speed=Math.max(65,Math.abs(aim.x-x)/.85)*(opts.fast?2:1)
     mark.style.left=aim.x/length*100+'%';mark.style.top=aim.y+'%';mark.hidden=false
     start()
   }
   function meet(i){
     if(aim?.visit===i)return
     const side=x>doors[i]?1:-1
     go(doors[i]+side*15,83,i)
   }
   function down(k){
     if(held.has(k))return
     if(aim||pointer)reset()
     held.add(k);const a=directions[k]
     move(a[0]*3.8,a[1]*2.6);paint(true);start()
   }
   const observer=new ResizeObserver(size)
   observer.observe(scene);size()
   for(const [i,lot] of lots.entries())lot.querySelector('.streetHost,.ruinGate').addEventListener('focus',e=>{
     if(pointer||!e.target.matches(':focus-visible'))return
     if(doors[i]-offset<12||doors[i]-offset>view-12){
       reset();facing=doors[i]>=x?1:-1
       x=doors[i]-facing*15;y=83;paint()
     }
   })
   scene.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0)return
     reset()
     const edge=e.target.closest('[data-dir]')
     pointer={id:e.pointerId,x:e.clientX,y:e.clientY,edge:!!edge,drag:false,at:performance.now()}
     if(edge){
       steer=Number(edge.dataset.dir);move(steer*6,0);start()
       scene.setPointerCapture(e.pointerId)
     }else if(!e.target.closest('button'))scene.setPointerCapture(e.pointerId)
   })
   scene.addEventListener('pointermove',e=>{
     if(!pointer||pointer.id!==e.pointerId||pointer.edge)return
     const dx=e.clientX-pointer.x
     if(Math.abs(dx)<10&&!pointer.drag)return
     pointer.drag=true
     if(!scene.hasPointerCapture(e.pointerId))scene.setPointerCapture(e.pointerId)
     steer=clamp(dx/Math.max(22,unit*9),-1,1)
     if(Math.abs(steer)<.13)steer=0
     start()
   })
   scene.addEventListener('pointerup',e=>{
     if(!pointer||pointer.id!==e.pointerId)return
     const {drag,edge,at}=pointer,direction=steer
     pointer=null;steer=0
     if(edge&&performance.now()-at<190){go(x+direction*22,y);return}
     if(drag||edge){reset();return}
     if(e.target.closest('button'))return
     const b=scene.getBoundingClientRect()
     const u=offset+(e.clientX-b.left)/unit,v=(e.clientY-b.top)/unit
     const shop=doors.findIndex((d,i)=>i<lots.length&&Math.abs(d-u)<(ruins?16:24))
     if(v>20&&v<71&&shop>=0)meet(shop)
     else go(u,v)
   })
   scene.addEventListener('pointercancel',reset)
   for(const b of edges)b.addEventListener('click',e=>{if(!e.detail)go(x+Number(b.dataset.dir)*28,y)})
   return {stop,reset,meet,down,up:k=>held.delete(k)}
 }
 window.addEventListener('keyup',e=>street?.up(e.key.toLowerCase()))
 window.addEventListener('blur',()=>street?.reset())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)street?.reset()})
 function keys(k){
   if(directions[k]){street?.down(k);return true}
   if(k===' '||k==='enter'){street?.meet(nearest());return true}
   if(/^[1-6]$/.test(k)){if(k==='1'||!closed(get().meta))enter(Number(k)-1,true);return true}
   return false
 }
 function open(){
   street?.stop()
   const {meta,run,expected}=get(),s=G.status(meta),p=run.p,studies=G.studies(meta)
   const ruins=closed(meta),ready=canRestore(meta)
   if(ruins||CampRuins.pending()){
     x=68;y=89;facing=1
   }
   const mail=B.letters(meta).filter(t=>!t.read).length,work=B.quests(meta).filter(t=>t.ready)
   const flags=stalls.map((_,i)=>work.some(q=>q.npc===i)||[s.ready,studies.some(t=>t.can),mail][i])
   const map=village(flags,meta,mail,work.length)
   const chips='<div class="townMoney">'+ic('camp','orange')+' 余烬 '+gold(meta.embers)+ic('bolt','cyan')+' 训练点 <em class="cyan">'+s.points+'</em></div>'
   const r=run.result,receipt=run.legacy?.receipt
   let note
   if(r){
     note='<div class="townReturn">'+(run.debrief?btn('战报','debrief','reportLink'):'')+'<b>'+(r.j==null?'抵达 '+r.high+' 层':r.reason)+'</b>　·　击败 '+r.kills+'<div>'+gold('余烬 +'+r.score)+'　<span class="cyan">训练点 +'+(receipt?.gain||0)+'</span></div>'+
       (receipt?.lines||[]).filter(t=>!t.startsWith('训练点 +')).map(t=>'<small>'+t+'</small>').join('')+'</div>'
   }else if(expected){
     note='<div class="townReturn"><b>本局待结算</b> · 第 '+run.f+' 层<div>'+gold('余烬 +'+pendingEmbers(run))+'　<span class="cyan">训练点 +'+expected.gain+'</span></div><small>'+(B.haul(run).text||'升阶后，下次普通远征才生效。')+'</small></div>'
   }else{
     note='<div class="townData"><span>累计击败<b>'+s.kills+'</b></span><span>登顶次数<b>'+meta.wins+'</b></span><span>最高层<b>'+meta.best+'</b></span></div>'+
       '<div class="townIntro">敲钟或完成回想，每次得 1 训练点。升阶加成从下次普通远征起生效。</div>'
   }
   const cheapest=Math.min(...studies.filter(t=>t.cost).map(t=>t.cost))
   const card=(i,status,desc)=>btn(ic(i?'camp':'bolt')+'<span><b>'+stalls[i]+'</b><small>'+desc+'</small></span><strong>'+status+'</strong>'+ic('arrow'),'visit-'+i,'school school'+i+(flags[i]?' ready':''))
   const repairCost=meta.rebuild.wood>=1&&meta.rebuild.iron>=1?'木 1 · 铁 1　迎回街坊':'赤砚补齐缺料 · 不花余烬'
   const repair=ready?'<button type="button" data-act="restoreCamp" class="restoreCamp">'+ic('camp')+'<span><b>修理营地</b><small>'+repairCost+'</small></span>'+ic('arrow')+'</button>':''
   const schools=card(0,s.ready?'可升阶':s.cost?s.points+' / '+s.cost:'已满阶',s.cost?'消耗 '+s.cost+' 训练点':'已完成全部训练')+
     (ruins?repair:card(1,studies.some(t=>t.can)?'可升级':cheapest===Infinity?'已点满':meta.embers+' / '+cheapest,cheapest===Infinity?'全部效果已解锁':'余烬强化 · '+s.studied+' / '+studies.length))
   const body='<div class="villageBody'+(ruins?' isRuined':'')+'">'+map+'<div class="townSide"><div class="heroCamp">'+(ruins?'':btn(ic('stars')+' 星辉 · '+Halo.current(meta).name,'aura','auraEntry'))+'<b>'+s.title+'</b><span>训练 '+s.rank+' 阶</span></div>'+
    '<div class="townDetails">'+note+schools+
    '<div class="campDepart">'+(run.fresh?btn('踏入高塔 · 骑士　'+ic('arrow'),'depart','primary'):r?btn('新的远征　'+ic('arrow'),'new','primary'):btn('继续远征 · '+run.f+' 层　'+ic('arrow'),'depart','primary'))+
    (r?btn('每日挑战','daily'):run.fresh?btn('选择难度与出身','new'):btn('结束远征<small>余烬 +'+pendingEmbers(run)+' · 训练点 +'+(run.bells+run.memories)+'</small>','retire','campRetire'))+'</div></div></div></div>'
   const foot='<div class="campFoot"><small>'+ic('target')+(ruins?ready?' 点「修理营地」迎回街坊　·　升阶后下次出发生效':' 点赤砚升阶　·　点塔门出发　·　首趟结算后可修理营地':' <span id="nearShop"></span>　·　方向键走动，空格交谈　·　1–6 直达')+'</small>'+
     (ruins?'':btn(ic('stars')+'星辉','aura','auraShort'))+btn(ic('story')+'远征记录','history')+btn(ic('help')+'指南','help')+btn(ic('settings')+'设置','settings')+'</div>'
   show('camp','<span class="townTitle">'+ic('camp')+' 余火营地</span><span class="townBrand">烬塔　·　长夜余火</span>'+chips,body+foot,'town',!!run.result||!!run.fresh)
   street=mount($('streetScene'))
 }
 function pendingEmbers(run){
   const firsts=(run.rites||[]).filter(id=>!get().meta.rites?.includes(id)).length
   return run.p.embers+Rites.bonus(run)+(run.ending!=null?30*(1+firsts):0)
 }
 function tabs(names){
   return '<div class="tabs campTabs">'+names.map((name,i)=>btn(name,'arch-'+i,page===i?'active':'')).join('')+'</div>'
 }
 function trainer(s){
   const {expected}=get()
   const cash=expected?.gain?'<div class="cashTraining"><span>本次有 <b>'+expected.gain+' 训练点</b> 待结算<small>结算还能带回余烬和材料。升阶加成从下次普通远征起生效。</small></span>'+
       btn('确认结束并结算','finish','primary')+'</div>':''
   const start=Balance.stats(s.rank),next=Balance.stats(Math.min(30,s.rank+1))
   const stats=[['maxHp','heart','生命','red'],['atk','sword','攻击','orange'],['def','shield','防御','blue']]
   const head='<div class="trainingTitle"><div><small>训练场 · 第 '+s.rank+' 阶</small><b>'+s.title+'</b></div><span>'+ic('bolt')+' 训练点 <strong>'+s.points+'</strong></span></div>'
   const sheet='<div class="trainingStats">'+stats.map(([k,id,label,color])=>
     '<div><span>'+ic(id,color)+label+'</span><strong>'+start[k]+'</strong>'+(s.cost?ic('arrow')+'<strong>'+next[k]+'</strong><small>+'+(next[k]-start[k])+'</small>':'<small>已满阶</small>')+'</div>'
   ).join('')+'</div>'
   const consume=s.cost?'<div class="trainingBar"><div class="pair">升至 '+(s.rank+1)+' 阶　<strong>'+s.points+' / '+s.cost+' 点</strong></div>'+bar(s.points,s.cost,'xp')+'</div>'+
     btn(ic('bolt')+(s.ready?'训练升阶　·　消耗 '+s.cost+' 点':'还需 '+(s.cost-s.points)+' 训练点'),'train','rankUp',!s.ready):
     '<div class="fullRank">'+ic('check')+' 三十阶训练全部完成</div>'
   return cash+'<div class="training">'+head+sheet+consume+'</div>'+
     '<div class="trainingSource">'+row(pic('loot',9),'镇魂钟　'+tag('累计 '+s.bells),'每敲响一座钟，得 1 训练点。')+
      row(pic('loot',12),'旧时回想　'+tag('累计 '+s.memories),'每个奇数层都有。做完选择得 1 训练点。')+'</div>'+
     hint('升阶加成从下次普通远征起生效。第 6、9、12、15、18、21 阶各额外增加 20 生命、2 攻击、2 防御，已计入上方数值。')
 }
 function observatory(meta){
   const all=G.studies(meta),labels=G.groups.map((name,i)=>name+(all.some(t=>t.group===i&&t.can)?'<i class="sunDot"></i>':''))
   const topics=['战后、喝药或升级时多回些血，还能学会格挡减伤。','请铁匠和占卜师进塔，或学会开特殊墙。墙打开后就能通行。','强化首击，或让每一击附带火、冰或雷伤。每 5 层有首领把守。','出发时多带几把钥匙，或跟商会谈个好价钱。']
   const schedule={wallXP:'从第 3 层起，每 3 层一次',wallGold:'从第 4 层起，每 3 层一次',wallHeal:'从第 5 层起，每 3 层一次',smith:'从第 4 层起，每 5 层一次',oracle:'从第 3 层起，每 5 层一次'}
   const head='<div class="chartTop"><b>'+ic('camp')+' 余烬 '+meta.embers+'</b><small>击败敌人得余烬 · 强化在下次普通远征生效</small></div>'
   const cards=all.filter(t=>t.group===page).map(t=>{
     const single=t.max===1,filled=!t.cost
     const dots=single?'':'<span class="chartDots">'+Array.from({length:t.max},(_,i)=>'<i class="'+(t.level>i?'on':'')+'"></i>').join('')+'</span>'
     const state=single?(t.level?'已解锁':'未解锁'):t.level+' / '+t.max
     const desc=single?t.desc+'<br><span class="timeline">'+schedule[t.id]+'</span>':
       (t.level&&!filled?t.desc+'<br>'+gold('下阶 · '+t.next):t.desc)
     const buy=btn(filled?ic('check')+(single?'已解锁':'已满阶'):ic('camp')+' '+t.cost,'study-'+t.id,'studyBuy',!t.can,t.name+(filled?' 已完成':' · 消耗 '+t.cost+' 余烬'))
     return row(studyIcon(t),t.name+'　'+tag(state)+dots,desc,buy,'study'+(filled?' finished':t.can?' affordable':''))
   }).join('')
   return head+tabs(labels)+hint(topics[page])+'<div class="studyList">'+cards+'</div>'
 }
 function studyIcon(t){
   const icons={wallXP:8,wallGold:9,wallHeal:10,smith:6,oracle:7}
   return t.group===1?pic('extras',icons[t.id]):pic('skills',t.pic)
 }
 function post(meta,s){
   const feats=G.feats(meta),done=feats.filter(t=>t.done).length
   const mail=B.letters(meta),count=mail.filter(t=>!t.read).length
   const top=tabs(['来信'+(count?' '+count:''),'成就 '+done+'/'+feats.length,'逆风勋章','明信片'])
   if(page===1)return top+hint('回营结算后，成就会记入骑士档案。')+feats.map(t=>row(pic('skills',t.pic),t.name,t.desc,tag(t.done?'已达成':t.now+' / '+t.goal),t.done?'':'sealed')).join('')
   if(page===2)return top+hint('开启新远征时可叠加逆风试炼，每项额外增加 15% 余烬。每项首次登顶再得 30 余烬和一枚勋章。')+
     Rites.list(meta).map(t=>row(sigil(t.pic),t.name,t.desc,tag(t.won?'已征服':t.open?'已开放':'训练 '+t.rank+' 阶'),t.open?'':'sealed')).join('')
   if(page===3)return top+hint('选一张追踪。结局在第 30 层决定，结算后寄回明信片。')+
     '<div class="stampGrid">'+Lore.postcards(meta,get().run).map(t=>
      '<article class="stampCard stamp'+t.id+(t.open?' signed':'')+(t.tracked?' marked':'')+'"><div class="stampArt">'+
      '<b>'+['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][t.id]+'　'+t.name+'</b>'+tag(t.open?'已收到':'待寄出')+'</div>'+
      '<div class="stampCopy">'+(t.open?'<p>'+t.text+'</p>':'')+'<small>'+t.hint+'</small>'+
      (t.id>1?'<strong>'+t.progress+'</strong>':'')+
      '<div>'+btn(t.tracked?'取消追踪':'追踪结局','track-'+t.id,t.tracked?'active':'')+
      (t.open?btn('重温','recall-'+t.id):'')+'</div></div></article>').join('')+'</div>'
   const pile=mail.sort((a,b)=>Number(a.read)-Number(b.read))
   if(opened>=0)pile.sort((a,b)=>Number(b.id===opened)-Number(a.id===opened))
   return top+'<div class="postOffice"><span>'+ic('feather')+' 小雀的邮袋　'+(count?'未读 '+count+' 封':'信都拆完了')+'</span>'+btn('营地委托','village-1')+'</div>'+
     pile.map(t=>{
       const expanded=opened===t.id
       let answer=''
       if(expanded&&t.options){
         const pending=meta.rebuild.replies.slice(meta.rebuild.posted).includes(t.reply)
         answer=t.reply!==undefined?hint('寄出「'+t.options[t.reply&1][0]+'」 · '+(pending?'下次结算时收信':'回信已送达')):
           '<div class="writeBack">给'+t.from+'写封信。下次回营结算，就能收到回信。<div>'+
           t.options.map(([name],k)=>btn(name,'reply-'+(2*t.question+k))).join('')+'</div></div>'
       }
       return '<article class="postLetter'+(t.read?'':' unopened')+'">'+btn('<span><small>'+t.from+(t.options&&t.reply===undefined?' · 可回信':'')+'</small><b>'+t.name+'</b></span>'+
         '<span>'+(expanded?'收起':t.read?'重读':'拆信')+'</span>','letter-'+t.id,'openMail')+
         (expanded?'<p>'+t.body+'</p>'+answer:'')+'</article>'
     }).join('')+hint('救回街坊，他们会来信报平安。六位店主的首份委托交付后，各有一封亲笔信。')
 }
 function treasures(run){
   return line('珍宝图鉴')+hint('珍宝只在本局有效。下次远征要重新收集。')+Explore.treasures.map(t=>
     row(pic('extras',t.icon??t.id),t.name+'　'+tag('第 '+t.floor+' 层'),t.desc,
       !run.result&&!run.fresh&&run.treasures.includes(t.id)?tag('已获得'):'')).join('')
 }
 function armory(run){
   const all=Evolution.catalog(),t=all[page],sets=Evolution.sets(run.fresh||run.result?null:run.p)
   const head=tabs([...all.map(a=>a.name),'神装'])
   if(page===all.length)return head+hint('终极装备再锻造一次，可从六套神装中任选一套。保留被动、主动技和剩余冷却。宝箱免费，铁匠原价 '+all[0].divine.cost+' 金。六套可以混穿。同套凑两件、四件各有加成。两套各穿两件，两边都生效。')+
     sets.map(set=>'<article class="suitBook" style="--dye:'+set.color+'"><b>'+set.name+'　'+tag(set.count+' / 4')+'</b>'+
       '<div class="suitSlots">'+set.items.map((name,j)=>'<span>'+pic('ascended',j*4+3)+name+'</span>').join('')+'</div>'+
       set.bonuses.map(b=>'<small class="'+(b.active?'on':'')+'"><b>'+b.need+' 件 · '+b.name+'</b>　'+b.desc+'</small>').join('')+'</article>').join('')
   const held=run.p.gear[t.slot],set=sets[held?.set??0]
   const mark=ok=>ok&&held&&!run.fresh&&!run.result?tag('本局已选'):''
   return head+
     row(gearPic(4+t.slot),t.basic.name+'　'+tag('基础'),t.basic.desc,mark(held?.tier===0))+
     line('高级装备 · 三选一')+hint('基础 Ⅲ 后，再强化可选一项被动。进化成终极装备后仍会保留。')+
     t.advanced.map(a=>row(gearPic(a.id*4+t.slot),a.name+'　'+mark(held?.path===a.id),a.desc+'<br>'+gold(a.passive))).join('')+
     line('终极装备 · 三选一')+hint('从高级 Ⅰ 起累计击败 24 名敌人，并升到高级 Ⅲ。再强化时可选一项主动技，原有被动也会保留。')+
     t.ultimate.map(a=>row(pic('ascended',t.slot*4+a.id),a.name+'　'+mark(held?.ultimate===a.id),a.desc+'<br>'+gold(a.active.name+' · 冷却 '+a.active.cooldown+' 胜')+'　'+a.active.desc)).join('')+
     line('神装 · 六选一')+'<div class="divineEntry">'+btn('查看六套神装','arch-4')+
      (held?.tier===3&&!run.fresh&&!run.result?gold(set.items[t.slot])+' '+mark(true):'终极装备再锻造一次')+'<small>'+t.divine.desc+'</small></div>'
 }
 function library(){
   const data=F.catalog(),lists=[data.talents,data.relics,data.synergies,data.relics.filter(t=>t.core)]
   return tabs(['天赋','遗物','联动','核心'].map((name,i)=>name+' '+lists[i].length))+
     (page===3?hint('核心遗物收在遗物总录里。这一页单列，便于对照收益与代价。'):'')+
     lists[page].map(t=>row(page===2?ic('stars','cyan'):page===0?talentPic(t):sigil(t.id),t.name+'　'+(t.core?tag('核心遗物'):t.school?tag(t.school):''),(page===2?gold(t.need)+'<br>':'')+t.desc)).join('')
 }
 function job(t,detail=false){
   const side=t.id>=6,needs=!t.home&&t.need>=0?'　·　'+B.residents[t.need].name+'还在第 '+B.residents[t.need].floor+' 层':''
   const state=t.claimed?'已交付':!t.open?'先完成上篇':t.ready?'可交付':t.now+' / '+t.goal
   const support=['赤砚挡一次致命伤','星图回信','小雀捎来阿翎的信，战后能量 +2','守藏人回信','玄锤抵消 60 伤害','史官回信']
   return '<article class="errand'+(t.ready?' ready':'')+'"><div class="jobTitle">'+(detail?'':'<i class="campFace portrait'+t.npc+'"></i>')+
     '<span><small>'+(detail?(side?'下篇':'上篇'):t.from)+'　·　'+state+'</small><b>'+t.name+'</b></span>'+
     (t.ready?btn('交付委托','claim-'+t.id,'primary'):detail?'':btn('找'+t.from,'commission-'+t.npc))+'</div>'+
     (detail&&t.open?'<p>“'+(t.claimed?t.thanks:t.ask)+'”</p>':'')+
     '<small>'+t.desc+needs+'</small><small class="jobGift">'+(t.claimed?'已领取':'报酬')+'　'+B.describe(t.gift)+
     (side?'':'　'+support[t.npc])+'</small></article>'
 }
 function rebuilt(meta,run){
   const b=B.ensure(meta),s=B.status(meta),q=B.quests(meta),can=q.filter(t=>t.ready).length
   const top=tabs(['重建计划','委托'+(can?' '+can:''),'街坊 '+b.homes.length+'/6'])
   if(page===1){
     const visible=q.filter(t=>t.open).sort((a,b)=>Number(b.ready)-Number(a.ready)||Number(a.claimed)-Number(b.claimed))
     return top+hint('已交付 '+b.claimed.length+' / 12。委托进度自动记录。普通远征中，黑龙剩 ¼ 生命时，赤砚、玄锤和小雀能来应援。想请谁帮忙，先交付谁的上篇委托。')+
       visible.map(t=>job(t)).join('')
   }
   if(page===2){
     const all=[...B.residents].sort((a,b)=>Number(b.id===neighbor)-Number(a.id===neighbor))
     return top+hint('普通远征中，到标注的楼层敲响镇魂钟救人。黑龙剩 ¼ 生命时，每位获救街坊点灯追伤 18 点，这趟救下的也算。结算后，街坊会回到长街。')+
       all.map(t=>{
         const home=b.homes.includes(t.id),back=run.rescued?.includes(t.id)
         return '<article class="localBio'+(home?' home':'')+'">'+local(t.id)+'<div><b>'+t.name+'　'+tag(t.role)+'</b>'+
           '<small>'+(home?'“'+t.home+'”':back?'已获救，等待本局结算。':'第 '+t.floor+' 层 · 敲响镇魂钟')+'</small></div></article>'
       }).join('')
   }
   const next=s.next,haul=B.haul(run)
   const materials='<div class="materialGrid">'+B.resources.map((k,i)=>{
     const cost=next?.cost[k]||0
     return '<div class="stock'+i+'"><small>'+ic(['camp','shield','feather'][i])+['木料','铁片','布匹'][i]+'</small><strong>'+b[k]+'</strong>'+(cost?' / '+cost:'')+
       '<span>'+(cost?bar(b[k],cost,'xp'):'')+'</span></div>'
   }).join('')+'</div>'
   const action=next?'<div class="projectCard"><small>下一项　·　'+(next.id+1)+' / 6</small><h3>'+next.name+'</h3>'+
     '<div>'+next.desc+'</div>'+materials+btn(s.can?'动工　·　'+B.describe(next.cost):'还差　'+B.describe(Object.fromEntries(B.resources.map(k=>[k,Math.max(0,next.cost[k]-b[k])]))),'construct-'+s.stage,'primary',!s.can)+'</div>':
     '<div class="projectCard"><h3>灯市开张</h3>六项修缮全部完工。小雀把请柬塞进了你的信箱。'+materials+'</div>'
   return top+action+hint('敲一次钟得 1 木，击败两名敌人得 1 铁，完成一次回想得 1 布。战死或主动结束远征，结算时都能带回。'+
     (!run.result&&!run.fresh&&haul.text?'<br>'+gold('本次待结算　'+haul.text):''))+
     '<div class="projectTrail">'+B.projects.map(t=>'<div class="'+(t.id<s.stage?'done':'')+'"><b>'+t.name+'</b><small>'+
       (t.id<s.stage?t.story:B.describe(t.cost))+'</small></div>').join('')+'</div>'
 }
 function projectPanel(meta,run,keep){
   const s=B.status(meta),image=neighbor<0?'<i class="streetDiorama"></i>':local(neighbor)
   const bio='<div class="campBio buildBio">'+image+'<div><small>余火长街　·　'+s.stage+' / 6</small><b>'+s.name+'</b><p>'+
     (s.stage?B.projects[s.stage-1].story:'瓦片落了一地。赤砚把头盔翻过来，放在门槛边接雨。')+'</p></div></div>'
   const back=btn(ic('undo')+'回营地','camp')+btn('小雀的信箱','visit-2')+btn('结局明信片','album')
   show('npc',ic('camp')+'　长街纪事','<div class="campCard">'+bio+'<div id="campList">'+rebuilt(meta,run)+'</div></div><div class="townNav civicNav">'+back+'</div>','npcWindow')
   if(keep)$('campList').scrollTop=keep
 }
 function panel(keep=false){
   const {meta,run}=get(),s=G.status(meta),n=G.npcs[focus],old=$('campList')?.scrollTop||0
   if(closed(meta)){
     const words=canRestore(meta)?'先把湿披风脱了。有训练点，咱们就练。漏雨的地方，待会儿一起补。':'头一趟，敲了钟就回来。拿那 1 点升到二阶，下回就能砍动重骑那身甲了。'
     const face='<div class="campBio"><div class="campFace portrait0"></div><div class="bioCopy"><small>'+G.npcs[0].role+'</small><b>'+G.npcs[0].name+'</b><p>“'+words+'”</p></div></div>'
     show('npc',ic(icons[0])+'　训练场','<div class="campCard">'+face+'<div id="campList">'+trainer(s)+'</div></div><div class="townNav ruinBack">'+btn(ic('undo')+'回营地','camp')+'</div>','npcWindow')
     return
   }
   if(focus===6)return projectPanel(meta,run,keep?old:0)
   const chapter=meta.wins?2:meta.best>=6?1:0
   const tasks=B.quests(meta).filter(t=>t.npc===focus)
   const voice=gossip?lore[focus][chapter]:B.voice(meta,focus,n.quote)
   const portrait='<div class="campBio"><div class="campFace portrait'+focus+'"></div><div class="bioCopy"><small>'+n.role+'</small><b>'+n.name+'</b><p>“'+voice+'”</p>'+
     '<div class="bioActions">'+btn(gossip?'再聊正事':'听听旧事','talk')+btn(taskView?'回'+stalls[focus]:'个人委托'+(tasks.some(t=>t.ready)?' !':''),'job',taskView?'active':'')+'</div></div></div>'
   const content=taskView?line(n.name+'的托付')+tasks.map(t=>job(t,true)).join('')+
     group(btn('查看所有委托','village-1')+btn('信箱','visit-2')):[()=>trainer(s),()=>observatory(meta),()=>post(meta,s),()=>treasures(run),()=>armory(run),()=>library()][focus]()
   const nav='<div class="townNav">'+btn(ic('undo')+'回营地','camp')+stalls.map((name,i)=>btn(name,'visit-'+i,i===focus?'active':'')).join('')+'</div>'
   show('npc',ic(icons[focus])+'　'+stalls[focus],'<div class="campCard">'+portrait+'<div id="campList">'+content+'</div></div>'+nav,'npcWindow')
   if(keep)$('campList').scrollTop=old
 }
 function handle(cmd,a){
   const {meta,modal}=get(),i=Number(a)
   if(!['camp','npc'].includes(modal))return false
   if(closed(meta)){
     if(cmd==='ruingate'&&modal==='camp'){street.meet(1);return true}
     if((cmd==='visit'||cmd==='meet')&&i!==0)return true
     if(['village','neighbor','talk','arch','job','commission','album','letter','reply','track','claim','construct','study'].includes(cmd))return true
   }
   if(cmd==='visit'&&stalls[i]){enter(i,true);return true}
   if(cmd==='meet'&&modal==='camp'&&stalls[i]){street.meet(i);return true}
   if(cmd==='village'||cmd==='neighbor'){
     if(cmd==='neighbor'&&!meta.rebuild.homes.includes(i))return true
     street?.stop();focus=6;neighbor=cmd==='neighbor'?i:-1
     page=neighbor<0?i:2;taskView=false;Sound.play('page');panel();return true
   }
   if(modal!=='npc')return false
   switch(cmd){
   case 'talk':gossip=!gossip;panel(true);break
   case 'arch':page=i;panel();break
   case 'job':taskView=!taskView;gossip=false;panel();break
   case 'commission':focus=i;page=0;taskView=true;gossip=false;panel();break
   case 'album':focus=2;page=3;taskView=gossip=false;panel();break
   case 'letter':
     opened=opened===i?-1:i
     if(opened>=0&&B.read(meta,i))sync()
     Sound.play('page');panel();break
   case 'reply':
     if(B.reply(meta,i)){sync();panel();Sound.play('seal');toast('信交给小雀了，下次结算就能收到回信。')}
     break
   case 'track':
     if(B.track(meta,meta.rebuild.track===i?-1:i)){sync();panel(true);toast(meta.rebuild.track<0?'已取消追踪':'追踪结局 · '+Lore.endings[i][0])}
     break
   case 'claim':{
     const t=B.claim(meta,i)
     if(t){sync();panel();Flare.reward('gift',t.name+' · 已交付',B.describe(t.gift)+(i<6?'　收到新信':''),pic('extras',13))}
     break
   }
   case 'construct':{
     const t=B.build(meta,i)
     if(t){sync();open();Sound.play('seal');Flare.reward('unlock',t.name+' · 竣工',B.stages[t.id+1],pic('extras',14))}
     break
   }
   case 'train':{
     const old=G.status(meta).rank,before=Halo.list(meta)
     if(focus===0&&G.train(meta)){
       const s=G.status(meta),next=Balance.stats(s.rank),prev=Balance.stats(old)
       const unlocked=Halo.list(meta).filter(t=>t.open&&!before[t.id].open)
       sync();panel(true)
       Flare.reward('rank',s.title+' · '+s.rank+' 阶','生命 +'+(next.maxHp-prev.maxHp)+'　攻击 +'+(next.atk-prev.atk)+'　防御 +'+(next.def-prev.def),pic('skills',2))
       if(unlocked.length)toast('解锁星辉 · '+unlocked.map(t=>t.name).join('、'))
     }break
   }
   case 'study':{
     if(focus===1&&G.buy(meta,a)){
       const t=G.studies(meta).find(u=>u.id===a)
       sync();panel(true)
       Flare.reward('unlock',t.name+(t.max===1?' · 已解锁':' · '+t.level+' 阶'),t.desc,studyIcon(t))
     }break
   }
   default:return false
   }
   return true
 }
 return {open,handle,keys}
}
