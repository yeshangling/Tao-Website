// Stage coordinates use a fixed 640-unit width. Rendering has no authority
// over the battle result, the turn log or the expedition clock.
globalThis.Duel=(()=>{
'use strict'
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const moving=opts=>opts.animate&&!reduce.matches&&!document.hidden
const clamp=x=>Math.min(1,Math.max(0,x)),step=(x,a,b)=>clamp((x-a)/(b-a))
const out=x=>1-(1-x)**3, smooth=x=>x*x*(3-2*x)
const warm=['#ffebac','#ff6c2f','#89e6ff','#ffda56']
const ink=['#739bdf','#b71b2e','#287dd8','#a363ff']
const id=k=>document.getElementById(k)
const PI=Math.PI
const compact=matchMedia('(max-width:600px), (max-height:520px) and (pointer:coarse)')
// A browser can snap a touch in the gutter to the nearest button and
// report the adjusted point on click. Test the original finger position
// before sending an irreversible command. Mouse and keyboard are unchanged.
let missed=null
function checkTouch(e){
 if(!e.isPrimary)return
 if(e.type==='pointerdown')missed=null
 if(e.pointerType!=='touch')return
 const button=e.target.closest?.('#dialog .combatFoot button,#dialog.duelWindow .actions button')
 if(!button)return
 const b=button.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>=b.right||e.clientY<b.top||e.clientY>=b.bottom){
  missed={button,at:e.timeStamp}
 }
}
document.addEventListener('pointerdown',checkTouch,{capture:true,passive:true})
document.addEventListener('pointerup',checkTouch,{capture:true,passive:true})
document.addEventListener('click',e=>{
 const gap=missed
 missed=null
 if(gap&&e.detail&&gap.button.contains(e.target)&&e.timeStamp-gap.at<800){
  e.preventDefault()
  e.stopImmediatePropagation()
 }
},true)
// Strike geometry is fixed. Keep one parsed path per shape instead of
// parsing the same curves for each splinter on every frame.
const brush=new Map()
function clearQuick(){
 document.querySelectorAll('#float .duelQuick,#float .quickResult').forEach(el=>el.remove())
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearQuick()})
function paint(c,path,color,stroke=0){
 let p=brush.get(path)
 if(!p){p=new Path2D(path);brush.set(path,p)}
 if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke(p)}
 else{c.fillStyle=color;c.fill(p)}
}
function wash(c,x,y,r,rgb,a){
 if(a<=0)return
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,rgb);g.addColorStop(1,rgb+'00')
 c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
