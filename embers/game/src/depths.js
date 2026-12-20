// Rules and events share a seed, but never consume the combat or loot streams.
globalThis.Depths=(()=>{
  'use strict'
  const regions=[
    ['沉潮回廊','沉潮','第 3、6、9… 回合，敌人每次反击多造成 30 点潮伤。','溺誓之王',11],
    ['赤月熔海','熔痕','从第 2 回合起，敌人每次出手多造成 20 点火伤。','烬海领主',13],
    ['无光天穹','暗羽','你的首击物理伤害降低 25%，元素伤害和追伤不变。','覆翼圣使',14],
    ['长夜尽头','终夜','敌人生命降到一半或更低时，每次反击额外无视你 10% 的防御。','永夜之主',15]
  ].map(([name,rule,desc,boss,sprite],id)=>({id,name,rule,desc,boss,sprite}))
  const names=[
    '潮痕石阶','浸水书库','沉船墓场','逆流灯塔','溺誓王座',
    '烫金渡口','月蚀铸坊','赤铜流域','焦土大桥','熔海之心',
    '失色云阶','静默歌堂','逆悬钟楼','折翼天门','坠羽圣殿',
    '孤灯驿站','暮色长廊','长夜邮路','最后一封信','黎明之前'
  ]
  const rules=[
    ['诅咒宝箱','每三层有一只诅咒宝箱。献血能换两次锻造，代价按生命上限的 6% 算。'],
    ['商队来访','这趟常能遇见危险商贩。他摊上的金子和磨刀石都得拿血换。'],
    ['群箱出逃','塔里多了些宝箱怪。它们跑不出这一层，追上去打赢了能多拿金币。'],
    ['星辉裂隙','留意墙上的星光。碰一下星痕墙，就能进侧室拿晶石。']
  ].map(([name,desc],id)=>({id,name,desc}))
  const stories=[
    ['受伤铁匠','铁匠把伤脚搭在门槛上。“头一回锻造，我不收钱。”'],
    ['危险商贩','他把金子和磨刀石摆在秤旁。“挑好了，就把袖子挽起来。”'],
    ['星火祭坛','你伸手挡住风，火苗又直了起来。底下有几枚烧红的金币。'],
    ['断剑碑','剑尖下刻着“我打头阵”，断口旁刻着“我来断后”。'],
    ['镜中泉','你没动。水里的你却拔开瓶塞，把药递了过来。'],
    ['古代天平','秤盘上压着张字条。“黄钥匙换蓝的。砝码也卖，钱搁秤上就行。”']
  ].map(([name,desc],id)=>({id,name,desc}))
  const region=f=>f>30&&f<=50?regions[Math.floor((f-31)/5)]:null
  const delve=id=>stories[id]||stories[0]
  function dice(seed){
    let h=2166136261
    for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619)
    return n=>{
      h=(h+0x6d2b79f5)|0
      let a=Math.imul(h^(h>>>15),1|h)
      a^=a+Math.imul(a^(a>>>7),61|a)
      return Math.floor(n*((a^(a>>>14))>>>0)/4294967296)
    }
  }
  const world=(seed,mode=1)=>rules[dice(seed+'/weather/'+mode)(rules.length)]

  // Two decks of eight chambers, then a mirrored throne room at each boundary.
  // D / @ / ! / U mark descent, arrival, bell and exit. The symbols are the
  // same as in Tower, so doors, key swaps and enemy tiers use that code too.
  const halls=[
    [
      'T.$#..gU#.!',
      '...#.####.h',
      '#Y##......#',
      '...#m##.#.k',
      '.#...##.#..',
      'c.X###..##.',
      '.#...#w#...',
      '...#...#m##',
      '##.#.#....B',
      'V..#.@.#.#r',
      '?p$#D..#d#p'
    ],[
      'p.r##!##U#T',
      '...##h##g#.',
      '#B#......Y$',
      '....###..##',
      '#.m.#V#.X.#',
      'c.#...#.#.k',
      '..##.##.#..',
      '.#.mw...#.#',
      '.$.#.#.##.d',
      '.###.@.##..',
      '?.p..D.....'
    ],[
      '!.##T.$##.k',
      'h.##...##.m',
      '#.###Y###.#',
      '....#.#...d',
      '###.....##.',
      'Ug.m###X..c',
      '###.###.##.',
      'V.#..w..#..',
      '#.##.#.##B#',
      '..p..@..#r.',
      '?$...D..#.p'
    ],[
      'k.##U#..p.T',
      '..##g#.###.',
      '#m##.#B##.r',
      '...h...####',
      '.#.#.####.#',
      '$#..V..X..!',
      '.###.####.#',
      '..w....m..c',
      '#.#..#.##Y#',
      '.?#.@D.##.$',
      'p.#....##.d'
    ],[
      'U#..V#..#r.',
      'g#.!...h#.p',
      '..##.#..#B#',
      '#.#..#m....',
      '..#X#####.#',
      'k.....#...c',
      '.##.#.#.#..',
      '...m#.w.#.d',
      '#Y###.###.#',
      'T.$#.@.#..?',
      'p..#.D...$.'
    ],[
      'T..#..h...!',
      'p..#.###.#.',
      '#Y##...#.#c',
      '...m.#..X..',
      '.#.###.###.',
      '$#.#Ug..#..',
      '.#.###.##.#',
      'k...w..#.m.',
      '##.###.#.#B',
      'V..#.@...#p',
      'd.?#.D.$.#r'
    ],[
      '...#..#..k.',
      '..m...#.#.X',
      '#.##..#.#..',
      '!.#.h.#.##.',
      '###.#.#.##B',
      'T$Y...m..#r',
      'p##.#.##.#.',
      '#.w.#..#.d#',
      '.#c#.#.##.#',
      '.?.#.@.#Ug.',
      '..V#.D.$##p'
    ],[
      'd.p##..##.T',
      '..###.k##.$',
      '#B###.###Y#',
      '...m....X..',
      '.###.#.###.',
      'c#U#.#.#V#!',
      '.#g#.#.#.#h',
      '...#.w.#...',
      '##m##.##.##',
      '.$...@...?.',
      'r..#.D.#..p'
    ]
  ]
  const thrones=[
    [
      'V..##U##..!',
      '.#m##g##h#.',
      '.#.......#.',
      'k###...###c',
      '...X.#.m...',
      '##.###.#.##',
      '...#.w.#...',
      '#.##...##.#',
      '#B##...##Y#',
      'd.$#.@.#T.r',
      '..p#?D.#p.$'
    ],[
      'r.p##U##..T',
      '..$##g##.p.',
      '#B#.....#Y#',
      '...#.#.#...',
      '.#h..#..m#.',
      'k..##!##..c',
      '##X##w##.##',
      '...#...#...',
      '.#...#...#.',
      '.$#..@..#.d',
      'V.#?.D..#.m'
    ],[
      '.!###U###.k',
      '#h###g###.#',
      '...#...#...',
      '.#m..#..X#.',
      '.###.#.###.',
      'c..#...#..V',
      '##B##w##Y##',
      'p.r#...#T.$',
      '###..#..###',
      '?..m.@....d',
      'p..#.D.#..$'
    ],[
      'k..##U##..c',
      '.#.##g##.#.',
      '.#..h..m.#.',
      '.##..#..##.',
      '.Y.#.!..#B.',
      '#T#..#..#r#',
      '.$#.X#m.#p.',
      '###.....###',
      'V..##w##..?',
      '.#...@...#.',
      'p.$#.D.#..d'
    ]
  ]
  function layout(seed,f){
    const i=f-31
    if(f%5===0)return [thrones[Math.floor(i/5)],dice(seed+'/throne/'+f)(2)]
    const slot=i-Math.floor(i/5), order=halls.slice(),roll=dice(seed+'/descent')
    for(let n=order.length-1;n>0;n--){
      const j=roll(n+1);[order[n],order[j]]=[order[j],order[n]]
    }
    const pick=slot%8,turn=dice(seed+'/turn/'+pick)(8)
    return [order[pick],slot>=8?turn^5:turn]
  }
  const pos=({x,y})=>x+y*13
  const spot=i=>({x:i%13,y:Math.floor(i/13)})
  const around=i=>[i+1,i-1,i+13,i-13]
  const inner=i=>i>13&&i<156&&i%13>0&&i%13<12
  const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
  const floor=(room,i)=>room.grid[Math.floor(i/13)][i%13]==='.'
  const square=(room,i,value)=>{room.grid[Math.floor(i/13)][i%13]=value}
  // The public graph ignores the sealed side rooms. A trade, a chase and a
  // collapsed wall must never become a toll on the route to a bell or exit.
  function survey(room,block=new Set(),from=pos(room.start)){
    const cost=new Map([[from,0]])
    for(const [i,d] of cost)for(const n of around(i)){
      if(!cost.has(n)&&!block.has(n)&&floor(room,n))cost.set(n,d+1)
    }
    return cost
  }
  function blocked(room,strict=true){
    return new Set(room.objects.filter(o=>o.invader||['door','bluedoor','stash','vault','delve'].includes(o.kind)||strict&&['event','chest'].includes(o.kind)).map(pos))
  }
  function forbidden(room){
    const keep=new Set([pos(room.start),...room.objects.map(pos),...room.walls.map(pos)])
    for(const o of room.objects)if(o.guarded||['stash','up'].includes(o.kind))for(const n of around(pos(o)))keep.add(n)
    return keep
  }
  // Pick an actual bypass. Opposite faces of the wall must both lead to
  // public corridors, and breaking it must cut at least four steps.
  function shortcut(room,roll){
    const keep=forbidden(room),block=blocked(room),area=survey(room,block)
    let best=0,cut=0
    for(let i=14;i<155;i++)if(inner(i)&&!floor(room,i)&&!keep.has(i)){
      const exits=around(i).filter(n=>area.has(n))
      if(exits.length<2)continue
      for(const d of [1,13])if(area.has(i+d)&&area.has(i-d)){
        const span=survey(room,block,i+d).get(i-d)
        if(span<6)continue
        const score=span+roll(7)
        if(score>best){cut=i;best=score}
      }
    }
    if(cut)room.walls.push({...spot(cut),kind:'shortcut'})
  }
  // Carve a pocket behind a breakable seal. Prefer the thickness of existing
  // masonry; a redundant empty tile can be closed only if every other cell
  // stays connected and the key-free graph loses no public destinations.
  function pocket(room,roll,kind){
    const keep=forbidden(room),block=blocked(room),area=survey(room,block),all=survey(room)
    const gates=blocked(room,false),openZone=survey(room,gates)
    for(const w of room.walls)for(const n of around(pos(w)))keep.add(n)
    const candidates=[]
    for(let i=14;i<155;i++)if(inner(i)&&!keep.has(i)){
      const faces=around(i).filter(inner)
      if(faces.some(n=>keep.has(n)))continue
      const doors=faces.filter(n=>around(n).some(t=>t!==i&&area.has(t)&&!faces.includes(t)))
      if(!doors.length)continue
      candidates.push({i,faces,door:doors[roll(doors.length)],score:faces.filter(n=>floor(room,n)).length*50+roll(50)})
    }
    for(const {i,faces,door} of candidates.sort((a,b)=>a.score-b.score)){
      const removed=new Set([i,...faces])
      const checks=(before,after)=>Array.from(before.keys()).every(t=>removed.has(t)||after.has(t))
      if(!checks(all,survey(room,removed))||!checks(area,survey(room,new Set([...removed,...block])))||
        !checks(openZone,survey(room,new Set([...removed,...gates]))))continue
      for(const n of faces)square(room,n,'#')
      square(room,i,'.')
      room.walls.push({...spot(door),kind:'secret'})
      room.objects.push({...spot(i),kind})
      room.secret=spot(i)
      return true
    }
    return false
  }
  // Mark articulation points once instead of flood-filling from each site.
  // Visits are in map order to preserve the seed stream across save restores.
  function bottlenecks(area){
    const entered=new Uint8Array(169),low=new Uint8Array(169),banned=new Set()
    let time=0
    function visit(i,parent){
      entered[i]=low[i]=++time
      let children=0
      for(const j of around(i)){
        if(j===parent||!area.has(j))continue
        if(entered[j])low[i]=Math.min(low[i],entered[j])
        else{
          children++;visit(j,i)
          low[i]=Math.min(low[i],low[j])
          if(parent!==-1&&low[j]>=entered[i])banned.add(i)
        }
      }
      if(parent===-1&&children>1)banned.add(i)
    }
    visit(area.keys().next().value,-1)
    return banned
  }
  function safeSlot(room,roll,awayFrom=null){
    const keep=forbidden(room),block=blocked(room),area=survey(room,block),slots=[]
    const narrow=bottlenecks(area),gates=bottlenecks(survey(room,blocked(room,false)))
    const occupied=new Set(room.objects.map(pos))
    for(const [i,d] of area){
      if(d<2||keep.has(i)||narrow.has(i)||gates.has(i))continue
      const near=around(i).filter(n=>floor(room,n))
      slots.push({i,score:roll(40)+Math.min(d,12)-near.filter(t=>occupied.has(t)).length*8})
    }
    for(const {i} of slots.sort((a,b)=>b.score-a.score)){
      if(awayFrom&&dist(awayFrom,spot(i))<5)continue
      return spot(i)
    }
  }
  function chase(room,roll){
    const a=safeSlot(room,roll)
    if(!a)return
    const foe={...a,kind:'enemy',id:3,mimic:true}
    room.objects.push(foe)
    const landing=safeSlot(room,roll,a)
    if(!landing){room.objects.pop();return}
    // Save this one seed-derived landing, never a player-supplied coordinate.
    room.escape=landing
  }
  function flee(room,o,run){
    if(!o?.mimic||!room.escape||room.fled||!room.objects.includes(o))return false
    if(run){
      if(pos(run)===pos(room.escape)||room.objects.some(t=>pos(t)===pos(room.escape)))return false
      // Never strand the hero on the wrong side of a moving blocker.
      const occupied=new Set(room.objects.filter(t=>t!==o&&!['up','down','shop','smith','oracle','potion','vault'].includes(t.kind)).map(pos))
      occupied.add(pos(room.escape))
      const reachable=survey(room,occupied)
      if(!reachable.has(pos(run))||room.axe&&!reachable.has(pos(room.axe))||room.walls.some(w=>w.opened&&!reachable.has(pos(w))))return false
      for(const pin of run.pins||[])if(pin.f===run.f&&pos(pin)===pos(o))Object.assign(pin,room.escape)
    }
    Object.assign(o,room.escape);room.fled=1
    return true
  }
  function populate(room,seed,f,mode){
    room.world=mode
    if(f===1)room.objects.push({x:5,y:10,kind:'delve',id:0})
    if(f<=2)return room
    const roll=dice(seed+'/discover/'+mode+'/'+f),weather=world(seed,mode).id
    const cycle=mode===2,deep=f>30
    // Independent schedules distribute the encounters across the tower, so
    // even a short expedition sees a different room on its next attempt.
    const due=(name,every)=>dice(seed+'/'+mode+'/'+name+'/'+Math.floor((f-3)/every))(every)===(f-3)%every
    if(cycle){
      const vials=room.objects.filter(o=>o.kind==='potion')
      if(vials.length>1&&f%2===0)vials[roll(vials.length)].kind=roll(2)?'atk':'def'
    }
    if(cycle||due('bridge',deep?2:3))shortcut(room,roll)
    const merchant=due('broker',weather===1?3:cycle?5:8)
    const scene=due('echo',deep?2:3)
    if(merchant||scene){
      const slot=safeSlot(room,roll)
      if(slot)room.objects.push({...slot,kind:'delve',id:merchant?1:2+roll(4)})
    }
    if(due('hollow',weather===3?3:5)){
      const gem=weather===3||roll(3)===0
      pocket(room,roll,gem?(roll(2)?'atk':'def'):roll(2)?'gold':'potion')
    }
    if(due('chase',weather===2?3:deep?5:7))chase(room,roll)
    return room
  }
  return Object.freeze({region,world,delve,layout,populate,flee,name:f=>names[f-31]})
})()
