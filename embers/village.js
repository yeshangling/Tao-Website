/* The exhibition's street has its own camera. No campaign state is involved. */
window.mountOutpost = function mountOutpost(el) {
  'use strict'
  const shops = [
    ['训练场','训练教官','赤砚','踏入高塔','game/index.html#enter','sword','先把信揣好，别让剑尖挑破了。'],
    ['观象台','观象师','弦月','旅人指南','guide.html','stars','上楼前，瞧瞧我在图上圈的地方。'],
    ['驿站','邮差','小雀','登塔手记','#boards','feather','阿翎寄来的这几页，我按邮戳排好啦。'],
    ['珍宝阁','守藏人','灯瑶','旧时回想','#album','ring','这只匣子开过一回，屋里就飘起了雪。'],
    ['熔炉坊','铸匠','玄锤','余火原声','#sound','music','你听，落一锤，塔上的钟就应一声。'],
    ['藏书阁','史官','白墨','守塔图鉴','#art','gallery','画了半宿，才把那件红斗篷的颜色调对。']
  ]
  const icon = name => window.Crest.icon(name)
  const flag = i => (i%3)*50+'% '+(i<3?0:100)+'%'
  const clamp = (v,a,b) => Math.min(b,Math.max(a,v))
  const $ = s => el.querySelector(s)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const last = shops.length-1
  const houses = shops.map(([place,role,who,action,url,symbol],i) =>
    '<a class="v-house" href="'+url+'" title="'+who+' · '+action+'" aria-label="'+place+' · '+who+' · '+action+'" data-house="'+i+'" style="--sprite:'+flag(i)+';left:'+((i+.5)/shops.length*100)+'%;--delay:-'+(i*.67)+'s">'+
    '<i class="v-front"></i><i class="v-warm"></i><i class="v-resident"></i>'+
    '<span class="v-board">'+icon(symbol)+'<span>'+place+'</span></span></a>').join('')
  const stops = shops.map(([place,role,who],i) =>
    '<button type="button" aria-label="走到'+place+'，找'+who+'" data-stop="'+i+'"><i></i>'+place+'</button>').join('')
  const lamps = [.025,2.14,4.21,6.41].map(x=>'<i class="v-lamp" style="left:'+x/shops.length*100+'%"></i>').join('')
  const sparks = Array.from({length:19},(_,i)=>'<i class="v-ash" style="left:'+(i*137%99)+'%;top:'+(42+i*23%48)+'%;--delay:-'+i*1.27+'s;--lift:'+(28+i*37%70)+'px"></i>').join('')
  el.innerHTML='<div class="v-scene" role="region" aria-label="余火长街，点路面行走，左右拖动或用方向键移动。">'+
    '<div class="v-sky"></div><div class="v-floor"></div>'+
    '<div class="v-lane">'+houses+'<i class="v-goal" hidden></i><div class="v-hero"><i></i></div></div>'+
    '<div class="v-lamps">'+lamps+'</div>'+sparks+
    '<div class="v-heading"><h2>余火营地</h2><p>左右拖动　·　点路面行走　·　点店铺进入</p></div>'+
    '<button type="button" class="v-prev" aria-label="走向上一处">'+icon('arrow')+'</button>'+
    '<button type="button" class="v-next" aria-label="走向下一处">'+icon('arrow')+'</button></div>'+
    '<div class="v-below"><div class="v-dialogue"><span class="v-face" aria-hidden="true"></span>'+
    '<div class="v-speech" aria-live="polite" aria-atomic="true"><div><b></b><small></small></div><p></p></div>'+
    '<a class="v-visit"><span></span>'+icon('arrow')+'</a></div>'+
    '<div class="v-route" role="group" aria-label="营地地点，点击走近">'+stops+'</div></div>'
  const scene=$('.v-scene'), sky=$('.v-sky'),floor=$('.v-floor'), lane=$('.v-lane')
  const hero=$('.v-hero'), pose=$('.v-hero i'),goal=$('.v-goal'),front=$('.v-lamps')
  const doors=[...el.querySelectorAll('.v-house')],marks=[...el.querySelectorAll('.v-route button')]
  const posts=[...front.children],prev=$('.v-prev'),next=$('.v-next')
  const speech=$('.v-speech'),portrait=$('.v-face'),link=$('.v-visit')
  const held=new Set()
  let running=false,width=0,height=0,unit=0,scroll=0,span=0,skyWidth=0
  let x=.99,y=.89,facing=1,step=0,selected=-1
  let aim=null,drag=null,lastTick=0,raf=0
  const nearest=()=>clamp(Math.floor(x),0,last)
  const renderX=v=>'translate3d('+v.toFixed(2)+'px,0,0)'
  function announce(i){
    if(selected===i)return
    if(selected>=0){
      marks[selected].removeAttribute('aria-current')
      doors[selected].classList.remove('v-near')
    }
    selected=i
    const [place,role,who,action,url,_,line]=shops[i]
    marks[i].setAttribute('aria-current','location')
    doors[i].classList.add('v-near')
    portrait.style.backgroundPosition=flag(i)
    speech.querySelector('b').textContent=who
    speech.querySelector('small').textContent=role
    speech.querySelector('p').textContent='“'+line+'”'
    link.href=url
    link.querySelector('span').textContent=action
    link.setAttribute('aria-label',place+' · '+action)
    prev.disabled=i===0
    next.disabled=i===last
  }
  function draw(walking=false){
    const world=unit*shops.length
    scroll=world>width?clamp(x*unit-width/2,0,span):(world-width)/2
    const shift=Math.max(0,scroll)
    // Let the tower rise beside the heading, leaving its lettering legible.
    const eclipse=width<=530 ? .136 : width<1060 ? .64 : .385
    const skyX=clamp(skyWidth*.297-width*eclipse+shift*.14,0,Math.max(0,skyWidth-width))
    sky.style.transform=renderX(-skyX)
    floor.style.backgroundPosition=(-scroll)+'px 100%'
    lane.style.transform=renderX(-scroll)
    front.style.transform=renderX(-scroll-shift*.115)
    hero.style.left=(x*unit)+'px'
    hero.style.top=(100*y)+'%'
    hero.style.setProperty('--scale',.9+(y-.76)*.83)
    hero.classList.toggle('v-west',facing<0)
    const frame=walking&&!motion.matches?1+Math.floor(step*11)%6:0
    pose.style.backgroundPosition=(frame%4*100/3)+'% '+(frame<4?0:100)+'%'
    posts.forEach(lamp=>{
      const p=parseFloat(lamp.style.left)*shops.length/100-shift*.115/unit
      lamp.classList.toggle('v-faint',Math.abs(x-p)<.39||Math.abs(p-Math.floor(p)-.5)<.28)
    })
    announce(aim?.turn?Math.floor(aim.tx):nearest())
  }
  function measure(){
    if(!running||!scene.clientWidth||!scene.clientHeight)return
    width=scene.clientWidth;height=scene.clientHeight
    unit=Math.min(width*.489,height*.565)
    span=Math.max(0,unit*shops.length-width)
    skyWidth=Math.max(width+span*.16,height*2.5)
    scene.style.setProperty('--stall',unit+'px')
    sky.style.width=skyWidth+'px'
    lane.style.width=front.style.width=unit*shops.length+'px'
    draw()
  }
  function move(nx,ny){
    nx=clamp(nx,.15,shops.length-.15)
    ny=clamp(ny,.77,.93)
    const dx=nx-x,d=Math.hypot(dx,(ny-y)*height/unit)
    if(Math.abs(dx)>.0001)facing=Math.sign(dx)
    x=nx;y=ny;step+=d
    return d
  }
  function reset(){
    if(raf)cancelAnimationFrame(raf)
    raf=0;aim=null;held.clear();drag=null;goal.hidden=true
    scene.classList.remove('v-grab')
    if(running&&unit)draw()
  }
  function tick(now){
    raf=0
    if(!running||!unit)return
    const dt=clamp((now-lastTick)/1000,0,.065)
    lastTick=now
    let motionDone=0
    if(aim){
      const {tx,ty,pace,turn}=aim
      const length=Math.hypot(tx-x,(ty-y)*height/unit)
      const k=motion.matches||length<.001?1:Math.min(1,pace*dt/length)
      motionDone=move(x+(tx-x)*k,y+(ty-y)*k)
      if(k===1){aim=null;goal.hidden=true;if(turn)facing=turn}
    }else if(held.size){
      const axis=(a,b)=>+held.has(a)-held.has(b)
      motionDone=move(x+axis('arrowright','arrowleft')*dt*1.9,y+axis('arrowdown','arrowup')*dt*.32)
    }
    const more=aim||held.size
    draw(!!more&&motionDone>0)
    if(more)raf=requestAnimationFrame(tick)
  }
  function start(){
    if(!raf&&running){lastTick=performance.now();raf=requestAnimationFrame(tick)}
  }
  function walk(tx,ty,turn=0){
    reset()
    if(!running||!unit)return
    tx=clamp(tx,.15,shops.length-.15);ty=clamp(ty,.77,.93)
    const pace=Math.max(1.95,Math.abs(tx-x)/.72)
    aim={tx,ty,turn,pace}
    goal.style.left=tx/shops.length*100+'%';goal.style.top=ty*100+'%'
    goal.hidden=motion.matches
    start()
  }
  function approach(i){
    i=clamp(i,0,last)
    const turn=x>=i+.5?-1:1
    walk(i+.5-turn*.28,.855,turn)
  }
  prev.addEventListener('click',()=>approach(selected-1))
  next.addEventListener('click',()=>approach(selected+1))
  marks.forEach((button,i)=>button.addEventListener('click',()=>approach(i)))
  // The houses are native links. A swipe captures the pointer only once
  // movement is deliberate, so clicks and keyboard activation stay native.
  let suppressClick=false
  scene.addEventListener('pointerdown',e=>{
    if(!running||!e.isPrimary||e.button!==0||!unit)return
    suppressClick=false
    if(e.target.closest('button'))return
    reset()
    // On short phone landscapes the browser can snap a paving-stone tap up
    // to the nearest anchor. Use the finger position for that boundary.
    const hit=e.target.closest('a')
    const onRoad=hit && e.clientY>hit.getBoundingClientRect().bottom
    suppressClick=!!onRoad
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:x,active:false,onRoad}
  })
  scene.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return
    const dx=e.clientX-drag.x
    if(!drag.active){
      if(Math.hypot(dx,e.clientY-drag.y)<8)return
      drag.active=true
      suppressClick=true
      scene.setPointerCapture(e.pointerId)
      scene.classList.add('v-grab')
    }
    draw(move(drag.origin-dx/unit,y)>0)
  })
  scene.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return
    const gesture=drag
    drag=null
    scene.classList.remove('v-grab')
    if(gesture.active){draw();return}
    if(!gesture.onRoad&&e.target.closest('a,button'))return
    const r=scene.getBoundingClientRect()
    walk((scroll+e.clientX-r.left)/unit,(e.clientY-r.top)/height)
  })
  scene.addEventListener('pointercancel',()=>{scene.classList.remove('v-grab');reset()})
  scene.addEventListener('click',e=>{
    if(suppressClick&&e.detail){e.preventDefault();e.stopPropagation();suppressClick=false}
  },true)
  scene.addEventListener('dragstart',e=>e.preventDefault())
  // Focus can arrive from either end of the tab order while the camera is
  // elsewhere. Align immediately, before the browser tries to scroll a link.
  doors.forEach((node,i)=>node.addEventListener('focus',()=>{
    if(!running||!unit||drag||!node.matches(':focus-visible'))return
    const center=(i+.5)*unit-scroll
    if(center<unit*.35||center>width-unit*.35){
      reset();move(i+.22,.86);facing=1;draw()
    }
  }))
  const keys=['arrowleft','arrowright','arrowup','arrowdown']
  function down(e){
    const key=e.key.toLowerCase()
    if(e.altKey||e.metaKey||e.ctrlKey||!keys.includes(key)||document.querySelector('dialog[open]'))return
    if(!running||!unit||el.hidden||e.target.closest('input,textarea,select,[contenteditable]'))return
    e.preventDefault()
    if(aim||drag)reset()
    held.add(key);start()
  }
  function up(e){held.delete(e.key.toLowerCase())}
  const resize=new ResizeObserver(measure)
  function resume(){
    if(running){measure();return}
    running=true
    el.classList.add('v-active')
    resize.observe(scene);measure()
    window.addEventListener('keydown',down)
    window.addEventListener('keyup',up)
    window.addEventListener('blur',reset)
    document.addEventListener('visibilitychange',reset)
  }
  function pause(){
    if(!running)return
    running=false;reset();resize.disconnect()
    scene.classList.remove('v-grab');el.classList.remove('v-active')
    window.removeEventListener('keydown',down)
    window.removeEventListener('keyup',up)
    window.removeEventListener('blur',reset)
    document.removeEventListener('visibilitychange',reset)
  }
  return {resume,pause}
}
