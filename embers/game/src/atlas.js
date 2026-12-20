// Tactical atlas. Only inspect rooms already carried by this expedition.
// All movement, combat and wall interactions go through the game's handlers.
globalThis.Atlas=(()=>{
  'use strict'
  const names={
    tile:'通道',wall:'普通内墙',potion:'绯红药剂',gold:'金币堆',atk:'赤晶',def:'碧晶',
    key:'黄钥匙',bluekey:'蓝钥匙',door:'黄金门',bluedoor:'蓝铁门',bell:'镇魂钟',chest:'骑士宝箱',
    shop:'渡鸦商人',vault:'回声宝龛',event:'旧时回想',oracle:'占卜师',smith:'铁匠',treasure:'珍宝',
    stash:'密藏宝石',up:'上行阶梯',down:'下行阶梯',boss:'首领',elite:'精锐',enemy:'魔物'
  }
  const targets=['treasure','bell','boss','mimic','delve','secret','event','invader','stash','vault','guarded','shortcut','wallXP','wallHeal','wallGold','chest','smith','oracle','shop','up','down','elite','enemy','potion']
  const pass=['potion','gold','atk','def','key','bluekey','up','down','shop','smith','oracle']
  const num=n=>String(n).padStart(2,'0')
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
  const address=o=>String.fromCharCode(64+o.x)+o.y
  const id=o=>o.x+o.y*13
  const cell=i=>({x:i%13,y:Math.floor(i/13)})
  const inside=({x,y})=>x>0&&x<12&&y>0&&y<12
  const at=(r,i)=>r.objects.find(o=>id(o)===i&&!o.used)
  const get=(r,i)=>at(r,i)||r.walls?.find(w=>!w.opened&&id(w)===i)||{...cell(i),kind:r.grid[Math.floor(i/13)][i%13]==='#'?'wall':'tile'}
  const foe=o=>['enemy','boss','elite'].includes(o.kind)
  const type=o=>o.mimic?'mimic':o.invader?'invader':o.guarded?'guarded':o.kind
  const guard=(r,o)=>o.guarded?(globalThis.Explore?.guard?Explore.guard(r,o):r.objects.find(t=>t.invader)):null
  const present=(run,f)=>Number.isInteger(f)&&f>0&&f<=run.high&&!!run.rooms?.[f]
  const valid=i=>(typeof i==='number'||typeof i==='string'&&/^\d+$/.test(i))&&Number.isSafeInteger(+i)&&inside(cell(+i))
  const has=(run,n)=>run.treasures?.includes(n)
  // Only the viewport is changed here. Picking a cell still goes through
  // atlas-F-I in game.js so inspecting/zooming can never move the knight.
  globalThis.document?.addEventListener?.('click',e=>{
    const b=e.target.closest?.('[data-at-view]'),sheet=b?.closest('.atlasDialog')
    if(!sheet)return
    const view=b.dataset.atView,content=sheet.querySelector('.content')
    if(view==='zoom'){
      const paper=sheet.querySelector('.at-paper')
      const zoom=paper.classList.toggle('at-zoom')
      b.setAttribute('aria-pressed',String(zoom))
      b.textContent=zoom?'还原':'放大'
      if(zoom){
        const target=paper.querySelector('.at-tile[aria-pressed=true]')||paper.querySelector('.at-hero,.at-entry')
        if(!target)return
        const c=target.getBoundingClientRect(),r=paper.getBoundingClientRect()
        paper.scrollLeft+=c.left-r.left+(c.width-r.width)/2
        paper.scrollTop+=c.top-r.top+(c.height-r.height)/2
      }
    }else{
      const target=sheet.querySelector(view==='floor'?'.at-floors':'.at-goals')
      if(view==='map')content.scrollTop=0
      else content.scrollTop+=target.getBoundingClientRect().top-content.getBoundingClientRect().top-6
    }
  })
  const pinned=(run,f,i)=>run.pins?.some(p=>p.f===+f&&id(p)===+i)
  function validPins(run){
    if(run.pins===undefined)return true
    return Array.isArray(run.pins)&&run.pins.length<=24&&run.pins.every(p=>p&&
      Object.keys(p).every(k=>['x','y','f'].includes(k))&&present(run,p.f)&&
      Number.isInteger(p.x)&&Number.isInteger(p.y)&&inside(p))&&
      new Set(run.pins.map(p=>p.f*169+id(p))).size===run.pins.length
  }
  function pin(run,f,i){
    f=+f
    if(!present(run,f)||!valid(i)||run.fresh||run.result)return false
    run.pins=(run.pins||[]).filter(p=>!['tile','wall'].includes(get(run.rooms[p.f],id(p)).kind))
    if(pinned(run,f,i))run.pins=run.pins.filter(p=>p.f!==f||id(p)!==+i)
    else{
      if(['tile','wall'].includes(get(run.rooms[f],+i).kind)||run.pins.length>=24)return false
      run.pins.push({f,...cell(+i)})
    }
    return true
  }
  const available=(run,f)=>has(run,2)&&!run.rooms[f].axe
  function cache(run,f){
    const t=RouteGuide.target(run.rooms[f],'stash')
    if(!t)return null
    const {x,y}=t
    return run.rooms[f].grid[y][x]==='.'||available(run,f)?{x,y}:null
  }
  function target(run,f,index){
    f=Number(f)
    if(!present(run,f)||f!==run.f||!valid(index)||run.result||run.fresh)return null
    const r=run.rooms[f],o=get(r,+index)
    if(r.secret&&id(r.secret)===+index){
      const mark=r.walls.find(w=>!w.opened&&w.kind==='secret')
      if(mark&&!r.axe)return {x:mark.x,y:mark.y}
      if(mark&&Math.abs(r.axe.x-o.x)+Math.abs(r.axe.y-o.y)!==1)return {x:mark.x,y:mark.y}
    }
    if(o.kind==='stash')return cache(run,f)
    const t=guard(r,o)||o
    if(t.kind==='tile'&&id(run)===id(t))return null
    if(r.grid[t.y][t.x]==='#'&&!Explore.canOpen(run,t.x,t.y))return null
    if(t.kind==='vault'&&!run.rooms[f+1]?.rung)return null
    if(t.kind==='up'&&(!r.rung||r.objects.some(a=>a.kind==='boss')))return null
    return {x:t.x,y:t.y}
  }
  function pic(sheet,n){
    return `<i aria-hidden="true" class="pic ${sheet}" style="background-position:${(n%4)*100/3}% ${Math.floor(n/4)*100/3}%"></i>`
  }
  function image(o,f){
    if(o.kind==='tile')return '<i class="at-cross" aria-hidden="true">⌖</i>'
    return pic(...Art.spriteInfo(o,f))
  }
  function describe(run,f,o,mob){
    const r=run.rooms[f],k=o.kind
    if(k==='delve')return o.id===0&&run.forgeDebt===1?'带第 9 层的开墙斧回来，铁匠愿意再免费锻造一次。':Depths.delve(o.id).desc
    if(k==='shortcut')return '花费 '+Math.ceil(run.p.maxHp*.05)+' 点生命开辟近路，不消耗开墙斧。'
    if(k==='chest'&&f%3===0&&run.world&&Depths.world(run.seed,run.world).id===0)return '免费锻造一次，或用 '+Math.ceil(run.p.maxHp*.06)+' 点生命换两次锻造。'
    if(foe(o)){
      const intro=o.mimic?r.fled?'它跑不动了。追上去拿回财宝吧。':'靠近后它会逃跑一次，收藏后，标记会跟着它走。':o.invader?'来自第 '+o.invader+' 层，守护宝石。':k==='boss'?'敲钟并击败首领，才能上楼。':''
      return intro+(has(run,0)&&mob?'生命 '+mob.hp+'　攻 '+mob.atk+'　防 '+mob.def:'靠近可查看招式。')
    }
    if(o.guarded)return guard(r,o)?'紫焰还在。打赢守卫才能拿宝石。':'守卫已败，可以拾取宝石。'
    if(k==='stash'){
      const p=cache(run,f)
      return !has(run,2)?'需要开墙斧，可在第 9 层取得。':!p?'这层的斧子用过了，密藏还封在墙后。':
        id(p)===id(o)?'墙已劈开，可以去取宝石了。':'可以从 '+address(p)+' 劈墙。本层只能用斧一次。'
    }
    if(k==='wall'&&Explore.warded?.(r,o.x,o.y))return '守卫封住了这面墙，无法用斧绕过。'
    if(k==='wall')return available(run,f)?'每层只能劈开一面墙，走近后再确认。':has(run,2)?'本层已用过开墙斧。':'需要第 9 层的开墙斧。'
    if(k==='tile'&&f===run.f&&id(o)===id(run))return '你在这里。点别的格子看路线。'
    if(k==='treasure')return Explore.treasures[o.id]?.desc||'捡起来就能用，直到这趟远征结束。'
    if(Explore.walls[k])return Explore.walls[k].desc
    return ({
      tile:'点「引路前往」走到这里。',up:!r.rung?'需先敲响本层镇魂钟。':r.objects.some(t=>t.kind==='boss')?'需先击败本层首领。':f===50?'离开深渊，结束远征。':f===30&&!run.abyss?'通往塔顶。':'前往第 '+(f+1)+' 层。',
      down:'返回第 '+(f-1)+' 层。',bell:'敲钟得 1 训练点。若有首领，还需击败它。',event:'完成回想获得 1 训练点。',
      vault:run.rooms[f+1]?.rung?'封印解开了，回来就能取走遗物。':'先敲响第 '+(f+1)+' 层的镇魂钟。',
      smith:'花金币锻造装备，可连续强化。',oracle:'花金币选一道星兆，持续 5 战。',shop:'卖补给和晶石。买哪样，哪样就涨价。',
      chest:'免费锻造一次，也可折成 15 金。',door:'消耗黄钥匙 1 把，持有 '+run.p.key+' 把。',bluedoor:'消耗蓝钥匙 1 把，持有 '+run.p.bluekey+' 把。',
      potion:'回复生命。满血时药剂留在原地。'
    })[k]||'走到这格就能捡起来。'
  }
  function floors(run,f){
    const items=[]
    for(let i=1;i<=(run.abyss?50:30);i++){
      if(!present(run,i)){items.push(`<span aria-label="第 ${i} 层 尚未探索">${num(i)}</span>`);continue}
      const room=run.rooms[i],a=room.objects
      const risks=a.some(o=>o.invader),hidden=a.some(o=>o.kind==='stash')&&cache(run,i)
      const loot=a.some(o=>o.mimic||o.kind==='delve'||o.kind==='treasure'||o.kind==='event'||o.kind==='vault'&&run.rooms[i+1]?.rung||o.guarded&&!risks)
      const hint=(risks?'　乱入强敌':'')+(hidden?'　密藏可取':'')+(loot?'　尚有收获':'')
      const text=esc('第 '+i+' 层 '+room.name+(i===run.f?'　你在这里':'')+hint)
      items.push(`<button class="${i===run.f?'at-home ':''}${risks?'at-alert':hidden||loot?'at-loot':''}" data-go="atlas-${i}" title="${text}" aria-label="${text}" aria-pressed="${i===f}">${num(i)}</button>`)
    }
    return `<div class="at-floors"><div class="at-label"><b>已探索楼层</b><span>${run.f===f?'当前 '+num(run.f)+' 层':`<button class="at-back" data-go="atlas-${run.f}">回看所在层 ${num(run.f)} ↩</button>`}</span></div>
       <div class="at-index">${items.join('')}</div>
       <div class="at-revisit"><i></i>乱入强敌　<i></i>还有收获　<span>${has(run,1)?'已得飞羽':'飞羽在 05 层'}</span></div></div>`
  }
  function render(run,f=run.f,index,plan){
    f=+f
    if(!present(run,f))f=run.f
    const r=run.rooms[f],here=f===run.f,deep=f>30?Depths.region(f):null,zone=deep?3+deep.id:Math.floor((f-1)/10)
    const objs=[...r.objects.filter(o=>!o.used),...(r.walls||[]).filter(w=>!w.opened)]
    const map=new Map(objs.map(o=>[id(o),o]))
    const mob=new Map(objs.filter(foe).map(o=>[o,Forge.enemy(run.p,f,o.id,o.kind,o.invader,o.mimic)]))
    const name=o=>esc((o.invader?'乱入 · ':o.guarded?'守护 · ':'')+
      (mob.get(o)?.name||(o.kind==='delve'?Depths.delve(o.id).name:o.kind==='treasure'?Explore.treasures[o.id]?.name:null)||Explore.walls[o.kind]?.name||names[o.kind]||'目标'))
    const options=objs.filter(o=>targets.includes(type(o))).sort((a,b)=>targets.indexOf(type(a))-targets.indexOf(type(b)))
    const goal=valid(index)?get(r,+index):options[0]||get(r,id(r.start))
    const chosen=id(goal),point=target(run,f,chosen)
    const route=point&&plan?plan(point.x,point.y):null
    const stop=route?.slice(0,-1).map(c=>map.get(id(c))).find(o=>o&&!pass.includes(o.kind))
    const cut=route&&stop?route.findIndex(c=>id(c)===id(stop))+1:route?.length
    const pos=o=>(o.x+.5)+','+(o.y+.5)
    const way=route?.length?[run,...route.slice(0,cut)]:[]
    const arrows=way.slice(1).map((c,i)=>{
      const b=way[i],x=(c.x+b.x+1)/2,y=(c.y+b.y+1)/2
      if(id(c)===id(b))return ''
      const angle=c.x>b.x?0:c.x<b.x?180:c.y>b.y?90:-90
      return `<path d="M-.11-.14L.11 0L-.11.14Z" transform="translate(${x} ${y}) rotate(${angle})"/>`
    }).join('')
    const trace=arrows?`<svg class="at-line" viewBox="0 0 13 13" aria-hidden="true"><polyline points="${way.map(pos).join(' ')}"/></svg><svg class="at-arrows" viewBox="0 0 13 13" aria-hidden="true">${arrows}</svg>`:''
    const hs=objs.find(o=>o.kind==='stash'),axe=hs&&cache(run,f)
    const cells=[]
    for(let i=0;i<169;i++){
      const c=cell(i),{x,y}=c
      if(!inside(c)){
        const label=(x===0||x===12)?(y===0||y===12?'✧':y):String.fromCharCode(64+x)
        cells.push(`<span class="at-axis">${label}</span>`)
        continue
      }
      const o=map.get(i),solid=r.grid[y][x]==='#',hero=here&&i===id(run),entry=!here&&i===id(r.start)
      const cutMark=solid&&axe&&id(axe)===i
      const cls=['at-tile',solid?(r.grid[y+1][x]==='#'?'at-stone':'at-stone at-lip'):'',hero?'at-hero':'',entry?'at-entry':'',o?'at-'+type(o):'',cutMark?'at-cut':''].join(' ')
      const title=(hero?'你的位置　':entry?'飞渡落点　':'')+address(c)+'　'+(o?name(o):cutMark?'密藏入口':solid?'普通内墙':'通道')
      const img=(o?image(o,f):cutMark?pic('extras',2):'')+(hero?pic('mobs',8):entry?'<i class="at-landing">⌖</i>':'')+
        (o&&pinned(run,f,i)?'<i class="at-star">★</i>':'')
      cells.push(solid&&!o&&!cutMark&&!available(run,f)?`<span class="${cls}"></span>`:
        `<button class="${cls}" data-go="atlas-${f}-${i}" title="${title}" aria-label="${title}" aria-pressed="${i===chosen}"${!o&&!cutMark?' tabindex="-1"':''}>${img}</button>`)
    }
    const locked=!here?!has(run,1):!point||plan&&!route
    const action=!here?has(run,1)?'飞渡至 '+num(f)+' 层':'需要飞羽':locked?(chosen===id(run)?'所在位置':'暂不可达'):
      guard(r,goal)?'引路至守卫':id(point)!==chosen?'引路至墙边':'引路前往'
    const travel=!here?'warp-'+f:'atlasgo-'+f+'-'+chosen
    const routeHint=!here?'飞渡落点标为 ⌖':stop?'先遇 '+name(stop):route?.length?'路线 '+route.length+' 步':''
    const count=k=>objs.filter(o=>o.kind===k).length
    const locks=[['key','door',4],['bluekey','bluedoor',5]].map(([key,door,n])=>
      `<span>${pic('loot',n)}${names[key]} <b>${run.p[key]}</b>　${pic('loot',n+2)}${names[door]} <b>${count(door)}</b></span>`).join('')
    const heading=esc(r.name)
    const active=(run.pins||[]).filter(p=>!['tile','wall'].includes(get(run.rooms[p.f],id(p)).kind))
    const saved=pinned(run,f,chosen)
    const full=!saved&&active.length>=24
    const pinButton=!map.has(chosen)?'':`<button class="at-pin" data-go="pin-${f}-${chosen}" aria-label="${saved?'取消收藏':'收藏目标'}" aria-pressed="${!!saved}" title="${saved?'取消收藏':'收藏后，打开飞羽就能找到这里'}"${full?' disabled':''}>${saved?'★':'☆'}<small>${saved?'已收藏':full?'已满':'收藏'}</small></button>`
    const favorites=active.map(p=>{
      const o=get(run.rooms[p.f],id(p)),who=foe(o)?Forge.enemy(run.p,p.f,o.id,o.kind,o.invader,o.mimic).name:
       o.kind==='delve'?Depths.delve(o.id).name:o.kind==='treasure'?Explore.treasures[o.id].name:Explore.walls[o.kind]?.name||names[o.kind]
      return `<button class="at-bookmark" data-go="atlas-${p.f}-${id(p)}" aria-pressed="${p.f===f&&id(p)===chosen}"><b>★ ${num(p.f)}</b>${image(o,p.f)}${esc(who)}</button>`
    }).join('')
    const list=options.map(o=>`<button data-go="atlas-${f}-${id(o)}" aria-pressed="${chosen===id(o)}" class="at-opt at-${type(o)}">${image(o,f)}<span>${name(o)}</span><em>${address(o)}</em></button>`).join('')
    const shortcuts=[['G / Tab','地图'],['F','飞羽'],['J','珍宝'],['M','魔物志'],['R','试走'],['Esc','关闭']]
    return `<div class="atlas z${zone}${run.abyss?' at-abyss':''}">
      <div class="at-jump" role="group" aria-label="快速查看">
        <button type="button" data-at-view="map">地图</button>
        <button type="button" data-at-view="targets">目标</button>
        <button type="button" data-at-view="floor">楼层</button>
      </div>
      <div class="at-ribbon">
       <div class="at-place"><b>${num(f)}</b><div><span>${here?'所在楼层':'回访预览'} · ${r.rung?'钟已鸣':'钟未鸣'}</span><strong>${heading}</strong></div></div>
       <div class="at-stats"><span>探索 <b>${run.high}/${run.abyss?50:30}</b></span><span>钟声 <b>${run.bells}</b></span><span>回想 <b>${run.memories}</b></span><span>珍宝 <b>${run.treasures.length}/6</b></span></div>
       <button type="button" class="at-magnify" data-at-view="zoom" title="放大地图，可拖动查看" aria-pressed="false">放大</button>
      </div>
      <div class="at-view">
        <div class="at-map">
          ${deep?`<div class="at-rule"><b>${deep.rule}</b>${deep.desc}</div>`:''}
          <div class="at-paper"><div class="at-grid">${cells.join('')}${trace}</div></div>
          <div class="at-legend"><span>${pic('mobs',8)}你</span><span>${pic('loot',9)}钟</span><span>${pic('loot',12)}回想</span><span>${pic('extras',11)}密藏</span><span>${pic('extras',2)}${has(run,2)?r.axe?'斧已用':'斧可用':'需斧'}</span><span><i>!</i>乱入</span></div>
        </div>
        <div class="at-info">
         <div class="at-detail">
           <div class="at-focus">${image(goal,f)}<div><b>${name(goal)}</b><span>${address(goal)}${routeHint?' · '+routeHint:''}</span></div>
            ${pinButton}<button class="at-go"${locked?' disabled':''} data-go="${travel}">${action}</button></div>
           <div class="at-text">${esc(describe(run,f,goal,mob.get(goal)))}</div>
           ${favorites?'<div class="at-favorites">'+favorites+'</div>':''}
         </div>
         <div class="at-goals"><div class="at-label"><b>战术目标</b><span>余敌 ${mob.size}　点 ☆ 收藏，可在飞羽中再访</span></div>
           <div class="at-list">${list}</div>
           <div class="at-locks">${locks}</div>
         </div>
         ${floors(run,f)}
         <p class="at-touchhelp">点格子查看路线。想看清细节，点「放大」再拖动地图。</p>
        </div>
      </div>
      <div class="at-keys">${shortcuts.map(([k,v])=>`<span><kbd>${k}</kbd>${v}</span>`).join('')}</div>
    </div>`
  }
  return Object.freeze({render,target,pin,validPins})
})()

