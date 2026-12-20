// The stage consumes resolved, immutable Forge turns. No cues can grant hits.
globalThis.Lords=(()=>{
'use strict'
const names=['hart','monarch','colossus','infernal','seraph','wyrm']
const bodyId=id=>id<6?id:[1,3,4,5][id-6]
const captions=['鹿角又分杈了。谁的信没到？','王没张嘴，千副牙齿在说话。','炉门上有个小小的手印。','“快跑！”火里有人在喊。','羽毛还没落地，灯就灭了。','它抱紧了最后的太阳。',
 '退潮了。堤下还站着一个人。','红月从铁水里升了起来。','她低着头，正往羽毛上写地址。','“这儿的天，一次也没亮过。”']
const hues=['#7be9b3','#c995ff','#ffa75b','#ff6339','#ffe5a3','#ffb447']
const depthInk=['#75ecd9','#ff9273','#d3c3ff','#84c8ff']
const step=(v,a=0,b=1)=>Math.max(0,Math.min(1,(v-a)/(b-a)))
const ease=t=>1-(1-t)**3
function panel(e,intro=false){
 const k=e.id,awaken=e.awakened?' lordEclipse':''
 return '<div class="'+(intro?'lordOpening':'enemy encounter lordCard')+' lord-'+names[bodyId(k)]+(k>=6?' deepLord depth'+k:'')+awaken+'">'+
  '<div class="lordArt">'+(intro?'<canvas aria-hidden="true"></canvas>':'')+'</div><div class="lordCopy"><div class="lordMark">第 '+e.floor+' 层　·　'+(e.awakened?'蚀相':'守关者')+'</div>'+
  '<h3>'+e.name+'</h3>'+(intro?'<div class="lordLine">'+captions[k]+'</div>':
   '<div class="lordTactic"><b>'+e.tag+'</b>　弱点 · <em>'+e.weak+'</em></div><div class="foeStats"><span>生命 '+e.hp+'</span><span>攻击 '+e.atk+'</span><span>防御 '+e.def+'</span></div>')+
  '</div></div>'
}
// Read the notes and health snapshots, including reflection kills. A blocked
// response can still happen at zero loss. A stun cancels it altogether.
function plan(e,log){
 let heat=0
 return log.map((v,i)=>{
  const early=v.opening??v.note.includes('先攻'),twice=v.note.includes('连击')
  const stopped=/麻痹|时停|踏月|封印打断|冻结/.test(v.note)
  const blocked=/镜返|圣壁|免疫|格挡|闪避|挡刀/.test(v.note)&&v.counter===(v.early||0)+(v.blood||0)
  const counter=v.reply??(!stopped&&(v.enemyHp>0||(!early&&(v.counter>0||v.reflect>0))||twice))
  const earlyGuard=early&&!v.early&&/镜返|圣壁|免疫|格挡|闪避/.test(v.note)
  const heavy=e.kind==='boss'&&counter&&[1,2,6].includes(e.id)&&(i+1)%3===0
  const half=(v.enemyHp+(v.replyReflect??v.reflect))*2<=e.hp
  const enraged=half&&(e.id===0||(e.id===5&&!v.strategy)||e.id===9)
  if(counter&&e.id===3)heat=Math.min(5,heat+1)
  if(e.id===7)heat=i%4+1
  const accent=twice?'连击':heavy?'重击':enraged?'半血强化':heat?e.id===7?'升温 '+heat+'/4':'蓄怒 '+heat+'/5':''
  const title=e.tag+(accent?' · '+accent:'')
  return {k:e.kind==='boss'?bodyId(e.id):e.id,actual:e.id,early,earlyGuard,twice,counter,blocked,heavy,enraged,heat,title,priority:twice?4:heavy?3:counter?2:1}
 })
}
const cache=new Map()
function path(c,d,color,width=0){
 if(!cache.has(d))cache.set(d,new Path2D(d))
 if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke(cache.get(d))}
 else{c.fillStyle=color;c.fill(cache.get(d))}
}
function tint(c,x,y,u,v,...colors){
 const grad=c.createLinearGradient(x,y,u,v)
 colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color))
 return grad
}
function glow(c,x,y,r,color,opacity){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,color+'00')
 c.save();c.globalAlpha*=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function ring(c,x,y,r,h,color,width,angle=0){
 c.beginPath();c.ellipse(x,y,r,h,angle,0,Math.PI*2)
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function flare(c,x,y,scale,color){
 c.save();c.translate(x,y);c.scale(scale,scale)
 path(c,'M0 -33 L6 -5 L48 1 L6 6 L0 33 L-6 6 L-48 1 L-6 -5Z',color);c.restore()
}
const PI=Math.PI,TAU=2*PI,lerp=(a,b,u)=>a+(b-a)*u
const swell=(t,start,peak,end)=>step(t,start,peak)*(1-step(t,peak,end))
const veil=(t,on,bright,dim,off)=>step(t,on,bright)*(1-step(t,dim,off))
const openingMs=[1850,1820,1780,1740,1920,2030]
// A stroke of light runs along a cubic curve. Head and tail are separate,
// so a living branch or a rivulet of fire can grow, stop and die back.
function route(points,t){
 const [x,y,a,b,d,e,f,g]=points,q=1-t
 return [x*q*q*q+3*a*q*q*t+3*d*q*t*t+f*t*t*t,y*q*q*q+3*b*q*q*t+3*e*q*t*t+g*t*t*t]
}
function trace(c,points,tail,head,color,width){
 if(head<=tail)return
 c.beginPath()
 c.moveTo(...route(points,tail))
 for(let i=1;i<=16;i++)c.lineTo(...route(points,lerp(tail,head,i/16)))
 c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function spark(c,x,y,color,a,r=1){
 if(!a)return
 c.save();c.globalAlpha*=a;glow(c,x,y,46*r,color,.9)
 c.translate(x,y);c.rotate(-.19);c.scale(1,.33)
 flare(c,0,0,r*.98,'#fff9da')
 c.restore()
}
function leaf(c,x,y,a,z,gold){
 c.save();c.translate(x,y);c.rotate(a);c.scale(z,z)
 const bright=gold?'#ffdf8c':'#c2ffad',dim=gold?'#915325':'#1b604d'
 path(c,'M-1 17 Q-18 -2 1 -22 Q17 2 -1 17',tint(c,-6,-8,10,5,bright,dim))
 path(c,'M-2 23 Q1 14 0 -13 L1 5Z',bright)
 c.restore()
}
function mote(c,x,y,z,a,color){
 c.save();c.translate(x,y);c.rotate(a);c.scale(z,z)
 path(c,'M-2 0 L2 -10 L1 -3 L3 -4 L1 5 L-2 1Z',color)
 c.restore()
}
function shard(c,x,y,s,angle,color,shade){
 c.save();c.translate(x,y);c.scale(s,s);c.rotate(angle)
 path(c,'M-14 1 L-7 -7 L12 -9 L8 7 L-2 10Z',shade)
 path(c,'M-14 1 L-7 -7 L12 -9 L-1 1Z',color)
 path(c,'M-2 10 L-1 1 L12 -9Z','#fff1c43b')
 c.restore()
}
function fog(c,x,y,w,h,color,opacity){
 c.save();c.translate(x,y);c.scale(w,h);glow(c,0,0,1,color,opacity);c.restore()
}
function down(c,x,y,z,angle){
 c.save();c.translate(x,y);c.scale(z,z);c.rotate(angle)
 path(c,'M-19 16 Q-25 5 -17 -6 L-16 1 Q-3 -18 31 -21 Q23 -9 14 -1 L10 -3 L10 1 Q-1 15 -19 16Z',
  tint(c,2,-15,2,15,'#fff9e3','#e1c095','#aa793a'))
 path(c,'M-32 21 Q-9 11 21 -15 Q-3 12 -32 21','#fffbe1')
 c.restore()
}
// These 780 x 334 layout coordinates refer to the whole painting. The
// canvas and painting share the same crop and never move independently.
function forest(c,t){
 const breeze=step(t,.18,.9),lit=veil(t,.23,.47,.66,.87)
 // A letter caught on the antler lights up. Only a torn corner escapes.
 fog(c,321-211*t,228+30*t,248,44,'#9fe3d2',.21)
 fog(c,252+123*t,273,331,72,'#89b5b2',.26)
 const antler=[417,139,461,107,514,65,549,113]
 const head=ease(step(t,.12,.54)),tail=ease(step(t,.34,.78))
 trace(c,antler,tail,head,'#ffc86258',8)
 trace(c,antler,tail,head,'#fff0ad',1.7)
 glow(c,412,162,42,'#ffc169',swell(t,.02,.23,.67))
 if(breeze>0){
  const x=417-130*breeze+31*Math.sin(breeze*TAU),y=175+124*breeze
  c.save();c.translate(x,y);c.rotate(2.6*breeze)
  c.globalAlpha*=1-step(t,.71,.9)
  path(c,'M-13 -4 L4 -6 L10 -10 L7 3 L-8 10 L-6 4Z',tint(c,-5,-9,0,7,'#ffe9b8','#b28358'))
  path(c,'M-7 5 L4 -6 L7 3Z','#fff5db8f');c.restore()
 }
 spark(c,573,146,'#7af589',lit,.65)
 for(let i=0;i<3;i++){
  const d=(t+i*.34)%1
  leaf(c,540+148*i-198*d+32*Math.sin(d*6+i),-22+384*d,5*d+i*.9,.49+i*.14,i===1)
 }
}
function crypt(c,t){
 // The sceptre awakens the crown. Three wisps trail back to the throne.
 const chains=[[737,68,678,124,660,9,550,30],[550,30,544,88,604,34,593,91],[550,30,518,61,554,84,543,121]]
 const power=veil(t,.15,.43,.64,.9)
 for(let i=0;i<3;i++){
  const u=step(t,.08+i*.12,.56+i*.1),head=ease(u)
  trace(c,chains[i],u*u,head,'#9949dd50',11)
  trace(c,chains[i],u*u,head,'#e6b4ff',2.4)
  const path=[429+i*18,169,342+i*51+67*Math.cos(t*7+i),117,509-i*44+52*Math.sin(6*t),102,406+i*29,17-40*t]
  trace(c,path,.06,.99,'#9f52ff30',8)
  trace(c,path,.14,.89,'#df8aff6d',1.4)
 }
 spark(c,737,73,'#ba60ff',swell(t,0,.17,.44),.99)
 spark(c,552,34,'#dc85ff',swell(t,.07,.31,.66),.96)
 for(const [x,y] of [[593,91],[543,121]]){
  glow(c,x,y,35,'#ba45ff',power*.92)
  const flicker=[x,y+2,x-11,y-8,x+24*Math.cos(t*13),y-21,x-5,y-40*power]
  trace(c,flicker,0,.88,'#df61ff',3.2*power+.1)
  trace(c,flicker,0,.45,'#fff7ff',1.6)
 }
 glow(c,671,270,32,'#bc6aff',power*.76)
}
function foundry(c,t){
 const heat=veil(t,.03,.32,.56,.88),pressure=step(t,.33,.77)
 // Keep the furnace bars solid in front of the light.
 c.save();c.globalAlpha*=heat
 path(c,'M583 310 L581 279 L589 263 L591 304Z M600 296 L600 246 L619 222 L623 288Z M632 284 L628 215 L650 204 L655 278Z M668 276 L664 198 L683 198 L690 275Z M701 280 L694 198 L713 205 L719 286Z M730 290 L725 217 L740 230 L746 288Z',
  tint(c,633,174,634,288,'#ed411105','#ff991799','#fffbd7'))
 glow(c,667,259,116,'#ff8228',.32)
 c.restore()
 spark(c,612,119,'#ff861e',swell(t,.23,.48,.75),.93)
 glow(c,571,135,20,'#ff9620',heat*.78)
 // The shoulder valve releases steam, then both chimneys catch up.
 for(let i=0;i<9;i++){
  const u=(t*.9+i/9)%1
  const v=veil(u,0,.15,.74,1)
  fog(c,500-209*u,210-141*u+12*Math.sin(i+7*t),22+u*63,15+u*61,'#ffe3ce',v*(.11+.43*pressure))
  for(const x of [522,718])fog(c,x+97*u,64-98*u,30+42*u,15+u*34,'#d9b39d',.19*v)
 }
 for(let i=0;i<8;i++){
  const v=(t*1.26+i/8)%1
  mote(c,443+37*Math.sin(i*61)-64*v,197-v*144,.37+i*.032,-.32,i%2?'#ff8233':'#ffe39a')
 }
}
function inferno(c,t){
 const rage=swell(t,.12,.49,.85)
 // Sparks travel along the broken masonry rather than across the text.
 const fissures=[[592,273,570,241,543,271,482,240],[565,265,531,261,523,294,482,291],[416,206,453,183,461,220,492,203]]
 for(let i=0;i<fissures.length;i++){
  const head=ease(step(t,.14+i*.06,.56)),tail=step(t,.5,.85)
  trace(c,fissures[i],tail,head,'#ff41075e',9)
  trace(c,fissures[i],tail,head,'#ffb13c',1.8)
 }
 glow(c,529,124,19,'#ffe271',rage)
 spark(c,529,124,'#fa621b',rage,.55)
 for(const [x,y,dx,dy] of [[522,84,76,-106],[600,137,93,-43],[346,283,-26,-128]]){
  for(let i=0;i<4;i++){
   const u=t*16+i*.9,v=(i-1.5)*7
   const flame=[x+v,y,x+v+Math.sin(u)*23,y-53,x+dx*.78+15*Math.cos(u),y+dy+24,x+dx+23*Math.sin(u),y+dy]
   trace(c,flame,.09,.87,'#ff542825',9)
   trace(c,flame,.11,.76,'#ffc34161',2)
  }
 }
 for(let i=0;i<6;i++){
  const v=step(t,.21+.054*i,.76+.054*i)
  if(v>0&&v<1)shard(c,749-107*v+(i%3)*12,130-59*v+290*v*v+13*i,.23+(i%3)*.21,6*v+i,'#e47838','#45191e')
 }
 for(let i=0;i<8;i++){
  const v=(t*.96+i/8)%1
  mote(c,305+i*21+123*v+18*Math.sin(v*7+i),343-380*v,.45+(i%3)*.22,.38,'#ffab42')
 }
}
function heaven(c,t){
 const dark=step(t,.45,.83),a=t*TAU+.98
 // Far windows go dark as the feather slips from the angel's hand.
 for(let i=0;i<6;i++){
  const x=244+15*i,y=202+i*2.9
  glow(c,x,y,9,'#ffc875',(1-step(t,.38+i*.047,.53+i*.047))*.66)
 }
 fog(c,287,260,150,76,'#061022',dark*.74)
 c.save();c.translate(512,52);c.rotate(-.421)
 const x=73*Math.cos(a),y=18*Math.sin(a)
 spark(c,x,y,'#ffe38b',1-dark*.72,1)
 c.restore()
 spark(c,593,231,'#fffac1',swell(t,.02,.26,.52),1.16)
 spark(c,507,126,'#ffcf6b',swell(t,.32,.58,.86),.65)
 const v=step(t,.15,.87),u=ease(v)
 const drop=[593,230,543,173,443,247,376,334]
 const [px,py]=route(drop,v)
 trace(c,drop,Math.max(0,v-.29),v,'#ffec9268',2)
 if(v>0&&v<1)down(c,px,py+12*Math.sin(v*8),.25+.61*u,-.6+v*3.1)
}
function night(c,t){
 const phase=ease(step(t,.08,.72)),x=502,y=249
 const light=veil(t,0,.19,.41,.82),shadow=step(t,.37,.81)
 // Eclipse limited to the sun between the claws. Foreground talons remain visible.
 glow(c,x,y,103,'#ff9221',light*.89)
 c.save()
 c.clip(new Path2D('M463 237 Q466 211 500 211 Q540 205 544 254 L527 269 Q509 273 494 291 L474 284 Q478 247 504 247 Q487 235 463 237Z'))
 c.beginPath();c.arc(x+30-31*phase,y-31+29*phase,33+6*phase,0,TAU)
 c.fillStyle=tint(c,490,213,523,280,'#582214','#17101a','#210d15');c.fill()
 c.strokeStyle='#ffbe53';c.lineWidth=2.2;c.stroke();c.restore()
 glow(c,x+27,y+11,30,'#ffab41',light*.81)
 fog(c,280,176,226,223,'#030617',shadow*.64)
 spark(c,560,124,'#ff8e19',swell(t,.21,.63,.89),.69)
 const angle=-.4+t*3.4
 spark(c,x+36*Math.cos(angle),y+37*Math.sin(angle),'#ffbf45',swell(t,.05,.37,.68),.55)
}
const paintings=[forest,crypt,foundry,inferno,heaven,night]
// Echoes below the thirtieth floor use the old silhouettes, but the tide,
// red moon, shadow quills and counter-clock have separate trajectories.
function dial(c,x,y,r,t,ink){
 c.save();c.translate(x,y);c.rotate(-t*.6)
 ring(c,0,0,r,r,ink,1.4)
 for(let i=0;i<12;i++){
  const mark=i%3===0
  c.rotate(PI/6);c.fillStyle=mark?'#e8faff':ink
  c.fillRect(-1.2,-r-2,2.4,r*(mark?.14:.06))
 }
 c.rotate(-t*2.7)
 c.beginPath();c.moveTo(-3,r*.14);c.lineTo(0,-r*.88);c.lineTo(3,r*.14)
 c.fillStyle=ink;c.fill()
 c.restore()
}
function moon(c,x,y,r,t){
 c.save();c.translate(x,y)
 glow(c,0,0,r*2.1,'#ff4227',.65)
 c.fillStyle=tint(c,0,-r,0,r,'#ffcb73','#ee5022','#670f29')
 c.beginPath();c.arc(0,0,r,0,TAU);c.fill()
 ring(c,0,0,r,r,'#ffd49d',1.6)
 for(let i=0;i<3;i++){
  const u=(i+1)/4,a=u*PI+t
  ring(c,Math.sin(a)*r*.13,0,r*(1.15+u*.37),r*.22,'#ffcf818c',1.3,a*.39-.6)
 }
 c.restore()
}
function depthEntrance(c,z,t){
 const ink=depthInk[z],rise=ease(step(t,.03,.64))
 if(z===0){
  for(let i=0;i<4;i++){
   const y=310-i*16-60*rise
   trace(c,[251,y+23,460,y-89,546,y+89,814,y-38],0,rise,ink+'4b',i===0?37:3)
  }
  for(let i=0;i<11;i++){
   const u=(i*.37+t)%1
   ring(c,408+31*i+Math.cos(9*u)*12,345-u*260,1+i%4,1+i%4,'#c9faffb3',1.3)
  }
  fog(c,516,320,283,120,ink,.58)
 }else if(z===1){
  moon(c,687,328-211*rise,46,2*t)
  for(let i=0;i<8;i++)mote(c,353+i*46,348-215*((t+i*.23)%1),.7,.62,'#ffae72')
  fog(c,594,356,276,105,'#ff5532',.72)
 }else if(z===2){
  for(let i=0;i<6;i++){
   const u=step(t,i*.07,.96)
   down(c,418+i*65+33*Math.sin(5*u),-50+345*u,.24+.10*i,5*u+i)
  }
  trace(c,[796,187,652,303,475,144,316,263],0,rise,ink+'a8',1.9)
 }else{
  c.globalAlpha*=.69
  dial(c,492,243,122,t,ink)
  glow(c,492,243,68,ink,.42)
 }
}
function depthStage(c,s,t,x,y,alpha){
 const z=s.actual-6,ink=depthInk[z],q=ease(step(t,.02,.53))
 c.save();c.globalAlpha=alpha
 c.fillStyle=tint(c,0,0,0,314,'#070c2383','#15143233','#010c1fd0');c.fillRect(0,0,640,314)
 glow(c,x,y,124,ink,.59)
 if(z===0){
  for(let i=0;i<3;i++)ring(c,175,236,24+98*q+i*19,6+22*q+i*4,ink+'ad',1.9)
  fog(c,305,264,286,62,'#12bfcb',.45)
 }else if(z===1){
  const r=25+q*(s.heat||1)*7
  moon(c,342,240-q*166,r,t)
  fog(c,320,266,340,58,'#df281d',.8)
 }else if(z===2){
  for(let i=0;i<2;i++)ring(c,354,68,97*q,24*q,ink,2,i?-.4:.4)
  fog(c,170,280,222,89,'#944de2',.55)
 }else{
  dial(c,173,157,80+q*32,t,s.enraged?'#df91ff':ink)
  fog(c,171,169,179,179,'#091832',.33)
 }
 c.restore()
}
// Build a pointed silhouette around a curved centreline. The tail narrows
// as the cast advances and the head curls off in a separate highlight.
function plume(c,points,tail,head,r,shade,color){
 if(head-tail<.001)return
 const rail=[],tip=[],segments=27
 for(let i=0;i<=segments;i++){
  const u=i/segments,t=lerp(tail,head,u)
  const [x,y]=route(points,t)
  const [a,b]=route(points,t-.003),[d,e]=route(points,t+.003)
  const width=r*Math.sin(PI*u)**.74*(.24+u)*Math.sqrt(head-tail)
  const norm=width/Math.max(.01,Math.hypot(d-a,e-b))
  rail.push([x+(e-b)*norm,y-(d-a)*norm])
  tip.push([x-(e-b)*norm,y+(d-a)*norm])
 }
 const [x,y]=rail[0],[a,b]=tip.at(-1)
 c.save()
 c.fillStyle=tint(c,x,y,a,b,shade+'00',shade+'a6',color+'cc','#f6fbff')
 c.beginPath();c.moveTo(x,y)
 for(const p of rail)c.lineTo(...p)
 for(const p of tip.reverse())c.lineTo(...p)
 c.closePath();c.fill()
 c.strokeStyle=tint(c,x,y,a,b,color+'00',color,'#fff8cf')
 c.lineWidth=1.7;c.lineJoin='round';c.stroke()
 c.restore()
}
function depthCast(c,s,t,lamp){
 const z=s.actual-6,ink=depthInk[z]
 const x=lamp[0]-[60,17,56,37][z],y=lamp[1]+[51,65,72,69][z]
 c.save()
 const signal=veil(t,0,.15,.26,.38)
 if(signal){
  glow(c,x,y,60,ink,signal*.72)
  spark(c,x,y,ink,signal,.96)
 }
 for(const at of s.twice?[.39,.66]:[.51]){
  const a=step(t,at-.29,at),b=step(t,at,at+.34)
  if(a<=0||b>=1)continue
  c.save()
  c.globalAlpha*=veil(t,at-.29,at-.23,at+.07,at+.34)
  if(z===0){
   const wave=[x,y,358,263,280,303,172,170]
   plume(c,wave,b,a,s.heavy?35:23,'#095a85',ink)
   trace(c,[x-9,y+7,342,304,271,260,166,174],b,a,'#9cfff2ad',2)
   const [tx,ty]=route(wave,a)
   c.save();c.translate(tx,ty)
   c.rotate(-.5*a)
   path(c,'M120 43 Q15 69 -13 27 Q-45 -39 37 -44 Q16 -29 27 -13 Q-16 -12 11 14 Q29 39 120 43Z',tint(c,0,-45,0,65,'#dbffff','#5cdbea','#025c94b0'))
   c.restore()
   for(let i=0;i<9;i++)ring(c,169+(i-4)*33*b,225-(168+61*Math.sin(7*i))*b+70*b*b,2+i%3,2+i%3,'#ccfcff',1.6)
  }else if(z===1){
   const pts=[342,74,330,84,277,86,173,188]
   plume(c,pts,b,a,25+s.heat*4,'#ac1c25','#ff8c37')
   trace(c,pts,b,a,'#fff8b9a3',3)
   const [tx,ty]=route(pts,a)
   moon(c,tx,ty,Math.max(1,(1-b)*(11+5*s.heat)),t*2)
   if(b)for(let i=0;i<9;i++)shard(c,175+(i-4)*36*b,211-(234+103*Math.cos(7*i))*b+209*b*b,.25+.07*(i%4),i+8*b,'#ffbc63','#bb2030')
  }else if(z===2){
   const reversed=at===.66
   for(const j of [-1,0,1]){
    const pathQ=[380+j*30,reversed?269:31,303,reversed?297:-24,236,135+j*25,178+j*15,178]
    plume(c,pathQ,b,a,9,'#642b92',ink)
    trace(c,pathQ,b,a,'#fffad891',1.8)
    const [tx,ty]=route(pathQ,a)
    down(c,tx-b*(70+24*j),ty+67*b,1.02-.4*Math.abs(j),reversed?1.39+b*3:-.12-b*3)
   }
  }else{
   const twist=at===.66?-1:1,blade=[x,y,286,160+158*twist,289,119-149*twist,178,175]
   const tone=s.enraged?'#f3b0ff':ink
   plume(c,blade,b,a,16,'#0c0d28',tone)
   trace(c,blade,b,a,'#081326',3)
   const [tx,ty]=route(blade,a)
   const radius=7+23*a+40*b
   glow(c,tx,ty,radius*2,tone,.72)
   c.fillStyle='#020b21';c.beginPath();c.arc(tx,ty,radius,0,TAU);c.fill()
   ring(c,tx,ty,radius,radius,tone,2.5)
   if(b)dial(c,tx,ty,radius+31-21*b,-4*b,tone)
  }
  c.restore()
 }
 c.restore()
}
function entrance(c,k,t,actual=k){
 c.clearRect(0,0,780,334)
 c.save()
 const reveal=1-ease(step(t,0,.29))
 if(reveal){
  c.globalAlpha=.74*reveal;c.fillStyle='#040c1b'
  c.fillRect(0,0,780,334)
 }
 c.globalAlpha=veil(t,0,.085,.8,.98)
 if(actual>=6)depthEntrance(c,actual-6,t)
 else paintings[k](c,t)
 c.restore()
}
function branch(c,scale,tip){
 c.save();c.scale(scale,scale)
 const bark=tint(c,-3,-140,23,2,'#ffffde',tip,'#38ba83','#0e674f')
 const leaves=tint(c,-12,-144,8,-56,'#93ffb1','#38b975','#1e6a51')
 path(c,'M-5 0 Q-13 -47 9 -74 Q29 -104 0 -145 Q44 -129 20 -67 Q-1 -31 9 0Z','#185854')
 path(c,'M1 0 Q-9 -56 12 -74 Q28 -108 0 -145 Q38 -119 13 -67 Q-1 -45 7 0Z',bark)
 path(c,'M12 -69 Q-28 -90 -22 -120 Q-25 -98 -36 -108 Q-22 -81 11 -63Z M-3 -32 Q36 -44 46 -75 L46 -47 L66 -54 Q55 -39 0 -23Z',bark)
 path(c,'M29 -107 Q56 -114 53 -141 Q21 -129 29 -107 M-14 -83 Q-31 -88 -50 -84 Q-43 -62 -14 -83',leaves)
 path(c,'M-2 -3 Q-7 -40 14 -76 Q26 -107 4 -140 M-2 -29 Q31 -40 45 -69 M29 -107 L48 -134 M-14 -83 L-46 -82',tip,1.9)
 c.restore()
}
// Pose coordinates in the 135-unit source cells. The pivot is 50% / 90% of
// each portrait, as in duel.css. Only the wind-up frame owns a light source.
const anchors=[[81,22],[70,16],[45,25],[97,25],[43,22],[55,26]]
function source(k,x,y,angle){
 const [u,v]=anchors[k],dx=(u-67.5)*192/135,dy=(v-121.5)*192/135
 const a=angle*PI/180
 return [x+dx*Math.cos(a)-dy*Math.sin(a),y+dx*Math.sin(a)+dy*Math.cos(a)]
}
// The rear layer puts the lighting, ground marks and summoned forms behind
// the characters. Each effect gets coordinates from the current attack pose.
function raise(c,s,t,x,y,lamp){
 const z=s.k,ramp=veil(t,0,.18,.6,1),charge=swell(t,0,.26,.49)
 const color=hues[z]
 c.clearRect(0,0,640,314)
 if(!ramp)return
 if(s.actual>=6){depthStage(c,s,t,x,y,ramp);return}
 c.save()
 c.globalAlpha=ramp
 c.fillStyle=tint(c,0,0,0,314,z===5?'#060618ac':'#050c2054','#0d12200c','#06142d40')
 c.fillRect(0,0,640,314)
 const q=ease(step(t,.05,.53)),fade=1-step(t,.54,.97)
 fog(c,x,y+61,135,55,color,.38*charge)
 glow(c,x,y-3,137,color,.33+.4*charge)
 switch(z){
  case 0:{
   const glowColor=s.enraged?'#fddd8b':'#82ffd6'
   glow(c,182,234,123,glowColor,.26*q)
   const roots=[[407,238,322,274,227,191,48,248],[434,228,302,211,283,288,116,232]]
   for(const pts of roots){
    trace(c,pts,0,q,'#196655',10)
    trace(c,pts,0,q,glowColor,2.4)
    const [u,v]=route(pts,q)
    glow(c,u,v,42,glowColor,.67*fade)
   }
   for(const side of [-1,1]){
    c.save();c.translate(171+side*60,240);c.scale(side,1)
    c.rotate(.5*side-.24)
    c.globalAlpha*=step(t,.27,.53)
    branch(c,s.enraged?1.09:.79,glowColor)
    c.restore()
   }
   break
  }
  case 1:{
   const y0=105-4*q
   fog(c,180,102,113,126,'#a564ff',.38)
   c.globalAlpha*=1-step(t,.22,.5)
   for(let i=0;i<3;i++){
    const pts=[...lamp,330,31,123+51*i,38,119+51*i,y0+28]
    trace(c,pts,step(t,.33,.79),ease(step(t,.03,.41)),'#9252ff4c',17)
    trace(c,pts,step(t,.33,.79),ease(step(t,.03,.41)),'#dfb4fa',1.8)
   }
   ring(c,175,y0,96*q,17*q,'#daa7ff',2)
   ring(c,175,y0,86*q,14*q,'#9952f3',1)
   for(let i=-2;i<=2;i++){
    c.save();c.translate(175+i*34,y0+1+i*i*2)
    c.scale(.78*q,.78*q)
    path(c,'M-7 -1 L-12 -23 L0 -12 L12 -23 L6 -1Z','#d7ad62')
    path(c,'M-5 -3 L0 -24 L4 -3Z','#fef6cb')
    c.restore()
   }
   break
  }
  case 2:{
   fog(c,248,231,202,47,'#e85029',q*.78)
   c.globalAlpha*=step(t,.21,.4)
   for(let i=-1;i<=1;i++){
    c.save()
    c.translate(392-249*q+82*i,241+3*i)
    c.rotate(-.12+i*.14)
    const bevel=tint(c,-21,-18,0,18,'#c93e22','#fff0a3','#fa742c')
    path(c,'M-61 -1 L-9 -7 L-23 -15 L15 -3 L55 -7 L16 3 L30 15 L7 6 L-24 3Z',bevel)
    c.restore()
   }
   break
  }
  case 3:{
   const dx=lerp(x-34,188,q),size=6+s.heat*3
   glow(c,dx,168,100+size,'#ff5730',.66)
   fog(c,dx,226,104,46,'#ff9027',.56)
   for(let i=0;i<5;i++){
    c.save();c.translate(x-12,y-6);c.rotate(-2.44+.37*i);c.translate(0,-84)
    if(i<s.heat){
     glow(c,0,-5,18,'#fa7727',.76)
     path(c,'M-2 0 Q-9 -11 0 -25 L0 -12 L4 -15 L4 -6Z',tint(c,0,-24,0,3,'#ff8a42','#fff388','#f54c26'))
    }
    c.restore()
   }
   break
  }
  case 4:{
   const end=s.twice?1:0
   for(let i=0;i<=end;i++){
    const side=i?-1:1
    const delay=i*.25,u=step(t,delay,.55+delay),v=ease(u)
    c.save();c.translate(184,155);c.rotate(.59*side)
    c.globalAlpha*=veil(u,0,.22,.7,1)
    const gradient=tint(c,-36,0,38,0,'#fff7ad00','#fff4c43b','#ffda8100')
    c.fillStyle=gradient
    c.beginPath();c.moveTo(-38,-241);c.lineTo(40,-241)
    c.lineTo(19,502*v-241);c.lineTo(-19,502*v-241);c.fill()
    c.restore()
   }
   ring(c,x,y-54,87,22,'#ffdb8dde',4,-.21)
   ring(c,x,y-54,94,25,'#fffbe992',2,-.21)
   break
  }
  case 5:{
   const u=step(t,.16,.58),r=90+64*q
   fog(c,207,240,230,64,'#ff8529',.42*u)
   c.save();c.translate(315,158);c.rotate(.24*t)
   for(let i=0;i<7;i++){
    c.rotate(TAU/7);c.beginPath();c.arc(0,0,r+9*(i%2),0,.46)
    c.strokeStyle='#ef9c4652';c.lineWidth=2;c.stroke()
   }
   c.restore()
   break
  }
 }
 c.restore()
}
// Material released after impact. Gravity and initial velocity vary by
// material. Wisps and falling feathers float while hot slag arcs and falls.
function wake(c,s,t){
 const u=step(t,s.twice?.64:.48,1)
 if(!u||u===1)return
 const z=s.k,count=z===4?4:8
 c.save()
 c.globalAlpha*=veil(u,0,.09,.42,1)
 for(let i=0;i<count;i++){
  const j=i%2?1:-1,zeta=.57+.39*Math.cos(17*i)
  const x=177+j*(25+u*(58+zeta*74)),y=224-u*(192+zeta*183)+u*u*192
  if(z===0)leaf(c,x,y-32,6*u+i,.32+zeta*.27,s.enraged)
  else if(z===1){
   const rise=81+143*zeta
   const arc=[177+j*29,215,x,192,155+j*90,137,x,206-rise]
   trace(c,arc,Math.max(0,u-.39),u,'#c589fb81',2.6)
   const p=route(arc,u)
   glow(c,...p,10,'#c493ff',.86)
  }else if(z===2)shard(c,x,y,.36+.38*zeta,i+6*u,'#ffbf62','#6e291c')
  else if(z===3)mote(c,x,y-34*u,.84+.68*zeta,j*(.54-.47*u),'#ffd351')
  else if(z===4)down(c,x,101+u*135+37*Math.sin(5*u+i),.42+.22*zeta,i+4*u)
  else{
   c.save();c.translate(185,160)
   c.rotate(TAU*i/8+Math.sin(i)*.23+u*.18)
   c.translate(0,-39-101*u);c.scale(.41+.4*zeta,1-.34*u)
   path(c,'M0 15 L-3 2 L1 -32 L4 0Z','#ffd578')
   c.restore()
  }
 }
 c.restore()
}
function windup(c,s,t,lamp){
 const u=veil(t,0,.13,.21,.31)
 if(!u)return
 c.save()
 c.globalAlpha*=u
 const z=s.k
 const [px,py]=lamp
 glow(c,px,py,64,hues[z],.74)
 if(z===0){
  for(let i=0;i<3;i++){
   const l=i*TAU/3+6*t
   leaf(c,px+49*Math.cos(l),py+25*Math.sin(l),l,.59,s.enraged)
  }
 }else if(z===1){
  c.save();c.translate(px,py);c.rotate(-.11)
  c.scale(.56,.56)
  path(c,'M0 -39 L20 -4 L0 32 L-20 -4Z',tint(c,-12,-19,23,7,'#fbdaff','#cc58fb','#551d8d'))
  path(c,'M0 -39 L20 -4 L0 -8 L-20 -4Z','#fff1eb')
  c.restore()
 }else if(z===2){
  for(let i=-1;i<=1;i++){
   const point=[px+11*i,py+1,px+13*i,py+12,px+i*26,py+16,px+i*36,py+49]
   trace(c,point,0,.89,'#ffa443a0',3)
  }
 }else if(z===3){
  c.save();c.translate(px,py);c.rotate(-TAU*t)
  for(let i=0;i<3;i++){
   c.rotate(TAU/3)
   path(c,'M41 9 Q28 -33 0 -27 Q44 -53 41 9Z','#ffbf56')
  }
  c.restore()
 }else if(z===4){
  down(c,px,py,.96,-.5)
 }else{
  c.beginPath();c.arc(px,py,29*u,0,TAU)
  c.fillStyle='#10101b';c.fill()
  ring(c,px,py,29*u,29*u,'#ffd792',3)
 }
 spark(c,px,py,hues[z],u,.67)
 c.restore()
}
function thorns(c,t,s){
 const rise=ease(step(t,.13,.64)),back=step(t,.67,1)
 c.translate(184,246)
 ring(c,0,0,96*rise,13*rise,'#96facf',3)
 glow(c,0,-12,90,'#17e6aa',.34)
 for(const j of [-1,1]){
  c.save();c.translate(57*j+12,4);c.rotate(-j*.39*rise+.19*j)
  c.scale(j===1?-1:1,rise*(1-.52*back))
  branch(c,(j===-1?.74:1.01)*(s.enraged?1.16:1),s.enraged?'#ffde8d':'#c5ffea')
  c.restore()
 }
}
function bone(c,h,angle){
 c.save();c.scale(h,h);c.rotate(angle)
 const blade=tint(c,0,-34,0,78,'#6f48bf','#e6acff','#f7efd5')
 path(c,'M0 81 L-10 -24 L-31 -36 L-12 -42 L-12 -56 L0 -73 L12 -56 L12 -42 L31 -36 L10 -24Z','#341c5e')
 path(c,'M0 80 L-7 -28 L0 -33 L7 -28Z','#fff5da')
 path(c,'M0 80 L0 -33 L7 -28Z',blade)
 path(c,'M-32 -36 L-8 -39 L-10 -53 L0 -67 L10 -53 L8 -39 L32 -36 L0 -26Z','#f1d59f')
 path(c,'M0 -57 L7 -48 L0 -36 L-7 -48Z','#9a38e8')
 path(c,'M-26 -36 L0 -31 L26 -36 L0 -26Z','#b48256')
 path(c,'M-5 -49 L0 -56 L5 -49 L0 -51Z M-6 -27 L-1 66 L0 -33Z','#fff8eb')
 c.restore()
}
function judgement(c,t,s){
 const count=s.heavy?5:3
 const a=ease(step(t,0,.5))
 c.translate(171,0)
 glow(c,10,99,118,'#9b47e2',.45)
 ring(c,14,233,83*a,13*a,'#c497f0',2)
 for(let j=0;j<count;j++){
  const k=j-(count-1)/2,x=k*39
  const d=step(t,.02+.064*Math.abs(k),.5+.06*Math.abs(k))
  const y=lerp(-42,153,1-(1-d*d)**3)
  c.save();c.translate(x+15,y)
  c.fillStyle=tint(c,0,-136,0,32,'#bb77ff00','#ab68ee83')
  c.fillRect(-6,-136,12,167)
  bone(c,k===0?1.03:.69,-.2*k)
  c.restore()
 }
}
function piston(c,t,s){
 const a=step(t,.02,.47)**1.5,q=step(t,.6,.9)
 c.translate(435-270*a,229)
 glow(c,0,0,112,'#ff9d20',.55)
 for(let i=0;i<3;i++){
  c.save();c.translate(i*55,0)
  c.rotate((1-i)*.13)
  c.scale(1,(1-q*.48)*(.4+.6*a)*(s.heavy?1.25:.75)*(i===1?1:.78))
  const magma=tint(c,-3,-115,21,0,'#fff5b4','#ff9a32','#db341a','#772e28')
  path(c,'M-21 7 L-17 -67 L-8 -112 L10 -101 L19 -58 L24 5Z','#673527')
  path(c,'M-17 4 L-16 -67 L-7 -111 L-3 -24 L13 -70 L17 8Z',magma)
  path(c,'M-9 4 L-7 -79 L1 -19 L10 -30 L7 6Z','#fff0a2')
  path(c,'M-21 -63 L-11 -91 L-8 -39 L-17 -23Z M9 -86 L18 -57 L10 -50Z M14 -39 L23 -14 L17 -7Z','#64252e')
  path(c,'M-20 -62 L-17 -32 L-11 -92Z M10 -49 L15 -73 L13 -41Z','#e36629')
  c.restore()
 }
 path(c,'M-119 8 L-31 -1 L-56 7 L20 4 L67 -1 L152 5 L221 -7 L157 17 L70 6 L-27 20Z',tint(c,-85,2,221,0,'#fb5525','#ffef9d','#e94b21','#6e272a00'))
 ring(c,0,4,98*a,16*a,'#ffe89c',3)
}
function wildfire(c,t,s){
 const a=step(t,.04,.47)
 c.translate(419-238*(a*a*(3-2*a)),172-28*Math.sin(a*PI))
 c.scale(.75+s.heat*.052,.75+s.heat*.052);c.rotate(-1.35+1.58*a+.4*t)
 glow(c,0,0,111,'#ff391e',.26)
 const edge=tint(c,0,-94,0,97,'#ff471d90','#dc2714c4','#9e0924ee')
 const core=tint(c,31,-87,-50,60,'#ffab2e','#ffe285','#fe6b15','#ca2633')
 path(c,'M92 -62 C-4 -128 -80 -86 -108 12 Q-95 3 -84 -3 Q-108 66 -30 94 Q-55 59 -24 59 Q21 113 110 10 Q28 46 -41 6 Q-45 -45 92 -62Z',edge)
 path(c,'M76 -64 Q-61 -77 -88 25 L-71 13 Q-62 71 -11 74 L-34 48 Q16 75 91 21 Q-20 48 -48 9 Q-45 -56 76 -64Z',core)
 path(c,'M-99 -17 Q-67 -96 35 -88 Q-27 -81 -35 -58 Q-73 -42 -99 -17 M11 82 Q86 55 112 3 Q63 51 11 82','#ff8f27')
 path(c,'M-103 10 Q-93 71 -26 96 Q-81 91 -103 10 M94 -56 Q29 -85 6 -56 Q41 -64 94 -56','#ffc649')
 path(c,'M29 -57 Q-91 -18 -36 38 Q-78 9 -61 -24 Q-47 -47 29 -57 M-32 39 Q5 58 67 32 Q30 61 -32 39','#fff1a4')
}
function quill(c,t,side){
 if(!t||t>=1)return
 const drop=step(t,0,.68)**1.6
 c.save()
 c.globalAlpha*=veil(t,0,.19,.69,1)
 c.translate(182+side*(129-101*drop),36+130*drop)
 c.rotate(side*.64)
 c.scale(side*.78,.88)
 glow(c,0,8,67,'#ffdb9c',.3)
 const plume=tint(c,0,-112,0,82,'#fff8d9','#f2c97a','#c07927','#fff4a3')
 const shaft=tint(c,-51,-10,17,0,'#fffdf0','#fff4d3','#e9a66b')
 path(c,'M-3 92 Q-71 -1 9 -121 Q12 -76 39 -45 L17 -47 L46 -17 L25 -17 L44 8 Q36 45 -3 92Z','#dfa344')
 path(c,'M-3 88 Q-59 2 7 -117 L1 10Z',shaft)
 path(c,'M-3 88 L7 -105 L30 -53 L12 -58 L36 -25 L14 -28 L36 9Z',plume)
 path(c,'M-3 88 L1 -58 L9 -102Z M1 -16 L34 10 L5 -1Z M3 -45 L31 -24 L5 -29Z','#fffbdc')
 path(c,'M-30 -6 L0 14 L-26 5Z M-23 -44 L1 -27 L-19 -33Z M-24 21 L-1 43 L-19 34Z','#cb823b')
 c.restore()
}
function pinions(c,t,s){
 const a=ease(step(t,0,.45))
 ring(c,193,83,92*a,16*a,'#ffe0a6',3,.1)
 ring(c,193,83,101*a,20*a,'#fffbe5',1,.1)
 quill(c,step(t,0,s.twice?.52:.77),1)
 if(s.twice)quill(c,step(t,.38,.98),-1)
}
function eclipse(c,t,s){
 const a=ease(step(t,.02,.55)),ray=step(t,.1,s.twice?.29:.48),burn=step(t,s.twice?.38:.64,.87)
 c.translate(392-88*a,156)
 const r=(32+18*a)*(s.enraged?1.09:1)
 glow(c,0,0,114,'#ff871e',.91)
 c.save();c.rotate(.4-.55*a)
 c.scale(ray,(1-burn*.6)*ray)
 path(c,'M15 -12 L-229 -33 L-152 -6 L-252 -1 L-171 5 L-231 29 L15 10Z',tint(c,-227,0,0,0,'#ff422000','#fb411cbf','#ff9334','#fff395'))
 path(c,'M0 -6 L-242 -15 L-173 -3 L-233 8 L0 6Z','#ffe997')
 path(c,'M-39 0 L-182 -3 L-66 6Z','#fff9e4')
 if(s.twice&&t>.47){
  c.globalAlpha*=step(t,.47,.64)
  c.save();c.rotate(.2*(1-a))
  path(c,'M-49 -63 Q-184 -105 -196 0 Q-145 102 -38 58 Q-246 141 -221 -19 Q-192 -123 -49 -63Z',tint(c,-224,0,-60,0,'#fffad8','#ffaf44','#ca202300'))
  path(c,'M-83 -79 Q-184 -105 -215 -10 Q-180 -92 -83 -79 M-177 63 Q-135 93 -61 72 Q-163 104 -177 63','#ffd686')
  c.restore()
 }
 c.restore()
 c.beginPath();c.arc(0,0,r,0,Math.PI*2)
 c.fillStyle=tint(c,r*.22,-r,0,r,'#612832','#160d22','#080918','#361622');c.fill()
 ring(c,0,0,r,r,tint(c,-r,0,r,0,'#fff6c7','#f87b24','#ffdb71'),6)
 ring(c,0,0,r-2,r-2,'#fff4cd',2)
 c.save();c.rotate(-.16+t*.7)
 path(c,'M-57 -8 Q-50 -55 -8 -62 L10 -70 L3 -62 Q55 -50 55 -13 Q40 -55 4 -52 Q-43 -54 -57 -8Z M-55 22 Q-11 74 51 29 Q29 57 4 60 L-14 66 L-12 60 Q-48 53 -55 22','#ffad3ec4')
 c.restore()
 flare(c,-r*.8,r*.56,.7,'#ffefc8')
}
// Warn near the boss even on a killing stroke. Only a logged attack can
// project an effect onto the knight's side of the stage.
function omen(c,k,t){
 if(t<=0||t>=1)return
 const a=Math.sin(t*Math.PI)
 c.save();c.translate(432,165);c.globalAlpha*=a*.92
 glow(c,0,0,78,hues[k],.44)
 c.scale(.5+a*.5,.5+a*.5)
 if(k===0){c.translate(-8,6);c.rotate(-.74);branch(c,.45,hues[k])}
 else if(k===1){c.rotate(.28);bone(c,.62,0)}
 else if(k===2){for(let i=0;i<3;i++){c.rotate(.24);c.fillStyle=hues[k];c.fillRect(-26+i*17,-26,9,52)}}
 else if(k===3)path(c,'M-18 26 Q-47 6 -15 -19 L-12 -2 L5 -58 Q59 26 0 30 Q19 14 5 -12Z','#ff7c2f')
 else if(k===4){c.translate(10,-32);ring(c,0,0,49,13,'#fff6bf',3,-.15);flare(c,-42,0,.55,'#fffce3')}
 else{c.beginPath();c.arc(0,0,25,0,Math.PI*2);c.fillStyle='#101022';c.fill();ring(c,0,0,25,25,'#ffce6e',4)}
 c.restore()
}
const spells=[thorns,judgement,piston,wildfire,pinions,eclipse]
function cast(c,s,t,lamp){
 if(t<=0||t>=1)return
 if(s.actual>=6)depthCast(c,s,t,lamp)
 else windup(c,s,t,lamp)
 const flight=step(t,.19,.91)
 if(!(s.actual>=6)&&flight>0&&flight<1){
  c.save();c.globalAlpha*=veil(flight,0,.14,.66,1)
  spells[s.k](c,flight,s)
  c.restore()
 }
 const contact=s.twice?[.39,.66]:[.51]
 for(const at of contact){
  const u=step(t,at-.035,at+.2)
  if(u<=0||u>=1)continue
  c.save()
  const pulse=veil(u,0,.11,.21,1),color=s.blocked?'#b3efff':s.actual>=6?depthInk[s.actual-6]:hues[s.k]
  c.globalAlpha*=pulse
  if(s.blocked){
   c.translate(219,167);c.rotate(.08)
   c.fillStyle=tint(c,-30,-3,35,3,'#98deff09','#d7f9ffbc')
   c.beginPath();c.ellipse(0,0,24,72,0,0,TAU);c.fill()
   ring(c,0,0,24,72,'#e3fcff',3.8)
  }else{
   glow(c,191,182,67,color,.74)
   spark(c,193,181,color,1,.99)
  }
  c.restore()
 }
 if(!(s.actual>=6))wake(c,s,t)
}
// At the killing stroke the spell returns to its source. No projection is
// sent toward the hero unless the forge recorded a hostile action.
function fade(c,k,t){
 if(t<=0||t>=1)return
 c.save();c.translate(471,172)
 c.globalAlpha*=veil(t,0,.12,.57,1)
 const fade=1-t
 glow(c,0,2,100,hues[k],.5*fade)
 if(k===0){
  for(let i=0;i<5;i++){
   const u=i*1.92+4*t
   leaf(c,83*Math.sin(u),-72+142*t+35*Math.cos(i),u,.36+.4*fade,i%2)
  }
 }else if(k===1){
  for(const side of [-1,1]){
   const wisps=[0,43,side*123,-13,side*-40,-29,side*81,-138]
   trace(c,wisps,t*t,ease(t),'#ce92ff',3)
   glow(c,...route(wisps,ease(t)),29,'#bc82fa',.69)
  }
 }else if(k===2){
  for(let i=0;i<7;i++)shard(c,(i-3)*34*t,17-154*t+.49*i+213*t*t,.24+.22*Math.sin(i),t*6+i,'#ffbd65','#502025')
  fog(c,0,-68*t,85,21+69*t,'#c4cfdb',.47)
 }else if(k===3){
  for(let i=0;i<9;i++)mote(c,81*Math.cos(i*17)*t,31-138*t+i*4,.4+.7*fade,.19,'#ffce72')
  fog(c,0,63,99,53*fade,'#ff7d35',.69)
 }else if(k===4){
  ring(c,0,-56-37*t,68*fade,17*fade,'#ffdf8f',3,-.22)
  down(c,14-68*t,-28+99*t,1.18,.62-2*t)
 }else{
  const r=57*fade
  ring(c,0,0,r,r,'#ffac39',4)
  glow(c,0,0,84*t,'#ffb83d',.74)
  spark(c,0,0,'#fff0aa',swell(t,.27,.6,.95),1.95)
 }
 c.restore()
}
return Object.freeze({bodyId,panel,plan,cast,omen,entrance,raise,fade,source,openingMs})
})()
