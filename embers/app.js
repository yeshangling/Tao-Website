'use strict'
const {themes,art,notes,book,tracks,film}=ARCHIVE
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>'
const pad=i=>String(i).padStart(2,'0')
const duration=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))
const ring=(n,a)=>(n+a.length)%a.length
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const imgPath=key=>'game/assets/'+key+'.webp'
const thumb=key=>'art/'+key+'.webp'
const on=(s,f)=>$(s).addEventListener('click',f)
function fill(id,items,markup,handler){
  const row=$(id)
  row.innerHTML=items.map(markup).join('')
  Array.from(row.children).forEach((el,i)=>el.onclick=()=>handler(i))
}
function mark(id,i,center=false){
  const row=$(id)
  Array.from(row.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  const b=row.children[i]
  if(center&&b&&row.scrollWidth>row.clientWidth+2){
    const dx=b.getBoundingClientRect().left-row.getBoundingClientRect().left
    if(dx<0||dx+b.offsetWidth>row.clientWidth)row.scrollBy({left:dx+b.offsetWidth/2-row.clientWidth/2,behavior:motion.matches?'instant':'smooth'})
  }
}
function swipe(el,change,blocked=()=>false){
 let start
 el.addEventListener('touchstart',e=>{start=blocked()||e.touches.length!==1?null:e.touches[0]},{passive:true})
 el.addEventListener('touchmove',e=>{if(e.touches.length>1)start=null},{passive:true})
 el.addEventListener('touchend',e=>{
  if(!start||blocked())return
  const d=e.changedTouches[0],dx=d.clientX-start.clientX,dy=d.clientY-start.clientY
  if(Math.abs(dx)>Math.max(54,Math.abs(dy)*1.7))change(dx<0?1:-1)
  start=null
 },{passive:true})
}
function notify(str){
 $('#notice').textContent=str;$('#notice').classList.add('show')
 clearTimeout(notify.t);notify.t=setTimeout(()=>$('#notice').classList.remove('show'),2800)
}
function menu(open){
 $('#topbar').classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',String(open))
 $('#menu').setAttribute('aria-label',open?'关闭目录':'打开目录')
 $('#menu').innerHTML=icon(open?'close':'menu')
}
on('#menu',e=>{e.stopPropagation();menu(!$('#topbar').classList.contains('open'))})
document.addEventListener('click',ev=>{
 if($('#topbar').classList.contains('open')&&!ev.target.closest('#menu'))menu(false)
})
let chapter='home'
const sections=$$('main>section')
function spy(){
 $('#topbar').classList.toggle('solid',scrollY>38)
 const recent=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.35)
 chapter=(recent.pop()||sections[0]).id
 if(Math.ceil(scrollY+innerHeight)>=document.body.offsetHeight-2)chapter='album'
 for(const a of $$('#nav a')){
  const yes=a.hash==='#'+chapter
  a.classList.toggle('current',yes)
  if(yes)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 }
}
addEventListener('scroll',spy,{passive:true})
addEventListener('resize',spy)
for(const d of $$('dialog')){
 d.querySelector('.close').onclick=()=>d.close()
 d.addEventListener('click',e=>{
  if(e.target!==d)return
  const r=d.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 })
}
let scene=0,request=0
function changeScene(n){
 scene=ring(n,themes)
 const layer=$$('.backdrop')[scene],token=++request
 let img=layer.querySelector('img')
 if(!img){
   img=new Image();img.alt='';img.className='scape';img.src=imgPath(themes[scene][0]);layer.append(img)
 }
 const show=()=>{
  if(token!==request)return
  $$('.backdrop').forEach(c=>c.classList.toggle('active',layer===c))
  $('#where span').textContent=themes[scene][1]
  mark('#scenes',scene)
 }
 if(img.complete)show()
 else img.onload=show
}
fill('#scenes',themes,([key,name])=>'<button class="scene" aria-label="'+name+'" title="'+name+'"><img src="'+thumb(key)+'" alt=""></button>',changeScene)
mark('#scenes',0)
swipe($('#home'),d=>changeScene(scene+d))
function sparks(){
 const c=$('#air'),ctx=c.getContext('2d')
 const dots=Array.from({length:36},()=>[Math.random(),Math.random(),Math.random()*1.6+.6,Math.random()*8])
 let start=0,frame=0,inView=true
 function run(t){
  if(!inView||document.hidden||motion.matches||$('dialog[open]')){frame=0;return}
  frame=requestAnimationFrame(run)
  if(t-start<40)return
  start=t
  const w=c.offsetWidth,h=c.offsetHeight
  if(w!==c.width||h!==c.height){c.width=w;c.height=h}
  ctx.clearRect(0,0,w,h)
  ctx.fillStyle='#ffd390';ctx.shadowColor='#ff701c';ctx.shadowBlur=7
  for(const [x,y,r,k] of dots.slice(0,w<760?13:36)){
   const rise=(y+t*(.000024+r*.000012))%1
   ctx.globalAlpha=Math.sin(rise*Math.PI)*(.32+.23*Math.sin(t*.0017+k))
   ctx.beginPath();ctx.arc(x*w+Math.sin(rise*11+k)*17,h*(1-rise),r,0,Math.PI*2);ctx.fill()
  }
 }
 function resume(){if(!frame)frame=requestAnimationFrame(run)}
 if('IntersectionObserver'in window)new IntersectionObserver(a=>{inView=a[0].isIntersecting;resume()}).observe(c)
 document.addEventListener('visibilitychange',resume)
 motion.addEventListener?.('change',resume)
 $$('dialog').forEach(d=>d.addEventListener('close',resume))
 resume()
}
sparks()

