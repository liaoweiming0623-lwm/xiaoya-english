import {reelPlayer} from './director.js';
import {MOVIES} from './movie-data.js';
import {BOOK_LESSONS} from './teacher-book.js';

const filmSet=n=>((n-1)%2*100)+'% '+Math.floor((n-1)/2)*25+'%';
const filmItem=p=>(p%5*25)+'% '+Math.floor(p/5)*25+'%';
const filmFace=(actor,pose)=>pose*100/3+'% '+Number(actor[0])*100/3+'%';
function filmFrame(m,cover){
 if(!cover)return '<canvas width="960" height="540" class="film-frame film-stage" aria-label="课文情景动画"></canvas>';
 const prop=cover?[0,4,7,9,12,15,16,2,20,24][m.id-1]:m.lines[0].prop;
 return '<div class="film-frame" aria-hidden="true"><div class="film-set" style="background-position:'+filmSet(m.id)+'"></div>'+
 m.cast.map((a,i)=>'<div class="film-kid k'+i+'" style="background-position:'+filmFace(a,cover?(i?3:2):0)+'"></div>').join('')+
 '<div class="film-item" style="background-position:'+filmItem(prop)+'"></div></div>';
}
export function movieEntry(id){
 const m=MOVIES[Number(id)-1];
 return '<button class="film-door" data-go="movies'+(m?'/'+m.id:'')+'">'+filmFrame(m||MOVIES[0],true)+'<span><b>'+(m?'看动画片 · '+m.title:'看动画片')+'</b><small>'+(m?'本单元故事 · 英语配音':'全 10 集 · 听英语，看故事')+'</small></span><i>▶</i></button>';
}
export function moviePage(parts){
 if(parts[0]!=='movies')return null;
 const m=MOVIES[Number(parts[1])-1];
 if(!m)return '<h1>课文动画片</h1><p>跟东东逛校园，坐上动物园的小巴，再去球场试一球。选一集，点播放吧！故事根据各单元 A 部分改编，配有英文语音和中英字幕。</p><div class="film-grid">'+MOVIES.map(x=>'<button data-go="movies/'+x.id+'"><canvas class="film-frame film-stage" width="960" height="540" aria-hidden="true" data-poster="'+x.id+'"></canvas>'+'<span>第 '+x.id+' 集 · '+Math.round(x.duration)+' 秒</span><b>'+x.title+' <i>▶</i></b></button>').join('')+'</div>';
 const next=MOVIES[m.id],book=BOOK_LESSONS[m.id][0];
 return '<section class="film-room"><button class="back" data-go="movies">‹ 全部动画片</button><h1>'+m.title+'</h1><p>第 '+m.id+' 集 · 课文故事改编 · 英语合成配音</p>'+
 '<div class="film-screen">'+filmFrame(m,false)+'<div class="film-caption"><small></small><strong lang="en"></strong><div></div></div>'+
 '<audio controls preload="metadata" aria-label="播放和拖动进度" src="'+m.src+'"></audio><div class="film-tools"><button data-film="play">▶ 播放</button><button data-film="repeat">重听这句</button><button data-film="speed" aria-pressed="false">慢速</button><button data-film="zh" aria-pressed="true">中文开</button></div><div role="status"></div></div>'+
 '<div class="btn-row">'+(next?'<button class="btn" data-go="movies/'+next.id+'">下一集 · '+next.title+' ›</button>':'<button class="btn" data-go="movies">再选一集</button>')+'<button class="btn secondary" data-go="class/'+m.id+'">跟老师学课文</button><a href="https://www.ai2book.com/diandu/book/45811?p='+book.pid+'" target="_blank" rel="noopener noreferrer">对照课本第 '+book.page+' 页</a></div>'+
 '<details><summary>看本集全部台词 · 点一句从这里播放</summary>'+m.lines.map((l,j)=>'<button data-line="'+j+'"><b lang="en">'+l.en+'</b><br>'+l.actor.slice(1)+' · '+l.zh+'</button>').join('')+'</details></section>';
}
let filmCleanup;
export function stopMovie(){filmCleanup?.();filmCleanup=null;}
export function mountMovie(id,cancelVoice){
 const m=MOVIES[Number(id)-1],root=document.querySelector('.film-screen');
 if(!m){
  for(const canvas of document.querySelectorAll('[data-poster]')){
   const film=MOVIES[Number(canvas.dataset.poster)-1],j=[0,4,8,4,0,8,5,2,3,0][film.id-1];
   const line=film.lines[j],span=(film.lines[j+1]?.at||film.duration)-line.at;
   const paint=reelPlayer(canvas,film,()=>paint(j,line.at+.46*span,span,false),()=>canvas.replaceWith(film.title));
  }
  return;
 }
 if(!root)return;
 const q=s=>root.querySelector(s),audio=q('audio'),status=q('[role=status]');
 const btn=k=>q('[data-film="'+k+'"]');
 let frame=0,index=-1,alive=true;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const canvas=q('canvas'),ctx=canvas.getContext('2d');
 ctx.fillStyle='#fff';ctx.font='32px sans-serif';ctx.textAlign='center';ctx.fillText('正在准备动画画面…',480,270);
 const paint=reelPlayer(canvas,m,()=>{if(alive)draw()},()=>{status.textContent='动画画面加载失败，请刷新页面再试。'});
 function draw(){
  const t=audio.currentTime;
  let j=m.lines.length-1;
  while(j>0&&m.lines[j].at>t)j--;
  const l=m.lines[j];
  if(j!==index){
   index=j;
   q('.film-caption small').textContent=l.actor.slice(1)+'   ·   '+(j+1)+' / '+m.lines.length;
   q('.film-caption strong').textContent=l.en;
   q('.film-caption div').textContent=l.zh;
  }
  paint(j,t,(m.lines[j+1]?.at||m.duration)-l.at,reduced);
 }
 function sync(){
  cancelAnimationFrame(frame);
  if(!alive)return;
  draw();
  btn('play').textContent=audio.ended?'↻ 再看一遍':audio.paused?'▶ 播放':'Ⅱ 暂停';
  if(!audio.paused&&!audio.ended)frame=requestAnimationFrame(sync);
 }
 function play(at){
  cancelVoice();status.textContent='';
  if(audio.error)audio.load();
  if(at!=null)audio.currentTime=at;
  audio.play().catch(()=>{if(alive&&audio.paused)status.textContent='请再点一次播放，或检查声音文件是否加载成功。'});
 }
 root.parentElement.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.line!=null){play(m.lines[Number(b.dataset.line)].at);root.scrollIntoView({block:'center'})}
  switch(b.dataset.film){
   case 'play':audio.paused?play(audio.ended?0:null):audio.pause();break;
   case 'repeat':play(m.lines[index].at);break;
   case 'speed':audio.playbackRate=audio.playbackRate===1 ? 0.75 : 1;b.setAttribute('aria-pressed',String(audio.playbackRate!==1));b.textContent=audio.playbackRate===1?'慢速':'慢速开';break;
   case 'zh':{const zh=q('.film-caption div');zh.hidden=!zh.hidden;b.setAttribute('aria-pressed',String(!zh.hidden));b.textContent=zh.hidden?'中文关':'中文开';break;}
  }
 };
 for(const event of ['play','pause','ended','seeked','timeupdate','loadedmetadata'])audio.addEventListener(event,sync);
 audio.onplaying=()=>{status.textContent=''};
 audio.onerror=()=>{status.textContent='声音没有加载成功，请点播放重试。'};
 const pause=()=>audio.pause();
 window.addEventListener('pagehide',pause);
 filmCleanup=()=>{alive=false;cancelAnimationFrame(frame);window.removeEventListener('pagehide',pause);audio.onerror=null;pause()};
 sync();
}
