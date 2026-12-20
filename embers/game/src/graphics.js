// Stonework is baked once per floor. One 64 px cell per tile, including contact shadows.
globalThis.Art=(()=>{
'use strict'
const $=s=>document.getElementById(s), tau=Math.PI*2, board=$('map'), ctx=board.getContext('2d',{alpha:false})
const assets={}, ids={potion:0,gold:1,atk:2,def:3,key:4,bluekey:5,door:6,bluedoor:7,chest:8,bell:9,up:10,down:11,event:12,vault:13}
const extras={smith:6,oracle:7,wallXP:8,wallGold:9,wallHeal:10,stash:11,wall:2,shortcut:2,secret:8}
for(const k of ['loot','mobs','higher','extras','crypt','kiln','orrery']){const a=assets[k]=new Image();a.src='assets/'+k+'.webp'}
const isFoe=o=>o&&['enemy','elite','boss'].includes(o.kind)
const invades=(o,f)=>o.kind==='enemy'&&Number.isInteger(o.invader)&&o.invader>f&&o.invader<=30
function spriteInfo(o,f){
 if(o.mimic)return ['loot',8]
 if(o.kind==='delve')return [['extras',6],['mobs',9],['loot',9],['extras',2],['extras',10],['extras',5]][o.id]||['loot',12]
 if(o.kind==='treasure')return ['extras',o.id]
 if(extras[o.kind]!==undefined)return ['extras',extras[o.kind]]
 if(o.kind==='boss')return ['mobs',f>30?Depths.region(f).sprite:9+f/5]
 if(invades(o,f))f=o.invader
 if(isFoe(o))return f>10?['higher',o.id+(f>40||f>20&&f<=30?8:0)]:['mobs',o.id]
 return o.kind==='shop'?['mobs',9]:['loot',ids[o.kind]]
}
// All coordinates are in board pixels. Height is optical: every wall occupies
// exactly the same 64x64 cell as before. Keep the feet on the grid centre.
const layer=document.createElement('canvas'),g=layer.getContext('2d')
layer.width=layer.height=832
const themes=[
 {id:'crypt',stone:'#496169',floor:'#172d3a',pool:'#408a9b',cap:'#18374945',rim:'#b6e4e9',ash:'#82edd6',lit:'#41ddd6',dust:'#9afafa',wash:'#073447',lamp:[3,9]},
 {id:'kiln',stone:'#6c4b3e',floor:'#2e2330',pool:'#76403d',cap:'#3f203b40',rim:'#ffcc94',ash:'#eb6b21',lit:'#ff7120',dust:'#ffe090',wash:'#4e1c0d',lamp:[4,8]},
 {id:'orrery',stone:'#766f91',floor:'#211f3d',pool:'#6e64ae',cap:'#1525567a',rim:'#ffe3bb',ash:'#e8c698',lit:'#ae8eff',dust:'#fff0dc',wash:'#2c2461',lamp:[3,9]}
]
// The same masonry changes under water, furnace light, the eclipse and the
// final dawn. These colours are applied before sprites and damage labels.
const depths=[
 {pool:'#0d65ac',floor:'#092346',cap:'#06285989',wash:'#0e3866',lit:'#3dbdff',rim:'#90e7ff',dust:'#8bdfff',lamp:[4,9]},
 {pool:'#a3222e',floor:'#351124',cap:'#63172669',wash:'#600c1d',lit:'#ff5838',rim:'#ff997d',dust:'#ffa753',lamp:[3,8]},
 {pool:'#8745a9',floor:'#271634',cap:'#40254a85',wash:'#39104c',lit:'#cb8bff',rim:'#ecceff',dust:'#d9bbff',lamp:[4,8]},
 {pool:'#202846',floor:'#0a0f1c',cap:'#101223b3',wash:'#111425',lit:'#ffb252',rim:'#f9cd85',dust:'#ffda8a',lamp:[2,10]}
]
let floorRef,storey=0,stoneCount,lights=[],material,region,tint,depth=-1
const noise=n=>{n=Math.imul(n^(n>>>16),0x21f0aaad);n=Math.imul(n^(n>>>15),0x735a2d97);return (n^(n>>>15))>>>0}
const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
function line(x,y,a,b,color,width=1){
 g.beginPath();g.strokeStyle=color;g.lineWidth=width;g.moveTo(x,y);g.lineTo(a,b);g.stroke()
}
function grad(x,y,w,h,...stops){
 const p=g.createLinearGradient(x,y,x+w,y+h)
 stops.forEach((s,i)=>p.addColorStop(i/(stops.length-1),s));return p
}
function wash(x,y,rx,ry,color,alpha){
 g.save();g.translate(x,y);g.scale(rx,ry)
 const p=g.createRadialGradient(0,0,0,0,0,1)
 p.addColorStop(0,color+alpha);p.addColorStop(1,color+'00')
 box(-1,-1,2,2,p);g.restore()
}
function tex(i,x,y,w=64,h=64,crop=0,top=crop,bottom=crop){
 const s=material.naturalWidth/3
 if(!s){box(x,y,w,h,i<=1?tint.floor:tint.stone);return}
 g.drawImage(material,s*(i%3)+1+crop,s*Math.floor(i/3)+1+top,s-2-2*crop,s-2-top-bottom,x,y,w,h)
}
function pavement(x,y,h,n){
 const u=x*64,v=y*64
 g.save();g.translate(u+32,v+32)
 if(h&1)g.scale(-1,1)
 if(h&2)g.scale(1,-1)
 tex(h%6===0?1:0,-32,-32,64,64,4)
 g.restore()
 box(u,v,64,64,tint.floor+'6d')
 box(u,v,64,64,grad(u,v,37,64,'#96cbe50d','#8498e805','#03091813'))
 if(h%5===0)box(u,v,64,64,'#060f1c16')
 // Lime joints catch the skylight while the recess remains dark.
 box(u,v,64,1,'#040718b0');box(u,v,1,64,'#0406178c')
 box(u+1,v+1,62,1,'#c6e4fe14');box(u+1,v+1,1,62,'#c6e4fe0c')
 if(n&1)box(u,v,64,24,grad(u,v,0,24,'#010511dc','#0104104d','#01041200'))
 if(n&2)box(u,v,17,64,grad(u,v,17,0,'#010417b0','#01031000'))
 if(n&4)box(u+55,v,9,64,grad(u+55,v,9,0,'#03051900','#0306116f'))
 if(n&8)box(u,v+49,64,15,grad(u,v+49,0,15,'#03051100','#030610b0'))
}
// A single controlled cut of light across the top of each wall silhouette.
// Adjacent blocks share the cap and only the visible south face is extruded.
function block(x,y,h,n){
 const u=x*64,v=y*64,edge=x===0||x===12||y===0||y===12
 const north=n&1,west=n&2,east=n&4,south=n&8
 const tall=!south&&y!==12,dy=north?0:-5,height=64-(tall?23:0)-dy
 const top=v+dy,lip=top+height
 const post=(x===0||x===12)&&(y===0||y===12)
 const bay=(x===0||x===12)&&tint.lamp.includes(y)
 const window=y===0&&(x===3||x===9)
 if(post||bay||window||edge&&((x===0||x===12)&&y===6||y===12&&x===6)){
  const slot=post?5:bay?7:window?6:8
  tex(slot,u,top,64,64-dy)
  box(u,top,64,64-dy,post?'#02081929':slot===8?'#07102155':'#0910241a')
  if(bay||window)lights.push({x:u+32,y:top+(window?38:29),side:window?0:x===0?1:-1,phase:h%37})
  box(u,v+61,64,3,'#0308149b')
  return
 }
 if(tall){
  tex(3,u,lip,64,23,4,10,6)
  box(u,lip,64,23,grad(u,lip,0,23,'#010411e5','#0a13252d','#02051442','#00061492'))
  box(u+1,lip+7,62,1,tint.rim+'24')
  box(u,lip,1,24,'#01040f85');box(u+1,lip+2,1,20,tint.rim+'20')
  if(!west)box(u,lip,3,22,tint.rim+'39')
  if(!east)box(u+60,lip,4,22,'#00061559')
  box(u,v+60,64,2,'#010513a8')
  box(u,v+62,64,1,tint.rim+'29')
  box(u,v+63,64,1,'#020410')
 }
 // The bevel changes at inside corners. No random decorations on paths.
 g.save()
 if(h%3===1){g.translate(2*u+64,0);g.scale(-1,1)}
 if(region!==2&&h%4===0)tex(4,u,top,64,height,2,18,8)
 else tex(2,u,top,64,height,3,3,4)
 g.restore()
 box(u,top,64,height,tint.cap)
 if(edge)box(u,top,64,height,'#0a112531')
 box(u,top,64,height,grad(u,top,6,height,tint.rim+'16','#1b293800','#0a0d2429'))
 if(!north){
  box(u,top,64,2,'#020a19ba')
  box(u+1,top+2,62,2,tint.rim+'87')
  box(u+3,top+4,58,1,tint.rim+'44')
  if(region===1&&h%3===0)box(u+7,top+2,32,1,'#ffe1b9a0')
 }
 if(!west){
  box(u,top,1,height,'#000512c9')
  box(u+1,top+2,3,height-3,tint.rim+'4b')
  box(u+4,top+3,1,height-5,'#03081959')
 }
 if(!east){
  box(u+58,top+2,5,height-2,grad(u+58,top,5,0,'#02061721','#01051888'))
  box(u+58,top+2,1,height-2,tint.rim+'29')
  box(u+63,top,1,height,'#01051adc')
 }
 if(region===1&&!edge&&(!north||!south)){
  // Rivets belong to the end of a metal girder, without crossing grid lines.
  for(const d of (west?[]:[8]).concat(east?[]:[54])){
   const b=north?lip-9:top+8
   box(u+d-1,b-1,5,5,'#190f15a0')
   box(u+d,b-1,3,3,'#977058');box(u+d,b-1,3,1,'#f9c68f')
  }
 }
 if(!north&&south&&region===2)box(u+5,top+7,54,1,'#e9c7944c')
 if(tall){
  box(u,lip-5,64,3,'#0911254b')
  box(u,lip-2,64,1,tint.rim+'79')
  box(u,lip-1,64,1,'#040a19')
  if(region===0&&h%5===0)ivy(u+(h%29)+9,lip-2,h)
  if(region===1&&(h%3===1||(!west&&!east))){
   wash(u+28,v+59,51,15,'#ff4a0c','38')
   box(u+3,v+60,58,1,grad(u+3,v+60,58,0,'#ed3e1200','#ff9a4bc2','#ed3e1200'))
  }
  if(region===2){
   box(u+1,lip-7,62,1,'#ffdcab55')
   if(!west||!east){
    let a=!west?u+6:u+57
    box(a,top+6,1,height-12,'#f4d6ad69')
    g.save();g.translate(a,lip-7);g.rotate(.7854);box(-2,-2,4,4,'#eac992c9');g.restore()
   }
  }
 }
}
function ivy(x,y,h){
 g.save();g.translate(x,y)
 for(let j=-1;j<=1;j++){
  const a=j*6+(h>>>(j+9))%3,len=7+(h>>>((j+1)*7))%15
  line(a,1,a+2,len,'#0b1b1bcb',1.5)
  for(let b=-2,k=1;b<len-1;b+=5,k=-k){
   g.save();g.translate(a+2*b/len,b)
   g.rotate(k*.74)
   g.beginPath();g.ellipse(0,2.5,2.3,4,.08,0,tau)
   g.fillStyle=b<2?'#6d9666':'#285448';g.fill()
   box(0,0,.8,5,'#a4c87f89');g.restore()
  }
 }
 g.restore()
}
// Local reflected light. Colour comes from the actual opening above it.
function scatter({x,y,side,phase}){
 const colour=tint.lit
 g.save()
 g.globalCompositeOperation='screen'
 wash(x,y,side?87:65,90,colour,side?'2d':'22')
 if(!side){
  g.translate(x,y);g.rotate(x<416?-.19:.19)
  g.beginPath();g.moveTo(-15,8);g.lineTo(-53,204);g.lineTo(54,204);g.lineTo(15,8);g.closePath()
  g.fillStyle=grad(0,18,0,200,colour+'27',colour+'0d',colour+'00')
  g.fill()
  if(region!==1)for(let j=0;j<3;j++){
    const a=j*13-19
    line(a,14,a*2,155,grad(0,16,0,154,colour+'12',colour+'00'),2+(j===1?4:1))
  }
  g.restore();return
 }
 wash(x+side*39,y,126,74,colour,region===1?'29':'1f')
 if(region===0){
   for(let j=0;j<14;j++){
    const a=noise(j+phase),u=x+side*(26+a%45),v=y+3+(a>>>8)%41
    box(u,v,2+(a>>>10)%14,1,colour+'26')
   }
 }
 g.restore()
}
// A small enamel seal above the board identifies the active rule. Its
// silhouette is still readable on low-resolution phones and in static mode.
function sigil(){
 g.save();g.translate(416,30)
 const c=tint.rim
 wash(0,0,62,39,tint.lit,'56')
 g.strokeStyle=c;g.lineWidth=1.5
 g.beginPath();g.arc(0,0,22,0,tau);g.fillStyle='#050d1bea';g.fill();g.stroke()
 g.beginPath();g.arc(0,0,26,0,tau);g.strokeStyle=c+'72';g.stroke()
 for(const side of [-1,1]){
  line(29*side,0,69*side,0,c+'cd',1)
  line(29*side,5,49*side,5,c+'88',1)
  g.save();g.translate(side*54,0);g.rotate(.785);box(-3,-3,6,6,c);g.restore()
 }
 g.strokeStyle=c;g.lineWidth=2.5
 if(depth===0){
  for(const v of [-7,0,7]){
   g.beginPath();g.moveTo(-14,v);g.bezierCurveTo(-4,v-10,4,v+10,14,v);g.stroke()
  }
 }else if(depth===1){
  g.fillStyle='#ff7950';g.beginPath();g.arc(0,0,14,0,tau);g.fill()
  g.fillStyle='#331122';g.beginPath();g.arc(4,-4,11,0,tau);g.fill()
 }else if(depth===2){
  for(const s of [-1,1])for(let j=0;j<3;j++)line(s*(2+j*2),10-j*6,s*(9+j*3),3-j*7,c,2.8)
 }else{
  g.fillStyle='#eb9c55';g.beginPath();g.arc(0,0,12,0,tau);g.fill()
  g.fillStyle='#120f1f';g.beginPath();g.arc(0,0,9,0,tau);g.fill()
  for(let i=0;i<8;i++){g.rotate(Math.PI/4);line(0,-14,0,-18,c,1.5)}
 }
 g.restore()
}
function bake(room,f){
 floorRef=room;storey=f
 depth=f>30?Depths.region(f).id:-1
 region=depth<0?Math.floor((f-1)/10):[0,1,2,2][depth]
 tint=depth<0?themes[region]:{...themes[region],...depths[depth]};material=assets[tint.id]
 const stone=(x,y)=>room.grid[y]?.[x]==='#'
 lights=[]
 g.setTransform(1,0,0,1,0,0)
 g.imageSmoothingQuality='high'
 box(0,0,832,832,'#080e19')
 const walls=[]
 for(let y=0;y<13;y++)for(let x=0;x<13;x++){
   const h=noise(259+f*1337+(x+y*13)*2917)
   const n=stone(x,y-1)|stone(x-1,y)<<1|stone(x+1,y)<<2|stone(x,y+1)<<3
   if(stone(x,y))walls.push([x,y,h,n])
   else pavement(x,y,h,n)
 }
 // Every wall is painted after the pavement. A cut reveals a fresh floor
 // and updates the neighbouring blocks without shifting a single detail.
 const shift=(f%5-2)*29
 wash(385+shift,310-shift,525,466,tint.pool,'3a')
 for(const args of walls)block(...args)
 if(depth>=0){
   g.save()
   g.globalCompositeOperation='color'
   box(0,0,832,832,[ '#106cac78','#a320286d','#6625905c','#15244dc9' ][depth])
   g.restore()
   // Water and lava catch on low ledges. Their reflections stay on the
   // floor and never wash over the hero, an enemy, or its forecast.
   if(depth<=1)for(const [x,y,h,n] of walls)if(!(n&8)&&y<11&&x>0&&x<12){
     const u=x*64,v=y*64+65
     wash(u+32,v,46,10,tint.lit,'3d')
     for(let j=0;j<3;j++){
       const a=noise(h+33*j)
       box(u+4+a%27,v+3+j*3,7+a%20,1,tint.lit+'66')
     }
   }
 }
 const shade=g.createRadialGradient(412,394,195,416,416,580)
 shade.addColorStop(0,'#03061a00');shade.addColorStop(.71,tint.wash+'22');shade.addColorStop(1,'#02051294')
 box(0,0,832,832,shade)
 if(f%5===0){
   const lord=room.objects.find(o=>o.kind==='boss')
   if(lord)wash(64*lord.x+32,64*lord.y+32,106,89,'#eb5432','24')
 }
 for(const l of lights)scatter(l)
 if(depth>=0)sigil()
}
function ambience(t){
 // Static lighting in reduced motion, otherwise a handful of slow particles.
 if(!t)return
 ctx.save();ctx.globalCompositeOperation='lighter'
 if(depth>=0){
   ctx.fillStyle=tint.dust;ctx.strokeStyle=tint.dust
   for(let j=0;j<21;j++){
     const h=noise(j+storey*131),age=(h%101*.01+t*(depth===1?.00021:.000105))%1
     const x=51+(h>>>9)%732+Math.sin(h+t*.001)*12,y=60+(depth===2?age:1-age)*715
     ctx.globalAlpha=Math.sin(age*Math.PI)*.38
     if(depth===0){ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,1+h%3,0,tau);ctx.stroke()}
     if(depth===1)ctx.fillRect(x,y,1.7,3+h%3)
     if(depth===2){ctx.beginPath();ctx.ellipse(x,y,1.8,6,Math.sin(j+t*.002),0,tau);ctx.fill()}
     if(depth===3){ctx.fillRect(x-2,y,5,1);ctx.fillRect(x,y-2,1,5)}
   }
   ctx.globalAlpha=1
 }
 for(const {x,y,side,phase} of lights){
  const k=Math.sin(t*.0021+phase)+(region===1?Math.sin(t*.011+phase):0)
  glow(x,y,36+6*k,tint.lit+(side?'26':'14'))
  for(let j=0;j<3;j++){
   const age=(t*(region===1 ? .00045:.00019)+phase*.251+j*.31)%1
   const a=Math.sin(phase+t*.0021+j*3)*7
   const dx=side?(13+j*7+age*39)*side:((j-1)*19+age*(416-x)*.12)
   const dy=region===1&&side?-age*61:side?age*44-18:14+age*120
   const u=x+dx+a,v=y+dy
   ctx.globalAlpha=.52*Math.sin(age*Math.PI)
   ctx.fillStyle=tint.dust
   ctx.fillRect(u,v,2,region===1?3:1.8)
   if(region===2&&j===1){ctx.fillRect(u-2,v+.4,6,1);ctx.fillRect(u+.5,v-2,1,6)}
  }
  ctx.globalAlpha=1
 }
 ctx.restore()
}
function glow(x,y,r,c){
 let h=ctx.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,c);h.addColorStop(1,c.slice(0,7)+'00')
 ctx.fillStyle=h;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function sprite(k,i,x,y,w,h=w){
 const a=assets[k];if(!a.naturalWidth)return
 const cell=a.naturalWidth/4
 ctx.drawImage(a,i%4*cell+1,Math.floor(i/4)*cell+1,cell-2,cell-2,Math.round(x-w/2),Math.round(y-h/2),w,h)
}
const colors={potion:'#f43b513d',atk:'#fa43594d',def:'#3288ff55',gold:'#ffb72742',key:'#ffb40334',bluekey:'#0d89ff49',chest:'#ffb4464a',event:'#5ba9ff65',bell:'#ffc35766',up:'#ffd68178',down:'#439bff61',vault:'#c35aff65',smith:'#ff944452',oracle:'#ba8eff77',treasure:'#ffc4527a',stash:'#87ffe565'}
const minerals={wallXP:'#a8baff',wallGold:'#ffce63',wallHeal:'#6ef2a7',secret:'#7df8fd',shortcut:'#ff765f'}
function glints(x,y,t,color) {
 ctx.save();ctx.globalCompositeOperation='lighter'
 for(let i=0;i<4;i++){
  const a=t*.002+i*tau/4, u=Math.round(x+Math.cos(a)*25),v=Math.round(y+Math.sin(a)*24)
  const k=.5+Math.sin(3*a+i+t*.001)*.45
  ctx.globalAlpha=k;ctx.fillStyle=color
  ctx.fillRect(u-3,v-1,6,2);ctx.fillRect(u-1,v-4,2,8)
 }
 ctx.restore()
}
function mineral(w,t) {
 const x=w.x*64+32,y=w.y*64+32,color=minerals[w.kind]
 ctx.fillStyle='#03091d89';ctx.fillRect(x-30,y-30,60,60)
 ctx.strokeStyle=color+'af';ctx.lineWidth=2;ctx.strokeRect(x-29,y-29,58,58)
 glow(x,y,40+Math.sin(t*.004)*4,color+'69')
 if(w.kind==='secret'||w.kind==='shortcut'){
   ctx.save();ctx.translate(x,y);ctx.strokeStyle=color;ctx.lineWidth=3
   if(w.kind==='secret'){
     ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(6,-6);ctx.lineTo(21,0);ctx.lineTo(6,5)
     ctx.lineTo(0,24);ctx.lineTo(-6,5);ctx.lineTo(-21,0);ctx.lineTo(-6,-6);ctx.closePath()
     ctx.fillStyle='#122441';ctx.fill();ctx.stroke();ctx.fillStyle='#adffff';ctx.fillRect(-3,-3,6,6)
   }else{
     ctx.beginPath();ctx.moveTo(-17,17);ctx.lineTo(-17,-3);ctx.arc(0,-3,17,Math.PI,tau)
     ctx.lineTo(17,17);ctx.closePath();ctx.fillStyle='#130b15';ctx.fill();ctx.stroke()
     ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,-12);ctx.bezierCurveTo(3,-7,16,11,0,11)
     ctx.bezierCurveTo(-16,11,-3,-7,0,-12);ctx.fill()
   }
   ctx.restore()
 }else sprite('extras',extras[w.kind],x,y,56)
 glints(x,y,t,color)
}
function shadow(x,y,r=24){
 ctx.fillStyle='#01041355';ctx.beginPath();ctx.ellipse(x,y+21,r,7,0,0,tau);ctx.fill()
 ctx.fillStyle='#01031177';ctx.beginPath();ctx.ellipse(x,y+21,r*.72,4,0,0,tau);ctx.fill()
}
// 外层紫焰和金冠在关闭动画或未获得检测仪时也清晰可见。左上角留给词缀印记。
function rift(x,y,t,gem) {
 ctx.save()
 ctx.translate(x,y)
 const wave=Math.sin(t*.004+x+y)
 glow(0,0,44+wave*3,gem?'#ba74ff9c':'#b63effec')
 ctx.fillStyle=gem?'#260d38ad':'#27093ecf'
 ctx.strokeStyle=gem?'#ba7bff':'#dc99ff'
 ctx.lineWidth=gem?2:3
 ctx.beginPath()
 ctx.moveTo(-18,-29);ctx.lineTo(18,-29);ctx.lineTo(29,-18);ctx.lineTo(29,18)
 ctx.lineTo(18,29);ctx.lineTo(-18,29);ctx.lineTo(-29,18);ctx.lineTo(-29,-18)
 ctx.closePath();ctx.fill();ctx.stroke()
 for(let side of [-1,1]) {
  ctx.save();ctx.scale(side,1)
  if(gem){
   // 独立宝石格只有镶金的菱框，不画敌人的王冠和火舌。
   ctx.strokeStyle='#ffdc82';ctx.lineWidth=3
   ctx.beginPath();ctx.moveTo(16,-23);ctx.lineTo(26,-13);ctx.lineTo(26,-6)
   ctx.moveTo(16,23);ctx.lineTo(26,13);ctx.lineTo(26,6);ctx.stroke()
  }else{
   const a=Math.round(Math.sin(t*.006+side*2+x)*4)
   ctx.fillStyle='#961aff'
   ctx.beginPath();ctx.moveTo(9,25);ctx.lineTo(26,19);ctx.lineTo(31,3)
   ctx.lineTo(26,6);ctx.lineTo(28,-21+a);ctx.lineTo(20,-7+a)
   ctx.lineTo(19,-27-a);ctx.lineTo(8,-10);ctx.closePath();ctx.fill()
   ctx.fillStyle='#ff96ff'
   ctx.beginPath();ctx.moveTo(13,22);ctx.lineTo(26,14);ctx.lineTo(29,7)
   ctx.lineTo(24,10);ctx.lineTo(25,-10+a);ctx.lineTo(15,3);ctx.closePath();ctx.fill()
   ctx.fillStyle='#ffeaff'
   ctx.fillRect(27,-21-a,3,5);ctx.fillRect(20,-12+a,3,3)
  }
  ctx.restore()
 }
 ctx.restore()
}
function riftCrown(x,y){
 ctx.save();ctx.translate(x+19,y-20)
 ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='#3e1555';ctx.fillStyle='#ffe481'
 ctx.beginPath();ctx.moveTo(-8,6);ctx.lineTo(-11,-6);ctx.lineTo(-4,-2)
 ctx.lineTo(0,-10);ctx.lineTo(4,-2);ctx.lineTo(11,-6);ctx.lineTo(8,6)
 ctx.closePath();ctx.stroke();ctx.fill()
 ctx.fillStyle='#fffad6';ctx.fillRect(-7,3,14,2)
 ctx.fillStyle='#a42ee7';ctx.fillRect(-2,-2,4,4)
 ctx.restore()
}
function actor(o,f,t,label,above){
 let x=o.x*64+32,y=o.y*64+32,k=o.kind,[sheet,i]=spriteInfo(o,f),foe=isFoe(o)
 const phase=Math.sin(t/350+x*5+y*.3),big=k==='boss'||k==='elite'
 const guest=invades(o,f)
 const gem=(k==='atk'||k==='def')&&o.guarded===true
 let w=big?68:guest?54:gem?51:foe?61:({chest:52,door:66,bluedoor:66,up:63,down:63,bell:58,shop:62,smith:61,oracle:60,treasure:54,stash:56,event:49,vault:54,gold:44}[k]||43)
 if(colors[k])glow(x,y,43,colors[k])
 if(k==='delve'){
   w=o.id<2?61:53
   glow(x,y,43,o.id===1?'#ed476e92':'#ffe89084')
 }
 if(big){
   glow(x,y,47,'#e4443370')
   if(k==='boss'){
    ctx.save();ctx.fillStyle='#260f2588';ctx.fillRect(x-31,y-31,62,62)
    ctx.strokeStyle='#ffbc68';ctx.lineWidth=2
    ctx.translate(x,y)
    for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(-30,-15);ctx.lineTo(-30,-30);ctx.lineTo(-15,-30);ctx.stroke()}
    ctx.restore()
   }
 }
 else if(foe&&!guest)glow(x,y-5,37,['#77bffa70','#fc9a5d67','#caa4ff72'][region])
 else if(k==='shop')glow(x,y,39,'#ffcc6387')
 shadow(x,y,w*.36)
 if(guest||gem)rift(x,y,t,gem)
 if(depth>=0&&k==='boss'){
   ctx.save();ctx.translate(x,y);ctx.rotate((t||0)*.00035);ctx.strokeStyle=tint.rim;ctx.lineWidth=1.8
   for(let a=0;a<8;a++){ctx.rotate(tau/8);ctx.beginPath();ctx.moveTo(-6,-28);ctx.lineTo(0,-36);ctx.lineTo(6,-28);ctx.stroke()}
   ctx.restore()
 }
 if(o.used){ctx.globalAlpha=.45}
 if(k==='elite'){ctx.strokeStyle='#ff9a51';ctx.lineWidth=2;ctx.strokeRect(x-30,y-30,60,60)}
 const age=t?t+((o.x*1171+o.y*241)%2621):0
 const airborne=foe&&!big&&(i%8===1||i%8===4)
 const fy=y-(foe&&label?8:0)+(airborne&&t?phase*2:0)
 const size=label&&!guest?w-3:w
 // A monster can shift weight or take a step on its own tile. Its logical
 // position stays fixed until the player commits the outcome of a fight.
 const stride=t&&(age+o.x*367+o.y*913)%7400>7040&&!guest&&k!=='boss'
 const gait=stride?(age+o.x*367+o.y*913)%7400-7040:0
 const dx=stride?-Math.sin(gait/360*Math.PI)*3:0
 if(depth>=0&&k==='boss')ctx.filter=['hue-rotate(173deg) saturate(.81)','hue-rotate(-22deg)','hue-rotate(225deg)','sepia(.72) saturate(1.46)'][depth]
 if(!(foe&&globalThis.Actors?.draw(ctx,sheet,i,x+dx,fy,size,stride?'move':'idle',stride?gait:age))){
   sprite(sheet,i,x,fy+(t&&(w<50||k==='treasure')?phase*1.4:0),w)
 }
 ctx.filter='none';ctx.globalAlpha=1
 if(guest)riftCrown(x,y)
 if(gem)glints(x,y,t,'#fff4ae')
 if(k==='delve'){
   ctx.save();ctx.translate(x+18,y-19);ctx.fillStyle=o.id===1?'#751631':'#755122'
   ctx.beginPath();ctx.arc(0,0,11,0,tau);ctx.fill()
   ctx.strokeStyle='#fff1af';ctx.lineWidth=1.8;ctx.stroke()
   ctx.textAlign='center';ctx.fillStyle='#fff4db';ctx.font='bold 18px Georgia,serif';ctx.fillText(o.id===1?'!':'?',0,6);ctx.restore()
 }
 if(k==='treasure'||k==='stash')glints(x,y,t,k==='stash'?'#97fff7':'#ffdb7a')
 if(k==='bell'&&!o.used){
   ctx.fillStyle='#ffe496';ctx.beginPath()
   if(above){let xx=x+33+phase*2;ctx.moveTo(xx+7,y-6);ctx.lineTo(xx+7,y+6);ctx.lineTo(xx,y)}
   else{let yy=y-34+phase*3;ctx.moveTo(x-7,yy-6);ctx.lineTo(x+7,yy-6);ctx.lineTo(x,yy+1)}
   ctx.fill()
 }
 if(label?.[2]){
   ctx.save();ctx.translate(x-21,y-21);ctx.rotate(Math.PI/4)
   ctx.fillStyle='#220f45';ctx.fillRect(-7,-7,14,14)
   ctx.strokeStyle='#fdd995';ctx.lineWidth=1.6;ctx.strokeRect(-6,-6,12,12)
   ctx.fillStyle='#dd90ff';ctx.fillRect(-3,-3,6,6);ctx.restore()
 }
 if(label){
  const compact=innerWidth<=640||innerHeight<=540
  ctx.textAlign='center';ctx.font=compact?'bold 24px Arial, sans-serif':'bold 19px Arial, sans-serif';ctx.lineWidth=3;ctx.lineJoin='round'
  const wid=Math.min(63,ctx.measureText(label[0]).width+10)
  ctx.fillStyle='#060a18e8';ctx.beginPath()
  const top=compact?7:11
  ctx.moveTo(x-wid/2+3,y+top);ctx.lineTo(x+wid/2-3,y+top);ctx.lineTo(x+wid/2,y+top+3)
  ctx.lineTo(x+wid/2,y+29);ctx.lineTo(x+wid/2-3,y+32);ctx.lineTo(x-wid/2+3,y+32)
  ctx.lineTo(x-wid/2,y+29);ctx.lineTo(x-wid/2,y+top+3);ctx.closePath();ctx.fill()
  const baseline=compact?27:29
  ctx.fillStyle=label[1];ctx.strokeStyle='#090b14';ctx.strokeText(label[0],x,y+baseline,59);ctx.fillText(label[0],x,y+baseline,59)
 }
}
function radiance(x,y,aura,t,front){
 const {id,color}=aura
 ctx.save()
 ctx.translate(x,y)
 if(!front){
   glow(0,0,54,color+'66')
   ctx.globalCompositeOperation='lighter'
   ctx.strokeStyle=color+'bc'
   ctx.lineWidth=1.45
   ctx.beginPath();ctx.ellipse(0,20,27+Math.sin(t/260)*2,9,0,0,tau);ctx.stroke()
   if(id>=3){
     ctx.setLineDash([3,5,8,5]);ctx.lineDashOffset=-t*.02
     ctx.beginPath();ctx.ellipse(0,18,31,11,0,0,tau);ctx.stroke()
   }
 }
 const count=id>=4?10:5
 for(let i=0;i<count;i++){
   const a=t*.0018+i*tau/count,s=Math.sin(a)
   if((s>0)!==front)continue
   const h=(t*.022+i*13)%32,u=Math.cos(a)*(25+Math.sin(h/4)*3),v=20+s*9-h
   const c=id===7?['#fff3ab','#a1ffff','#ffc4a4','#ffc3ee'][i%4]:color
   ctx.globalAlpha=.35+.65*Math.sin(h/32*Math.PI)
   glow(u,v,6,c+'88')
   ctx.fillStyle=c;ctx.fillRect(u-1.2,v-1.2,2.4,2.4)
   if(i%3===0){ctx.fillStyle='#fff5df';ctx.fillRect(u-.65,v-3,1.3,6);ctx.fillRect(u-2.5,v-.65,5,1.3)}
 }
 ctx.restore()
}
function draw(state,t,labels,route,hover,pos,mark){
 const {room,f}=state
 const changed=(room.axe?1:0)+(room.walls?.filter(w=>w.opened).length||0)
 if(floorRef!==room||storey!==f||stoneCount!==changed){bake(room,f);stoneCount=changed}
 ctx.drawImage(layer,0,0)
 ambience(t)
 if(room.walls)for(const w of room.walls)if(!w.opened)mineral(w,t)
 if(route?.length){
   ctx.save();ctx.beginPath()
   ctx.moveTo(pos.x*64+32,pos.y*64+32)
   for(const a of route)ctx.lineTo(a.x*64+32,a.y*64+32)
   ctx.strokeStyle='#02061881';ctx.lineWidth=5;ctx.lineJoin='round';ctx.stroke()
   ctx.strokeStyle='#ffdd8bcb';ctx.setLineDash([5,9]);ctx.lineWidth=2.5;ctx.stroke()
   ctx.restore()
 }
 if(hover){
   ctx.lineWidth=2;ctx.strokeStyle='#efd485';ctx.strokeRect(hover.x*64+2,hover.y*64+2,60,60)
   ctx.fillStyle='#ffdc901c';ctx.fillRect(hover.x*64,hover.y*64,64,64)
 }
 for(const o of room.objects)actor(o,f,t,labels.get(o),o.kind==='bell'&&room.objects.some(a=>a.x===o.x&&a.y===o.y-1))
 let x=pos.x*64+32,y=pos.y*64+32
 // Quick combat never holds input. A new movement replaces this short-lived
 // visual state; it cannot change the hero's saved position or deal damage.
 const rush=t&&pos.strike
 let hitAge=0
 if(rush){
  const k=Math.max(0,Math.min(1,(t-rush.start)/rush.length))
  const {origin,foe}=rush,dx=pos.x-origin.x,dy=pos.y-origin.y
  hitAge=360*k+40
  ctx.save()
  ctx.globalAlpha=1-Math.min(1,Math.max(0,(k-.22)*2.7))
  if(ctx.globalAlpha>.01)globalThis.Actors?.draw(ctx,foe[0],foe[1],x+dx*k*19,y+dy*k*19-4,61,k<.16?'idle':'hurt',k*455)
  ctx.restore()
  const d=64*(1-k)**2
  x-=dx*d;y-=dy*d+Math.sin(k*Math.PI)*5
 }
 if(!state.aura?.id){
  glow(x,y,56,'#fca04460')
  glow(x,y+20,34,'#ffa8316a')
 }
 shadow(x,y)
 ctx.lineWidth=3;ctx.strokeStyle='#ffe098';ctx.beginPath();ctx.ellipse(x,y+22,30,9,0,0,tau);ctx.stroke()
 if(state.aura?.id)radiance(x,y,state.aura,t,false)
 const age=pos.moving&&t?Math.max(0,t-(pos.walkStart??pos.start??0)):t
 const moving=t&&pos.moving
 if(!globalThis.Actors?.draw(ctx,'mobs',8,x,y-6,76,rush?'attack':moving?'move':'idle',rush?hitAge:age,!!pos.left)){
   ctx.save();ctx.translate(x,y-6);if(pos.left)ctx.scale(-1,1)
   sprite('mobs',8,0,0,71);ctx.restore()
 }
 ctx.lineWidth=2.5;ctx.strokeStyle='#ffe39e';ctx.beginPath();ctx.ellipse(x,y+22,30,9,0,.24,tau/2-.24);ctx.stroke()
 if(state.aura?.id)radiance(x,y,state.aura,t,true)
 if(mark&&t<mark.until){ctx.strokeStyle='#ffed99';ctx.lineWidth=4;let a=34+Math.sin(t*.009)*5;ctx.strokeRect(mark.x*64+32-a,mark.y*64+32-a,2*a,2*a)}
}
let revision=0
for(const img of Object.values(assets))img.onload=()=>{floorRef=null;revision++}
return {draw,isFoe,spriteInfo,get revision(){return revision}}
})()
