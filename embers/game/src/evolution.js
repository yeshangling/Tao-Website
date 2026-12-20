// 装备的永久选择只存在于本次远征。每一件终极装备都保留此前选择的高级被动。
globalThis.Evolution = (() => {
  'use strict'
  const slots = ['头盔','吊坠','剑刃','战靴']
  const names = ['守夜盔','琥珀坠','骑士剑','远行靴']
  const prices = [60,80,100,140,170,200,280,360]
  const goal = 24
  const tiers = ['基础','高级','终极','神装']
  // 没有 set 字段的老神装仍是长明。套装只改变共鸣，不覆盖原来的分支、击杀或冷却。
  const suits = [
    ['长明','#98edbc',['余晖','第一击额外造成 60 点伤害',{afterglow:60}],['回光','每场首次受伤时，免去这次伤害并如数反弹',{returnLight:1}]],
    ['赤日','#ff9c73',['流火','每击附加相当于攻击力 12% 的火伤',{sunFire:12}],['焚天','每 3 次火伤引爆一次，追加攻击力 110% 的火伤。每次引爆可在战后回复生命上限的 2.2%，每场最多回复两次',{sunBurst:110}]],
    ['霜月','#99daff',['寒衣','每次少受 15 点伤害，先攻和法术也算',{stable:15}],['冰封','每场首次完全挡下伤害后，冻结敌人接下来的 2 次反击。第 30 层起只冻结 1 次',{nightFreeze:2}]],
    ['荆棘','#d6adff',['缠刺','敌人每次出手，反刺相当于面板防御力 20% 的伤害',{briar:20}],['倒影','反伤时，额外造成常驻元素伤害的 65% 和攻击力的 25%',{briarEcho:65}]],
    ['渡鸦','#ffcd78',['拾金','获胜时金币奖励 +40%，至少多得 5 金',{ravenGold:40}],['一掷','每持有 80 金，防御 +1，最多 +24。每花 1 金，接下来 3 战攻击 +1，最多 +45。再次花钱会刷新持续时间',{ravenTrade:1}]],
    ['辰星','#bdcaff',['星流','每胜一场多回复 1 点能量，平斩也算',{starFlow:1}],['星陨','战技和上一战不同时，首击附加相当于攻击力 120% 的雷伤',{meteor:120}]]
  ]
  const divineNames=['冠','心','刃','履']
  function divineSet(p,id=0) {
    if(!Number.isInteger(id)||!suits[id])id=0
    const [name,color,...rules]=suits[id]
    const count=(p?.gear||[]).reduce((n,g)=>n+Number(g?.tier===3&&(g.set??0)===id),0)
    return {id,name,color,count,items:divineNames.map(n=>name+'之'+n),
      bonuses:rules.map(([name,desc],i)=>({need:2+2*i,name,desc,active:count>=2+2*i}))}
  }
  const sets=p=>suits.map((_,id)=>divineSet(p,id))
  const grades = [
    [{def:2},{def:4},{def:6},{def:8},{def:10},{def:12},{def:20,maxHp:80},{def:30,maxHp:120}],
    [{maxHp:16},{maxHp:32},{maxHp:48},{maxHp:68},{maxHp:88},{maxHp:108},{maxHp:160,atk:4,def:5},{maxHp:240,atk:6,def:8}],
    [{atk:4},{atk:7},{atk:10},{atk:13},{atk:16},{atk:19},{atk:31},{atk:46}],
    [{atk:1,def:1},{atk:2,def:2},{atk:3,def:3},{atk:4,def:4},{atk:5,def:5},{atk:6,def:6},{atk:10,def:10},{atk:15,def:15}]
  ]
  const paths = [
    [
      ['赤铜战盔','迎战精锐或首领时，攻防各 +6',{elite:6,boss:6}],
      ['不融冰冠','每场首次受伤时减免 24 点',{guard:24}],
      ['荆林兜帽','敌人每次出手，反刺 10 点，另加面板防御的 8%（向上取整）',{thorn:10,briar:8}]
    ],[
      ['火鸦心契','每击附加 8 点火伤',{fire:8}],
      ['白鹿铃','获胜后回复 7 点生命',{drain:7}],
      ['渡鸦徽记','每场胜利多得 4 金。每持有 60 金，攻防各 +1，最多各 +8',{gold:4,raven:1}]
    ],[
      ['逐日锋','每场第一击额外造成 45 点伤害',{first:45}],
      ['凛冬之刃','每击附加 9 点冰伤',{ice:9}],
      ['锯棘剑','攻击无视敌人 10 点防御',{shred:10}]
    ],[
      ['奔雷靴','每击附加 7 点雷伤',{bolt:7}],
      ['雪行靴','用平斩获胜，多回复 1 点能量',{recover:1}],
      ['绿荫步履','除平斩外，每击额外造成 12 点伤害',{spark:12}]
    ]
  ]
  const powers = [
    [
      ['黎明王冕','圣壁','挡下 3 次攻击。如果同时开启镜盾，先用镜盾格挡。',6,'aegis'],
      ['千镜之冠','折祸','敌人前 4 次出手时，按格挡前的伤害全额反弹。',4,'reflect'],
      ['长夜之眼','破晓','本场攻击提升 25%。',5,'dawn']
    ],[
      ['日蚀之心','还魂','获胜后回复生命上限的 35%。',5,'heal'],
      ['飞星吊坠','星涌','获胜后能量回满。',3,'energy'],
      ['王庭金印','悬赏','本场金币奖励 ×3，再加 12 金。首击额外造成的伤害等于战前金币的一半，向下取整，最多 180 点。',4,'gold']
    ],[
      ['落日神锋','裁决','首击追加相当于敌人生命上限 25% 的伤害。',7,'execute'],
      ['裂空之刃','碎星','前 4 击无视敌人的全部防御。',5,'pierce'],
      ['炼狱圣剑','天火','本场每击附加相当于攻击力 55% 的火伤。',4,'flame']
    ],[
      ['风暴行者','疾风','前 3 击物理伤害翻倍。',5,'wind'],
      ['月影之履','踏月','偶数轮敌人无法反击。',6,'phase'],
      ['逆旅之靴','追光','免疫先攻。前 3 击各附加相当于攻击力 35% 的雷伤。',4,'blink']
    ]
  ]
  const int = (n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
  const validSlot = n=>int(n,0,3)
  const rank = g=>g ? g.tier===3 ? 8 : g.tier*3+g.level : 0
  const labels = {atk:'攻击',def:'防御',maxHp:'生命上限'}
  const description = stats=>Object.keys(stats).map(k=>labels[k]+' +'+stats[k]).join('　')
  const power = (slot,id)=>{
    const [,name,desc,cooldown,key]=powers[slot][id]
    return {name,desc,cooldown,key}
  }
  function catalog() {
    return slots.map((name,slot)=>{
      const range = (lo,hi)=>Object.keys(grades[slot][lo]).map(k=>labels[k]+' +'+grades[slot].slice(lo,hi).map(t=>t[k]).join(' / ')).join('　')
      return {name,slot,basic:{name:names[slot],desc:range(0,3)},
        advanced:paths[slot].map(([name,passive],id)=>({id,name,passive,desc:range(3,6)})),
        ultimate:powers[slot].map(([name],id)=>({id,name,active:power(slot,id),desc:description(grades[slot][6])})),
        divine:{name:divineSet().items[slot],desc:description(grades[slot][7]),cost:prices[7]}}
    })
  }
  function describe(slot,g) {
    if (!g) return null
    const {tier,level,path,ultimate,kills,cd}=g
    const base=grades[slot][rank(g)-1]
    const set=tier===3?g.set??0:null
    const name=tier===3 ? suits[set][0]+'之'+divineNames[slot] : tier===2 ? powers[slot][ultimate][0] : tier===1 ? paths[slot][path][0] : names[slot]
    return {id:slot,slot,name,tier,set,level,path,ultimate,cd,kills,goal,progress:rank(g),desc:description(base),
      stats:{...base},grade:tiers[tier]+(tier<2?' '+['Ⅰ','Ⅱ','Ⅲ'][level-1]:''),
      passive:tier ? paths[slot][path][1] : '',passiveName:tier ? paths[slot][path][0] : '',
      active:tier>=2 ? power(slot,ultimate) : null }
  }
  function item(p,slot) {
    return validSlot(slot) ? describe(slot,p.gear[slot]) : null
  }
  function apply(p,add) {
    let advanced=0,total=0
    const counts=[]
    p.gear.forEach((g,slot)=>{
      if (!g) return
      total++
      add(grades[slot][rank(g)-1])
      if (g.tier) {advanced++;add(paths[slot][g.path][2])}
      if (g.tier===3){
        const i=g.set??0
        counts[i]=(counts[i]||0)+1
        if(counts[i]===2)add(suits[i][2][2])
        if(counts[i]===4)add(suits[i][3][2])
      }
    })
    return {advanced,total}
  }
  function next(g,branch,set=0) {
    if (!g) return {tier:0,level:1,path:null,ultimate:null,kills:0,cd:0}
    if (g.tier===2) return set?{...g,tier:3,set}:{...g,tier:3}
    if (g.level<3) return {...g,level:g.level+1}
    if (g.tier===0) return {...g,tier:1,level:1,path:branch}
    return {...g,tier:2,level:1,ultimate:branch}
  }
  function options(p,slot,chooseSet=false) {
    const g=p.gear[slot], n=rank(g)
    const selecting=n===7&&chooseSet
    const evolving=n===3 || n===6 || selecting
    const reason=!validSlot(slot) ? '未知部位' : n>=8 ? '已达神装' :
      n===6 && g.kills<goal ? '还需击败 '+(goal-g.kills)+' 名敌人' : ''
    const choices=[]
    if (validSlot(slot) && n<8) for (let branch=0;branch<(selecting?suits.length:evolving?3:1);branch++) {
      choices.push({...describe(slot,next(g,branch,selecting?branch:0)),id:branch})
    }
    return {ok:!reason,reason,evolving,choices,cost:prices[n]||0}
  }
  function upgrade(p,slot,branch=0,paid=false,set=0) {
    if(!validSlot(slot)) return false
    const opts=options(p,slot)
    const cost=paid===false ? 0 : paid===true ? opts.cost : paid
    if(!opts.ok || !int(branch,0,opts.choices.length-1) || !int(cost,0,Number.MAX_SAFE_INTEGER) ||
       !int(set,0,p.gear[slot]?.tier===2?suits.length-1:0))return false
    if(cost&&!globalThis.Forge.pay(p,cost))return false
    p.gear[slot]=next(p.gear[slot],branch,set)
    p.bag[slot]=rank(p.gear[slot])
    globalThis.Forge.refresh(p)
    return true
  }
  function selected(p,mask) {
    if (!int(mask,0,p.amp.bloodDebt?31:15)) return null
    const out={names:[]}
    for(let slot=0;slot<4;slot++) if(mask & (1<<slot)) {
      const g=p.gear[slot]
      if(!g || g.tier<2 || g.cd) return null
      const act=power(slot,g.ultimate)
      out.names.push(act.name)
      out[act.key]=true
    }
    if(mask&16){out.blood=true;out.names.push('血债契约')}
    return out
  }
  function win(p,mask) {
    p.gear.forEach((g,slot)=>{
      if(!g) return
      if (g.tier===1) g.kills=Math.min(g.kills+1,goal)
      if (g.tier>=2) g.cd=mask&(1<<slot) ? power(slot,g.ultimate).cooldown : Math.max(0,g.cd-1)
    })
  }
  function validate(p) {
    if(!p || p.equipmentVersion!==2 || !Array.isArray(p.gear)||p.gear.length!==4||!p.bag||Array.isArray(p.bag)||typeof p.bag!=='object') return false
    if(!Object.keys(p.bag).every(k=>/^[0-3]$/.test(k))) return false
    for (let i=0;i<4;i++) {
      const g=p.gear[i]
      if(g===null) {
        if (Object.hasOwn(p.bag,i)) return false
        continue
      }
      if(!g||typeof g!=='object'||Array.isArray(g)||Object.keys(g).length!==(Object.hasOwn(g,'set')?7:6)
        || (Object.hasOwn(g,'set')&&(g.tier!==3||!int(g.set,0,suits.length-1)))
        ||!int(g.tier,0,3)||!int(g.level,1,g.tier>=2?1:3)
        || p.bag[i]!==rank(g) || !int(g.kills,0,goal)||g.kills>p.kills) return false
      if(g.tier===0 ? g.path!==null || g.kills!==0 : !int(g.path,0,2)) return false
      if(g.tier>=2) {
        if(g.kills!==goal||!int(g.ultimate,0,2)||!int(g.cd,0,powers[i][g.ultimate][3])) return false
      } else if(g.ultimate!==null||g.cd!==0) return false
    }
    return true
  }
  function migrate(p) {
    if(!p || !Array.isArray(p.gear) || p.gear.length!==4 || !p.bag || typeof p.bag!=='object' || Array.isArray(p.bag)) return false
    if(p.equipmentVersion===2) return validate(p)
    if(p.equipmentVersion!==undefined && p.equipmentVersion!==1) return false
    if(!p.gear.every((v,i)=>v===null||int(v,0,15)&&v%4===i&&int(p.bag[v],1,3))
      || !Object.entries(p.bag).every(([k,v])=>/^(?:[0-9]|1[0-5])$/.test(k)&&int(v,1,3))) return false
    const old=p.bag
    const bag={}
    p.gear=slots.map((_,i)=>{
      // 旧版同一部位的不同套装合并，保留最高的基础强化等级。
      const lvl=Math.max(...[i,i+4,i+8,i+12].map(k=>old[k]||0))
      if(!lvl) return null
      bag[i]=lvl
      return {...next(null,0),level:lvl}
    })
    p.bag=bag
    p.equipmentVersion=2
    if(p.bought && typeof p.bought==='object') for(const k of Object.keys(p.bought)) if(p.bought[k]===true)p.bought[k]=1
    return validate(p)
  }
  return {slots,item,options,upgrade,apply,selected,win,validate,migrate,catalog,goal,divineSet,sets}
})()
