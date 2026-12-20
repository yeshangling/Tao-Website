// Each five-floor leg offers one pact from each of three independent decks.
// Orders depend on the tower seed alone. A reload never changes an offer.
globalThis.Imprints=(()=>{
 const paths=[
  {name:'赤日',color:'#ffa578',icon:0,bonds:[{n:2,desc:'每场第一击额外造成 9 点伤害',base:{first:9}},{n:4,desc:'每击附加 5 点火伤',base:{fire:5}}]},
  {name:'霜月',color:'#92dcff',icon:13,bonds:[{n:2,desc:'每场首次受伤时减免 8 点',base:{guard:8}},{n:4,desc:'每次受伤减免 2 点',base:{stable:2}}]},
  {name:'辰星',color:'#dfacff',icon:12,bonds:[{n:2,desc:'每胜一场多得 1 金',base:{gold:1}},{n:4,desc:'除平斩外，每击额外造成 8 点伤害',base:{spark:8}}]}
 ]
 const list=[
  ['余焰','每击附加 3 点火伤，防御 −1。',0,{fire:3,def:-1}],
  ['龙牙','攻击无视敌人 4 点防御，生命上限 −20。',6,{shred:4,maxHp:-20}],
  ['焚书','攻击 +3，能量上限 −1。',10,{atk:3,capacity:-1}],
  ['分水岭','敌人生命不超过一半时，每击额外造成 10 点伤害。',11,{finishing:10}],
  ['赤晶矿脉','攻击先减 4 点。以后每捡一颗赤晶，攻击额外 +1。',7,{red:1,atk:-4}],
  ['斩王','迎战精锐或首领时，攻防各 +5。',8,{elite:5,boss:5}],
  ['白蔷薇','攻击 −1。敌人每次出手，反刺 5 点。',14,{thorn:5,atk:-1}],
  ['慢雪','每击附加 2 点冰伤。每场首次受伤时减免 3 点。',9,{ice:2,guard:3}],
  ['镇塔石','防御 +2，攻击 −1。',1,{def:2,atk:-1}],
  ['回春','获胜后回复 2 点生命，生命上限 −32。',2,{drain:2,maxHp:-32}],
  ['倒流','获得 1 次重抽天赋的机会。每次升级多回复 18 点生命。',15,{blessing:18},{rerolls:1}],
  ['冬眠','当前生命和生命上限各 +80。每瓶药水少回复 8 点生命。',13,{maxHp:80,herb:-8}],
  ['旅商的赌注','商店、铁匠和占卜师每笔少收 4 金。防御 −1。',5,{discount:4,def:-1}],
  ['借明天','立即获得 42 金和 1 把蓝钥匙。',3,{}, {gold:42,bluekey:1}],
  ['夜航','当前能量和能量上限各 +1。除平斩外，每击额外造成 2 点伤害。',4,{capacity:1,spark:2}],
  ['雷引','每击附加 3 点雷伤，生命上限 −18。',12,{bolt:3,maxHp:-18}],
  ['门徒','获得 1 把黄钥匙。每持有 1 把黄钥匙，攻击 +1，最多 +6。',10,{yellow:1},{key:1}],
  ['风信','获得 2 次重抽天赋的机会。每捡一堆金币，多得 4 金。',7,{purse:4},{rerolls:2}]
 ].map(([name,desc,icon,base,grant],id)=>({id,name,desc,icon,base,grant,path:Math.floor(id/6)}))
 function count(r,i){return (r.imprints||[]).filter(id=>list[id].path===i).length}
 function choices(r){
  return paths.map((path,i)=>{
   let n=2166136261
   for(const ch of r.seed+'-omen-'+i)n=Math.imul(n^ch.charCodeAt(0),16777619)
   const pool=list.filter(t=>t.path===i)
   for(let k=5;k>0;k--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=(n>>>8)%(k+1);[pool[k],pool[j]]=[pool[j],pool[k]]}
   return pool[Math.floor((r.f-1)/5)]
  })
 }
 function take(r,id){
   if(!r.imprintDue||!choices(r).some(t=>t.id===id)||(r.imprints||[]).includes(id))return false
   const t=list[id],p=r.p
   if(p.base.capacity+(t.base.capacity||0)<3)return false
   r.imprintDue=false;(r.imprints??=[]).push(id)
   Pact.bind(p,t)
   if(t.grant)Forge.grant(p,t.grant)
   const bond=paths[t.path].bonds.find(b=>count(r,t.path)===b.n)
   if(bond)Pact.bind(p,bond)
   return {t,bond}
 }
 return {list,paths,count,choices,take}
})()
