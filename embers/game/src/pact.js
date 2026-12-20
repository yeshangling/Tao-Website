// 出身、首领契约和每日挑战。全部增益进入 Forge 的同一套战报。
globalThis.Pact=(()=>{
 const origins=[
  {name:'余火骑士',pic:0,desc:'攻守均衡，适合第一次登塔。',base:{}},
  {name:'烛龙信徒',pic:1,desc:'每击附加 3 点火伤，生命上限 −72。',base:{fire:3,maxHp:-72}},
  {name:'荆棘守卫',pic:5,desc:'攻击 −3。敌人每次出手，反刺 6 点。获胜后回复 1 点生命。',base:{thorn:6,drain:1,atk:-3}},
  {name:'渡鸦信使',pic:14,desc:'防御 −2。开局多 1 把蓝钥匙，每胜一场多得 2 金。',base:{def:-2,gold:2}}
 ]
 const oaths=[
  {name:'鹿角的倒刺',pic:5,desc:'防御 −2。敌人每次出手，反刺 6 点。',base:{thorn:6,def:-2}},
  {name:'王冠的重量',pic:6,desc:'每胜一场多得 4 金，能量上限 −1。',base:{gold:4,capacity:-1}},
  {name:'永动炉心',pic:1,desc:'每击附加 6 点火伤，生命上限 −60。',base:{fire:6,maxHp:-60}},
  {name:'无声的守夜',pic:10,desc:'每次少受 4 点伤害，攻击 −4。',base:{stable:4,atk:-4}},
  {name:'坠星之翼',pic:9,desc:'防御 −4。迎战首领时，攻防额外各 +12。',base:{boss:12,def:-4}}
 ]
 function bind(p,t){
   for(let [k,v] of Object.entries(t.base))p.base[k]=(p.base[k]||0)+v
   Forge.refresh(p)
 }
 function stamp(){const d=new Date();return ''+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')}
 function daily(){const seed=stamp();return {seed,path:Number(seed)%origins.length}}
 function score(r,won=false){
  return (r.eclipse||[]).length*250+r.high*100+r.p.kills*10+r.p.relics.length*55+r.notes.length*20+(won?2000+Math.max(0,1800-r.walked):0)
 }
 return {origins,oaths,bind,daily,score}
})()
