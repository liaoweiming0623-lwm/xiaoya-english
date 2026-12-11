import {lessons} from './lessons.js';
import {makeSet} from './problems.js';

const main=document.getElementById('content');
const topicById=Object.fromEntries(lessons.map(lesson=>[lesson.id,lesson]));
const marks=['万','∠','×','＝','▱','▥','↗','＋'];
const storageKey='xiaoya.math.grade4.v1';
const initial={scope:lessons.slice(0,6).map(x=>x.id),mistakes:[],history:[],learned:[],session:null};
let state=structuredCopy(initial),storageOk=true;
function structuredCopy(data){return JSON.parse(JSON.stringify(data))}
try {
  const saved=JSON.parse(localStorage.getItem(storageKey));
  if(saved&&Array.isArray(saved.scope)&&saved.scope.length&&saved.scope.every(id=>topicById[id])&&Array.isArray(saved.mistakes)&&Array.isArray(saved.history)&&Array.isArray(saved.learned))state={...initial,...saved};
} catch {storageOk=false}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{storageOk=false}
}
function escapeHtml(text){return String(text).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
function button(action,label,style='secondary',attrs=''){return '<button class="'+style+'" data-action="'+action+'" '+attrs+'>'+label+'</button>'}
function link(where,label,style='secondary'){return '<a class="'+style+'" href="#'+where+'">'+label+'</a>'}
function title(text){return '<div class="subhead">'+link('home','‹ 复习首页','back')+'<h1>'+text+'</h1></div>'}
function empty(text){return '<div class="paper"><p>'+text+'</p>'+link('home','去复习','primary')+'</div>'}
function go(where){if(location.hash==='#'+where)render();else location.hash=where}
function scopeNames(){return state.scope.map(id=>topicById[id].title).join('、')}
function homepage(){
 const recommended=state.mistakes.find(q=>state.scope.includes(q.topic))?.topic||state.scope.find(id=>!state.learned.includes(id))||state.scope[0];
 return '<section class="hero"><div class="hero-copy"><div class="kicker">四年级上册 / 考前复习</div><h1>数学月考<br>复习手册<span>。</span></h1><p>今天学「'+topicById[recommended].title+'」<br>跟着例题想一想，再自己动笔算。</p>'+link('lesson/'+recommended,'开始今天的复习　→','primary')+'</div><img src="./classroom.webp" alt="算盘、三角尺、量角器与练习本"></section>'+
 (state.session?'<div class="resume"><strong>上次做到第 '+(state.session.index+1)+' / '+state.session.items.length+' 题</strong>'+link('run','继续作答 →','back')+'</div>':'')+
 '<section class="section"><div class="section-head"><h2>月考前练一练</h2>'+link('scope','调整复习范围　›','back')+'</div><div class="tools">'+
 tool('start/diagnosis','◎','找薄弱点','每个所选主题各做一题','peach')+
 tool('start/exam','◷','模拟月考','10 道原创题 · 满分 100 分','mint')+
 tool('mistakes','↺','错题重练',state.mistakes.length+' 道待复习','blue')+'</div></section>'+
 '<section class="section"><div class="section-head"><h2>跟着例题学</h2><span>已学 '+state.learned.length+' / '+lessons.length+'</span></div><div class="library">'+lessons.map((l,i)=>'<a class="lesson-link" href="#lesson/'+l.id+'"><span class="symbol tint'+i%4+'">'+marks[i]+'</span><span><b>'+l.title+'</b><small>'+l.focus+'</small></span><em>'+(state.learned.includes(l.id)?'✓':'›')+'</em></a>').join('')+'</div></section>';
}
function tool(where,icon,name,detail,tint){return '<a href="#'+where+'" class="tool '+tint+'"><span aria-hidden="true">'+icon+'</span><div><b>'+name+'</b><small>'+detail+'</small></div><i>↗</i></a>'}
function scopePage(){
 return title('选择本次月考范围')+'<div class="paper"><p>对照老师通知或孩子的课本目录，勾选要复习的主题。诊断和模拟卷都按这里出题。</p><form id="scope"><div class="checks">'+lessons.map(l=>'<label><input type="checkbox" name="topic" value="'+l.id+'" '+(state.scope.includes(l.id)?'checked':'')+'>'+l.title+'</label>').join('')+'</div><span id="message" role="status"></span><button class="primary">保存范围</button></form><p class="note">按人教版四年级上册知识点编排，学校本次月考范围以任课老师通知为准。</p></div>';
}
let stepCount=1;
const lessonDiagrams={
 angles:{kind:'angle',angle:65,both:true},
 shapes:{kind:'trapezoid'},
 charts:{kind:'reading'},
 route:{kind:'map'}
};
function lessonPage(id){
 const lesson=topicById[id];if(!lesson)return homepage();
 const chart=lessonDiagrams[id];
 return title(lesson.title)+'<article class="paper"><span class="kicker">跟老师学</span><h2>'+lesson.example+'</h2>'+diagram(chart)+
 '<ol class="steps">'+lesson.steps.slice(0,stepCount).map(s=>'<li>'+s+'</li>').join('')+'</ol>'+
 (stepCount<lesson.steps.length?button('step','看下一步　↓','primary'):'<div class="tip"><b>容易错在哪儿</b><p>'+lesson.trap+'</p></div>'+link('start/practice/'+id,'我来练 4 题　→','primary'))+'</article>';
}
function diagram(d){
 if(!d)return '';
 const captions={trapezoid:'梯形的两组对边',reading:'阅读量（本） · 蓝色为四（1）班，橙色为四（2）班',map:'路线图 · 上北下南，每格代表 20 米'};
 if(captions[d.kind])return '<figure><figcaption>'+captions[d.kind]+'</figcaption><canvas id="graph" width="600" height="270" aria-label="'+captions[d.kind]+'，数据见上方例题"></canvas></figure>';
 if(d.kind==='bars')return '<figure><figcaption>跳绳活动人数（人）'+(d.next?' · 绿色为第一周，橙色为第二周':'')+'</figcaption><canvas id="graph" width="600" height="270" aria-label="'+escapeHtml(d.labels.map((l,i)=>l+d.values[i]+'人'+(d.next?'、第二周'+d.next[i]+'人':'')).join('，'))+'"></canvas></figure>';
 return '<figure><canvas id="graph" width="600" height="270" aria-label="以右侧为零刻度的半圆量角器，每小格五度，第二条射线指向 '+d.angle+' 度"></canvas></figure>';
}
function draw(d){
 const canvas=document.getElementById('graph');if(!d||!canvas)return;
 const c=canvas.getContext('2d');c.font='18px system-ui';c.textAlign='center';c.lineCap='round';
 function line(x,y,X,Y,color,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 if(d.kind==='trapezoid'){
  line(190,50,392,50,'#cc484a',7);line(392,50,480,221,'#346fbd',7);line(480,221,100,221,'#338c67',7);line(100,221,190,50,'#d39e14',7);
  return;
 }
 if(d.kind==='map'){
  for(let i=0;i<9;i++)line(80+i*50,25,80+i*50,225,'#cedbca',1);
  for(let j=0;j<5;j++)line(80,25+j*50,480,25+j*50,'#cedbca',1);
  line(180,175,330,175,'#31765e',5);line(330,175,330,75,'#31765e',5);line(330,75,280,75,'#31765e',5);
  c.fillStyle='#254c40';c.fillText('起点',180,207);c.fillText('→',249,164);c.fillText('↑',350,139);c.fillText('←',300,63);c.fillText('终点',252,79);return;
 }
 if(d.kind==='reading'){
  for(let i=0;i<=16;i+=2){const y=221-11*i;line(66,y,545,y,'#cfdbd1',1);c.fillStyle='#375847';c.fillText(i,42,y+5)}
  [12,8,10,16].forEach((h,i)=>{c.fillStyle=i%2?'#d67e3f':'#3f7ca3';c.fillRect([141,198,361,418][i],221-11*h,45,11*h)});
  c.fillStyle='#264335';c.fillText('周一',193,251);c.fillText('周二',413,251);return;
 }
 if(d.kind==='bars'){
  for(let i=0;i<=(d.next?36:32);i+=4){const y=227-i*6;line(47,y,572,y,'#cfdbd1',1);c.fillStyle='#385449';c.fillText(i,26,y+5)}
  d.values.forEach((v,i)=>{
   const x=90+i*131;
   c.fillStyle=d.next?'#26715d':['#26715d','#eb9860','#7098bc','#9684ab'][i];
   c.fillRect(x,227-v*6,d.next?25:54,v*6);
   if(d.next){c.fillStyle='#cf7436';c.fillRect(x+30,227-d.next[i]*6,25,d.next[i]*6)}
   c.fillStyle='#204337';c.fillText(d.labels[i],x+27,258);
  });return;
 }
 const cx=300,cy=236,point=(deg,r)=>[cx+r*Math.cos(deg*Math.PI/180),cy-r*Math.sin(deg*Math.PI/180)];
 c.beginPath();c.arc(cx,cy,204,Math.PI,2*Math.PI);c.fillStyle='#e2f1e9';c.fill();
 for(let deg=0;deg<=180;deg+=5){
  const [x,y]=point(deg,203),[a,b]=point(deg,deg%10?193:186);line(x,y,a,b,'#47745e');
  if(deg%30===0){const [tx,ty]=point(deg,162);c.fillStyle='#234b3b';c.fillText(deg,tx,ty+(deg%180?7:-7))}
  if(d.both&&(deg%30===0||deg===65)){const [tx,ty]=point(deg,180);c.font='12px system-ui';c.fillStyle='#985327';c.fillText(180-deg,tx,ty-3);c.font='18px system-ui';if(deg===65){const [ix,iy]=point(deg,150);c.fillStyle='#234b3b';c.fillText('65',ix+12,iy+6)}}
 }
 const [ex,ey]=point(d.angle,213);line(cx,cy,528,cy,'#323b38',4);line(cx,cy,ex,ey,'#bd4e24',5);c.beginPath();c.arc(cx,cy,5,0,2*Math.PI);c.fillStyle='#193b30';c.fill();
}
function beginPage(mode,id){
 const names={diagnosis:'找薄弱点',exam:'模拟月考',practice:'同类练习',review:'错题重练'};
 if(!names[mode]||(mode==='practice'&&!topicById[id]))return homepage();
 const count=({exam:10,diagnosis:state.scope.length,practice:4,review:Math.min(10,state.mistakes.length)})[mode];
 if(!count)return mistakesPage();
 return title(names[mode])+'<div class="paper"><h2>'+count+' 道题'+(mode==='exam'?' · 每题 10 分':'')+'</h2><p>'+(mode==='practice'?topicById[id].title:mode==='review'?'重做错题本里的原题，答对后移出待复习列表。':scopeNames())+'</p><p>'+(mode==='exam'?'可以来回检查答案，交卷后一起看成绩和讲解。':'每做完一道题，就可以查看解题步骤。')+'</p>'+
 (state.session?'<div class="tip">开始新练习将替换上次未完成的练习。 '+link('run','继续上次练习','back')+'</div>':'')+
 button('begin','开始作答　→','primary','data-mode="'+mode+'" data-topic="'+(id||'')+'"')+'　'+(['diagnosis','exam'].includes(mode)?link('scope','调整范围','back'):'')+'</div>';
}
function start(mode,id){
 let items;
 if(mode==='review')items=state.mistakes.slice(0,10);
 else if(mode==='practice')items=makeSet([id],4);
 else items=makeSet(state.scope,mode==='exam'?10:state.scope.length);
 state.session={mode,items,index:0,answers:Array(items.length).fill(''),locked:Array(items.length).fill(false),hint:false};
 save();go('run');
}
function normalized(s){return String(s).normalize('NFKC').trim().replace(/[,，\s]/g,'')}
function correct(q,input){
 const value=normalized(input);
 if(q.options)return value===normalized(q.answer);
 if(!value)return false;
 const clean=q.unit&&value.endsWith(q.unit)?value.slice(0,-q.unit.length):value;
 return /^\d+(\.\d+)?$/.test(clean)&&Number(clean)===Number(q.answer);
}
function full(q){return q.answer+q.unit}
function signature(q){return [q.topic,q.text,q.answer,JSON.stringify(q.diagram||{})].join('|')}
function runPage(){
 const s=state.session;if(!s)return title('开始练习')+empty('本次练习已结束。可以从首页选择新的练习。');
 const i=s.index,q=s.items[i],exam=s.mode==='exam',locked=s.locked[i],answer=s.answers[i],last=i===s.items.length-1;
 const input=q.options?'<fieldset class="choices"><legend class="sr">选择答案</legend>'+q.options.map(x=>'<label><input type="radio" name="choice" value="'+escapeHtml(x)+'" '+(answer===x?'checked':'')+' '+(locked?'disabled':'')+'><span>'+escapeHtml(x)+'</span></label>').join('')+'</fieldset>':
 '<label class="num">我的答案 <input id="number" inputmode="decimal" autocomplete="off" value="'+escapeHtml(answer)+'" '+(locked?'readonly':'')+' maxlength="40"> '+q.unit+'</label>';
 return title(({exam:'模拟月考',practice:'同类练习',review:'错题重练',diagnosis:'找薄弱点'})[s.mode])+
 '<div class="paper"><div class="meta"><b>'+topicById[q.topic].title+'</b><span>第 '+(i+1)+' / '+s.items.length+' 题</span></div><progress max="'+s.items.length+'" value="'+(i+1)+'"></progress><h2>'+q.text+'</h2>'+diagram(q.diagram)+
 '<form id="answer">'+input+'<p id="message" role="status"></p>'+
 (locked?'<div class="tip '+(correct(q,answer)?'ok':'miss')+'"><b>'+(correct(q,answer)?'答对了':'再看一步，答案是 '+full(q))+'</b><p>'+q.solution+'</p></div>':!exam&&s.hint?'<div class="tip">'+q.hint+'</div>':'')+
 '<div class="row">'+(exam&&i>0?button('prev','上一题','secondary','type="button"'):'')+'<button class="primary">'+(exam?(last?'交卷看成绩':'下一题　→'):locked?(last?'看练习结果':'下一题　→'):'核对答案')+'</button>'+
 (!exam&&!locked?button('hint','给我一点提示','secondary','type="button"'):'')+'</div></form></div>';
}
function finish(){
 const s=state.session;
 let score=0;
 const rows=s.items.map((q,i)=>{
  const pass=correct(q,s.answers[i]);const key=signature(q);
  if(pass){score++;state.mistakes=state.mistakes.filter(m=>signature(m)!==key)}
  else if(!state.mistakes.some(m=>signature(m)===key))state.mistakes.push(q);
  return {q,answer:s.answers[i],pass};
 });
 state.history.unshift({mode:s.mode,date:new Date().toLocaleDateString('zh-CN'),score,total:rows.length,rows});
 state.history=state.history.slice(0,30);state.session=null;save();go('result/0');
}
function resultPage(index){
 const report=state.history[index];if(!report)return historyPage();
 const weak=[...new Set(report.rows.filter(x=>!x.pass).map(x=>x.q.topic))];
 return title('本次学习结果')+'<div class="paper"><h2>'+(report.mode==='exam'?report.score*10+' / 100 分':report.score+' / '+report.total+' 题答对')+'</h2><p>'+report.date+'</p>'+
 (weak.length?'<p>先补一补</p><div class="row">'+weak.map(id=>link('lesson/'+id,topicById[id].title+' ›')).join('')+'</div>':'<p>这组题全部答对了。</p>')+'</div><h2>逐题讲解</h2>'+report.rows.map((r,i)=>'<details class="solution"><summary>'+ (r.pass?'✓':'○')+'　第 '+(i+1)+' 题 · '+topicById[r.q.topic].title+'</summary><p>'+r.q.text+'</p>'+dataDescription(r.q)+'<p>你填了 '+escapeHtml(r.answer)+'，正确答案为 '+full(r.q)+'。</p><p>'+r.q.solution+'</p></details>').join('')+'<p>'+link('home','回到复习首页','primary')+'</p>';
}
function dataDescription(q){
 if(!q.diagram)return '';
 if(q.diagram.kind==='bars')return '<p>'+q.diagram.labels.map((l,i)=>l+' '+q.diagram.values[i]+' 人'+(q.diagram.next?'、第二周 '+q.diagram.next[i]+' 人':'')).join('，')+'</p>';
 return '<p>量角器上两条射线分别指向 0° 和 '+q.diagram.angle+'°。</p>';
}
function mistakesPage(){return title('错题本')+(state.mistakes.length?'<div class="paper"><h2>'+state.mistakes.length+' 道待复习</h2>'+link('start/review','重新做一遍　→','primary')+'</div>'+state.mistakes.map(q=>'<details class="solution"><summary>'+q.text+'</summary>'+dataDescription(q)+'<p>'+q.solution+'</p>'+link('lesson/'+q.topic,'看这个知识点的例题','back')+'</details>').join(''):empty('错题本里暂时没有题目。练习或交卷后，做错的题会收在这里。'))}
function historyPage(){return title('学习记录')+(state.history.length?state.history.map((h,i)=>'<a class="record" href="#result/'+i+'"><b>'+({exam:'模拟月考',diagnosis:'知识点诊断',practice:'同类练习',review:'错题重练'})[h.mode]+'</b><small>'+h.date+'</small><strong>'+h.score+' / '+h.total+'　›</strong></a>').join(''):empty('完成第一组练习后，这里会出现成绩和逐题讲解。'))}
function route(){return (location.hash.slice(1)||'home').split('/')}
function render(){
 const [page,arg,id]=route();
 const views={home:homepage,scope:scopePage,lesson:()=>lessonPage(arg),start:()=>beginPage(arg,id),run:runPage,report:historyPage,mistakes:mistakesPage,result:()=>resultPage(Number(arg))};
 main.innerHTML=(views[page]||homepage)()+(storageOk?'':'<p>当前浏览器无法保存记录，请在本页完成练习。</p>');
 const d=page==='run'?state.session?.items[state.session.index]?.diagram:page==='lesson'?lessonDiagrams[arg]:null;draw(d);
 document.querySelectorAll('nav a').forEach(a=>{a.classList.toggle('active',a.hash==='#'+(['mistakes','report'].includes(page)?page:page==='result'?'report':'home'))});
}
function recordInput(input){
 if(!state.session||state.session.locked[state.session.index])return;
 state.session.answers[state.session.index]=input.value;save();
}
main.addEventListener('input',e=>{if(e.target.matches('#number,[name=choice]'))recordInput(e.target)});
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return;
 const act=b.dataset.action;
 if(act==='begin')start(b.dataset.mode,b.dataset.topic);
 if(act==='step'){stepCount=Math.min(3,stepCount+1);if(stepCount===3){const id=route()[1];if(!state.learned.includes(id))state.learned.push(id);save()}render()}
 if(act==='hint'){state.session.hint=true;save();render()}
 if(act==='prev'){state.session.index--;save();render()}
});
main.addEventListener('submit',e=>{
 e.preventDefault();const message=document.getElementById('message');
 if(e.target.id==='scope'){
  const ids=new FormData(e.target).getAll('topic');if(!ids.length){message.textContent='至少选择一个复习主题。';return}
  state.scope=ids;save();go('home');return;
 }
 if(e.target.id!=='answer'||!state.session)return;
 const s=state.session,i=s.index;
 const field=e.target.querySelector('#number,input:checked');
 if(field)recordInput(field);
 if(!s.answers[i].trim()){message.textContent='请先填上或选出你的答案。';field?.focus();return}
 if(s.mode!=='exam'&&!s.locked[i])s.locked[i]=true;
 else if(i===s.items.length-1){finish();return}
 else{s.index++;s.hint=false}
 save();render();main.scrollIntoView({block:'start'});
});
window.addEventListener('hashchange',()=>{stepCount=1;render();window.scrollTo(0,0)});
render();
