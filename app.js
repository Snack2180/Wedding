const viewer=$('dialog'), shots=[...document.querySelectorAll('.album button')];
const more=['결혼반지','카라 부케를 든 신부','신랑의 부토니에','꽃이 핀 정원 예식장','춤추는 두 사람','나무 아래 걷는 두 사람'];
const total=shots.length+more.length;
const badge=document.createElement('span');
badge.textContent='+'+more.length;
badge.style.cssText='display:grid;place-items:center;width:100%;height:100%;background:#171c1266;color:white;font:30px Georgia';
shots[3].style.padding='0';
shots[3].append(badge);
shots[3].ariaLabel+=' · 사진 6장 더 보기';
const image=$('dialog .photo'), counter=document.createElement('span');
counter.setAttribute('aria-live','polite');
counter.style.cssText='position:absolute;right:12px;top:12px;color:white;background:#151a10aa;border-radius:22px;font:14px Georgia;padding:6px 13px;pointer-events:none';
viewer.append(counter);
viewer.setAttribute('aria-label','웨딩 갤러리');
image.style.touchAction='pan-y pinch-zoom';
const preload=new Image();
let current=0;
function show(i){
 current=(i+total)%total;
 const j=current-shots.length;
 if(!preload.getAttribute('src'))preload.src='moments.webp';
 image.style.backgroundImage=j<0?'':'url(moments.webp)';
 image.style.backgroundSize=j<0?'':'301% auto';
 image.style.backgroundPosition=j<0?getComputedStyle(shots[current]).backgroundPosition:(j%3*50)+'% '+(j<3?0:100)+'%';
 image.setAttribute('aria-label',j<0?shots[current].ariaLabel.split(' 확대')[0]:more[j]);
 counter.textContent=(current+1)+' / '+total;
 if(!viewer.open)viewer.showModal();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)image.animate([{opacity:.65},{opacity:1}],{duration:180});
}
shots.forEach((el,i)=>el.onclick=()=>show(i));
$('#prev').onclick=()=>show(current-1);
$('#next').onclick=()=>show(current+1);
$('#close').onclick=()=>viewer.close();
viewer.onkeydown=e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)};
let swipe;
image.ontouchstart=e=>{swipe=e.touches.length===1?e.touches[0]:null};
image.ontouchcancel=()=>{swipe=null};
image.ontouchend=e=>{
 if(!swipe)return;
 const point=e.changedTouches[0],dx=point.clientX-swipe.clientX,dy=point.clientY-swipe.clientY;
 swipe=null;
 if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy))show(current-Math.sign(dx));
};
function remaining(now){
 const s=Math.ceil((+start-now)/1000);
 if(s<=0)return '함께해 주셔서 감사합니다';
 const dateDiff=Math.floor((+start+32400000)/86400000)-Math.floor((now+32400000)/86400000);
 return (dateDiff?'D−'+dateDiff:'D-DAY')+'　'+Math.floor(s/86400)+'일 '+[Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(v=>String(v).padStart(2,'0')).join(' : ');
}
function tick(){$('#count').textContent=remaining(Date.now())}
tick();setInterval(tick,1000);
async function copyValue(value,target){
 try{await navigator.clipboard.writeText(value);$(target).textContent='복사했습니다.'}
 catch{prompt('길게 눌러 복사해 주세요.',value)}
}
document.querySelectorAll('details button').forEach(el=>el.onclick=()=>copyValue(el.previousElementSibling.textContent.replace(/-/g,''),'#giftStatus'));
$('#share').onclick=async()=>{
 if(location.protocol==='file:'){$('#shareNote').textContent='웹에 게시한 뒤 링크를 공유할 수 있습니다.';return}
 try{if(navigator.share)return await navigator.share({title:document.title,text:document.title,url:location.href})}
 catch(e){if(e.name==='AbortError')return}
 await copyValue(location.href,'#shareNote');
};
// Wildflowers · Scott Buckley — 피아노와 스트링
const song=new Audio();
song.preload='auto';
song.src='wildflowers.mp3';
song.loop=true;
song.volume=.65;
const musicButton=$('#music');
let needsTap=false;
function showMusicHint(label){
 musicButton.textContent=label;
 musicButton.ariaLabel=label;
 musicButton.style.width='auto';
 musicButton.style.padding='0 14px';
 musicButton.style.fontSize='14px';
 musicButton.style.borderRadius='24px';
}
function musicState(){
 const playing=!song.paused;
 musicButton.setAttribute('aria-pressed',String(playing));
 musicButton.removeAttribute('style');
 musicButton.ariaLabel=playing?'Wildflowers · Scott Buckley 일시정지':'Wildflowers · Scott Buckley 재생';
 musicButton.textContent=playing?'Ⅱ':'♫';
 if(!playing && needsTap)showMusicHint('♫ 음악 켜기');
 musicButton.title=musicButton.ariaLabel;
}
let autoStart=true;
const triggers=['touchend','click','keydown'];
function stopAutoStart(){
 autoStart=false;
 for(const type of triggers)document.removeEventListener(type,tryMusic,true);
}
async function startSong(){
 try{
  const pending=song.play();
  if(!song.paused)showMusicHint('음악 준비 중…');
  await pending;
  if(!song.paused){stopAutoStart();needsTap=false;musicState()}
 }catch(error){
  if(error.name==='AbortError'||!song.paused)return;
  needsTap=true;
  musicState();
  if(error.name!=='NotAllowedError')showMusicHint('↻ 음악 다시 재생');
 }
}
function tryMusic(event){
 if(!autoStart || !song.paused || event.target?.closest?.('#music') || (event.type==='keydown' && !['Enter',' '].includes(event.key)))return;
 startSong();
}
song.onplaying=()=>{stopAutoStart();needsTap=false;musicState()};
song.onpause=musicState;
musicState();
musicButton.onclick=()=>{
 stopAutoStart();
 needsTap=false;
 if(!song.paused){song.pause();musicState();return}
 if(song.error)song.load();
 startSong();
};
for(const type of triggers)document.addEventListener(type,tryMusic,{capture:true,passive:true});
startSong();
// Supabase 프로젝트 URL 및 공개용 키만 설정한다.
const project='', publishableKey='';
const online=!!(project&&publishableKey),local=location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname);
const storageKey='wedding-20290317', form=$('form');
async function messages(post){
 if(!online){
 const data=JSON.parse(localStorage.getItem(storageKey)||'[]');
 if(post){data.unshift(post);localStorage.setItem(storageKey,JSON.stringify(data))}
 return data;
 }
 const response=await fetch(project+'/rest/v1/wedding_notes'+(post?'':'?select=author,message&order=created_at.desc&limit=100'),{
 method:post?'POST':'GET',headers:{apikey:publishableKey,'Content-Type':'application/json'},body:JSON.stringify(post)});
 if(!response.ok)throw Error();
 if(!post)return response.json();
}
async function render(){
 try{
 const list=await messages();
 $('#posts').replaceChildren(...list.map(item=>{
 const article=document.createElement('article'),name=document.createElement('strong');
 name.textContent=item.author;article.append(name,document.createElement('br'),item.message);return article;
 }));
 }catch{$('#result').textContent='글을 불러오지 못했습니다.'}
}
$('#mode').textContent=online?'남겨주신 글은 하객 모두에게 공개됩니다.':local?'미리보기 · 이 브라우저에만 저장됩니다.':'방명록을 준비하고 있습니다.';
form.hidden=!online&&!local;
if(!form.hidden)render();
form.onsubmit=async e=>{
 e.preventDefault();
 const author=$('input').value.trim(),message=$('textarea').value.trim();
 if(!author||!message){$('#result').textContent='이름과 메시지를 입력해 주세요.';return}
 $('form button').disabled=true;
 try{await messages({author,message});form.reset();$('#result').textContent=online?'글을 남겼습니다.':'이 브라우저에 저장했습니다.';await render()}
 catch{$('#result').textContent='저장하지 못했습니다. 다시 시도해 주세요.'}
 finally{$('form button').disabled=false}
};

