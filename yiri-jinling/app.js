'use strict';
const $ = (s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const icon = s=>'<svg class="icon" aria-hidden="true"><use href="#i-'+s+'"/></svg>';
function changeIcon(target,id){ $('use',target).setAttribute('href','#i-'+id) }
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pad = n=>String(n).padStart(2,'0');
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function time(s,precise=false){
 const ms=Math.round(s*1000);
 return pad(Math.floor(ms/60000))+':'+pad(Math.floor(ms/1000)%60)+(precise?'.'+String(ms%1000).padStart(3,'0'):'');
}
const mark=(id,active)=>$$('button',$(id)).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===active)));
function pop(el){if(!reduced.matches&&el.animate)el.animate([{opacity:.28,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:355,easing:'ease-out'})}
const scrollToSection = id => $(id).scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
let toastID;
function toast(text){
 const el=$('#notice');el.textContent=text;el.classList.add('show');clearTimeout(toastID);
 toastID=setTimeout(()=>el.classList.remove('show'),3000);
}
function visible(parent,el){
 if(!el)return;
 const overflow=parent.scrollWidth-parent.clientWidth;
 if(overflow<=0)return;
 const rect=el.getBoundingClientRect(),box=parent.getBoundingClientRect();
 if (rect.left<box.left+2||rect.right>box.right-2)parent.scrollTo({left:clamp(parent.scrollLeft+rect.left-box.left-parent.clientWidth/2+rect.width/2,0,overflow),behavior:reduced.matches?'instant':'smooth'});
}
function swipe(el,go,blocked=()=>false){
 let a=0,b=0;
 el.addEventListener('touchstart',e=>{
 if(e.touches.length!==1||blocked()){a=null;return}
 a=e.touches[0].clientX;b=e.touches[0].clientY;
 },{passive:true});
 el.addEventListener('touchend',e=>{
 if(a===null||blocked())return;
 const dx=e.changedTouches[0].clientX-a,dy=e.changedTouches[0].clientY-b;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)go(dx>0?-1:1);
 a=null;
 },{passive:true});
}
const scenes=['文德桥','梧桐巷','绒花作坊','夫子庙'];
let coverIndex=0;
$('#scenes').innerHTML=scenes.map((name,i)=>'<button aria-label="切换封面，'+name+'" title="'+name+'" class="scene"><img src="cover/small'+i+'.webp" width="132" height="72" alt=""></button>').join('');
mark('#scenes',0);
async function cover(n){
 n=(n+scenes.length)%scenes.length;
 coverIndex=n;
 const layer=$$('.backdrop')[n];
 let img=$('img',layer);
 if(!img){img=new Image();img.className='scape';img.alt='';img.src='cover/scene'+n+'.webp';layer.append(img)}
 try{await img.decode()}catch{toast('封面载入失败，请再试一次');return}
 if(coverIndex!==n)return;
 $$('.backdrop').forEach((e,i)=>e.classList.toggle('active',n===i));
 $('#where span').textContent=scenes[n];mark('#scenes',n);pop($('#where'));
}
$$('#scenes button').forEach((e,i)=>e.onclick=()=>cover(i));
swipe($('#home'),d=>cover(coverIndex+d));
const nav=$('#nav'),bar=$('#topbar'),menu=$('#menu');
function showMenu(state){
 bar.classList.toggle('open',state);menu.setAttribute('aria-expanded',String(state));menu.setAttribute('aria-label',state?'收起目录':'打开目录');changeIcon(menu,state?'close':'menu')
}
menu.onclick=()=>showMenu(!bar.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))showMenu(false)});
const navs=$$('a[href^="#"]',nav);
const pages=navs.map(a=>$(a.hash));
let scrolling=false;
function navigation(){
 bar.classList.toggle('solid',window.scrollY>40);
 let p=0;pages.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.36)p=i});
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)p=pages.length-1;
 navs.forEach((el,i)=>{el.classList.toggle('current',p===i);if(p===i)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')});
 scrolling=false;
}
window.addEventListener('scroll',()=>{if(!scrolling){scrolling=true;requestAnimationFrame(navigation)}},{passive:true});
window.addEventListener('resize',navigation);
navigation();

function atmosphere(){
 const canvas=$('#air'),c=canvas.getContext('2d');if(!c||reduced.matches||!window.ResizeObserver||!window.IntersectionObserver)return;
 let playing=false,rf,last=0,w,h,scale;
 function size(){
  w=canvas.clientWidth;h=canvas.clientHeight;scale=Math.min(1.5,devicePixelRatio);canvas.width=w*scale;canvas.height=h*scale;c.setTransform(scale,0,0,scale,0,0);
 }
 new ResizeObserver(size).observe(canvas);size();
 const air=Array.from({length:54},(_,i)=>({x:Math.random(),y:Math.random(),a:Math.random()*6.28,r:.4+Math.random()*1.35,s:.1+Math.random()*.26}));
 const sparks=Array.from({length:32},()=>({x:Math.random(),y:Math.random(),a:Math.random()*10,s:Math.random()*.6+.2}));
 function tick(t){
  if(!playing)return;
  rf=requestAnimationFrame(tick);
  if(t-last<40)return;last=t;
  c.clearRect(0,0,w,h);
  if(document.hidden||reduced.matches)return;
  let phase=t/1000;
  for(const p of air){
    const x=p.x*w+24*Math.sin(phase*p.s+p.a),y=((p.y+1-phase*.017*p.s)%1+1)%1*h;
    const a=(.5+.5*Math.sin(p.a+phase*p.s*3))*.64;
    const g=c.createRadialGradient(x,y,0,x,y,p.r*4);
    g.addColorStop(0,'rgba(255,233,165,'+a+')');g.addColorStop(.25,'rgba(255,207,134,'+a*.66+')');g.addColorStop(1,'rgba(255,187,87,0)');c.fillStyle=g;c.fillRect(x-p.r*4,y-p.r*4,p.r*8,p.r*8);
  }
  if(coverIndex===0&&w>760){
    const f=Math.max(w/1920,h/864),ox=(w-1920*f)*(w>960?.83:.77),oy=(h-864*f)*.5;
    for(const p of sparks){
      const x=ox+(245+p.x*846)*f,y=oy+(572+p.y*92)*f;
      c.fillStyle='rgba(255,213,137,'+Math.max(0,Math.sin(phase*1.75*p.s+p.a)*.31)+')';
      c.beginPath();c.ellipse(x+6*Math.sin(phase+p.a),y,16*f*p.s,.86*f,0,0,Math.PI*2);c.fill()
    }
  }
 }
 const on=()=>{
 const active=!document.hidden&&!document.querySelector('dialog[open]')&&$('#home').getBoundingClientRect().bottom>0&&!reduced.matches;
 if(active===playing)return;
 playing=active;if(playing)rf=requestAnimationFrame(tick);else cancelAnimationFrame(rf)
 };
 new IntersectionObserver(on).observe(canvas);document.addEventListener('visibilitychange',on);
 new MutationObserver(on).observe(document.querySelector('body'),{subtree:true,attributes:true,attributeFilter:['open']});
 reduced.addEventListener?.('change',on);
}
atmosphere();
const chapterOf = n => lastMatching(chapters,([start])=>n>=start);
const shotAt = secs=>shots[Math.max(0,lastMatching(shots,x=>x.start<=secs+.0005))];
const stillURL = i=>'still/'+(typeof i==='number'?pad(i):i)+'.webp';
const keyURL=i=>'keys/'+pad(i)+'.webp';
function nearSection(el,fn){
 if(!window.IntersectionObserver){fn();return}
 const obs=new IntersectionObserver((items)=>{if(items.some(i=>i.isIntersecting)){obs.disconnect();fn()}},{rootMargin:'190px 0px'});
 obs.observe(el)
}
const board=$('#board'),strip=$('#strip'),extra=$('#extra');
let shot=1,shotFrame='01',frameTime=0;
$('#chapters').innerHTML=chapters.map(([i,title])=>'<button data-s="'+i+'">'+title+'</button>').join('');
$$('#chapters button').forEach(el=>el.onclick=()=>selectShot(+el.dataset.s));
strip.innerHTML=shots.map(s=>'<button aria-label="第'+s.i+'个分镜，'+s.title+'" title="'+s.title+'"><img loading="lazy" width="202" height="96" data-src="'+keyURL(s.i)+'" alt=""><span class="time">'+time(s.start)+'</span><b>'+s.title+'</b></button>').join('');
nearSection(strip,()=>{strip.querySelectorAll('[data-src]').forEach(pic=>pic.src=pic.dataset.src)});
nearSection(board,()=>{const im=$('#shot-img');if(!im.getAttribute('src'))im.src=im.dataset.src});
const shotbuttons=$$('button',strip);
shotbuttons.forEach((el,i)=>el.onclick=()=>selectShot(i+1));
function selectShot(id,anim=true){
 shot=clamp(id,1,shots.length);
 const d=shots[shot-1],ch=chapterOf(shot);
 $('#shotmeta').innerHTML='<span>'+pad(d.i)+' / '+shots.length+'</span><span>'+time(d.start,true)+' – '+time(d.end,true)+'</span>';
 $('#promptlink').href='script.html#prompt-'+pad(d.i);
 $('#shotname').textContent=d.title;$('#shotcam').textContent=d.cam;$('#shotnote').textContent=d.note;
 $('#quote').textContent=d.voice?'「'+d.voice+'」':'';
 extra.innerHTML=d.extras.map(([k,v,t])=>'<button>'+v+'</button>').join('');
 $$('button',extra).forEach((b,j)=>b.onclick=()=>setKey(j));
 setKey(0,anim);mark('#strip',shot-1);mark('#chapters',ch);
 $('#sprev').disabled=shot===1;$('#snext').disabled=shot===shots.length;
 if(anim){pop($('.script'));visible($('#chapters'),$('#chapters').children[ch]);visible(strip,shotbuttons[shot-1])}
}
function setKey(j,anim=true){
 const d=shots[shot-1],v=d.extras[j];shotFrame=v?v[0]:pad(shot);frameTime=v?v[2]:d.start;
 const im=$('#shot-img');im.dataset.src=stillURL(shotFrame);if(anim||im.hasAttribute("src"))im.src=im.dataset.src;im.alt=d.title+(v?' · '+v[1]:'');
 mark('#extra',j);if(anim)pop(im)
}
$('#sprev').onclick=()=>selectShot(shot-1);$('#snext').onclick=()=>selectShot(shot+1);
$('#shottime').onclick=()=>playFilm(frameTime);
$('#stillpic').onclick=()=>openViewer('board',shot-1);
swipe($('#stillpic'),d=>selectShot(shot+d));
selectShot(1,false);
const idx=$('#indexdlg'),search=$('#search');
function searchList(){
 const value=search.value.toLowerCase().trim();
 const matches=shots.filter(s=>[s.title,s.cam,s.voice,s.note,time(s.start,true),chapters[chapterOf(s.i)][1],...s.extras.map(t=>t[1])].join(' ').toLowerCase().includes(value));
 $('#matches').innerHTML=matches.map(s=>'<button data-s="'+s.i+'" aria-pressed="'+(shot===s.i)+'" class="match"><img loading="lazy" src="'+keyURL(s.i)+'" alt=""><span><small>'+pad(s.i)+' · '+chapters[chapterOf(s.i)][1]+'</small>'+s.title+'</span><span class="entrytime">'+time(s.start,true)+'</span></button>').join('')||'<p>没有找到对应分镜。试试「绒花」或「烧饼」。</p>';
 $('#matches').scrollTop=0;
}
$('#matches').onclick=e=>{const t=e.target.closest('[data-s]');if(!t)return;idx.close();selectShot(+t.dataset.s);scrollToSection('#boards')};
search.oninput=searchList;
search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#matches .match')?.click()};
$('#allshots').onclick=()=>{search.value='';searchList();idx.showModal();$('#matches [aria-pressed=true]')?.scrollIntoView({block:'center',behavior:'instant'});};
const categories=[...new Set(assets.map(a=>a.cat))];
let cat=0,arts=[];
$('#categories').innerHTML=categories.map(c=>'<button>'+c+'</button>').join('');
$$('#categories button').forEach((t,n)=>t.onclick=()=>showArt(n));
function showArt(n){
 cat=n;arts=assets.filter(a=>a.cat===categories[cat]);mark('#categories',n);visible($('#categories'),$('#categories').children[n]);
 const gallery=$('#gallery');
 gallery.innerHTML=arts.map((a,j)=>{
  let cls=['A01','A02','A03','A05','A06','A10','A22','B01','B04','B19','D02','B18'].includes(a.key)?' figure':'';
  if(arts.length%3===2&&j===arts.length-1)cls+=' meta-wide';
  return '<button class="plate'+cls+'" aria-label="查看'+a.name+'的设定图"><span class="tile"><img loading="lazy" src="thumb/'+a.key+'.webp" alt="'+a.name+'"><span>'+icon('expand')+'</span></span><strong>'+a.name+'</strong></button>'
 }).join('');
 $$('button',gallery).forEach((el,j)=>el.onclick=()=>openViewer('art',j));
 pop(gallery)
}
showArt(0);
const lightbox=$('#lightbox'),viewer=$('#viewer'),full=$('#fullimg');
let viewIndex=0,viewMode='art',stillMode=false,viewStart=0,initialFrame='';
function openViewer(kind,n){
 viewMode=kind;viewIndex=n;stillMode=false;initialFrame=kind==='board'?shotFrame:'';
 renderView();lightbox.showModal()
}
function zoom(reset=false){
 const active=!reset&&!viewer.classList.contains('zoomed');
 viewer.classList.toggle('zoomed',active);
 $('#zoom').setAttribute('aria-label',active?'恢复原尺寸':'放大画面');
 $('#zoom').title=$('#zoom').getAttribute('aria-label');
 if(active){viewer.scrollTo({left:(viewer.scrollWidth-viewer.clientWidth)/2,top:Math.max(0,(viewer.scrollHeight-viewer.clientHeight)/2),behavior:'instant'})}
 else viewer.scrollTo({left:0,top:0,behavior:'instant'});
}
function renderView(){
 zoom(true);
 const a=viewMode==='art',d=a?arts[viewIndex]:shots[viewIndex];
 const f=a?shots[d.shot-1]:d;
 const label=a?d.name:d.title,sub=a?d.cat+' · '+(stillMode?'成片对照':'美术设定'):'分镜手记 · '+chapters[chapterOf(d.i)][1];
 $('#lbnum').textContent=sub+'　'+pad(viewIndex+1)+' / '+(a?arts.length:shots.length);
 $('.compare').hidden=!a;
 $('#sketch').setAttribute('aria-pressed',String(!stillMode));$('#stillmode').setAttribute('aria-pressed',String(stillMode));
 $('#arttitle').textContent=label;
 $('#artnote').textContent=a?d.note:f.cam+'　'+d.note;
 viewStart=initialFrame?frameTime:f.start;
 full.src=(a&&!stillMode)?'art/'+d.key+'.webp':stillURL(initialFrame||f.i);
 full.alt=label+(a&&!stillMode?'设定图':'成片画面');
 full.onload=()=>{if(!viewer.classList.contains('zoomed'))pop(full)};
}
function moveView(d){
 let len=viewMode==='art'?arts.length:shots.length;
 viewIndex=(viewIndex+len+d)%len;initialFrame='';renderView()
}
$('#zoom').onclick=full.onclick=()=>zoom();
$('#sketch').onclick=()=>{stillMode=false;renderView()};$('#stillmode').onclick=()=>{stillMode=true;renderView()};
$('#aprev').onclick=()=>moveView(-1);$('#anext').onclick=()=>moveView(1);
$('#artplay').onclick=()=>{lightbox.close();playFilm(viewStart)};
swipe(viewer,moveView,()=>viewer.classList.contains('zoomed'));
lightbox.addEventListener('close',()=>{if(viewMode==='board'&&viewIndex+1!==shot)selectShot(viewIndex+1)});

const tracks=[
 [0,'相册里的晨光','旧照与梧桐巷'],[31.078,'就学这朵','丝线与拨弦'],[65.828,'门外的脚步','去找奶奶'],[83.37,'庙市小调','投壶与糖画'],[111.37,'秦淮灯影','小吃铺到第四页']
];
const audio=$('#music'),bg=$('#bg'),audioToggle=$('#audio-toggle'),scrub=$('#scrub');
let track=0,skipping=false,restartAudio=false;
function trackEnd(){return tracks[track+1]?.[0]||195.637}
$('#tracks').innerHTML=tracks.map(([start,title,desc],i)=>'<button class="track" aria-label="播放'+title+'" title="'+desc+'">'+icon('play')+'<span>'+title+'</span><span class="time">'+time(Math.round((tracks[i+1]?.[0]||195.637)-start))+'</span></button>').join('');
const trackButtons=$$('.track');
trackButtons.forEach((el,i)=>el.onclick=()=>{if(track!==i){audio.currentTime=tracks[i][0];mountTrack(i);startMusic()}else toggleMusic()});
function mountTrack(i){
 track=i;mark('#tracks',track);
 $('#bars').innerHTML=peaks[i].map(p=>'<i style="height:'+p+'%"></i>').join('');
 $('#tracklen').textContent=time(Math.round(trackEnd()-tracks[track][0]));
 $('#trackname').textContent=tracks[i][1];
 paintMusic()
}
function paintMusic(){
 const state=!audio.paused&&!audio.ended;
 $('.score').classList.toggle('playing',state);
 const title=state?'暂停原声':'播放原声';bg.title=title;bg.setAttribute('aria-label',title);
 bg.setAttribute('aria-pressed',String(state));$('#bgtext').textContent=state?'暂停':'音乐';
 audioToggle.setAttribute('aria-label',title);
 changeIcon(audioToggle,state?'pause':'play');
 trackButtons.forEach((el,i)=>{changeIcon(el,i===track&&state?'pause':'play');el.setAttribute('aria-label',(i===track&&state?'暂停':'播放')+tracks[i][1])});
}
function updateMusic(){
 const idx=Math.max(0,lastMatching(tracks,([start])=>audio.currentTime>=start));
 if(idx!==track)mountTrack(idx);
 const played=Math.max(0,audio.currentTime-tracks[track][0]),fraction=played/(trackEnd()-tracks[track][0]);
 $('#heard').textContent=time(played);
 if(!skipping)scrub.value=Math.round(fraction*1000);
 const bars=$$('#bars i');bars.forEach((el,i)=>el.classList.toggle('listen',i<bars.length*fraction));
 scrub.setAttribute('aria-valuetext',time(played)+' / '+time(trackEnd()-tracks[track][0]))
}
async function startMusic(){
 try{await audio.play()}catch(e){if(e.name!=='AbortError')toast('音乐暂时无法播放，请再试一次')}
}
function toggleMusic(){if(audio.paused)startMusic();else audio.pause()}
bg.onclick=audioToggle.onclick=toggleMusic;
audio.onplay=audio.onpause=audio.onended=paintMusic;audio.ontimeupdate=updateMusic;
scrub.oninput=()=>{skipping=true;let pos=tracks[track][0]+Math.min(.999,Number(scrub.value)/1000)*(trackEnd()-tracks[track][0]);audio.currentTime=pos;updateMusic()};
scrub.onchange=scrub.onblur=()=>{skipping=false};
nearSection($('.score'),()=>$('.score').classList.add('in-range'));
mountTrack(0);updateMusic();

const album=[
 ['一','第一张','还没吃完的烧饼','小满举着咬过的烧饼冲奶奶笑，嘴角还沾着几粒芝麻。','黄裙 · 烧饼',0],
 ['二','第二张','两条小辫子','辫子长了，手里的点心也换了。耳边那朵白花还在。','双辫 · 梅花糕',3.2],
 ['三','第三张','兔子也看镜头','小满把兔子举到脸边。这回，头发上别着一朵红花。','蓝衫 · 小兔子',6.21],
 ['四','第四张','往中间站站','相册里终于有了奶奶。她手上拿着烧饼，银发里簪着小满做的花。','文德桥 · 祖孙合影',175.97]
];
let page=0;
$('#albumtabs').innerHTML=album.map((row,i)=>'<button aria-label="'+row[1]+'，'+row[2]+'"><img alt="" loading="lazy" src="album/p'+(i+1)+'.webp"></button>').join('');
function printPhoto(n,anim=true){
 const old=page;page=(n+4)%4;
 const [num,label,title,note,tag,t]=album[page];
 $('#pageno').textContent='第'+num+'页';$('#pagename').textContent=title;$('#pagenote').textContent=note;
 $('#pictag').textContent=tag;
 $('#snapshot').src='album/p'+(page+1)+'.webp';$('#snapshot').alt=label+' · '+tag;
 $('#pagetime').onclick=()=>playFilm(t);
 mark('#albumtabs',page);
 if(anim&&!reduced.matches&&$('#leaf').animate){
  pop($('.folio-note'));
  $('#leaf').animate([{transform:'perspective(940px) rotateY('+(n>old?-58:45)+'deg)',opacity:.14,filter:'brightness(.65)'},{transform:'perspective(940px) rotateY(0)',opacity:1,filter:'brightness(1)'}],{duration:720,easing:'cubic-bezier(.15,.8,.22,1)'})
 }
}
$$('#albumtabs button').forEach((el,i)=>el.onclick=()=>printPhoto(i));$('#leaf').onclick=()=>printPhoto(page+1);
swipe($('.book'),d=>printPhoto(page+d));printPhoto(0,false);
const cinema=$('#cinema'),movie=$('#movie'),quality=$('#quality'),err=$('#error');
const sources=[
 {title:'弱网',file:'film/low.mp4'},
 {title:'省流',file:'film/lite.mp4'},
 {title:'标清',file:'film/mobile.mp4'}
];
const slowNet=navigator.connection && (navigator.connection.saveData||/2g/.test(navigator.connection.effectiveType||''));
function initialQuality(){
 if(slowNet)return 0;
 // Timing is local to this page. Estimate the connection to the actual media host.
 const metrics=performance.getEntriesByType?performance.getEntriesByType('resource'):[];
 const hero=metrics.find(m=>m.name.endsWith('/cover/scene0.webp')&&m.transferSize>0);
 const loadMs=hero?hero.duration:(!$('.scape').naturalWidth?performance.now():0);
 if(loadMs>4600)return 0;
 if(loadMs>1750||wxBrowser)return 1;
 return 2;
}
let level=initialQuality(),lastChapter=-1,wanted=0,serial=0,loading=false,autoFallback=true,activeSrc=false;
let bufferTimer,slowTimer;
const buffer=$('#buffer'),touchPlay=$('#touchplay');
function loadState(active){
 clearTimeout(bufferTimer);
 if(!active){buffer.hidden=true;clearTimeout(slowTimer);return}
 bufferTimer=setTimeout(()=>{
  if(cinema.open&&err.hidden&&touchPlay.hidden&&movie.readyState<3){
   buffer.hidden=false;
   $('span',buffer).textContent=movie.currentTime>0?'正在缓冲':'正在载入影片'
  }
 },650);
}
function refreshLevel(){
 quality.value=String(level);
 $('#quality-name').textContent=sources[level].title;
 quality.setAttribute('aria-label','当前'+sources[level].title+'，选择清晰度');
}
refreshLevel();
function atTime(){
 return loading||movie.readyState===0?wanted:movie.currentTime;
}
function recover(){
 if(!cinema.open||!activeSrc)return;
 const pos=atTime();
 if(level>0&&autoFallback){
  level--;autoFallback=level>0;
  initFilm(pos,true);
  return;
 }
 loadState(false);touchPlay.hidden=true;err.hidden=false;
 $('#direct').href=sources[level].file+(pos>0?'#t='+pos.toFixed(3):'');
}
function askPlay(){
 const mine=serial;touchPlay.hidden=true;
 function rejected(e){
  if(mine!==serial||!cinema.open||e.name==='AbortError')return;
  if(e.name==='NotAllowedError'||e.name==='SecurityError'){
   clearTimeout(slowTimer);loadState(false);
   touchPlay.hidden=false;
   return;
  }
  if(movie.error)recover();
 }
 try{const p=movie.play();if(p&&p.catch)p.catch(rejected)}
 catch(e){rejected(e)}
}
touchPlay.onclick=askPlay;
function seek(s,auto=true){
 wanted=clamp(+s||0,0,195.59);
 if(movie.readyState>=1){
   try{movie.currentTime=wanted;loading=false}catch{}
 }
 if(auto)askPlay();
}
function clearFilm(){
 serial++;loadState(false);touchPlay.hidden=true;movie.onloadedmetadata=null;
 activeSrc=false;loading=false;
 movie.pause();movie.removeAttribute('src');movie.load();
}
function initFilm(pos,auto=true){
 const mine=++serial;
 wanted=pos;err.hidden=true;touchPlay.hidden=true;
 activeSrc=true;loading=true;lastChapter=-1;
 clearTimeout(slowTimer);refreshLevel();loadState(true);
 movie.onloadedmetadata=()=>{
  if(mine!==serial||!cinema.open)return;
  if(wanted>0)try{movie.currentTime=wanted}catch{}
  loading=false;
  playInfo(wanted);
 };
 movie.src=sources[level].file;
 movie.load();
 if(auto){
  askPlay();
  if(level>0&&autoFallback)slowTimer=setTimeout(()=>{
   if(mine===serial&&cinema.open&&movie.readyState<3&&touchPlay.hidden)recover();
  },11500);
 }
}
function playFilm(s=0,auto=true){
 s=clamp(Number(s)||0,0,195.59);
 if(!cinema.open){
  restartAudio=!audio.paused;audio.pause();
  cinema.showModal();
 }
 err.hidden=true;
 if(activeSrc&&!movie.error)seek(s,auto);
 else{clearFilm();initFilm(s,auto)}
 playInfo(s);
}
function playInfo(seconds){
 const d=shotAt(seconds),ch=chapterOf(d.i);
 const t=$('#nowplaying');if(t.dataset.i!==String(d.i)){t.textContent=pad(d.i)+'  ·  '+d.title;t.dataset.i=d.i}
 if(ch!==lastChapter){mark('#chapternav',ch);visible($('#chapternav'),$('#chapternav').children[ch]);lastChapter=ch}
}
// Some shots last less than half a second. Keep the caption and chapter in step while playing.
let labelFrame=0;
function stopLabels(){
 cancelAnimationFrame(labelFrame);
 labelFrame=0;
}
function syncLabels(){
 if(movie.paused||movie.ended||!cinema.open){labelFrame=0;return}
 if(!movie.seeking&&!loading&&movie.readyState>=2)playInfo(movie.currentTime);
 labelFrame=requestAnimationFrame(syncLabels);
}
movie.addEventListener('playing',()=>{if(!labelFrame)syncLabels()});
movie.addEventListener('pause',stopLabels);
movie.addEventListener('emptied',stopLabels);
cinema.addEventListener('close',stopLabels);
movie.addEventListener('timeupdate',()=>{if(cinema.open&&!loading&&!movie.seeking&&movie.readyState>=1)playInfo(movie.currentTime)});
movie.addEventListener('playing',()=>{err.hidden=true;touchPlay.hidden=true;loadState(false)});
movie.addEventListener('waiting',()=>{
 loadState(true);
 if(level<=0||!autoFallback||movie.currentTime<.6||movie.seeking||movie.paused)return;
 const mine=serial;
 clearTimeout(slowTimer);
 slowTimer=setTimeout(()=>{
  if(mine===serial&&cinema.open&&movie.readyState<3&&!movie.paused&&!movie.seeking&&touchPlay.hidden)recover();
 },5500);
});
movie.addEventListener('canplay',()=>loadState(false));
movie.addEventListener('error',()=>{if(movie.error)recover()});
movie.addEventListener('ended',()=>{playInfo(195.6)});
$('#retry').onclick=()=>{const from=atTime();clearFilm();autoFallback=true;playFilm(from)};
quality.onchange=()=>{
 const pos=atTime(),auto=!movie.paused||!touchPlay.hidden||!err.hidden;
 level=Number(quality.value);autoFallback=false;
 initFilm(pos,auto);
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  if(!movie.paused)movie.pause();
  if(!audio.paused)audio.pause();
 }
});