// 登塔手记
let step=0
const chapters=[...new Set(notes.map(a=>a.chapter))]
fill('#chapters',chapters,n=>'<button>'+n+'</button>',i=>note(notes.findIndex(a=>a.chapter===chapters[i])))
fill('#strip',notes,(n,i)=>'<button><img loading="lazy" src="'+n.thumb+'" alt=""><span class="time">'+pad(i+1)+'</span><b>'+n.title+'</b></button>',note)
function note(n){
 step=ring(n,notes)
 const a=notes[step]
 $('#shot-img').src=a.src;$('#shot-img').alt=a.title
 $('#shotname').textContent=a.title;$('#shotnote').textContent=a.body
 $('#shotmeta').innerHTML='<span>'+pad(step+1)+' / '+notes.length+'</span><span>'+a.chapter+'</span>'
 $('#quote').textContent=a.tip
 $('#promptlink').href='guide.html#entry-'+pad(step+1)
 mark('#chapters',chapters.indexOf(a.chapter),true)
 mark('#strip',step,true)
}
on('#sprev',()=>note(step-1));on('#snext',()=>note(step+1))
on('#stillpic',()=>magnify(notes,step))
swipe($('.still'),d=>note(step+d))
function linkNote(){
 const m=/^#note-(\d+)$/.exec(location.hash)
 if(m&&notes[Number(m[1])-1]){
  note(Number(m[1])-1);$('#boards').scrollIntoView({behavior:'instant'})
 }
}
note(0)
addEventListener('hashchange',linkNote);addEventListener('load',linkNote)
const catalog=$('#indexdlg')
function findNotes(){
 const term=$('#search').value.trim().toLowerCase()
 const list=notes.filter((a,i)=>(pad(i+1)+' '+a.title+a.chapter+a.tip+a.body).toLowerCase().includes(term))
 fill('#matches',list,a=>'<button class="match"><img src="'+a.thumb+'" alt=""><span>'+a.title+'<small>'+a.chapter+'</small></span>'+pad(notes.indexOf(a)+1)+'</button>',i=>{
  note(notes.indexOf(list[i]));catalog.close();$('#board').scrollIntoView({block:'center'})
 })
 if(!list.length)$('#matches').textContent='没找到这一篇。试试「战损」或「营地」。'
}
on('#allshots',()=>{$('#search').value='';findNotes();catalog.showModal();$('#search').focus()})
$('#search').oninput=findNotes

