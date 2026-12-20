// Presentation only. Visual randomness never advances the tower seed.
globalThis.Flare = (() => {
  'use strict'
  const id = s => document.getElementById(s)
  const rand = n => Math.random() * n
  const tau = Math.PI * 2
  const reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  const moving = () => document.body?.classList.contains('motion') && !reduce?.matches
  const play = cue => globalThis.Sound?.play(cue)
  function add(host, name, type = 'i') {
    const node = document.createElement(type)
    node.className = name
    host.appendChild(node)
    return node
  }
  function motes() {
    const host = id('vfx')
    if (!host || host.childElementCount) return
    for (let i = 0; i < 22; i++) {
      const spark = add(host,'')
      spark.style.cssText = 'left:' + (i%2 ? rand(30) : 70+rand(30)) + '%;bottom:' + rand(55) +
        '%;animation-delay:-' + rand(10) + 's;animation-duration:' + (7 + rand(12)) + 's'
    }
  }
  function burst(o,c,n=15) {
    const host = id('float')
    if (!host || !moving() || !host.animate) return
    for (let i=0; i<n; i++) {
      const el = add(host,'flare-chip')
      const len = 6 + rand(41), ang = rand(tau), x = Math.cos(ang)*len, y = Math.sin(ang)*len
      Object.assign(el.style, {
        position:'absolute',top:(o.y+.5)*100/13+'%',left:(o.x+.5)*100/13+'%',
        width:'3px',height:'3px',background:c,boxShadow:'0 0 5px '+c
      })
      const a = el.animate([
        {transform:'scale(.4)'},
        {transform:'translate('+x+'px,'+y+'px) rotate(45deg)',opacity:.95},
        {transform:'translate('+x*1.2+'px,'+(y+14)+'px) scale(.4)',opacity:0}
      ],{duration:280+rand(320),fill:'forwards'})
      a.onfinish = a.oncancel = () => el.remove()
    }
  }

  // Each notification has its own seal even when there is no inventory sprite.
  const seals = {
    level: 'M16 2 30 17 22 15 22 22 16 30 10 22 10 15 2 17Z M16 8V23 M11 13 16 8 21 13',
    unlock:'M9 15V10A7 7 0 0 1 23 10 M5 15H27V26L16 30 5 26Z M16 21V25 M14 21 16 19 18 21 16 23Z',
    forge: 'M4 21H28L22 25V28H10V25Z M3 6 10 3 22 9 19 15 8 9 6 13 2 11Z M12 12 7 20 M15 14 11 20 M25 16V10 M28 18 31 14',
    synergy:'M11 4 21 16 11 28 1 16Z M21 4 31 16 21 28 11 16Z M16 3V8 M16 24V29',
    boss:'M3 8 10 14 16 3 22 14 29 8 25 23H7Z M7 27H25 M13 17 16 13 19 17 16 21Z',
    rank:'M3 14 16 3 29 14 16 10Z M3 21 16 13 29 21 16 19Z M12 25 16 22 20 25 16 30Z',
    gift:'M3 12 16 15 29 12 26 24 16 29 6 24Z M16 15V29 M8 8 16 2 24 8 16 12Z M16 2V12'
  }
  const theme = type => Object.hasOwn(seals,type) ? type : 'gift'
  const symbols = '<svg viewBox="-52 -52 104 104" aria-hidden="true" class="flare-dial">'+
    '<circle r="45" stroke-dasharray="56 4 5 5.68"/><circle r="38" opacity=".7"/>'+
    '<circle r="33" stroke-dasharray="2 3.76" opacity=".54"/>'+
    Array.from({length:12},(_,i) =>
      '<path transform="rotate('+(30*i)+')" d="'+
      (i%3 ? 'M0 -39V-44 M-3 -42H3' : 'M0 -51 4 -42 0 -36 -4 -42Z M0 -46V-39')+'"/>'
    ).join('')+'</svg>'
  function stardust(host,count) {
    for (let i=0;i<count;i++) {
      const s = add(host,'flare-grain')
      const a = (i+rand(.5))*tau/count, r = 40 + rand(46)
      s.style.cssText='--x:'+Math.round(Math.cos(a)*r)+'px;--y:'+Math.round(Math.sin(a)*r*.72)+
        'px;--delay:'+Math.round(rand(320))+'ms;--sz:'+(2+rand(3)).toFixed(1)+'px'
    }
  }
  const queue = []
  let active
  function dismiss() {
    if (!active || active.fading) return
    const old = active
    old.fading = true
    clearTimeout(old.timer)
    old.host.classList.add('flare-leave')
    old.timer = setTimeout(() => {
      old.host.remove()
      active = null
      if (queue.length && !document.hidden) display(queue.shift())
      else queue.length=0
    },moving()?205:0)
  }
  function display({type,title,detail,icon}, sound=true) {
    const host = add(document.body,'flare-prize flare-'+type,'div')
    host.setAttribute('role','status')
    host.setAttribute('aria-atomic','true')
    const body = add(host,'flare-body','div')
    const band = add(body,'flare-band')
    add(band,'flare-glint')
    const seal = add(body,'flare-seal')
    seal.setAttribute('aria-hidden','true')
    seal.innerHTML = symbols
    add(seal,'flare-core').innerHTML = icon ||
      '<svg viewBox="0 0 32 32"><path d="'+seals[type]+'"/></svg>'
    if (moving()&&!document.body.classList.contains('haste')) stardust(seal,5)
    const words = add(body,'flare-copy','span')
    add(words,'','b').textContent = title
    if (detail) add(words,'','small').textContent = detail
    add(body,'flare-star')
    // A tall NPC panel can reach the top of a phone or a short desktop.
    // Choose a resting point once, so closing the panel never jumps a banner.
    const panel=id('dialog')
    if (panel && !id('modal')?.hidden && !panel.classList.contains('town') &&
        panel.getBoundingClientRect().top < host.getBoundingClientRect().bottom-8) {
      host.classList.add('flare-compact')
    }
    active = {type,host,time:performance.now(),timer:setTimeout(dismiss,document.body.classList.contains('haste')?660:queue.length?900:1380)}
    if (sound) play('reward-'+type)
  }
  // Calls can arrive together (a boss, a level and an unlock). Keep the
  // newest of each kind, with at most two waiting and one visible at a time.
  function reward(type,title,detail='',icon='') {
    if (document.hidden || !document.body) return
    const next = {type:theme(type),title,detail,icon}
    if (!active) return display(next)
    if (active.type===next.type && !active.fading && performance.now()-active.time<260) {
      clearTimeout(active.timer)
      active.host.remove()
      return display(next,false)
    }
    const i = queue.findIndex(n=>n.type===next.type)
    if (i!==-1) queue.splice(i,1)
    queue.push(next)
    if (queue.length>2) queue.shift()
    if (!active.fading) {
      clearTimeout(active.timer)
      active.timer = setTimeout(dismiss,Math.max(0,1060-performance.now()+active.time))
    }
  }
  globalThis.document?.addEventListener('visibilitychange',()=>{
    if (document.hidden && active) {
      clearTimeout(active.timer)
      active.host.remove()
      active=null
      queue.length=0
    }
  })
  function decorate(node,type) {
    if (!node || !moving()) return
    const head = node.querySelector('.modalHead') || node
    head.querySelector('.flare-aura')?.remove()
    const aura = add(head,'flare-aura flare-'+theme(type))
    aura.setAttribute('aria-hidden','true')
    aura.innerHTML = symbols
    add(aura,'flare-glint')
    setTimeout(()=>aura.remove(),1060)
    // All keyframes are paint-only. Card positions, scroll and focus survive.
    if (!node.animate) return
    const ink = getComputedStyle(aura).getPropertyValue('--flare-ink').trim() || '255,202,121'
    const items = node.querySelectorAll('button.row, .choice, .enemy, .seals .row, .campgrid .row')
    Array.from(items).slice(0,6).forEach((item,i) => {
      item.animate([
        {boxShadow:'inset 0 0 0 0 rgba('+ink+',0)'},
        {boxShadow:'inset 3px 0 0 rgba('+ink+',.94),inset 0 0 28px rgba('+ink+',.24)',offset:.23},
        {boxShadow:'inset 0 0 0 0 rgba('+ink+',0)'}
      ],{duration:570,delay:i*74,easing:'ease-out'})
    })
  }

  function clear(){
    queue.length=0
    if(active){clearTimeout(active.timer);active.host.remove();active=null}
  }
  return {motes,burst,reward,decorate,clear}
})()
