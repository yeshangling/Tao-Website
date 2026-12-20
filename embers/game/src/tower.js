// A chamber is drawn inside an extra ring of masonry. All coordinates returned
// to the renderer include this ring. No mutable RNG is shared across floors.
(function (host) {
  'use strict';

  const names = [
    '初燃门廊','苔影石室','旧井庭院','藏灯回廊','失信之森',
    '深根密室','回声集市','夜蛾花园','空棺圣所','昨日王陵',
    '守夜工坊','渡火吊桥','铸日厅','赤铜列庭','退信熔炉',
    '断链深坑','锅炉列阵','红砂回廊','失物库','熔日祭坛',
    '游鱼云海','星尘长廊','无声议院','天风回廊','天秤圣堂',
    '寂星庭院','碎镜穹顶','白昼废墟','天边邮局','焚日之巅'
  ];

  // @ landing, D descent, U ascent, ! beacon, ? guest, V echo vault
  // Y/B locks, k/c keys, r/d crystals, p vial, $ coins, T equipment
  // g threshold guardian, w/m/h sentries, X optional champion, # wall
  const entrance = [
    'T.$##U##r.p',
    '...##3##...',
    '#Y###.###B#',
    '...#...#...',
    '.##.d...##.',
    '.k1.###.2.!',
    '.##.....##.',
    '...##0##...',
    '##4##.##1##',
    '...#.@.#...',
    'c.p.....$..'
  ];

  const plans = [
    // The three arches. The side entrances bypass one sentry each.
    [
      'T.$##U##r.p',
      '...##g##...',
      '#Y###.###B#',
      '...#...#V..',
      '.##.d...##.',
      '.km.###.h.!',
      '.##.....##.',
      '...##w##...',
      '##X##.##m##',
      '...#.@.#..?',
      'c.p.....$.D'
    ],
    // Bent nave, with four small transepts.
    [
      'r.p#..gU#T.',
      '...#.####.$',
      '#B##.####Y#',
      '...h....m..',
      '.####.####.',
      '!#?..w..#k.',
      '.#.##.#.#.#',
      '...#V.#.X..',
      '##m##.###.#',
      '..c....#.d.',
      'p.$..@D#...'
    ],
    // The mill. Two arms lead through the wheel. A raised dais to the east.
    [
      'k..##!##.$T',
      '...#.m.#...',
      '##.##.###Y#',
      '?c.#...#...',
      '#.h#.#.#.X.',
      'Ug...#...##',
      '#..#.#.#...',
      'V#.#...#.##',
      '.p.m###w.#p',
      '...#...#.Bd',
      '$r...@D..#.'
    ],
    // Balcony overlooking a narrow diagonal processional route.
    [
      'p.r#...#U#T',
      '...#.!##g#.',
      '#Y###h##.#B',
      '...#.......',
      '.#...###.##',
      'k##m##...#c',
      '.##.##.##..',
      '...w...X.d.',
      '#.###.###.#',
      '$.?.#m#V..$',
      '.D@...#p...'
    ],
    // A fountain at the heart of a square ambulatory.
    [
      'T..#...!#.$',
      '..p#.##.#r.',
      '#B##.##.##Y',
      '...X..#.h..',
      '.###.##.##.',
      '...#...#Ug.',
      '#.###w#####',
      'k..#...#..c',
      '.#m..#.m.#.',
      '.#.#.@.#.#.',
      '$p.#.D.#?Vd'
    ],
    // Staggered courtyards linked by short bridges.
    [
      '...h..#..d.',
      '.!.##.#.##.',
      '####...m.#.',
      'T.$#.##..#c',
      '...#.##.###',
      '#Y##.#U#rp.',
      '..m..#g#...',
      '.###.#.##B#',
      'k.X..w.....',
      '.##.##.##..',
      'Vp.$#?@D...'
    ],
    // Chapel annexes and a colonnaded entrance.
    [
      'r.p##.#k..V',
      '...#Ug#.##.',
      '#Y###.#.##.',
      '.....h.....',
      '##.###.##m#',
      'c..#T#.#..!',
      '.#.#.#.#.##',
      '.#w#B#.#...',
      '.#...m..X#d',
      '.###.###.#.',
      '$.?D@..#p$.'
    ],
    // Long causeways around the vault.
    [
      '!.#U#c...#T',
      '#.#g#.##.#p',
      '..m...##.#.',
      '.####.##.#B',
      '.V..#..#...',
      '###.##X###.',
      'r.#h#...#m.',
      'p.#.#.d.#..',
      '#Y#.#####.#',
      '..k..w.....',
      '$..#..@D#?$'
    ],
    // Two basins divided by a high crossing.
    [
      'T$#U#.!#..k',
      '..#g##.##..',
      '#Y#.##h##..',
      '.......X..d',
      '##.###.####',
      '...#V#...#p',
      'm###.#.#m#r',
      '.....#.#.#.',
      '.##.##w#.#B',
      '.p#..#..c..',
      '?.#$.@D#...'
    ],
    // Cloister with entry in a corner, two exit lanes, and a looted gallery.
    [
      '.D.#p...#..',
      '.@.#.##.#.!',
      '##.w.##.#.#',
      'k..#..m...#',
      '.#.##.###h#',
      '$#.#U#T$#..',
      '##m#g#..#.#',
      '...#.##B#.#',
      '.X......#.c',
      '.###.####.#',
      'd.?V.#rpY..'
    ],
    // A split dormitory. One altar for each side of the central hall.
    [
      'Ug..#..!#T.',
      '###.#.#.#.$',
      'p..m..#.#B#',
      '##.##h##...',
      '..k#...#.X.',
      '.####.##.##',
      '......m..c.',
      '##.##.##.#.',
      'd..#w..#.#?',
      '.###...#Y##',
      '$.V#D@.#r.p'
    ],
    // A gatehouse whose upper platform overlooks the outer path.
    [
      'p.$#..k....',
      '...#.#####.',
      '##Y#..m..#.',
      '..m..##.##!',
      '.###.#U###.',
      '.#...#g#...',
      'c#.#...#.#.',
      '##.#w###h#.',
      'r..X.....#.',
      'dV##.###.#B',
      '.$p#.@D?.#T'
    ],
  ];

  // Bespoke encounters, in story order. Their stairs always face north.
  const sanctums = [
    [
      '$.k##U##V..',
      '.###.g.p##.',
      '.h.......m.',
      '.##.#.#.##.',
      '.#..#.#..#.',
      '!..##w##..c',
      '##.#...#.##',
      'T#.m...X.#d',
      '$Y.#...#.Bp',
      '.#.##.##.#.',
      'r#?#D@.#.#.'
    ],
    [
      'r.p##U##.$T',
      '...##.##...',
      '#Y##.g.##B#',
      '...#...#...',
      '.k.m...h.c.',
      '...##.##...',
      '##.##w##.##',
      '...#...#...',
      '!#.m.@.X.#d',
      '.#.#...#.#.',
      'V#?#.D.#$#p'
    ],
    [
      '...##U##...',
      '.p.##.##.k.',
      '#X#..g..#m#',
      '...#...#...',
      '.##..#..##.',
      '.!h.###..m.',
      '.##..w..##.',
      '...##.##...',
      '#B#.@..D#Y#',
      'd$#..#..#pT',
      'r.#?V#c$#..'
    ],
    [
      'k.#.#U#.#T$',
      '..#.#g#.#..',
      '#m#.....#Y#',
      '...##.##...',
      '.dX.....hc.',
      '##...#...##',
      '..#.###.#.V',
      '$...#!#...p',
      '##B##m##w##',
      'r..#.@.#..?',
      '..p#D......'
    ],
    [
      '..!##U##$..',
      '.##.#g#.##.',
      '..........d',
      '###m.#.X###',
      '..#.h.w.#..',
      'rpB..#..YT$',
      '..##.#.##..',
      '###.m..####',
      'c.#.#.#.#k.',
      '.....@.....',
      'V.#?.D..#.p'
    ],
    [
      'p.r##U##.$T',
      '...##.##...',
      '#Y##.g.##B#',
      '...#...#...',
      '.k.m...h.c.',
      '##.##.##.##',
      '...#...#...',
      'd#..#w#..#!',
      '.##X...m##.',
      '.?#..@..#.$',
      'V##.#D#.#p.'
    ]
  ];

  // Two validated passages for each ordinary plan, [sealX, sealY, openX, openY].
  // Moving a partition changes which sentry can be flanked and which rewards
  // can be reached first. Each tower uses both versions on successive visits.
  const passages = [
    [[2,10,1,9], [4,5,4,4]],
    [[11,8,8,10], [6,7,7,8]],
    [[3,7,2,8], [4,6,4,2]],
    [[7,1,7,11], [3,8,4,9]],
    [[3,6,11,7], [8,5,4,6]],
    [[4,7,7,2], [7,3,7,1]],
    [[10,8,8,11], [7,5,8,6]],
    [[11,8,3,2], [5,11,1,2]],
    [[4,9,6,10], [7,7,6,8]],
    [[6,5,9,9], [5,2,1,7]],
    [[4,7,5,2], [5,7,5,4]],
    [[3,8,2,7], [4,6,9,4]]
  ].map((variants,i) => variants.map(([sx,sy,ox,oy]) => {
    const rows = plans[i].map(row=>row.split(''));
    rows[sy-1][sx-1] = '#';
    rows[oy-1][ox-1] = '.';
    return rows;
  }));

  // FNV-1a + Mulberry32, using specified 32-bit arithmetic in every runtime.
  function random(text) {
    let state = 2166136261;
    for (let i = 0; i < text.length; i++) {
      state = Math.imul(state ^ text.charCodeAt(i), 16777619);
    }
    return function (n) {
      state = (state + 0x6d2b79f5) | 0;
      let a = Math.imul(state ^ (state >>> 15), state | 1);
      a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
      return Math.floor(n * ((a ^ (a >>> 14)) >>> 0) / 4294967296);
    };
  }

  function shuffle(array, roll) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = roll(i + 1);
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  // The 24 regular floors form two decks. The second pass remixes blocks of
  // four, so chambers stay >= 9 regular floors apart. Turn each chamber on
  // its second visit to change the reading direction of rooms and doors.
  function layout(seed, floor) {
    if (floor === 1) return [entrance, 0];
    if (floor % 5 === 0) {
      return [sanctums[floor / 5 - 1], random(seed + '/mirror/' + floor)(2)];
    }
    const slot = floor - Math.floor(floor / 5) - 1;
    const order = [0, ...shuffle(plans.map((_, i) => i).slice(1), random(seed + '/order'))];
    if (slot >= plans.length) {
      const base = slot % plans.length & ~3;
      const group = shuffle(order.slice(base, base + 4), random(seed + '/revisit/' + base));
      order.splice(base, 4, ...group);
    }
    const index = order[slot % plans.length];
    let symmetry = index === 0 ? 0 : random(seed + '/facing/' + index)(8);
    const second = Number(slot >= plans.length);
    const variant = random(seed + '/passage/' + index)(2) ^ second;
    if (second) symmetry ^= 4;
    return [passages[index][variant], symmetry];
  }

  // Preserve the entire original generation order for runs started on v1.
  function classic(seed, floor) {
    if (!Number.isInteger(floor) || floor < 1 || floor > 30) {
      throw new RangeError('Tower.create: floor must be 1..30');
    }
    return generate(seed,floor,false);
  }
  function generate(seed,floor,deep) {
    const local = (floor - 1) % 10;
    const roll = random(String(seed) + '/room/' + floor);
    const [room, symmetry] = deep?Depths.layout(seed,floor):layout(String(seed), floor);
    const grid = Array.from({length: 13}, () => Array(13).fill('#'));
    const objects = [];
    let start;
    const flipLocks = floor !== 1 && roll(2);
    const flipKeys = floor !== 1 && roll(2);
    const flipStats = floor !== 1 && roll(2);
    const elite = floor > 2 && floor % 5 !== 0 && roll(3) === 0;
    const vault = floor > 1 && floor < (deep?50:30) &&
      floor % 2 === random(String(seed) + '/vault/' + Math.floor(floor / 2))(2);
    const kinds = {
      U: 'up', D: 'down', '!': 'bell', '?': floor % 2 ? 'event' : 'shop',
      V: vault ? 'vault' : null, T: 'chest', p: 'potion', $: 'gold',
      Y: flipLocks ? 'bluedoor' : 'door', B: flipLocks ? 'door' : 'bluedoor',
      k: flipKeys ? 'bluekey' : 'key', c: flipKeys ? 'key' : 'bluekey',
      r: flipStats ? 'def' : 'atk', d: flipStats ? 'atk' : 'def'
    };
    const tier = Math.floor(local / 3);
    // Prefer unseen silhouettes while keeping sentries within their budget.
    const roster = new Set(elite ? [7] : []);
    function draw(low, count) {
      const pool = [];
      for (let i = low; i < low + count; i++) if (!roster.has(i)) pool.push(i);
      const id = pool.length ? pool[roll(pool.length)] : low + roll(count);
      roster.add(id);
      return id;
    }
    for (let j = 0; j < 11; j++) {
      for (let i = 0; i < 11; i++) {
        const mark = room[j][i];
        if (mark === '#') continue;
        let x = i + 1, y = j + 1;
        if (symmetry & 1) x = 12 - x;
        if (symmetry & 2) y = 12 - y;
        if (symmetry & 4) [x, y] = [y, x];
        grid[y][x] = '.';
        if (mark === '@') start = {x, y};
        else if (mark === 'g' && floor % 5 === 0) objects.push(deep?{x,y,kind:'boss',id:floor/5-1}:{x,y,kind:'boss'});
        else if (mark === 'X' && elite) objects.push({x,y,kind:'elite',id:7});
        else if ('gmwhX01234567'.includes(mark)) {
          const id = mark === 'w' ? draw(0, 2 + tier) :
            mark === 'm' ? draw(1, 3 + tier) :
            mark === 'h' ? draw(2, 3 + tier) :
            mark === 'X' ? draw(4, 2 + Math.min(tier, 2)) :
            mark === 'g' ? draw(2 + tier, 3) : Number(mark);
          objects.push({x,y,kind:'enemy',id});
        }
        else if (kinds[mark]) objects.push({x,y,kind:kinds[mark]});
      }
    }
    objects.sort((a,b) => a.y - b.y || a.x - b.x);
    return {grid,objects,start,name:deep?Depths.name(floor):names[floor-1]};
  }

  // On the first landing the only way out runs straight through the scanner,
  // two sentries, the bell and the gatekeeper. Both galleries open beyond him.
  // The second landing offers a retreat, but no way to flank the first guard.
  const landings = [
    [
      'T.$##U##r.p',
      '...##.##...',
      '#Y###.###B#',
      '.5.3...4...',
      '.####7####.',
      '.k.##!##.c.',
      '##.##1##.##',
      '...##0##...',
      '.#.##t##.#.',
      '...#.@.#...',
      '$..#.p.#d.?'
    ], [
      'T$###U###rp',
      '..###2###..',
      '#Y#.....#B#',
      '...##0##...',
      '.###...###.',
      '.k.3.#.4.c.',
      '##.#...#.##',
      '...##6##..d',
      '.###...###1',
      '.$.#.@.#...',
      '.!p#.D.#V..'
    ]
  ];
  const relicFloors = [1,5,9,14,20,26];
  const caches = [4,7,11,16,21,24,28];
  const annexes = [8,13,19,22];
  // [source floor, monster, jewel]. These guests are extras, never replacements
  // for the six original opponents. Their branch can always be left for later.
  const guests = {
    3:[11,4,'def'], 6:[13,5,'atk'], 12:[18,7,'def'],
    18:[24,4,'atk'], 23:[29,5,'def'], 27:[30,7,'atk']
  };
  const neighbors = [[1,0],[0,1],[-1,0],[0,-1]];
  const index = (x,y) => x + y*13;
  const position = ({x,y}) => index(x,y);
  const close = (a,b) => Math.abs(a.x-b.x)+Math.abs(a.y-b.y);

  function landing(seed,floor) {
    const vault = floor===2 && random(seed+'/vault/1')(2)===0;
    const legend = {
      U:'up', D:'down', '!':'bell', '?':'event', t:'treasure',
      V:vault?'vault':null, T:'chest', p:'potion', $:'gold',
      Y:'door', B:'bluedoor', k:'key', c:'bluekey', r:'atk', d:'def'
    };
    const grid = Array.from({length:13},()=>Array(13).fill('#'));
    const objects = [];
    let start;
    landings[floor-1].forEach((row,j) => [...row].forEach((mark,i)=>{
      if (mark==='#') return;
      const x=i+1,y=j+1;
      grid[y][x]='.';
      if (mark==='@') start={x,y};
      else if (mark==='t') objects.push({x,y,kind:'treasure',id:0});
      else if (legend[mark]) objects.push({x,y,kind:legend[mark]});
      else if (mark>='0' && mark<='7') objects.push({x,y,kind:'enemy',id:+mark});
    }));
    return {grid,objects,start,name:names[floor-1],walls:[]};
  }

  // The alcove belongs to the plan, so it follows rotations and reflections.
  // Each site has been checked in both corridor variants. Only empty squares
  // are walled in. One cut from the accessible side must suffice to enter.
  const niches = [[8,3],[7,3],[8,3],[4,3],[8,7],[8,5],[4,3],[4,5],[9,1],[4,5],[4,6],[9,5]];
  // One door per guarded gallery. Both versions of every plan can spare these
  // two squares and the walls surrounding the jewel, even without either key.
  const galleries = [
    [11,8,11,7], [11,11,11,10], [11,7,10,7], [7,6,8,6],
    [1,5,1,6], [1,1,1,2], [7,11,6,11], [1,4,1,3],
    [9,1,8,1], [4,5,3,5], [8,3,8,2], [11,1,10,1]
  ];
  function seal(room,seed,floor,guest) {
    const [plan,symmetry] = layout(seed,floor);
    const locate = (x,y) => {
      if (symmetry & 1) x=12-x;
      if (symmetry & 2) y=12-y;
      if (symmetry & 4) [x,y]=[y,x];
      return {x,y};
    };
    const id=passages.findIndex(variants=>variants.includes(plan));
    const [gx,gy,mx,my]=(guest?galleries:niches)[id];
    const {x,y}=locate(gx,gy);
    for (const [dx,dy] of neighbors) room.grid[y+dy][x+dx]='#';
    room.grid[y][x]='.';
    if (guest) {
      const door=locate(mx,my),[invader,id,kind]=guest;
      room.grid[door.y][door.x]='.';
      room.objects.push({...door,kind:'enemy',id,invader},{x,y,kind,guarded:true});
    } else room.objects.push({x,y,kind:'stash'});
  }

  // Distances in the public part of the floor. Prefer a short walk to a
  // trader or treasure, and only put them behind a fight if space runs out.
  function publicArea(room) {
    const occupied = new Map(room.objects.map(o=>[position(o),o.invader?'invader':o.kind]));
    const costs = new Map([[position(room.start),0]]);
    const queue = [room.start];
    const free = [];
    while (queue.length) {
      const p = queue.shift(), cost = costs.get(position(p));
      for (const [dx,dy] of neighbors) {
        const x=p.x+dx,y=p.y+dy,i=index(x,y),kind=occupied.get(i);
        if (room.grid[y][x]!=='.') continue;
        if (['door','bluedoor','vault','boss','elite','stash','event','down','invader'].includes(kind)) continue;
        const distance=cost+1+(kind==='enemy'?32:0);
        if (costs.has(i) && costs.get(i)<=distance) continue;
        if (!kind && !costs.has(i)) free.push({x,y});
        costs.set(i,distance);
        queue.push({x,y});
      }
    }
    return {free,costs};
  }

  function furnish(room,seed,floor,base) {
    const {objects,grid} = room;
    const {free,costs} = publicArea(room);
    const roll = random(seed+'/fixtures/'+floor);
    const reserved = [...objects];
    const add = (kind,id,visible=true) => {
      const score = p => {
        const crowd = reserved.filter(o=>close(o,p)===1).length;
        const cost = costs.get(position(p));
        return Math.abs(cost-(kind==='treasure'?3:5)) + crowd*3;
      };
      shuffle(free,roll);
      const scores = free.map(score), best = scores.indexOf(Math.min(...scores));
      const o = {...free.splice(best,1)[0],kind};
      if (id!==undefined) o.id=id;
      reserved.push(o);
      if (visible) objects.push(o);
    };
    const id = relicFloors.indexOf(floor);
    if (id>=0) add('treasure',id);
    if (floor%5===0 && floor%2===1) add('shop');
    if (floor%5===4) add('smith',undefined,!!base.smith);
    if (floor%5===3) add('oracle',undefined,!!base.oracle);

    const kind = ['wallXP','wallGold','wallHeal'][floor%3];
    if (!base[kind]) return;
    const sites = [];
    for (let y=1;y<12;y++) for (let x=1;x<12;x++) {
      if (grid[y][x]!=='#') continue;
      if (objects.some(o=>(o.guarded || ['up','stash'].includes(o.kind)) && close(o,{x,y})===1)) continue;
      const near = neighbors.map(([dx,dy])=>costs.get(index(x+dx,y+dy)));
      const best = Math.min(...near.filter(v=>v!==undefined));
      if (!Number.isFinite(best)) continue;
      // Prefer real shortcuts connecting two paths and avoid dead-end cuts.
      const across = (near[0]!==undefined && near[2]!==undefined) ||
                     (near[1]!==undefined && near[3]!==undefined);
      const score = (across?60:0) - Math.abs(best-5) + roll(8);
      sites.push({x,y,score});
    }
    sites.sort((a,b)=>b.score-a.score);
    const {x,y} = sites[0];
    room.walls.push({x,y,kind});
  }

  function create(seed,floor,p,revision=3) {
    seed=String(seed);
    const deep=Number.isInteger(floor)&&floor>30&&floor<=50&&host.Depths;
    const mode=revision===5?2:revision===4||deep?1:0;
    if (floor===1 || floor===2) {
      const r=landing(seed,floor);
      return mode?Depths.populate(r,seed,floor,mode):r;
    }
    const room = deep?generate(seed,floor,true):classic(seed,floor);
    room.walls=[];
    if (floor%5!==0) room.objects = room.objects.filter(o=>o.kind!=='shop');
    if (revision>=3 && (guests[floor] || annexes.includes(floor))) {
      room.annex=1;
      seal(room,seed,floor,guests[floor]);
    } else if (caches.includes(floor)) seal(room,seed,floor);
    furnish(room,seed,floor,p?.base || {});
    if(mode)Depths.populate(room,seed,floor,mode);
    room.objects.sort((a,b)=>position(a)-position(b));
    return room;
  }
  // Previously explored floors keep their original layout, including any
  // opened walls. Unvisited floors can still introduce the new encounters.
  function reference(seed,floor,p,room) {
    const ref=create(seed,floor,p,room?.world===2?5:room?.world===1?4:room?.annex===1?3:2);
    if(room?.fled===1&&ref.escape)Depths.flee(ref,ref.objects.find(o=>o.mimic));
    return ref;
  }
  host.Tower = {create,classic,reference};
})(globalThis);
