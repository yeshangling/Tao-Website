// Permanent changes to a floor are replayable from the seed when reading a save.
globalThis.Explore = (() => {
  'use strict'
  const treasures = [
    [1,'战力检测仪','出战前可以比较每招的战损，逐回合查看战况。选装备时也能对比战损。'],
    [5,'飞羽','点「飞羽」或按 F，可飞回这趟远征去过的楼层。'],
    [9,'开墙斧','每层只能劈开一面普通内墙。没用过斧子的楼层，回去也能劈。'],
    [14,'商店 VIP','商店、铁匠和占卜师一律七折。'],
    [20,'残星沙漏','拿到后，每敲响一座镇魂钟，能量就会回满。'],
    [26,'焚日王冠','迎战首领时，攻防各 +10。']
  ].map(([floor,name,desc],id)=>({id,name,desc,floor,icon:id}))
  const walls = {
    wallXP:{name:'刻印墙',icon:8,desc:'读出砖缝里的古文，获得 3 点经验。'},
    wallGold:{name:'闪烁墙',icon:9,desc:'撞开闪光的矿脉，随机得到 12 金、1 点攻击或 1 点防御。'},
    wallHeal:{name:'治愈墙',icon:10,desc:'喝下石缝里的泉水，回复 60 点生命。'},
    shortcut:{name:'荆棘暗道',icon:2,desc:'用生命上限的 5% 换一条近路，不占用本层劈墙次数。'},
    secret:{name:'星痕墙',icon:8,desc:'轻触星痕就能打开暗室，不占用本层劈墙次数。'},
    wall:{name:'普通内墙',icon:2,desc:'用开墙斧打通此处，每层限一次。'}
  }
  const has = (run,id) => !!run?.treasures?.includes(id)
  const stash = f => f===8||f===19 ? {def:1,gold:8} : f===13||f===22 ? {atk:1,gold:8} : {atk:2,def:1,gold:20}
  function claim(run,o) {
    const t = treasures[o?.id]
    if (!t || o.kind!=='treasure' || t.floor!==run.f || has(run,t.id) ||
      !run.rooms[run.f].objects.includes(o)) return null
    run.treasures.push(t.id)
    if (t.id===3) run.p.base.vip=1
    if (t.id===5) run.p.base.boss=(run.p.base.boss||0)+10
    if (t.id===3 || t.id===5) Forge.refresh(run.p)
    return t
  }

  const same = (p,x,y) => p.x===x && p.y===y
  const inner = (x,y) => Number.isInteger(x) && Number.isInteger(y) && x>0 && y>0 && x<12 && y<12
  const wallAt = (room,x,y) => room.walls?.find(w=>!w.opened && same(w,x,y)) || null
  // At most one invader per floor. A living guard also seals the three
  // masonry faces of its alcove, so an axe cannot bypass the encounter.
  const guard = (room,o) => o?.guarded===true ?
    room.objects.find(t=>t.kind==='enemy' && t.invader) || null : null
  function warded(room,x,y) {
    const gem=room.objects.find(o=>o.guarded)
    return !!gem && Math.abs(x-gem.x)+Math.abs(y-gem.y)===1 && !!guard(room,gem)
  }
  function canOpen(run,x,y) {
    const room = run.rooms[run.f]
    if(wallAt(room,x,y)?.kind==='shortcut'&&!(run.p.hp>Math.ceil(run.p.maxHp*.05)))return false
    return Array.isArray(room.walls) && inner(x,y) && room.grid[y][x]==='#' &&
      !warded(room,x,y) && (!!wallAt(room,x,y) || (has(run,2) && !room.axe))
  }
  function describe(run,x,y) {
    const room = run.rooms[run.f]
    if (!Array.isArray(room.walls) || !inner(x,y) || room.grid[y][x]!=='#' || warded(room,x,y)) return null
    const kind = wallAt(room,x,y)?.kind || 'wall'
    let delta = {}
    if(kind==='shortcut'){
      const cost=Math.ceil(run.p.maxHp*.05)
      return {kind,...walls[kind],cost,delta:{hp:-cost},desc:'付出 '+cost+' 点生命，这趟远征就能一直走这条近路。不占用本层劈墙次数。'}
    }
    if (kind==='wallXP') delta.xp=3
    else if (kind==='wallHeal') delta.hp=60
    else if (kind==='wallGold') {
      // A shimmer is rolled once per seed, including across reloads.
      let h = Math.imul(run.f*169+y*13+x,2654435761)
      for (const c of String(run.seed)) h=Math.imul(h^c.charCodeAt(0),16777619)
      delta=[{gold:12},{atk:1},{def:1}][(h>>>0)%3]
    }
    return {kind,...walls[kind],delta}
  }
  function open(run,x,y) {
    if (!canOpen(run,x,y)) return null
    const room=run.rooms[run.f], info=describe(run,x,y), w=wallAt(room,x,y)
    if (w) {
      Forge.grant(run.p,info.delta)
      w.opened=true
    } else room.axe={x,y}
    room.grid[y][x]='.'
    return info
  }

  // Only the generated marks and one ordinary cut can differ from a fresh
  // floor. Check the entire reconstructed grid, not just the changed tiles.
  const fields = (o,keys) => o && typeof o==='object' && !Array.isArray(o)
    && Object.keys(o).every(k=>keys.includes(k))
  // The hero always enters at start, including after flying back. Persistent
  // fixtures and an unused potion can be crossed. Every other encounter must
  // disappear before the player can stand on its tile or travel through it.
  function reachable(room) {
    const pos=p=>p.y*13+p.x, seen=new Uint8Array(169)
    for (const o of room.objects) {
      if (!o || !inner(o.x,o.y)) return ()=>false
      if (!['up','down','shop','smith','oracle','potion','vault'].includes(o.kind)) seen[pos(o)]=2
    }
    const q=[pos(room.start)]
    seen[q[0]]=1
    for (const p of q) for (const d of [-1,1,-13,13]) {
      const to=p+d
      if (seen[to] || room.grid[Math.floor(to/13)][to%13]!=='.') continue
      seen[to]=1
      q.push(to)
    }
    return o=>seen[pos(o)]===1
  }
  function validate(room,ref,run) {
    if(room?.world!==ref.world||room?.fled!==ref.fled)return false
    for(const key of ['escape','secret']){
      const a=room?.[key],b=ref[key]
      if(b?!fields(a,['x','y'])||!same(a,b.x,b.y):a!==undefined)return false
    }
    if (!Array.isArray(room?.walls) || room.annex!==ref.annex || room.walls.length!==ref.walls?.length ||
        !Array.isArray(room.grid) || room.grid.length!==13 || !Array.isArray(room.objects) ||
        !room.start || !same(room.start,ref.start.x,ref.start.y)) return false
    const expected=ref.grid.map(row=>row.slice())
    const jewel=ref.objects.find(o=>o.guarded)
    if (jewel && room.objects.some(o=>o?.invader)) {
      if (!room.objects.some(o=>o?.guarded===true && o.kind===jewel.kind && same(o,jewel.x,jewel.y))) return false
      if (room.axe && Math.abs(room.axe.x-jewel.x)+Math.abs(room.axe.y-jewel.y)===1) return false
    }
    for (let i=0;i<ref.walls.length;i++) {
      const w=room.walls[i], original=ref.walls[i]
      if (!fields(w,['x','y','kind','opened']) || w.kind!==original.kind ||
          !same(w,original.x,original.y) || (w.opened!==undefined && w.opened!==true)) return false
      if (w.opened) expected[w.y][w.x]='.'
    }
    if (room.axe!==undefined) {
      const a=room.axe
      if (!fields(a,['x','y']) || !has(run,2) || !inner(a.x,a.y) ||
          expected[a.y][a.x]!=='#' || wallAt(ref,a.x,a.y)) return false
      expected[a.y][a.x]='.'
    }
    if (!room.grid.every((row,y)=>Array.isArray(row) && row.length===13 &&
      row.every((cell,x)=>cell===expected[y][x]))) return false

    const cache=ref.objects.find(o=>o.kind==='stash')
    if (cache && !room.objects.some(o=>o?.kind==='stash' && same(o,cache.x,cache.y))) {
      const cut=room.axe
      if (!cut || Math.abs(cache.x-cut.x)+Math.abs(cache.y-cut.y)!==1) return false
    }
    if(ref.secret&&!room.objects.some(o=>same(o,ref.secret.x,ref.secret.y))){
      const a=room.axe
      if(!room.walls.some(w=>w.kind==='secret'&&w.opened)&&
        (!a||Math.abs(a.x-ref.secret.x)+Math.abs(a.y-ref.secret.y)!==1))return false
    }
    const here=run?.rooms?.[run.f]===room && inner(run.x,run.y)
    if (!here && !room.axe && !room.walls.some(w=>w.opened)) return true
    const canReach=reachable(room)
    return (!here || canReach(run)) && (!room.axe || canReach(room.axe)) &&
       room.walls.every(w=>!w.opened || canReach(w))
  }
  function validateTreasures(run) {
    const ids=run?.treasures
    if (!Array.isArray(ids) || ids.length>treasures.length || !ids.every(i=>
      Number.isInteger(i) && i>=0 && i<treasures.length) || new Set(ids).size!==ids.length) return false
    for (const k of ['wallXP','wallGold','wallHeal','smith','oracle','vip']) {
      const v=run.p?.base?.[k]
      if (v!==undefined && v!==0 && v!==1) return false
    }
    if (has(run,3)!==(run.p?.base?.vip===1)) return false
    return treasures.every(t=>{
      if (t.floor>run.high) return !has(run,t.id)
      const items=run.rooms?.[t.floor]?.objects
      return Array.isArray(items) && has(run,t.id)!==items.some(o=>o?.kind==='treasure' && o.id===t.id)
    })
  }
  return Object.freeze({treasures,walls,has,stash,claim,wallAt,guard,warded,describe,canOpen,open,validate,validateTreasures})
})()