// 原画与实机共用同一个看图窗口
let collection=0,images=[],pos=0
$('#artcount').textContent=art.reduce((n,a)=>n+a.items.length,0)
fill('#categories',art,a=>'<button>'+a.name+'</button>',gallery)
function gallery(n){
 collection=n;mark('#categories',n)
 const entries=art[n].items
 fill('#gallery',entries,a=>'<button class="plate '+a.kind+'"><span class="tile"><img loading="lazy" src="'+a.thumb+'" alt=""><span>'+icon('expand')+'</span></span><strong>'+a.title+'</strong></button>',i=>magnify(entries,i))
}
gallery(0)
const box=$('#lightbox'),viewer=$('#viewer')
function zoom(yes){
 viewer.classList.toggle('zoomed',yes)
 $('#zoom').setAttribute('aria-pressed',String(yes))
 $('#zoom').setAttribute('aria-label',yes?'还原画面':'放大画面')
 $('#zoom').title=$('#zoom').getAttribute('aria-label')
 viewer.scrollTop=viewer.scrollLeft=0
}
function magnify(arr,i){
 images=arr;pos=ring(i,arr)
 const a=arr[pos]
 zoom(false)
 $('#fullimg').src=a.src;$('#fullimg').alt=a.title
 $('#fullimg').className=a.kind||''
 $('#saveart').href=a.src;$('#saveart').download='烬塔_'+a.title+'.webp'
 $('#arttitle').textContent=a.title;$('#artnote').textContent=a.body||''
 $('#lbnum').textContent=(arr===notes?'登塔手记':art[collection].name)+'　'+pad(pos+1)+' / '+pad(arr.length)
 if(!box.open)box.showModal()
}
for(const id of ['#zoom','#fullimg'])on(id,()=>zoom(!viewer.classList.contains('zoomed')))
on('#aprev',()=>magnify(images,pos-1));on('#anext',()=>magnify(images,pos+1))
swipe(viewer,d=>magnify(images,pos+d),()=>viewer.classList.contains('zoomed'))
box.onclose=()=>{if(images===notes)note(pos)}

// 只读的回想片段，无存档读写
let leaf=0
fill('#albumtabs',book,a=>'<button title="'+a.title+'" aria-label="'+a.title+'"><img loading="lazy" alt="" src="'+thumb(a.key)+'"></button>',memory)
function memory(n){
 leaf=ring(n,book)
 const a=book[leaf]
 $('#pageno').textContent='第'+'一二三四五'[leaf]+'页'
 $('#pagename').textContent=a.title;$('#pagenote').textContent=a.text
 $('#snapshot').src=imgPath(a.key);$('#snapshot').alt=a.label;$('#pictag').textContent=a.label
 fill('#choices',a.choices,c=>'<button>'+c.name+'</button>',i=>{
  $('#pagenote').textContent=a.choices[i].result
  fill('#choices',['重新选','翻到下一页'],s=>'<button>'+s+'</button>',j=>memory(leaf+j))
 })
 mark('#albumtabs',leaf)
 if(!motion.matches)$('#leaf').animate?.([{transform:'perspective(1200px) rotateY(-13deg)',opacity:.5},{transform:'none',opacity:1}],{duration:450,easing:'ease-out'})
}
on('#leaf',()=>memory(leaf+1));swipe($('.book'),d=>memory(leaf+d))
memory(0)

// 播放器使用游戏乐谱的离线录音，波形取自各曲的 PCM
const music=$('#music'),playBtn=$('#audio-toggle'),bg=$('#bg'),scrub=$('#scrub'),movie=$('#movie'),cinema=$('#cinema')
let tune=0,bars=[],resumeMusic=false
function audioUI(){
 const active=!music.paused&&!music.ended
 bg.setAttribute('aria-pressed',String(active))
 bg.title=active?'暂停原声':'播放原声';bg.setAttribute('aria-label',bg.title)
 playBtn.setAttribute('aria-label',bg.title)
 $('.score').classList.toggle('playing',active)
 playBtn.innerHTML=icon(active?'pause':'play')
 $$('.track').forEach((b,i)=>{
  b.querySelector('use').setAttribute('href',i===tune&&active?'#i-pause':'#i-play')
 })
}
function progress(){
 const total=music.duration||tracks[tune].seconds
 const frac=Math.min(1,music.currentTime/total)||0
 scrub.value=Math.round(frac*1000)
 $('#heard').textContent=duration(music.currentTime)
 scrub.setAttribute('aria-valuetext',$('#heard').textContent+' / '+duration(Math.round(total)))
 bars.forEach((b,i)=>b.classList.toggle('listen',i<frac*bars.length))
}
function setTrack(i){
 tune=ring(i,tracks)
 const a=tracks[tune];music.src=a.src
 $('#trackname').textContent=a.name;$('#tracklen').textContent=duration(Math.round(a.seconds))
 $('#bars').innerHTML=a.wave.map(n=>'<i style="height:'+n+'%"></i>').join('')
 bars=$$('#bars i')
 mark('#tracks',tune)
 progress();audioUI()
}
function startAudio(){
 music.play().catch(e=>{if(e.name!=='AbortError')notify('原声没能播放，请再点一次播放键。')})
}
function toggle(){if(music.paused)startAudio();else music.pause()}
fill('#tracks',tracks,a=>'<button class="track">'+icon('play')+'<span>'+a.name+'</span><small>'+a.place+'</small><span class="time">'+duration(Math.round(a.seconds))+'</span></button>',i=>{
 if(i===tune)return toggle()
 setTrack(i);startAudio()
})
on('#bg',toggle);on('#audio-toggle',toggle)
music.onplay=music.onpause=audioUI
music.ontimeupdate=progress
music.onended=()=>{setTrack(tune+1);startAudio()}
music.volume=.75
scrub.oninput=()=>{music.currentTime=Number(scrub.value)/1000*(music.duration||tracks[tune].seconds);progress()}
setTrack(0)

