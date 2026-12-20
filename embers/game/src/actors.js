// Animated cells for Art.spriteInfo indices. Both renderers share one clock
// and one set of hand-registered frames. No callbacks change the game state.
globalThis.Actors=(()=>{
  'use strict'
  const mobs=[],higher=[],current=new WeakMap()
  let revision=0
  // The mimic shares the chest's metalwork. Its lid, eye, teeth and feet
  // move independently, so the very same animation can be used in a duel.
  let chest
  function jaw(ctx,x,y,size,action,t,left){
    if(!chest){
      const key='loot'
      chest=new Image()
      chest.onload=()=>{revision++}
      chest.src=globalThis.atlas?.[key] || 'assets/'+key+'.webp'
    }
    if(!chest.naturalWidth||!ctx||!(size>0))return false
    const cell=chest.naturalWidth/4,phase=Math.sin(t*.006),hop=action==='move'?Math.abs(Math.sin(t*.015)):0
    const hurt=action==='hurt'?Math.max(0,1-t/280):0
    const attack=action==='attack'?Math.sin(Math.min(Math.PI,t/318*Math.PI)):0
    const gape=19+phase*4+attack*21-hurt*13
    ctx.save();ctx.translate(x,y);ctx.scale((left?-1:1)*size/148,size/148)
    ctx.translate(2-attack*10+hurt*6,1-hop*12);ctx.rotate(hurt*.15-Math.sin(t*.013)*hop*.08)
    // Claws press into the ground on opposite beats.
    for(const side of [-1,1]){
      ctx.save();ctx.translate(32*side,51);ctx.scale(side,1);ctx.rotate((hop-.5)*side*.48)
      ctx.fillStyle='#412338';ctx.strokeStyle='#140a21';ctx.lineWidth=3
      ctx.beginPath();ctx.moveTo(-13,-7);ctx.lineTo(5,-8);ctx.lineTo(19,8);ctx.lineTo(10,16);ctx.lineTo(-8,12);ctx.closePath();ctx.fill();ctx.stroke()
      for(let i=0;i<2;i++){
        ctx.fillStyle='#ffcb90';ctx.beginPath();ctx.moveTo(-3+i*12,8);ctx.lineTo(5+i*12,8);ctx.lineTo(8+i*12,20-i*2);ctx.closePath();ctx.fill()
      }
      ctx.restore()
    }
    ctx.fillStyle='#2b071d';ctx.beginPath();ctx.moveTo(-54,10);ctx.lineTo(-52,-gape-3);ctx.lineTo(49,-gape+1);ctx.lineTo(51,13);ctx.closePath();ctx.fill()
    ctx.fillStyle='#e94153';ctx.beginPath();ctx.ellipse(-9,1,31,9,-.09,0,Math.PI*2);ctx.fill()
    const teeth=(v,dir)=>{
      ctx.fillStyle='#fff4c7';ctx.strokeStyle='#592329';ctx.lineWidth=1.8
      for(let j=0;j<7;j++){
        const a=-53+j*14
        ctx.beginPath();ctx.moveTo(a,v);ctx.lineTo(a+13,v);ctx.lineTo(a+5,v+dir*(j===0||j===5?17:10));ctx.closePath();ctx.fill();ctx.stroke()
      }
    }
    teeth(10,-1)
    ctx.drawImage(chest,1,cell*2.5,cell-2,cell*.5-1,-64,5,128,64)
    ctx.save();ctx.translate(0,8-gape);ctx.rotate(.035+attack*.09)
    teeth(0,1)
    ctx.drawImage(chest,1,cell*2+1,cell-2,cell*.5-1,-64,-64,128,64)
    ctx.fillStyle='#300b2c';ctx.beginPath();ctx.ellipse(-13,-22,19,13,0,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#ff8153';ctx.beginPath();ctx.ellipse(-14,-22,15,9,0,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#ffeb82';ctx.beginPath();ctx.ellipse(-16,-22,10,8,0,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#300416';ctx.beginPath();ctx.ellipse(-19,-22,3,8,0,0,Math.PI*2);ctx.fill()
    ctx.restore();ctx.restore()
    return true
  }
  for(let i=0;i<9;i++){
    const key='act'+i,image=new Image(),hero=i===8,boss=i===6||i===7
    const cols=hero?4:8,rows=boss?3:4
    image.onload=()=>{revision++}
    image.src=globalThis.atlas?.[key] || 'assets/'+key+'.webp'
    const css=globalThis.atlas?.[key]&&document.documentElement.style.getPropertyValue('--bitmap-'+key)?
      'var(--bitmap-'+key+')':'url("'+image.src+'")'
    const sheet={image,cols,rows,css,scale:cols*100+'% '+rows*100+'%',positions:[]}
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      sheet.positions.push(c*100/(cols-1)+'% '+r*100/(rows-1)+'%')
    }
    for(let row=0;row<(hero?1:rows);row++){
      const id=boss?10+(i-6)*3+row:hero?8:i*4+row
      const actor={sheet,row,hero,boss,id}
      if(i>=2&&i<=5)higher[id-8]=actor
      else mobs[id]=actor
    }
  }
  function lookup(name,index){
    if(!Number.isInteger(index)||index<0||index>15)return
    const a=name==='mobs'?mobs[index]:name==='higher'?higher[index]:null
    if(!a)return
    const {image,cols,rows}=a.sheet
    if(image.complete&&image.naturalWidth&&image.naturalWidth*rows===image.naturalHeight*cols)return a
  }
  // Timings are milliseconds from action start. Only idle and locomotion
  // loop. The sword and the cast land at 130 ms, then return to guard.
  function frame(actor,action,elapsed){
    const t=Number.isFinite(elapsed)&&elapsed>0?elapsed:0
    if(actor.hero){
      switch(action){
        case 'move':return 4+Math.floor(t/84)%4
        case 'attack':return t<74?8:t<130?9:t<246?10:t<373?11:0
        case 'hurt':return t<43?12:t<119?13:t<208?14:t<320?15:0
        default:return Math.floor(t/205)%4
      }
    }
    const row=actor.row*8
    switch(action){
      case 'move':{
        const beat=Math.floor(t/(actor.boss?112:92))%4
        return row+(beat===1?5:beat===3?0:1)
      }
      // Keep the casting silhouette visible while the boss spell travels.
      // A tucked wing or raised shield belongs to the hit reaction here.
      case 'attack':return row+(t<130?6:t<(actor.boss?365:258)?2:t<361?7:0)
      case 'hurt':return row+(t<162?3:t<302?7:0)
      default:{
        // Deliberately short secondary gesture. Different families watch
        // at different times so the whole board never blinks in unison.
        const phase=t%(1830+actor.id*37),start=480+(actor.id*227)%860
        return row+(phase>=start&&phase<start+(actor.boss?330:205)?4:0)
      }
    }
  }
  function draw(ctx,sheet,index,x,y,size,action,t,left=false){
    if(sheet==='loot'&&index===8)return jaw(ctx,x,y,size,action,t||0,left)
    const actor=lookup(sheet,index)
    if(!actor||!ctx||!(size>0))return false
    const {image,cols,rows}=actor.sheet,id=frame(actor,action,t)
    const width=image.naturalWidth/cols,height=image.naturalHeight/rows
    if(left){ctx.save();ctx.translate(x,y);ctx.scale(-1,1);x=y=0}
    ctx.drawImage(image,(id%cols)*width,Math.floor(id/cols)*height,width,height,
      x-size/2,y-size/2,size,size)
    if(left)ctx.restore()
    return true
  }
  function pose(el,sheet,index,action,t){
    if(sheet==='loot'&&index===8&&el?.style){
      let canvas=current.get(el)?.jaw
      if(!canvas){
        canvas=document.createElement('canvas')
        canvas.width=canvas.height=240
        canvas.style.cssText='display:block;width:100%;height:auto;pointer-events:none'
        current.set(el,{jaw:canvas})
      }
      const g=canvas.getContext('2d')
      g.clearRect(0,0,240,240)
      if(!jaw(g,120,130,198,action,t||0,false))return false
      if(canvas.parentElement!==el){el.style.backgroundImage='none';el.append(canvas)}
      return true
    }
    const actor=lookup(sheet,index)
    if(!actor||!el?.style)return false
    const atlas=actor.sheet,id=frame(actor,action,t),prev=current.get(el)
    if(prev?.jaw)prev.jaw.remove()
    if(!prev||prev.atlas!==atlas||!el.style.backgroundImage){
      el.style.backgroundImage=atlas.css
      el.style.backgroundSize=atlas.scale
      el.style.backgroundRepeat='no-repeat'
    }else if(prev.id===id&&el.style.backgroundPosition)return true
    el.style.backgroundPosition=atlas.positions[id]
    current.set(el,{atlas,id})
    return true
  }
  return {draw,pose,get revision(){return revision}}
})()
