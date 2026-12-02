import {missionQuestions} from './mission-stories.js';
import { UNITS, ALL_WORDS } from './data.js';
import {freshAdventure,sanitizeAdventure,GRAMMAR_SCENES} from './adventure-data.js';
import {freshClassroom,readClassroom} from './teacher-state.js';
import {freshRoles,cleanRoles} from './role-state.js';
import {freshTrail,cleanTrail} from './trail-state.js';
import {RADIO_CLUES} from './radio-data.js';
import {radioQuestion} from './radio-questions.js';
import {DISCOVERIES} from './discovery-data.js';
import {cleanFieldBook,emptyFieldBook,fieldQuestion,FIELD_LEVELS} from './discovery-state.js';
export const STORAGE_KEY = 'xiaoya-english-2026-g4a-v1';
export function localDay(date=new Date()) {
  return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
}
export function initialState() {
  return {schema:1,profile:{name:'小小学习家',dailyGoal:15,speechRate:0.85,voiceURI:'',autoSpeak:false},words:{},units:{},mistakes:{},history:[],days:{},awards:{},xp:0,lastUnit:1,adventure:freshAdventure(),fieldBook:emptyFieldBook(),trail:freshTrail(),rolePlay:freshRoles(),classroom:freshClassroom()};
}
export function normalize(value) {
  return String(value).normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").replace(/[“”"]/g,'')
    .replace(/\b(can't|cannot)\b/g,'can not').replace(/\bdon't\b/g,'do not').replace(/\bdoesn't\b/g,'does not')
    .replace(/\b(isn't)\b/g,'is not').replace(/\b(aren't)\b/g,'are not')
    .replace(/\bit's\b/g,'it is').replace(/\bwhat's\b/g,'what is').replace(/\bthat's\b/g,'that is')
    .replace(/\b(he's|she's)\b/g,word=>word.startsWith('he')?'he is':'she is')
    .replace(/\bthey're\b/g,'they are').replace(/\bwe're\b/g,'we are')
    .replace(/[-‐‑–]/g,' ').replace(/[.,!?;。！？，；]/g,'').replace(/:/g,(colon,i,s)=>/\d/.test(s.charAt(i-1))&&/\d/.test(s.charAt(i+1))?colon:'').replace(/\s+/g,' ').trim();
}
export function isCorrect(question,value) {
  return [question.answer,...(question.accepted||[])].some(answer=>normalize(answer)===normalize(value));
}
export function shuffle(items,random=Math.random) {
  const out=[...items];
  for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out;
}
export function wordQuestion(word,type='meaning',random=Math.random) {
  const byUnit=ALL_WORDS.filter(other=>other.unitId===word.unitId && other.id!==word.id);
  const pool=shuffle(byUnit.length>=3?byUnit:ALL_WORDS.filter(other=>other.id!==word.id),random);
  if(type==='dictation') return {id:word.id+'-dictation',unitId:word.unitId,wordId:word.id,type:'dictation',prompt:'听一听，写出你听到的单词或短语。',audio:word.en,answer:word.en,hint:word.zh,why:word.en+' 的意思是“'+word.zh+'”。例句：'+word.example+'（'+word.translation+'）'};
  const answer=type==='meaning'?word.zh:word.en;
  const distractors=pool.map(other=>type==='meaning'?other.zh:other.en).filter(v=>v!==answer);
  return {id:word.id+'-'+type,unitId:word.unitId,wordId:word.id,type:type==='listening'?'listening':'choice',
    prompt:type==='listening'?'听一听，选出你听到的单词或短语。':type==='meaning'?'“'+word.en+'”是什么意思？':'“'+word.zh+'”用英语怎么说？',
    audio:type==='listening'?word.en:undefined,choices:shuffle([answer,...[...new Set(distractors)].slice(0,3)],random),answer,why:word.en+' 的意思是“'+word.zh+'”。例句：'+word.example};
}
export function unitQuiz(unit,mode='quiz',random=Math.random) {
  if(mode==='advanced')return missionQuestions(unit).map(q=>q.choices?{...q,choices:shuffle(q.choices,random)}:q);
  if(mode==='dictation') return shuffle(unit.words,random).map(word=>wordQuestion(word,'dictation',random));
  if(mode==='listening') return shuffle(unit.words,random).map(word=>wordQuestion(word,'listening',random));
  if(mode==='meaning') return shuffle(unit.words,random).map(word=>wordQuestion(word,'meaning',random));
  if(mode==='grammar') return shuffle(unit.questions,random).map(q=>({...q,choices:q.choices?shuffle(q.choices,random):undefined}));
  const words=shuffle(unit.words,random);
  return shuffle([
    wordQuestion(words[0],'meaning',random),wordQuestion(words[1],'english',random),
    wordQuestion(words[2],'listening',random),wordQuestion(words[3],'listening',random),
    ...unit.questions.map(q=>({...q,choices:q.choices?shuffle(q.choices,random):undefined})),
    ...unit.reading.questions.map(q=>({...q,choices:shuffle(q.choices,random)}))
  ],random);
}
export function reviewQuiz(unitIds,random=Math.random) {
  return shuffle(unitIds.flatMap(id=>{
    const unit=UNITS.find(u=>u.id===id);
    const words=shuffle(unit.words,random);
    return [wordQuestion(words[0],'meaning',random),...shuffle(unit.questions,random).slice(0,1)];
  }),random);
}
export function dayState(state,day=localDay()) {
  return state.days[day] ||= {words:[],tasks:[],answers:0,correct:0,seconds:0};
}
export function award(state,key,points,day=localDay()) {
  const id=day+':'+key;
  if(state.awards[id])return 0;
  state.awards[id]=true;state.xp+=points;return points;
}
export function noteWord(state,word,remember,day=localDay()) {
  const old=state.words[word.id]||{seen:0,correct:0,wrong:0};
  state.words[word.id]={...old,seen:old.seen+1,remembered:remember,lastSeen:day};
  const today=dayState(state,day);
  if(!today.words.includes(word.id))today.words.push(word.id);
  if(today.words.length>=3 && !today.tasks.includes('words'))today.tasks.push('words');
  if(remember)award(state,'word:'+word.id,2,day);
}
export function recordAnswer(state,question,value,now=Date.now()) {
  const day=localDay(new Date(now));const correct=isCorrect(question,value);
  const today=dayState(state,day);today.answers++;if(correct)today.correct++;
  if(question.wordId) {
    const old=state.words[question.wordId]||{seen:0,correct:0,wrong:0};
    state.words[question.wordId]={...old,seen:old.seen+1,correct:old.correct+(correct?1:0),wrong:old.wrong+(correct?0:1),remembered:correct,lastSeen:day};
  }
  if(correct) {
    award(state,'question:'+question.id,3,day);
    if(state.mistakes[question.id] && !state.mistakes[question.id].resolved && state.mistakes[question.id].due<=now) {
      const item=state.mistakes[question.id];item.streak=(item.streak||0)+1;
      item.reviewedAt=now;
      item.due=now+[1,3,7,14][Math.min(item.streak-1,3)]*86400000;
      item.resolved=item.streak>=3;
    }
  } else {
    const old=state.mistakes[question.id];
    state.mistakes[question.id]={question:{...question},wrongAnswer:String(value),count:(old?.count||0)+1,streak:0,due:now,resolved:false,lastWrong:now};
  }
  return correct;
}
export function finishSession(state,session,now=Date.now()) {
  if(session.saved)return null;
  session.saved=true;
  const score=Math.round(session.results.filter(item=>item.correct).length/session.questions.length*100);
  const entry={id:session.id,title:session.title,mode:session.mode,unitId:session.unitId||null,score,total:session.questions.length,correct:session.results.filter(item=>item.correct).length,at:now};
  state.history.unshift(entry);state.history=state.history.slice(0,100);
  const today=dayState(state,localDay(new Date(now)));
  const task=['dictation','listening'].includes(session.mode)?'listen':session.mode==='grammar'?'grammar':'quiz';
  if(!today.tasks.includes(task))today.tasks.push(task);
  if(session.unitId && session.mode==='quiz') {
    const p=state.units[session.unitId] ||= {};
    p.bestScore=Math.max(p.bestScore||0,score);p.quizCount=(p.quizCount||0)+1;
  }
  award(state,'session:'+session.mode+':'+(session.unitId||session.title),score>=80?10:5,localDay(new Date(now)));
  return entry;
}
export function dueMistakes(state,now=Date.now()) {
  return Object.values(state.mistakes).filter(item=>!item.resolved && item.due<=now).sort((a,b)=>b.lastWrong-a.lastWrong);
}
export function streakDays(state,now=new Date()) {
  const cursor=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const active=day=>{const data=state.days[day];return !!data && (data.answers>0 || data.words.length>0);};
  if(!active(localDay(cursor)))cursor.setDate(cursor.getDate()-1);
  let count=0;
  for(let i=0;i<3650;i++){if(!active(localDay(cursor)))break;count++;cursor.setDate(cursor.getDate()-1);}
  return count;
}
export function validatedState(value) {
  if(!value || value.schema!==1 || typeof value.profile!=='object')throw new Error('不是有效的小芽英语学习记录。');
  const state=initialState();
  state.profile={...state.profile,name:String(value.profile.name||state.profile.name).slice(0,16),
    dailyGoal:[10,15,20].includes(Number(value.profile.dailyGoal))?Number(value.profile.dailyGoal):15,
    speechRate:[0.65,0.85,1].includes(Number(value.profile.speechRate))?Number(value.profile.speechRate):0.85,
    voiceURI:String(value.profile.voiceURI||''),autoSpeak:!!value.profile.autoSpeak};
  const validWords=new Set(ALL_WORDS.map(w=>w.id));
  const validUnits=new Set(UNITS.map(u=>String(u.id)));
  if(value.words && typeof value.words==='object')for(const [key,item] of Object.entries(value.words)) {
    if(validWords.has(key) && item && typeof item==='object')state.words[key]={...item};
  }
  if(value.units && typeof value.units==='object')for(const [key,item] of Object.entries(value.units)) {
    if(validUnits.has(key) && item && typeof item==='object'){
      state.units[key]={...item};
      if(item.bestScore!==undefined && Number.isFinite(Number(item.bestScore)))state.units[key].bestScore=Math.max(0,Math.min(100,Number(item.bestScore)));
      else delete state.units[key].bestScore;
    }
  }
  const knownQuestions=new Map([...UNITS.flatMap(u=>[...u.questions,...u.reading.questions,...missionQuestions(u)]),...GRAMMAR_SCENES].map(q=>[q.id,q]));
  for(const row of RADIO_CLUES)for(const variant of [0,1]){
    const q=radioQuestion(row,variant);knownQuestions.set(q.id,q);
  }
  for(const lesson of DISCOVERIES)for(const level of Object.keys(FIELD_LEVELS)){
    const q=fieldQuestion(lesson,level);knownQuestions.set(q.id,q);
  }
  for(const word of ALL_WORDS)for(const type of ['dictation','listening','meaning','english']) {
    const q=wordQuestion(word,type);knownQuestions.set(q.id,q);
  }
  if(value.mistakes && typeof value.mistakes==='object')for(const [key,item] of Object.entries(value.mistakes)) {
    const question=knownQuestions.get(key);if(!question||!item||typeof item!=='object')continue;
    state.mistakes[key]={question,wrongAnswer:String(item.wrongAnswer||'').slice(0,300),count:Math.max(1,Number(item.count)||1),streak:Math.max(0,Number(item.streak)||0),due:Number.isFinite(item.due)?item.due:0,resolved:!!item.resolved,lastWrong:Number(item.lastWrong)||0};
  }
  if(Array.isArray(value.history))state.history=value.history.slice(0,100).filter(x=>x&&Number.isFinite(x.score)&&x.score>=0&&x.score<=100&&typeof x.title==='string').map(x=>({...x,title:x.title.slice(0,100)}));
  if(value.days && typeof value.days==='object')for(const [key,item] of Object.entries(value.days)) {
    if(/^\d{4}-\d{2}-\d{2}$/.test(key)&&item&&typeof item==='object')state.days[key]={
      words:Array.isArray(item.words)?item.words.filter(x=>validWords.has(x)):[],
      tasks:Array.isArray(item.tasks)?item.tasks.filter(x=>['words','listen','grammar','quiz'].includes(x)):[],
      answers:Math.max(0,Number(item.answers)||0),correct:Math.max(0,Number(item.correct)||0),seconds:Math.max(0,Number(item.seconds)||0)};
  }
  state.xp=Math.max(0,Number(value.xp)||0);state.lastUnit=validUnits.has(String(value.lastUnit))?Number(value.lastUnit):1;
  if(value.awards&&typeof value.awards==='object')for(const [key,v] of Object.entries(value.awards))if(v===true&&key.length<200)state.awards[key]=true;
  state.adventure=sanitizeAdventure(value.adventure);
  state.fieldBook=cleanFieldBook(value.fieldBook);
  state.trail=cleanTrail(value.trail);
  state.rolePlay=cleanRoles(value.rolePlay);
  state.classroom=readClassroom(value.classroom);
  return state;
}
