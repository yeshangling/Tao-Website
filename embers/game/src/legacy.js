// 营地只发放训练点。余烬按本局战果由 game.settle 统一入账。
// 每局出发时拷贝开局效果，战斗中途回营只会影响下次普通远征。
globalThis.Legacy=(()=>{
  'use strict'
  const npcs=[
    ['赤砚','训练教官','膝盖别绷着。来，推我一下。瞧，先晃的是谁？',2],
    ['弦月','观象师','天上的星一颗也没少。少的是地上记得它们名字的人。',3],
    ['小雀','邮差','签个名吧。寄信人嘱咐过，等多久都得交到你手上。',14],
    ['灯瑶','守藏人','想看哪件，指给我就好。上回有人拿起飞羽，我上上下下找了他三天。',11],
    ['玄锤','铸匠','把头盔搁这儿。我敲两下，听听哪儿裂了。',4],
    ['白墨','史官','给你留了整整一页。第一行写什么，你来定。',15]
  ].map(([name,role,quote,pic])=>({name,role,quote,pic}))
  const titles=[
    '守灯学徒','拾火者','听钟人','巡阶骑士','苔境游侠','引灯使','长夜守卫','赤铜誓卫','逐日先锋','天穹骑士',
    '铸星者','执炬长','黎明守望','不眠哨兵','熔城之盾','晨星使者','薪火卫士','星隙行者','银月骑士','七队旗手',
    '王庭访客','朝晖之刃','织光者','流火先驱','夜尽之翼','破晓骑士','逐光领主','余烬冠冕','日出见证者','长夜终结者'
  ]
  const groups=['守护','奇遇','征战','远行']
  // [属性、名称、图标、逐级价格、每级变化、效果说明]。描述里的数字为累计值。
  const charts=[
    [
      ['drain','炉心余温',4,[2,9,26,72,148],2,'每胜一场，回复 $ 点生命'],
      ['herb','露水药圃',5,[6,18,53,112],8,'每瓶药水多回复 $ 点生命'],
      ['guard','铜叶护符',2,[12,42,98,195],3,'每场第一次受伤时，少掉 $ 点生命'],
      ['blessing','新生礼',11,[19,58,120],12,'每次升级多回复 $ 点生命'],
      ['stable','磐石之心',9,[72,188],1,'每次受伤减免 $ 点']
    ],[
      ['wallXP','刻印墙',15,[5],1,'读懂墙上刻的字，获得 3 点经验'],
      ['wallGold','闪烁墙',6,[11],1,'撞开后随机得到 12 金、1 点攻击或 1 点防御'],
      ['wallHeal','治愈墙',4,[16],1,'喝下石缝里的泉水，回复 60 点生命'],
      ['smith','铁匠的行囊',0,[14],1,'铁匠会在塔里开铺，可以花金币锻造装备'],
      ['oracle','占卜师的星盘',3,[22],1,'占卜师会进塔。花金币选一道星兆，持续 5 战']
    ],[
      ['first','破晓突袭',0,[14,45,98,184],4,'每场第一击额外造成 $ 点伤害'],
      ['fire','火绒',1,[34,96],1,'每击附加 $ 点火伤'],
      ['ice','霜弦',10,[38,104],1,'每击附加 $ 点冰伤'],
      ['bolt','雷鸣',3,[42,115],1,'每击附加 $ 点雷伤'],
      ['boss','猎王',12,[48,125,260],2,'迎战精锐或首领时，攻防各 +$']
    ],[
      ['purse','丰收钱袋',6,[8,31,81,155],4,'每捡一堆金币，多得 $ 金'],
      ['discount','商会契约',14,[18,56,112],2,'商店、铁匠和占卜师每笔少收 $ 金。普通商店的基础价最多减到四折，贵宾折扣另算'],
      ['rerolls','命运纺车',15,[22,64,138],1,'出发时多 $ 次重抽天赋的机会'],
      ['capacity','蓄能之井',11,[45,128],1,'初始能量和能量上限各 +$'],
      ['key','守门人',7,[32,104],1,'出发时黄、蓝钥匙各多 $ 把']
    ]
  ].flatMap((list,group)=>list.map(([id,name,pic,prices,step,desc])=>({id,group,name,pic,prices,step,desc})))
  const achievements=[
    ['第一片灰','累计击败 1 名敌人','kills',1,1],
    ['巡塔队长','累计击败 180 名敌人','kills',180,2],
    ['余火不熄','累计击败 500 名敌人','kills',500,0],
    ['无尽阶梯','累计上行 100 层，往返同一层不重复计数','floors',100,14],
    ['熔炉之下','抵达第 11 层','best',11,1],
    ['群星之间','抵达第 21 层','best',21,3],
    ['太阳背面','抵达第 30 层','best',30,12],
    ['六面王旗','累计击败 6 名首领','bosses',6,4],
    ['月食','单次远征击败 6 名蚀相首领','maxEclipse',6,10],
    ['林中猎手','累计击败 10 名精锐','elites',10,5],
    ['一页旧事','完成一次旧时回想','memories',1,15],
    ['旧事重提','单次远征完成 14 次旧时回想','maxEvent',14,15],
    ['拾遗者','单次远征收集 14 件遗物','maxVault',14,11],
    ['百货商人','在商店累计购买 50 件商品','purchases',50,6],
    ['铸造新生','获得一件高级装备','advanced',1,2],
    ['炉火纯青','同时穿戴 4 件终极装备或神装','ultimate',4,1],
    ['第一声钟','首次敲响镇魂钟','bells',1,8],
    ['明日来信','累计敲响 100 座镇魂钟','bells',100,14],
    ['夜观星象','观象台每项至少升至 1 阶','studied',charts.length,3],
    ['登峰造极','训练升至 30 阶','rank',30,3],
    ['长夜将明','首次登顶','wins',1,13],
    ['命运四岔口','用 4 种出身分别登顶','pathCount',4,12],
    ['日历尽头','在每日挑战中登顶','dailyWins',1,8],
    ['破晓','永夜难度登顶','nightWins',1,10],
    ['逆风而行','收集全部逆风试炼勋章','medals',4,6],
    ['明天的四封信','解锁全部四个结局','endings',4,15],
    ['过了第三十响','带着结局抵达沉潮回廊','best',31,10],
    ['一路有回音','单次远征读完 25 段回想','maxEvent',25,15],
    ['厨房里的哥哥','收到长夜尽头的回信','lastBell',1,14],
    ['旧街新灯','完成长街的 6 项修缮','rebuilt',6,4],
    ['一个都不少','营救 6 位街坊并结算回营','homes',6,11],
    ['言而有信','完成 12 项营地委托','commissions',12,9]
  ]
  const oldCosts={
    vigor:[4,15,35,70,120],forge:[6,18,44,90,150],armor:[8,23,54,110,170],well:[24,90],
    purse:[10,32,85],dice:[12,36,80,150],key:[20,60,120],tincture:[14,48,110]
  }
  const counters=['kills','bosses','floors','gear','wins','best','elites','eclipses','vaults',
    'purchases','maxEvent','maxVault','maxEclipse','nightWins','dailyWins','paths']
  const sum=a=>a.reduce((n,i)=>n+i,0)
  const int=(v,max=1e10,min=0)=>Number.isSafeInteger(v)&&v>=min&&v<=max
  const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype
  const only=(o,keys)=>obj(o)&&Object.keys(o).every(k=>keys.includes(k))
  const ids=(arr,size)=>Array.isArray(arr)&&arr.length<=size&&new Set(arr).size===arr.length&&arr.every(n=>int(n,size-1))
  const text=s=>typeof s==='string'&&s.length>0&&s.length<=512&&!/[<>&"'\x00-\x1f]/.test(s)
  const validCounters=l=>obj(l)&&counters.every(k=>int(l[k]))&&int(l.best,50,1)&&int(l.paths,15)
    &&l.maxEclipse<=10&&l.maxEvent<=30&&l.maxVault<=64
  function validOld(l) {
    return only(l,[...counters,'v','sets','gearMask','suits','nodes','claimed','worn'])&&l.v===1&&validCounters(l)
      &&Array.isArray(l.sets)&&l.sets.length===4&&l.sets.every(n=>int(n,l.kills))
      &&int(l.gearMask,65535)&&int(l.suits,15)&&ids(l.nodes,20)&&ids(l.claimed,12)&&ids(l.worn,12)
      &&l.worn.length<=3&&l.worn.every(id=>l.claimed.includes(id))
  }
  function noteWin(l,r) {
    if((r.difficulty??r.p?.difficulty)===2)l.nightWins++
    if(r.mode==='daily')l.dailyWins++
    l.paths|=1<<(r.path||0)
  }
  // 旧档没有逐层记下钟和回想。只认已跨过的层数，登顶另计最后一座钟。
  // 报销原八项训练的实际花费。清空旧强化记录后绝不会二次退款。
  function ensure(m) {
    const old=m.legacy
    if(m.rebuild===undefined)globalThis.Rebuild?.ensure(m)
    if(old?.v===2)return old
    if(old!==undefined&&!validOld(old))throw new TypeError('旧版骑士档案异常')
    const l={v:2,rank:1,points:0,bells:0,memories:0,studies:{},advanced:0,ultimate:0}
    for(const k of counters)l[k]=old?.[k]??0
    if(!old){
      for(const h of m.history||[]){
        l.kills+=h.kills
        l.floors+=h.high-1
        l.bosses+=h.j==null?Math.floor((h.high-1)/5):6
        l.best=Math.max(l.best,h.high)
        if(h.j!=null)noteWin(l,h)
      }
    }
    l.best=Math.max(1,m.best||1,l.best)
    l.wins=Math.max(m.wins||0,l.wins)
    l.floors=Math.max(l.floors,l.best-1,l.wins*29)
    l.bosses=Math.max(l.bosses,6*l.wins,Math.floor((l.best-1)/5))
    l.points=l.bells=l.floors+l.wins
    const u=m.upgrades??{}
    if(!only(u,Object.keys(oldCosts))||!Object.entries(u).every(([k,n])=>int(n,oldCosts[k].length)))throw new TypeError('旧版训练记录异常')
    const refund=sum(Object.entries(u).map(([k,n])=>sum(oldCosts[k].slice(0,n))))
    m.embers=(m.embers??0)+refund
    m.upgrades={}
    return m.legacy=l
  }
  function status(m) {
    const l=ensure(m),cost=Balance.cost(l.rank)
    return {...l,studies:{...l.studies},title:titles[l.rank-1],cost,ready:cost>0&&l.points>=cost,
      total:l.bells+l.memories,studied:Object.keys(l.studies).length,medals:m.rites?.length||0,
      pathCount:l.paths.toString(2).split('1').length-1,endings:m.endings?.length||0,
      lastBell:Number(!!m.rebuild?.lastBell),rebuilt:m.rebuild?.stage||0,
      homes:m.rebuild?.homes?.length||0,commissions:m.rebuild?.claimed?.length||0}
  }
  function feats(m){
    const t=status(m)
    return achievements.map(([name,desc,key,goal,pic],id)=>({id,name,pic,desc,now:t[key],goal,done:t[key]>=goal}))
  }
  function train(m) {
    const l=ensure(m),cost=Balance.cost(l.rank)
    if(l.rank>=30||!(cost>0&&l.points>=cost))return false
    l.points-=cost
    l.rank++
    return true
  }
  function studies(m) {
    const l=ensure(m)
    return charts.map(({id,group,name,pic,prices,step,desc})=>{
      const max=prices.length,level=l.studies[id]||0,cost=prices[level]||0
      return {id,group,name,pic,max,level,cost,can:cost>0&&m.embers>=cost,
        desc:desc.replace('$',step*(level||1)),next:desc.replace('$',step*Math.min(max,level+1))}
    })
  }
  function buy(m,id) {
    if(globalThis.Rebuild?.closed?.(m))return false
    const choice=studies(m).find(t=>t.id===id)
    if(!choice?.can)return false
    m.embers-=choice.cost
    m.legacy.studies[id]=choice.level+1
    return true
  }
  function apply(m,p) {
    if(p.base.rank!==undefined)return false
    const l=ensure(m),stats=Balance.stats(l.rank),base=p.base
    const start=Forge.newPlayer(Forge.newMeta(),p.difficulty).base
    base.rank=l.rank
    // 只替换裸装基础数值。保留 Pact.bind 已写入的出身修正。
    for(const key of ['maxHp','atk','def'])base[key]=Math.max(key==='def'?0:1,stats[key]+base[key]-start[key])
    const gifts={}
    for(const {id,step} of charts){
      const n=l.studies[id]||0
      if(!n)continue
      if(id==='key')gifts.bluekey=step*n
      if(id==='boss')base.elite=(base.elite||0)+step*n
      if(id==='rerolls'||id==='key')gifts[id]=step*n
      else base[id]=(base[id]||0)+step*n
    }
    Forge.grant(p,gifts)
    p.hp=p.maxHp
    return true
  }
  const ledger=r=>r.legacy??={last:0,elite:0,boss:0}
  function win(r,e) {
    if(r.trial||r.result||r.fresh)return false
    const a=ledger(r)
    if(a.receipt||r.p.kills<=a.last)return false
    a.last=r.p.kills
    if(e.kind==='elite')a.elite++
    if(e.kind==='boss')a.boss++
    return true
  }
  function settle(m,r,victory) {
    if(r.trial||r.fresh||r.result||r.legacy?.receipt)return r.legacy?.receipt||null
    const l=ensure(m),a=ledger(r),before=l.points,completed=feats(m).map(t=>t.done)
    const p=r.p,high=r.high,top=r.rooms?.[high]
    const cleared=top&&high%5===0&&top.objects&&!top.objects.some(o=>o.kind==='boss')
    l.kills+=p.kills
    l.bosses+=Math.max(a.boss,Math.floor((high-1)/5)+(cleared?1:0))
    l.elites+=a.elite
    l.floors+=high-1
    l.best=Math.max(l.best,high)
    l.gear+=sum(Object.values(p.bag||{}))
    l.purchases+=sum(Object.values(p.bought||{}).map(Number))
    const equipment=p.gear||[],vaults=p.relics?.length||0,eclipses=r.eclipse?.length||0
    l.advanced=Math.max(l.advanced,equipment.filter(g=>g?.tier>=1).length)
    l.ultimate=Math.max(l.ultimate,equipment.filter(g=>g?.tier>=2).length)
    l.vaults+=vaults
    l.maxVault=Math.max(l.maxVault,vaults)
    l.eclipses+=eclipses
    l.maxEclipse=Math.max(l.maxEclipse,eclipses)
    if(victory){l.wins++;noteWin(l,r)}
    const bells=r.bells||0,memories=r.memories||0,gain=bells+memories
    l.bells+=bells
    l.memories+=memories
    l.maxEvent=Math.max(l.maxEvent,memories)
    l.points+=gain
    const unlocks=feats(m).filter(t=>t.done&&!completed[t.id]).map(t=>t.name)
    const lines=['镇魂钟 '+bells+'　旧时回想 '+memories,'训练点 +'+gain]
    if(unlocks.length)lines.push('新成就 · '+unlocks[0]+(unlocks.length>1?' 等 '+unlocks.length+' 项':''))
    return a.receipt={before,after:l.points,gain,points:gain,unlocks,lines}
  }
  function validRun(r) {
    if(!r)return true
    if(!int(r.bells,50)||!int(r.memories,25)||r.bells>r.high||r.memories>Math.ceil(r.high/2))return false
    if(r.fresh&&(r.bells||r.memories))return false
    const a=r.legacy
    if(a===undefined)return !r.result
    if(!only(a,['last','elite','boss','receipt'])||!int(a.last,r.p.kills)||!int(a.elite,a.last)
        ||!int(a.boss,10)||a.boss+a.elite>a.last)return false
    const b=a.receipt
    if(!b)return !r.result&&b===undefined
    const strings=(xs,min,max)=>Array.isArray(xs)&&xs.length>=min&&xs.length<=max&&xs.every(text)
    return !!r.result&&only(b,['before','after','gain','points','unlocks','lines','unloaded'])
      &&(b.unloaded===undefined||b.unloaded===true)
      &&int(b.before)&&int(b.after)&&b.before+b.points===b.after&&b.points===b.gain&&b.gain===r.bells+r.memories
      &&strings(b.unlocks,0,achievements.length)&&strings(b.lines,1,8)
  }
  function validate(m,r) {
    try{
      if(!obj(m)||!int(m.embers,Number.MAX_SAFE_INTEGER))return false
      const l=ensure(m)
      if(!only(l,[...counters,'v','rank','points','bells','memories','advanced','ultimate','studies'])
          ||!validCounters(l)||!int(l.rank,30,1)||!int(l.points)||!int(l.bells)||!int(l.memories)
          ||!int(l.advanced,4)||!int(l.ultimate,l.advanced)||!obj(l.studies)
          ||!only(m.upgrades??{},[]))return false
      let spent=0
      for(let i=1;i<l.rank;i++)spent+=Balance.cost(i)
      if(spent+l.points!==l.bells+l.memories)return false
      for(const [key,n] of Object.entries(l.studies)){
        const item=charts.find(t=>t.id===key)
        if(!item||!int(n,item.prices.length,1))return false
      }
      return validRun(r)
    }catch{return false}
  }
  return Object.freeze({ensure,validate,apply,win,settle,status,feats,train,buy,studies,npcs,groups})
})()
