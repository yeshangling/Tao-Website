// 本地续玩与导入共用的 v2 存档校验。只处理全新解析的数据，
// 完成所有检查后才把对象交给游戏，绝不在这里写本地存储。
globalThis.SaveCheck = (() => {
  'use strict'
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key)
  const unsafe = /[<>&"'\u0000-\u0008\u000b\u000c\u000e-\u001f]/
  const check = (ok, key) => { if (!ok) throw new TypeError('存档数据异常 · ' + key) }
  const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v)
  const str = (v, max = 128) => typeof v === 'string' && v.length > 0 && v.length <= max
  const num = (n, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isFinite(n) && n >= min && n <= max
  const int = (n, min, max) => Number.isInteger(n) && num(n, min, max)
  const list = (v, max, min = 0) => Array.isArray(v) && v.length >= min && v.length <= max
  const ids = (v, max) => list(v, max + 1) && v.every(n => int(n, 0, max)) && new Set(v).size === v.length
  const seed = v => typeof v === 'string' && /^[0-9A-Z]{8}$/.test(v)
  const coords = o => obj(o) && int(o.x, 1, 11) && int(o.y, 1, 11)
  const pos = o => o.x + o.y * 13
  const bool = v => typeof v === 'boolean'
  const optional = (v, fn) => v === undefined || fn(v)
  const fields = (o, names) => obj(o) && Object.keys(o).every(k => names.includes(k))
  function checkedValue(k, v) {
    // 字符串会用在游戏内的文字、按钮和输入框中。拒绝 HTML 控制符，
    // 保留剧情换行、中文引号、全角空格与战报的加减号。
    check(k !== '__proto__' && k !== 'prototype' && k !== 'constructor'
      && !unsafe.test(k) && (typeof v !== 'string' || !unsafe.test(v))
      && (typeof v !== 'number' || Number.isFinite(v)), '格式')
    return v
  }
  function variant(r) {
    check(optional(r.mode, v => v === 'normal' || v === 'daily')
      && optional(r.path, v => int(v, 0, 3))
      && optional(r.oaths, v => ids(v, 4))
      && optional(r.eclipse, v => ids(v, 9))
      && optional(r.imprints, v => ids(v, 17) && v.length <= 6)
      && optional(r.imprintDue, bool)
      && optional(r.streak, v => int(v, 0, 512))
      && optional(r.rites, v => ids(v, 3) && (v.length===0 || r.mode!=='daily'))
      && optional(r.points, v => num(v)), '远征模式')
  }
  function result(v) {
    check(obj(v) && seed(v.seed) && str(v.reason) && int(v.difficulty, 0, 2)
      && int(v.high, 1, 50) && int(v.kills, 0, 512) && num(v.minutes) && num(v.score)
      && (v.j === null || (int(v.j, 0, 3) && v.high >= 30)), '远征记录')
    variant(v)
    if (v.riteBonus!==undefined) {
      const a=v.riteBonus
      check(fields(a,['extra','medals']) && int(a.extra,0,v.score) && list(a.medals,4)
        && a.medals.every(s=>str(s,32)&&Rites.validMedal(v.rites,s)) && new Set(a.medals).size===a.medals.length
        && (!a.medals.length || v.j!==null)
        && a.medals.length<=(v.rites?.length||0) && a.extra>=30*a.medals.length, '试炼奖励')
    }
  }
  function meta(m) {
    const lessons=['street','gate','lens','enemy','battle','bell','stairs','danger','home','down','intruder','skip','repair','embers','memory','bank','auto','apprentice']
    check(optional(m?.lensKnown,v=>typeof v==='boolean'),'检测仪记录')
    check(optional(m?.ruinedCamp,v=>typeof v==='boolean'),'营地状态')
    check(optional(m?.lessons,v=>list(v,lessons.length)&&v.every(k=>lessons.includes(k))&&new Set(v).size===v.length),'新手引导')
    check(obj(m) && int(m.trips) && int(m.wins, 0, m.trips) && num(m.embers)
      && int(m.best, 1, 50) && list(m.history, 20) && ids(m.endings, 3)
      && optional(m.rites,v=>ids(v,3)) && optional(m.halo,v=>int(v,0,7))
      && list(m.foes, 128) && m.foes.every(s => str(s))
      && optional(m.bosses, v => list(v, 32) && v.every(x => str(x) || int(x, 0, 30))), '旅人档案')
    m.history.forEach(result)
    check(obj(m.upgrades), '营地')
    if (m.daily !== undefined) {
      check(obj(m.daily) && Object.entries(m.daily).every(([day, score]) =>
        /^(?:\d{8}|\d{4}-\d{2}-\d{2})$/.test(day) && num(score)), '每日记录')
    }
  }
  function player(p, r) {
    check(obj(p) && int(p.difficulty, 0, 2) && int(p.lv, 1, 512)
      && optional(p.towerSeed, v => v === '' || v === r.seed)
      && int(p.xp, 0, Forge.need(p) - 1) && int(p.pending, 0, 512)
      && int(p.kills, 0, 512) && num(p.gold) && num(p.embers)
      && int(p.key) && int(p.bluekey) && int(p.rerolls), '骑士')
    const stats = v => obj(v) && Object.entries(v).every(([k, n]) =>
      /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(k) && num(n, -1e6, 1e6))
    const core = () => num(p.maxHp, 1, 1e6) && num(p.hp, r.result ? 0 : 1, p.maxHp)
      && int(p.maxEnergy, 0, 64) && num(p.energy, 0, p.maxEnergy)
      && num(p.atk, 1, 1e6) && num(p.def, 0, 1e6)
    check(stats(p.base) && stats(p.amp) && core() && num(p.base.maxHp, 1, 1e6)
      && int(p.base.capacity, 0, 64) && ['atk','def','herb'].every(k => Number.isFinite(p.base[k])), '基础属性')
    check([0,1,2,3].every(i => optional(p.base['craft'+i], value => int(value, 0, 3))), '精通阶位')
    check(Evolution.validate(p),'装备')
    check(int(p.base.rank,1,30),'训练等级')
    const catalog = Forge.catalog()
    check(obj(p.talents) && Object.keys(p.talents).every(k => /^(?:0|[1-9]\d?)$/.test(k)
      && catalog.talents[k] && int(p.talents[k], 1, catalog.talents[k].max))
      && ids(p.relics, catalog.relics.length-1), '天赋与遗物')
    check(obj(p.bought) && Object.entries(p.bought).every(([k, v]) => {
      const m = /^([1-9]|[1-4]\d|50)-(atk|def|potion|key|bluekey|rerolls|energy)$/.exec(k)
      return m && int(v,1,1e6) && +m[1] <= r.high && Number(m[1]) % 5 === 0
    }), '商店')
    // 不信任派生属性。用和换装、升级相同的计算重新生成一次。
    p.towerSeed = r.seed
    Forge.refresh(p)
    check(core() && stats(p.amp), '战斗属性')
  }
  function legacy(m,r) {
    check(Legacy.validate(m,r),'营地成长')
    if(globalThis.Rebuild)check(Rebuild.validate(m,r),'营地重建')
    if(r.pins!==undefined)check(Atlas.validPins(r),'地图路标')
    check(optional(r.world,v=>int(v,1,2))&&optional(r.cycle,v=>int(v,0,5))
      && optional(r.ending,v=>int(v,0,3)&&r.high>=30&&r.rooms[30].rung&&!r.rooms[30].objects.some(o=>o.kind==='boss'))
      && optional(r.abyss,bool)&&optional(r.cleared,bool)&&(!r.cleared||r.high===50&&r.rooms[50].rung&&!r.rooms[50].objects.some(o=>o.kind==='boss'))
      && (r.high>30?!!r.abyss&&r.ending!=null:!r.abyss)&&(r.ending==null||r.result===null||r.result.j===r.ending)
      && optional(r.verdictDue,bool)&&optional(r.coreDue,v=>bool(v)&&(!v||r.f%10===5))
      && optional(r.rescueDue,v=>int(v,0,5)&&r.rescued.includes(v))
      && optional(r.lastStand,v=>str(v,512))&&optional(r.lightLog,t=>['count','blocked','reflected'].every(k=>int(t[k],0,1e9)))
      && optional(r.forgeDebt,v=>int(v,0,2))&&optional(r.double,o=>obj(o)&&Object.entries(o).every(([k,n])=>{const [f,x,y]=k.split('-').map(Number);return int(n,1,2)&&k===f+'-'+x+'-'+y&&r.rooms[f]?.objects.some(t=>t.kind==='chest'&&t.x===x&&t.y===y)})), '远征旅程')
    if(r.debrief!==undefined)check(Debrief.valid(r),'远征战报')
    check(Explore.validateTreasures(r),'珍宝')
    check(r.bells===Object.values(r.rooms).filter(t=>t.rung).length && Object.keys(r.rooms).filter(i=>i<=30&&i%2===1&&!r.rooms[i].objects.some(o=>o.kind==='event')).length===r.vows[0]+r.vows[1]
      && r.memories===Object.keys(r.rooms).filter(i=>i%2===1&&!r.rooms[i].objects.some(o=>o.kind==='event')).length,'训练点')
    if (r.boon!==undefined) check(fields(r.boon,['id','left'])&&int(r.boon.id,0,5)&&int(r.boon.left,1,5)&&r.p.base.oracle===1,'星兆')
    if(r.rites?.length)check(r.rites.every(id=>Rites.list(m)[id].open),'试炼')
    if (r.fresh) {
      check(!r.result && r.high===1 && !r.walked && !r.p.kills && !r.rooms[1].rung
        && !r.imprintDue && !r.p.pending, '待启程状态')
    }
    if (r.imprintDue) {
      // 命印是强制选择。确认至少还有一个可操作的选项，避免损坏存档锁死弹窗。
      const held=r.imprints||[]
      check(r.f%5===1 && !r.result && r.rooms[r.f].rung && held.length<6
        && Imprints.choices(r).some(t=>!held.includes(t.id)
          && r.p.base.capacity+(t.base.capacity||0)>=3), '命印选择')
    }
  }
  function rooms(r) {
    check(obj(r.rooms) && Object.keys(r.rooms).length === r.high && coords(r), '楼层')
    for (let i = 1; i <= r.high; i++) {
      const room = r.rooms[i], ref = Tower.reference(r.seed, i, r.p, room)
      check(obj(room) && room.name === ref.name && coords(room.start)
        && pos(room.start) === pos(ref.start) && optional(room.rung, bool)
        && Explore.validate(room,ref,r)
        && list(room.objects, ref.objects.length), '第 ' + i + ' 层地图')
      const original = new Map(ref.objects.map(o => [pos(o), o]))
      const present = new Set()
      for (const o of room.objects) {
        check(coords(o) && fields(o, ['kind','x','y','id','roll','invader','guarded','mimic']), '格子')
        const key = pos(o), base = original.get(key)
        check(base && base.kind === o.kind && base.id === o.id && !present.has(key)
          && base.mimic===o.mimic && base.invader===o.invader && base.guarded===o.guarded
          && (o.roll === undefined || (o.kind === 'chest' && int(o.roll, 0, 2048))), '格子内容')
        present.add(key)
      }
      const has = k => room.objects.some(o => o.kind === k)
      check(has('up') && (i === 1 || has('down')) && ['shop','smith','oracle'].every(k=>has(k)===ref.objects.some(t=>t.kind===k))
        && has('bell') === !room.rung && (i === r.high || (room.rung && !has('boss'))), '阶梯与镇魂钟')
    }
    const live = r.rooms[r.f]
    check(live.grid[r.y][r.x] === '.' && !live.objects.some(o =>
      pos(o) === pos(r) && !['up','down','shop','smith','oracle','potion','vault'].includes(o.kind)), '骑士位置')
    if (r.unread != null) {
      check(int(r.unread, 0, 9) && r.f === (r.unread + 1) * 5 && !r.result
        && !live.objects.some(o => o.kind === 'boss'), '首领手记')
    }
  }
  function parse(raw) {
    check(typeof raw === 'string' && raw.length > 0 && raw.length <= 2e6, '文件大小')
    const d = JSON.parse(raw, checkedValue)
    check(obj(d) && (d.v === 1 || d.v === 2) && obj(d.run), '版本')
    const r = d.run
    check(seed(r.seed) && int(r.high, 1, 50) && int(r.f, 1, r.high)
      && num(r.minutes) && int(r.walked) && int(r.lvlRoll)
      && optional(r.read, bool) && optional(r.fresh, bool), '远征')
    variant(r)
    if (r.result !== null) result(r.result)
    check(list(r.vows, 2, 2) && r.vows.every(n => int(n, 0, 30))
      && list(r.messages, 60) && r.messages.every(a => list(a, 2, 2) && int(a[0], 0, r.high) && str(a[1], 512))
      && list(r.notes, 64) && r.notes.every(a => list(a, 3, 3) && int(a[0], 0, r.high)
        && str(a[1]) && str(a[2], 8192)), '远征日志')
    if (d.opts !== undefined) {
      check(obj(d.opts) && Object.entries(d.opts).every(([k, v]) =>
        k === 'music' || k === 'sfx' ? num(v, 0, 1) : bool(v)), '设置')
    }
    meta(d.meta)
    if(d.v===1){
      const p=r.p,m=d.meta
      check(m.legacy?.v!==2&&obj(p)&&int(p.kills,0,512)&&int(p.embers,0,1e5)&&int(p.lv,1,512)&&int(p.difficulty,0,2),'旧版进度')
      check(Object.keys(r.rooms).length===r.high,'旧版地图')
      for(let i=1;i<=r.high;i++)check(JSON.stringify(Tower.classic(r.seed,i).grid)===JSON.stringify(r.rooms[i]?.grid),'旧版地图')
      check(Legacy.validate(m),'旧版档案')
      if(!r.result&&!r.fresh){
        const l=m.legacy,n=Object.values(r.rooms).filter(t=>t.rung===true).length,q=Math.min(15,r.vows[0]+r.vows[1])
        l.kills+=p.kills;l.bells+=n;l.memories+=q;l.points+=n+q;l.floors+=r.high-1
        l.best=m.best=Math.max(m.best,r.high);l.bosses+=Math.floor((r.high-1)/5)
        m.embers+=p.embers
        if(r.walked||n||p.kills){
          m.trips++
          m.history.unshift({reason:'旧版回营',j:null,seed:r.seed,path:r.path||0,mode:r.mode||'normal',points:0,high:r.high,kills:p.kills,score:p.embers,difficulty:p.difficulty,minutes:Math.round(r.minutes)})
          m.history.length=Math.min(20,m.history.length)
        }
      }
      check(Legacy.validate(m),'旧档折算')
      return d
    }
    check(d.meta.legacy?.v===2,'成长记录')
    player(r.p, r)
    rooms(r)
    legacy(d.meta,r)
    return d
  }
  return Object.freeze({ parse })
})()
