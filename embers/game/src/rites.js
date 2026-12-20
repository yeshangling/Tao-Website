// 逆风试炼复用角色属性。战斗预演、实际结算、地面拾取与商店均走 Forge 原有逻辑。
globalThis.Rites = (() => {
  'use strict'
  const trials = [
    ['枯泉','每瓶药水少回复 32 点生命，商店买的也一样。',3,5,{herb:-32}],
    ['渡鸦税','每胜一场少得 1 金。商店、铁匠和占卜师的底价都涨 10 金。',6,6,{gold:-1,discount:-10}],
    ['空袋','开战时身上不到 50 金，本场攻防各 −4。',9,15,{lean:-4}],
    ['落日','开战时生命不超过一半，攻防各 −4。迎战首领时，攻防额外各 −4，满血也生效。',12,12,{resolve:-4,boss:-4}]
  ]
  // 同一结算流程中的重复调用直接复用回执。读档后以 run.result 中的回执为准。
  const payouts = new WeakMap()
  const valid = ids => Array.isArray(ids) && ids.length <= trials.length
    && new Set(ids).size === ids.length && Array.from(ids).every(id=>Number.isInteger(id) && id>=0 && id<trials.length)
  function list(meta) {
    const rank=Legacy.status(meta).rank
    return trials.map(([name,desc,level,pic],id)=>({
      id,name,desc,rank:level,pic,open:rank>=level,won:!!meta.rites?.includes(id)
    }))
  }
  function apply(meta,run,ids=[]) {
    if (run.mode==='daily'||run.result||run.trial||run.walked||run.p.kills||!valid(ids))return false
    const choices=ids.slice().sort((a,b)=>a-b)
    if (run.rites!==undefined) return run.rites.length===choices.length && choices.every((id,i)=>run.rites[i]===id)
    const available=list(meta)
    if (!choices.every(id=>available[id].open)) return false
    run.rites=choices
    if (!choices.length)return true
    const base=run.p.base
    for(const id of choices){
      for(const [key,v] of Object.entries(trials[id][4]))base[key]=(base[key]||0)+v
    }
    Forge.refresh(run.p)
    return true
  }
  function bonus(run) {
    if (run.mode==='daily'||!valid(run.rites)||!run.rites.length)return 0
    const settled=run.result?.riteBonus || payouts.get(run)
    if (settled) return settled.extra - 30*settled.medals.length
    return Math.floor(run.p.embers*run.rites.length*15/100)
  }
  function settle(meta,run,win) {
    const prior=run.result?.riteBonus || payouts.get(run)
    if(prior)return prior
    if(run.result||run.trial||run.fresh||run.mode==='daily'||!valid(run.rites)||!run.rites.length){
      return {extra:0,medals:[]}
    }
    const medals=[]
    const earned=bonus(run)
    if(win){
      const marks=meta.rites??=[]
      for(const id of run.rites)if(!marks.includes(id)){
        marks.push(id)
        medals.push(trials[id][0])
      }
    }
    const receipt={extra:earned+30*medals.length,medals}
    payouts.set(run,receipt)
    run.p.embers+=receipt.extra
    return receipt
  }
  const validMedal=(ids,name)=>valid(ids)&&ids.some(id=>trials[id][0]===name)
  return Object.freeze({list,apply,bonus,settle,validMedal})
})()
