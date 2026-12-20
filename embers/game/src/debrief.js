// 只记录胜利结算。旧版远征从下一场胜利开始统计，不据地图补造战果。
globalThis.Debrief = (() => {
  'use strict'
  const areas = ['雾根地窖','赤铜熔城','天穹王庭','沉潮 · 赤月','无光 · 长夜']
  const lords = ['雾林鹿灵','千骸之王','熔炉巨像','焚城炎魔','坠星天使','蚀日黑龙','溺誓之王','烬海领主','覆翼圣使','永夜之主']
  const moves = ['平斩','炽刃','镜盾','落雷']
  const sum = values => values.reduce((a,b)=>a+b,0)
  const int = (x,max,min=0) => Number.isSafeInteger(x) && x>=min && x<=max
  const fields = (v,keys) => !!v && typeof v==='object' && !Array.isArray(v)
    && Object.keys(v).length===keys.length && keys.every(k=>Object.hasOwn(v,k))
  const list = (v,n) => Array.isArray(v) && v.length===n && Object.keys(v).length===n
    && Array.from({length:n},(_,i)=>Object.hasOwn(v,i)).every(Boolean)
  const empty = offset => ({
    offset,
    zones:areas.slice(0,3).map(()=>({wins:0,clean:0,loss:0,heal:0})),
    skills:[0,0,0,0],
    bosses:lords.slice(0,6).map(()=>null)
  })

  function checked(d,kills,high) {
    if(!int(kills,512)||!int(high,50,1)||!fields(d,['offset','zones','skills','bosses'])
      ||!int(d.offset,kills)||!(list(d.zones,3)||high>30&&list(d.zones,5))||!list(d.skills,4)||!list(d.bosses,d.zones.length*2)
      ||!d.skills.every(x=>int(x,kills)))return false
    const spent=[0,0,0,0]
    for(let i=0;i<d.zones.length;i++) {
      const z=d.zones[i],floors=Math.min(10,Math.max(0,high-10*i))
      if(!fields(z,['wins','clean','loss','heal'])||!int(z.wins,8*floors)||!int(z.clean,z.wins)
        ||!int(z.loss,(z.wins-z.clean)*1e6,z.wins-z.clean)||!int(z.heal,z.wins*1e6))return false
      let loss=0,clean=0,hurt=0
      for(let j=i*2;j<i*2+2;j++){
        const b=d.bosses[j]
        if(b===null)continue
        if(5*(j+1)>high||!fields(b,['skill','loss','rounds','eclipse','lv','atk','def','active'])
          ||!int(b.skill,3)||!int(b.loss,1e6)||!int(b.rounds,1e6,1)||!int(b.eclipse,1)
          ||!int(b.lv,512,1)||!int(b.atk,1e6,1)||!int(b.def,1e6)||!int(b.active,5))return false
        spent[b.skill]++
        loss+=b.loss
        if(b.loss)hurt++
        else clean++
      }
      if(clean>z.clean||hurt>z.wins-z.clean||loss+z.wins-z.clean-hurt>z.loss)return false
    }
    const count=sum(d.skills)
    return d.skills.every((n,i)=>n>=spent[i]) && count===sum(d.zones.map(z=>z.wins))
      && d.offset+count===kills
  }
  function valid(run) {
    if(!run||typeof run!=='object'||Array.isArray(run))return false
    return run.debrief===undefined || checked(run.debrief,run.p?.kills,run.high??30)
  }

  // 部分旧战斗结果只有第一回合的战技名。显式 ID 优先，可正确识别反伤先击杀的情况。
  function skillId(r) {
    if(r.skill!==undefined)return r.skill
    const tokens=String(r.log?.[0]?.note||'').split(' · ')
    return Math.max(0,moves.findIndex(name=>tokens.includes(name)))
  }
  function record(run,e,r) {
    const p=run?.p,high=run?.high??30
    if(!r?.ok||!p||!int(p.kills,512,1)||!int(high,50,1)||!int(e?.floor,high,1)
      ||!int(r.loss,1e6)||!int(r.heal,1e6))return false
    const skill=skillId(r),prev=run.debrief===undefined?empty(p.kills-1):run.debrief
    // 击杀数必须恰好递增一。重复的动画回调、预演和读取存档均不增加计数。
    if(!int(skill,3)||!checked(prev,p.kills-1,high))return false
    const d={offset:prev.offset,zones:prev.zones.slice(),skills:prev.skills.slice(),bosses:prev.bosses.slice()}
    if(high>30&&d.zones.length===3){
      for(let j=0;j<2;j++)d.zones.push({wins:0,clean:0,loss:0,heal:0})
      d.bosses.push(null,null,null,null)
    }
    const i=Math.floor((e.floor-1)/10),z=d.zones[i]
    d.zones[i]={wins:z.wins+1,clean:z.clean+Number(r.loss===0),loss:z.loss+r.loss,heal:z.heal+r.heal}
    d.skills[skill]++
    if(e.kind==='boss') {
      const j=e.floor/5-1
      if(!int(j,9)||d.bosses[j]!==null)return false
      d.bosses[j]={skill,loss:r.loss,rounds:r.rounds,eclipse:e.awakened?1:0,
        lv:r.lv??p.lv,atk:p.atk,def:p.def,active:r.active?.length??0}
    }
    if(!checked(d,p.kills,high))return false
    run.debrief=d
    return true
  }

  // HTML 仅使用固定文案和校验过的数字，不拼接存档中的名字、日志或其他字符串。
  const num=x=>String(x).padStart(2,'0')
  const pct=(n,total)=>total?Math.round(100*n/total):0
  const pic=(set,i)=>'<i aria-hidden="true" class="pic '+set+'" style="background-position:'+
    (i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></i>'
  const stat=(name,value,cls='')=>'<span class="'+cls+'"><small>'+name+'</small><b>'+value+'</b></span>'
  const track=(n,max)=>'<span class="dbTrack" aria-hidden="true"><i style="width:'+pct(n,max)+'%"></i></span>'
  function area(z,i) {
    const values=z.wins?[
      stat('胜场',z.wins),stat('无伤',z.clean,'dbGood'),
      stat('承伤',z.loss,'dbLoss'),stat('回血',z.heal,'dbHeal')
    ].join(''):'<span class="dbNone">尚无胜场</span>'
    return '<article class="dbZone z'+i+(z.wins?'':' dbQuiet')+'">'+
      '<div class="dbVista"><strong>'+areas[i]+'</strong><small>'+num(i*10+1)+'–'+(i*10+10)+' 层</small></div>'+
      '<div class="dbValues">'+values+'</div>'+
      (z.wins?'<div class="dbAverage"><span>场均承伤 '+Math.round(z.loss/z.wins)+'</span>'+
        '<span>无伤率 '+pct(z.clean,z.wins)+'%</span></div>'+track(z.clean,z.wins):'')+'</article>'
  }
  function boss(b,i) {
    if(!b)return ''
    const tag=b.eclipse?'<em class="dbEclipse">蚀相</em>':''
    return '<article class="dbBoss">'+pic('mobs',i<6?10+i:[11,13,14,15][i-6])+
      '<div class="dbBossInfo"><div class="dbBossName"><span>'+num(5*i+5)+' 层</span><strong>'+lords[i]+'</strong>'+tag+'</div>'+
      '<small>Lv. '+b.lv+'　攻 '+b.atk+'　防 '+b.def+(b.active?'　主动技 ×'+b.active:'')+'</small></div>'+
      '<div class="dbDuel"><b class="'+(b.loss?'dbLoss':'dbGood')+'">'+(b.loss?'承伤 '+b.loss:'无伤')+'</b>'+
      '<small>'+moves[b.skill]+' · '+b.rounds+' 回合</small></div></article>'
  }
  function render(run) {
    const end=run.lastStand?'<div class="dbLast"><b>最后一战</b><p>'+run.lastStand+'</p></div>':''
    const l=run.lightLog
    const light=l?.count?'<div class="dbLast"><b>长明 · 回光</b>　触发 '+l.count+' 次，挡下 '+l.blocked+' 点伤害，反弹 '+l.reflected+' 点。</div>':''
    if(!valid(run))return '<div class="hint">战报不完整，无法显示。</div>'
    const d=run.debrief
    if(!d||!sum(d.skills)) {
      const old=!!run.p?.kills
      return end+'<section class="dbEmpty">'+pic('mobs',8)+'<strong>'+(old?'旧版远征没有战报':'尚无胜场')+
        '</strong><small>'+(old&&run.result?'下趟远征，打赢的每一场都会记在这儿。':'打赢一场，就能在这里看你用了哪招、掉了多少血。')+'</small></section>'
    }
    const count=sum(d.skills),total=k=>sum(d.zones.map(z=>z[k])),n=d.bosses.filter(Boolean).length
    const old=d.offset?'<div class="dbOffset">旧版未记录前 '+d.offset+' 场胜利。战报从第 '+(d.offset+1)+' 场算起。</div>':''
    const skills=moves.map((name,i)=>'<div class="dbSkill dbMove'+i+'">'+pic('skills',i)+
      '<div><span>'+name+' <b>'+d.skills[i]+'</b></span>'+track(d.skills[i],count)+'</div></div>').join('')
    return '<section class="debrief">'+end+light+old+
      '<div class="dbTotal">'+stat('记录胜场',count)+stat('无伤胜场',total('clean'),'dbGood')+
        stat('累计承伤',total('loss'),'dbLoss')+stat('战后回血',total('heal'),'dbHeal')+'</div>'+
      '<h3>分区战绩</h3><div class="dbAreas">'+d.zones.map(area).join('')+'</div>'+
      '<h3>每招赢了几场</h3><div class="dbSkills">'+skills+'</div>'+
      '<h3>首领战果 <span>'+n+' / '+d.bosses.length+'</span></h3>'+
      (n?'<div class="dbBosses">'+d.bosses.map(boss).join('')+'</div>':'<div class="dbNone">打赢首领后，这里会记下你用的战技和战后的攻防。</div>')+
      '<div class="dbNote">这里只计胜场。承伤按回血前算，包含血契扣掉的生命。战后回血包括升级回复，不算药水。下次到了掉血多的地方，先换几招比比战损。'+
        (n?'首领战列的是你战后的等级和攻防。':'')+'</div></section>'
  }
  return Object.freeze({record,valid,render})
})()
