// 行囊、骑士宝箱和铁匠共用同一套装备规则与属性预览。
globalThis.createArmory=function(ui) {
  'use strict'
  const {get,show,button,pic,gearPic,ic,gold,hint,group,toast,onUpgrade,price,compare}=ui
  const E=Evolution,order=[2,0,1,3],catalog=E.catalog()
  let pendingBranch=null,lastTrade=null
  const money=n=>price ? price(n) : n
  const wallet=p=>globalThis.Forge?.wallet?.(p)??p.gold
  const player=()=>get().run.p
  const glyph=(slot,path)=>gearPic(path*4+slot)
  function icon(t,slot=t?.slot) {
    if(!t) return gearPic(4+slot,'basekit emptyKit')
    if(t.tier===3) return pic('ascended',t.slot*4+3)
    if(t.tier===2) return pic('ascended',t.slot*4+t.ultimate)
    if(t.tier===1) return glyph(t.slot,t.path)
    return gearPic(4+t.slot,'plainKit')
  }
  function art(t,slot=t?.slot) {
    return '<span class="kitArt rank'+(t?.tier??-1)+'"'+(t?.set?' style="--hue:'+[0,215,59,124,258,96][t.set]+'deg"':'')+'>'+icon(t,slot)+'</span>'
  }
  function progress(n,preview=false) {
    return '<span class="kitTrack" aria-label="强化进度 '+n+' / 8'+(preview?'，本次升至神装':'')+'">'+
      Array.from({length:8},(_,i)=>'<i class="'+(n>i?'built':preview&&i===7?'nextStep':'')+'"></i>').join('')+'</span>'
  }
  function setPanel(set,preview=null,combat=false) {
    const {name,count,bonuses}=set
    const lines=bonuses.filter(b=>!combat||count>=b.need).map(b=>{
      const on=count>=b.need,next=!on&&preview&&preview.count>=b.need
      return '<span class="'+(on?'earned':next?'upcoming':'')+'"><b>'+
        (on?'✓ ':next?'锻成神装可激活　':'')+b.need+' 件 · '+b.name+'</b>'+b.desc+'</span>'
    }).join('')
    if(!lines)return ''
    const progress=count+(preview?' → '+preview.count:'')+' / 4'
    return '<div class="kitSet" style="--sigil:'+set.color+'"><strong>'+name+'套装 <em>'+progress+'</em></strong><div>'+lines+'</div></div>'
  }
  const resonance=(p,combat=false)=>E.sets(p).filter(s=>s.count).map(s=>setPanel(s,null,combat)).join('')
  function effects(p){
    const a=p.amp
    const states=[
      a.ledger?'还能借 '+(wallet(p)-p.gold)+' 金 · 欠款 '+(a.debt||0)+' 金':'',
      a.hunger?'魔剑 '+(a.souls||0)+' / 70 魂 · 不能喝药水':'',
      a.ravenLeft?'一掷 · 攻击 +'+a.ravenAtk+' · 余 '+a.ravenLeft+' 战':'',
      a.meteor&&a.lastSkill?'上一战用'+['','平斩','炽刃','镜盾','落雷'][a.lastSkill]+' · 换招触发星陨':''
    ].filter(Boolean)
    return states.length?'<div class="kitEffects">'+states.map(s=>'<span>'+s+'</span>').join('')+'</div>':''
  }
  function slots(p) {
    return '<div class="slots">'+order.map(i=>{
      const t=E.item(p,i)
      const value=!t?'未装备':t.active?(t.tier===3?'神装·':'')+(t.cd?'冷却 '+t.cd:'就绪'):t.grade
      const title=t?[t.name,t.grade,t.desc,t.passive,t.active?.name,t.cd?'再赢 '+t.cd+' 场即可恢复':''].filter(Boolean).join(' · '):E.slots[i]+'尚未装备'
      return button(art(t,i)+'<span>'+(t?.name||E.slots[i])+'</span><small>'+value+'</small>',
        'bag-'+i,'slot kitSlot rank'+(t?.tier??-1),false,title)
    }).join('')+'</div>'
  }
  function notes(t) {
    if(!t)return ''
    const a=t.active
    return (t.passive?'<small><b class="kitPass">被动</b> '+t.passive+'</small>':'')+
      (a?'<small><b class="kitUlt">'+a.name+'</b> '+a.desc+' 用过后再赢 '+a.cooldown+' 场即可恢复。</small>':'')+
      (t.tier===1?'<small class="kitGoal">进化后已击败 '+t.kills+' / '+t.goal+'　'+
        (t.kills>=t.goal?'击败数已达标':'升到高级 Ⅲ 并击败 24 名敌人后可进化')+'</small>':'')
  }
  function pack(focus) {
    const p=player()
    const cards=order.map(i=>{
      const t=E.item(p,i)
      return '<article class="kitCard rank'+(t?.tier??-1)+(i===focus?' focusKit':'')+'">'+
        '<div class="kitFace">'+art(t,i)+'<div><strong>'+(t?.name||E.slots[i])+'</strong>'+
        '<small>'+(t?t.grade+'　'+t.desc:'尚未装备')+'</small></div></div>'+
        progress(t?.progress||0)+(t?notes(t):'<small>初次锻造 · '+catalog[i].basic.name+' Ⅰ</small>')+
        (t?.active?'<small class="kitGoal">'+(t.cd?'再赢 '+t.cd+' 场即可恢复':'主动技已就绪')+'</small>':'')+'</article>'
    }).join('')
    const count=get().run.treasures?.length||0
    const intro=hint('开宝箱或找铁匠锻造装备。基础 Ⅲ 进化时选被动技能。从高级 Ⅰ 起击败 24 名敌人，并升到高级 Ⅲ，就能进化并选主动技。终极装备再锻造一次成为神装，原有技能和冷却不变。')
    const set=resonance(p)+effects(p)
    show('bag','骑士行囊',intro+set+'<div class="kitGrid">'+cards+'</div>'+
      group(button(ic('ring')+' 查看珍宝　'+count+' / 6','treasures','primary')+button('返回','close')),'broad armory')
  }
  // 只对玩家当前确实能取得的选项生成试装副本。
  function simulate(p,slot,id,cost) {
    const q=JSON.parse(JSON.stringify(p))
    const divine=q.gear[slot]?.tier===2
    if(!E.upgrade(q,slot,divine?0:id,cost,divine?id:0))return null
    return q
  }
  function comparison(options) {
    const visible=get().detected
    return (typeof visible==='function'?visible():visible===true) && compare && options.length ? compare(options) : ''
  }
  function offer(source) {
    pendingBranch=null
    const p=player(),smith=source==='smith',previews=[]
    const funds=wallet(p)
    const cards=order.map(i=>{
      const t=E.item(p,i),opts=E.options(p,i,true),next=opts.choices[0]
      const cost=smith?money(opts.cost):0
      const can=opts.ok && funds>=cost,divine=next?.tier===3
      const verb=divine?'选神装套系':opts.evolving?'查看分支':t?'强化':'取得'
      let label=!opts.ok?opts.reason:verb+(smith?' · '+cost+' 金':'')
      if(opts.ok && !can)label='还差 '+(cost-funds)+' 金'
      if(can&&!opts.evolving) {
        const q=simulate(p,i,0,cost)
        if(q){
          previews.push({name:E.slots[i],q})
        }
      }
      const title=next&&!opts.evolving?next.name:(t?.name||E.slots[i])
      const grade=next?(t?t.grade+' → ':'')+next.grade:t.grade
      const info=next?Dawn.diff(next,t):t.desc
      const carry=divine?'<small>保留 '+t.passiveName+' · '+t.active.name+(t.cd?'（还需 '+t.cd+' 胜）':'（就绪）')+'</small>':''
      return button('<span class="kitFace">'+art(opts.evolving?t:next||t,i)+'<span><strong>'+title+
        '</strong><small>'+grade+'</small></span></span>'+progress(t?.progress||0,divine&&can)+
        '<span class="kitStats">'+(next?'本次　':'')+info+'</span>'+carry+
        (t?.tier===1?'<small>进化后击败 '+t.kills+' / '+t.goal+'</small>':divine?'<small>六套神装可自由混搭</small>':opts.evolving?'<small>三选一，获得被动技能</small>':'')+
        '<span class="kitAction">'+label+'</span>',
        'arm-'+i,'kitCard rank'+(next?.tier??t.tier),!can)
    }).join('')
    const intro=smith?'<div class="visitorHead row z1">'+pic('extras',6,'large')+'<div class="grow"><b>“哪件不趁手？放上来。”</b><small>同一部位锻造得越多，花费越高。'+(p.base.vip?'　贵宾七折':'')+'</small></div>'+gold(p.gold+' 金')+'</div>':
      hint('这块星铁够免费锻造一次。选个部位吧。')
    const full=!smith&&p.gear.every(g=>g?.tier===3)
    const ready=full&&p.gear.every(g=>!g.cd)&&p.energy>=p.maxEnergy
    const inject=full?button('注入余火 · 冷却 −1，能量 +2','infuse','primary',ready):''
    const tail=smith?button('离开铁匠铺','close'):inject+button('折成 15 金','sell')
    if(full){
      const status=p.gear.map((g,i)=>{const t=E.item(p,i)
        return '<span>'+t.active.name+' · '+(g.cd?g.cd+' → '+Math.max(g.cd-1,0)+' 胜':'就绪')+'</span>'
      }).join('')
      const energy=p.energy+' → '+Math.min(p.energy+2,p.maxEnergy)
      show(source,'骑士宝箱',hint('四件神装都已铸成。'+(ready?'主动技都能用，能量也满了。':'注入余火可补充能量，缩短所有装备的冷却。'))+
        '<div class="kitEffects">'+status+'<span>能量 '+energy+'</span></div>'+resonance(p,true)+group(tail),'broad armory')
      return
    }
    show(source,smith?'铁匠铺':'骑士宝箱',intro+effects(p)+'<div class="kitGrid">'+cards+'</div>'+comparison(previews)+resonance(p,true)+group(tail),'broad armory')
  }
  function branches(source,slot) {
    const p=player(),t=E.item(p,slot),opts=E.options(p,slot,true),previews=[]
    pendingBranch={p,source,slot,rank:t.progress}
    const cost=source==='smith'?money(opts.cost):0
    if(t.tier===2){
      const cards=opts.choices.map(v=>{
        const q=simulate(p,slot,v.id,cost),s=E.divineSet(p,v.id)
        if(q)previews.push({name:s.name,q})
        const lines=s.bonuses.map(b=>'<small class="'+(b.active?'earned':b.need===s.count+1?'lit':'')+'"><b>'+
          b.need+' 件 · '+b.name+(b.active?'　已生效':b.need===s.count+1?'　即将激活':'')+'</b>'+b.desc+'</small>').join('')
        return button('<span class="kitFace" style="--sigil:'+s.color+'">'+art(v)+'<span><strong>'+v.name+'</strong><small>'+
          s.name+'　'+s.count+' → '+(s.count+1)+' / 4</small></span></span>'+lines+'<span class="kitAction">选择'+s.name+(cost?' · '+cost+' 金':'')+'</span>',
          'evolve-'+slot+'-'+v.id,'kitCard rank3 suitChoice',!q)
      }).join('')
      const copy='六套神装可自由混搭。两套各穿两件，就能同时激活两种效果。进入深渊后可在商店换铭。'+
        '<br>'+Dawn.diff(opts.choices[0],t)+'　保留'+t.passiveName+'和'+t.active.name+'。'
      show(source,E.slots[slot]+' · 神装进化',hint(copy)+'<div class="kitPaths kitSuits">'+cards+'</div>'+
        comparison(previews)+group(button(ic('undo')+' 重选部位','armback')),'broad armory branches')
      return
    }
    const ultimate=t.tier===1
    const cards=opts.choices.map(v=>{
      const q=simulate(p,slot,v.id,cost)
      if(q)previews.push({name:v.name,q})
      const copy=ultimate?'<b class="kitUlt">'+v.active.name+' · '+v.active.cooldown+' 胜后恢复</b><small>'+v.active.desc+'</small>':
        '<b class="kitPass">常驻被动</b><small>'+v.passive+'</small>'
      return button(art(v)+'<strong>'+v.name+'</strong><span class="kitStats">本次　'+Dawn.diff(v,t)+'</span>'+copy+
        '<span class="kitAction">确定进化'+(cost?' · '+cost+' 金':'')+'</span>',
        'evolve-'+slot+'-'+v.id,'kitPath rank'+v.tier,!q)
    }).join('')
    const intro=(ultimate?'「'+gold(t.passiveName)+'」的被动会保留。'+t.passive:'进化后才开始计数，先前击败的敌人不算。')+'　这趟远征中，选好的分支不能改。'
    show(source,E.slots[slot]+' · '+(ultimate?'终极进化':'高级进化'),hint(intro)+'<div class="kitPaths">'+cards+'</div>'+
      comparison(previews)+group(button(ic('undo')+' 重选部位','armback')),'broad armory branches')
  }
  function open(source='bag',slot=-1) {
    if(source==='bag') pack(Number(slot))
    else if(source==='chest'||source==='smith') offer(source)
  }
  function handle(cmd,a,b) {
    const source=get().modal
    if(!['chest','smith'].includes(source)||!['arm','evolve','armback'].includes(cmd))return false
    if(cmd==='armback'){offer(source);return true}
    const slot=Number(a),p=player(),opts=E.options(p,slot,true)
    // A second tap may hit a freshly rendered menu. Discard stale
    // branch commits and fast taps until the first purchase has settled.
    const now=globalThis.performance?.now?.()??Infinity
    if(lastTrade?.p===p&&lastTrade.source===source&&now-lastTrade.time<260)return true
    if(cmd==='evolve'&&(pendingBranch?.p!==p||pendingBranch.slot!==slot||pendingBranch.source!==source||
      pendingBranch.rank!==E.item(p,slot)?.progress))return true
    const cost=source==='smith'?money(opts.cost):0
    if(!opts.ok||cost>wallet(p)){toast(opts.reason||'金币不足');return true}
    if(opts.evolving&&cmd==='arm'){branches(source,slot);return true}
    if(cmd==='evolve'&&!opts.evolving)return true
    const previous=E.item(p,slot)
    const divine=previous?.tier===2
    if(E.upgrade(p,slot,cmd==='arm'||divine?0:Number(b),cost,divine?Number(b):0)){
      pendingBranch=null
      lastTrade={p,source,time:now}
      onUpgrade(source,slot,E.item(p,slot),previous)
    }
    return true
  }
  function actives(p,mask=0) {
    const items=order.map(i=>E.item(p,i)).filter(t=>t?.active)
    const pact=p.amp.bloodDebt?button(pic('sigils',8)+'<span><strong>血债契约 · '+(mask&16?'已开启':'可开启')+'</strong><small>开战先扣 '+Math.ceil(p.hp*.12)+' 点生命，这部分损失无法格挡或反弹。本场攻击 +25%。</small></span>',
      'active-4','kitPower bloodPact'+(mask&16?' active':''),p.hp<=1):''
    if(!items.length&&!pact)return effects(p)
    const buttons=items.map(t=>{
      const a=t.active,on=mask&(1<<t.slot),label=t.cd?'还需 '+t.cd+' 胜':on?'已开启':'可开启'
      return button(art(t)+'<span><strong>'+(t.tier===3?'<i class="kitDivine">神装</i>':'')+a.name+' · '+label+'</strong><small>'+a.desc+' '+a.cooldown+' 胜后恢复</small></span>',
        'active-'+t.slot,'kitPower'+(t.tier===3?' rank3':'')+(on?' active':''),!!t.cd)
    }).join('')
    return resonance(p,true)+effects(p)+'<div class="kitPowerTitle">主动技　<small>可同时开启多项。获胜后，用过的装备技能进入冷却</small></div><div class="kitPowers">'+buttons+pact+'</div>'
  }
  return {slots,icon,open,handle,actives}
}
