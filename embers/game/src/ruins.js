// A single street, before and after its first repair. All coordinates are
// hundredths of the scene height, just like the walking path in town.js.
globalThis.CampRuins=(()=>{
 'use strict'
 let requested=false
 const requestRepair=()=>{requested=true}
 const pending=()=>requested
 const cap=x=>Math.max(0,Math.min(1,x))
 const ease=x=>cap(x)**2*(3-2*cap(x))
 function seeded(seed){
  let s=seed
  return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 }
 function canvas(name){
  const el=document.createElement('canvas')
  el.className=name
  el.setAttribute('aria-hidden','true')
  return el
 }
 function bake(c,length){
  const rand=seeded(775),pi=Math.PI
  const range=(a,b)=>a+(b-a)*rand()
  const pick=a=>a[Math.floor(rand()*a.length)]
  const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)}
  const trace=(d,fill,stroke,w=.2)=>{
   const p=new Path2D(d)
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  const shape=(q,fill,stroke,w)=>trace('M'+q.join(' ')+'Z',fill,stroke,w)
  const line=(a,b,x,y,color,w=.18)=>{
   c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()
  }
  const gradient=(x,y,u,v,...colors)=>{
   const g=c.createLinearGradient(x,y,u,v)
   colors.forEach((t,i)=>g.addColorStop(i/(colors.length-1),t))
   return g
  }
  const vertical=(a,b,...colors)=>gradient(0,a,0,b,...colors)
  const horizontal=(a,b,...colors)=>gradient(a,0,b,0,...colors)
  const oval=(x,y,w,h,fill,stroke,width=.12)=>{
   c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi)
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  const glow=(x,y,w,h,col)=>{
   c.save();c.translate(x,y);c.scale(w,h)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
   box(-1,-1,2,2,g);c.restore()
  }
  const dark='#080f20',grout='#0c1423'
  c.lineJoin='round';c.lineCap='round'
  // A slate course is lit along its broken top edge. All chips are baked
  // once so the rubble keeps exactly the same profile while the camera pans.
  function stone(x,y,w,h,lit=0){
   const r=range(.06,.32),base=lit?pick(['#605043','#51413e','#61504b','#574848']):pick(['#283549','#304057','#253249','#2a374b','#202b40'])
   shape([x,y+r,x+r,y,x+w-r,y,x+w,y+r,x+w-.04,y+h-.15,x+w-.45,y+h,x+.16,y+h-.05,x,y+h-.32],
    vertical(y,y+h,base,lit?'#3d3434':'#172134'),grout,.16)
   line(x+.2,y+.13,x+w-r,y+.13,lit?'#edaa6770':'#9fcbed51',.17)
   line(x+.15,y+.26,x+.15,y+h*.64,'#becad82a',.12)
   if(rand()>.43)line(x+w*.35,y+h*.48,x+w*.56,y+h*.43,'#0308143a',.2)
  }
  function wall(path,x,y,w,h,warm=false){
   c.save();c.clip(new Path2D(path))
   box(x,y,w,h,grout)
   let row=0
   for(let v=y;v<y+h;v+=2.6){
    for(let u=x-(row++%2)*3;u<x+w;){
     const width=range(4.1,7.1)
     stone(u,v,width,2.47,warm)
     u+=width+.05
    }
   }
   box(x,y,w,h,vertical(y,y+h,'#84a5d414','#0d19311a','#0106119d'))
   c.restore()
   trace(path,null,dark,.33)
  }
  function beam(x,y,u,v,w=1.4){
   const n=Math.hypot(u-x,v-y)
   c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
   shape([-.2,-w*.41,n,-w*.58,n-.7,-.1,n+.17,.03,n-.37,.25,n,.46*w,.13,.52*w],
    vertical(-w*.5,w*.5,'#725646','#352b2c','#171921'),dark,.28)
   line(.28,-w*.34,n-.9,-w*.43,'#d2a98173',.15)
   for(let i=0;i<3;i++)line(range(0,n*.3),range(-.28,.3),range(n*.33,n*.9),range(-.28,.3),'#07091761',.11)
   for(const z of [1,n-2])oval(z,0,.18,.2,'#969089','#171821')
   c.restore()
  }
  function debris(x,y,r,n){
   glow(x,y+.45,r*1.32,3.2,'#010613e3')
   for(let i=0;i<n;i++){
    const depth=i/n,bx=x+range(-r,r),by=y+depth*3.7-(1-Math.abs(bx-x)/r)*range(0,6)*(1-depth)
    const w=range(1.6,6.2)*(1-depth*.55),h=w*range(.3,.72)
    c.save();c.translate(bx,by);c.rotate(range(-.55,.55))
    shape([-w*.58,-h*.15,-w*.32,-h*.84,w*.29,-h,w*.53,-h*.46,w*.44,.1,-w*.31,.16],
     pick(['#131d31','#192436','#141927','#233047']),dark,.17)
    shape([-w*.58,-h*.15,-w*.32,-h*.84,w*.29,-h,w*.49,-h*.52,w*.06,-h*.64],pick(['#374259','#434d60','#4d586b','#303a50']))
    line(-w*.28,-h*.8,w*.21,-h*.95,'#abc8de62',.14)
    c.restore()
   }
  }
  function column(x,foot,head,w,ruined){
   c.save();c.translate(x,foot)
   const h=foot-head,a=w*.5
   glow(0,0,w*1.9,1.7,'#030619e5')
   box(-a,-h,w,h,grout)
   for(let i=0;i<h-2;i+=3.5)stone(-a,-h+i,w,3.38)
   box(-a,-h,w,h,horizontal(-a,a,'#91aad724','#0a132659','#050a16a1'))
   line(-a+.35,-h+1,-a+.35,-1,'#9fbcd557',.24)
   for(const [top,wide,high] of [[-1.3,1.58,1.7],[-3.1,1.29,1.65],[-4.3,1.39,1.2],[-h,1.32,1.2],[-h+1.4,1.21,.72]]){
    box(-a*wide,top,w*wide,high,vertical(top,top+high,'#586376','#232d40','#101627'))
    line(-a*wide,top,a*wide,top,'#6c7e93',.13)
   }
   if(ruined){
    shape([-a,-h,-a,-h-1.33,-a*.4,-h-1.97,-a*.2,-h-.87,.29,-h-1.54,a,-h-.8,a,-h],'#3c475a',dark,.17)
   }else{
    shape([-a,-h,.13,-h-7,a,-h],horizontal(-a,a,'#46556b','#1c2842','#0b1327'),dark,.2)
    line(-a+.27,-h-.2,.13,-h-7,'#a7c9e0a0',.21)
    oval(.12,-h-6.95,.38,.44,'#b09965')
   }
   c.restore()
  }
  function flag(x,y,w,h,sword){
   c.save();c.translate(x,y)
   const path='M0 0h'+w+'v'+h+'l-'+w*.17+' -2 -1.2 2 .1 -3 -1 2 -1.3 -2 -.8 1.8L0 '+(h+1)+'Z'
   trace(path,horizontal(0,w,'#361c2d','#85303a','#521424','#9b4242','#44192a'),dark,.24)
   line(.46,.5,.46,h-1,'#c8a7669b',.24)
   line(w-.45,.5,w-.45,h-2,'#c499629f',.24)
   beam(-.8,0,w+.8,0,.68)
   c.translate(w*.5,h*.43)
   if(sword){
    for(const side of [-1,1]){
     c.save();c.rotate(side*.76)
     trace('M0 -4.1L.35 -3V1.7H1.2V2.22H.25V3.5H-.25V2.22H-1.2V1.7H-.35V-3Z','#dcb46e','#5e311d',.12);c.restore()
    }
   }else trace('M0 -2.6L.5 -.46L1.74 0L.5 .44L0 2.6L-.5 .44L-1.74 0L-.5 -.46Z','#dea761')
   c.restore()
  }
  function bath(x,y,r,color){
   glow(x,y,r,r*.22,color+'47')
   for(let j=0;j<45;j++){
    const lineY=range(0,1),d=lineY*r*.86
    const span=r*(.14+.32*lineY),a=range(-span,span)
    c.globalAlpha=(1-lineY)*(.12+rand()*.39)
    box(x+a,y+d,range(.28,2.5),range(.07,.28),color)
   }
   c.globalAlpha=1
  }
  function fire(x,y,size){
   c.save();c.translate(x,y);c.scale(size,size)
   glow(0,0,13,11,'#ff621c78')
   trace('M-3 0Q-4 -3 -2.1 -6Q-2 -3 -.9 -3Q-.8 -6 -1.7 -9Q1 -8 1.2 -4Q2.5 -4 2.45 -6Q4 -2 2.6 0Z','#ed4d16')
   trace('M-2 0Q-3 -2.5 -1.6 -4Q-1.3 -2.5 -.4 -2.2Q.2 -4 0 -6.8Q3.2 -3 1.8 0Z','#ffb528')
   trace('M-1.5 0Q-2 -2 -.1 -4.1Q-.3 -2.2 1.5 -2.6L1.1 0Z','#fff7c1')
   c.restore()
  }
  // Wet flagstones and an uneven ridge of distant, unlit chimneys.
  box(0,51,length,49,vertical(51,100,'#0d183000','#111d3552','#0a122a42','#060a1561'))
  for(let i=0;i<30;i++){
   const x=range(0,length),y=range(75,99)
   const w=range(4,17)
   oval(x,y,w,range(.45,1.92),'#17284254')
   line(x-w*.87,y,x-w*.21,y-.08,'#a0cee939',.14)
   line(x+w*.18,y+.25,x+w*.56,y+.12,'#afdcf52c',.12)
  }
  for(let i=0;i<34;i++){
   let x=range(0,length),y=range(70,98)
   for(let j=0;j<6;j++){
    const u=x+range(-1,4),v=y+range(-.6,1.5)
    line(x,y,u,v,'#00051380',.18);line(x,y+.17,u,v+.17,'#8ca2c221',.11)
    x=u;y=v
   }
  }
  for(let i=0;i<25;i++){
   const x=i*16+range(-5,6),h=range(49,61)
   c.save();c.translate(x,h);c.globalAlpha=.85
   shape([-11,67-h,-11,6,-6,5,-6,1,-3,1,-3,-1,1,-.8,1,2,4,2,4,5,9,5,9,67-h],
    vertical(-1,67-h,'#1c273e','#172033','#0b1328'))
   c.restore()
  }
  // Remains of the rear wall. Leave the eclipse and the hero's plume clear.
  wall('M0 68V23L8 24 8 28 13 28 12 34 21 34 21 42 38 42 38 47 46 47 46 54 51 54 51 60 64 60V68Z',0,22,65,47)
  wall('M57 69V58H60V53H64V55H71V61H75V55H83V69Z',56,52,29,18)
  wall('M109 68V44L116 43 117 39 124 39 124 42 127 42 127 47 134 47 134 56 140 56 140 60 150 60 150 65 163 65V69Z',108,38,56,32)
  for(let i=148;i<length;i+=49){
   c.save();c.translate(i,0)
   wall('M0 69V56H5V52H10V45H11V36H20V44H23V49H30V55H36V62H49V69Z',-1,34,51,36)
   column(12,68,range(28,38),4.8,true)
   beam(15,62,29,range(24,39),2.2);beam(16,44,47,67,1.9)
   if(i%2===0)flag(19,39,7,13,false)
   debris(29,67,23,44)
   c.restore()
  }
  // Training yard: what is left is a single torn awning and a watchfire.
  column(6,69,20,5.2,true)
  column(18,69,34,4.5,true)
  beam(3,46,27,22,2.1);beam(23,22,54,47,2.1)
  beam(23,29,23,58,1.4);beam(12,36,49,35,2.2)
  beam(11,47,17,38,1.25);beam(52,43,45,61,1.65)
  trace('M14 43L25 37 47 38 52 48V68H13Z',vertical(39,69,'#0b0e1b','#211721','#3e2a28'))
  for(let i=0;i<11;i++){
   const x=14+i*3.3
   line(x,44,x+range(-.4,.4),68,'#090e1a87',.33)
  }
  beam(21,41,18,68,1.24);beam(46,38,46,70,1.5)
  beam(16,69,13,37,1.4);beam(53,69,51,39,1.4)
  beam(10,46,52,46,1.1)
  const tarp='M10 45L22 35Q31 37 38 36L40 38 41 36 47 36 54 46 51 46 51 50 49 48 48 50 46 47 43 49 40 46 38 49 34 47 32 49 30 46 26 48 24 45 21 49 17 47 14 51 13 48 10 49Z'
  trace(tarp,vertical(35,51,'#92323b','#67242d','#391a29','#1a1621'),dark,.39)
  trace('M10 45L22 35Q31 37 38 36L40 38 41 36 47 36 54 46Q39 44 10 45Z',horizontal(10,53,'#842d39','#6c2d39','#ac4843','#5c1f2c','#722e32'))
  for(let j=0;j<6;j++){
   const x=20+5*j
   line(x,36.2,x+(j-2.5)*2.35,44.8,'#42192c9e',.54)
   line(x+.22,36.3,x+.5+(j-2.5)*2.35,44.9,'#da8a6848',.24)
  }
  trace('M10 45Q29 43.8 54 46',null,'#d49c65a6',.34)
  flag(18,27,9,15,true)
  glow(35,62,22,16,'#fa78274d')
  beam(12,47,5,65,1.52)
  beam(51,67,62,49,1.68)
  debris(8,68,12,30);debris(19,67,6,17)
  // The ascent is the only intact arch. Receding stairs converge on the
  // last slit of warm light, distinct from the little fires on either side.
  c.save();c.translate(97,69)
  glow(0,1,28,4,'#030712fa')
  const arch='M-11 0V-18Q-11 -30 0 -39Q11 -30 11 -18V0Z'
  wall('M-19 0V-26L-15 -29 -15 -34 -10 -34 -10 -38 -6 -38 -6 -41 -3 -41 -3 -45 2 -46 2 -43 5 -43 5 -39 10 -39 10 -37 13 -37 13 -31 19 -31 19 0Z',-20,-47,40,48)
  trace(arch,null,'#080d1b',7.4)
  trace(arch,null,'#495368',6.4)
  trace(arch,null,'#212b43',5.7)
  trace(arch,null,'#737583',4.6)
  trace(arch,null,'#374051',4.17)
  for(const d of [-1,1]){
   c.save();c.scale(d,1)
   for(let i=0;i<10;i++){
    const t=i/10,u=(i+1)/10,pt=(v,b)=>[11*(1-v*v)+b*(1-v*.56),-18-24*v+3*v*v-b*v]
    shape([...pt(t,.5),...pt(u,.5),...pt(u,2.7),...pt(t,2.7)],pick(['#344056','#4e5363','#424a5a','#646476']),'#172035',.13)
   }
   column(17,0,-34,4.7,d>0)
   flag(18,-30,4.8,17,false)
   c.restore()
  }
  trace(arch,null,'#bd8a4f',.78)
  trace(arch,null,'#f2c684',.25)
  c.save();c.clip(new Path2D(arch))
  box(-12,-42,24,44,vertical(-42,1,'#050919','#102741','#43556a','#b58a58','#0e1729'))
  glow(0,-13,12,19,'#ffae498a')
  for(let i=3;i>=0;i--){
   c.save();c.translate(.18,-10*i*.29);c.scale(1-i*.17,1-i*.15)
   trace(arch,null,'#1117289c',3.1)
   trace(arch,null,'#e2af7475',.26)
   c.restore()
  }
  trace('M-3 -9V-14Q-3 -19 0 -22Q3 -19 3 -14V-9Z',vertical(-22,-9,'#d67b43','#ffcc80','#faf3cc'))
  line(0,-21.5,0,-9,'#aa6e3e',.21)
  glow(0,-14,9,10,'#ffbf7294')
  for(let i=0;i<10;i++){
   const t=i/10,v=-10.5+10.5*t**1.7,w=3.4+9.2*t
   box(-w,v,w*2,2.1,vertical(v,v+1.45,'#725039','#161827'))
   line(-w,v,w,v,horizontal(-w,w,'#604c37','#ffdf98','#694631'),.23)
  }
  c.restore()
  // Crown, keystone and inset sun.
  trace('M-4 -41L0 -47 4 -41 2 -36 0 -34 -2 -36Z',vertical(-47,-34,'#826744','#191b2a','#564334'),'#a39572',.25)
  oval(0,-40,2.42,2.42,'#2a1e23','#d0a669',.28)
  oval(0,-40,.97,.97,'#fff1b8')
  for(let i=0;i<8;i++){const a=i*pi/4;line(Math.sin(a)*1.32,Math.cos(a)*1.32-40,Math.sin(a)*2,Math.cos(a)*2-40,'#ffc875',.18)}
  glow(0,-40,6,6,'#fbb54763')
  for(const side of [-1,1]){
   const x=side*12.8
   stone(x-1.48,-18,2.96,18)
   box(x-1.41,-18,2.82,18,horizontal(x-1.41,x+1.41,'#12182a','#74665a','#222739'))
   for(const y of [-19,-17.9,-4,-3])stone(x-2,y,4,.87)
   fire(x,-11.3,.56)
   shape([x-2.3,-11.4,x+2.3,-11.4,x+.95,-9.4,x-.95,-9.4],'#292433','#96714d',.18)
   line(x-2.32,-11.4,x+2.32,-11.4,'#ffc469',.25)
  }
  for(let j=0;j<3;j++){
   const w=11+j*1.45
   box(-w,j*1.05-.73,w*2,1.07,vertical(j*1.05-.73,j*1.05+.32,'#977952','#2e2629','#131b2c'))
   line(-w,j*1.05-.73,w,j*1.05-.73,'#d3b278',.15)
  }
  c.restore()
  bath(97,71.5,18,'#f5b464')
  // Broken cart, fallen roof trusses and the little fire by the trainer.
  beam(77,66,61,52,2.1);beam(58,68,71,62,1.5)
  debris(68,66,12,31);debris(81,68,6,17)
  beam(119,66,134,43,2.3);beam(129,65,151,49,1.6);beam(120,51,146,69,1.82)
  column(141,68,44,4,true)
  debris(133,67,17,65);debris(116,67,4,18)
  for(const x of [12.5,124,211,324]){
   c.save();c.translate(x,68);c.rotate(-.37)
   for(let j=0;j<6;j++){line(-4.6,0,4.6,0,'#4c3a32',.56);c.rotate(pi/6)}
   oval(0,0,4.8,4.8,null,'#191521',1.2);oval(0,0,4.8,4.8,null,'#765c47',.42)
   oval(0,0,.98,.98,'#252238','#705445',.48);c.restore()
  }
  bath(48,73,17,'#ff8e44')
  glow(48,70,11,5,'#e7562399')
  for(let i=0;i<7;i++)stone(43.5+i*1.35,70+Math.sin(i*.6),1.57,1.18,true)
  beam(44,71,51,68,1);beam(52,71,45,69,1)
  fire(48,70,1)
  for(let i=0;i<158;i++){
   const x=rand()*length,y=range(71,99)
   if(x>23&&x<110&&y<92)continue
   const w=range(.6,2.6)
   shape([x,y,x+.34*w,y-.35*w,x+.69*w,y-.31*w,x+w,y,x+.66*w,y+.16*w],pick(['#10172b','#161f30','#202637']),dark,.1)
   line(x+.34*w,y-.35*w,x+.69*w,y-.31*w,'#d5e5ff54',.11)
  }
 }
 // Only the visible portion of the street moves. The lamps, cinders and
 // construction beams are anchored to their world positions, unlike rain.
 function weather(c,t,view,offset,age){
  const tau=Math.PI*2,rand=seeded(733),rain=1-ease(age/.34)
  const frac=v=>v-Math.floor(v)
  const light=(x,y,w,h,color)=>{
   if(w<=0||h<=0)return
   c.save();c.translate(x,y);c.scale(w,h)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  c.save();c.lineCap='round'
  if(rain){
   c.globalAlpha=rain
   for(let i=0;i<Math.ceil(view*.72);i++){
    const speed=.67+rand()*.58,span=.76+rand()*2.8
    const v=frac(i*.71+speed*t),y=v*106-4
    const x=frac(rand()-t*speed*.154)*(view+13)-6
    c.strokeStyle=span>2.4?'#cbe8ff48':'#d5e9fd30'
    c.lineWidth=.074+span*.021
    c.beginPath();c.moveTo(x,y);c.lineTo(x-span*.21,y+span);c.stroke()
   }
   for(let j=0;j<22;j++){
    const x=rand()*view,y=72+rand()*28,u=frac(j*.73+t*(.47+rand()*.8))
    if(u>.51)continue
    c.globalAlpha=rain*(1-u*1.95)*.35
    c.beginPath();c.ellipse(x,y,.24+u*3,.04+u*.67,0,0,tau)
    c.strokeStyle='#afd6f0';c.lineWidth=.12;c.stroke()
   }
   c.save();c.translate(-offset,0)
   for(const [x,y,s] of [[48,70,1],[84.2,57.6,.53],[109.8,57.6,.53]]){
    if(x<offset-12||x>offset+view+12)continue
    const a=.76+Math.sin(t*8+x)*.14+Math.cos(t*12.8+x)*.08
    c.globalAlpha=rain
    light(x,y-2,11*s*a,15*s*a,'#ff87287e')
    light(x,y+.4,9*s,2*s*a,'#ffb73d84')
    c.save();c.translate(x,y);c.scale(s,s)
    for(let i=0;i<4;i++){
     const u=frac(t*(.86+i*.063)+i*.25),f=Math.sin(u*Math.PI)
     const x1=Math.cos(i*2+t*5.1),y1=-2-u*6
     c.globalAlpha=rain*.8*f
     c.fillStyle=i%2?'#ffb52f':'#fff1a2'
     c.beginPath();c.moveTo(x1-1.3,y1+1)
     c.bezierCurveTo(x1-2,y1-2,x1+2,y1-2,x1-.3,y1-5)
     c.bezierCurveTo(x1+2,y1-3,x1+2,y1+1,x1-1.3,y1+1);c.fill()
    }
    for(let j=0;j<9;j++){
     const v=frac(j*.67+t*(.48+j*.023)),u=x+v*.1
     c.globalAlpha=Math.sin(v*Math.PI)*rain
     c.fillStyle=j%2?'#ff9438':'#fff2a0'
     c.fillRect(Math.cos(u+j*2+t*3.6)*2+v*2,-3-v*(j%3*3+11),.27,.45)
    }
    c.restore()
   }
   c.globalAlpha=rain
   light(97,55,9,17+Math.sin(t*2.7)*2,'#ffdf8d64')
   c.restore()
  }
  if(age){
   c.translate(-offset,0)
   // A frame is hoisted in two sections. The scaffold stands while each
   // storey is raised, then clears before any new resident reaches the road.
   function strut(x,y,u,v,start,width){
    const rise=ease((age-start)/.135)
    if(!rise)return
    u=x+(u-x)*rise;v=y+(v-y)*rise
    for(const [color,w,dy] of [['#130f1a',width+.4,.12],['#775038',width,0],['#eeb575',.15,-width*.38]]){
     c.strokeStyle=color;c.lineWidth=w
     c.beginPath();c.moveTo(x,y+dy);c.lineTo(u,v+dy);c.stroke()
    }
    c.fillStyle='#c59862';c.fillRect(u-.35,v-.35,.7,.7)
   }
   const frame=(1-ease((age-.48)/.14))*ease((age-.05)/.08)
   for(let i=0;i<6;i++){
    const x=35+i*62
    if(x<offset-32||x>offset+view+32)continue
    c.save();c.translate(x,0);c.globalAlpha=frame
    for(const d of [-1,1]){
     strut(d*23,70,d*23,28,.085,1.26)
     strut(d*23,70,d*13,54,.18,.77)
     strut(d*23,54,d*13,38,.22,.8)
     strut(d*23,36,0,21,.265,1)
    }
    // Leave the training yard's central walkway open around the instructor.
    if(i===0){
     strut(-27,54,-12,54,.185,1.2);strut(27,54,12,54,.185,1.2)
    }else strut(-27,54,27,54,.185,1.2)
    strut(27,37,-27,37,.23,1.12)
    const lift=ease((age-.255)/.375),shine=Math.sin(Math.PI*lift)
    const h=70-lift*51
    c.globalAlpha=shine
    light(0,h,34,9,'#ff9a3eda')
    light(0,h,28,1.3,'#ffe39cd9')
    // Dust drops away from the scaffolding. Tiny hot filings travel in
    // the other direction, following the new light up to the ridge.
    for(let j=0;j<56;j++){
     const seed=rand(),v=frac(seed+age*4)
     const bx=(rand()-.5)*54,by=h+(v-.33)*15
     if(j<15){
      c.globalAlpha=frame*.32*(1-v)
      light(bx,62-v*11,6+v*6,5+v*3,'#f4c297bd')
     }
     c.globalAlpha=shine*Math.sin(v*Math.PI)
     c.fillStyle=j%3?'#fff0ae':'#ff8933'
     c.fillRect(bx,by,.32+j%3*.11,.32+seed*1.33)
    }
    const bloom=ease((age-.51)/.13)*(1-ease((age-.68)/.22))
    c.globalAlpha=bloom
    light(0,64,34,38,'#ffb24450')
    light(0,72,28,5,'#ff922480')
    for(let j=0;j<13;j++){
     const u=frac(j*.4+age*1.2),a=Math.sin(u*Math.PI)**4
     const lx=rand()*48-24,ly=18+rand()*49
     c.globalAlpha=bloom*a
     c.fillStyle='#fff2b5'
     c.fillRect(lx-.16,ly-1.18,.32,2.36);c.fillRect(lx-.96,ly-.16,1.92,.32)
    }
    c.restore()
   }
  }
  c.restore()
 }
 function mount(scene,{ruins,animate,fast,length}){
  const repair=!ruins&&requested
  if(!ruins&&!repair)return null
  if(repair)requested=false
  const village=scene.parentElement,strip=scene.querySelector('.streetStrip')
  const plate=canvas('ruinLayer'),air=canvas('ruinAir')
  let ended=false,raf=0,offset=0,start=-1,last=-100,view=0
  const duration=fast?1400:2600
  function stop(){
   if(ended)return
   ended=true;cancelAnimationFrame(raf)
   if(repair){
    village.dataset.repair='done'
    queueMicrotask(()=>document.dispatchEvent(new Event('campRestored')))
   }
   plate.remove();air.remove()
  }
  if(repair){
   if(!animate){
    raf=requestAnimationFrame(stop)
    return {resize(){},pan(){},stop}
   }
   village.dataset.repair='building'
   village.style.setProperty('--buildTime',duration+'ms')
  }
  strip.querySelector('.streetRoad').after(plate)
  if(animate)scene.append(air)
  const ink=plate.getContext('2d'),a=air.getContext('2d')
  function frame(now){
   if(ended)return
   if(!scene.isConnected||scene.closest('[hidden]')){stop();return}
   if(start<0)start=now
   const age=repair?(now-start)/duration:0
   if(age>=1){stop();return}
   if(view&&now-last>(repair?14:32)){
    last=now
    a.clearRect(0,0,view,100)
    weather(a,(now-start)/1000,view,offset,age)
   }
   raf=requestAnimationFrame(frame)
  }
  function resize(unit,width){
   if(ended||repair&&!animate)return
   view=width
   const scale=Math.min(10,Math.max(5,Math.ceil(unit*devicePixelRatio)))
   if(plate.height!==scale*100){
    plate.width=length*scale;plate.height=100*scale
    ink.setTransform(scale,0,0,scale,0,0)
    bake(ink,length)
   }
   const d=Math.min(7,scale)
   air.width=Math.ceil(view*d);air.height=100*d
   a.setTransform(d,0,0,d,0,0)
  }
  if(animate)raf=requestAnimationFrame(frame)
  return {resize,pan:x=>{offset=x},stop}
 }
 return Object.freeze({requestRepair,pending,mount})
})()