$('#chapternav').innerHTML=chapters.map(([id,label])=>'<button title="'+time(shots[id-1].start)+'">'+label+'</button>').join('');
$$('#chapternav button').forEach((el,i)=>el.onclick=()=>{const s=shots[chapters[i][0]-1].start;if(activeSrc)seek(s);else playFilm(s)});
$('#readshot').onclick=()=>{
 const d=shotAt(atTime());cinema.close();selectShot(d.i);scrollToSection('#boards')
};
cinema.addEventListener('close',()=>{
 clearFilm();
 if(restartAudio){restartAudio=false;startMusic()}
 if(location.hash.startsWith('#t=')||location.hash==='#film')history.replaceState(null,'',location.href.split('#')[0]);
});
$$('[data-time]').forEach(el=>el.onclick=e=>{e.preventDefault();playFilm(+el.dataset.time)});
$('.skip').onclick=e=>{e.preventDefault();playFilm(0)};

const share=$('#sharing'),urlField=$('#shareurl'),posterLink=$('#saveposter');
let playAfterShare=false,artworkReady=null;
function shareFilm(t){
 const at=Number.isFinite(t);
 playAfterShare=at&&!movie.paused;
 if(playAfterShare)movie.pause();
 const shared=publicPage?new URL(publicPage):null;
 if(shared&&at)shared.hash='t='+Math.min(t,195.55).toFixed(3);
 const label=at?'从 '+time(t,true)+' 播放 · '+shotAt(t).title:'把《一日金陵》分享给想一起看的人。';
 urlField.value=shared?shared.href:'';
 $('#sharelabel').textContent=publicPage?label:'本地预览 · 网站上线后，这里会显示分享链接和扫码海报。';
 $('#copymsg').textContent='';$('#copy span').textContent='复制链接';
 $('#shareimg').src='cover/share.jpg';
 $('#wxtip').hidden=!publicPage||!wxBrowser;
 $('#wxtip').textContent=at?'复制下方链接发给朋友，就能从此刻开始看。':'在微信里，轻点右上角的「···」发送给朋友。';
 $('.shareline',share).hidden=!shared;
 $('#native').hidden=!shared||!navigator.share||wxBrowser;
 posterLink.hidden=at&&!!shared;
 posterLink.textContent=publicPage?'生成扫码海报':'查看电影海报';
 $('#posterbox').hidden=true;
 $('#poster-actions').hidden=false;
 share.showModal();
}
share.addEventListener('close',()=>{
 if(playAfterShare&&cinema.open)askPlay();
 playAfterShare=false;
});
$('#native').onclick=async()=>{try{await navigator.share({title:'一日金陵 · 动画短片',url:urlField.value})}catch(e){if(e.name!=='AbortError')$('#copymsg').textContent='请使用复制链接分享。'}};
$('#copy').onclick=async()=>{
 let ok=false;
 try{await navigator.clipboard.writeText(urlField.value);ok=true}catch{
  urlField.focus();urlField.select();urlField.setSelectionRange(0,urlField.value.length);
  try{ok=document.execCommand('copy')}catch{}
 }
 $('#copy span').textContent=ok?'已复制':'复制链接';
 $('#copymsg').textContent=ok?'链接已复制。':'请长按上方网址复制。';
};
urlField.onclick=()=>urlField.select();
$('#share').onclick=$('#footer-share').onclick=()=>shareFilm();
$('#cinema-share').onclick=()=>shareFilm(atTime());
function makePoster(){
 if(!publicPage)return Promise.resolve('cover/poster.jpg');
 if(artworkReady)return artworkReady;
 artworkReady=new Promise((resolve,reject)=>{
  const pic=new Image();
  pic.onerror=()=>reject(new Error('poster'));
  pic.onload=()=>{
   try{
    const code=qrcode(0,'M');
    code.addData(publicPage);code.make();
    const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
    canvas.width=1080;canvas.height=1728;c.drawImage(pic,0,0);
    c.fillStyle='#0a1929';c.fillRect(645,1292,435,436);
    const n=code.getModuleCount(),step=Math.max(1,Math.floor(341/(n+8)));
    const length=(n+8)*step;
    const ox=Math.round(837-length/2),oy=Math.round(1465-length/2);
    c.fillStyle='#fff';c.fillRect(ox,oy,length,length);
    c.fillStyle='#0a1929';
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(code.isDark(y,x))c.fillRect(ox+(x+4)*step,oy+(y+4)*step,step,step);
    c.fillStyle='#fee4b2';c.textAlign='center';c.font='29px sans-serif';
    c.fillText('扫码看正片',837,1670);
    resolve(canvas.toDataURL('image/jpeg',.955));
   }catch(e){reject(e)}
  };
  pic.src='cover/poster.jpg';
 });
 return artworkReady;
}
posterLink.onclick=async()=>{
 posterLink.disabled=true;
 try{
  const src=await makePoster();
  $('#bigposter').src=src;$('#poster-download').href=src;
  $('#posterbox').hidden=false;$('#poster-actions').hidden=true;
  share.scrollTop=0;
 }catch(e){artworkReady=null;$('#copymsg').textContent='海报暂时无法生成，可以复制链接。'}
 finally{posterLink.disabled=false}
};
$('#poster-back').onclick=()=>{$('#posterbox').hidden=true;$('#poster-actions').hidden=false;share.scrollTop=0};

