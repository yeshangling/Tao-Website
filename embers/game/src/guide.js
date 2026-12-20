// Read-only travel suggestions. The normal movement handler still owns every
// encounter, pickup and wall confirmation after landing on the floor.
globalThis.RouteGuide=(()=>{
  'use strict'
  const visits=['vault','stash','event','treasure','invader']
  const kinds=new Set([...visits,'potion','shop','smith','oracle','guarded'])
  const transit=new Set(['shop','smith','oracle','up','down'])
  const supplies=new Set(['gold','key','bluekey','atk','def'])

  function destinations(room){
    const best=new Map()
    if(!room?.start || !room.grid?.length || !room.objects?.length)return best
    const {grid,objects,start}=room,w=grid[0].length,h=grid.length
    const at=({x,y})=>x+y*w,steps=[-w,-1,1,w]
    const rank=new Float64Array(w*h).fill(Infinity)
    const occupied=new Map(objects.filter(o=>!o.used).map(o=>[at(o),
      o.invader?'invader':o.guarded?'guarded':o.kind]))
    const inner=i=>i%w>0&&i%w<w-1&&i>=w&&i<w*(h-1)
    const tile=i=>grid[Math.floor(i/w)][i%w]

    // Charge for *crossing* a tile, never for visiting the target itself.
    // One forced decision outweighs any clear detour on this board.
    const decision=20*w*h
    const queue=[at(start)]
    rank[queue[0]]=0
    for(let k=0;k<queue.length;k++){
      const i=queue[k],kind=occupied.get(i)
      if(!inner(i)||tile(i)!=='.'||kind==='stash'||kind==='vault'||kind==='invader')continue
      const extra=!kind?0:supplies.has(kind)?2:transit.has(kind)?4:kind==='potion'?18:
        kind==='door'||kind==='bluedoor'?decision+25:decision
      const cost=rank[i]+1+extra
      for(const d of steps){
        const j=i+d
        if(!inner(j)||cost>=rank[j])continue
        rank[j]=cost
        if(tile(j)==='.')queue.push(j)
      }
    }
    function offer(kind,i){
      if(!inner(i)||!Number.isFinite(rank[i]))return
      const prev=best.get(kind)
      if(!prev||rank[i]<rank[at(prev)])best.set(kind,{x:i%w,y:Math.floor(i/w)})
    }
    for(const [i,kind] of occupied){
      if(!kinds.has(kind)||!inner(i)||tile(i)!=='.')continue
      if(kind!=='stash'||Number.isFinite(rank[i]))offer(kind,i)
      else if(!room.axe){
        // An intact cache needs a single accessible ordinary inner wall.
        // Once opened, the cache itself remains a valid travel target.
        for(const d of steps){
          const j=i+d
          if(inner(j)&&tile(j)==='#'&&!room.walls?.some(a=>at(a)===j))offer(kind,j)
        }
      }
    }
    if(best.has('invader'))best.set('guarded',best.get('invader'))
    return best
  }

  function target(room,kind){
    return destinations(room).get(kind)||null
  }
  function targets(run){
    const out=[]
    if(!run?.rooms||!run.treasures?.includes(1))return out
    for(const f of Object.keys(run.rooms).map(Number).sort((a,b)=>a-b)){
      if(f===run.f||f>run.high)continue
      const map=destinations(run.rooms[f])
      for(const kind of visits){
        if(kind==='vault'&&!run.rooms[f+1]?.rung)continue
        if(kind==='stash'&&!run.treasures.includes(2))continue
        if(map.has(kind))out.push({f,kind,...map.get(kind)})
      }
    }
    return out
  }
  return Object.freeze({target,targets})
})()
