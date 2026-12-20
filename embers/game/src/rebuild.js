// 余火长街。救援暂存于远征，灯火、委托和邮袋只认已结算的记录。
globalThis.Rebuild=(()=>{
 'use strict'
 const resources=['wood','iron','cloth']
 const units=['木','铁','布']
 const pack=(wood=0,iron=0,cloth=0)=>({wood,iron,cloth})
 const describe=o=>resources.flatMap((k,i)=>o[k]?[units[i]+' '+o[k]]:[]).join(' · ')
 const projects=[
   ['挡雨的屋檐',1,1,0,'把钉子敲直，挨家补上缺的瓦。','院里六只接雨的盆，总算能还给洗衣铺了。'],
   ['长街的路灯',4,3,1,'接好断了的电线，把路灯一盏盏点亮。','灯一亮，街口卖夜宵的就把摊子往外挪了挪。'],
   ['一人一碗',10,10,5,'每家门口摆张长凳，架一口大锅，给晚归的人留饭。','两排长凳都坐满了。锅边还扣着几只碗，等塔里的人回来。'],
   ['背风的窗',19,23,10,'把风刮落的玻璃嵌回去，拿铜条压严窗缝。','窗上刚蒙了一层雾，就有人伸手画了个大太阳。'],
   ['报时的钟',34,41,17,'拿塔里的旧铜片补好报时的钟。剩下的敲成风铃，挂到各家檐下。','小雀闭上眼，听铃声就知道信该往哪家送。'],
   ['灯市开张',58,72,29,'裁几匹花布，给沿街的灯笼糊上新灯面。','孩子们挤在摊前催着开市。七年来，头一回有人嫌灯点得太迟。']
 ].map(([name,w,i,c,desc,story],id)=>({id,name,cost:pack(w,i,c),desc,story}))
 const stages=['雨漏长街','新瓦初上','沿街点灯','炊烟人家','万窗暖色','铃声相闻','灯火如昼']
 // 按钟的位置安排居民，不以进层或打开面板作为营救成功。
 const residents=[
   [2,'阿榆','小木匠','钟肚里笃笃响了两声。一个小木匠抱着锯子探出头来。\n“街角那棵榆树，还在吗？”','他一见你点头，扛起锯子就跑。“太好了！我爹每年给我量个头，都往树上刻一道呢。”','我比那道杠高出一个头了。往后补屋顶，喊我一声就行。'],
   [6,'温嫂','卖豆浆的','温嫂推着辆歪歪扭扭的小车。车轮缺了几根辐条，锅里的豆浆还冒着热气。\n“我不在，老温准又把盐当糖搁了。”','你用灯绳绑紧松动的辐条。温嫂试着推了几步，锅盖总算不跳了。','左手糖，右手盐。你怎么跟老温一个记性？'],
   [11,'六斤','挑灯人','井架下，一个双目失明的汉子正挨个儿点灯。你停下脚步，他抬起头来。\n“劳驾，往前走几步？我听着脚步声，跟得上。”','他把最后一盏灯挂在你腰带上。“等我回了街上，给你点盏更亮的。”','隔老远就听出是你了。左脚落地啪嗒一声，鞋底开胶了吧？'],
   [16,'阿箬','缝纫师','礼服拖了一地。阿箬捏着两只袖口，比了又比，针尖直抖。\n“婚期都过了。我还能回去吗？”','你蹲下来帮她叠礼服。她瞧见你披风上的铜扣，伸手一摸。“扣眼都豁了。回头我给你锁一遍。”','扣上试试。你一口气跑上三十层，这扣眼也崩不开。'],
   [21,'石青','修钟匠','白胡子的修钟匠卡在两只齿轮之间。\n“别碰分针！托我一把就行。哎，当心你的手。”','你俩摔了个四脚朝天。老人趴在你胸口，听了好一会儿。“嗯，走得还挺准。”','钟轮缺了个齿。你那枚旧纽扣还在吗？借我垫一垫。'],
   [26,'燕子','画灯的孩子','小姑娘举着一盏画满窗户的纸灯，踮起脚往云底下照。\n“我都画上去了，怎么找不着咱们家呢？”','你把她抱上钟台，指了指来时的路。“看见啦！”她用小指头比了比，“咱家的灯才这么大。”','那天你指给我看。今晚你往这儿看，我举高点儿！']
 ].map(([floor,name,role,text,reply,home],id)=>({id,floor,name,role,text,reply,home}))
 function ensure(m){
   if(m.rebuild!==undefined)return m.rebuild
   // 旧版只能从最近的远征记录中认出倒下的次数，不能把主动回营计成阵亡。
   const deaths=Array.isArray(m.history)?m.history.filter(x=>/^倒在/.test(x?.reason)).length:0
   return m.rebuild={v:1,...pack(),stage:0,homes:[],deaths,echoes:Array(25).fill(0),
     track:-1,read:[],claimed:[],replies:[],posted:0,lastBell:false}
 }
 function rescue(m,r){
   if(!r||r.fresh||r.result||r.trial)return null
   const t=residents.find(t=>t.floor===r.f)
   return t&&!m.rebuild?.homes.includes(t.id)&&!r.rescued?.includes(t.id)?t:null
 }
 function help(m,r){
   const t=rescue(m,r)
   if(!t||!r.rooms?.[r.f]?.rung)return null
   ;(r.rescued??=[]).push(t.id)
   return t
 }
 function allies(m,r){
   const b=m.rebuild,done=id=>Number(!!b?.claimed.includes(id))
   return {helpHomes:new Set([...(b?.homes||[]),...(r?.rescued||[])]).size,
     helpSmith:done(4),helpYan:done(0),helpLetter:done(2)}
 }
 function haul(r){
   const stock=pack(r?.bells||0,Math.floor((r?.p?.kills||0)/2),r?.memories||0)
   return {...stock,text:describe(stock)}
 }
 function settle(m,r,win){
   const receipt=r?.legacy?.receipt
   if(!receipt||receipt.unloaded||r.trial||r.result||r.fresh)return null
   const b=ensure(m),load=haul(r),names=[]
   for(const k of resources)b[k]+=load[k]
   if(r.p.hp<=0)b.deaths++
   for(const id of r.rescued||[])if(!b.homes.includes(id)){
     b.homes.push(id);names.push(residents[id].name)
   }
   const seen=new Set()
   for(const [f,title] of r.notes||[]){
     if(f>0&&f<50&&f%2===1&&title===Lore.scene(f).title)seen.add((f-1)/2)
   }
   for(const i of seen)b.echoes[i]++
   const last=r.rooms?.[50]
   if(win&&last&&!last.objects.some(o=>o.kind==='boss'))b.lastBell=true
   b.posted=b.replies.length
   if(load.text)receipt.lines.push('带回材料 · '+load.text)
   if(names.length)receipt.lines.push('居民归来 · '+names.join('、'))
   receipt.unloaded=true
   return {...load,names}
 }
 function status(m){
   const b=ensure(m),next=projects[b.stage]
   return {stage:b.stage,name:stages[b.stage],next,stock:describe(b),can:!!next&&resources.every(k=>b[k]>=next.cost[k])}
 }
 function build(m,id){
   const {next,can}=status(m)
   if(!can||next.id!==id)return null
   const b=m.rebuild
   for(const k of resources)b[k]-=next.cost[k]
   b.stage++
   return next
 }
 // 旧档已经见过长街，即使没做第一项工程也保留原来的门店。
 const closed=m=>m.ruinedCamp===true&&!(m.rebuild?.stage>0)
 const canRestore=m=>closed(m)&&m.trips>0
 function restore(m){
   if(!canRestore(m))return null
   // 首趟提前折返时，赤砚借出缺的木料和铁钉，余料不进库存。
   const b=ensure(m)
   for(const k of resources)b[k]=Math.max(0,b[k]-projects[0].cost[k])
   b.stage=1
   return projects[0]
 }
 // 每位委托人先讲自己的事，再为街坊托付一件事。目标自动记录，回营后亲手交付。
 const tasks=[
   ['第七队的旗','赤砚','敲响 3 座镇魂钟','bells',3,0,2,1,'咱们队出发敲一声钟，收队再敲一声。第三声，得等最后那个人进了门才能敲。','第七面旗挂好了。下回你上塔顶，听我号令。'],
   ['第一张星图','弦月','观象台研究 3 项','studied',3,2,1,0,'星图边上还空着三处。你来观象台陪我认认？有些字写得太小，我得把图举老远。','三颗星一连，正指着咱家。小雀抄了一张，说这回夜里也能送信了。'],
   ['沿途盖戳','小雀','读完 4 次旧时回想','memories',4,2,0,3,'这封信兜了七年，邮戳都蹭没了。你在旧时回想里碰到以前的自己，替我补几个戳呗。','四个戳，同一天，四种笔迹。信先放我包里，你上塔顶时我给你送去。'],
   ['旧物的主人','灯瑶','单次远征收集 4 件遗物','maxVault',4,0,4,2,'我这儿有四张认领条，物主一栏都填了个「我」。这回把东西一块儿带来，咱俩对对字。','还真全是你的。有张条子背面画着你妹妹，辫子翘起来，活像只小鸟。'],
   ['第一炉钢','玄锤','锻出一件高级装备','advanced',1,3,4,0,'当学徒那会儿，师父说我打出一炉好钢就放我出师。来，锤子给你。','火候够了，收锤。等你去打黑龙，也让我抡上两下，省得手生。'],
   ['缺页','白墨','抵达第 11 层','best',11,2,0,4,'名册到第十页就断了。上回我在塔里第十层捡着这一页。第十一层，也劳你去看看。','你刚进门，第十一页就渗出了墨迹。我抄到灯油见了底，搁下笔才觉着手酸。'],
   ['旗杆上的刻痕','赤砚','阿榆归来，累计击败 60 名敌人','kills',60,5,6,2,'阿榆也想上前线。我先给他派了个活儿。你撂倒一个，他就在旗杆上刻一道。回头帮他数数。','整整一圈，刀口比我刻的还齐。剩下半根，他说要留着自己用。'],
   ['一盏照路灯','弦月','六斤归来，长街点亮路灯','stage',2,6,4,2,'六斤问我，北斗七颗星离得有多远。等路灯亮起来，我想借几盏小灯，摆给他摸摸。','六斤摸过一遍，就把北斗摆对了。他问我，北边是不是风吹来的方向。'],
   ['寄到自己家','小雀','温嫂归来，敲响 30 座镇魂钟','bells',30,5,0,6,'温嫂托我寄张食谱。地址倒好找，就在街口。可她要寄给七年前刚学会生火的自己。','食谱寄回来了，添了一行小字。「糖罐往左挪。」我敢打赌是老温写的。'],
   ['婚礼的日子','灯瑶','阿箬归来，长街修好窗户','stage',4,4,6,5,'阿箬托我收的礼服，在柜里搁了七年。等窗子补好，借你家客厅半天，给她铺开裙摆，行吗？','她把礼服改成了两件小披风，还买了包喜糖。孩子们挑了半天，最后一人抓了一把。'],
   ['迟到的铜铃','玄锤','石青归来，两件终极装备或神装','ultimate',2,6,8,2,'我拆坏师父的铜铃，师父开了价。拿两件压箱底的好东西来换，他就教我把声音装回去。','石青一摇铃，我就听出来了。难怪我翻遍那堆铜片也没找着，师父用一颗小石子做了铃舌。'],
   ['一盏灯的住址','白墨','燕子归来，解锁任一结局','wins',1,4,5,7,'燕子在名册上给每家画了扇窗。你要是见着了明天，回来给她画画窗外是什么样。','把这页纸举起来，对着光看。瞧，窗户都亮了。']
 ]
 const partners=[0,2,1,3,4,5]
 function quests(m){
   const b=ensure(m),s=Legacy.status(m)
   return tasks.map(([name,from,desc,key,goal,w,i,c,ask,thanks],id)=>{
     const npc=id%6,now=key==='stage'?b.stage:s[key],need=id>=6?partners[npc]:-1
     const claimed=b.claimed.includes(id),open=id<6||b.claimed.includes(npc),home=need<0||b.homes.includes(need)
     return {id,npc,name,from,desc,ask,thanks,open,claimed,need,home,goal,now:Math.min(now,goal),
       gift:pack(w,i,c),ready:open&&!claimed&&home&&now>=goal}
   })
 }
 function claim(m,id){
   const q=quests(m).find(t=>t.id===id)
   if(!q?.ready)return null
   for(const k of resources)m.rebuild[k]+=q.gift[k]
   m.rebuild.claimed.push(id)
   return q
 }
 const losses=[
   ['先坐着。护膝里这点棉花都压扁了。我给你垫厚点儿，待会儿再试。','又是剑先回来。我去街口接了你好几趟。下回你走前头，成不成？'],
   ['方才这颗星暗了一下。你一进门，它又亮了。','我裁了块纸，刚好能遮住你那颗星。等听见你进门，我再揭。'],
   ['怪了，明明是我先寄的平安信，怎么你倒先到了？','你回来得可真快。我才写了个「见字如面」，一抬头就见着了。'],
   ['这颗纽扣是你的吧？塔里捡的。别揣兜里，拿针线来，我给你缝牢。','最底下那个抽屉，专收你落在塔里的东西。钥匙给你，随时来拿。'],
   ['甲上这几道口子好补。你把胳膊抬起来试试。疼不疼？','站着别动，让我瞧瞧。还好，这几处凹痕都是上回敲出来的。'],
   ['墨还没干，正好把「阵亡」改成「归来」。','往后这本名册不用红墨水了。笔在这儿，你自己签个到。']
 ]
 function voice(m,id,fallback){
   const b=ensure(m),q=quests(m).filter(t=>t.npc===id)
   if(q[1].claimed)return q[1].thanks
   if(q.some(t=>t.ready))return '上回托你的那件事，有眉目了？'
   if(b.deaths&&m.history?.[0]?.reason?.startsWith('倒在'))return losses[id][+(b.deaths>=3)]
   if(q[0].claimed)return q[0].thanks
   if(b.deaths>=3)return losses[id][1]
   return fallback
 }
 const answers=[
   [['给我留面旗','旗边绣你的名字，还是那只歪歪扭扭的小鸟？算了，都绣。'],['等我再练一回','明早带剑来。先吃了饭，别又空着肚子练。']],
   [['带你去看星星','好，我带毯子。眼镜落在你那儿了，劳烦捎上。'],['我来削铅笔','削尖些。今晚有几颗小星，笔头一钝，就点到一块儿去了。']],
   [['收件人写我','签收啦！信封先别扔，我把回家的路画在背面了。'],['寄给明天','投进去了。今天一早，邮筒里多了颗糖。你说算不算回信？']],
   [['替我保管','我给柜门换了把新锁。你来，照老规矩敲门就行。'],['留给阿翎','她说，留给你。你们兄妹俩呀。']],
   [['多打一只碗','就一只？行吧。筷子我可要打两双。'],['教我敲铃','到炉边来。头一课先别敲，听听这声铃能响多久。']],
   [['署上你的名','好。你也签个名，给我作证。'],['别忘了那只猫','名册上添了一行。姓名，咪。职业，捉鼠。']]
 ]
 function letters(m){
   const b=ensure(m),s=Legacy.status(m)
   const data=[
     [true,'赤砚','把钟敲响','一层那口钟后头有个重骑。打不过就回来，别硬扛。敲钟得的那 1 点，正好够你升二阶。'],
     [s.bells>0,'弦月','两点余烬','带 2 点余烬来观象台，我指给你看「炉心余温」在哪儿。点亮它，往后每赢一场就能回点血。'],
     [s.rank>=2,'白墨','旧时回想','我在一层右下角翻到本旧书。书里夹着一张邮票，边上烤焦了。谁家拿面包皮当邮票，你可知道？'],
     [s.best>=3,'玄锤','门外的铁砧','去观象台找弦月，点亮「铁匠的行囊」，我好背上家伙进塔。四层见。锻造得收金币，别忘了带！'],
     [s.best>=5,'灯瑶','一枚羽毛','飞羽在五层。还缺哪件，来珍宝阁翻翻图鉴。六件珍宝各在哪层，我都给你标好了。'],
     [s.wins>0,'小雀','明天寄出','师父说，这封信得等天亮才能寄。我等了七年，今天总算能把这两个字交到你手上了。\n「谢谢。」'],
     [b.deaths>0,'小雀','平安信','我才送到半路，你就从我身边跑过去了。这封「请速回营」还怎么送呀？\n算了，翻过来写。\n「人已平安到家。」'],
     [b.deaths>=3,'阿翎','寄给回来的你','哥，\n第三下敲得那么轻，我还是听见了。你手又抖了吧？\n今晚就在山下睡。有人敲门也别起，等你睡醒，我再敲一遍。\n\n阿翎'],
     [b.stage===6,'长街的街坊','请柬','今晚灯市，酒菜都算街坊的。叫上你妹妹一起来。她要是赶不上，最亮的那盏灯我们给她留着。'],
     [b.lastBell,'阿翎',...Lore.afterglow],
     ...residents.map(t=>[b.homes.includes(t.id),t.name,'报平安 · '+t.role,t.home]),
     ...tasks.slice(0,6).map(([name,from,,,,,,,,thanks],id)=>[b.claimed.includes(id),from,'托你带句话 · '+name,thanks,id]),
     ...answers.map((pair,i)=>{
       const code=b.replies.slice(0,b.posted).find(k=>(k>>1)===i)
       return [code!==undefined,Legacy.npcs[i].name,'回信 · '+pair[code&1][0],pair[code&1][1]]
     })
   ]
   return data.map(([open,from,name,body,question],id)=>({id,open,from,name,body,question,
       read:b.read.includes(id),options:answers[question],reply:b.replies.find(k=>(k>>1)===question)})).filter(t=>t.open).reverse()
 }
 function read(m,id){
   const t=letters(m).find(t=>t.id===id)
   if(!t||t.read)return false
   m.rebuild.read.push(id);return true
 }
 function reply(m,code){
   if(!Number.isInteger(code)||code<0||code>=12)return false
   const t=letters(m).find(t=>t.question===(code>>1))
   if(!t||!t.read||t.reply!==undefined)return false
   m.rebuild.replies.push(code);return true
 }
 function track(m,id){
   if(!Number.isInteger(id)||id< -1||id>3)return false
   ensure(m).track=id
   return true
 }
 function validate(m,r){
   const b=m?.rebuild,keys=['v',...resources,'stage','homes','deaths','echoes','track','read','claimed','replies','posted','lastBell']
   const num=(n,max=1e12,min=0)=>Number.isSafeInteger(n)&&n>=min&&n<=max
   const ids=(list,size)=>Array.isArray(list)&&list.length<=size&&list.every(v=>num(v,size-1))&&new Set(list).size===list.length
   if(!m)return false
   if(r?.rescued!==undefined&&(!ids(r.rescued,residents.length)||r.rescued.some(id=>{
     const f=residents[id].floor
     return r.fresh||r.high<f||!r.rooms?.[f]?.rung
   })))return false
   if(b===undefined)return !r?.rescued?.length
   if(!b||Object.getPrototypeOf(b)!==Object.prototype||!Object.keys(b).every(k=>keys.includes(k))||b.v!==1||
      !resources.every(k=>num(b[k]))||!num(b.deaths)||!num(b.stage,projects.length)||!num(b.track,3,-1)||
      !ids(b.homes,residents.length)||!ids(b.read,28)||!ids(b.claimed,tasks.length)||!ids(b.replies,12)||
      !num(b.posted,b.replies.length)||typeof b.lastBell!=='boolean'||!Array.isArray(b.echoes)||b.echoes.length!==25||
      !b.echoes.every(n=>num(n)))return false
   if(b.claimed.some(id=>id>=6&&(!b.claimed.includes(id-6)||!b.homes.includes(partners[id-6]))))return false
   if(b.replies.some(v=>!b.claimed.includes(v>>1)||!b.read.includes(16+(v>>1)))||
      new Set(b.replies.map(v=>v>>1)).size!==b.replies.length)return false
   return !r?.rescued?.some(id=>b.homes.includes(id)!==!!r.result)
 }
 return Object.freeze({ensure,validate,settle,haul,allies,rescue,help,residents,projects,stages,resources,closed,canRestore,
   status,describe,build,restore,quests,claim,voice,letters,read,reply,track})
})()