$$('dialog').forEach(dialog=>{
 $('.close',dialog).onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()})
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||/INPUT|TEXTAREA/.test(e.target.tagName))return;
 if(e.key==='Escape'&&bar.classList.contains('open')){showMenu(false);menu.focus();return}
 if(idx.open||share.open)return;
 const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(lightbox.open){if(d&&!viewer.classList.contains('zoomed')){e.preventDefault();moveView(d)}return}
 if(cinema.open){
  if(e.target===movie)return;
  if(d){e.preventDefault();seek(atTime()+d*5,!movie.paused)}
  if(e.code==='KeyK'||(e.code==='Space'&&!e.target.closest('button'))){e.preventDefault();if(movie.paused)askPlay();else movie.pause()}
  if(e.code==='KeyM')movie.muted=!movie.muted;
  if(e.code==='KeyF')movie.requestFullscreen?.().catch(()=>{});
  return
 }
 if(!d)return;
 if(e.target.closest('#strip,#board')){e.preventDefault();selectShot(shot+d)}
 if(e.target.closest('#scenes')){e.preventDefault();cover(coverIndex+d)}
 if(e.target.closest('#album')){e.preventDefault();printPhoto(page+d)}
});
function handleLink(){
 const hash=location.hash,entry=hash.match(/^#t=(\d+(?:\.\d+)?)$/);
 if(entry)playFilm(+entry[1]);else if(hash==='#film')playFilm(0);
 else if(/^#shot=\d+$/.test(hash)){selectShot(Number(hash.slice(6)));scrollToSection('#boards')}
}
window.addEventListener('hashchange',handleLink);
handleLink();