// 짧은 탭에만 반응하고 드래그, 선택, 기본 컨트롤 동작은 유지한다.
const pageStops=[...document.querySelectorAll('main > section, main > .end')];
let tapStart=null;
const interactive='a,button,input,textarea,select,label,details,dialog,form,[contenteditable]';
document.addEventListener('pointerdown',e=>{
 tapStart=e.isPrimary && e.button===0 && !e.target.closest(interactive)
  ? {x:e.clientX,y:e.clientY,time:e.timeStamp,scroll:window.scrollY}:null;
});
document.addEventListener('pointercancel',()=>{tapStart=null});
document.addEventListener('click',e=>{
 const tap=tapStart;
 tapStart=null;
 if(!tap || !e.detail || e.defaultPrevented || viewer.open || e.target.closest(interactive))return;
 if(e.timeStamp-tap.time>500 || Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10 ||
    Math.abs(window.scrollY-tap.scroll)>4 || !window.getSelection().isCollapsed)return;
 const next=pageStops.find(el=>el.offsetTop>window.scrollY+24);
 const top=next && next.offsetTop<=window.scrollY+window.innerHeight+24 ? next.offsetTop : window.scrollY+window.innerHeight-32;
 window.scrollTo({top,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});



function openAlbum(manual=false){
 if(!Element.prototype.animate || (!manual && (scrollY>0 || location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches)))return;
 const header=$('header');
 header.style.animation='none';
 const intro=document.createElement('button');
 intro.id='opening';
 intro.setAttribute('aria-label','오프닝 건너뛰기');
 intro.style.cssText='position:absolute;inset:0;z-index:1;width:100%;height:100%;background:#192019;color:#fff8ed;padding:0;display:grid;grid-template:1fr 1fr / 1fr 1fr;overflow:hidden';
 header.prepend(intro);
 const cleanup=()=>{
   intro.remove();
   window.removeEventListener('scroll',cleanup);
   clearTimeout(timeout);
 };
 let timeout=setTimeout(cleanup,10000);
 intro.onclick=cleanup;
 window.addEventListener('scroll',cleanup,{passive:true,once:true});
 const tiles=shots.map(shot=>{
   const tile=document.createElement('span');
   tile.style.cssText='position:relative;overflow:hidden';
   const photo=document.createElement('span');
   photo.className='photo';
   photo.style.cssText='position:absolute;top:50%;left:50%;width:100%;height:auto;min-width:100%;transform:translate(-50%,-50%)';
   photo.style.backgroundPosition=getComputedStyle(shot).backgroundPosition;
   tile.append(photo);intro.append(tile);
   return photo;
 });
 const fit=()=>tiles.forEach(el=>el.style.width=Math.max(header.clientWidth,header.clientHeight)/2+2+'px');
 fit();
 const lettering=document.createElement('span');
 lettering.style.cssText='position:absolute;inset:0;display:grid;place-content:center;background:linear-gradient(transparent,#12170f66 50%,transparent);width:100%';
 lettering.innerHTML='<svg aria-hidden="true" viewBox="0 0 320 145" style="width:min(80vw,365px);transform:rotate(-8deg);fill:none;stroke:#fff4e4;stroke-linecap:round;stroke-linejoin:round;stroke-width:2.4"><path pathLength="1" d="M42 68 C5 25 150 -6 119 34 C104 56 64 117 35 107 C15 99 51 86 81 101 S161 142 215 109"/><path pathLength="1" d="M149 66 C132 55 105 103 127 100 C147 98 157 55 143 68 C132 83 155 85 172 67 Q154 138 195 69 C188 83 205 79 214 72 C233 55 211 56 202 79 C191 114 227 95 245 82 Q273 65 301 74"/></svg><span style="font:11px Georgia;letter-spacing:5px">WE ARE GETTING MARRIED</span>';
 intro.append(lettering);
 const play=()=>{
   if(!intro.isConnected)return; clearTimeout(timeout); timeout=setTimeout(cleanup,5000);
   fit();
   tiles.forEach((el,i)=>el.animate([
    {opacity:0,scale:'1.09'},{opacity:.86,offset:.35},{opacity:.58,scale:'1'}
   ],{duration:2300,delay:i*250,easing:'ease-out',fill:'both'}));
   lettering.querySelectorAll('path').forEach((el,i)=>{
     el.style.strokeDasharray='1';
     el.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:i?1060:900,delay:i?1760:920,fill:'both'});
   });
   lettering.lastChild.animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],{delay:2350,duration:650,fill:'both'});
   intro.animate([{opacity:1},{opacity:0}],{delay:3310,duration:880,easing:'ease-in-out',fill:'forwards'}).onfinish=cleanup;
 };
 const img=new Image();
 img.src='gallery.png';
 img.decode().then(play,cleanup);
}
const replay=document.createElement('button');
replay.textContent='↻ 오프닝 다시 보기';
replay.style.cssText='position:absolute;top:16px;left:12px;font:12px sans-serif;background:#18221899;color:white;padding:10px 13px;border-radius:22px';
$('header').append(replay);
replay.onclick=()=>{window.scrollTo({top:0,behavior:'instant'});openAlbum(true)};
openAlbum();





