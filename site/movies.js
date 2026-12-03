import {MOVIES} from './movie-data.js';
import {BOOK_LESSONS} from './teacher-book.js';

const filmSet=n=>((n-1)%2*100)+'% '+Math.floor((n-1)/2)*25+'%';
const filmItem=p=>(p%5*25)+'% '+Math.floor(p/5)*25+'%';
const filmFace=(actor,pose)=>pose*100/3+'% '+Number(actor[0])*100/3+'%';
function filmFrame(m,cover){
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
 if(!m)return '<h1>课文动画片</h1><p>选一集，点播放，就能从头看到尾。故事根据各单元 A 部分改编，配有英文语音和中英字幕。</p><div class="film-grid">'+MOVIES.map(x=>'<button data-go="movies/'+x.id+'">'+filmFrame(x,true)+'<span>第 '+x.id+' 集 · '+Math.round(x.duration)+' 秒</span><b>'+x.title+' <i>▶</i></b></button>').join('')+'</div>';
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
 if(!m||!root)return;
 const q=s=>root.querySelector(s),audio=q('audio'),kids=[q('.k0'),q('.k1')],item=q('.film-item'),set=q('.film-set'),status=q('[role=status]');
 const btn=k=>q('[data-film="'+k+'"]');
 let frame=0,index=-1,alive=true;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function draw(){
  const t=audio.currentTime;
  let j=m.lines.length-1;
  while(j>0&&m.lines[j].at>t)j--;
  const l=m.lines[j],p=l.prop,dt=Math.max(0,t-l.at),span=(m.lines[j+1]?.at||m.duration)-l.at;
  const u=Math.min(1,dt/span),arc=Math.sin(Math.PI*u),talk=l.mouth[Math.floor(dt*10)]==='1'&&t>=l.at;
  if(j!==index){
   index=j;
   q('.film-caption small').textContent=l.actor.slice(1)+'   ·   '+(j+1)+' / '+m.lines.length;
   q('.film-caption strong').textContent=l.en;
   q('.film-caption div').textContent=l.zh;
   item.style.backgroundPosition=filmItem(p);
   item.textContent=p===4?(j===1?'7:00':j>=4?'7:30':''):'';
   const place=({2:8,3:3,5:9,22:2})[p]||(m.id===10&&p===12?5:m.id);
   set.style.backgroundPosition=filmSet(place);
   set.style.transform=reduced?'none':'scale(1.09) translateX('+(l.side?-2:2)+'%)';
  }
  kids.forEach((el,i)=>{
   const active=l.side===i,a=active?l.actor:m.id===2&&j>=4&&!i?'3妈妈':m.cast[i];
   const wave=(j===m.lines.length-1||/Welcome|Goodbye|Bye|Well done/.test(l.en));
   const pose=active?(wave&&u>.6?3:talk?(/Look|This|That|Here|those|these|try/.test(l.en)&&u<.6?2:1):0):0;
   el.style.backgroundPosition=filmFace(a,pose);
   const jump=m.id===5&&j===0&&!i?27*arc:active?2*Math.abs(Math.sin(dt*5)):0;
   const enter=m.id===7&&i&&j<=3?(j<3?120:120*Math.max(0,1-u*3)):0;
   el.style.transform='translate('+enter+'%,'+(reduced?0:-jump)+'%) scaleX('+(i?-1:1)+') scale('+(active?1:.92)+')';
  });
  let x=0,y=3*Math.sin(t*3),r=3*Math.sin(t*2),z=1;
  if(p===12){
   x=35*Math.sin(t*2);y=45-95*Math.abs(Math.sin(t*3));r=t*100;
   if(m.id===5){
    x=j<2?-45:j===2?-45+90*u:j<8?45:j===8?45-90*u:-45;
    y=75-38*Math.abs(Math.sin(t*5));
    if(j===4||j===9){x*=1-u;y=65-140*arc;z=1-.55*u}
    if(j===2||j===8)y=65-48*arc;
   }
  }
  if(p===14||p===15){x=23*Math.sin(t*2);y=-18+15*Math.cos(t*3);r=x*.65}
  if(p===16){x=j<5?-19:j===5?-19+42*u:23}
  if(p===4&&j===4)r=10*Math.sin(t*25);
  if(m.id===1&&p===1){x=56;y=-35;z=.68}
  if(m.id===4&&j===4){z=.3+.8*Math.min(1,u*3);x=38*(1-u)}
  if(m.id===7&&p===17&&j===7){z=1-.35*u;y=40*u}
  if(m.id===9&&j>0&&m.lines[j-1].prop!==p){x=52*Math.max(0,1-u*3);z=.7+.3*Math.min(1,u*3)}
  if(p===18||p===19){x=24-22*arc;y=16-30*arc}
  if(p>=8&&p<=11){y=-12*Math.abs(Math.sin(t*4));z=.85+.15*arc}
  if(!reduced)item.style.transform='translate('+x+'%,'+y+'%) rotate('+r+'deg) scale('+z+')';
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