// A tapered brush blade, with its weight and highlight on the cutting edge.
function cut(c,t,side,fire){
 const swing=out(step(t,.1,.43)),tail=step(t,.49,.88)
 if(!swing||tail===1)return
 c.save()
 c.rotate(side*(.42-swing*.98-tail*.22))
 c.scale(swing,side*(.65+.35*swing)*(1-tail*.65))
 c.globalAlpha*=Math.min(1,swing*1.65)*(1-tail)
 c.translate(-60+60*swing+tail*48,0)
 c.scale(.84,.88)
 if(fire){
  paint(c,'M-250 24 Q-163 40 -204 3 Q-145 29 -127 18 Q-166 -7 -158 -29 Q-105 23 -66 8 Q-113 -4 -106 -38 Q-64 -4 -16 -5 Q43 -6 107 -56 Q84 1 4 31 Q-100 75 -250 24','#a7162a')
  paint(c,'M-226 27 Q-137 53 -154 11 Q-117 35 -78 23 Q-125 20 -124 -7 Q-66 22 -37 13 Q-61 11 -78 -12 Q-24 13 40 -13 L30 -4 Q82 -24 116 -62 Q68 12 5 27 Q-107 68 -226 27','#fb5022')
  paint(c,'M-174 41 Q-80 39 -95 20 Q-25 31 -2 4 Q2 13 49 -6 Q98 -27 122 -65 Q87 -2 8 21 Q-83 52 -174 41','#ffac27')
  paint(c,'M-145 64 Q12 55 99 -12 Q45 50 -145 64','#ff6a32')
 }else{
  paint(c,'M-261 13 Q-20 53 126 -40 Q10 72 -261 13','#17365e')
  paint(c,'M-264 15 Q-19 49 124 -43 Q-2 66 -264 15','#83baff')
  paint(c,'M-190 -1 Q21 21 137 -66 Q35 32 -190 -1','#c7dcf8')
 }
 paint(c,'M-237 25 Q-38 46 124 -48 Q-8 55 -237 25','#fff5cd')
 paint(c,'M-177 44 Q8 42 113 -27 Q34 41 -177 44',fire?'#ffdf70':'#ffbb46')
 c.restore()
}
function mirror(c,t){
 const arise=out(step(t,.02,.27)),tail=step(t,.45,.8)
 if(!arise||tail===1)return
 c.save()
 c.globalAlpha*=arise*(1-tail)
 c.translate(-172+arise*19+tail*47,0);c.scale(arise*.75,arise*.95)
 wash(c,0,0,105,'#48ceff',.45)
 const shell='M0 -78 Q18 -60 69 -55 V-14 Q68 47 0 83 Q-68 47 -69 -14 V-55 Q-18 -60 0 -78Z'
 const glass=c.createLinearGradient(-49,-45,37,70)
 glass.addColorStop(0,'#3ebaffb0');glass.addColorStop(.34,'#2562b2d6');glass.addColorStop(.72,'#062d6fc9');glass.addColorStop(1,'#8ae5ffb0')
 paint(c,shell,glass);paint(c,shell,'#c4f9ff',4)
 paint(c,'M0 -70 L59 -46 L0 4 L-59 -46Z','#4acdffb0')
 paint(c,'M0 4 L-58 -43 Q-55 36 0 70Z','#243688bc')
 paint(c,'M0 4 L58 -43 Q55 36 0 70Z','#aafcff9d')
 paint(c,'M-63 -50 Q-25 -53 0 -72 Q38 -53 64 -51 L55 -44 Q23 -49 0 -61 Q-22 -47 -57 -42Z','#fff1cf')
 c.save();c.clip(new Path2D(shell));c.translate(step(t,.11,.59)*233-120,0)
 paint(c,'M55 -90 L-52 87 H-27 L84 -90Z','#edffff47');c.restore()
 paint(c,'M0 -54 L9 -6 L46 0 L9 6 L0 56 L-9 6 L-46 0 L-9 -6Z','#edffff')
 c.restore()
 const rebound=out(step(t,.19,.385)),fade=step(t,.39,.73)
 if(!rebound||fade===1)return
 c.save()
 c.globalAlpha*=1-fade
 c.translate(-135+156*rebound,0)
 c.scale(rebound,.8-fade*.44)
 paint(c,'M-135 -24 L5 -12 L41 0 L5 12 L-135 24 L-84 0Z','#3d95fbaf')
 paint(c,'M-149 0 L5 -7 L47 0 L5 7Z','#eeffff')
 c.restore()
}
function thunder(c,t){
 const q=step(t,.22,.355),fade=step(t,.48,.86)
 if(!q||fade===1)return
 c.save();c.globalAlpha*=1-fade
 c.beginPath();c.rect(-110,-260,250,q*330);c.clip()
 c.scale(.81-fade*.7,1)
 const bolt='M46 -235 L-45 -72 L-2 -82 L-37 -15 L-4 -23 L-28 59 L48 -55 L9 -46 L70 -134 L23 -120 L86 -235Z'
 paint(c,bolt,'#7843e6ce',12);paint(c,bolt,'#ffbf34')
 paint(c,'M63 -236 L-30 -82 L12 -92 L-22 -26 L12 -35 L-19 45 L31 -45 L-4 -36 L50 -120 L9 -105Z','#fff6c7')
 paint(c,t<.45?'M-94 -150 L-39 -121 L-55 -105 L-9 -48 M2 -8 L54 -46 L55 -22 L100 -81':
  'M-105 -166 L-59 -124 L-66 -83 L-43 -94 L-11 -39 M4 -12 L58 -76 L69 -54 L94 -117','#efdfff',2.5)
 c.restore()
}
function impact(c,t,sel,sign){
 const k=step(t,.317,.72)
 if(!k||k===1)return
 const a=(1-k)**1.7
 c.save();c.globalAlpha*=a
 wash(c,0,0,90,warm[sel],.68)
 c.rotate(sign*-.41)
 c.scale(.7+.64*out(k),.65+.45*k)
 paint(c,'M-84 0 L-16 -6 L-36 -29 L-9 -13 L0 -57 L8 -10 L44 -26 L19 -4 L92 0 L16 7 L30 29 L7 15 L0 56 L-7 13 L-44 32 L-14 5Z',warm[sel])
 paint(c,'M-85 0 L-7 -5 L0 -49 L6 -5 L94 0 L7 5 L0 49 L-6 6Z','#ffffe9')
 c.restore()
 for(let i=0;i<6;i++){
  const end=step(t,.33,.77+i%2*.07)
  c.save();c.globalAlpha*=(1-end)*.97;c.rotate(i*1.1+sign*.29)
  c.translate(31+(56+19*(i%3))*out(end),0)
  c.scale(.96-end*.72,1-end*.6)
  paint(c,'M-18 1 L6 -3 L19 0 L6 3Z',i%2?'#fff1c2':warm[sel]);c.restore()
 }
}
// Separate follow-throughs. The light stays close to the combatants instead
// of changing scene exposure. All strokes resolve before the next beat.
function follow(c,sel,t,dir){
 const k=step(t,.41,.96)
 if(!k||k===1)return
 c.save();c.globalAlpha*=Math.sin(k*PI)**.8
 if(sel===0){
  c.translate(44+out(k)*58,-dir*(32+out(k)*68))
  c.scale(1-k*.82,1-k*.82)
  paint(c,'M-29 0 L-4 -3 L0 -19 L3 -3 L28 0 L3 3 L0 17 L-3 3Z','#fff4cf')
 }else if(sel===1){
  c.translate(0,61-22*k);c.scale(1+.15*k,1-k*.4)
  wash(c,8,-14,78,'#ff561a',.64)
  paint(c,'M-72 -2 Q-30 17 12 1 Q-5 4 -1 -29 Q16 -3 43 -9 Q66 -11 76 -50 Q84 -2 47 8 Q-21 24 -72 -2','#d33321')
  paint(c,'M-51 9 Q60 12 72 -28 Q72 24 -51 9','#ffcd54')
  c.translate(67,-65*k)
  paint(c,'M7 -1 Q-13 -17 14 -38 Q9 -26 16 -20 Q22 -8 7 -1','#ff7d39')
 }else if(sel===2){
  c.translate(-151,0)
  c.scale(.56+.3*k,.92+.35*k)
  c.rotate(k*.42)
  paint(c,'M-87 -5 Q-54 -104 56 -65 Q-41 -113 -87 -5 M73 -30 Q93 22 30 86 Q98 30 73 -30','#b3edff')
  for(const side of [-1,1]){
   c.save();c.rotate(side*(1.1+.4*k));c.translate(0,-69-k*25)
   paint(c,'M0 -23 L7 -1 L0 12 L-6 -2Z','#a6e6ff');c.restore()
  }
 }else{
  c.translate(4,57);c.scale(.32+.84*out(k),1-k*.55)
  wash(c,0,5,64,'#af62ff',.58)
  paint(c,'M-129 1 L-111 -26 L-107 -4 L-76 -21 L-51 -1 L-8 2 L-45 4 L-76 -15 L-112 4 L-112 -18Z','#eed3ff')
  paint(c,'M-33 9 L38 2 L62 -18 L68 1 L114 -32 L68 8 L60 -9 L42 7Z','#ffe39f')
  paint(c,'M-121 0 Q0 25 133 -2 Q0 36 -121 0','#b293ff')
 }
 c.restore()
}
function strike(c,sel,t,dir){
 if(t>1)return
 const charge=step(t,0,.26)*(1-step(t,.29,.6))
 wash(c,sel===3?13:-82,sel===3?-105:12,100,ink[sel],charge*.62)
 if(sel===3)thunder(c,t)
 else if(sel===2)mirror(c,t)
 else cut(c,t,dir,sel===1)
 follow(c,sel,t,dir)
 impact(c,t,sel,dir)
}
function retreat(c,t,k){
 const a=step(t,.52,.76),b=step(t,.73,1)
 if(!a||b===1)return
 if(k===4||k===6||k===0){
  const color=['#77dd93','#98dcff','#c488ff'][k===4?1:k===6?2:0]
  c.save();c.globalAlpha*=1-b
  c.translate((k?200:114)*(1-a),-Math.sin(a*PI)*(k===4?40:18))
  wash(c,0,0,41+b*92,color,.84)
  if(k===6){
   paint(c,'M-35 0 L10 -16 L86 0 L12 13Z',color)
   paint(c,'M-30 -1 L28 -5 L90 0 L4 5Z','#fff5dd')
  }else{
   c.beginPath();c.arc(0,0,16+32*b,0,PI*2);c.lineWidth=5;c.strokeStyle=color;c.stroke()
   paint(c,'M-15 1 Q3 -23 56 -17 Q16 -10 10 0 Q25 15 46 14 Q12 24 -15 1','#efffff')
  }
  c.restore();return
 }
 c.save();c.globalAlpha*=1-b
 c.translate(150*(1-out(a)),0)
 c.rotate(k===1?.76:k===3?-.45:k===7?-1.14:0)
 c.scale(.62+a*.34,1)
 paint(c,'M93 -66 Q0 -2 -57 33 Q-26 -10 93 -66','#8e1a32')
 paint(c,'M90 -65 Q16 -18 -53 29 Q-14 -12 90 -65','#ffae93')
 paint(c,'M81 -32 Q2 15 -30 48 Q-14 20 81 -32','#ff603d')
 wash(c,0,0,62,'#e33b38',a*.45);c.restore()
}
function setup(el,w,h){
 const d=Math.min(compact.matches?1.35:2,Math.max(1,(window.devicePixelRatio||1)*el.clientWidth/w))
 el.width=Math.round(w*d);el.height=Math.round(h*d)
 const c=el.getContext('2d')
 c.setTransform(el.width/w,0,0,el.height/h,0,0)
 c.lineJoin='round'
 return c
}
// Keep the first strike and the kill distinct. Long battles are presented in
// ranges, summing every turn in the range rather than dropping unseen hits.
function beats(log,limit,plans){
 const n=log.length,ranges=[]
 if(n<=limit)for(let i=0;i<n;i++)ranges.push([i,i+1])
 else{
  ranges.push([0,1])
  const edge=i=>1+Math.round(i*(n-2)/(limit-2))
  for(let i=0;i<limit-2;i++)ranges.push([edge(i),edge(i+1)])
  ranges.push([n-1,n])
 }
 return ranges.map(([a,b])=>{
  const rows=log.slice(a,b),v=rows.at(-1),notes=[...new Set(rows.flatMap(t=>t.note.split(' · ')).filter(Boolean))]
  const spell=plans.slice(a,b).reduce((p,q)=>p.priority>q.priority?p:q)
  const total=k=>rows.reduce((s,row)=>s+(row[k]||0),0)
  return {...v,spell,from:a+1,to:b,hit:total('hit'),counter:total('counter'),reflect:total('reflect'),blade:total('blade'),
   replyReflect:total('replyReflect'),
   note:notes.join(' · '),round:a+1===b?String(b):a+1+'–'+b}
 })
}
function stage({life,max,sel,foe:e,zone,hero,sprite,pic,bar,lethal=false}){
 return '<div class="pair duelHP"><span>'+hero+' <b id="vital">'+life+'</b></span><span>'+e.name+' <b id="rivalHp">'+e.hp+'</b></span></div>'+
 '<div class="duelBars">'+bar(life,max,'hp')+bar(e.hp,e.hp,'hp')+'</div>'+
 '<div class="duel z'+(e.deep===undefined?zone:[0,1,2,2][e.deep])+'" id="duelStage" data-depth="'+(e.deep??'')+'" data-move="'+sel+'"'+(lethal?' data-lethal="true"':'')+'>'+
 (lethal?'<div class="duelLens">':'')+'<div id="duelFloor"></div>'+
 (e.kind==='boss'?'<canvas id="lordDepth" aria-hidden="true"></canvas>':'')+
 '<span id="fighter">'+pic('mobs',8)+'</span><span id="rival" class="'+(e.kind==='boss'?'duelBoss':'')+'">'+pic(...sprite,e.invader?' invaderPic':'')+'</span>'+
 '<canvas id="duelPaint" aria-hidden="true"></canvas>'+
 (lethal?'</div><div class="fatalTint" aria-hidden="true"></div><div class="duelHourglass" aria-hidden="true">逆转沙漏</div>':'')+
 '<b id="duelHit"></b><b id="duelTaken"></b><div id="turnCount"></div>'+(e.type==='dragon'?'<div class="dragonSignal" hidden></div>':'')+(e.kind==='boss'?Lords.panel(e,true):'')+'</div><div id="strikeNote"'+(lethal?' role="status" aria-atomic="true"':'')+'></div>'
}
// Distances are in arena units. Each family has its own anticipation, contact
// height and recovery footwork. Frame selection is delegated to Actors.
function footwork(k,boss,t){
 const prep=Math.sin(PI*step(t,0,.32)),hop=Math.sin(PI*step(t,.14,.62))
 const reach=out(step(t,.18,.54))*(1-smooth(step(t,.58,1)))
 const arc=Math.sin(PI*t),dip=Math.sin(PI*step(t,.46,.82))
 if(boss)switch(k){
  case 0:return [19*prep-reach*78,-30*hop+dip*6,14*prep-12*reach]
  case 1:return [-reach*12,-arc*24,-reach*5]
  case 2:return [prep*8-42*reach,-37*hop+14*dip,-9*reach]
  case 3:return [prep*28-96*reach,-13*arc+4*dip,14*prep-16*reach]
  case 4:return [-34*reach,-32*arc-7*hop,7*arc]
  case 5:return [18*prep-46*reach,-24*hop+dip*3,-11*reach]
 }
 switch(k){
  case 0:return [-112*reach,14*prep-42*hop+8*dip,-9*reach]
  case 1:return [16*prep-157*reach,-58*hop-20*arc+12*dip,18*prep-17*reach]
  case 2:return [10*prep-164*reach,-9*arc,6*prep-9*reach]
  case 3:return [12*prep-151*reach,4*prep-27*hop,14*prep-16*reach]
  case 4:return [-49*arc,-27*arc,7*arc]
  case 5:return [17*prep-164*reach,-52*hop+3*dip,9*prep-12*reach]
  case 6:return [10*prep-9*arc,-6*arc,8*prep-7*reach]
  default:return [20*prep-131*reach,4*prep-12*hop+5*dip,6*prep-11*reach]
 }
}
function clearFatal(){
 id('fatalVeil')?.remove()
}
// Draw the glints against the armour instead of flashing the whole screen.
// The arcs contract during the wind-up, break at contact and scatter down.
function fracture(c,x,y,charge,age,rewind){
 const struck=age>=0,hold=step(age,0,150),fly=step(age,105,810)
 const heat=rewind?'#f5c157':'#ff492f',core=rewind?'#fff5c4':'#ffe2ab'
 c.save();c.translate(x,y)
 if(!struck){
  const converge=smooth(charge)
  c.globalAlpha*=Math.sin(PI*charge)*.85
  wash(c,0,0,104,heat,.34)
  for(let i=0;i<13;i++){
   c.save();c.rotate(i*2.4+charge*.14)
   const d=45+(1-converge)*(98+i%5*22)
   c.translate(d,0);c.scale(.21+.56*charge,.8)
   paint(c,'M-18 0 L7 -1.3 L64 0 L10 1Z',i%3?heat:core);c.restore()
  }
  c.restore()
  return
 }
 const burst=out(step(age,0,435)),fall=out(fly)
 c.globalAlpha*=1-fly
 wash(c,0,0,104+burst*30,heat,.68*(1-burst))
 if(age<370){
  c.save();c.rotate(-.52)
  c.globalAlpha*=1-step(age,68,370)
  c.scale(.6+burst*.72,.81+hold*.35)
  paint(c,'M-198 2 -25 -8 -41 -36 -8 -15 3 -76 14 -11 74 -35 38 -9 215 0 21 9 51 39 6 15 -6 77 -17 13 -60 25 -36 7Z',heat)
  paint(c,'M-161 1 -20 -4 -23 -21 0 -9 12 -55 9 -6 179 0 13 5 23 23 1 10 -11 46 -10 6Z',core)
  paint(c,'M-116 1 -6 -3 1 -46 4 -2 125 0 4 3 -4 41 -4 2Z','#fffef0')
  c.restore()
 }
 for(let i=0;i<26;i++){
  c.save()
  const a=i*2.399,toss=26+(i*83%123)*fall+hold*11
  const px=Math.cos(a)*toss-fall*34,py=Math.sin(a)*toss*.78+fly*fly*92
  c.translate(px,py);c.rotate(a+fly*(i%2?1:-1)*2.6)
  c.scale((i%4+1)*.21+.16,1-fly*.8)
  paint(c,'M-21 0 2 -1.8 9 0 1 2Z',i%3===0?heat:i%3===1?core:'#ffe6b0')
  c.restore()
 }
 c.restore()
}
function turnGlass(c,u){
 const show=Math.sin(PI*u)**.62
 c.save();c.translate(320,144);c.globalAlpha=show
 wash(c,0,0,194,'#02102a',.84);wash(c,0,0,119,'#e59537',.36)
 c.rotate(-smooth(u)*PI)
 c.strokeStyle='#ffe5a8';c.lineWidth=1.5
 for(const radius of [51,59]){
  c.beginPath();c.arc(0,0,radius,0,PI*2);c.stroke()
 }
 for(let j=0;j<36;j++){
  c.rotate(PI/18);c.fillStyle=j%3?'#d6b373':'#fff6e0'
  c.fillRect(-1,58,2,j%3?4:10)
 }
 const shape='M-24 -30 H24 Q24 -11 4 0 Q24 12 24 30 H-24 Q-24 12 -4 0 Q-24 -11 -24 -30 Z'
 paint(c,shape,'#290f0ddd');paint(c,shape,'#ffeaba',3)
 paint(c,'M-18 -22 H18 L0 -4Z M-19 26 L0 16 L19 26Z','#ffb746')
 c.fillStyle='#fff0c6';c.fillRect(-1,-6,2,22)
 c.restore()
}
function run({result:r,life,max,foe,sprite,fast,skip,cue,lord=()=>{},lethal=false,repeat=false}){
 const finalResult=r,sel=r.skill,boss=foe.kind==='boss',k=boss?Lords.bodyId(foe.id):foe.id
 const sequence=t=>beats(t.log,lethal?t.log.length:boss?8:4,Lords.plan(foe,t.log))
 let retry=!!(lethal&&r.previous?.fatal)
 if(retry)r=r.previous
 let steps=sequence(r)
 const scene=id('duelStage'),cast=id('fighter'),target=id('rival'),floor=id('duelFloor')
 const heroPic=cast.querySelector('.pic'),foePic=target.querySelector('.pic')
 const opening=scene.querySelector('.lordOpening'),portrait=opening?.querySelector('.lordArt'),title=opening?.querySelector('.lordCopy')
 const paintIntro=portrait?setup(portrait.querySelector('canvas'),780,334):null
 const rear=boss?setup(id('lordDepth'),640,314):null
 const c=setup(id('duelPaint'),640,314)
 const rate=id('duelRate'),heroHp=id('vital'),foeHp=id('rivalHp')
 const count=id('turnCount'),note=id('strikeNote')
 const touch=compact.matches
 const dragonSignal=scene.querySelector('.dragonSignal')
 const [bar,enemyBar]=id('dialog').querySelectorAll('.duelBars i')
 const guide=document.createElement('small'),jump=rate.parentElement.querySelector('[data-go="skip"]')
 guide.className='duelGuide'
 guide.id='duelGuide'
 rate.before(guide)
 rate.setAttribute('aria-describedby',guide.id)
 if(jump){
  jump.textContent=touch?'跳过演出':'跳过演出 ↵'
  jump.title='只跳过演出，战果不变'
  jump.setAttribute('aria-describedby',guide.id)
 }
 let speed=fast?2:1
 function toggle(){
  if(touch){
   guide.textContent='自动战斗中，跳过演出不影响结果。'
   rate.textContent=speed===2?'恢复 1×':'加速至 2×'
  }else{
   guide.innerHTML='自动交锋 · '+(speed===2?'再点恢复常速':'点倍速加快')+' <span>跳过不影响战果</span>'
   rate.textContent='×'+speed+' 倍速'
  }
  rate.title=speed===2?'切回常速':'切换到两倍速'
  rate.setAttribute('aria-label','当前'+(speed===2?'两倍速':'常速')+'，'+rate.title)
  rate.setAttribute('aria-pressed',String(speed===2))
 }
 toggle()
 rate.onclick=e=>{speed=3-speed;toggle();if(e?.detail)rate.blur()}
 const heroNum=id('duelTaken'),foeNum=id('duelHit')
 const lens=scene.querySelector('.duelLens'),tint=scene.querySelector('.fatalTint'),glass=scene.querySelector('.duelHourglass')
 let veil,shot,lastPose,offering=false
 if(lethal){
  clearFatal()
  veil=document.createElement('div')
  veil.id='fatalVeil';veil.setAttribute('aria-hidden','true')
  id('modal').appendChild(veil)
 }
 // The player can read the new value immediately. The pale trailing
 // segment shows how much changed, even when the next attack is fast.
 function meter(label,fill,amount,capacity){
  const ratio=clamp(amount/capacity)
  label.textContent=amount
  if(touch)fill.parentElement.style.setProperty('--leftHp',ratio)
  fill.style.width=100*ratio+'%'
 }
 const setHero=n=>meter(heroHp,bar,n,max)
 const setFoe=n=>meter(foeHp,enemyBar,n,foe.hp)
 if(touch){
  bar.parentElement.style.setProperty('--leftHp',clamp(life/max))
  enemyBar.parentElement.style.setProperty('--leftHp',1)
 }
 function blacken(){
  bar.style.transitionDuration='0s'
  setHero(0);setFoe(finalResult.fatal.enemyHp)
  scene.dataset.phase='black'
  veil.style.opacity='1'
 }
 if(lethal&&(skip()||reduce.matches||document.hidden||!scene.isConnected)){
  rate.onclick=null
  if(scene.isConnected)blacken()
  else clearFatal()
  return Promise.resolve(speed===2)
 }
 function float(el,text,t,at){
  const k=step(t,at,1)
  if(el.textContent!==text){
   el.textContent=text
   if(touch)el.classList.toggle('longHit',text.length>=5)
  }
  el.style.opacity=t<at?0:1-step(k,.82,1)
  el.style.transform='translate(-50%,'+(-out(k)*54)+'%) scale('+(1+.23*Math.sin(PI*step(k,0,.35)))+')'
 }
 let phase=0,last=0,clock=0,wound=false,hit=false,release=false,wind=false,reply=false,ambushed=false,second=false
 const stay=boss?500:touch?395:270
 let entering=!!opening
 function intro(){
  const u=step(clock,0,Lords.openingMs[k]),inset=smooth(step(u,.82,1))
  Lords.entrance(paintIntro,k,u,foe.id)
  // A single locked camera keeps the fire, eyes and cast shadows registered
  // with the painting at every viewport width and speed.
  const a=1-out(step(u,.03,.29))
  title.style.transform='translateX('+(-16*a-21*inset)+'px)'
  title.style.opacity=step(u,.02,.16)*(1-inset)
  opening.style.clipPath=[
   'inset(0 0 '+inset*100+'% 0)',
   'inset('+inset*50+'% 0)',
   'inset('+inset*100+'% 0 0 0)',
   'polygon(0 0,'+(116-inset*116)+'% 0,'+(100-inset*116)+'% 100%,0 100%)',
   'inset(0 '+inset*50+'%)',
   'circle('+(88-88*inset)+'% at 62.6% 74.5%)'
  ][k]
  if(u===1){opening.remove();entering=false;start(0)}
 }
 // A lethal hit is not a kill animation played backwards. Start from the
 // last displayed pose, let the actual enemy attack reach the knight, then
 // hold that exact contact while the plate splinters fly past the camera.
 function terminal(s){
  const fatal=r.fatal,early=fatal.kind==='early',dual=fatal.kind==='follow'
  const before=dual?360:0,windMs=retry?(boss?385:265):780
  if(!shot){
   shot={begin:clock,first:false,charging:false,struck:false,restored:false}
   if(dragonSignal)dragonSignal.hidden=true
   foeNum.style.opacity=heroNum.style.opacity='0'
   scene.dataset.cause=fatal.kind
   scene.dataset.damage=fatal.damage
   scene.dataset.round=fatal.round
   scene.dataset.attempt=retry?'previous':'final'
   scene.dataset.phase=early?'ambush':'cast'
   heroNum.classList.remove('duelBlock')
   if(dual)note.textContent=foe.name+' · 连击'
  }
  // Keep the wind cue and contact freeze intact. Only the recoil and
  // fade after that contact accelerate on the way to the death card.
  const age=clock-shot.begin,windTime=age-before,impactAge=windTime-windMs
  const since=retry||impactAge<=155?impactAge:155+(impactAge-155)*(repeat?1.45:1.25)
  const charge=step(windTime,0,windMs),struck=since>=0
  const strikeOne=dual&&age<before
  const firstTaken=s.counter-(s.early||0)-(s.blood||0)-(s.follow||0)
  // A second attack must not receive credit for the first hit. Show the
  // intermediate life totals, including reflected damage, before time slows.
  if(dual&&!shot.first&&age>=214){
   shot.first=true
   setHero(fatal.hpBefore)
   setFoe(s.enemyHp+(s.followReflect||0))
   if(firstTaken)cue('hurt',sel)
   note.textContent=foe.name+' · 连击第一下　'+(firstTaken?'承伤 '+firstTaken:'无伤')
  }
  if(windTime>=0&&!shot.charging){
   shot.charging=true
   scene.dataset.phase=retry?'rewindWind':'fatalWind'
   setHero(fatal.hpBefore)
   if(!retry)cue('fatalWind',sel)
   note.textContent=foe.name+' · '+fatal.source
  }
  if(struck&&!shot.struck){
   shot.struck=true
   scene.dataset.phase=retry?'rewindHit':'fatalHit'
   bar.style.transitionDuration='0s'
   setHero(0);setFoe(fatal.enemyHp)
   cue(retry?'hurt':'fatalHit',sel)
   heroNum.classList.remove('duelBlock')
   heroNum.textContent='−'+fatal.damage
   if(touch)heroNum.classList.toggle('longHit',heroNum.textContent.length>=5)
   const result=fatal.enemyHp===0?'同归于尽':'致命一击'
   note.textContent=foe.name+' · '+fatal.source+'　'+result+' · 生命 −'+fatal.damage
   count.textContent='第 '+fatal.round+' 回合'
  }

  // Match each spell's own contact frame. The charged projectile slows for
  // its last few pixels, stays on the armor for 145 ms, then follows through.
  const paused=retry?75:145,releaseTime=step(since,paused,retry?420:775)
  const impactPoint=dual?.66:.51
  const arc=charge<.66?charge*1.21:.7986+.2014*step(charge,.66,1)
  const spellTime=strikeOne?.39*step(age,0,214)+.078*step(age,214,before):
   struck?impactPoint+(1-impactPoint)*smooth(releaseTime):
   dual?.468+arc*(impactPoint-.468):arc*impactPoint
  const gait=boss?spellTime:strikeOne?step(age,0,before):dual?
   (struck?.51+.49*smooth(releaseTime):.51*arc):spellTime
  const chargeFocus=smooth(step(charge,.04,1))
  const collapse=retry?0:smooth(step(since,paused+50,836))
  const stumble=retry?0:out(step(since,paused,462))
  const rewind=retry?step(since,130,922):0
  const restore=smooth(step(rewind,.38,.89))
  const back=1-smooth(step(age,0,dual?186:retry?187:302))
  const firstFlinch=dual?Math.sin(PI*step(age,214,before+100)):0
  const shock=struck?1-step(since,0,166):0
  const shiver=shock*Math.sin(since*.118)
  const p=early?null:lastPose
  const hx=(p?.x||0)*back-12*firstFlinch-(struck?7:0)*(1-restore)-21*stumble+4*shiver
  const hy=(p?.y||0)*back-6*firstFlinch-(struck?5:0)*(1-restore)-8*stumble+39*collapse
  const rotation=(p?.angle||0)*back-6*firstFlinch-(struck?9:0)*(1-restore)-12*stumble-16*collapse
  const [dx,dy,deg]=footwork(k,boss,gait)
  const ex=dx+(p?.move||0)*back,ey=dy+(p?.dy||0)*back
  const camera=1+(retry?.13:.39)*chargeFocus*(1-restore)+.17*stumble+.08*collapse
  const size=boss?1.92:1.56
  cast.style.transform='translate('+hx/1.56+'%,'+hy/1.56+'%) rotate('+rotation+'deg)'
  target.style.transform='translate('+ex/size+'%,'+ey/size+'%) rotate('+deg+'deg)'
  target.style.opacity='1'
  lens.style.transform='translate3d('+(shiver*2.4).toFixed(2)+'px,'+(shiver*-1.5).toFixed(2)+'px,0) scale('+camera.toFixed(4)+')'
  if(!touch)lens.style.filter=collapse?'saturate('+(1-collapse*.81)+') blur('+(collapse*2.3)+'px)':''
  floor.style.transform='none'
  floor.style.setProperty('--castX',(27+hx/6.4)+'%')
  floor.style.setProperty('--targetX',(73+ex/6.4)+'%')
  tint.style.opacity=retry?0:(.46*chargeFocus+.19*stumble+.32*collapse).toFixed(3)
  const pose=globalThis.Actors?.pose
  if(pose){
   const reaction=struck&&restore<.8||firstFlinch>0
   pose(heroPic,'mobs',8,reaction?'hurt':back>.61&&p?'attack':'idle',
    reaction?struck?74+111*stumble+16*collapse:70:back>.61?310:clock)
   pose(foePic,sprite[0],sprite[1],gait>.01&&gait<.985?'attack':'idle',gait*420)
  }
  c.clearRect(0,0,640,314)
  const spell={...s.spell,early,twice:dual,blocked:false,counter:true}
  if(early){spell.heavy=false;spell.enraged=false}
  if(boss){
   const lamp=Lords.source(k,474+ex,229+ey,deg)
   Lords.raise(rear,spell,spellTime,474+ex,150+ey,lamp)
   Lords.cast(c,spell,spellTime,lamp)
  }else{
   c.save();c.translate(175,174)
   retreat(c,.52+gait*.48,k);c.restore()
  }
  const beat=struck?'contact':charge<.51?'charge':'flight'
  if(scene.dataset.beat!==beat)scene.dataset.beat=beat
  if(windTime>=0)fracture(c,167,170,charge,since,retry)
  if(dual&&!struck){
   heroNum.classList.toggle('duelBlock',!firstTaken)
   float(heroNum,firstTaken?'−'+firstTaken:'格挡',step(age,0,545),214/545)
  }else if(struck){
   const pop=1-out(step(since,0,138))
   heroNum.style.opacity=String(1-step(since,retry?100:520,retry?315:820))
   heroNum.style.transform='translate(-50%,'+(-22*step(since,150,765))+'%) scale('+(1+pop*.43)+')'
  }
  if(retry){
   if(rewind>0){
    if(scene.dataset.phase!=='rewind'){
     scene.dataset.phase='rewind'
     note.textContent='逆转沙漏 · 回到开战前'
    }
    glass.style.opacity=Math.sin(rewind*PI)**.6
    turnGlass(c,rewind)
    if(rewind>.47&&!shot.restored){
     shot.restored=true
     bar.style.transitionDuration=''
     setHero(life);setFoe(foe.hp)
    }
   }
   if(rewind>=1){
    retry=false;r=finalResult;steps=sequence(r)
    glass.style.opacity=heroNum.style.opacity='0'
    lens.style.transform='';tint.style.opacity='0'
    scene.dataset.attempt='final'
    delete scene.dataset.damage;delete scene.dataset.cause
    start(0)
   }
   return false
  }
  if(since>=215&&scene.dataset.phase!=='fatalFall')scene.dataset.phase='fatalFall'
  if(since>760)veil.style.opacity=smooth(step(since,760,1250)).toFixed(4)
  return since>=1250
 }
 function draw(){
  if(entering){intro();return false}
  const end=phase===steps.length-1,first=phase===0,s=steps[phase],spell=s.spell
  if(offering){
   // The blood contract is paid before initiative. If the hourglass fires,
   // the old cost is undone and the new attempt pays it once again.
   const u=step(clock,0,440)
   if(u>=.2&&heroHp.textContent!==String(life-s.blood))setHero(life-s.blood)
   c.clearRect(0,0,640,314)
   wash(c,168,164,89,'#a5243c',Math.sin(u*PI)*.67)
   float(heroNum,'−'+s.blood,u,.2)
   if(u>=1){offering=false;start(phase,true)}
   return false
  }
  const finalTurn=lethal&&end
  if(finalTurn&&(shot||r.fatal.kind==='early'))return terminal(s)
  // Keep single-hit encounters legible. Compress the middle of longer
  // fights, not their round count, hit order or final result hold.
  const edge=first||end
  const pace=lethal&&repeat?(boss?.75:edge?.69:.56):
   !lethal&&steps.length===1?1:boss?.9:edge?.82:.69
  const early=spell.early,lead=early?(boss?704:370)*pace:0
  const ambushKo=early&&s.earlyReflect===s.hit&&s.enemyHp===0
  const taken=s.counter-(s.early||0)-(s.blood||0)
  const block=spell.blocked||/镜返|免疫|格挡|闪避|挡刀|圣壁/.test(s.note)&&!taken
  const inSlice=n=>n>=s.from&&n<=s.to
  const eclipse=inSlice(r.phase?.round),bell=inSlice(r.bell)
  const dual=spell.twice,replyTime=boss&&spell.counter?((first?745:603)+(spell.heavy?78:dual?204:0))*pace:0
  const advance=replyTime?(first?525:361)*pace:0
  const span=replyTime&&!ambushKo?advance+replyTime:
   (ambushKo?360:(first?800:end?640:500)+(boss?225:0)+(dual?145:0))*pace
  // At low frame rates, 2× can cross both contact and the next round
  // in one tick. Give the strike and reply their own visible HP readings.
  if(lethal&&!end&&!ambushKo){
   if(!hit)clock=Math.min(clock,lead+(replyTime?advance*.86:span*.46))
   else if(spell.counter&&!wound)clock=Math.min(clock,lead+span*.85)
  }
  const elapsed=clock-lead
  const raw=clamp(elapsed/(replyTime?advance/.53146:span))
  const finish=end&&!lethal?step(elapsed,span*(replyTime?.945:.75),span+stay):0
  // A brief hold at contact gives a heavy hit without a full-screen flash.
  let t=replyTime&&elapsed>=advance?.49+.51*step(elapsed,advance,span):
   raw<.34?raw:raw<.405?.34+(raw-.34)*.19:.35235+(raw-.405)*.64765/.595
  if(finalTurn&&t>=.49){
   if(hit&&(!s.blade||second))return terminal(s)
   t=.49
  }
  const openingHit=clock<lead
  const enemyTime=openingHit?step(clock,0,lead):spell.counter?step(t,.49,1):0
  const responding=enemyTime>0&&enemyTime<1,contactTime=boss&&dual?.66:.51,when=.49+.51*contactTime
  const preempt=openingHit?{...spell,twice:false,heavy:false,enraged:false,blocked:spell.earlyGuard}:spell
  if(!openingHit&&!wind&&!ambushKo){
   wind=true;scene.dataset.phase='wind'
   if(first&&(!early||!touch))note.textContent=[(r.rewound?'沙漏逆转':''),...r.active].filter(Boolean).join(' · ')
   else if(!touch)note.textContent=''
   if(first)cue('wind',sel)
  }
  if(!openingHit&&!reply&&t>=.49&&spell.counter&&!finalTurn){
   reply=true;scene.dataset.phase='cast'
   if(boss)lord(k,'cast')
   const what=boss?spell.title:spell.twice?'连击':foe.tag
   if(!touch||boss||dual)note.textContent=what
  }
  const thrust=[156,132,32,42][sel]
  const prep=ambushKo?0:step(t,0,.16),lunge=ambushKo?0:out(step(t,.16,.342)),recover=smooth(step(t,.42,.71))
  const kick=openingHit?.51:contactTime
  const recoil=responding&&(openingHit?s.early:taken)&&!preempt.blocked?Math.sin(step(enemyTime,kick,.97)*PI):0
  const attack=-16*prep*(1-lunge)+thrust*lunge*(1-recover)
  const knock=openingHit&&s.earlyReflect?Math.sin(PI*step(enemyTime,.51,1)):ambushKo?0:Math.sin(PI*Math.sqrt(step(t,.33,spell.counter?.55:.76)))
  const x=attack-17*recoil,y=-12*Math.sin(PI*lunge)+6*prep*(1-lunge)-7*recoil
   -(sel===3?14*Math.sin(lunge*(1-recover)*PI*.72):0)
  const [dx,dy,deg]=footwork(k,boss,enemyTime)
  const move=knock*(end?25:14)+dx
  if(finalTurn)lastPose={x,y,angle:-prep*6*(1-lunge)+7*lunge*(1-recover)-recoil*7,move,dy:dy-5*knock}
  const fade=smooth(finish)
  const pose=globalThis.Actors?.pose
  if(pose){
   const heroAction=recoil?'hurt':ambushKo?'idle':!openingHit&&t<.115?'move':t>=.115&&t<.6?'attack':'idle'
   const enemyAction=responding?'attack':knock>.01?'hurt':!openingHit&&t<.165?'move':'idle'
   pose(heroPic,'mobs',8,heroAction,recoil?step(enemyTime,kick,.97)*320:heroAction==='attack'?(t-.115)*865:clock)
   pose(foePic,sprite[0],sprite[1],enemyAction,responding?420*enemyTime:enemyAction==='hurt'?330*step(t,.33,spell.counter?.55:.76):clock)
  }
  // Distance is measured in sprite widths to remain stable on phone rotation.
  cast.style.transform='translate('+(x/1.56)+'%,'+y/1.56+'%) rotate('+(-prep*6*(1-lunge)+7*lunge*(1-recover)-recoil*7)+'deg)'
  const size=boss?1.92:1.56
  target.style.transform='translate('+(move/size)+'%,'+(dy-5*knock-fade*16)/size+'%) rotate('+(deg+knock*9+fade*13)+'deg)'
  target.style.opacity=(1-fade)*(!boss&&k===4?1-.38*Math.sin(PI*enemyTime):1)
  const shock=touch?Math.sin(step(t,.33,.54)*PI)*.55:Math.sin(step(t,.33,.55)*PI*3)*(1-step(t,.33,.55))
  floor.style.setProperty('--castX',(27+x/6.4)+'%')
  floor.style.setProperty('--targetX',(73+move/6.4)+'%')
  floor.style.transform=boss?'none':'translateX('+(shock*3+recoil*1.5)+'px) scale('+(1+.024*lunge*(1-recover))+')'
  c.clearRect(0,0,640,314)
  const lamp=boss?Lords.source(k,474+move,229+dy-5*knock-fade*16,deg+knock*9+fade*13):null
  if(boss){
   Lords.raise(rear,preempt,enemyTime,474+move,150+dy,lamp)
   const beat=responding?enemyTime<.35?'charge':!openingHit&&dual&&enemyTime<.57?'first':enemyTime<kick?'flight':enemyTime<kick+.13?'contact':'trail':finish?'fall':''
   if(scene.dataset.beat!==beat)scene.dataset.beat=beat
  }
  if(boss&&first&&!early)Lords.omen(c,k,step(t,0,.33))
  if(!openingHit&&!ambushKo){
   c.save();c.translate(453,172)
   strike(c,sel,replyTime&&responding?Math.min(1,.49+enemyTime*1.8):t,phase%2?-1:1)
   c.restore()
  }
  if(responding){
   if(boss)Lords.cast(c,preempt,enemyTime,lamp)
   else{c.save();c.translate(175,174);retreat(c,.52+enemyTime*.48,k);c.restore()}
  }
  if(boss&&finish)Lords.fade(c,k,finish)
  const deferred=s.replyReflect
  const direct=s.hit-deferred-(s.earlyReflect||0)
  // Pre-emptive damage lands before the player's strike. Never fold that
  // contact (or its reflection) into damage from the later counterattack.
  if(early&&!ambushed&&clock>=lead*.51){
   ambushed=true
   setHero(s.hp+taken)
   setFoe(s.enemyHp+deferred+direct)
   if(s.early)cue('hurt',sel)
   note.textContent='敌人先攻'+(s.early?'　承伤 '+s.early:spell.earlyGuard?'　格挡':'　无伤')+(s.earlyReflect?'　反伤 '+s.earlyReflect:'')
  }
  if(!ambushKo&&!hit&&t>=.33){
   hit=true;cue('impact',sel)
   setFoe(s.enemyHp+deferred+s.blade)
   if(!reply){
    scene.dataset.phase='impact'
    const key=(finalTurn?s.note.replace(/(?: · )?致命 · .+$/,''):s.note).split(' · ').filter(v=>v!=='先攻').slice(0,2).join(' · ')
    note.textContent=touch&&!direct?'未破防':(key?key+'　':'')+'造成 '+direct+' 点伤害'
   }
  }
  if(s.blade&&t>=.43){
   if(!second){second=true;setFoe(s.enemyHp+deferred)}
   if(t<.65){
    c.save();c.translate(454,162);c.rotate(.62)
    impact(c,step(t,.43,.65),0,-1);c.restore()
   }
  }
  if(dragonSignal&&!openingHit&&!ambushKo&&(eclipse||bell)){
   const secondEvent=bell&&(!eclipse||t>=.67)
   dragonSignal.hidden=t<.31||t>.98
   dragonSignal.textContent=secondEvent?'最后钟声'+(r.rescue?' · 营地驰援':''):'日蚀 · '+r.phase.name
   if(t>.31&&t<.95){
    const u=step(t,.31,.95)
    c.save();c.globalAlpha=.8*Math.sin(Math.PI*u)
    c.strokeStyle=secondEvent?'#ffdda0':'#de654e'
    c.lineWidth=3*(1-u)+.5;c.beginPath()
    c.ellipse(secondEvent?175:475,177,72+90*u,76+83*u,0,0,Math.PI*2);c.stroke();c.restore()
   }
  }
  if(!wound&&spell.counter&&t>=when){
   wound=true
   if(taken)cue('hurt',sel)
   setHero(s.hp)
   if(deferred)setFoe(s.enemyHp)
   if(reply){
    if(touch&&!boss&&!dual)note.textContent=direct?'造成 '+direct:'未破防'
    note.textContent+=(taken?(dual?'　共承伤 ':'　承伤 ')+taken:block?'　格挡':'　无伤')+(deferred?'　反伤 '+deferred:'')
   }
  }
  if(openingHit){
   float(foeNum,s.earlyReflect?'−'+s.earlyReflect:'',enemyTime,.51)
   float(heroNum,s.early?'−'+s.early:spell.earlyGuard?'格挡':'',enemyTime,.51)
   heroNum.classList.toggle('duelBlock',!s.early)
  }else{
   if(ambushKo)foeNum.style.opacity=0
   else if(deferred&&wound)float(foeNum,'−'+deferred,t,when)
   else float(foeNum,direct?'−'+(direct-(second?0:s.blade)):'未破防',replyTime&&responding?Math.min(1,.49+enemyTime*2.7):t,.33)
   float(heroNum,taken?'−'+taken:spell.counter&&block?'格挡':'',t,when)
   heroNum.classList.toggle('duelBlock',!taken)
  }
  if(t>(spell.counter?.9:.68)&&!release)scene.dataset.phase='recover'
  if(!lethal&&end&&t>=(spell.counter?.98:.84)&&!release){
   release=true;cue('finish',sel);scene.dataset.phase='finish'
   meter(heroHp,bar,r.after,r.maxHp)
   note.textContent=(r.loss?'承伤 '+r.loss:'无伤')+(r.heal?'　回血 '+r.heal:'')+'　战后生命 '+r.after
  }
  if(clock>=lead+span+(end?stay:0)){
   if(end)return true
   start(phase+1)
  }
  return false
 }
 function start(i,paid=false){
  phase=i;clock=0;hit=wound=wind=reply=ambushed=second=false
  const s=steps[i]
  if(lethal){
   shot=null;lastPose=null;scene.dataset.round=s.to
   scene.dataset.attempt=retry?'previous':'final'
   if(s.blood&&!paid){
    offering=true;scene.dataset.phase='blood'
    note.textContent='血契 · 献出 '+s.blood+' 点生命'
    count.textContent='第 '+s.round+' 回合'
    heroNum.classList.remove('duelBlock')
    return
   }
  }
  if(dragonSignal)dragonSignal.hidden=true
  if(s.blood)setHero(life-s.blood)
  count.textContent='第 '+s.round+' 回合'
  if(s.spell.early){
   scene.dataset.phase='ambush'
   note.textContent=(s.blood?'血契 −'+s.blood+'　':'')+(boss?foe.tag+' · ':'')+'先攻'
   if(boss&&!(lethal&&s.fatal==='early'))lord(k,'cast')
  }else scene.dataset.phase='wind'
 }
 if(entering){
  scene.dataset.phase='enter'
  title.style.opacity='0'
  note.textContent=foe.tag+'　·　弱点 '+foe.weak
  lord(k,'enter')
 }else start(0)
 return new Promise((resolve,reject)=>{
  let token,stopped=false
  const stop=err=>{
   if(stopped)return
   stopped=true
   document.removeEventListener('visibilitychange',visibility)
   window.removeEventListener('pagehide',visibility)
   cancelAnimationFrame(token)
   rate.onclick=null
   if(lethal){if(scene.isConnected)blacken();else clearFatal()}
   c.clearRect(0,0,640,314)
   rear?.clearRect(0,0,640,314)
   if(err)reject(err);else resolve(speed===2)
  }
  const visibility=e=>{if(document.hidden||e.type==='pagehide')stop()}
  function frame(now){
   try{
    if(skip()||reduce.matches||!scene.isConnected)return stop()
    clock+=last?Math.min(100,now-last)*speed:0;last=now
    if(draw())stop();else token=requestAnimationFrame(frame)
   }catch(e){stop(e)}
  }
  document.addEventListener('visibilitychange',visibility)
  window.addEventListener('pagehide',visibility)
  token=requestAnimationFrame(frame)
 })
}
function quick(host,o,sel,fast){
 const el=document.createElement('canvas')
 el.className='duelQuick'
 el.style.left=(o.x+.5)*100/13+'%';el.style.top=(o.y+.5)*100/13+'%'
 host.appendChild(el)
 const c=setup(el,400,400),start=performance.now()
 function frame(now){
  const t=clamp((now-start)/(fast?245:380))
  if(t>=1||!el.isConnected||reduce.matches){el.remove();return}
  c.clearRect(0,0,400,400)
  c.save();c.translate(210,204);strike(c,sel,.14+t*.86,1);c.restore()
  requestAnimationFrame(frame)
 }
 frame(start)
}
return Object.freeze({run,stage,quick,moving,clearQuick,clearFatal})
})()
