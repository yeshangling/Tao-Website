/* The complete guide runs from a local folder as well as a web server. */
(() => {
  'use strict'
  const $ = selector => document.querySelector(selector)
  const { notes,keys } = ARCHIVE
  const num = i => String(i+1).padStart(2,'0')
  const icon = id => '<svg aria-hidden="true" class="icon"><use href="#i-'+id+'"/></svg>'
  const chapterNames = [...new Set(notes.map(n=>n.chapter))]
  const art = ['zone3','crypt','hero','covenant','pilgrim','foundry','orrery']
  const chapters = chapterNames.map((name,i)=>({
    name, art:art[i], items:notes.map((n,k)=>n.chapter===name?k:-1).filter(k=>k>=0)
  }))
  const directory = $('#contents nav'), entries = $('#entries'), lookup = $('.lookup')
  const input = $('.lookup input'), total = $('#total'), print = $('#print')
  const topLink = $('#topbar .tools a')
  const small = matchMedia('(max-width: 840px)')
  const noteHref = i => 'index.html#note-'+num(i)
  const entryId = i => 'entry-'+num(i)
  const keyTitle = '快捷键'
  const hero = $('.heading')
  hero.insertAdjacentHTML('beforeend','<div class="reader-stats"><span>'+chapters.length+' 章</span><i></i><span>'+notes.length+' 则登塔手记</span><i></i><span>附快捷键表</span></div>'+
    '<div class="reader-actions"><a href="#keys">'+icon('list')+'快捷键速查</a></div>')
  $('.reader-actions').append(print)
  directory.id = 'directory'
  directory.innerHTML = '<div class="dir-title"><strong>章节目录</strong><button type="button" id="all-entries">查看全部</button></div>'+
    '<div class="dir-links">'+chapters.map((ch,i)=>
      '<a href="#'+entryId(ch.items[0])+'"><img alt="" src="game/assets/'+ch.art+'.webp" width="78" height="48"><span><small>第 '+num(i)+' 章</small>'+ch.name+'</span></a>'
    ).join('')+'</div><a class="dir-keys" href="#keys">'+icon('list')+'快捷键速查</a>'
  const tool = document.createElement('div')
  tool.className='read-tools'
  tool.innerHTML='<button id="dir-open" type="button" aria-controls="directory" aria-expanded="false">'+icon('menu')+'目录</button>'+
    '<div class="read-modes" role="group" aria-label="阅读方式">'+
    '<button title="图文" aria-label="图文" aria-pressed="true">'+icon('slides')+'<span>图文</span></button>'+
    '<button title="速览" aria-label="速览" aria-pressed="false">'+icon('list')+'<span>速览</span></button></div>'
  tool.append(lookup,total)
  lookup.insertAdjacentHTML('beforeend','<button class="clear-query" aria-label="清空搜索" hidden>'+icon('close')+'</button>')
  entries.before(tool)
  const opener = $('#dir-open'), clear = $('.clear-query')
  function article(i) {
    const n=notes[i]
    return '<article id="'+entryId(i)+'" tabindex="-1" aria-labelledby="note-title-'+num(i)+'">'+
      '<button class="guide-picture" data-image="'+i+'" aria-label="放大实机图，'+n.title+'">'+
      '<img width="1440" height="900" loading="'+(i===0?'eager':'lazy')+'" decoding="async" src="'+n.src+'" alt="'+n.title+'，游戏实机">'+
      '<span>'+icon('zoom')+'</span></button>'+
      '<div class="guide-copy"><div class="guide-title"><span class="guide-no">'+num(i)+'</span><h3 id="note-title-'+num(i)+'">'+n.title+'</h3></div>'+
      '<p class="note-body">'+n.body+'</p><p class="note-tip">'+n.tip+'</p>'+
      '<a class="read-back" href="'+noteHref(i)+'" aria-label="回到首页，查看第 '+num(i)+' 则登塔手记">'+icon('slides')+'回看手记</a></div></article>'
  }
  entries.innerHTML = chapters.map((ch,i)=>
    '<section class="read-part"><h2><span>第 '+num(i)+' 章</span>'+ch.name+'</h2>'+ch.items.map(article).join('')+'</section>'
  ).join('')+'<section id="keys" class="read-part" tabindex="-1"><h2><span>附录</span>'+keyTitle+'速查</h2>'+
    '<dl>'+keys.map(([name,combo,desc])=>'<div><dt>'+name+'</dt><dd><kbd>'+combo+'</kbd></dd><dd>'+desc+'</dd></div>').join('')+'</dl></section>'+
    '<div id="no-matches" hidden><p>没找到相关手记或快捷键。试试“敲钟”“铁匠”或“地图”。</p><button>清空搜索</button></div>'

  const buttons = [...tool.querySelectorAll('.read-modes button')]
  const parts = [...entries.querySelectorAll('.read-part')]
  const rows = [...entries.querySelectorAll('article')]
  const keyRows = [...entries.querySelectorAll('dl div')]
  const navLinks = [...directory.querySelectorAll('a')]
  const appendix = $('#keys')
  const fold = s => s.normalize('NFKC').toLowerCase()
  const corpus = notes.map(n=>fold([n.chapter,n.title,n.body,n.tip].join(' ')))
  const controls = keys.map(k=>fold(keyTitle+' '+k.join(' ')))
  const group = notes.map(n=>chapterNames.indexOf(n.chapter))
  let visible=notes.map((_,i)=>i), current=null, liveChapter=-1, atFrame=0, anchored=-1
  function toggleDirectory(open){
    directory.classList.toggle('open',open)
    opener.setAttribute('aria-expanded',String(open))
  }
  opener.addEventListener('click',()=>{
    const open=!directory.classList.contains('open')
    if(open&&tool.getBoundingClientRect().top>$('#topbar').offsetHeight+4)tool.scrollIntoView({block:'start'})
    toggleDirectory(open)
    if(open)$('#all-entries').focus({preventScroll:true})
  })
  document.addEventListener('click',e=>{
    if(!opener.contains(e.target)&&!directory.contains(e.target))toggleDirectory(false)
  })
  document.addEventListener('focusin',e=>{
    if(!opener.contains(e.target)&&!directory.contains(e.target))toggleDirectory(false)
  })
  function selectChapter(i) {
    if(liveChapter===i)return
    liveChapter=i
    navLinks.forEach((a,k)=>{
      if(k===i)a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    })
    const a=navLinks[i]
    if(!a||small.matches)return
    const b=directory.getBoundingClientRect(),r=a.getBoundingClientRect()
    if(r.bottom>b.bottom)directory.scrollTop+=r.bottom-b.bottom+6
    if(r.top<b.top)directory.scrollTop+=r.top-b.top-6
  }
  function syncPosition(){
    atFrame=0
    const bottom=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3
    const guideLine=Math.min(window.innerHeight*.48,Math.max(185,window.innerHeight*.28))
    let i=visible[0]??-1
    for(const id of visible){
      if(rows[id].getBoundingClientRect().top>guideLine)break
      i=id
    }
    // On a tall screen the last entry can't scroll all the way up to the bar.
    if(!bottom)anchored=-1
    if(anchored>=0)i=anchored
    if(current!==i){
      current=i
      topLink.href=i>=0?noteHref(i):'index.html#boards'
    }
    const showKeys=anchored<0&&!appendix.hidden&&(i<0||appendix.getBoundingClientRect().top<=guideLine||
      (bottom&&document.documentElement.scrollHeight>window.innerHeight))
    selectChapter(showKeys?chapters.length:group[i])
  }
  const refresh=()=>{if(!atFrame)atFrame=requestAnimationFrame(syncPosition)}
  addEventListener('scroll',refresh,{passive:true})
  addEventListener('resize',()=>{if(!small.matches)toggleDirectory(false);refresh()})
  function search(){
    anchored=-1
    const reading=small.matches&&entries.getBoundingClientRect().top<tool.getBoundingClientRect().bottom-2
    const terms=fold(input.value.trim()).split(/\s+/).filter(Boolean)
    const match=s=>terms.every(t=>s.includes(t))
    visible=[]
    rows.forEach((row,i)=>{
      row.hidden=!match(corpus[i])
      if(!row.hidden)visible.push(i)
    })
    chapters.forEach((ch,i)=>{
      const first=ch.items.find(k=>!rows[k].hidden)
      parts[i].hidden=navLinks[i].hidden=first===undefined
      if(first!==undefined)navLinks[i].href='#'+entryId(first)
    })
    keyRows.forEach((row,i)=>row.hidden=!match(controls[i]))
    const count=keyRows.filter(row=>!row.hidden).length
    appendix.hidden=navLinks[navLinks.length-1].hidden=!count
    const empty=!visible.length&&!count
    $('#no-matches').hidden=!empty
    print.disabled=empty
    clear.hidden=!input.value
    total.textContent=terms.length?visible.length+' 则手记 · '+count+' 项快捷键':'共 '+notes.length+' 则手记'
    if(reading)entries.scrollIntoView({block:'start'})
    refresh()
  }
  function reset(){input.value='';search()}
  function clearSearch(){reset();input.focus({preventScroll:true})}
  clear.onclick=$('#no-matches button').onclick=clearSearch
  input.addEventListener('input',search)
  $('#all-entries').onclick=()=>{
    reset();toggleDirectory(false)
    if(location.hash)history.replaceState(null,'',location.href.split('#')[0])
    tool.scrollIntoView({block:'start'})
  }
  buttons.forEach((b,i)=>b.onclick=()=>{
    const keep=rows[current]&&rows[current].getBoundingClientRect().top<tool.getBoundingClientRect().bottom+5
    entries.classList.toggle('brief',i===1)
    buttons.forEach((v,k)=>v.setAttribute('aria-pressed',String(k===i)))
    if(keep)rows[current].scrollIntoView({block:'start'})
    refresh()
  })
  function openAnchor(){
    const hash=location.hash.slice(1)
    if(!/^(?:entry-\d{2}|keys)$/.test(hash))return
    const target=document.getElementById(hash)
    if(!target)return
    if(target.hidden)reset()
    toggleDirectory(false)
    anchored=rows.indexOf(target)
    target.scrollIntoView({block:'start',behavior:'instant'})
    target.focus({preventScroll:true})
    refresh()
  }
  directory.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
    toggleDirectory(false)
    if(a.hash===location.hash)openAnchor()
  }))
  addEventListener('hashchange',openAnchor)
  print.addEventListener('click',()=>window.print())

  // Keep the original screenshots intact. At 1:1 the player can pan to read
  // individual controls, even on a screen narrower than the battle panel.
  const lens = document.createElement('dialog')
  lens.id='guide-lens'
  lens.setAttribute('aria-labelledby','lens-title')
  lens.innerHTML='<div class="lens-header"><strong id="lens-title" aria-live="polite"></strong>'+
    '<button class="bare" aria-label="关闭大图" title="关闭大图">'+icon('close')+'</button></div>'+
    '<div class="lens-image" tabindex="0"><img alt="" width="1440" height="900"></div>'+
    '<div class="lens-controls"><button aria-label="上一张">'+icon('prev')+'</button><button class="lens-zoom">'+icon('zoom')+'<span></span></button><button aria-label="下一张">'+icon('next')+'</button></div>'
  document.body.append(lens)
  const [exit,prev,zoom,next]=lens.querySelectorAll('button')
  const frame=lens.querySelector('.lens-image'), shot=frame.querySelector('img')
  let shown=0,trigger=null
  function changeScale(big){
    frame.classList.toggle('big',big)
    zoom.querySelector('span').textContent=big?'适应屏幕':'放大查看'
    zoom.setAttribute('aria-pressed',String(big))
    frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2
    frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2
  }
  function display(i){
    if(i<0||i>=visible.length)return
    shown=i
    const k=visible[i],n=notes[k]
    $('#lens-title').textContent=num(k)+'　'+n.title
    shot.src=n.src;shot.alt=n.title
    prev.disabled=!i;next.disabled=i===visible.length-1
    changeScale(false)
  }
  const close=()=>{
    if(lens.close)lens.close()
    else{lens.removeAttribute('open');document.body.classList.remove('reader-locked')}
    trigger?.focus({preventScroll:true})
  }
  entries.addEventListener('click',e=>{
    const button=e.target.closest('[data-image]')
    if(!button)return
    trigger=button
    if(lens.showModal)lens.showModal()
    else{
      lens.classList.add('legacy-sheet');lens.setAttribute('role','dialog');lens.setAttribute('aria-modal','true')
      lens.setAttribute('open','');document.body.classList.add('reader-locked')
    }
    display(visible.indexOf(Number(button.dataset.image)))
    exit.focus()
  })
  exit.onclick=close
  prev.onclick=()=>display(shown-1)
  next.onclick=()=>display(shown+1)
  zoom.onclick=shot.onclick=()=>changeScale(!frame.classList.contains('big'))
  lens.addEventListener('click',e=>{if(e.target===lens)close()})
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
    if(lens.hasAttribute('open')){
      if(e.key==='Escape'){e.preventDefault();close()}
      if(!frame.classList.contains('big')&&['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();display(shown+(e.key==='ArrowLeft'?-1:1))
      }
      return
    }
    if(e.key==='/'&&e.target!==input){e.preventDefault();input.focus();input.select()}
    if(e.key==='Escape'&&directory.classList.contains('open')){toggleDirectory(false);opener.focus()}
    else if(e.key==='Escape'&&input.value){e.preventDefault();clearSearch()}
    if(e.target===input&&e.key==='Enter'&&!$('#no-matches').hidden)return
    if(e.target===input&&e.key==='Enter'){
      input.blur()
      const hash='#'+(visible.length?entryId(visible[0]):'keys')
      if(location.hash===hash)openAnchor()
      else location.hash=hash
    }
  })
  search()
  openAnchor()
  if(location.hash)requestAnimationFrame(openAnchor)
})()
