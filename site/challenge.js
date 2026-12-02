import {UNITS} from './data.js';
import {CHALLENGE_BOOK} from './challenge-book.js';
import {campusStageArt} from './campus-stage-art.js';
import {unitChallengeArt} from './unit-challenge-art.js';
import {cleanAnimationRecord} from './adventure-data.js';
import {MISSION_STORIES} from './mission-stories.js';
import {shuffle} from './core.js';

const campusPlaces=['classroom','playground','library'];
const campusFood={rice:'🍚',fish:'🐟',dumplings:'🥟',noodles:'🍜',vegetables:'🥦'};
const owners=['Lily','May','Tom'];
const campusEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const challengeNav=(label,route,secondary=false)=>'<button class="btn '+(secondary?'secondary':'')+'" data-go="'+route+'">'+campusEscape(label)+'</button>';
function gameButton(label,key,value='',attrs=''){
  return '<button type="button" class="btn secondary cg-control" data-cg="'+key+'" data-value="'+campusEscape(value)+'" '+attrs+'>'+campusEscape(label)+'</button>';
}
function challengeStage(kind,mission,solved,hour,minute){
  if(['campus','sports','lunch'].includes(kind))return campusStageArt(kind,mission.cue,solved,campusPlaces);
  return unitChallengeArt(kind,mission.cue,solved,{hour,minute});
}
function setPosition(unit){
  return 'style="--set-x:'+((unit-1)%2*100)+'%;--set-y:'+(Math.floor((unit-1)/2)*25)+'%"';
}
function guide(pose){
  return '<span aria-hidden="true" class="mission-guide guide-'+pose+'"></span>';
}
export function animationEntry(){
  return '<section class="animation-entry"><div><h2>动画挑战</h2><p>按课本单元选关，走进动画里用英语完成任务。</p></div>'+challengeNav('进入动画挑战','challenge')+'</section>';
}
export function createAnimationChallenge(api){
  let previous='',chosen=[],feedback='',showClue=false,taskOpened=false,hour=6,minute=0;
  let storyChoices=[], heardTask=false;
  function clearInput(){chosen=[];feedback='';showClue=false;taskOpened=false;hour=6;minute=0;storyChoices=[];heardTask=false;}
  const records=()=>api.state().adventure.animation;
  const record=kind=>records()[kind] ||= cleanAnimationRecord();
  function hub(){
    const entries=Object.entries(CHALLENGE_BOOK);
    const options=entries.map(([kind,g])=>'<option value="'+kind+'">Unit '+g.unit+' · '+campusEscape(UNITS[g.unit-1].title)+'</option>').join('');
    const cards=entries.map(([kind,g])=>{
      const r=records()[kind],done=r?.cleared.length||0;
      const label=done===3?'查看徽章':done||r?.seen.length||r?.assisted||r?.solved?'继续挑战':'开始挑战';
      const cover='<div class="mission-set" '+setPosition(g.unit)+'></div>';
      return '<article class="cg-card"><div class="cg-thumb" aria-hidden="true" inert>'+cover+'</div><div class="cg-card-body"><small>Unit '+g.unit+' · '+(r?.badge?'已获徽章':done+' / 3 个任务')+'</small><h2>'+g.name+'</h2><p class="cg-book-title" lang="en">'+campusEscape(UNITS[g.unit-1].title)+'</p><p>'+g.intro+'</p>'+challengeNav(label+' · '+g.name,'challenge/'+kind)+challengeNav('进阶剧情 · '+MISSION_STORIES[g.unit-1].title,'challenge/'+kind+'/story',true)+'</div></article>';
    }).join('');
    return '<section class="cg-page"><header><h1>动画挑战</h1><p>上册 10 个单元，每单元 3 个任务。选你正在学的一课开始玩。</p><label class="cg-jump">按单元直达 <select id="cg-jump-unit"><option value="">选择课本单元</option>'+options+'</select></label></header><div class="cg-grid">'+cards+'</div><div class="btn-row">'+challengeNav('回到课文学习路线','home',true)+challengeNav('猜词、拼词和句型游戏','drills/'+api.state().lastUnit,true)+challengeNav('更多趣味学堂活动','adventure',true)+'</div></section>';
  }
  function english(g,m,r){return (r.seen.includes(r.index)&&m.alternate)||m.line||g.prompt;}
  function controls(g,m){
    if(g.mode==='sentence'){
      return '<div class="cg-tray"><strong>我的台词</strong><span lang="en">'+(campusEscape(chosen.join(' '))||'…')+'</span></div><div class="cg-choices">'+g.bank.map(w=>gameButton(w,'tile',w,chosen.includes(w)||chosen.length===m.words.length?'disabled':'')).join('')+'</div><div class="btn-row">'+gameButton('重新排列','clear','',chosen.length?'':'disabled')+gameButton('给动画配台词','submit','',chosen.length===m.words.length?'':'disabled')+'</div>';
    }
    if(g.mode==='food'){
      return '<div class="cg-choices cg-food">'+Object.entries(campusFood).map(([w,icon])=>gameButton(icon+' '+w,'food',w,'aria-pressed="'+chosen.includes(w)+'"')).join('')+'</div><div class="cg-tray"><strong>我的餐盘</strong><span>'+(chosen.map(w=>campusFood[w]+' '+w).join('　')||'点食物装盘，再点一次可以取出。')+'</span></div>'+gameButton('装好啦，送餐','submit','',chosen.length?'':'disabled');
    }
    if(g.mode==='owner')return '<div class="cg-choices" aria-label="选择失主">'+owners.map(n=>gameButton('交给 '+n,'pick',n)).join('')+'</div>';
    if(g.mode==='clock'){
      return '<div class="cg-tray"><strong>我的钟面</strong><output aria-live="polite">'+hour+':'+(minute?'30':'00')+'</output></div><div class="cg-choices">'+gameButton('时针退一小时','hour','-1')+gameButton('时针进一小时','hour','1')+gameButton('分针转半圈','minute')+gameButton('拨好了','submit')+'</div>';
    }
    return '';
  }
  function successText(g,m){
    if(g.mode==='sentence')return '台词配上啦！“'+m.words.join(' ')+'.”';
    if(g.mode==='clock')return '时间拨对了！现在是 '+m.hour+':'+(m.minute?'30':'00')+'。';
    if(g.mode==='owner')return '送还给 '+m.owner+' 了！';
    if(g.mode==='food')return '送到了！同学收到了这份午餐。';
    if(g.unit===4)return '找到它了！'+m.cue+' 出镜啦。';
    if(g.unit===10)return '工具交给 '+m.cue+' 了！';
    return '带到啦！这里是 '+m.cue+'。';
  }
  function storyScene(kind){
    const unit=CHALLENGE_BOOK[kind].unit, story=MISSION_STORIES[unit-1];
    const step=api.state().units?.[unit]?.storyStep||0;
    const back=challengeNav('回到基础任务','challenge/'+kind,true);
    let dialogue, controls, pose;
    if(step===2){
      pose='cheer';dialogue='<h2>任务完成！</h2><p>'+story.end+'</p>';
      controls=gameButton('再演一次','story-replay')+back;
    }else{
      const line=step===0?story.line:story.follow;
      const options=step===0?story.reply:story.action;
      if(!storyChoices.length)storyChoices=shuffle(options);
      pose=feedback?'encourage':heardTask?'listen':step===1?'speak':'think';
      dialogue='<h2>小芽说</h2><p lang="en">'+campusEscape(line)+'</p>'+gameButton('听小芽说','story-hear');
      controls='<h3>轮到你回应</h3><div class="cg-choices">'+storyChoices.map((choice,i)=>gameButton(choice,'story-reply',String(i))).join('')+'</div>'+
        (feedback?'<p class="cg-feedback" role="status">'+campusEscape(feedback)+'</p>':'');
    }
    return '<section class="cg-page"><div class="cg-top">'+back+'<span>Unit '+unit+' · 进阶剧情</span></div><h1>'+story.title+'</h1><p>'+story.setting+'</p><div class="cg-board story-board" '+setPosition(unit)+'><div class="story-shot mission-set">'+guide(pose)+'</div><div class="story-dialogue" aria-live="polite">'+dialogue+'</div><div class="cg-console">'+controls+'</div></div></section>';
  }
  function scene(kind){
    const g=CHALLENGE_BOOK[kind],r=record(kind),m=g.missions[r.index];
    const back=challengeNav('回到动画挑战','challenge',true);
    const advanced=challengeNav('演一演进阶剧情','challenge/'+kind+'/story',true);
    if(r.cleared.length===g.missions.length)return '<section class="cg-page"><div class="cg-finish">'+guide('cheer')+'<h1>'+g.name+'通关啦！</h1><p>你独立完成了第 '+g.unit+' 单元的三个英语任务。</p><div class="btn-row">'+advanced+back+gameButton('再玩一轮','replay')+challengeNav('休息一下','rest',true)+'</div></div></section>';
    const stage=challengeStage(kind,m,r.solved,r.solved?m.hour:hour,r.solved?m.minute:minute);
    const next=r.cleared.length===2&&!r.assisted?'领取徽章':'接下一个任务';
    const answer='<div class="cg-answer" role="status">'+campusEscape(successText(g,m))+'</div><p>'+(r.assisted?'稍后再试一次，看看你能不能独立完成。':'这次是你自己完成的！')+'</p>'+gameButton(next,'next');
    const task='<div class="cg-sound">'+gameButton('▶ 听任务','listen')+gameButton(showClue?'收起英文':'看英文任务','caption')+gameButton('给我提示','hint')+'</div>'+
      (showClue?'<p class="cg-caption" lang="en">'+campusEscape(english(g,m,r))+'</p>':'')+controls(g,m)+
      (feedback?'<p role="status" class="cg-feedback">'+feedback+'</p>':'')+(r.assisted?'<p class="cg-hint">'+campusEscape(m.hint)+'</p>':'');
    const pose=r.solved?'cheer':feedback||r.assisted?'encourage':heardTask?'listen':showClue?'speak':chosen.length?'think':'wave';
    return '<section class="cg-page"><div class="cg-top">'+back+'<span>Unit '+g.unit+' · 独立完成 '+r.cleared.length+' / 3</span></div><h1>'+g.name+'</h1><p>'+g.intro+'</p><div class="cg-board illustrated-stage" '+setPosition(g.unit)+'>'+stage+'<div class="cg-console guide-console">'+guide(pose)+'<div>'+(r.solved?answer:task)+'</div></div></div><div class="btn-row spaced">'+advanced+'</div></section>';
  }
  function page(parts){
    const here=parts.join('/');if(here!==previous){clearInput();previous=here;}
    if(parts[0]!=='challenge')return null;
    if(parts[2]==='story'&&Object.hasOwn(CHALLENGE_BOOK,parts[1]))return storyScene(parts[1]);
    return Object.hasOwn(CHALLENGE_BOOK,parts[1])?scene(parts[1]):hub();
  }
  function redraw(){api.save();api.render();}
  function nextMission(r){
    if(!r.assisted&&!r.cleared.includes(r.index))r.cleared.push(r.index);
    if(!r.seen.includes(r.index))r.seen.push(r.index);
    if(r.cleared.length===3)r.badge=true;
    else for(let step=1;step<=3;step++){
      const index=(r.index+step)%3;
      if(!r.cleared.includes(index)){r.index=index;break;}
    }
    r.assisted=false;r.solved=false;clearInput();redraw();
  }
  document.body.addEventListener('change',e=>{
    if(e.target.id==='cg-jump-unit'&&api.route()==='challenge'&&Object.hasOwn(CHALLENGE_BOOK,e.target.value))api.go('challenge/'+e.target.value);
  });
  document.body.addEventListener('click',e=>{
    const [section,kind,variant]=api.route().split('/');
    if(section!=='challenge'||!Object.hasOwn(CHALLENGE_BOOK,kind))return;
    const el=e.target.closest('[data-cg],[data-stage-target]');if(!el||el.disabled)return;
    const r=record(kind),g=CHALLENGE_BOOK[kind],m=g.missions[r.index],key=el.dataset.cg,value=el.dataset.value;
    if(variant==='story'){
      const progress=api.state().units[g.unit] ||= {};
      const step=progress.storyStep||0, story=MISSION_STORIES[g.unit-1];
      if(key==='story-replay'&&step===2){progress.storyStep=0;clearInput();redraw();}
      if(step===2)return;
      const line=step===0?story.line:story.follow;
      if(key==='story-hear'){heardTask=true;api.render();api.speak(line);return;}
      if(key==='story-reply'){
        const options=step===0?story.reply:story.action;
        if(storyChoices[Number(value)]!==options[0]){
          feedback=step===0?story.hint:story.clue;api.render();return;
        }
        api.stopSpeech();progress.storyStep=step+1;clearInput();redraw();
        if(step===0)api.speak(story.follow);
      }
      return;
    }
    if(key==='replay'&&r.cleared.length===3){records()[kind]={...cleanAnimationRecord(),badge:true};clearInput();redraw();return;}
    if(r.cleared.length===3)return;
    if(key==='next'&&r.solved){nextMission(r);return;}
    if(r.solved)return;
    if(key==='listen'){taskOpened=true;heardTask=true;feedback='';api.render();api.speak(english(g,m,r));return;}
    if(key==='caption'){taskOpened=true;feedback='';showClue=!showClue;api.render();return;}
    if(key==='hint'){r.assisted=true;redraw();return;}
    if(g.mode!=='sentence'&&!taskOpened){taskOpened=true;showClue=true;feedback='先听听小伙伴要做什么，再帮他完成任务。';api.render();api.speak(english(g,m,r));return;}
    if(key==='clear'){chosen=[];feedback='';api.render();return;}
    if(g.mode==='sentence'&&key==='tile'&&g.bank.includes(value)&&chosen.length<m.words.length&&!chosen.includes(value)){chosen.push(value);feedback='';api.render();return;}
    if(g.mode==='food'&&key==='food'&&Object.hasOwn(campusFood,value)){chosen=chosen.includes(value)?chosen.filter(w=>w!==value):chosen.concat(value);feedback='';api.render();return;}
    if(g.mode==='clock'&&key==='hour'&&['1','-1'].includes(value)){hour=(hour+11+Number(value))%12+1;feedback='';api.render();return;}
    if(g.mode==='clock'&&key==='minute'){minute=minute?0:30;feedback='';api.render();return;}
    let correct;
    if(g.mode==='pick'&&kind==='campus'&&el.dataset.stageTarget!==undefined)correct=campusPlaces[Number(el.dataset.stageTarget)]===m.cue;
    else if(g.mode==='pick'&&key==='pick')correct=value===m.cue;
    else if(g.mode==='owner'&&key==='pick')correct=value===m.owner;
    else if(g.mode==='clock'&&key==='submit')correct=hour===m.hour&&minute===m.minute;
    else if(g.mode==='sentence'&&key==='submit'&&chosen.length===m.words.length)correct=chosen.every((w,i)=>w===m.words[i]);
    else if(g.mode==='food'&&key==='submit'&&chosen.length)correct=chosen.length===m.food.length&&m.food.every(w=>chosen.includes(w));
    else return;
    if(correct){r.solved=true;api.stopSpeech();}
    else{
      r.assisted=true;
      feedback={pick:'画面和线索还没对上，再听一遍。',owner:'这件失物的主人还在等，再听听名字和物品的关系。',clock:'再听听时间，看看长针和短针各指向哪里。',sentence:'词块和画面还没对上，再排一次。',food:'餐盘和同学的要求还没对上，可以增减食物。'}[g.mode];
      if(g.mode==='sentence')chosen=[];
    }
    redraw();
  });
  return {page};
}
