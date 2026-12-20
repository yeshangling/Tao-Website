// 烬塔 · 长夜余火   战斗、构筑与远征经济
// 所有抽取均以调用方提供的位置种子独立计算。预估和实际战斗共用 resolve。
(() => {
  'use strict'
  const { min, max, floor, ceil } = Math
  const clamp = (v, lo, hi) => min(hi, max(lo, v))
  function shuffled(items, seed) {
    let h = 2166136261
    for (const c of String(seed)) h = Math.imul(h ^ c.codePointAt(0), 16777619)
    const out = items.slice()
    for (let i = out.length - 1; i > 0; i--) {
      let n = h += 0x6D2B79F5
      n = Math.imul(n ^ n >>> 15, n | 1)
      n ^= n + Math.imul(n ^ n >>> 7, n | 61)
      const j = floor((((n ^ n >>> 14) >>> 0) / 4294967296) * (i + 1))
      ;[out[i], out[j]] = [out[j], out[i]]
    }
    return out
  }

  const campDefs = [
    ['vigor', '余烬暖炉', '初始生命与上限 +24', [4, 15, 35, 70, 120]],
    ['forge', '磨剑石', '初始攻击 +1', [6, 18, 44, 90, 150]],
    ['armor', '淬甲池', '初始防御 +1', [8, 23, 54, 110, 170]],
    ['well', '星辉之井', '初始能量与上限 +1', [24, 90]],
    ['purse', '渡鸦行会', '初始金币 +18', [10, 32, 85]],
    ['dice', '织命纺车', '初始重抽 +1', [12, 36, 80, 150]],
    ['key', '锁匠工坊', '初始黄钥匙、蓝钥匙各 +1', [20, 60, 120]],
    ['tincture', '药草园', '每瓶药水多回复 10 生命', [14, 48, 110]]
  ]
  function newMeta() { return { embers: 0, upgrades: {} } }
  function camp(m) {
    return campDefs.map(([id, name, desc, prices]) => {
      const level = m.upgrades[id] || 0
      return { id, name, desc, level, max: prices.length, cost: prices[level] || 0 }
    })
  }
  function upgrade(m, id) {
    const t = camp(m).find(c => c.id === id)
    if (!t || !t.cost || m.embers < t.cost) return false
    m.embers -= t.cost
    m.upgrades[id] = t.level + 1
    return true
  }

  // 浏览器脚本先载入 evolution.js，Node 回归可直接 require combat.js。
  if (!globalThis.Evolution && typeof module !== 'undefined' && module.exports) require('./evolution.js')
  const E = globalThis.Evolution
  const slots = E.slots
  const item = (p,slot) => E.item(p,slot)
  const gear = p => slots.map((_,i)=>item(p,i)).filter(Boolean)
  function validId(id, list) {
    return (typeof id === 'number' || (typeof id === 'string' && /^\d+$/.test(id)))
      && Number.isInteger(+id) && +id >= 0 && +id < list.length
  }
  // 所有可叠加天赋的文本给出每一级的增幅。
  const talentDefs = [
    ['灼痕', '赤焰', 3, '每击附加 3 点火伤', { fire: 3 }],
    ['破晓', '赤焰', 3, '每场第一击额外造成 12 点伤害', { first: 12 }],
    ['磨锋', '赤焰', 4, '攻击 +3', { atk: 3 }],
    ['雪幕', '铁壁', 3, '每场首次受伤时减免 12 点', { guard: 12 }],
    ['百炼', '铁壁', 4, '防御 +2', { def: 2 }],
    ['寒流', '铁壁', 3, '每击附加 3 点冰伤', { ice: 3 }],
    ['逆棘', '荆棘', 3, '敌人每次出手，反刺 7 点', { thorn: 7 }],
    ['回春', '荆棘', 3, '获胜后回复 3 点生命', { drain: 3 }],
    ['深根', '荆棘', 3, '当前生命和生命上限各 +60', { maxHp: 60 }],
    ['讨价', '流金', 3, '商店底价减 4 金，最多减到四折，再算贵宾折扣', { discount: 4 }],
    ['悬赏', '流金', 3, '每胜一场多得 3 金', { gold: 3 }],
    ['拾遗', '流金', 2, '每持有 1 把蓝钥匙，防御 +1，最多算 4 把', { keyguard: 1 }],
    ['电弧', '星雷', 3, '每击附加 3 点雷伤', { bolt: 3 }],
    ['引星', '星雷', 3, '除平斩外，每击额外造成 7 点伤害', { spark: 7 }],
    ['蓄势', '星雷', 2, '当前能量和能量上限各 +1，攻击 +2', { capacity: 1, atk: 2 }],
    ['苦艾', '远行', 3, '每瓶药水多回复 24 点生命', { herb: 24 }],
    ['登峰', '远行', 3, '每次升级多回复 30 点生命', { blessing: 30 }],
    ['屠龙', '远行', 3, '迎战精锐或首领时，攻防各 +6', { elite: 6, boss: 6 }],
    ['穿云', '破阵', 3, '攻击无视敌人 4 点防御', { shred: 4 }],
    ['残月', '破阵', 3, '敌人生命不超过一半时，每击额外造成 12 点伤害', { finishing: 12 }],
    ['坚忍', '破阵', 2, '每次少受 2 点伤害，法术也算', { stable: 2 }],
    // 21–26 战技专精。平斩与战技各有合适的敌人。
    ['素刃', '剑诀', 3, '用平斩时，攻防各 +3', { plain: 3 }],
    ['火上浇油', '剑诀', 3, '炽刃第一击的火伤再加攻击力的 45%', { blaze: 45 }],
    ['折光', '剑诀', 3, '镜盾反弹比例提高 50 个百分点，再反弹 8 点', { mirror: 1 }],
    ['雷池', '剑诀', 3, '落雷每一击的雷伤再加攻击力的 10%', { thunder: 10 }],
    ['寸劲', '剑诀', 2, '平斩从第 3 击起，每击额外造成 28 点伤害', { focus: 28 }],
    ['熄灯', '剑诀', 2, '战技恰好耗尽能量时，本场攻防各 +6', { lastSpark: 6 }],
    // 27–32 风险与资源
    ['逆风', '余烬', 3, '开战时生命不超过一半，攻防各 +5', { resolve: 5 }],
    ['薪火', '余烬', 2, '这趟远征每攒 25 余烬，每击多造成 2 点伤害，最多 +14', { ash: 2 }],
    ['引燃', '余烬', 3, '从第一轮起，每轮火伤增加 4 点，最多叠 5 轮', { scorch: 4 }],
    ['余温', '余烬', 2, '开战时生命不超过一半，获胜后回复 18 点生命', { rekindle: 18 }],
    ['孤注', '余烬', 2, '开战时身上不到 50 金，攻防各 +5', { lean: 5 }],
    ['熔铸', '余烬', 2, '每穿一件高级或更好的装备，攻击 +1，反刺 +2', { temper: 1 }],
    // 33–38 战斗节奏
    ['钟摆', '时轮', 3, '奇数轮冰伤 +8，偶数轮每次少受 4 点伤害', { swing: 1 }],
    ['深雪', '时轮', 2, '第 3 轮起，每次少受 6 点伤害', { frost: 6 }],
    ['返照', '时轮', 2, '满血开战时，首击附加相当于攻击力 35% 的火伤', { dawn: 35 }],
    ['停摆', '时轮', 1, '使敌人在第 4 轮无法反击', { pause: 1 }],
    ['破阵曲', '时轮', 2, '每 3 轮附加相当于攻击力 40% 的雷伤', { chime: 40 }],
    ['满弦', '时轮', 2, '开战时能量已满，攻防各 +5', { charged: 5 }],
    // 39–47 针对怪物、钥匙、混搭和队形的构筑
    ['恶兆猎手', '逐猎', 3, '遇到带词缀的敌人，攻防各 +6', { hunter: 6 }],
    ['引路人', '逐猎', 2, '黄、蓝钥匙每凑成 1 对，攻防各 +2，最多算 3 对', { pair: 2 }],
    ['追迹', '逐猎', 2, '命中元素弱点时，每击追加 10 点伤害', { exploit: 10 }],
    ['断势', '逐猎', 2, '你受到的先攻伤害和连击第二击的伤害各减 16 点', { parry: 16 }],
    ['整装', '逐猎', 2, '四个部位都有装备时，攻防各 +5', { hybrid: 5 }],
    ['拆甲', '逐猎', 3, '从第一轮起，物理攻击每轮多穿透 3 点防御，最多叠 5 轮', { sundering: 3 }],
    ['天平', '流金', 2, '开战时有 100 金或更多，每次少受 3 点伤害', { rent: 3 }],
    ['掷骰', '流金', 2, '每剩 1 次天赋重抽，首击多造成 9 点伤害，最多算 5 次', { luck: 9 }],
    ['凛冬', '铁壁', 2, '每击附加相当于防御力 8% 的冰伤', { chill: 8 }]
  ]
  const relicDefs = [
    ['余烬灯芯', '赤焰', '每击附加 4 点火伤', { fire: 4 }],
    ['斜阳怀表', '赤焰', '每场第一击额外造成 18 点伤害', { first: 18 }],
    ['赤晶棱镜', '赤焰', '每捡一颗赤晶，攻击额外 +1', { red: 1 }],
    ['冰原铃兰', '铁壁', '每击附加 4 点冰伤', { ice: 4 }],
    ['裂痕盾徽', '铁壁', '每场首次受伤时减免 18 点', { guard: 18 }],
    ['守夜之誓', '铁壁', '防御 +3', { def: 3 }],
    ['眠龙种子', '荆棘', '敌人每次出手，反刺 8 点', { thorn: 8 }],
    ['绿枝圣杯', '荆棘', '获胜后回复 4 点生命', { drain: 4 }],
    ['缚心藤', '荆棘', '当前生命和生命上限各 +80', { maxHp: 80 }],
    ['渡鸦的秤', '流金', '每捡一堆金币，多得 20 金', { purse: 20 }],
    ['无字契约', '流金', '商店底价减 6 金，最多减到四折，再算贵宾折扣', { discount: 6 }],
    ['褪色王印', '流金', '每持有 20 金，攻击 +1，最多 +8', { hoard: 1 }],
    ['陨星碎片', '星雷', '每击附加 4 点雷伤', { bolt: 4 }],
    ['星河罗盘', '星雷', '用平斩获胜，多回复 1 点能量', { recover: 1 }],
    ['青鸟之羽', '星雷', '除平斩外，每击额外造成 8 点伤害', { spark: 8 }],
    ['琥珀药瓶', '远行', '每瓶药水多回复 32 点生命', { herb: 32 }],
    ['旧日王冠', '远行', '迎战首领时，攻防各 +8', { boss: 8 }],
    ['漂泊者勋章', '远行', '每次升级多回复 40 点生命', { blessing: 40 }],
    ['龙牙碎片', '破阵', '攻击无视敌人 5 点防御', { shred: 5 }],
    ['哑音海螺', '破阵', '每次少受 2 点伤害，法术也算', { stable: 2 }],
    ['逆行沙漏', '破阵', '敌人生命不超过一半时，每击额外造成 16 点伤害', { finishing: 16 }],
    ['古树年轮', '荆棘', '开战时生命不超过一半，攻防各 +6', { resolve: 6 }],
    ['白银星轨', '星雷', '当前能量和能量上限各 +2', { capacity: 2 }],
    ['双生烛炬', '赤焰', '攻击 +4', { atk: 4 }],
    ['旧铜剑鞘', '剑诀', '用平斩时，攻防各 +4', { plain: 4 }],
    ['火蜥蜴皮', '剑诀', '炽刃第一击的火伤再加攻击力的 60%', { blaze: 60 }],
    ['碎镜之眼', '剑诀', '镜盾多挡一次敌袭，第二次也能反弹', { twinMirror: 1 }],
    ['雷神指骨', '剑诀', '落雷的麻痹效果延长 1 轮', { longStun: 1 }],
    ['不灭灯油', '余烬', '开战时生命不超过一半，获胜后回复 24 点生命', { rekindle: 24 }],
    ['火葬银币', '余烬', '开战时身上不到 50 金，攻防各 +7', { lean: 7 }],
    ['焦痕铁砧', '余烬', '每穿一件高级或更好的装备，攻击 +1，反刺 +2', { temper: 1 }],
    ['焚信匣', '余烬', '从第一轮起，每轮火伤增加 3 点，最多叠 5 轮', { scorch: 3 }],
    ['冬夜摆锤', '时轮', '奇数轮冰伤 +8，偶数轮每次少受 4 点伤害', { swing: 1 }],
    ['第十三响', '时轮', '每 3 轮附加相当于攻击力 60% 的雷伤', { chime: 60 }],
    ['夜行人的弦', '时轮', '开战时能量已满，攻防各 +7', { charged: 7 }],
    ['猎犬牙印', '逐猎', '遇到带词缀的敌人，攻防各 +8', { hunter: 8 }],
    ['日月钥环', '逐猎', '黄、蓝钥匙每凑成 1 对，攻防各 +3，最多算 3 对', { pair: 3 }],
    ['王庭猎鹰', '逐猎', '命中元素弱点时，每击追加 14 点伤害', { exploit: 14 }],
    ['百衲斗篷', '逐猎', '四个部位都有装备时，攻防各 +6', { hybrid: 6 }],
    ['极地琉璃', '铁壁', '每击附加相当于防御力 10% 的冰伤', { chill: 10 }],
    ['血债契约','血契','开启后先扣当前生命的 12%，这部分损失无法格挡或反弹。本场攻击 +25%。',{bloodDebt:1}],
    ['无尽剑匣','剑诀','用平斩时，每轮多砍一剑，造成当轮物理伤害的 45%。敌人不会因此多反击一次。',{bladeCase:45}],
    ['黑市账本','流金','最多可透支 120 金。到手的金币先还债。每到一个新楼层，欠款加收 8% 利息，向上取整。',{ledger:1}],
    ['不熄炉心','赤焰','每击附加 8 点火伤。每造成 4 次火伤就引爆一次，追加相当于攻击力 90% 的火伤。与赤日套装分开计数。',{emberCore:90,fire:8}],
    ['逆转沙漏','时轮','每场第一次受到致命伤时，自动回到战前重打一次。重打时攻击 +15%，受到的伤害减少 20%。只结算第二次。',{rewind:1}],
    ['荆棘王座','荆棘','敌人每次出手，反刺 8 点。反伤时追加攻击力的 12% 和常驻元素伤害的 40%。可与荆棘套装叠加。',{thorn:8,thornSeat:40}],
    ['弃甲之誓','破阵','防御归零，原防御的 70% 转为攻击。每场必定闪过敌人的第 1、4、7… 次攻击。',{unarm:70}],
    ['饥饿魔剑','余烬','每胜一场，魔剑吞下一个灵魂，你回复 6 点生命。每吞下 2 个灵魂，攻击 +1，最多 +35。不能喝普通药水。',{hunger:1,drain:6}]
  ]
  const combos = [
    ['晨星烈焰', [0,1], '首击再附加 16 点火伤', { flare: 16 }],
    ['冻土', [3,5], '免疫每场第 2 次敌袭，先攻也计入次数', { frozen: 1 }],
    ['棘泪', [6,7], '反刺 +6，获胜后多回复 3 点生命', { thorn: 6, drain: 3 }],
    ['满载而归', [10,11], '每持有一把黄钥匙，攻击 +1，最多 +6', { yellow: 1 }],
    ['星落如雨', [12,13], '除平斩外，每击额外附加 7 点雷伤', { storm: 7 }],
    ['百草行囊', [15,16], '当前生命和生命上限各 +60，药水回复 +16', { maxHp: 60, herb: 16 }],
    ['止戈', [18,19], '敌人生命不超过一半时，每击额外造成 18 点伤害', { finishing: 18 }],
    ['绝境反击', [4,6,20], '开战时生命不超过一半，攻防各 +10', { resolve: 10 }],
    ['三色极光', [0,5,12], '每击火、冰、雷伤各 +5', { fire: 5, ice: 5, bolt: 5 }],
    ['龙墓守望', [2,17], '迎战首领时，攻防各再加 6 点', { boss: 6 }],
    ['渡鸦夜市', [9,10], '每胜一场多得 3 金，商店底价再减 3 金', { gold: 3, discount: 3 }],
    ['蓄雷之眼', [14,12], '用平斩获胜，多回复 1 点能量', { recover: 1 }],
    ['葬火之歌', [0,'r0'], '每击火伤 +5', { fire: 5 }],
    ['冰湖回声', [5,'r3'], '每击冰伤 +5', { ice: 5 }],
    ['常青之冠', [8,'r8'], '获胜后回复 5 点生命', { drain: 5 }],
    ['黄金黎明', [2,'r11'], '每持有 20 金，攻击 +1，最多 +8', { hoard: 1 }],
    ['落星天幕', [12,'r12'], '每击雷伤 +5', { bolt: 5 }],
    ['征途', [17,'r16'], '迎战首领时，每击额外造成 20 点伤害', { execution: 20 }],
    ['一剑长明', [21,25], '用平斩时，攻防各 +4。从第 3 击起，每击额外造成 12 点伤害', { plain: 4, focus: 12 }],
    ['落日熔金', [22,0], '炽刃第一击的火伤再加攻击力的 60%', { blaze: 60 }],
    ['千面棱镜', [23,6], '镜盾多挡 1 次，反刺 +6', { twinMirror: 1, thorn: 6 }],
    ['雷暴中心', [24,12], '落雷每一击的雷伤再加攻击力的 15%', { thunder: 15 }],
    ['长虹贯月', [26,13], '战技恰好耗尽能量时，攻防再各 +7', { lastSpark: 7 }],
    ['死灰复燃', [27,30], '开战时生命不超过一半，攻防各 +6，获胜后再回复 12 点生命', { resolve: 6, rekindle: 12 }],
    ['一城灯火', [28,8], '当前生命和生命上限各 +48。这趟远征每攒 25 余烬，每击多造成 1 点伤害，最多 +7', { maxHp: 48, ash: 1 }],
    ['山火燎原', [29,0], '从首轮起，每轮火伤再加 2 点，最多叠 5 轮', { scorch: 2 }],
    ['倾囊相授', [31,9], '商店底价减 5 金。开战时身上不到 50 金，攻防各 +6', { lean: 6, discount: 5 }],
    ['炉心不熄', [32,4], '每穿一件高级或更好的装备，攻击再 +1，反刺再 +2', { temper: 1 }],
    ['永冻时刻', [33,5], '每击冰伤 +5。从第 3 轮起，每次少受 3 点伤害', { ice: 5, frost: 3 }],
    ['岁暮', [34,36], '防御 +2，敌人在第 5 轮也无法反击', { pause5: 1, def: 2 }],
    ['晨钟暮鼓', [35,1], '满血开战时，首击再附加相当于攻击力 50% 的火伤', { dawn: 50 }],
    ['风雷齐鸣', [37,24], '每 3 轮附加相当于攻击力 50% 的雷伤', { chime: 50 }],
    ['张弓待月', [38,14], '开战时能量已满，攻防各再加 6 点', { charged: 6 }],
    ['点名追缉', [39,17], '遇到带词缀的敌人，攻防各 +4。迎战精锐或首领时，攻防另加 4 点', { hunter: 4, elite: 4, boss: 4 }],
    ['双锁同心', [40,11], '黄、蓝钥匙每凑成 1 对，攻防再各 +2，最多算 3 对', { pair: 2 }],
    ['辨色', [41,18], '命中元素弱点时，每击再追加 12 点伤害', { exploit: 12 }],
    ['以退为进', [42,3], '你受到的先攻伤害和连击第二击的伤害各再减 20 点', { parry: 20 }],
    ['披坚执锐', [43,2], '四个部位都有装备时，攻防再各 +5', { hybrid: 5 }],
    ['千层剥落', [44,19], '从首轮起，每轮再穿透 3 点防御，最多叠 5 轮', { sundering: 3 }],
    ['富甲一方', [45,10], '开战时有 100 金或更多，每次再少受 3 点伤害', { rent: 3 }],
    ['孤骰', [46,1], '每剩 1 次天赋重抽，首击再多造成 8 点伤害，最多算 5 次', { luck: 8 }],
    ['冰铸壁垒', [47,4], '每击再附加相当于防御力 8% 的冰伤', { chill: 8 }],
    ['归鞘', [21,'r24'], '用平斩时，攻防再各 +4', { plain: 4 }],
    ['双重倒影', [23,'r26'], '镜盾反弹比例再提高 50 个百分点，另反弹 8 点', { mirror: 1 }],
    ['不夜天', [27,'r28'], '开战时生命不超过一半，攻防各 +8', { resolve: 8 }],
    ['时间的背面', [37,'r33'], '敌人每 3 轮有一轮无法反击（第 3、6、9 轮等）', { hush: 1 }],
    ['狩猎季', [39,'r35'], '遇到带词缀的敌人，攻防再各 +8', { hunter: 8 }],
    ['三剑成诗', [21,22,24], '每击附加 8 点火伤和 8 点雷伤', { fire: 8, bolt: 8 }]
  ]
  const unlocked = (p, ids) => ids.every(id => typeof id === 'number' ? p.talents[id] : p.relics.includes(+id.slice(1)))
  const links = combos.map(([name, ids, desc],id)=>{
    const members = ids.map(i=>typeof i === 'number'
      ? {type:'talent',id:i,name:talentDefs[i][0]}
      : {type:'relic',id:+i.slice(1),name:relicDefs[+i.slice(1)][0]})
    return {id,name,desc,members,need:members.map(m=>m.name).join(' + ')}
  })
  function synergies(p) {
    return links.map(t=>({...t,active:unlocked(p,combos[t.id][1])}))
  }
  function catalog() {
    const blank = {talents:{},relics:[]}
    return { talents:talentDefs.map((_,id)=>talent(blank,id)),
      relics:relicDefs.map((_,id)=>relic(id)), synergies:synergies(blank) }
  }
  function talent(p,id) {
    const [name, school, max, desc] = talentDefs[id]
    return { id, name, school, max, desc, level: p.talents[id] || 0 }
  }
  function talents(p) { return Object.keys(p.talents).map(i => talent(p, +i)) }
  function levelChoices(p,seed) {
    const pool = talentDefs.map((_,i) => talent(p,i)).filter(t => t.level < t.max)
    // 隔级留出一个连携位，优先提供能立即点亮现有构筑的选项。
    const offers = shuffled(pool, seed + '-level')
    const ready = new Map()
    for (const [name, ids] of combos) {
      const missing = ids.filter(id => typeof id === 'number' ? !p.talents[id] : !p.relics.includes(+id.slice(1)))
      if (missing.length !== 1 || typeof missing[0] !== 'number') continue
      const k = missing[0]
      if (!ready.has(k)) ready.set(k, [])
      ready.get(k).push(name)
    }
    if (p.lv%2===0) {
      const i = offers.findIndex(t=>ready.has(t.id))
      if (i>2) [offers[2],offers[i]] = [offers[i],offers[2]]
    }
    return offers.slice(0,3).map(t=>({...t,links:ready.get(t.id)||[]}))
  }
  function learn(p,id) {
    if (!validId(id, talentDefs)) return false
    id = Number(id)
    if (!p.pending || p.talents[id] >= talentDefs[id][2]) return false
    p.talents[id] = (p.talents[id] || 0) + 1
    p.pending--
    refresh(p)
    return true
  }
  function relic(id) {
    const [name,school,desc] = relicDefs[id]
    return { id,name,school,desc,core:id>=40 }
  }
  function coreChoices(p,seed,n=3) {
    const pool=relicDefs.map((_,i)=>i).slice(40).filter(i=>!p.relics.includes(i))
    return shuffled(pool,seed+'-core').slice(0,clamp(n,0,pool.length)).map(relic)
  }
  function vault(p,seed) {
    const id = shuffled(relicDefs.slice(0,40).map((_,i) => i).filter(i => !p.relics.includes(i)), seed + '-vault')[0]
    return id === undefined ? null : relic(id)
  }
  function collect(p,id) {
    if (!validId(id, relicDefs)) return false
    id = Number(id)
    if (p.relics.includes(id)) return false
    p.relics.push(id)
    refresh(p)
    return true
  }
  function relics(p) { return p.relics.map(relic) }

  function newPlayer(m = newMeta(), difficulty = 1) {
    const u = m.upgrades || {}
    const base = {
      maxHp: 320 + 24 * (u.vigor || 0), atk: 18 + (u.forge || 0), def: 10 + (u.armor || 0),
      capacity: 5 + (u.well || 0), herb: 10 * (u.tincture || 0)
    }
    const p = { base, hp: base.maxHp, maxHp: base.maxHp, amp: {}, atk: 0, def: 0, lv: 1, xp: 0,
      gold: 12 + 18 * (u.purse || 0), key: u.key || 0, bluekey: u.key || 0, energy: base.capacity - 2,
      maxEnergy: base.capacity, embers: 0, kills: 0, rerolls: 2 + (u.dice || 0), pending: 0,
      difficulty: clamp(+difficulty,0,2), equipmentVersion:2, gear: [null,null,null,null], bag: {}, talents: {}, relics: [], bought: {}, towerSeed:'' }
    refresh(p)
    return p
  }
  function refresh(p) {
    const a = {...p.base}
    const add = (obj, multiplier = 1) => {
      for (const k in obj) a[k] = (a[k] || 0) + obj[k] * multiplier
    }
    for (const id in p.talents) add(talentDefs[id][4], p.talents[id])
    for (const id of p.relics) add(relicDefs[id][3])
    for (const [,ids,,buff] of combos) if (unlocked(p, ids)) add(buff)
    const {advanced,total} = E.apply(p,add)
    if (a.temper) add({atk:advanced*a.temper,thorn:advanced*a.temper*2})
    if (a.hybrid && total===4) add({atk:a.hybrid,def:a.hybrid})
    if (a.pair) {
      const keys = a.pair * min(3,p.key,p.bluekey)
      add({atk:keys,def:keys})
    }
    if(a.raven){
      const trade=min(8,floor(p.gold/60))
      add({atk:trade,def:trade})
    }
    p.atk = max(1, a.atk + (a.hoard || 0) * min(8, floor(p.gold / 20)) + (a.yellow || 0) * min(6,p.key))
    p.def = max(0, a.def + (a.keyguard || 0) * min(4,p.bluekey))
    if(a.ravenTrade)p.def+=min(24,floor(p.gold/80))
    if(a.unarm){p.atk+=ceil(p.def*a.unarm/100);p.def=0}
    if(a.hunger)p.atk+=min(35,floor((a.souls||0)/2))
    if(a.ravenTrade&&a.ravenLeft>0)p.atk+=min(45,a.ravenAtk||0)
    p.hp = p.hp === 0 ? 0 : clamp(p.hp + a.maxHp - p.maxHp, 1, a.maxHp)
    p.maxHp = a.maxHp
    p.energy = clamp(p.energy + a.capacity - p.maxEnergy, 0, a.capacity)
    p.maxEnergy = a.capacity
    p.amp = a
  }
  function need(p) { return 6 + floor((p.lv - 1) * 0.7) }
  const wallet=p=>p.gold+(p.amp.ledger?max(0,120-(p.base.debt||0)):0)
  const canPotion=p=>!p.amp.hunger
  function pay(p,cost){
    if(!Number.isSafeInteger(cost)||cost<0||cost>wallet(p))return false
    if(!cost)return true
    if(cost>p.gold)p.base.debt=(p.base.debt||0)+cost-p.gold
    p.gold=max(0,p.gold-cost)
    if(p.amp.ravenTrade){
      p.base.ravenAtk=min(45,(p.base.ravenAtk||0)+cost)
      p.base.ravenLeft=3
    }
    refresh(p)
    return true
  }
  function interest(p,f){
    if(!p.amp.ledger||!Number.isInteger(f)||f<1||f>50||f<=(p.base.ledgerFloor||0))return 0
    p.base.ledgerFloor=f
    const n=ceil((p.base.debt||0)*8/100)
    if(n)p.base.debt+=n
    refresh(p)
    return n
  }
  function grant(p,delta) {
    if(delta.gold>0){
      const repaid=min(delta.gold,p.base.debt||0)
      if(repaid)p.base.debt-=repaid
      p.gold+=delta.gold-repaid
    }else if(delta.gold<0)pay(p,min(p.gold,-delta.gold))
    for (const k of ['key','bluekey','xp','embers','rerolls']) if (delta[k]) p[k] = max(0,p[k]+delta[k])
    for (const k of ['atk','def','maxHp']) if (delta[k]) p.base[k] = max(k === 'def' ? 0 : 1,p.base[k]+delta[k])
    while (p.xp >= need(p)) {
      p.xp -= need(p)
      p.lv++
      p.pending++
      p.base.atk++
      p.base.def++
      p.base.maxHp += 12
      p.hp += 15 + (p.amp.blessing || 0)
    }
    if (p.hp > 0) p.hp = max(1,p.hp + (delta.hp || 0))
    p.energy += delta.energy || 0
    refresh(p)
  }
  function loot(p,kind,f) {
    switch (kind) {
      case 'gold': return { gold: 9 + 2 * floor((f-1) / 10) + (p.amp.purse || 0) }
      case 'potion': return { hp: 50 + 5 * floor(f / 4) + p.amp.herb }
      case 'atk': return { atk: 2 + (p.amp.red || 0) }
      case 'def': return { def: 1 }
      case 'key': return { key: 1 }
      case 'bluekey': return { bluekey: 1 }
      default: return {}
    }
  }
  const goods = { gold:'金币', hp:'生命', atk:'攻击', def:'防御', key:'黄钥匙', bluekey:'蓝钥匙', energy:'能量', rerolls:'重抽' }
  function pickupText(p,kind,f=1) {
    if(kind==='potion'&&!canPotion(p))return '魔剑拒绝药剂'
    const delta = loot(p,kind,f)
    return Object.entries(delta).map(([k,v]) => goods[k] + ' +' + v).join('　')
  }
  function pickup(p,kind,f=1) {
    if(kind==='potion'&&!canPotion(p))return '魔剑拒绝药剂'
    if (kind === 'potion' && p.hp === p.maxHp) return ''
    const before = p.hp
    const msg = pickupText(p,kind,f)
    grant(p,loot(p,kind,f))
    return kind === 'potion' ? '生命 +' + (p.hp - before) : msg
  }
  function shop(p,f,seed) {
    // 每个商人对每种商品单独记账，折扣与贵宾优惠都不会改变以后涨价的基数。
    const available = [
      ['atk','赤晶',36+f,12,{atk:2}], ['def','碧晶',34+f,10,loot(p,'def',f)],
      ['potion','绯红药剂',16+floor(f/3),7,loot(p,'potion',f)],
      ['key','黄钥匙',10,4,{key:1}], ['bluekey','蓝钥匙',16,6,{bluekey:1}],
      ['rerolls','命运骰子',18,7,{rerolls:1}], ['energy','星屑饮',14,7,{energy:3}]
    ]
    return available.map(([id,name,base,step,delta])=>{
      const count=Number(p.bought[f+'-'+id]||0)
      const price=n=>ceil((max(ceil(base*.4),base-(p.amp.discount||0))+step*n)*(p.base.vip?7:10)/10)
      const locked=id==='potion'&&!canPotion(p)
      return {id,name,count,step,cost:price(count),nextCost:price(count+1),delta,sold:locked,sale:false,
        desc:locked?'魔剑拒绝普通药剂':Object.entries(delta).map(([k,v])=>goods[k]+' +'+v).join('　')}
    })
  }
  function buy(p,f,seed,id) {
    const row = shop(p,f,seed).find(r => r.id === id)
    if (!row || row.sold || (id === 'potion' && p.hp === p.maxHp)
      || (id === 'energy' && p.energy === p.maxEnergy)|| !pay(p,row.cost)) return false
    p.bought[f+'-'+id] = row.count+1
    grant(p,row.delta)
    return true
  }

  // 区域怪物保持相同的轮廓，但换用不同机制。
  const forms = [
    [24, 13, 3, 4], [27, 14, 4, 5], [38, 16, 6, 6], [43, 19, 5, 7],
    [48, 18, 7, 8], [56, 21, 8, 9], [61, 21, 10, 11], [72, 24, 12, 14]
  ]
  const regions = [
    [
      ['苔团','plain','火','墓砖上的姓还在，名字已经让它啃掉了。'],
      ['暮翼蝠','ambush','雷','它总比钟声早一息振翅。'],
      ['白骨哨兵','bone','火','他守了七年井口。肋骨间那张回城票，一直没用上。'],
      ['赤耳地精','rage','冰','一把金币滚进苔藓里。它只捡了一颗纽扣，拿袖口擦了又擦。'],
      ['雾灯幽灵','hex','雷','回廊里，灯闪了三下。矿工困在井下时也这样求救。'],
      ['棘腹蛛','venom','火','网上的露珠里，困着好几个清晨。'],
      ['盲眼祷师','ritual','冰','每念完一句，他就侧耳等一等。石室里只有水滴声。'],
      ['枯藤重骑','armor','雷','盾上缠了几圈老藤。藤下露出半个队徽，你在营地的旧旗上见过。']
    ],
    [
      ['余焰胶质','burn','冰','它爬过红砂，身后留下一道发亮的黑玻璃。'],
      ['灰烬飞狐','ambush','冰','吊桥底下那一窝小狐狸，全靠它从灰里嗅出的火星取暖。'],
      ['铜骨卫兵','revenge','雷','铜丝穿过碎骨，把工匠重新缝在一起。'],
      ['炉心小鬼','double','冰','交班铃响了七年。接班的还没来。'],
      ['煤烟魅影','venom','雷','烟囱里有人跟着你喘气。你屏住呼吸，那边也停了。'],
      ['钢丝织母','armor','火','它把断链抽成细丝，在深坑上织了座桥。桥是黏的。'],
      ['淬火祭司','hex','冰','炉里每烧掉一封信，他都要念一遍收件人的名字。'],
      ['赤铜督军','rage','雷','他松开手。烧化的旗杆还粘在掌心。']
    ],
    [
      ['星屑软泥','venom','火','软泥深处漂着一座倒悬的宫殿。'],
      ['夜幕翼兽','double','雷','头一回振翅，廊里的灯灭了一半。再一回，脚下只剩星光。'],
      ['玉骨近卫','ambush','火','你才踩上第一块地砖，冰凉的指骨就搭上了肩。'],
      ['夺星侍童','burn','冰','他偷了一颗星，换来永远过不完的七岁。'],
      ['褪色星使','ritual','火','他在庭院里一遍遍地报着星名。轮到自己，就没了声。'],
      ['银线织女','revenge','雷','王室家谱上，谁跟谁是一家人，全看她怎么落针。'],
      ['寂月术士','hex','冰','他撕去书中最后一页。那里写着月落的时辰。'],
      ['长夜禁军','eclipse','雷','面甲的缝里透出一线白昼。他抬手，把它捂住了。']
    ]
  ]
  const lords = [
    ['雾林鹿灵','antler','火','信一旦送不到，林子里就多一条岔路，鹿角上就多一个杈。'],
    ['千骸之王','crown','雷','王陵里响起一千副牙齿磕碰的声音。它们在替国王开口。'],
    ['熔炉巨像','furnace','冰','炉门上那枚掌印很小。留下它的人，踮起脚才够得到门闩。'],
    ['焚城炎魔','inferno','冰','城门早烧穿了。仔细听，火里那声嘶喊是「快跑」。'],
    ['坠星天使','fallen','火','天使拢紧翅膀，生怕再落一片羽毛。山下已经有整条街熄了灯。'],
    ['蚀日黑龙','dragon','雷','它环抱最后一轮太阳，像一个怕冷的孩子。'],
    ['溺誓之王','undertow','雷','他曾发誓永守海堤。如今潮水把他托上了王座。'],
    ['烬海领主','caldera','冰','那片海从未干涸。只是水变成了熔化的铁。'],
    ['覆翼圣使','choir','火','她用双翼接住坠星。羽下的城从此没有晨光。'],
    ['永夜之主','abyss','雷','每当钟响，他就拨回一刻。你的灯，是最后一处不肯倒流的光。']
  ]
  const deepNames=[
    ['溺灯藻','死潮蝠','沉钟卫','拾骨客','失舟者','缚潮蛛','誓词司祭','铁锚卫长'],
    ['流火团','赤月蝠','焦骨卫','焚砂客','黑烟侍','熔线蛛','暮火先知','碎炉将军'],
    ['碎星萤','无光翼','折羽卫','摘星童','夺光灵','织夜蛛','盲眼圣徒','白翼禁卫'],
    ['余夜萤','哑钟翼','遗骨卫','盗梦童','失名者','荒时蛛','停钟术士','无冕近卫']
  ]
  const deepRules=['每 3 轮，敌人的反击多造成 30 点潮伤。','从第 2 轮起，敌人每击附加 20 点火伤。','你的第一击物理伤害降低 25%。','敌人生命不超过一半时，反击额外无视你 10% 的防御。']
  function trait(type,power) {
    const traits = {
      plain: ['缓行','通常你先出手。它没倒下，才会还手。'],
      ambush: ['先攻','开战时，它会抢先攻击 1 次。'],
      bone: ['骨甲','你的第一击物理伤害减半。'],
      rage: ['狂怒','每次反击后攻击增加 ' + power + ' 点。'],
      hex: ['咒火','反击固定造成 ' + power * 3 + ' 点法术伤害，无视防御。'],
      venom: ['毒丝','反击附带毒伤。从第一轮起，每轮毒伤增加 ' + power + ' 点。'],
      ritual: ['献祭','偶数轮反击附加 ' + power * 5 + ' 点法术伤害。'],
      armor: ['铁幕','受到的物理伤害减少 25%。'],
      burn: ['灼烧','每次反击追加 ' + power * 2 + ' 点火伤。'],
      double: ['连袭','偶数轮反击 2 次。'],
      revenge: ['血誓','敌人生命不超过一半时，反击追加 ' + power * 3 + ' 点伤害。'],
      eclipse: ['暗蚀','反击无视 20% 防御，每 3 轮多反击 1 次。'],
      antler: ['荆角','每次反击追加 ' + power + ' 点伤害。首领生命不超过一半时，增至 ' + power * 2 + ' 点。'],
      crown: ['万骨归一','开场抢先出手。每 3 轮，反击额外造成 ' + power * 4 + ' 点伤害。'],
      furnace: ['钢铁之躯','受到的物理伤害减少 25%。每 3 轮，反击额外造成 ' + power * 4 + ' 点火伤。'],
      inferno: ['沸血','每次反击后攻击增加 ' + power + ' 点，最多增加 ' + power * 5 + ' 点。'],
      fallen: ['折翼','每次反击追加 ' + power + ' 点伤害。首领生命不超过一半时，偶数轮反击 2 次。'],
      dragon: ['日蚀','黑龙先攻，每 3 轮反击两次。生命降到一半后，每击追加 ' + power * 2 + ' 点暗伤。战前可选对策。生命只剩四分之一时，最后的钟声响起。'],
      undertow:['沉船钟','开场抢先出手。每 3 轮，反击无视你 20% 的防御。'],
      caldera:['熔星雨','反击伤害每轮增加 '+power+' 点，最多增加 '+power*4+' 点。每 4 轮重新计算。'],
      choir:['逆羽','偶数轮反击两次。第二击是法术，造成 '+power*5+' 点伤害。'],
      abyss:['长夜倒悬','开场抢先出手。每 3 轮反击 2 次。生命不超过一半时，反击追加 '+power*2+' 点暗伤。']
    }
    return traits[type]
  }
  // 同层同种敌人共享印记。按塔种和楼层固定，不随进出房间或行动次序变化。
  const marks = [
    ['tithe','征金','你每持有 40 金，敌人攻击 +2，最多 +10。'],
    ['locks','锁魂','你每持有 1 把钥匙，敌人防御 +3。黄、蓝钥匙合计最多 +12。'],
    ['hollow','空鸣','你的能量每少 1 点，敌人攻击 +2，最多 +10。'],
    ['scent','嗜血','开战时你的生命超过一半，敌人攻击 +8，否则攻击 −4。'],
    ['shell','石肤','前 2 轮敌人受到的物理伤害减 35%。'],
    ['ground','绝缘','免疫落雷的麻痹，受到的雷伤减半。'],
    ['seal','禁咒','你选平斩以外的战技时，敌人每次出手多造成 $ 点伤害。'],
    ['frost','寒甲','敌人首次出手追加 $ 点冰伤。用炽刃可解除。'],
    ['hunt','追魂','开战时你的能量不足 2 点，敌人就会先攻。原本能先攻的敌人改为攻击 +6。'],
    ['mist','烟幕','你第一击的火、冰、雷伤害减半。'],
    ['pierce','碎甲','敌人每次出手，额外无视你 12% 的防御。'],
    ['fury','急袭','第 3 轮起，敌人每次出手追加 $ 点伤害。']
  ]
  function mark(p,f,id,kind,power,type) {
    if (kind==='boss' || f<3) return null
    const tier = floor((f-1)/10)
    let h = 2166136261
    for (const c of (p.towerSeed || '0') + '/' + f + '/' + id + '/' + kind) h = Math.imul(h^c.charCodeAt(0),16777619)
    h = Math.imul(h ^ h>>>16,0x7feb352d)
    h = (h ^ h>>>15)>>>0
    if (kind!=='elite' && h%100 >= [10,22,34][p.difficulty] + tier*10) return null
    // 咒火是固定法伤，不能生成只改攻击或穿甲的空词缀。
    const candidates = type==='hex' ? marks.filter(([k])=>!['tithe','hollow','scent','pierce'].includes(k)) : marks
    const [key,name,desc] = candidates[floor(h/100)%candidates.length]
    return {id:key,name,desc:desc.replace('$',String(power*2))}
  }
  function enemy(p,f,id=0,kind='enemy',invader=0,mimic=false) {
    f = clamp(floor(f),1,50)
    // 乱入怪完整沿用来源层的形态、词缀与强度。战绩只归入本次交战所在楼层。
    if(kind==='enemy' && Number.isInteger(invader) && invader>f && invader<=30) {
      const guest=enemy(p,invader,id,kind)
      return {...guest,floor:f,invader,name:'异焰·'+guest.name,tag:'乱入 · '+guest.tag,
        desc:'来自第 '+invader+' 层，守着宝石。可先绕过它，等变强再回来。'+guest.desc}
    }
    const deep=floor((f-31)/5)
    const x = f<=30 ? f-1 : 29+(f-30)*.36, zone = min(2,floor(x / 10)), boss = kind === 'boss', elite = kind === 'elite'
    id = boss ? floor((f-1) / 5) : elite ? 7 : clamp(+id,0,7)
    let [name,type,weak,lore] = boss ? lords[id] : regions[deep>=0 ? (f<=40?1:2) : zone][id]
    if(!boss&&deep>=0)name=deepNames[deep][id]
    if(mimic&&!boss){name='伪宝箱';type='ambush';weak='火';lore='锁孔里，藏着一只眨动的眼睛。'}
    const [hp,atk,def,coins] = boss ? [140, 30, 9, 45] : forms[id]
    const diff = p.difficulty
    const power = max(1, floor((2.2 + .21 * x + .5*zone) * [.75,1,1.18][diff]))
    const [tag,desc] = trait(type,power)
    const affix = mark(p,f,id,kind,power,type)
    // 11F、21F 有明显的区域台阶。后半区要求同时发展防御和输出。
    const growth = 1 + .3*x + [0.002,.004,.0043][diff]*x*x + zone*[.25,.5,.6][diff]
    const pressure = floor(x*[3.30,3.92,4.33][diff] + x*x*[.008,.022,.020][diff]) + zone*[1,2,2][diff]
    const hardness = floor(x*[2.55,3.31,3.66][diff] + x*x*[.004,.011,.009][diff]) + zone*[0,1,1][diff]
    const e = {
      id, kind, floor:f, name: elite ? '精锐·' + name : name, type, tag, desc, lore, weak, power, affix,
      hp: ceil(hp * growth * (elite ? 1.15 : 1) * [.92,1.22,1.48][diff]),
      atk: max(1, atk + pressure + [-2,x?2:0,6][diff] + (elite ? 3 : 0)),
      def: max(0, def + hardness + [-1,0,1][diff] + (elite ? 2 : 0)),
      gold: (elite ? coins * 2 : coins) + zone * 2 + (p.amp.gold || 0) + (affix ? 3 : 0),
      xp: boss ? 5 : elite ? 3 : id >= 5 ? 2 : 1,
      embers: boss ? 6 : elite ? 3 : 1
    }
    if (affix) {
      e.tag += ' · ' + affix.name
      e.desc += ' ' + affix.name + '，' + affix.desc
      switch(affix.id) {
        case 'tithe': e.atk += min(10,2*floor(p.gold/40)); break
        case 'locks': e.def += min(12,3*(p.key+p.bluekey)); break
        case 'hollow': e.atk += min(10,2*(p.maxEnergy-p.energy)); break
        case 'scent': e.atk += p.hp*2>p.maxHp ? 8 : -4; break
        case 'hunt': if (type==='ambush' && p.energy<2) e.atk+=6; break
      }
    }
    globalThis.Balance?.scale?.(p,e)
    if(f===1&&id===7&&p.base.rank>=2)e.desc=e.desc.replace('回营升到训练二阶，再来闯关。','攒够 3 点能量，用落雷打它的弱点。')
    if(f===2&&id===6&&p.base.rank>=3)e.desc=e.desc.replace('回营升到训练三阶，留 3 点能量用落雷。','留 3 点能量用落雷，前两轮它就没法反击。')
    if(type==='dragon'){
      const a=p.amp
      const aid=[a.helpSmith?'铁匠挡下 60 点伤害':'',a.helpYan?'赤砚替你挡一次致命伤':'',
        a.helpLetter?'阿翎的信让你战后回复 2 点能量':'',a.helpHomes?'居民点灯造成 '+clamp(a.helpHomes,1,12)*18+' 点伤害':''].filter(Boolean)
      if(aid.length)e.desc+=' 终钟援助 · '+aid.join('，')+'。'
    }
    const cycle=f>=3?clamp(p.base.cycle||0,0,5):0
    if(cycle){
      e.hp=ceil(e.hp*(100+5*cycle)/100)
      e.atk=ceil(e.atk*(100+3*cycle)/100)
      e.desc+=' 轮回 '+cycle+' 层，生命 +'+5*cycle+'%，攻击 +'+3*cycle+'%。'
    }
    if(deep>=0){
      e.hp=ceil(e.hp*(1+.014*(f-30)))
      e.deep=deep
      e.desc+=' '+deepRules[deep]
      e.gold+=5+deep*2
      if(boss)e.embers+=6
    }
    if(mimic&&!boss){e.mimic=true;e.gold+=35+f*2;e.desc+=' 守着 '+(35+f*2)+' 金额外战利品。'}
    return e
  }
  // 可在首领战前主动唤醒蚀相。保持原本的反击机制，独立预估两套战损。
  function eclipse(e) {
    if(e.kind!=='boss')return e
    return {...e,name:'蚀相·'+e.name,hp:ceil(e.hp*1.32),
      atk:e.atk+5+floor(e.floor*.42),def:e.def+ceil(e.floor*.24),embers:e.embers+12,awakened:true}
  }
  const skills = [
    { id:0, name:'平斩', desc:'不耗能，获胜后回复 1 点能量。', cost:0 },
    { id:1, name:'炽刃', desc:'第一击物理伤害翻倍，另加相当于攻击力 120% 的火伤。第 2、3 轮各附加攻击力 30% 的火伤。', cost:2 },
    { id:2, name:'镜盾', desc:'挡住敌人的第一击，反弹一半伤害。先攻也能挡。', cost:1 },
    { id:3, name:'落雷', desc:'每击附加相当于攻击力 35% 的雷伤。前 2 轮敌人无法反击，但仍能先攻。', cost:3 }
  ]

  const damageTypes = {
    phys:'物理', fire:'火', ice:'冰', bolt:'雷', extra:'追伤', reflect:'反伤'
  }
  function breakdown(r) {
    const parts = r.parts || r
    return Object.keys(damageTypes).filter(k => parts[k] > 0).map(k => damageTypes[k] + ' ' + parts[k]).join(' · ')
  }

  function strategies(p,e) {
    if(e?.type!=='dragon')return []
    return [
      {id:0,name:'迎击',desc:'不用额外消耗能量或装备技能。黑龙半血后，每击多造成 '+e.power*2+' 点伤害。'},
      {id:1,name:'燃灯',desc:'额外消耗 2 点能量。黑龙半血后不再连击，也不会追加暗伤。'},
      {id:2,name:'封印',desc:'黑龙半血时，打断当轮反击，免去后续暗伤。按盔、坠、刃、靴的顺序，让首个就绪但未开启的主动技进入冷却。'}
    ]
  }
  // The fatal source names the contact that actually landed. A passive
  // defence or a dormant half-health ability is not an attacking move.
  function deathSource(e,n,early,follow,half,strategy,affix) {
    if(early)return '先攻'
    if(follow)return e.type==='choir'?'逆羽·第二击':'连击·第二击'
    if(affix)return e.affix.name
    if(e.deep===0&&n%3===0)return '沉潮'
    if(e.deep===1&&n>=2)return '熔痕'
    if(e.deep===3&&half)return '终夜'
    const type=e.type
    const active=['hex','venom','burn','rage','inferno','antler','fallen','caldera','eclipse'].includes(type)
      ||(type==='ritual'&&n%2===0)||(['undertow','crown','furnace'].includes(type)&&n%3===0)
      ||(half&&!strategy&&['revenge','dragon','abyss'].includes(type))
    return active?trait(type,e.power)[0]:'反击'
  }
  function resolve(p,e,skill,record,mask,strategy=0,rewound=false,stand=false) {
    skill = Number(skill)
    const move = skills[skill], a = p.amp
    const act = E.selected(p,mask)
    const r = { skill,ok:false,reason:'',loss:0,heal:0,after:p.hp,maxHp:p.maxHp,lv:p.lv,rounds:0,energy:p.energy,gold:e.gold,xp:e.xp,embers:e.embers,log:[],active:act?.names||[] }
    r.parts = {phys:0, fire:0, ice:0, bolt:0, extra:0, reflect:0}
    r.returnLight={count:0,blocked:0,reflected:0}
    r.phase=null
    r.rescue=''
    r.rewound=rewound
    r.summary=''
    if (!move || p.hp <= 0) { r.reason = move ? '生命不足' : '未知技能'; return r }
    if (!act) { r.reason='装备技能尚未就绪'; return r }
    const dragon=e.type==='dragon'
    strategy=dragon ? Number(strategy) : 0
    const anchor=p.gear.findIndex((g,i)=>g?.tier>=2&&!g.cd&&!(mask&(1<<i)))
    if(![0,1,2].includes(strategy)){r.reason='未知应对';return r}
    if(strategy===2&&anchor<0){r.reason='需保留一件就绪装备';return r}
    const blood=act.blood?ceil(p.hp*.12):0
    if(blood>=p.hp){r.reason='生命不足';return r}
    if(stand&&p.energy<move.cost+(strategy===1?2:0))return null
    r.blood=blood
    r.strategy=strategy
    if (act.gold) r.gold=r.gold*3+12
    if (a.ravenGold)r.gold+=max(5,ceil(r.gold*a.ravenGold/100))
    const markId = e.affix && e.affix.id
    const wounded = p.hp*2 <= p.maxHp
    const bonus = ((e.kind === 'elite' ? a.elite : e.kind === 'boss' ? a.boss : 0) || 0)
      + (wounded ? a.resolve || 0 : 0)
      + (markId ? a.hunter || 0 : 0)
      + (p.gold < 50 ? a.lean || 0 : 0)
      + (p.energy === p.maxEnergy ? a.charged || 0 : 0)
      + (!skill ? a.plain || 0 : p.energy===move.cost ? a.lastSpark || 0 : 0)
    const atk = ceil(max(1,p.atk + bonus)*(act.dawn?1.25:1)*(act.blood?1.25:1)*(rewound?1.15:1))
    const def = a.unarm?0:max(0,p.def + bonus), type = e.type, power = e.power
    const element = (n,k) => e.weak === k ? ceil(n * 1.5) : n
    const bolt = (a.bolt || 0) + (skill ? a.storm || 0 : 0) + (skill === 3 ? ceil(atk * (35+(a.thunder||0))/100) : 0)
    const ice = (a.ice || 0) + ceil(def*(a.chill||0)/100)
    const fixed = (skill ? a.spark || 0 : 0) + (e.kind === 'boss' ? (a.execution || 0) : 0)
      + (a.ash || 0)*min(7,floor(p.embers/25))
    const ambush = !act.blink && (['ambush','crown','dragon','undertow','abyss'].includes(type) || (markId==='hunt' && p.energy<2))
    const meteor=a.meteor&&a.lastSkill&&a.lastSkill!==skill+1?ceil(atk*a.meteor/100):0
    const echo=a.briarEcho||a.thornSeat
    const mirrors = skill===2 ? 1 + (a.twinMirror || 0) : 0
    const stun = skill===3 && markId!=='ground' ? 2+(a.longStun||0) : 0
    const reduction = (a.stable || 0) + (p.gold>=100 ? a.rent || 0 : 0)
    const armor = type === 'armor' || type === 'furnace'
    let hp = e.hp, reactions = 0, rage = 0, guarded = false, returnLight = !!a.returnLight
    let frozen=0,freezeReady=!!a.nightFreeze,fireStacks=0,spare=0,repair=0,yan=false,letter=0
    const allies=[]
    const rescue=name=>{allies.push(name);r.rescue=allies.join(' · ')}
    // Forecasts retain their full theoretical cost. A last stand ends at
    // contact, but must keep simulating when a sword cannot pierce armour.
    const repeats=stand?new Set():null
    let fatal=null
    let stalled = 0
    for (let n = 1; hp > 0 && (stand||n <= e.hp*6+6); n++) {
      const notes = [], before = hp
      const dealt = {phys:0, fire:0, ice:0, bolt:0, extra:0, reflect:0}
      // 各伤害分项只算实际扣除的生命，末击溢出不计入战报。
      const inflict = (key, raw) => {
        const effective = min(hp, raw)
        hp -= effective
        dealt[key] += effective
        r.parts[key] += effective
      }
      let counter = n===1?blood:0,early=0,earlyReflect=0,replied=false,replyReflect=0,blade=0,followHit=0,followReflect=0
      if(n===1&&rewound)notes.push('逆转沙漏')
      if(n===1&&blood)notes.push('血契 −'+blood)
      const dragonPhase=()=>{
        if(!dragon||fatal||hp*2>e.hp)return
        if(!r.phase){
          const plan=strategies(p,e)[strategy]
          if(strategy===2)spare=1<<anchor
          r.phase={round:n,name:plan.name,desc:strategy===2?E.item(p,anchor).active.name+' 进入冷却':plan.desc}
          notes.push('日蚀 · '+plan.name)
          if(strategy===2)notes.push(r.phase.desc)
        }
        if(hp*4>e.hp||r.bell)return
        r.bell=n
        notes.push('最后钟声')
        if(a.helpSmith){repair=60;rescue('铁匠修复')}
        if(a.helpLetter){letter=2;rescue('阿翎来信')}
        if(a.helpHomes&&hp>0){
          const lamps=clamp(a.helpHomes,1,12)
          inflict('extra',lamps*18)
          rescue('居民点灯 ×'+lamps)
        }
        if(r.rescue)notes.push(r.rescue)
      }
      const retaliate = (early=false,follow=false) => {
        if(frozen&&!early){frozen--;notes.push('冻结');return}
        if(!early)replied=true
        reactions++
        const half = hp * 2 <= e.hp
        const penetration = (type === 'eclipse'||(type==='undertow'&&n%3===0) ? 20 : 0) + (markId==='pierce' ? 12 : 0)+(e.deep===3&&half?10:0)
        let incoming = max(0, e.atk + rage - floor(def*(100-penetration)/100))
        switch (type) {
          case 'rage': rage += power; break
          case 'inferno': rage = min(power * 5, rage + power); break
          case 'hex': incoming = power * 3; break
          case 'venom': incoming += power * n; break
          case 'ritual': if (!(n % 2)) incoming += power * 5; break
          case 'burn': incoming += power * 2; break
          case 'revenge': if (half) incoming += power * 3; break
          case 'antler': incoming += power * (half ? 2 : 1); break
          case 'furnace': case 'crown': if (!(n % 3)) incoming += power * 4; break
          case 'fallen': incoming += power; break
          case 'dragon': case 'abyss': if (half&&!strategy) incoming += power * 2; break
          case 'caldera': incoming+=power*(1+(n-1)%4);break
          case 'choir': if(follow)incoming=power*5;break
        }
        if(e.deep===0&&!(n%3)){incoming+=30;notes.push('沉潮')}
        if(e.deep===1&&n>=2){incoming+=20;notes.push('熔痕')}
        if(e.deep===3&&half)notes.push('终夜')
        const marked=(markId==='seal' && skill) || (markId==='frost' && skill!==1 && reactions===1)
          || (markId==='fury' && n>=3)
        if (marked) {
          incoming += power * 2
          notes.push(e.affix.name)
        }
        if (early) notes.push('先攻')
        const raw=incoming,target=hp
        let reflected = (a.thorn || 0)+ceil(p.def*(a.briar||0)/100)
        if (act.reflect && reactions<=4) {
          reflected += incoming
          notes.push('折祸')
        }
        if(a.unarm&&(reactions-1)%3===0){
          incoming=0
          notes.push('闪避')
        } else if (reactions <= mirrors) {
          reflected += ceil(incoming * (1+(a.mirror||0)) / 2) + (a.mirror||0)*8
          incoming = 0
          notes.push('镜返')
        } else if (act.aegis && reactions<=mirrors+3) {
          incoming = 0
          notes.push('圣壁')
        } else if (a.frozen && reactions === 2) {
          incoming = 0
          notes.push('免疫')
        }
        incoming = max(0,incoming - reduction - (n>=3 ? a.frost||0 : 0)
          - (!(n%2) ? (a.swing||0)*4 : 0) - (early||follow ? a.parry||0 : 0))
        if (incoming > 0 && !guarded && a.guard) {
          guarded = true
          incoming = max(0,incoming - a.guard)
          notes.push('格挡')
        }
        if(repair&&incoming){const saved=min(repair,incoming);incoming-=saved;repair-=saved}
        if(rewound)incoming=floor(incoming*.8)
        if(freezeReady&&raw>0&&incoming===0){
          freezeReady=false
          frozen=e.floor>=30?1:a.nightFreeze
          notes.push('冰封')
        }
        // 回光在镜盾、圣壁与常规格挡之后结算。零伤害不会消耗本场次数。
        inflict('reflect',reflected)
        if (incoming > 0 && returnLight) {
          returnLight = false
          r.returnLight={count:1,blocked:incoming,reflected:min(hp,incoming)}
          inflict('reflect',incoming)
          incoming = 0
          notes.push('回光免疫')
        }
        if(incoming>0&&dragon&&r.bell&&a.helpYan&&!yan&&p.hp>r.loss+counter&&p.hp<=r.loss+counter+incoming){
          yan=true;incoming=0;rescue('赤砚挡刀');notes.push('赤砚挡刀')
        }
        if (a.thorn||a.briar) notes.push('反刺')
        if(target>hp&&echo&&hp>0){
          const scale=((a.briarEcho||0)+(a.thornSeat||0))/100
          const direct=(a.briarEcho?25:0)+(a.thornSeat?12:0)
          inflict('fire',element(ceil((a.fire||0)*scale),'火'))
          inflict('ice',element(ceil(ice*scale),'冰'))
          inflict('bolt',floor(element(ceil((a.bolt||0)*scale),'雷')*(markId==='ground'?.5:1)))
          inflict('extra',ceil(atk*direct/100))
          notes.push(a.briarEcho?'倒影':'荆棘王座')
        }
        if(!early)replyReflect+=target-hp
        if(stand&&incoming>=p.hp-r.loss-counter){
          const hpBefore=p.hp-r.loss-counter
          const kind=early?'early':follow?'follow':'reply'
          const source=deathSource(e,n,early,follow,half,strategy,marked)
          const desc='第 '+n+' 回合，'+e.name+'的'+source+'造成 '+incoming+' 点伤害，生命 '+hpBefore+' → 0。'
          fatal={round:n,kind,source,damage:hpBefore,raw:incoming,hpBefore,enemyHp:hp,desc}
          incoming=hpBefore
          notes.push('致命 · '+source)
        }
        if(follow){followHit=incoming;followReflect=target-hp}
        counter += incoming
      }
      if (ambush && n === 1) {
        retaliate(true);early=counter-blood;earlyReflect=before-hp
        dragonPhase()
      }
      if (hp > 0&&!fatal) {
        const first = n === 1
        const physical = act.pierce && n<=4 ? atk : max(0, atk-max(0,e.def-(a.shred||0)-(a.sundering||0)*min(5,n)))
        let phys = physical * (skill === 1 && first ? 2 : 1)
        if (act.wind && n<=3) phys*=2
        if (armor) phys = floor(phys * .75)
        if (type === 'bone' && first) phys = floor(phys / 2)
        if (markId==='shell' && n<=2) phys = floor(phys*.65)
        if(e.deep===2&&first){phys=floor(phys*.75);notes.push('暗羽')}
        const fire = (a.fire || 0) + (a.scorch||0)*min(n,5)
          + (skill===1 && n>=2 && n<=3 ? ceil(atk*.30) : 0)
          + (act.flame ? ceil(atk*55/100) : 0) + ceil(atk*(a.sunFire||0)/100)
          + (first ? (a.flare || 0)
          + (p.hp===p.maxHp ? ceil(atk*(a.dawn||0)/100) : 0)
          + (skill === 1 ? ceil(atk * (120+(a.blaze||0))/100) : 0) : 0)
        const dampen = markId==='mist' && first ? .5 : 1
        let fireHit = floor(element(fire,'火')*dampen)
        if(fireHit>0){
          fireStacks++
          if(a.sunBurst&&!(fireStacks%3)){fireHit+=element(ceil(atk*a.sunBurst/100),'火');notes.push('焚天')}
          if(a.emberCore&&!(fireStacks%4)){fireHit+=element(ceil(atk*a.emberCore/100),'火');notes.push('炉心引爆')}
        }
        const iceHit = floor(element(ice+(n%2 ? 8*(a.swing||0) : 0),'冰')*dampen)
        const blink = act.blink && n<=3 ? ceil(atk*35/100) : 0
        if(first&&meteor)notes.push('星陨')
        const boltHit = floor(element(bolt+(first?meteor:0)+blink+(!(n%3) ? ceil(atk*(a.chime||0)/100) : 0),'雷')*dampen*(markId==='ground' ? .5 : 1))
        const weakHit = e.weak==='火' ? fireHit : e.weak==='冰' ? iceHit : boltHit
        const extra = fixed + (first ? (a.first||0)+(a.afterglow||0)+(a.luck||0)*min(5,p.rerolls) : 0)
          + (first && act.execute ? ceil(e.hp/4) : 0)
          + (first && act.gold ? min(180,floor(p.gold/2)) : 0)
          + (hp * 2 <= e.hp ? a.finishing || 0 : 0) + (weakHit ? a.exploit||0 : 0)
          + (!skill && n>=3 ? a.focus||0 : 0)
        inflict('phys',phys)
        if(!skill&&a.bladeCase&&hp>0&&phys){
          blade=min(hp,ceil(phys*a.bladeCase/100))
          inflict('phys',blade)
          notes.push('剑匣连斩')
        }
        inflict('fire',fireHit)
        inflict('ice',iceHit)
        inflict('bolt',boltHit)
        inflict('extra',extra)
        if (first && skill) notes.push(move.name)
        if (first && a.afterglow) notes.push('余晖')
        dragonPhase()
        if (hp > 0) {
          if (strategy===2&&r.phase?.round===n)notes.push('封印打断')
          else if (act.phase && !(n%2)) notes.push('踏月')
          else if (n <= stun) notes.push('麻痹')
          else if ((a.pause && n===4) || (a.pause5 && n===5) || (a.hush && !(n%3))) notes.push('时停')
          else {
            retaliate()
            dragonPhase()
            if (!fatal && hp > 0 && !(r.phase&&strategy===1) && !(strategy===2&&r.phase?.round===n) &&
              ((type === 'double' || type==='choir' || (type === 'fallen' && hp * 2 <= e.hp)) && !(n % 2)
              || (type === 'eclipse' || type === 'dragon'||type==='abyss') && !(n % 3))) {
              if(!frozen)notes.push('连击')
              retaliate(false,true)
              dragonPhase()
            }
          }
        }
      }
      r.rounds = n
      r.loss += counter
      r.log.push({ hit:before - hp, counter, hp:max(0,p.hp - r.loss), enemyHp:hp, note:notes.join(' · '),
        opening:n===1&&ambush,early,earlyReflect,blood:n===1?blood:0,reply:replied,replyReflect,blade,follow:followHit,
        ...(dragon&&r.phase?{strategy}:{}),...(stand?{fatal:fatal?.kind||'',followReflect}:{}),...dealt })
      if(stand){
        if(fatal)break
        if(before!==hp||counter>0){repeats.clear();continue}
        // After opening effects expire, every periodic modifier divides 12
        // rounds (or 3 enemy actions). Include unspent guards and growing
        // damage in the signature so quiet turns are not mistaken for a draw.
        if(n<=max(6,stun)||reactions<=max(4,mirrors+3))continue
        if(type==='venom'&&power>0||type==='rage'&&power>0)continue
        const state=[n%12,reactions%3,rage,frozen,freezeReady,guarded,returnLight,repair,yan].join('/')
        if(repeats.has(state))break
        repeats.add(state)
        continue
      }
      stalled = before===hp ? stalled+1 : 0
      if (stalled>=6 && n>6) break
    }
    if(stand){
      if(!hp&&!fatal)return null
      r.defeat=!!fatal
      r.stalemate=!fatal
      r.fatal=fatal
      r.after=p.hp-r.loss
      r.enemyAfter=hp
      r.reason=fatal?'生命不足':'僵局'
      r.summary=fatal?fatal.desc:'双方都无法再造成伤害，战斗陷入僵局。'
      r.gold=r.embers=r.xp=0
      return r
    }
    if (hp > 0) { r.reason = '无法击穿'; r.loss = Infinity; r.after = 0; return r }
    if (r.loss >= p.hp) {
      if(a.rewind&&!rewound&&p.energy>=move.cost)return resolve(p,e,skill,record,mask,strategy,true)
      r.reason = '生命不足'; r.after = 0
    }
    const extraCost=strategy===1?2:0
    if (p.energy < move.cost+extraCost) r.reason = '能量不足'
    if (r.reason) return r
    // 对预估使用同一结算路径。仅复制可能写入的嵌套属性。
    const next = record ? p : { ...p, base: { ...p.base } }
    next.hp -= r.loss
    next.kills++
    const energy = act.energy ? p.maxEnergy : (skill === 0 ? 1 + (a.recover || 0) : -move.cost)-extraCost+(a.starFlow||0)+letter
    next.base.lastSkill=skill+1
    if(a.hunger)next.base.souls=min(70,(a.souls||0)+1)
    if(a.ravenLeft>0){
      next.base.ravenLeft--
      if(!next.base.ravenLeft)next.base.ravenAtk=0
    }
    r.repaid=min(a.debt||0,r.gold)
    const kindling=a.sunBurst&&fireStacks>=3?min(2,floor(fireStacks/3))*ceil(p.maxHp*.022):0
    const restoration = kindling+(a.drain||0)+(wounded ? a.rekindle||0 : 0)+(act.heal ? ceil(p.maxHp*35/100) : 0)
    grant(next, { energy, hp:restoration, gold:r.gold, xp:r.xp, embers:r.embers })
    if (record) E.win(p,mask|spare)
    r.ok = true
    r.after = next.hp
    r.maxHp = next.maxHp
    r.lv = next.lv
    r.heal = next.hp - (r.log.at(-1).hp)
    r.energy = next.energy
    r.summary=[kindling?'焚天回暖':'',rewound?'沙漏逆转':'',r.returnLight.count?'回光抵挡 '+r.returnLight.blocked:'',
      r.repaid?'还债 '+r.repaid+' 金':'',r.rescue].filter(Boolean).join(' · ')
    return r
  }
  const preview = (p,e,skill=0,mask=0,strategy=0) => resolve(p,e,skill,false,mask,strategy)
  const fight = (p,e,skill=0,mask=0,strategy=0) => resolve(p,e,skill,true,mask,strategy)
  // Read-only timeline. A successful or unaffordable move is never eligible
  // for a death scene. The hourglass retries from the same player snapshot.
  function lastStand(p,e,skill=0,mask=0,strategy=0) {
    const first=resolve(p,e,skill,false,mask,strategy,false,true)
    if(!first?.log.length)return null
    if(!first.defeat||!p.amp.rewind)return first
    const retry=resolve(p,e,skill,false,mask,strategy,true,true)
    if(!retry?.log.length)return null
    retry.previous=first
    return retry
  }

  globalThis.Forge = {
    wallet,pay,canPotion,interest,coreChoices,strategies,
    newMeta, camp, upgrade, newPlayer, need, refresh, grant, pickupText, pickup, shop, buy, skills,
    enemy, eclipse, preview, fight, lastStand, breakdown, catalog, talents, synergies, levelChoices, learn, relics, vault, collect, slots,
    gear, item
  }
})()