let cut=-1
const jump=i=>{
 $('#touchplay').hidden=true
 if(i!==undefined)movie.currentTime=film.chapters[i].time
 movie.play().catch(e=>{if(e.name==='NotAllowedError')$('#touchplay').hidden=false})
}
fill('#chapternav',film.chapters,a=>'<button>'+a.name+'</button>',jump)
$('#filmver').textContent='实机录制 4.0.4 · 当前版本 4.0.5'
on('#film',e=>{
 e.preventDefault()
 resumeMusic=!music.paused;music.pause()
 cinema.showModal();jump(0)
})
movie.ontimeupdate=()=>{
 const i=Math.max(0,lastMatching(film.chapters,a=>movie.currentTime+.01>=a.time))
 if(cut!==i){mark('#chapternav',i,true);cut=i}
 $('#nowplaying').textContent=duration(movie.currentTime)+'　'+film.chapters[i].name
}
movie.ontimeupdate()
movie.onerror=()=>{$('#error').hidden=false;$('#buffer').hidden=true}
movie.onwaiting=()=>{$('#buffer').hidden=false}
movie.onplaying=movie.oncanplay=movie.onpause=()=>{$('#buffer').hidden=true}
on('#touchplay',()=>jump())
on('#retry',()=>{$('#error').hidden=true;movie.load();jump(0)})
cinema.onclose=()=>{movie.pause();if(resumeMusic)startAudio();resumeMusic=false}
addEventListener('pagehide',()=>{resumeMusic=false;music.pause();movie.pause()})

const official='https://yeshangling.github.io/Tao-Website/embers/'
const gameURL=publicPage||official
function share(){
 $('#poster-actions').hidden=false;$('#posterbox').hidden=true;$('#copymsg').textContent=''
 $('#native').hidden=!navigator.share
 $('#sharelabel').textContent='扫码打开《烬塔》，也可以复制链接发给朋友。'
 $('#shareurl').value=gameURL
 if(gameURL===official){
  $('#shareqr').innerHTML='<img width="140" height="140" src="assets/qr.png" alt="扫码打开烬塔">'
  $('#bigposter').src=$('#poster-download').href='assets/invite.jpg'
 }else{
  if(!$('#shareqr').firstChild&&typeof qrcode==='function'){
   const qr=qrcode(0,'M');qr.addData(gameURL);qr.make()
   $('#shareqr').innerHTML=qr.createSvgTag(4,16,'游戏网址二维码')
  }
 }
 $('#sharing').showModal()
}
on('#share',share);on('#footer-share',share)
on('#copy',async()=>{
 const link=$('#shareurl')
 try{
  if(!navigator.clipboard)throw Error()
  await navigator.clipboard.writeText(link.value)
  $('#copymsg').textContent='已复制链接。'
 }catch{
  link.focus();link.select()
  $('#copymsg').textContent=document.execCommand('copy')?'已复制链接。':'请长按已选中的网址，选择复制。'
 }
})
on('#native',async()=>{
 try{await navigator.share({title:'烬塔 · 长夜余火',text:'“哥哥，我在塔顶。上楼前记得敲钟。”',url:gameURL})}
 catch(e){if(e.name!=='AbortError')$('#copymsg').textContent='请用上面的按钮复制链接。'}
})
on('#saveposter',()=>{$('#poster-actions').hidden=true;$('#posterbox').hidden=false;$('#sharing').scrollTop=0})
on('#poster-back',()=>{$('#poster-actions').hidden=false;$('#posterbox').hidden=true})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#topbar').classList.contains('open')){menu(false);$('#menu').focus()}
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,video,textarea,select'))return
 const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(!d)return
 if(box.open)magnify(images,pos+d)
 else if($('dialog[open]'))return
 else if(chapter==='home')changeScene(scene+d)
 else if(chapter==='boards')note(step+d)
 else if(chapter==='album')memory(leaf+d)
 else if(chapter==='art')gallery(ring(collection+d,art))
 else if(chapter==='sound'){const play=!music.paused;setTrack(tune+d);if(play)startAudio()}
 e.preventDefault()
})
spy()
