import {BOOK,UNITS,ALL_WORDS,REVIEWS} from './data.js';
import {AUDIO_CLIPS} from './audio.js';
import {createAdventure} from './adventure.js';
import {createClassroom} from './teacher.js';
import {flightPage,flightEntry,stopFlight,mountFlight} from './flight.js';
import {moviePage,movieEntry,stopMovie,mountMovie} from './movies.js';
import {animationEntry,createAnimationChallenge} from './challenge.js';
import {teachingRoute} from './teacher-state.js';
import {createRoleStage} from './role.js';
import {createTrail} from './trail.js';
import {trailRoute} from './trail-state.js';
import {createDiscovery} from './discovery.js';
import {STORAGE_KEY,initialState,validatedState,localDay,dayState,normalize,isCorrect,shuffle,unitQuiz,reviewQuiz,recordAnswer,finishSession,noteWord,dueMistakes,streakDays} from './core.js';

const app=document.querySelector('#app');
const toastBox=document.querySelector('#toast');
let state=initialState();
let storageAvailable=true;
try {const raw=localStorage.getItem(STORAGE_KEY);if(raw)state=validatedState(JSON.parse(raw));}catch{storageAvailable=false;}
function currentLearningRoute(){
  if(location.hash==='#class/1/start'){
    if(state.classroom.units[1])state.classroom.units[1].at=0;
    history.replaceState(null,'','#class/1');
    return 'class/1';
  }
  const requested=trailRoute(location.hash.slice(1));
  const resolved=teachingRoute(requested,state.classroom);
  if(resolved!==requested)history.replaceState(null,'','#'+resolved);
  return resolved;
}
let route=currentLearningRoute();
let ui={unit:state.lastUnit,tab:'words',card:0,flipped:false,wordDone:false,unitFilter:'all',search:'',practiceUnit:state.lastUnit,translated:false,mistakeFilter:'due',result:null};
let session=null;
let activeUtterance=null;
let audioResolve=null;
let adventure=null;
let discovery=null;
let trail=null;
let roleStage=null;
let classroom=null;
let animationChallenge=null;
let lastInteraction=Date.now();
const audioPlayer=document.createElement('audio');
audioPlayer.id='speech-audio';audioPlayer.preload='auto';audioPlayer.setAttribute('aria-hidden','true');document.body.append(audioPlayer);
let toastTimer;
const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const paths={film:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 8 6 4-6 4Z"/>',
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  book:'<path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1m0-15c3-2 6-2 9-1v15c-3-1-6-1-9 1Zm0 0v15"/>',
  practice:'<path d="m16 3 5 5-12 12-6 1 1-6Z"/><path d="m14 5 5 5M3 21h7"/>',
  mistake:'<path d="M8 3H5a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1h-3"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="m9 11 6 6m0-6-6 6"/>',
  report:'<path d="M4 3v18h17M9 17v-5m5 5V8m5 9V4"/>',
  settings:'<path d="m9 3-1 3-3 1-2 5 2 5 3 1 1 3h6l1-3 3-1 2-5-2-5-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/>',
  sound:'<path d="m11 4-6 5H2v6h3l6 5Zm4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  star:'<path d="m12 3 3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1Z"/>',
  leaf:'<path d="M20 3C9 2 2 8 5 16s16 5 15-13Z"/><path d="M4 21 15 10"/>',
  headphones:'<path d="M4 14V11a8 8 0 0 1 16 0v3"/><rect x="2" y="12" width="5" height="8" rx="2"/><rect x="17" y="12" width="5" height="8" rx="2"/>',
  trophy:'<path d="M8 3h8v6a4 4 0 0 1-8 0Zm0 1H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 2v6m-4 2h8m-6-2h4"/>',
  flame:'<path d="M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 1-5 3-7 0 3 2 3 2 3s3-4 2-9Z"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  back:'<path d="m14 6-6 6 6 6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
  print:'<path d="M7 8V3h10v5M7 17H3v-7h18v7h-4"/><path d="M7 14h10v7H7Z"/>',
  garden:'<path d="M12 21V10m0 3C4 14 3 8 3 5c6 0 9 2 9 8Zm0-3c0-6 4-8 9-8 0 5-2 9-9 8ZM7 21h10"/>'
};
const icon=(name,extra='')=>'<svg class="icon '+extra+'" viewBox="0 0 24 24" aria-hidden="true">'+(paths[name]||paths.book)+'</svg>';
const btn=(label,action,cls='',attrs='')=>'<button class="btn '+cls+'" data-action="'+action+'" '+attrs+'>'+label+'</button>';
const goBtn=(label,target,cls='')=>'<button class="btn '+cls+'" data-go="'+target+'">'+label+'</button>';
const unitById=id=>UNITS.find(u=>u.id===Number(id))||UNITS[0];
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));storageAvailable=true;}catch{if(storageAvailable)toast('当前浏览器不能保存进度，请到家长设置导出学习记录。');storageAvailable=false;}}
function toast(message){clearTimeout(toastTimer);toastBox.textContent=message;toastBox.classList.add('visible');toastTimer=setTimeout(()=>toastBox.classList.remove('visible'),4500);}
function cancelSpeech(){if(audioResolve){const resolve=audioResolve;audioResolve=null;resolve(false);}audioPlayer.onended=null;audioPlayer.onerror=null;if('speechSynthesis' in window)window.speechSynthesis.cancel();activeUtterance=null;audioPlayer.pause();if(Number.isFinite(audioPlayer.duration))audioPlayer.currentTime=0;}
function speak(text,rate=state.profile.speechRate,lang='en-GB'){
  if(AUDIO_CLIPS[text]){
    cancelSpeech();audioPlayer.src=AUDIO_CLIPS[text];audioPlayer.playbackRate=rate;
    return new Promise(resolve=>{
      audioResolve=resolve;
      const finish=value=>{if(audioResolve===resolve)audioResolve=null;resolve(value);};
      audioPlayer.onended=()=>finish(true);
      const unavailable=error=>{
        if(audioResolve!==resolve)return;
        if(error?.name==='NotAllowedError'&&route.startsWith('role/'))toast('点「再听一遍」就能听人物开口。');
        else if(error?.name!=='AbortError')toast('音频未能播放，请再次点击声音按钮。');
        finish(false);
      };
      audioPlayer.onerror=unavailable;
      audioPlayer.play().catch(unavailable);
    });
  }
  if(!('speechSynthesis' in window)){toast('当前浏览器不支持朗读，请换用支持语音的浏览器。');return;}
  cancelSpeech();
  const all=window.speechSynthesis.getVoices();
  const voices=all.filter(v=>v.lang.toLowerCase().startsWith(lang.startsWith('zh')?'zh':'en'));
  if(!voices.length && all.length){toast('设备未找到'+(lang.startsWith('zh')?'中文':'英文')+'语音，请在系统语音设置中安装相应语音，或换一个设备。');return;}
  const utterance=new SpeechSynthesisUtterance(text);
  const voice=voices.find(v=>v.voiceURI===state.profile.voiceURI)||voices.find(v=>v.lang==='en-GB')||voices.find(v=>v.lang==='en-US')||voices[0];
  if(voice)utterance.voice=voice;
  utterance.lang=voice?.lang||lang;utterance.rate=rate;utterance.pitch=1;
  utterance.onerror=event=>{if(!['canceled','interrupted'].includes(event.error))toast('声音没有播放成功。请重试“听发音”，或在家长设置里更换语音。');};
  utterance.onend=()=>{if(activeUtterance===utterance)activeUtterance=null;};
  activeUtterance=utterance;window.speechSynthesis.speak(utterance);
}
function go(target){
  target=teachingRoute(target,state.classroom);
  classroom?.stop();
  roleStage?.stop();
  adventure?.stop();
  cancelSpeech();
  if(target.startsWith('unit/')){ui.unit=unitById(target.split('/')[1]).id;state.lastUnit=ui.unit;save();}
  if(target.startsWith('learn/')){const p=target.split('/');ui.unit=unitById(p[1]).id;ui.tab=p[2]||'words';ui.card=0;ui.wordDone=false;ui.flipped=false;ui.translated=false;state.lastUnit=ui.unit;save();}
  if(target==='quiz'&&!session){target='practice';}
  if(target===route){render();window.scrollTo(0,0);}else{location.hash=target;}
}
window.addEventListener('hashchange',()=>{classroom?.stop();roleStage?.stop();adventure?.stop();cancelSpeech();route=currentLearningRoute();if(route==='quiz'&&!session)route='practice';render();window.scrollTo(0,0);document.querySelector('#main')?.focus({preventScroll:true});});
const navs=[['home','home','课文学习路线'],['units','book','单元学习'],['movies','film','看动画片'],['challenge','garden','动画挑战'],['practice','headphones','专项练习'],['mistakes','mistake','我的错题'],['report','report','学习报告']];
const sectionKey=()=>route.split('/')[0]==='movies'?'movies':['home','overview','trail','walk','role','class','book-extra'].includes(route.split('/')[0])?'home':['flight','adventure','discover','memory','dialogue','drills','drill','rest','challenge'].includes(route.split('/')[0])?'challenge':route.startsWith('unit')||route.startsWith('learn')?'units':['quiz','result'].includes(route)?'practice':route;
function shell(content){
  const key=sectionKey();
  const due=dueMistakes(state).length;
  return '<div class="shell"><aside class="sidebar"><button class="brand text-btn" data-go="home" aria-label="小芽英语首页"><img class="brand-icon" src="./icon.svg" alt=""><div><div class="brand-name">小芽英语</div><div class="brand-sub">GROW WITH ENGLISH</div></div></button><div class="nav-label">我的学习空间</div><nav class="nav" aria-label="主导航">'+navs.map(([id,ico,label])=>'<button class="nav-link '+(key===id?'active':'')+'" data-go="'+id+'" '+(key===id?'aria-current="page"':'')+'>'+icon(ico)+label+(id==='mistakes'&&due?'<span class="nav-count">'+due+'</span>':'')+'</button>').join('')+'</nav><div class="sidebar-bottom"><div class="garden-note"><strong>每一小步，都算数</strong><p>每天学一点点，<br>让英语慢慢发芽。</p><span class="plant" aria-hidden="true">🌱</span></div><button class="nav-link '+(key==='settings'?'active':'')+'" data-go="settings">'+icon('settings')+'家长设置</button></div></aside><div class="main-wrap"><header class="topbar"><div class="crumb"><strong>'+esc(navs.find(n=>n[0]===key)?.[2]||'家长设置')+'</strong><span class="slash">/</span><span>湘少版 · 四年级上册</span></div><button class="text-btn mobile-brand" data-go="home"><img src="./icon.svg" alt="">小芽英语</button><div class="top-actions"><button class="edition-tag" data-go="settings">四上 · 课文导学</button><button class="icon-btn" data-action="instructions" aria-label="听中文学习说明">'+icon('sound')+'</button><button class="avatar" data-go="settings" aria-label="家长设置">🌱</button></div></header><main id="main" class="main" tabindex="-1">'+(!storageAvailable?'<div class="notice warning" style="margin-bottom:20px">此浏览器暂时不能保存进度。请在家长设置中导出记录。</div>':'')+content+'<footer class="footer-note">'+icon('leaf')+'好奇心是最好的老师，每天进步一点点。 <button class="text-btn tiny" data-go="settings">内容覆盖说明</button></footer></main></div><nav class="bottom-nav" aria-label="手机导航">'+navs.map(([id,ico,label])=>'<button class="'+(key===id?'active':'')+'" data-go="'+id+'" '+(key===id?'aria-current="page"':'')+'>'+icon(ico)+'<span>'+({'home':'路线','units':'单元','movies':'动画','challenge':'游戏','practice':'练习','mistakes':'错题','report':'报告'}[id])+'</span></button>').join('')+'</nav></div>';
}
const schoolArt='<svg class="hero-art" viewBox="0 0 460 300" fill="none" aria-hidden="true"><circle cx="259" cy="151" r="115" fill="#d6e8dc"/><circle cx="379" cy="57" r="22" fill="#f2dd9b"/><path d="M25 267c102-59 265-48 428 0" fill="#cadfce"/><path d="M63 223v-54l41-27 41 27v54" fill="#a9c9b3"/><path d="m55 169 49-35 49 35" stroke="#699b7c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M135 243V136h212v107" fill="#f8f5e9"/><path d="M159 145V94h162v51" fill="#f2eedc"/><path d="m144 100 96-54 96 54" fill="#6f9f83"/><path d="M226 239v-59a17 17 0 0 1 34 0v59" fill="#7ba78d"/><path d="M236 181v58m9-58v58m9-58v58" stroke="#608d73" stroke-width="2"/><rect x="170" y="158" width="29" height="35" rx="4" fill="#adcbd0"/><path d="M184 158v35m-14-17h29" stroke="#f8f5e9" stroke-width="3"/><rect x="285" y="158" width="29" height="35" rx="4" fill="#adcbd0"/><path d="M299 158v35m-14-17h29" stroke="#f8f5e9" stroke-width="3"/><rect x="177" y="206" width="21" height="26" rx="3" fill="#adcbd0"/><rect x="286" y="206" width="21" height="26" rx="3" fill="#adcbd0"/><circle cx="241" cy="115" r="17" fill="white" stroke="#b7c6af" stroke-width="4"/><path d="M241 105v11l7 4" stroke="#6b8a72" stroke-width="2.5" stroke-linecap="round"/><path d="M241 53V16m0 0 38 9-38 9" fill="#cf9f6d" stroke="#849e78" stroke-width="3" stroke-linejoin="round"/><path d="M378 243v-63" stroke="#8e9f76" stroke-width="8" stroke-linecap="round"/><path d="M378 203c-45 0-47-52-19-59-11-38 34-57 49-24 32-4 42 51 9 63-1 20-25 28-39 20" fill="#82ad8c"/><path d="M80 249v-37" stroke="#829a6f" stroke-width="6" stroke-linecap="round"/><path d="M80 225c-38 0-33-36-15-39-8-29 23-34 32-16 24-2 32 33 9 40-3 14-16 19-26 15" fill="#98bb8d"/><path d="M198 249h84m-99 10h114m-129 10h145" stroke="#a9c0a4" stroke-width="7" stroke-linecap="round"/><rect x="343" y="67" width="69" height="37" rx="11" fill="white" transform="rotate(8 343 67)"/><path d="m361 83 7 6 12-11" stroke="#7da181" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="m133 65 5 8 9 2-7 6 1 10-8-5-8 5 2-10-7-6 10-2Z" fill="#e2bb7d"/><path d="M322 34c4-7 8-7 12 0m-12 0c-4-7-8-7-12 0" stroke="#92af96" stroke-width="2" stroke-linecap="round"/><circle cx="134" cy="233" r="8" fill="#b3c19b"/><path d="M127 245h14" stroke="#8ca27c" stroke-width="3" stroke-linecap="round"/></svg>';
function heading(title,description,extra=''){return '<div class="page-heading"><div><h1>'+title+'</h1><p>'+description+'</p></div>'+extra+'</div>';}
function learnedCount(){return ALL_WORDS.filter(w=>state.words[w.id]?.remembered).length;}
function passedCount(){return UNITS.filter(u=>(state.units[u.id]?.bestScore||0)>=80).length;}
function unitProgress(unit){
  const words=unit.words.filter(w=>state.words[w.id]?.remembered).length/unit.words.length;
  const grammar=state.units[unit.id]?.grammarRead?1:0;
  const reading=state.units[unit.id]?.readingRead?1:0;
  const quiz=(state.units[unit.id]?.bestScore||0)/100;
  return Math.round((words*.4+grammar*.15+reading*.15+quiz*.3)*100);
}
function statCards(){return '<div class="stats">'+[
  ['book',learnedCount(),'/ '+ALL_WORDS.length,'已记住的词汇'],
  ['trophy',passedCount(),'/ 10','测验达到 80 分的单元'],
  ['flame',streakDays(state),'天','连续学习'],
  ['star',state.xp,'颗','我的成长星星']
].map(([ico,num,total,label])=>'<div class="stat"><div class="stat-ico">'+icon(ico)+'</div><div><div class="stat-number">'+num+'<small>'+total+'</small></div><div class="stat-label">'+label+'</div></div></div>').join('')+'</div>';}
function unitCard(unit){const p=unitProgress(unit);return '<button class="unit-card" data-go="unit/'+unit.id+'"><div class="unit-card-top"><div class="unit-emoji '+unit.color+'">'+unit.emoji+'</div><span class="unit-label">UNIT '+String(unit.id).padStart(2,'0')+'</span></div><h3>'+esc(unit.title)+'</h3><p>'+esc(unit.zh)+'</p><div class="unit-footer"><span>'+unit.words.length+' 个主题词 · '+unit.grammar.length+' 个句型</span><span>'+p+'%</span></div><div class="progress" role="progressbar" aria-label="第'+unit.id+'单元学习进度" aria-valuenow="'+p+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+p+'%"></span></div></button>';}
function home(){
  const today=dayState(state);
  const next=UNITS.find(u=>(state.units[u.id]?.bestScore||0)<80)||unitById(state.lastUnit);
  const tasks=[['words','单词热身','认识至少 3 个新朋友','learn/'+next.id+'/words'],['listen','听写小挑战','听清楚，再动动小手','dictation'],['grammar','句型练一练','用英语说一句完整的话','grammar'],['quiz','检验小本领','完成一次学习小测验','unitQuiz']];
  return heading('嗨，'+esc(state.profile.name)+' <span class="greeting-emoji">👋</span>','今天也一起，让英语进步一点点。','<div class="small-badge">'+icon('clock')+'每日目标 '+state.profile.dailyGoal+' 分钟</div>')+
    '<div class="hero-grid"><section class="hero"><div class="hero-copy"><div class="eyebrow">LITTLE STEPS, BIG DREAMS</div><h2>每一天，<br>长出一点新本领。</h2><p>从听懂一个词，到说好一句话。<br>和小芽一起，发现英语的乐趣。</p><div class="btn-row">'+goBtn(icon('book')+'开始今天的学习','learn/'+next.id+'/words')+goBtn('看看学习地图','units','secondary')+'</div></div><span class="hero-label">YOUR ENGLISH ADVENTURE</span>'+schoolArt+'</section><section class="daily-card"><div class="section-mini"><h3>今天的小任务</h3><span>'+today.tasks.length+' / 4 完成</span></div><div class="daily-list">'+tasks.map(([id,title,sub,target])=>'<button class="daily-task" '+(target.includes('/')?'data-go="'+target+'"':'data-action="start" data-mode="'+target+'" data-unit="'+next.id+'"')+'><span class="task-check '+(today.tasks.includes(id)?'done':'')+'">'+(today.tasks.includes(id)?'✓':'')+'</span><span>'+title+'<small>'+sub+'</small></span></button>').join('')+'</div><div class="daily-footer">'+icon('leaf')+'完成小任务，就能收获成长星星。</div></section></div>'+statCards()+
    '<div class="section-heading"><h2>想练什么，由你选择 <small>LEARN YOUR WAY</small></h2><button class="text-btn" data-go="practice">全部练习</button></div><div class="modules">'+[
      ['🗂️','单词小花园','听一听，记住每个新单词','mint','words'],
      ['🎧','听写小能手','仔细听，独立拼出单词','sky','dictation'],
      ['🧩','句型魔法屋','看懂规律，学会说句子','peach','grammar'],
      ['🏆','单元闯关赛','用小测验看看自己的进步','lilac','unitQuiz']
    ].map(([emoji,title,sub,color,mode])=>'<button class="module '+color+'" '+(mode==='words'?'data-go="learn/'+next.id+'/words"':'data-action="start" data-mode="'+mode+'" data-unit="'+next.id+'"')+'><div class="module-emoji">'+emoji+'</div><strong>'+title+'</strong><p>'+sub+'</p></button>').join('')+'</div>'+
    '<div class="section-heading"><h2>我的学习地图 <small>10 个单元，慢慢探索</small></h2><button class="text-btn" data-go="units">查看全部单元</button></div><div class="unit-grid home-units">'+UNITS.slice(0,3).map(unitCard).join('')+'</div>'+
    '<div class="onboarding">'+icon('info')+'<div><strong>第一次来？先学，再练。</strong> 进入单元后，依次学习单词、句型和阅读，再试试听写与小测验。当前是 2026 上册主题练习版，完整教材覆盖情况可在家长设置查看。</div></div>';
}
function unitsPage(){
  let list=UNITS.filter(unit=>!ui.search||(unit.title+' '+unit.zh+' '+unit.theme+' '+unit.id).toLowerCase().includes(ui.search.toLowerCase()));
  if(ui.unitFilter==='active')list=list.filter(u=>unitProgress(u)>0&&unitProgress(u)<100);
  if(ui.unitFilter==='passed')list=list.filter(u=>(state.units[u.id]?.bestScore||0)>=80);
  return heading('我的学习地图','从校园到梦想，10 个单元，一站一站探索。')+
    '<div class="search-bar"><div class="search-box">'+icon('search')+'<input id="unit-search" type="search" placeholder="找单元、主题或英文标题" value="'+esc(ui.search)+'" aria-label="搜索单元"></div><div class="chip-row">'+[['all','全部单元'],['active','学习中'],['passed','已过关']].map(([id,label])=>'<button class="chip '+(ui.unitFilter===id?'active':'')+'" data-action="unit-filter" data-value="'+id+'">'+label+'</button>').join('')+'</div></div><div id="unit-results" class="unit-grid">'+(list.length?list.map(unitCard).join(''):'<div class="panel subtle">这里还没有符合条件的单元，换个关键词或筛选试试。</div>')+'</div>'+
    '<div class="section-heading"><h2>学完一段，再回头看看</h2></div><div class="practice-grid">'+REVIEWS.map(review=>'<section class="practice-card"><div class="module-emoji">'+(review.id==='final'?'🏆':'🌿')+'</div><div><h3>'+review.title+'</h3><p>'+review.subtitle+' · '+review.units.length*2+' 道题</p>'+btn('开始复习测验','review','small secondary','data-review="'+review.id+'"')+'</div></section>').join('')+'</div>';
}
function unitPage(id){
  const unit=unitById(id);ui.unit=unit.id;
  const steps=[['words','认识单词',unit.words.length+' 个主题词，支持朗读和自查','4 分钟'],['grammar','发现句型规律','看例子，听句子，再练习','3 分钟'],['reading','读一个小故事','原创短文，英文朗读和中文帮助','3 分钟']];
  return '<button class="back" data-go="units">'+icon('back')+'返回学习地图</button><div class="unit-intro"><div class="unit-emoji '+unit.color+'">'+unit.emoji+'</div><div><span class="unit-label">UNIT '+String(unit.id).padStart(2,'0')+' · '+unit.theme+'</span><h1>'+esc(unit.title)+'</h1><p>'+unit.zh+'</p></div></div><div class="unit-overview"><div><div class="steps">'+steps.map(([tab,title,sub,time],index)=>'<button class="step-card" data-go="learn/'+unit.id+'/'+tab+'"><span class="step-num">'+(index+1)+'</span><span><h3>'+title+'</h3><p>'+sub+'</p></span><span class="step-time">'+time+'</span></button>').join('')+'<button class="step-card" data-action="start" data-mode="unitQuiz" data-unit="'+unit.id+'"><span class="step-num">4</span><span><h3>单元小测验</h3><p>词汇、听力、句型和阅读，10 题一起来</p></span><span class="step-time">5 分钟</span></button></div><div class="btn-row spaced">'+btn(icon('headphones')+'单词听写','start','secondary','data-mode="dictation" data-unit="'+unit.id+'"')+goBtn('单词发音小提示','learn/'+unit.id+'/phonics','secondary')+'</div></div><aside class="panel"><h3>这站的小目标</h3><p class="subtle spaced">'+unit.zh+'。记住主题词，会读例句，再用自己的话表达。</p><div class="word-chips">'+unit.words.slice(0,6).map(w=>'<span class="word-chip">'+esc(w.en)+'</span>').join('')+'</div><div class="section-heading"><h3>我的进度</h3><span class="subtle">'+unitProgress(unit)+'%</span></div><div class="progress"><span style="width:'+unitProgress(unit)+'%"></span></div><p class="subtle spaced">小测验最好成绩：'+(state.units[unit.id]?.bestScore===undefined?'还没开始':state.units[unit.id].bestScore+' 分')+'</p></aside></div>';
}
function lessonPage(id,tab){
  const unit=unitById(id);ui.unit=unit.id;ui.tab=['words','grammar','reading','phonics'].includes(tab)?tab:'words';
  const tabs=[['words','book','单词卡'],['grammar','practice','句型语法'],['reading','book','小阅读'],['phonics','sound','发音提示']];
  const head='<button class="back" data-go="unit/'+unit.id+'">'+icon('back')+'返回本单元</button>'+heading('Unit '+unit.id+' · '+unit.zh,'跟着步骤学，你自己也可以。')+
    '<div class="tabs" role="tablist" aria-label="学习模块">'+tabs.map(([key,ico,label])=>'<button class="tab '+(ui.tab===key?'active':'')+'" role="tab" aria-selected="'+(ui.tab===key)+'" data-go="learn/'+unit.id+'/'+key+'">'+icon(ico)+label+'</button>').join('')+'</div>';
  if(ui.tab==='words')return head+wordStudy(unit);
  if(ui.tab==='grammar')return head+'<div class="study-layout"><div class="grammar-grid">'+unit.grammar.map((g,i)=>'<article class="grammar-card"><span class="unit-label">规律 '+(i+1)+'</span><h3 style="margin-top:9px">'+esc(g.title)+'</h3><p class="rule">'+esc(g.rule)+'</p><div class="grammar-example"><div><strong>'+esc(g.example)+'</strong><p>'+esc(g.zh)+'</p></div><button class="icon-btn" data-action="speak-grammar" data-index="'+i+'" aria-label="朗读例句">'+icon('sound')+'</button></div><p class="tip">💡 '+esc(g.tip)+'</p></article>').join('')+'</div><div class="btn-row spaced">'+btn('我读懂了，来练一练','grammar-understood','','data-unit="'+unit.id+'"')+goBtn('接着读个小故事','learn/'+unit.id+'/reading','secondary')+'</div></div>';
  if(ui.tab==='reading')return head+'<div class="study-layout"><article class="panel"><div class="section-mini"><h3>读一读，发现小线索</h3><span>原创主题短文</span></div><div class="btn-row">'+btn(icon('sound')+'听英文朗读','read-passage','secondary small')+btn(ui.translated?'收起中文帮助':'看中文帮助','toggle-translation','secondary small')+'</div><p class="reading-text" lang="en">'+esc(unit.reading.text)+'</p>'+(ui.translated?'<div class="reading-translation">'+esc(unit.reading.zh)+'</div>':'')+'<p class="tip">小提示：先读问题，再回到短文里找答案。不认识的词，可以联系前后句猜一猜。</p></article><div class="btn-row spaced">'+btn('我读完了，回答两个问题','reading-quiz','','data-unit="'+unit.id+'"')+'</div></div>';
  return head+'<div class="study-layout"><article class="panel"><div class="module-emoji">🔎</div><h2>'+esc(unit.phonics.title)+'</h2><p class="rule spaced" style="font-size:18px;line-height:2">'+esc(unit.phonics.text)+'</p><div class="btn-row spaced">'+btn(icon('sound')+'听一听，跟着读','phonics-speak','secondary')+'</div><div class="notice spaced">先听一遍，再自己说两遍。这是发音和记忆提示，系统暂不判断口语发音。</div></article><div class="btn-row spaced">'+goBtn('回到单词卡','learn/'+unit.id+'/words')+'</div></div>';
}
function wordStudy(unit){
  if(ui.wordDone)return '<div class="study-layout"><div class="panel result-card"><div class="result-emoji">🌱</div><h1>这组单词，学完啦！</h1><p>不着急一下全记住。现在去看看怎样把它们放进句子里。</p><div class="btn-row">'+goBtn('接着学习句型','learn/'+unit.id+'/grammar')+btn('试试本单元听写','start','secondary','data-mode="dictation" data-unit="'+unit.id+'"')+btn('再看一遍单词','restart-words','secondary')+'</div></div></div>';
  ui.card=Math.min(Math.max(ui.card,0),unit.words.length-1);
  const word=unit.words[ui.card];
  return '<div class="study-layout"><div class="study-top"><span>'+unit.emoji+' '+unit.theme+'</span><span>第 '+(ui.card+1)+' / '+unit.words.length+' 个</span></div><div class="progress" style="margin-bottom:20px"><span style="width:'+(ui.card/unit.words.length*100)+'%"></span></div><article class="word-card"><span class="card-counter">WORD CARD</span><span class="word-tag">先听，再记</span><div class="word-emoji" aria-hidden="true">'+word.emoji+'</div><h2 class="word-en" lang="en">'+esc(word.en)+'</h2><div class="sound-row"><button class="sound-button" data-action="speak-word">'+icon('sound')+'听发音</button><button class="sound-button slow" data-action="slow-word">'+icon('clock')+'慢一点</button></div>'+(ui.flipped?'<div class="word-zh">'+esc(word.zh)+'</div><p class="example" lang="en">'+esc(word.example)+'</p><p class="example-zh">'+esc(word.translation)+'</p><button class="text-btn tiny" data-action="speak-example">听例句</button>':'<button class="word-meaning-hidden" data-action="flip-word">想好了吗？点这里看词义</button>')+'</article><div class="study-controls">'+btn('还要练练','word-again','secondary')+btn(icon('check')+'我记住啦','word-remember')+'</div><div class="btn-row" style="justify-content:center;margin-top:12px">'+btn('上一个','previous-word','secondary small',ui.card===0?'disabled':'')+'</div><p class="keyboard-tip">按空格查看词义；发音需要点击播放。单词卡记忆为自我评价。</p></div>';
}
function practicePage(){
  const unit=unitById(ui.practiceUnit);
  return heading('今天想练哪一种？','可以先回到单元里学一学，再来这里试试自己的本领。')+
    '<section class="panel"><label class="field" style="margin-bottom:0;max-width:500px">选择练习单元<select id="practice-unit">'+UNITS.map(u=>'<option value="'+u.id+'" '+(u.id===unit.id?'selected':'')+'>Unit '+u.id+' · '+esc(u.title)+'</option>').join('')+'</select></label></section><div class="practice-grid">'+[
      ['🎧','单词听写','只听声音，不先给答案。可重复播放、放慢和查看中文提示。','dictation',unit.words.length+' 题'],
      ['🧩','句型语法','选择、填空和词块排序，把一句英语说完整。','grammar','4 题'],
      ['🔊','听音辨词','仔细听一听，在选项里找到你听见的单词。','listening',unit.words.length+' 题'],
      ['🗂️','词义配对','看看你能不能记住这些主题词的意思。','meaning',unit.words.length+' 题'],
      ['🧭','情境进阶练习','听句辨意、读对话找线索，再独立补全句子。','advanced','3 题'],
      ['🏆','单元小测验','词汇、听力、句型、阅读，看看这单元学得怎么样。','unitQuiz','10 题'],
      ['📖','短文阅读','带着问题读一读，用短文中的线索找到答案。','reading','2 题']
    ].map(([emoji,title,text,mode,count])=>'<section class="practice-card"><div class="module-emoji">'+emoji+'</div><div><h3>'+title+' <span class="subtle" style="font-size:12px">'+count+'</span></h3><p>'+text+'</p>'+btn('开始练习','start','secondary small','data-mode="'+mode+'" data-unit="'+unit.id+'"')+'</div></section>').join('')+'</div>';
}
function startSession(questions,title,mode,unitId=null){
  if(!questions.length){toast('这里暂时没有需要练习的题目。');return;}
  const canSpeech='speechSynthesis' in window;
  if(!canSpeech&&questions.some(q=>(q.type==='dictation'||q.type==='listening')&&!AUDIO_CLIPS[q.audio])){
    toast('当前浏览器不支持语音，听写和听力暂不可用。可以先做词义、句型和阅读练习。');return;
  }
  session={id:'session-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),questions,title,mode,unitId,index:0,results:[],answer:'',checked:false,saved:false,tokens:[],hint:false,chosen:[],bank:[]};
  prepareQuestion();go('quiz');
}
function prepareQuestion(){
  session.answer='';session.checked=false;session.hint=false;session.chosen=[];
  const q=session.questions[session.index];
  session.bank=q.type==='order'?shuffle(q.answer.split(' ').map((text,index)=>({text,index}))):[];
}
function start(mode,unitId){
  const unit=unitById(unitId||ui.practiceUnit);state.lastUnit=unit.id;save();
  if(mode==='unitQuiz')startSession(unitQuiz(unit), 'Unit '+unit.id+' · 单元小测验','quiz',unit.id);
  else if(mode==='reading')startSession(unit.reading.questions.map(q=>({...q,choices:shuffle(q.choices)})),'Unit '+unit.id+' · 阅读练习','reading',unit.id);
  else startSession(unitQuiz(unit,mode),'Unit '+unit.id+' · '+({advanced:'情境进阶练习',dictation:'单词听写',listening:'听音辨词',grammar:'句型练习',meaning:'词义配对'}[mode]||'专项练习'),mode,unit.id);
}
const questionKind=q=>({dictation:'听写题',listening:'听力题',order:'词块排序',input:'填空题'}[q.type]||(q.passage?'阅读理解':'选择题'));
function quizPage(){
  if(!session)return practicePage();
  const q=session.questions[session.index];const result=session.results[session.index];
  let body='';
  if(q.passage)body+='<div class="passage" lang="en">'+esc(q.passage)+'</div>';
  body+='<h2 id="question-prompt">'+esc(q.prompt)+'</h2>';
  if(q.audio)body+='<div class="quiz-audio"><button data-action="question-audio" aria-label="播放题目声音">'+icon('sound')+'</button><span>点击听声音 · 可以多听几遍</span><button class="text-btn" style="width:auto;height:auto;background:none;font-size:13px;box-shadow:none" data-action="question-audio-slow">放慢一点</button></div>';
  if(q.choices)body+='<div class="options" role="group" aria-labelledby="question-prompt">'+q.choices.map((choice,index)=>'<button class="option '+(session.checked?(normalize(choice)===normalize(q.answer)?'right':session.answer===choice?'wrong':''):session.answer===choice?'selected':'')+'" data-action="choose-answer" data-index="'+index+'" '+(session.checked?'disabled':'')+'><span class="option-letter">'+String.fromCharCode(65+index)+'</span><span>'+esc(choice)+'</span></button>').join('')+'</div>';
  else if(q.type==='order')body+='<div class="token-answer" aria-label="已选择的词块">'+(session.chosen.length?session.chosen.map((token,index)=>'<button class="token" data-action="remove-token" data-index="'+index+'" '+(session.checked?'disabled':'')+'>'+esc(token.text)+'</button>').join(''):'<span class="token-placeholder">按顺序点选下面的词块</span>')+'</div><div class="token-bank">'+session.bank.filter(token=>!session.chosen.some(item=>item.index===token.index)).map(token=>'<button class="token" data-action="add-token" data-index="'+token.index+'" '+(session.checked?'disabled':'')+'>'+esc(token.text)+'</button>').join('')+'</div>';
  else body+='<label class="field" for="answer-input"><span class="subtle">'+(q.type==='dictation'?'在这里写出你听到的单词或短语':'在这里填写空缺的单词')+'</span></label><input id="answer-input" class="answer-input" type="text" inputmode="text" lang="en" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" value="'+esc(session.answer)+'" '+(session.checked?'disabled':'')+' aria-labelledby="question-prompt">';
  if(q.hint&&!session.checked)body+='<div class="quiz-hint">'+(session.hint?'中文提示：'+esc(q.hint):'<button class="text-btn" data-action="show-hint">有点难？看中文提示</button>')+'</div>';
  if(session.checked)body+='<div class="feedback '+(result.correct?'':'wrong')+'" role="status" aria-live="polite"><strong>'+(result.correct?'答对啦，做得不错！':'这道题，再认识一下。')+'</strong>'+(result.correct?'':'<p>正确答案：<b lang="en">'+esc(q.answer)+'</b></p>')+'<p>'+esc(q.why)+'</p>'+(session.hint?'<p class="tiny">本题使用了提示。</p>':'')+'</div>';
  const validAnswer=String(session.answer).trim().length>0&&(q.type!=='order'||session.chosen.length===session.bank.length);
  const dictation=q.type==='dictation';
  const action=session.checked?btn(session.index===session.questions.length-1?'查看本次结果':'下一题','next-question'):
    dictation?btn('不会这题，看答案','reveal-dictation','secondary'):btn('提交答案','submit-answer','',validAnswer?'':'disabled');
  return '<div class="quiz-wrap"><div class="quiz-header"><div><h3>'+esc(session.title)+'</h3><p>'+(dictation?'拼写正确后会自动进入下一题。':'认真想一想，提交后会给你讲解。')+'</p></div><button class="text-btn" data-action="exit-quiz">结束这次练习</button></div><div class="progress quiz-progress"><span style="width:'+(session.index/session.questions.length*100)+'%"></span></div><section class="question-card"><div class="question-kind"><span>'+questionKind(q)+' · UNIT '+q.unitId+'</span><span>第 '+(session.index+1)+' / '+session.questions.length+' 题</span></div>'+body+'<div class="quiz-actions">'+action+'</div></section><p class="keyboard-tip">'+(dictation?'可以边写边改。点“看答案”会把这题记入错题本。':'每题按第一次提交计分；使用提示会单独标记。按 Enter 提交或继续。')+'</p></div>';
}
function submitAnswer(reveal=false){
  if(!session||session.checked||session.saved||(!reveal&&!String(session.answer).trim()))return;
  const q=session.questions[session.index];
  if(q.type==='order'&&session.chosen.length!==session.bank.length){toast('把所有词块都排好，再提交吧。');return;}
  if(q.type==='dictation'&&!reveal&&!isCorrect(q,session.answer)){toast('再听一遍，看看拼写。');return;}
  const correct=recordAnswer(state,q,session.answer);
  session.results.push({question:q,answer:session.answer,correct,hinted:session.hint});
  session.checked=true;cancelSpeech();save();
  if(correct&&q.type==='dictation'){
    nextQuestion();
    if(!session.saved){
      document.querySelector('#answer-input')?.focus({preventScroll:true});
      toast('写对了！现在是第 '+(session.index+1)+' 题。');
    }
    return;
  }
  render();
  document.querySelector('[data-action="next-question"]')?.focus({preventScroll:true});
}
function nextQuestion(){
  if(!session||!session.checked||session.saved)return;
  if(session.index===session.questions.length-1){const entry=finishSession(state,session);ui.result={entry,results:[...session.results],questions:[...session.questions],mode:session.mode,unitId:session.unitId,title:session.title};save();go('result');return;}
  session.index++;prepareQuestion();cancelSpeech();render();window.scrollTo(0,0);
  if(state.profile.autoSpeak&&session.questions[session.index].audio)speak(session.questions[session.index].audio);
}
function resultPage(){
  if(!ui.result)return '<div class="panel empty"><div class="empty-emoji">🌱</div><h2>新的练习，在等你</h2><p>刷新页面不会保留正在查看的题目，完成的成绩已记录在学习报告中。</p>'+goBtn('去做练习','practice')+'</div>';
  const {entry,results,unitId}=ui.result;
  const wrong=results.filter(r=>!r.correct);const hints=results.filter(r=>r.hinted).length;
  return '<div class="quiz-wrap"><section class="panel result-card"><div class="result-emoji">'+(entry.score>=80?'🌟':'🌱')+'</div><h1>'+(entry.score>=80?'你又长大了一点点！':'完成了，就是进步！')+'</h1><p>'+esc(entry.title)+'</p><div class="score-ring"><strong>'+entry.score+'</strong><span>本次得分</span></div><p>共 '+entry.total+' 题，答对 '+entry.correct+' 题'+(hints?'，其中 '+hints+' 题用过提示':'')+'。</p><p>'+(wrong.length?'这次不会的 '+wrong.length+' 道题，已经放进错题本。':'这次全答对了，下次也记得回来复习。')+'</p><div class="btn-row">'+(wrong.length?btn('把这次错题再练一遍','retry-wrong'):goBtn('继续探索下个单元','unit/'+Math.min((unitId||1)+1,10)))+goBtn('查看学习报告','report','secondary')+goBtn('回到学习首页','home','secondary')+'</div></section>'+(wrong.length?'<div class="section-heading"><h2>这些小地方，再看看</h2></div><div class="result-review">'+wrong.map(r=>'<article class="review-item"><span class="unit-label">UNIT '+r.question.unitId+' · '+questionKind(r.question)+'</span><h3>'+esc(r.question.prompt)+'</h3><div class="answer-pair"><span class="bad">我的答案：'+esc(r.answer)+'</span><span class="good">正确答案：'+esc(r.question.answer)+'</span></div><p>'+esc(r.question.why)+'</p></article>').join('')+'</div>':'')+'</div>';
}
function mistakesPage(){
  const all=Object.values(state.mistakes).sort((a,b)=>b.lastWrong-a.lastWrong);
  const due=dueMistakes(state);
  const items=ui.mistakeFilter==='due'?due:ui.mistakeFilter==='resolved'?all.filter(x=>x.resolved):all.filter(x=>!x.resolved);
  return heading('我的错题小本本','错题是成长的线索。答对后，系统会在 1、3、7 天后安排复习。')+
    '<div class="search-bar"><div class="chip-row">'+[['due','今天待复习 '+due.length],['all','未巩固 '+all.filter(x=>!x.resolved).length],['resolved','已巩固 '+all.filter(x=>x.resolved).length]].map(([id,title])=>'<button class="chip '+(ui.mistakeFilter===id?'active':'')+'" data-action="mistake-filter" data-value="'+id+'">'+title+'</button>').join('')+'</div>'+(due.length?btn(icon('practice')+'开始复习 '+due.length+' 题','review-mistakes','small'):'')+'</div>'+
    (items.length?'<div class="result-review">'+items.map((item,index)=>'<article class="review-item"><div class="section-mini"><span class="unit-label">UNIT '+item.question.unitId+' · '+questionKind(item.question)+'</span><span>'+(item.resolved?'已连续答对 3 次':item.due<=Date.now()?'现在可以复习':'下次：'+new Date(item.due).toLocaleDateString('zh-CN'))+'</span></div><h3>'+esc(item.question.prompt)+'</h3><div class="answer-pair"><span class="bad">上次答案：'+esc(item.wrongAnswer)+'</span><span class="good">正确答案：'+esc(item.question.answer)+'</span></div><p>'+esc(item.question.why)+'</p><div class="btn-row spaced">'+btn('再练这道题','one-mistake','secondary small','data-question="'+esc(item.question.id)+'"')+(item.question.audio?btn(icon('sound')+'听声音','mistake-audio','secondary small','data-question="'+esc(item.question.id)+'"'):'')+'</div></article>').join('')+'</div>':'<div class="panel empty"><div class="empty-emoji">🌿</div><h2>'+(all.length?'这一页暂时没有错题':'错题本还是空的')+'</h2><p>'+(all.length?'需要间隔复习的题目，会在到期后出现在“今天待复习”里。':'先去做一组练习。做错的题会自动记录，帮你找到需要再练的地方。')+'</p>'+goBtn('去做练习','practice')+'</div>');
}
function reportPage(){
  const now=new Date();const week=[];
  for(let i=6;i>=0;i--){const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);const day=localDay(date);week.push({day,label:date.toLocaleDateString('zh-CN',{weekday:'short'}),count:state.days[day]?.answers||0});}
  const max=Math.max(5,...week.map(x=>x.count));
  const total=state.history.reduce((n,h)=>n+h.total,0);const totalCorrect=state.history.reduce((n,h)=>n+h.correct,0);
  const today=dayState(state);
  return heading('看见自己的每一点进步','进度保存在当前浏览器；换设备前，可以在家长设置里导出记录。','<button class="icon-btn" data-action="print" aria-label="打印学习报告">'+icon('print')+'</button>')+statCards()+
    '<div class="report-grid"><section class="panel"><div class="section-mini"><h2>最近 7 天的练习</h2><span>按作答次数统计</span></div><div class="week-chart" role="img" aria-label="'+esc(week.map(x=>x.day+'作答'+x.count+'题').join('；'))+'">'+week.map(x=>'<div class="chart-col"><span class="chart-value">'+x.count+'</span><span class="bar '+(x.day===localDay()?'today':'')+'" style="height:'+Math.max(3,x.count/max*115)+'px"></span><small>'+x.label+'</small></div>').join('')+'</div><div class="notice spaced">今天已作答 '+today.answers+' 次，已学习约 '+Math.floor(today.seconds/60)+' 分钟。'+(total?'已完成练习的正确率为 '+Math.round(totalCorrect/total*100)+'%。':'完成一次练习后，这里会显示你的正确率。')+'</div></section><section class="panel"><h2>下一步怎么学？</h2><p class="subtle spaced">'+(dueMistakes(state).length?'今天有 '+dueMistakes(state).length+' 道错题等你复习。先把它们弄懂，再去认识新单词。':learnedCount()===0?'先从 Unit 1 的单词卡开始。每次认真学几个词，再把它们读进句子里。':'先看看还不熟的单元，再完成一次小测验。记住单词后，也要练会用句子表达。')+'</p><div class="btn-row spaced">'+(dueMistakes(state).length?goBtn('打开错题本','mistakes'):goBtn('继续单元学习','units'))+'</div><div class="notice spaced">“已记住”来自单词卡自评和练习结果；“单元过关”表示小测验最好成绩达到 80 分，不能代替学校正式测评。</div></section></div>'+
    '<div class="section-heading"><h2>单元学习情况</h2></div><section class="panel"><div class="two-col">'+UNITS.map(unit=>'<div class="report-unit"><div class="unit-emoji '+unit.color+'">'+unit.emoji+'</div><div class="report-unit-text"><strong>Unit '+unit.id+' · '+unit.theme+'</strong><div class="progress"><span style="width:'+unitProgress(unit)+'%"></span></div></div><span class="report-unit-score">'+(state.units[unit.id]?.bestScore===undefined?'未测':state.units[unit.id].bestScore+' 分')+'</span></div>').join('')+'</div></section>'+
    '<div class="section-heading"><h2>我的练习记录</h2></div><section class="panel">'+(state.history.length?'<table class="history-table"><thead><tr><th>练习</th><th>时间</th><th>答对</th><th>成绩</th></tr></thead><tbody>'+state.history.slice(0,20).map(h=>'<tr><td>'+esc(h.title)+'</td><td>'+new Date(h.at).toLocaleDateString('zh-CN')+'</td><td>'+h.correct+'/'+h.total+'</td><td>'+h.score+' 分</td></tr>').join('')+'</tbody></table>':'<p class="subtle">还没有完成的练习。完成一组题后，这里会记录你的成绩。</p>')+'</section>';
}
function voiceOptions(){
  const voices='speechSynthesis' in window?window.speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('en')):[];
  return '<option value="">自动选择英文语音</option>'+voices.map(v=>'<option value="'+esc(v.voiceURI)+'" '+(v.voiceURI===state.profile.voiceURI?'selected':'')+'>'+esc(v.name)+' · '+esc(v.lang)+'</option>').join('');
}
function settingsPage(){
  return heading('家长设置','把学习节奏调到适合孩子，也把内容范围看清楚。')+
    '<div class="settings-grid"><div><section class="panel"><h2>孩子的学习节奏</h2><form id="profile-form"><label class="field">学习昵称<input name="name" maxlength="16" required value="'+esc(state.profile.name)+'" placeholder="给孩子取个学习昵称"></label><div class="form-row"><label class="field">每日目标<select name="dailyGoal">'+[10,15,20].map(n=>'<option value="'+n+'" '+(state.profile.dailyGoal===n?'selected':'')+'>'+n+' 分钟</option>').join('')+'</select></label><label class="field">英语朗读速度<select name="speechRate">'+[[0.65,'慢一点'],[0.85,'适中'],[1,'正常']].map(([v,t])=>'<option value="'+v+'" '+(state.profile.speechRate===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label></div><label class="field">备用系统语音<select id="voice-select" name="voiceURI">'+voiceOptions()+'</select></label><label class="check-field"><input type="checkbox" name="autoSpeak" '+(state.profile.autoSpeak?'checked':'')+'>听力与听写进入下一题时自动朗读</label><div class="btn-row"><button class="btn" type="submit">保存设置</button>'+btn(icon('sound')+'试听英文','voice-test','secondary')+'</div></form><div class="notice">已内置单词、例句、阅读、拼读分音和情景对话音频，当前英语内容可直接播放，不依赖设备安装英文语音。这些发音并非教材原版录音；语音识别只在手动点按说话后开启，可能由浏览器联网处理；应用不保存录音，不提供口音评分。</div></section><section class="panel spaced"><h2>学习记录与备份</h2><p class="subtle spaced">进度、错题和成绩存放在当前浏览器。清除浏览器数据会丢失记录；不同设备之间可通过导出、导入迁移。</p><div class="btn-row spaced">'+btn(icon('download')+'导出学习记录','export-data','secondary')+btn(icon('upload')+'导入学习记录','import-data','secondary')+'</div><input id="import-file" class="file-input" type="file" accept=".json,application/json">'+(ui.pendingImport?'<div class="notice warning">已读入备份：'+esc(ui.pendingImport.profile.name)+'，包含 '+ui.pendingImport.history.length+' 次练习。导入后会替换当前浏览器的学习记录。</div><div class="btn-row">'+btn('确认导入这份备份','confirm-import')+btn('取消','cancel-import','secondary')+'</div>':'')+'</section></div><section class="panel"><span class="coverage-status">教材导学 · 第 1 至 81 页</span><h2>'+BOOK.title+'</h2><p class="subtle">'+BOOK.edition+'</p><div class="notice">'+esc(BOOK.coverage)+'</div><h3>现在可以学什么？</h3><ul class="cover-list"><li>✓ 81 页逐页导学，含 50 页单元内容和 31 页拓展、复习与附录。</li><li>✓ 10 个单元主题，共 '+ALL_WORDS.length+' 个核心与拓展词。</li><li>✓ '+UNITS.reduce((n,u)=>n+u.grammar.length,0)+' 个句型讲解，配中文例句和朗读。</li><li>✓ 听写、听力、选择、填空、排序与原创阅读题。</li><li>✓ 3 次阶段复习、综合测评、错题复习和学习报告。</li></ul><h3>要对齐“教材全部内容”，还需核对</h3><ul class="cover-list">'+BOOK.pending.map(item=>'<li>○ '+esc(item)+'</li>').join('')+'</ul><p class="subtle">拿到孩子使用的教材目录、单词表及相关页面后，可逐项校对和补齐。这里的讲解、例句和题目是自主编写的学习材料。</p><h3 class="spaced">目录参考来源</h3>'+BOOK.sources.map(s=>'<a class="source-link" href="'+s.url+'" target="_blank" rel="noopener noreferrer">'+esc(s.title)+'</a>').join('')+'<p class="tiny muted spaced">情境进阶练习参考怀化地区四年级公开题型原创编写，本校历年卷难度待核对。<br>课程数据版本：'+BOOK.version+'<br>无需填写孩子的真实姓名、学校或联系方式。当前没有账号或云端同步功能。</p></section></div>';
}
function render(){
  stopFlight();stopMovie();
  let content;
  const parts=route.split('/');
  const adventurePage=adventure?.page(parts);
  const trailPage=classroom?.page(parts)??roleStage?.page(parts)??trail?.page(parts);
  const animationPage=animationChallenge?.page(parts);
  const enhanced=flightPage(parts)??moviePage(parts)??animationPage??trailPage??discovery?.page(parts)??adventurePage;
  if(enhanced!==undefined&&enhanced!==null)content=enhanced;
  else if(parts[0]==='overview')content=home();
  else if(parts[0]==='units')content=unitsPage();
  else if(parts[0]==='unit')content=unitPage(parts[1]);
  else if(parts[0]==='learn')content=lessonPage(parts[1],parts[2]);
  else if(parts[0]==='practice')content=practicePage();
  else if(parts[0]==='quiz')content=quizPage();
  else if(parts[0]==='result')content=resultPage();
  else if(parts[0]==='mistakes')content=mistakesPage();
  else if(parts[0]==='report')content=reportPage();
  else if(parts[0]==='settings')content=settingsPage();
  else content=home();
  if(adventure&&trailPage==null)content=adventure.enhance(content,route==='overview'?'home':route);
  if(discovery&&trailPage==null)content=discovery.enhance(content,route==='overview'?'home':route);
  if(route==='report'&&roleStage)content=classroom.report()+roleStage.report()+(Object.keys(state.trail.units).length?trail.report():'')+content;
  if(route==='practice')content+='<section class="panel trail-report"><h2>单元加练</h2><p>可以再练一轮猜词、拼词或情景语法。</p>'+goBtn('选一项加练','drills/'+state.lastUnit,'secondary')+'</section>';
  if(parts[0]==='home'||parts[0]==='trail')content=content.replace('<div class="trail-legend">',flightEntry()+movieEntry()+animationEntry()+'<div class="trail-legend">');
  if(['practice','adventure','drills'].includes(parts[0]))content=animationEntry()+content;
  if(['unit','learn','class'].includes(parts[0]))content=movieEntry(parts[1])+content;
  if(['challenge','practice','adventure'].includes(parts[0]))content=flightEntry()+content;
  if(['unit','learn'].includes(parts[0]))content=flightEntry(parts[1])+content;
  app.innerHTML=shell(content);
  if(parts[0]==='flight')mountFlight(parts[1],speak,cancelSpeech);
  if(parts[0]==='movies')mountMovie(parts[1],cancelSpeech);
  adventure?.renderNudge();
  document.title=(navs.find(n=>n[0]===sectionKey())?.[2]||'家长设置')+' · 小芽英语';
}
function nextWord(remember){
  const unit=unitById(ui.unit);const word=unit.words[ui.card];
  noteWord(state,word,remember);save();
  if(ui.card===unit.words.length-1)ui.wordDone=true;else ui.card++;
  ui.flipped=false;cancelSpeech();render();
  if(state.profile.autoSpeak&&!ui.wordDone)speak(unit.words[ui.card].en);
}
function saveRead(unitId,type){
  const value=state.units[unitId] ||= {};value[type]=true;save();
}
function readInstructions(){
  if(route.split('/')[0]==='flight'){document.querySelector('[data-sky=cancel]')?.click();speak('看飞机上的英文。点麦克风，看到请读，就大声读出来。读对十个词就能通关。',0.9,'zh-CN');return}
  if(sectionKey()==='movies')document.querySelector('.film-screen audio')?.pause();
  const key=sectionKey();
  const text={
    movies:'选一集动画片，点播放就可以看了。没听清，可以点重听这句，或者打开慢速。',
    home:'先选单元，跟老师看课本原文。学完本单元的五页，分句跟读，回想一下，然后进入角色扮演。',
    units:'点击一个单元，按顺序学习单词、句型和阅读，再试试单元小测验。',
    adventure:route.startsWith('discover')?'你来当小讲解员。先猜一猜，再听英文、找证据，最后拼出一句话。每一步都会自动保存。':'挑一个喜欢的活动。可以到小小发现馆探索一个问题，也可以练习拼读、对话或闯关。',
    practice:'先选择你正在学习的单元，再选择一种练习。听写时，先点声音按钮，听清楚，再把单词写下来。',
    mistakes:'这里记录你以前做错的题。点开始复习，认真再想一次。学会了的小题目，会隔几天再提醒你复习。',
    report:'这里可以看到你的学习进度和练习成绩。每天学一点，你会看到自己的成长。',
    settings:'这里可以修改昵称、学习目标和朗读速度，也可以导出学习记录。请家长帮忙核对教材内容。'
  }[key]||'先读题目，再选择或填写答案。做完后点击提交答案，看看讲解。';
  speak(text,0.9,'zh-CN');
}
app.addEventListener('click',event=>{
  const el=event.target.closest('button');if(!el||el.disabled)return;
  if(el.dataset.sky)return;
  if(el.dataset.go){go(el.dataset.go);return;}
  const action=el.dataset.action;
  const unit=unitById(ui.unit);
  const q=session?.questions[session.index];
  switch(action){
    case 'instructions':readInstructions();break;
    case 'start':start(el.dataset.mode,el.dataset.unit);break;
    case 'unit-filter':ui.unitFilter=el.dataset.value;render();break;
    case 'mistake-filter':ui.mistakeFilter=el.dataset.value;render();break;
    case 'speak-word':speak(unit.words[ui.card].en);break;
    case 'slow-word':speak(unit.words[ui.card].en,0.65);break;
    case 'speak-example':speak(unit.words[ui.card].example);break;
    case 'flip-word':ui.flipped=true;render();break;
    case 'word-again':nextWord(false);break;
    case 'word-remember':nextWord(true);break;
    case 'previous-word':ui.card=Math.max(0,ui.card-1);ui.flipped=false;cancelSpeech();render();break;
    case 'restart-words':ui.wordDone=false;ui.card=0;ui.flipped=false;render();break;
    case 'speak-grammar':speak(unit.grammar[Number(el.dataset.index)].example);break;
    case 'grammar-understood':saveRead(unit.id,'grammarRead');start('grammar',unit.id);break;
    case 'read-passage':speak(unit.reading.text);break;
    case 'toggle-translation':ui.translated=!ui.translated;render();break;
    case 'reading-quiz':saveRead(unit.id,'readingRead');start('reading',unit.id);break;
    case 'phonics-speak':speak(unit.phonics.sound);break;
    case 'choose-answer':if(session&&!session.checked){session.answer=q.choices[Number(el.dataset.index)];render();}break;
    case 'show-hint':session.hint=true;render();break;
    case 'question-audio':if(q.audio)speak(q.audio);break;
    case 'question-audio-slow':if(q.audio)speak(q.audio,0.65);break;
    case 'reveal-dictation':if(q?.type==='dictation')submitAnswer(true);break;
    case 'submit-answer':submitAnswer();break;
    case 'next-question':if(!session.saved)nextQuestion();break;
    case 'add-token':if(!session.checked){const token=session.bank.find(x=>x.index===Number(el.dataset.index));if(token&&!session.chosen.some(x=>x.index===token.index))session.chosen.push(token);session.answer=session.chosen.map(x=>x.text).join(' ');render();}break;
    case 'remove-token':if(!session.checked){session.chosen.splice(Number(el.dataset.index),1);session.answer=session.chosen.map(x=>x.text).join(' ');render();}break;
    case 'exit-quiz':cancelSpeech();session=null;go('practice');toast('这组练习未完成，不计总分。已经答过的错题仍会保留。');break;
    case 'retry-wrong':startSession(ui.result.results.filter(r=>!r.correct).map(r=>r.question),'本次错题再练','mistakes');break;
    case 'review':{const review=REVIEWS.find(r=>r.id===el.dataset.review);startSession(reviewQuiz(review.units),review.title,'review');break;}
    case 'review-mistakes':startSession(dueMistakes(state).map(x=>x.question),'今天的错题复习','mistakes');break;
    case 'one-mistake':{const item=state.mistakes[el.dataset.question];if(item)startSession([item.question],'错题再练','mistakes');break;}
    case 'mistake-audio':{const item=state.mistakes[el.dataset.question];if(item?.question.audio)speak(item.question.audio);break;}
    case 'print':window.print();break;
    case 'voice-test':{const form=document.querySelector('#profile-form');const voice=state.profile.voiceURI;state.profile.voiceURI=form.voiceURI.value;speak('Hello! Let us learn English together.',Number(form.speechRate.value));state.profile.voiceURI=voice;break;}
    case 'export-data':exportData();break;
    case 'import-data':document.querySelector('#import-file').click();break;
    case 'confirm-import':if(ui.pendingImport){state=ui.pendingImport;ui.pendingImport=null;ui.unit=state.lastUnit;ui.practiceUnit=state.lastUnit;save();render();toast('学习记录已导入。');}break;
    case 'cancel-import':ui.pendingImport=null;render();break;
  }
});
function checkTypedDictation(event){
  if(event.target.id!=='answer-input'||!app.contains(event.target)||route!=='quiz'||!session||session.checked||session.saved||event.isComposing)return;
  const q=session.questions[session.index];
  if(q.type!=='dictation')return;
  session.answer=event.target.value;
  if(isCorrect(q,session.answer))submitAnswer();
}
app.addEventListener('compositionend',checkTypedDictation);
app.addEventListener('input',event=>{
  if(event.target.id==='answer-input'&&session&&!session.checked){
    session.answer=event.target.value;
    const submit=app.querySelector('[data-action="submit-answer"]');if(submit)submit.disabled=!session.answer.trim();
    checkTypedDictation(event);
  }
  if(event.target.id==='unit-search'){
    ui.search=event.target.value;
    const list=UNITS.filter(u=>(!ui.search||(u.title+' '+u.zh+' '+u.theme+' '+u.id).toLowerCase().includes(ui.search.toLowerCase()))&&(ui.unitFilter!=='passed'||(state.units[u.id]?.bestScore||0)>=80)&&(ui.unitFilter!=='active'||(unitProgress(u)>0&&unitProgress(u)<100)));
    document.querySelector('#unit-results').innerHTML=list.length?list.map(unitCard).join(''):'<div class="panel subtle">没有找到这个单元，换个关键词试试。</div>';
  }
});
app.addEventListener('change',async event=>{
  if(event.target.id==='practice-unit'){ui.practiceUnit=Number(event.target.value);render();}
  if(event.target.id==='import-file'){
    const file=event.target.files[0];if(!file)return;
    if(file.size>2000000){toast('这个文件太大，请选择小芽英语导出的 JSON 记录。');return;}
    try{ui.pendingImport=validatedState(JSON.parse(await file.text()));render();toast('备份已读取，请核对后确认导入。');}
    catch(error){toast('无法导入：请选择小芽英语导出的有效 JSON 学习记录。');}
  }
});
app.addEventListener('submit',event=>{
  if(event.target.id!=='profile-form')return;event.preventDefault();
  const form=new FormData(event.target);
  state.profile={name:String(form.get('name')||'小小学习家').trim().slice(0,16)||'小小学习家',dailyGoal:Number(form.get('dailyGoal')),speechRate:Number(form.get('speechRate')),voiceURI:String(form.get('voiceURI')||''),autoSpeak:form.get('autoSpeak')==='on'};
  save();render();toast('设置已保存。');
});
document.addEventListener('keydown',event=>{
  if(event.isComposing||event.keyCode===229)return;
  if(event.key==='Enter'&&route==='quiz'&&session?.questions[session.index]?.type==='dictation'&&event.target.closest?.('button'))return;
  if(event.key==='Enter'&&route==='quiz'&&session){event.preventDefault();if(session.checked)nextQuestion();else submitAnswer();}
  else if(event.code==='Space'&&route.startsWith('learn/')&&ui.tab==='words'&&!ui.wordDone&&!['INPUT','BUTTON','SELECT'].includes(document.activeElement?.tagName)){event.preventDefault();ui.flipped=!ui.flipped;render();}
});
function exportData(){
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json;charset=utf-8'});const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='小芽英语学习记录-'+localDay()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('学习记录已导出，请保留好这份备份。');
}
if(window.speechSynthesis?.addEventListener)window.speechSynthesis.addEventListener('voiceschanged',()=>{
  const select=document.querySelector('#voice-select');if(select){const value=select.value;select.innerHTML=voiceOptions();select.value=value;}
});
let lastTick=Date.now();
document.addEventListener('pointerdown',()=>{lastInteraction=Date.now();},{passive:true});
document.addEventListener('keydown',()=>{lastInteraction=Date.now();},{passive:true});
setInterval(()=>{
  const now=Date.now();const elapsed=Math.min(20,Math.max(0,(now-lastTick)/1000));lastTick=now;
  const active=document.visibilityState==='visible'&&document.hasFocus()&&now-lastInteraction<90000&&(route==='quiz'||(route.startsWith('learn/')&&!ui.wordDone)||route.startsWith('challenge/')||adventure?.isLearning()||discovery?.isLearning()||classroom?.isLearning()||roleStage?.isLearning()||trail?.isLearning());
  if(active)dayState(state).seconds+=elapsed;
  adventure?.tick(elapsed,active);
  if(active)save();
},15000);
document.addEventListener('visibilitychange',()=>{lastTick=Date.now();if(document.hidden){classroom?.suspend();roleStage?.stop();adventure?.stop();cancelSpeech();}});
window.addEventListener('beforeunload',()=>{classroom?.stop();roleStage?.stop();cancelSpeech();});
classroom=createClassroom({state:()=>state,route:()=>route,save,render,go,speak,stopSpeech:cancelSpeech});
animationChallenge=createAnimationChallenge({state:()=>state,route:()=>route,save,render,go,speak,stopSpeech:cancelSpeech});
roleStage=createRoleStage({state:()=>state,route:()=>route,save,render,go,speak,stopSpeech:cancelSpeech});
trail=createTrail({state:()=>state,route:()=>route,save,render,go,speak,stopSpeech:cancelSpeech});
adventure=createAdventure({state:()=>state,route:()=>route,currentWord:()=>unitById(ui.unit).words[ui.card],save,render,go,speak,stopSpeech:cancelSpeech,toast});
discovery=createDiscovery({state:()=>state,route:()=>route,save,render,speak,stopSpeech:cancelSpeech});
render();
