// Visual milestones never feed into combat numbers or the map seed.
globalThis.Halo=(()=>{
 const stages=[
  ['余火','#ffce75','初始外观',0],
  ['流萤','#78f6c8','训练 2 阶',2],
  ['雪灯','#83ceff','训练 8 阶',8],
  ['星河','#d3a0ff','训练 16 阶',16],
  ['朝阳','#ffe28b','训练 30 阶',30],
  ['蚀月','#ff6676','击败 6 位蚀相首领'],
  ['逆风','#80fffa','集齐 4 枚试炼勋章'],
  ['万家灯火','#ffb485','收集全部 4 个结局']
 ]
 function list(meta){
  const rank=Legacy.status(meta).rank
  return stages.map(([name,color,need,min],id)=>({id,name,color,need,open:id===5?new Set(meta.bosses||[]).size>=6:id===6?meta.rites?.length===4:id===7?meta.endings.length===4:rank>=min}))
 }
 function current(meta){
   const all=list(meta)
   return all[meta.halo]?.open?all[meta.halo]:all.filter(t=>t.open).at(-1)
 }
 function apply(meta){
   const h=current(meta),root=document.body
   root.style.setProperty('--halo',h.color)
   root.classList.toggle('radiant',!!h.id)
   return h
 }
 return {list,current,apply}
})()
