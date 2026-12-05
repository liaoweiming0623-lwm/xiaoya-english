import {UNITS} from './data.js';

const skyWords=UNITS.flatMap(u=>u.words);
const skyClean=t=>t.toLowerCase().replace(/[^a-z]/g,'');
const skySounds={too:['two','to','2'],whose:["who's"],know:['no'],write:['right','rite'],high:['hi'],past:['passed'],bees:["bee's"],flowers:['flours'],trees:["tree's"],birds:["bird's"]};
export function skyMatch(word,heard){
 return [word,...(skySounds[word]||[])].some(w=>skyClean(w)===skyClean(heard));
}
function skyPlane(word){
 return `<svg viewBox="0 0 600 275" role="img" aria-label="${word}">
 <defs><linearGradient id="skyPaint" x2="0" y2="1"><stop stop-color="#fff49a"/><stop offset=".46" stop-color="#ffcb36"/><stop offset="1" stop-color="#f07820"/></linearGradient></defs>
 <g stroke="#183650" stroke-width="6" stroke-linejoin="round">
 <path fill="#f45847" d="M264 113l-86-83q-3-15 22-14h62l124 99M92 144L46 56q-4-13 11-13h36l83 91"/>
 <path fill="#fff1bc" d="M58 85h69l13 14H65z"/>
 <path fill="#ec5546" d="M310 72l-65-17-22 12 24 9-20 9 83 5"/>
 <g class="sky-pilot"><circle cx="325" cy="65" r="49" fill="#b46c42"/><circle cx="325" cy="74" r="38" fill="#ffdfac"/>
 <path d="M275 58q5-59 58-51 40 5 42 52" fill="#d28248"/>
 <g fill="#83e6fa"><rect x="289" y="37" width="38" height="30" rx="13"/><rect x="332" y="37" width="38" height="30" rx="13"/></g>
 <path d="M300 53l9-7m34 7 9-7" stroke="white" stroke-linecap="round"/><path d="M321 79q10 17 22-1" fill="none" stroke-linecap="round"/></g>
 <path fill="#9ae8fb" d="M384 108q0-79 49-2"/>
 <path fill="url(#skyPaint)" d="M48 129Q32 104 72 104h390q64 1 64 60t-71 61H224Q103 211 48 129Z"/>
 <path fill="#fff9df" stroke="none" d="M128 118h324q27 0 27 43t-27 43H221q-49-4-93-86"/>
 <path fill="#f45c45" d="M479 107q55 5 53 58t-53 57q25-58 0-115Z"/>
 <path fill="#ee533d" d="M240 218h162l-121 48h-83q-14-4 1-15Z"/>
 <path fill="#ffbb39" d="M90 142H26q-13 7 1 16h77Z"/>
 <g class="sky-prop" fill="#eaf8ff"><ellipse cx="543" cy="163" rx="12" ry="87"/></g><circle cx="543" cy="163" r="17" fill="#ef533a"/>
 </g><text x="317" y="179" text-anchor="middle" font-family="Arial,sans-serif" font-size="${Math.min(59,Math.floor(515/word.length))}" font-weight="800" fill="#142f48" lang="en">${word}</text></svg>`;
}
export function flightEntry(id){
 return '<button class="sky-door" data-go="flight'+(Number(id)?'/'+id:'')+'"><span aria-hidden="true">🛩️</span><span><b>读单词打飞机</b><small>读对一个得 10 分，集满 100 分通关</small></span><strong>›</strong></button>';
}
export function flightPage(parts){
 if(parts[0]!=='flight')return null;
 return `<section class="sky-game"><button class="back" data-go="challenge">‹ 动画挑战</button>
 <h1>读单词打飞机</h1><p>看机身上的英文，点麦克风读出来。读对，飞机坠落，加 10 分。读错，飞机飞走，不扣分。</p>
 <div class="sky-options"><label>词库 <select id="sky-unit"><option value="0">全册随机 · ${skyWords.length} 个词</option>${UNITS.map(u=>'<option value="'+u.id+'">第 '+u.id+' 单元 · '+u.words.length+' 个词</option>').join('')}</select></label><button data-sky="reset">重新开始</button></div>
 <div class="sky-panel"><div class="sky-score"><strong></strong><progress max="100" value="0" aria-label="挑战积分"></progress><b>🏆 100</b></div>
 <div class="sky-scene"><i></i><i></i><i></i><div class="sky-hills"></div><div class="sky-fly"></div><div class="sky-bonus" aria-hidden="true">✦ +10 ✦</div></div>
 <div class="sky-status" role="status"></div><div class="sky-actions"></div></div>
 <div class="sky-mode"><button data-sky="mode"></button></div>
 <details><summary>家长须知 · 麦克风与判分</summary><p>首次使用请家长允许麦克风。每次点麦克风只听一个词或短语。浏览器可能联网发送语音给识别服务。本游戏不保存录音，只在本机保存挑战进度。</p><p>按识别到的英文词判分，同音词可能被识别成不同拼写。设备可能误听，结果仅供练习。若无法识别，请用系统浏览器打开，或切换到家长听读模式。两种模式分别计分。</p></details>
 <div class="sky-review"></div></section>`;
}
let skyDispose;
export function stopFlight(){skyDispose?.();skyDispose=null}
export function mountFlight(unit,speak,quiet){
 const root=document.querySelector('.sky-game'),q=s=>root.querySelector(s);
 const API=window.SpeechRecognition||window.webkitSpeechRecognition;
 const select=q('#sky-unit'),stage=q('.sky-scene'),plane=q('.sky-fly'),status=q('.sky-status'),actions=q('.sky-actions');
 let manual=!API,game,rec=null,timer,watchdog,busy=false,alive=true;
 try{manual=manual||sessionStorage.getItem('skyFamily')==='yes'}catch{}
 const key=()=> 'xiaoya.flight.v1.'+select.value+'.'+(manual?'family':'voice');
 const pool=()=>skyWords.filter(w=>!+select.value||w.unitId===+select.value);
 const byId=id=>skyWords.find(w=>w.id===id);
 const button=(k,label,main=false)=>'<button data-sky="'+k+'" class="'+(main?'sky-main':'')+'">'+label+'</button>';
 function save(){try{localStorage.setItem(key(),JSON.stringify(game))}catch{}}
 function silence(){
  clearTimeout(watchdog);const old=rec;rec=null;
  try{old?.abort()}catch{}quiet();
 }
 function halt(){clearTimeout(timer);silence();busy=false}
 function start(reset=false){
  halt();const ids=pool().map(w=>w.id);let last;
  try{last=JSON.parse(localStorage.getItem(key()))}catch{}
  if(!reset&&last&&Array.isArray(last.queue)&&Array.isArray(last.won)&&Array.isArray(last.missed)&&last.won.length<=10&&new Set([...last.queue,...last.won]).size===ids.length&&last.queue.length+last.won.length===ids.length&&[...last.queue,...last.won,...last.missed].every(id=>ids.includes(id)))game=last;
  else{
   for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
   game={queue:ids,won:[],missed:[]};save();
  }
  renderSky();
 }
 function score(){
  const points=game.won.length*10;
  q('.sky-score strong').textContent=points+' 分';
  q('progress').value=points;
 }
 function ready(message){
  status.textContent=message||(manual?'家长听孩子读完，再帮忙判断。':'点麦克风，看到“请读”就开口。');
  actions.innerHTML=(manual?button('yes','家长确认读对',true)+button('no','还要练练'):button('mic','🎙 点我读单词',true))+button('hear','🔊 听示范')+button('skip','先飞走');
 }
 function renderSky(){
  busy=false;score();stage.className='sky-scene';
  q('[data-sky=mode]').textContent=manual?(API?'家长听读中 · 切换语音识别':'此浏览器不支持语音识别，当前由家长听读'):'识别有困难？切换家长听读';
  q('[data-sky=mode]').disabled=!API;
  const done=game.won.length===10;
  q('.sky-review').innerHTML=game.missed.length?'<h3>再听一遍飞走的词</h3>'+game.missed.map(id=>'<button data-sky="review" data-id="'+id+'">'+byId(id).en+' · '+byId(id).zh+' 🔊</button>').join(''):'';
  if(done){
   plane.innerHTML='<div class="sky-win">🏆<br>挑战成功！<br><small>100 分 · 读对了 10 个词</small></div>';
   stage.classList.add('won');status.textContent=game.won.map(id=>byId(id).en).join(' · ');
   actions.innerHTML=button('reset','再挑战一次',true);return;
  }
  plane.innerHTML=skyPlane(byId(game.queue[0]).en);ready();
 }
 function settle(ok,heard=''){
  if(busy||game.won.length===10||!alive)return;
  busy=true;silence();
  const id=game.queue.shift(),w=byId(id);
  if(ok)game.won.push(id);
  else{if(!game.missed.includes(id))game.missed.push(id);game.queue.splice(Math.min(3,game.queue.length),0,id)}
  save();score();stage.classList.add(ok?'hit':'away');
  status.textContent=(ok?'读对啦！':heard?'听到“'+heard+'”，再练一次。':'稍后再试。')+' '+w.en+' · '+w.zh;
  actions.innerHTML='';timer=setTimeout(renderSky,ok?1550:2050);
 }
 function listen(){
  if(!API||rec||busy)return;
  silence();let r;
  const retry=msg=>{if(rec!==r||!alive)return;silence();stage.classList.remove('listening');ready(msg)};
  try{
   r=new API();rec=r;r.lang='en-US';r.continuous=false;r.interimResults=false;r.maxAlternatives=1;
   status.textContent='正在打开麦克风…';actions.innerHTML=button('cancel','停止听读');
   r.onstart=()=>{if(rec===r){stage.classList.add('listening');status.textContent='请读！我在听…'}};
   r.onresult=e=>{
    if(rec!==r||!alive)return;
    const result=e.results?.[e.resultIndex||0];if(result?.isFinal===false)return;
    const heard=result?.[0]?.transcript?.trim();
    if(!heard){retry('没听清，再试一次吧。');return}
    settle(skyMatch(byId(game.queue[0]).en,heard),heard);
   };
   r.onerror=e=>retry(({'not-allowed':'请家长在浏览器设置中允许麦克风，再试一次。','service-not-allowed':'浏览器未开放语音识别，可切换家长听读。','audio-capture':'麦克风不可用，请检查设备。',network:'语音服务连接失败，请重试或切换家长听读。','no-speech':'没听见声音，请靠近一点再读。'})[e.error]||'这次没听清，请再试一次。');
   r.onnomatch=()=>retry('没听清，再试一次。');
   r.onend=()=>retry('请再读一次。');
   watchdog=setTimeout(()=>retry('等待超时，点麦克风重试。'),18000);r.start();
  }catch{rec=r;retry('无法打开语音识别，请检查权限或切换家长听读。')}
 }
 select.value=UNITS.some(u=>u.id===Number(unit))?String(unit):'0';
 select.onchange=()=>{halt();location.hash='flight/'+select.value};
 root.onclick=e=>{
  const b=e.target.closest('[data-sky]');if(!b)return;
  const k=b.dataset.sky;
  if(k==='mode'){manual=!manual;try{sessionStorage.setItem('skyFamily',manual?'yes':'no')}catch{}start();return}
  if(k==='reset'){start(true);return}
  if(busy)return;
  if(k==='cancel'){silence();stage.classList.remove('listening');ready();return}
  if(k==='review'||k==='hear'){
   if(rec)return;
   const w=byId(b.dataset.id||game.queue[0]);speak(w.en,.84);
   if(k==='hear')status.textContent=w.en+' · '+w.zh+'，听完自己读一遍。';
   return;
  }
  if(k==='mic')listen();
  if(k==='skip'||manual&&k==='no')settle(false);
  if(manual&&k==='yes')settle(true);
 };
 const hide=()=>{if(rec){silence();stage.classList.remove('listening');ready()}};
 const visibility=()=>{if(document.hidden)hide()};
 window.addEventListener('pagehide',hide);document.addEventListener('visibilitychange',visibility);
 skyDispose=()=>{alive=false;halt();window.removeEventListener('pagehide',hide);document.removeEventListener('visibilitychange',visibility)};
 start();
}
