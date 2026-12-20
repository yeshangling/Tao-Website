'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,'0');
const clock=sec=>{const v=Math.round(sec*1000);return pad(Math.floor(v/60000))+':'+pad(Math.floor(v/1000)%60)+'.'+String(v%1000).padStart(3,'0')};
const lengthOf=s=>(s.end-s.start).toFixed(3);
const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const langs=['一','二','三','四','五','六','七'];
const phase=i=>lastMatching(chapters,c=>c[0]<=i);
const bins=chapters.map((row,i)=>shots.filter(s=>phase(s.i)===i));
const period=a=>clock(a[0].start)+' — '+clock(a[a.length-1].end);
const mood=[
 ['清晨','家中 · 梧桐街巷','树影从绿布相册上移过，带着小满走进晨光。'],
 ['上午','绒花作坊','朱红色蚕丝从绒架上走下来，在指尖变成一朵梅花。'],
 ['午后','梧桐巷 · 奶奶家','一扇木门打开。奶奶先看见小满空着的鬓边。'],
 ['午后','夫子庙 · 庙市','两支木签、一条五色绳，一只像极了旧照片里的糖兔。'],
 ['傍晚','秦淮小吃铺','隔着一桌热气，最后一勺芋苗又送到了小满嘴边。'],
 ['入夜','秦淮河 · 文德桥','奶奶习惯地把好位置让出来，这回小满却牵住了她。'],
 ['夜里','桌边 · 家中','快门定住两张笑脸。灯下的第四页，终于等来了这张照片。']
];
const look='横向 2.33∶1 电影画幅，单幅构图。二维手绘动画，细铅笔轮廓，通透水彩与轻微纸纹。人物动作自然，手指和物件接触准确。';
const xm='小满挽低发髻，米白盘扣短衫、青绿长裙，斜挎棕皮包';
const gm='奶奶盘银灰发髻，戴圆框眼镜，穿深紫盘扣衫';
const flower='朱红绒梅，五瓣围金蕊，花背有绿萼，只接一根短金簪';
function anchors(i){
 if(i===1)return '晨光照在木桌上的绿布相册。童年小满在三张照片里逐渐长大，脸型和笑眼保持一致。';
 if(i===2)return '晨光、树影、绿布相册和银黑旁轴相机。'+xm+'。';
 if(i===3)return '梧桐长街的绿荫和白墙，亮处带微黄。'+xm+'，背对镜头。';
 if(i<=19){
  let people=i===4||i===5?'小满挽发，穿米白盘扣短衫，师傅穿深蓝上衣。':i===6||i===16?'小满穿米白盘扣衫，左腕还没有五色绳。':'';
  let prop=i===4||i>=16&&i<=18?flower+'。':i===19?'银黑相机和已经合拢的深色长方木盒。':i<12?'朱红熟绒，淡金色细铜丝。':'绒条的芯是细铜丝，绒面朱红柔软。';
  return '南京绒花作坊，木窗斜照的暖光里有浮尘。'+people+prop
 }
 if(i===20)return '午后梧桐巷，门外斑驳的树影，木门紧闭，来客留在画外。';
 if(i===21)return '梧桐巷的旧木门，两只铜门环。'+gm+'，手里拿蒲扇。';
 if(i<=25)return '门外暖光斑驳。'+gm+'。'+xm+'，鬓边没有花。';
 if(i<=32)return '夫子庙的红柱长廊，树影和暖色香囊。'+xm+'。'+gm+'。'+(i>=31?'五色绳系在小满左手腕。':'');
 if(i===33)return '庙会糖画摊，暖光照着浅色石板、竹签与清透的琥珀糖浆。';
 if(i===34)return '庙会人群虚化。幼童拿着琥珀糖兔。'+xm+'。'+gm+'。';
 if(i===37||i===38)return '临窗的木桌，青花碗里只剩一块紫色芋苗和零星桂花，瓷勺是白色的。';
 if(i===41)return '傍晚的烧饼摊，炉火映亮一只金黄的芝麻烧饼和浅褐色油纸。';
 if(i===42)return '以一盏近景红灯笼把傍晚的街市和入夜的秦淮河连起来。';
 if(i<=40)return '傍晚的临窗双人桌，木格窗洒下金色余光。'+gm+'。'+xm+'，五色绳在左腕。';
 if(i===44)return '夜色中的秦淮河，水色藏蓝，两岸的金橘色灯影在水上交错。';
 if(i===50||i===51)return '文德桥夜色，河灯虚化。小满左腕戴五色绳，手中是深棕色木盒、米色软衬。'+flower+'。';
 if(i===58||i===59)return '石台上直接平放银黑旁轴相机，机身下没有支架，镜头朝秦淮河与白石栏杆，定时十秒。';
 if(i===60)return '银黑相机的自拍取景画面，视野里只见白石栏杆、秦淮河和远桥，画面边缘有相机取景标记。';
 if(i<=67){
  let a='蓝色暮夜，秦淮河两岸灯火金黄，白石栏杆。'+gm+'。'+xm+'，五色绳在左腕。';
  if(i>=47&&i<=48)a+='小满手中是一只油纸包着的整烧饼。';
  if(i>=49)a+='奶奶右手把整只烧饼托在胸前。';
  if(i>=52&&i<=54)a+=flower+'，佩戴位置为奶奶右侧额角的银发，避开额头正中。';
  if(i>=55)a+='奶奶右额角的银发上别着五瓣朱红绒梅，花蕊金黄。';
  if(i>=61)a+='相机固定，奶奶在画左，小满在画右。画面四角的取景标记持续到快门响起。';
  return a
 }
 let base='台灯把木桌照成暖褐色。白边横照中，奶奶在左，银发右额角簪五瓣红梅，胸前托一只纸包烧饼。小满在右，两人在桥前靠在一起。';
 if(i>=70&&i<=74)base+=gm+'。小满穿米白盘扣衫，左腕有五色绳。';
 if(i>=75)base+='绿布相册摊在第四页，相纸宽高和四个纸角的间距相配。';
 return base
}
function lineFor(s){
 if(!s.voice)return '';
 if(s.i===1)return '奶奶画外音在 00:03.420 叫「小满」，00:05.980 接「往中间站站」。';
 if(s.i===63)return '小满在 02:51.190 叫「奶奶」，02:52.010 接「往中间站站」。';
 return directions[s.i-1].speaker+'说「'+s.voice+'」'
}
function generate(s){
 const q=directions[s.i-1];
 const short=s.i===3?'片名使用浅金色毛笔字，两字一组。':s.i>=60&&s.i<=66?'取景器之外不再叠字。':'无对白字幕，无漫画分格。';
 const format='《一日金陵》 第'+pad(s.i)+'镜 · '+s.title+'\n'+clock(s.start)+' — '+clock(s.end)+'　'+lengthOf(s)+' 秒';
 const text=[look+short,anchors(s.i),s.cam+'。'+q.angle+'。'+s.note+q.move,q.sound+lineFor(s)];
 return {head:format,body:text,text:format+'\n\n'+text.join('\n')}
}
function whole(arr,expanded=false){
 let list=[],i=-1;
 for(const s of arr){
  const now=phase(s.i);
  if(i!==now){i=now;list.push('第'+langs[i]+'场　'+chapters[i][1]+'　'+mood[i][0]+'，'+mood[i][1]+'\n'+period(bins[i])+'\n')}
  const p=generate(s),d=directions[s.i-1];
  let body=p.text;
  if(expanded)body=[p.head,'画面　'+s.note,'景别　'+s.cam,'拍摄角度　'+d.angle,'运镜与衔接　'+d.move,'声音　'+d.sound,s.voice?'对白　'+lineFor(s):'','完整提示词',...p.body].filter(Boolean).join('\n');
  list.push(body)
 }
 return list.join('\n\n')
}
const topbar=$('#topbar'),menu=$('#menu');
function openNav(show){
 topbar.classList.toggle('open',show);menu.setAttribute('aria-expanded',String(show));menu.setAttribute('aria-label',show?'关闭目录':'打开目录');
 menu.innerHTML=icon(show?'close':'menu')
}
menu.onclick=e=>{e.stopPropagation();openNav(!topbar.classList.contains('open'))};
document.addEventListener('click',e=>{if(topbar.classList.contains('open')&&!menu.contains(e.target))openNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')openNav(false)});
const solid=()=>topbar.classList.toggle('solid',scrollY>24);solid();addEventListener('scroll',solid,{passive:true});
let toastId;
function say(text){const node=$('#notice');clearTimeout(toastId);node.textContent=text;node.classList.add('show');toastId=setTimeout(()=>node.classList.remove('show'),2300)}
async function copy(txt,msg){
 try{await navigator.clipboard.writeText(txt);say(msg)}
 catch{
  const modal=$('#clip'),box=$('#copy-text');box.value=txt;modal.showModal();box.select();
  let done=false;try{done=document.execCommand('copy')}catch{}
  if(done){modal.close();say(msg)}
 }
}
$('#clip .close').onclick=()=>$('#clip').close();
$('#share').onclick=()=>publicPage?copy(publicPage+location.hash,'已复制台本链接'):say('当前为本地预览，发布后可复制台本链接。');
$('#download').onclick=()=>{
 const text='《一日金陵》　文字分镜与拍摄提示词\n全片时长　03:15.637　｜　7 场　｜　78 个时间节点\n按最终成片整理，起点计入，终点不计入。\n\n'+whole(shots,true);
 const url=URL.createObjectURL(new Blob(['\ufeff',text.replace(/\n/g,'\r\n')],{type:'text/plain;charset=utf-8'}));
 let temp=document.createElement('a');temp.href=url;temp.download='一日金陵_最终文字分镜与提示词.txt';document.body.append(temp);temp.click();temp.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
};
const directory=$('#parts'),rows=$('#rows'),finder=$('#find');
const thumbs=[1,5,23,26,35,45,78];
directory.innerHTML=bins.map((group,i)=>'<button data-section="'+i+'"><img src="keys/'+pad(thumbs[i])+'.webp" alt=""><span><strong>'+chapters[i][1]+'</strong><small>'+clock(group[0].start).slice(0,5)+'　'+group.length+' 镜</small></span></button>').join('');
let scene=0,mode='note',query='',filtered=[],focusShot=0;
if('scrollRestoration' in history)history.scrollRestoration='manual';
function datum(name,value){return '<div class="record"><dt>'+name+'</dt><dd>'+value+'</dd></div>'}
function render(s,printing=false){
 const key=pad(s.i),d=directions[s.i-1],q=generate(s);
 const modeText=mode==='prompt';
 const controls='<button class="copy-shot" title="复制第'+key+'镜完整提示词" data-copy="'+s.i+'">'+icon('copy')+'<span>复制提示词</span></button>';
 const h='<section class="shot-sheet" id="shot-'+key+'"><div class="slate"><div class="slate-title"><span class="shot-no">镜 '+key+'</span><h3>'+s.title+'</h3></div>'+controls+'</div>';
 const time='<div class="timing"><a title="从这个时间播放" href="index.html#t='+s.start.toFixed(3)+'">'+clock(s.start)+' – '+clock(s.end)+'</a><span>'+lengthOf(s)+' 秒</span></div>';
 const visual='<div class="reference"><a class="take" href="index.html#t='+s.start.toFixed(3)+'" aria-label="播放第'+key+'镜"><img width="380" height="163" loading="'+(printing?'eager':'lazy')+'" src="still/'+key+'.webp" alt="'+s.title+'"><span>'+icon('play')+'看正片</span></a><p>'+s.cam+'</p><a class="frames-link" href="index.html#shot='+s.i+'">'+icon('slides')+'查看画面分镜</a></div>';
 const notes='<dl>'+datum('画面内容',s.note)+datum('拍摄角度',d.angle+'。')+datum('运镜衔接',d.move)+datum('声音',d.sound)+(s.voice?datum('对白',lineFor(s)):'')+'</dl>';
 const prompt='<div class="prompt-body">'+q.body.map(p=>'<p>'+p+'</p>').join('')+'</div>';
 return h+time+'<div class="sheet-layout">'+visual+(modeText?prompt:notes)+'</div><div class="sheetfoot"><button data-toggle="'+s.i+'">'+icon(modeText?'list':'page')+(modeText?'查看拍摄台本':'查看完整提示词')+'</button><button data-link="'+s.i+'">'+icon('share')+'复制本镜链接</button></div></section>'
}
function chooseMode(name){
 mode=name;
 $('#view-notes').setAttribute('aria-pressed',String(mode==='note'));$('#view-prompts').setAttribute('aria-pressed',String(mode==='prompt'));
}
function matchShot(s,v){
 const num=v.match(/^(?:镜|第|#)?\s*0*([0-9]+)\s*镜?$/);
 if(num)return +num[1]===s.i;
 const tm=v.match(/^(?:(?:00):)?(\d{1,2}):(\d\d)(?:[.,](\d+))?$/);
 if(tm){const x=+tm[1]*60+Number(tm[2]+'.'+(tm[3]||'0'));return x>=s.start&&x<s.end}
 return [s.title,s.cam,s.note,s.voice,chapters[phase(s.i)][1],...Object.values(directions[s.i-1]),clock(s.start),clock(s.end)].join(' ').toLowerCase().includes(v.toLowerCase())
}
function refresh(printed=false){
 const global=scene<0||printed;
 const list=query?shots.filter(s=>matchShot(s,query)):global?shots:bins[scene];
 filtered=list;
 const navbtn=$$('#parts button');
 navbtn.forEach((el,i)=>el.setAttribute('aria-pressed',String(scene===i&&!query)));
 $('#all').setAttribute('aria-pressed',String(!query&&global));
 const count=list.length;
 const ctitle=$('#scene-context'),title=$('#scene-label'),intro=$('#scene-line');
 if(query){
  ctitle.textContent='全片检索';title.textContent='找到 '+count+' 个分镜';intro.textContent='';intro.hidden=true
 }else if(global){
  ctitle.textContent='一日金陵　/　最终文字分镜';title.textContent=mode==='note'?'全片拍摄台本':'全片提示词';intro.hidden=false;intro.textContent='7 场　·　78 镜　·　03:15.637'
 }else{
  ctitle.textContent='第'+langs[scene]+'场　/　'+mood[scene][0]+' · '+mood[scene][1];title.textContent=chapters[scene][1];
  intro.textContent=mood[scene][2];intro.hidden=false;
  if(directory.scrollWidth>directory.clientWidth){
   const el=navbtn[scene],xx=directory.scrollLeft+el.getBoundingClientRect().left-directory.getBoundingClientRect().left;
   directory.scrollLeft=xx+(el.offsetWidth-directory.clientWidth)/2
  }
 }
 $('#copy-group span').textContent=query?'复制结果':global?'复制全部提示词':'复制本场提示词';$('#copy-group').disabled=!count;
 let c=-1;
 rows.innerHTML=list.map(s=>{
  let label='';
  if((global||query)&&c!==phase(s.i)){
   c=phase(s.i);label='<div class="part-divider"><strong>第'+langs[c]+'场　'+chapters[c][1]+'</strong><span>'+period(bins[c])+'</span></div>'
  }
  return label+render(s,printed)
 }).join('')||'<div class="empty-note">没有找到对应分镜。试试「簪子」「银发」或「02:38」。</div>';
 $('#pager').hidden=!!query||global;
 $('#prev').textContent=scene>0?'上一场　'+chapters[scene-1][1]:'回到目录';
 $('#next').textContent=scene<6?'下一场　'+chapters[scene+1][1]:'重新翻开相册';
}
function scrollRead(){const pos=$('#reading').getBoundingClientRect().top+scrollY-86;window.scrollTo({top:pos,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
function resetSearch(){query='';finder.value=''}
function setHash(v){history.replaceState(null,'',location.href.split('#')[0]+(v?'#'+v:''))}
function choose(i){
 scene=i;resetSearch();setHash(scene<0?'all':'scene-'+(i+1));refresh();scrollRead()
}
function focusRow(i,move=true){
 const target=$('#shot-'+pad(i));
 if(!target)return;
 focusShot=i;target.classList.add('accent-row');
 if(move)target.scrollIntoView({block:'start',behavior:'instant'});
 setTimeout(()=>target.classList.remove('accent-row'),2000);
}
const hashRow=(i,m=mode)=>(m==='prompt'?'prompt-':'shot-')+pad(i);
function hash(){
 const loc=location.hash.slice(1),shotMatch=loc.match(/^(shot|prompt)-(\d+)$/),sceneMatch=loc.match(/^scene-([1-7])$/);
 resetSearch();
 if(shotMatch&&+shotMatch[2]>=1&&+shotMatch[2]<=shots.length){
  let n=+shotMatch[2];scene=phase(n);chooseMode(shotMatch[1]==='prompt'?'prompt':'note');refresh();
  const activeHash=location.hash;
  const locate=()=>{if(activeHash===location.hash)focusRow(n)};
  requestAnimationFrame(locate);
  if(document.readyState!=='complete')addEventListener('load',()=>requestAnimationFrame(locate),{once:true});
  document.fonts.ready.then(()=>requestAnimationFrame(locate))
 }else if(loc==='all'||sceneMatch){
  scene=loc==='all'?-1:+sceneMatch[1]-1;refresh();requestAnimationFrame(scrollRead);
 }else if(loc==='reading')scrollRead();else{scene=0;refresh()}
}
function swapMode(key,i){
 chooseMode(key);refresh();
 if(i){setHash(hashRow(i));focusRow(i)}else{setHash(scene===-1?'all':'scene-'+(scene+1))}
}
$('#view-notes').onclick=()=>swapMode('note');
$('#view-prompts').onclick=()=>swapMode('prompt');
$('#all').onclick=()=>choose(-1);$('#next').onclick=()=>choose((scene+1)%7);$('#prev').onclick=()=>scene?choose(scene-1):scrollRead();
$('#copy-group').onclick=()=>copy(whole(filtered),'已复制 '+filtered.length+' 条完整提示词');
directory.onclick=e=>{const el=e.target.closest('button[data-section]');if(el)choose(+el.dataset.section)};
finder.oninput=()=>{query=finder.value.trim();setHash('');refresh()};
finder.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&filtered.length)focusRow(filtered[0].i)});
rows.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.copy){
  const n=+b.dataset.copy;
  copy(generate(shots[n-1]).text,'已复制第 '+pad(n)+' 镜完整提示词');
 }else if(b.dataset.toggle)swapMode(mode==='note'?'prompt':'note',+b.dataset.toggle);
 else if(b.dataset.link)publicPage?copy(publicPage+'#'+hashRow(+b.dataset.link),'已复制第 '+pad(+b.dataset.link)+' 镜链接'):say('当前为本地预览，发布后可复制分镜链接。')
};
let saved;
function preparePrint(){
 if(saved)return;
 saved={scene,query,y:scrollY};scene=-1;query='';refresh(true)
}
function afterPrint(){
 if(!saved)return;const restore=saved;
 scene=saved.scene;query=saved.query;refresh();window.scrollTo({top:saved.y,behavior:'instant'});saved=null
}
async function printReady(){
 preparePrint();
 await document.fonts.ready;
 const pictures=Array.from(document.querySelectorAll('.reference img'));
 const cv=document.createElement('canvas');
 cv.width=660;cv.height=283;
 const c=cv.getContext('2d',{alpha:false});c.imageSmoothingQuality='high';
 await Promise.allSettled(pictures.map(async pic=>{
  await pic.decode();
  c.drawImage(pic,0,0,cv.width,cv.height);
  pic.src=cv.toDataURL('image/jpeg',.86);
  await pic.decode()
 }));
}
$('#print').onclick=async()=>{
 const b=$('#print');b.disabled=true;
 try{await printReady();window.print()}
 finally{b.disabled=false}
};
addEventListener('beforeprint',preparePrint);
addEventListener('afterprint',afterPrint);
addEventListener('hashchange',hash);
hash();