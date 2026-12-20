// 战死过场只负责呈现。战利品和归营记录在第一帧之前入账。
globalThis.FallScene=(()=>{
 'use strict'
 const stage=document.getElementById('fallScene')
 const dialog=document.getElementById('modal')
 let finish=null
 // A separate silhouette for the one-knee pose. The sun on the pauldron
 // and the split tail of the plume belong to the same knight as the title.
 const knight=`<svg class="fallenArt" aria-hidden="true" viewBox="0 0 800 440" fill="#0b0910" stroke-linejoin="round">
 <defs>
  <linearGradient id="fallSteel" x1="0" y1="1" x2=".78" y2="0"><stop stop-color="#07070d"/><stop offset=".62" stop-color="#19141d"/><stop offset=".88" stop-color="#43252a"/><stop offset="1" stop-color="#b55035"/></linearGradient>
  <linearGradient id="fallCape" x1="0" y1="1" x2=".48" y2="0"><stop stop-color="#0d0810"/><stop offset=".64" stop-color="#400d19"/><stop offset="1" stop-color="#be3024"/></linearGradient>
  <radialGradient id="fallSun"><stop stop-color="#1a0b12"/><stop offset=".77" stop-color="#381218"/><stop offset=".964" stop-color="#83301e"/><stop offset=".992" stop-color="#ffbe76"/><stop offset="1" stop-color="#ffdc9d"/></radialGradient>
  <path id="fallRay" d="M0 -31L3 -7L0 0L-3 -7Z"/>
 </defs>
 <g class="fallDisc">
  <circle cx="400" cy="163" r="138" fill="url(#fallSun)"/>
  <circle cx="400" cy="163" r="150" fill="none" stroke="#ffc28a" opacity=".46" stroke-width=".7"/>
  <circle cx="400" cy="163" r="157" fill="none" stroke="#f3a571" opacity=".45" stroke-width="1.5" stroke-dasharray="1 10"/>
  <path d="M233 163h42m250 0h42M400 0v36" stroke="#ffcd88"/>
 </g>
 <g fill="#160c13">
  <path d="M-160 402L54 386L89 371L140 383L209 362L243 376L326 354L480 383L627 362L728 383L960 394V450H-160Z"/>
  <path d="M590 378l37-55 4 1-6 33 24-9 13 25M56 390l38-22-15-30 56 34 36-10 15 18Z"/>
 </g>
 <g class="fallenBody">
  <!-- Far leg, sabaton and bent knee. -->
  <path d="M334 278L427 252Q484 233 506 262L498 289L481 323L489 367L521 382L523 392L429 392L435 356L428 290L359 337Z"/>
  <path d="M375 271L451 247L483 248L495 254L460 253L427 270Z" fill="#643134"/>
  <path d="M452 260L493 252L511 270L490 295L458 289L445 277Z" fill="url(#fallSteel)" stroke="#150f17" stroke-width="3"/>
  <path d="M511 270L488 268L453 277L490 274L487 290ZM488 301L477 319L488 360L466 319Z" fill="#b35734"/>
  <path d="M433 290L457 299L484 298L471 306L448 305Z" fill="#45242a"/>
  <path d="M309 286Q288 302 303 327L334 363L244 353L215 332L205 383L365 393Q387 392 388 365L368 290Z"/>
  <path d="M271 351L326 359L355 379L264 370L244 360Z" fill="url(#fallSteel)"/>
  <path d="M299 301L345 283L385 307L400 365L382 379L334 348Z" fill="url(#fallSteel)"/>
  <path d="M319 319L373 308L334 328ZM357 352L396 343L374 363Z" fill="#0b080f"/>
  <!-- Cuirass, far arm and mantle. -->
  <path d="M324 180L409 150L458 198L476 219L532 210L550 228L467 254L438 239L386 288L396 322L298 333L273 312L313 265Z"/>
  <path d="M368 260L409 237L398 262L353 278L309 274L351 270ZM293 310L378 285L389 298L333 318L389 305L396 324L324 340Z" fill="#321d26"/>
  <path d="M424 183Q395 122 330 163C266 203 255 279 155 281L211 292Q152 321 60 294C118 334 216 349 258 315Q212 359 119 363L150 371L81 379Q214 402 316 366Q278 386 261 389L332 382L349 325L336 270L390 220Z" fill="url(#fallCape)"/>
  <path d="M375 148Q309 152 279 224Q236 275 155 281Q228 291 293 239Q263 290 203 311C336 288 283 177 375 148ZM96 311Q181 324 225 294Q151 347 96 311Z" fill="#b72922"/>
  <path d="M340 176C283 245 331 344 136 365L168 372L110 381Q264 381 305 321L267 367Q333 343 339 273Z" fill="#160b14"/>
  <path d="M122 273L182 265L204 273L158 274ZM80 304L41 298L68 311ZM237 360Q292 341 300 302L283 322Z" fill="#70141d"/>
  <!-- Sword, guard and pommel. -->
  <g transform="rotate(5 526 383)">
   <path d="M516 247H538L529 392L522 397Z" fill="#130e18"/>
   <path d="M516 251L523 391L527 292L527 251Z" fill="#97503d"/>
   <path d="M535 251H538L529 390Z" fill="#ffb162"/>
   <path d="M522 164H533V245H522Z"/>
   <path d="M528 151L539 165L528 180L517 165Z" fill="url(#fallSteel)" stroke="#e88b43" stroke-width="1.4"/>
   <path d="M482 235L520 238L528 229L536 238L572 235L589 247L571 244L537 250L528 264L519 250L483 245L466 248Z" fill="#150b12" stroke="#c57641" stroke-width="1.8"/>
   <path d="M527 236L533 245L527 255L522 245Z" fill="#ffb657"/>
  </g>
  <!-- Plume, neck, lowered visor. -->
  <g class="fallHelm">
   <path d="M420 108C431 60 387 49 350 75S289 117 223 86Q258 119 301 116Q267 135 213 120Q283 167 352 110Q325 138 305 148C363 132 383 71 399 109Z" fill="url(#fallCape)"/>
   <path d="M420 96Q410 44 353 77T266 100Q300 112 357 83Q408 57 420 96ZM322 114L288 126L306 125Z" fill="#f34f2b"/>
   <path d="M361 165L413 136L461 178L425 207L384 196Z"/>
   <path d="M389 150Q380 108 407 93Q441 72 468 107L476 135L490 151L465 190Q435 160 389 150Z" fill="url(#fallSteel)" stroke="#100810" stroke-width="3"/>
   <path d="M390 141L414 120L488 148L463 185L426 164Z"/>
   <path d="M403 98Q434 73 467 107L478 136L462 109Q438 87 403 98ZM416 120L486 145L491 152L474 146ZM483 155L463 188L435 170L463 183Z" fill="#f5a05e"/>
   <path d="M431 138L485 152L466 153L434 144ZM476 159L464 174L445 161Z" fill="#693230"/>
   <path d="M433 140L476 152L463 151Z" fill="#ffe2a1"/>
   <path d="M400 101L389 117L388 139L403 151L413 125Z" fill="#28151d"/>
   <circle cx="401" cy="132" r="7" fill="#aa6339"/><circle cx="401" cy="132" r="4"/>
  </g>
  <path d="M332 166Q370 138 413 161L447 187L393 168L426 188L347 175Z" fill="#7d1a20"/>
  <!-- Armoured forearm rests on the grip. -->
  <path d="M346 190L390 177L434 232L462 220L503 203L518 181L544 178L561 190L556 211L530 220L511 231L428 267L396 256Z"/>
  <path d="M391 207L425 230L426 243L394 232L376 215ZM408 247L429 249L438 270L412 262Z" fill="#321c25"/>
  <path d="M441 224L509 195L520 227L463 256L450 249Z" fill="url(#fallSteel)" stroke="#0d0910" stroke-width="3"/>
  <path d="M444 226L508 195L515 201L501 200ZM467 248L515 223L519 226L470 249Z" fill="#da7f44"/>
  <path d="M478 214L489 237L483 233L472 215ZM485 213L495 231L491 218Z"/>
  <path d="M511 192L531 175L548 178L563 190L553 207L538 212L514 208Z" fill="url(#fallSteel)"/>
  <path d="M515 189L531 175L550 178L563 191L546 182L531 179ZM529 188L557 193L552 196ZM525 196L554 199L546 203Z" fill="#b36139"/>
  <!-- Gilded sun crest. -->
  <path d="M316 222Q322 163 365 166Q399 166 414 210L395 229Q342 199 316 222Z" fill="url(#fallSteel)" stroke="#140d16" stroke-width="3"/>
  <path d="M321 196Q352 138 399 182Q350 147 321 196ZM317 220Q351 202 396 227L415 208L396 232Q351 207 317 223Z" fill="#c87941"/>
  <g transform="translate(365 195) rotate(17) scale(.79 .82)" fill="#c57c44">
   ${Array.from({length:12},(_,i)=>'<use href="#fallRay" transform="rotate('+i*30+') scale('+(i%3?.66:1)+')"/>').join('')}
   <circle r="10"/><circle r="8" fill="#422021"/><circle r="5.5" fill="#d79043"/>
  </g>
 </g>
 <path d="M-200 401L104 368L143 386L199 372L324 394L369 382L452 398L542 379L549 389L637 375L793 402L980 370V490H-200Z" fill="#09080e"/>
 <path d="M452 398L527 382L463 399ZM189 372L237 375L223 378L261 392ZM574 386L654 371L612 382Z" fill="#712621"/>
 </svg>`
 const sparks=Array.from({length:26},(_,i)=>'<i style="--x:'+(i*37%98)+'%;--y:'+(i*19%52)+'%;--d:-'+(i%17)*.18+'s"></i>')
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 function play({enemy,floor,region,points,embers,fatal,opts,wake,done,repeat=false}){
  if(finish)return
  const touch=matchMedia('(max-width:600px), (max-height:520px) and (pointer:coarse)').matches
  const motion=opts.animate&&!still.matches
  // Keep the cause and rewards still long enough to read, even in fast
  // mode. The blink is shorter on later returns, never omitted.
  const readMs=(opts.fast?1150:repeat?1370:1630)+(touch?420:0)
  const closeMs=opts.fast?240:repeat?300:380
  const blinkMs=opts.fast?700:repeat?850:1050
  const total=motion?readMs+closeMs+blinkMs:touch?2300:1750
  let frame=0,timer=0,awoke=false
  const reveal=()=>{
   if(awoke)return
   awoke=true
   wake()
   if(motion)Sound.play('awaken')
  }
  stage.className='z'+[0,1,2,0,1,2,1][region]+(motion?' moving':'')
  stage.style.setProperty('--duration',total+'ms')
  stage.innerHTML='<div class="lastLight"><div class="fallSky"></div>'+knight+
   '<div class="ashes">'+(motion?sparks.slice(0,touch?12:26).join(''):'')+'</div><div class="fallWords"><h2 id="fallTitle">战死</h2>'+
   '<p>第 '+floor+' 层　·　败于'+enemy+'</p>'+
   (fatal?'<small class="fatalLine">第 '+fatal.round+' 回合　'+fatal.source+'　生命 '+fatal.hpBefore+' → 0</small>':'')+
   '<div><span>余烬 +'+embers+'</span><span>训练点 +'+points+'</span></div></div></div>'+
   '<div class="fallLids"></div><button type="button" data-go="skipfall" '+(touch&&!motion?'aria-label="返回营地">回营 ':'aria-label="跳过战死演出">跳过 ')+Crest.icon('arrow')+'</button>'
  const lids=stage.querySelector('.fallLids')
  const picture=stage.querySelector('.lastLight')
  dialog.inert=true
  stage.hidden=false
  stage.focus({preventScroll:true})
  const start=performance.now()
  function end(){
   if(finish!==end)return
   cancelAnimationFrame(frame)
   clearTimeout(timer)
   try{reveal()}finally{
    dialog.inert=false
    stage.hidden=true
    stage.replaceChildren()
    finish=null
    document.getElementById('dialog').focus({preventScroll:true})
    done?.()
   }
  }
  finish=end
  Sound.play(motion?'fallen':'lose')
  // The eye closes over the battlefield. Switch scenes in full darkness,
  // then open a slit, blink once and bring the actual street into focus.
  const ease=x=>(1-Math.cos(Math.PI*Math.max(0,Math.min(1,x))))/2
  function tick(t){
   if(finish!==end)return
   const elapsed=t-start
   if(elapsed>=total||motion&&still.matches){end();return}
   if(motion&&elapsed>readMs){
    const after=elapsed-readMs-closeMs
    if(after>=0&&!awoke){
     picture.hidden=true
     reveal()
    }
    const u=after/blinkMs
    const open=after<0?1-ease((elapsed-readMs)/closeMs):
      .21*ease((u-.05)/.28)-.18*ease((u-.33)/.17)+.97*ease((u-.5)/.5)
    lids.style.setProperty('--aperture',open.toFixed(4))
   }
   frame=requestAnimationFrame(tick)
  }
  if(!motion)timer=setTimeout(end,total)
  else frame=requestAnimationFrame(tick)
 }
 return {play,active:()=>!!finish,skip:()=>finish?.()}
})()
