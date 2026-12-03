// Positions use a 960 by 540 stage. Every shot is a pure function of audio time.
const reelUrls={room:'./act-room.webp',set:'./act-sets.webp',w:'./act-walk.webp',e:'./act-emotion.webp',m:'./act-morning.webp',s:'./act-sport.webp',b:'./act-school.webp',n:'./act-nature.webp',old:'./mission-sets.webp',p:'./film-props.webp',c:'./film-cast.webp'};
const reelCache=new Map();
function reelImage(key){
 if(!reelCache.has(key))reelCache.set(key,new Promise((ok,fail)=>{
  const img=new Image();img.onload=()=>ok(img);img.onerror=fail;img.src=reelUrls[key];
 }));
 return reelCache.get(key);
}
// Remove faint matte around individual felt puppets, retaining the main connected silhouette.
const reelCells=new Map();
function reelCell(key,id,img){
 const tag=key+id;if(reelCells.has(tag))return reelCells.get(tag);
 const cols=key==='p'?5:4,size=Math.floor(img.width/cols);
 const tile=document.createElement('canvas');tile.width=tile.height=size;
 const ctx=tile.getContext('2d');ctx.drawImage(img,-Math.round(id%cols*img.width/cols),-Math.round(Math.floor(id/cols)*img.height/cols));
 const pixels=ctx.getImageData(0,0,size,size),rgba=pixels.data;
 const labels=new Int32Array(size*size),queue=new Int32Array(labels.length);
 let largest=0,keep=0,label=0;
 for(let i=0;i<labels.length;i++){
  if(labels[i]||rgba[4*i+3]<148)continue;
  let head=0,end=1;queue[0]=i;labels[i]=++label;
  while(head<end){
   const a=queue[head++];
   for(const v of [a-size,a+size,a-1,a+1]){
    if(v<0||v>=labels.length||labels[v]||rgba[v*4+3]<148||Math.abs(v%size-a%size)>1)continue;
    labels[v]=label;queue[end++]=v;
   }
  }
  if(end>largest){largest=end;keep=label}
 }
 let x=size,y=size,r=0,b=0;
 for(let i=0;i<labels.length;i++){
  if(labels[i]!==keep){rgba[4*i+3]=0;continue}
  const a=i%size,h=Math.floor(i/size);x=Math.min(x,a);r=Math.max(r,a);y=Math.min(y,h);b=Math.max(b,h);
 }
 ctx.putImageData(pixels,0,0);
 const cell=[tile,x,y,r-x+1,b-y+1];reelCells.set(tag,cell);return cell;
}
export function reelPlayer(canvas,m,redraw,onError){
 const g=canvas.getContext('2d'),imgs={};
 const needed=['room','set','old','p','c','e','w',...(['','b','mb','b','n','s','n','mb','b','b','bs'][m.id])];
 Promise.all(needed.map(async k=>{imgs[k]=await reelImage(k)})).then(redraw,onError);
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const mix=(a,b,u)=>a+(b-a)*u,pi=Math.PI;
 function bg(k,id,zoom=1,pan=0){
  const img=imgs[k],w=img.width/2,h=img.height/(k==='old'?5:k==='room'?2:4);
  const sw=(w-6)/zoom,sh=(h-6)/zoom;
  g.drawImage(img,id%2*w+(w-sw)*(.5+pan*.46),Math.floor(id/2)*h+(h-sh)/2,sw,sh,0,0,960,540);
 }
 function sprite(k,id,x,y,h,flip=false,angle=0,shadow=false){
  const cell=reelCell(k,id,imgs[k]),w=h*cell[3]/cell[4];
  if(shadow){g.fillStyle='#38201738';g.beginPath();g.ellipse(x,y-2,w*.4,12,0,0,2*pi);g.fill()}
  g.save();g.translate(x,y-h/2);g.rotate(angle);g.scale(flip?-1:1,1);
  g.drawImage(...cell,-w/2,-h/2,w,h);g.restore();
 }
 function stroke(points,color,width){
  g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.stroke();
 }
 function mark(str,x,y,color='#ffe473',size=58){
  g.save();g.font='900 '+size+'px system-ui';g.textAlign='center';g.lineWidth=9;g.strokeStyle='#442b36';g.strokeText(str,x,y);g.fillStyle=color;g.fillText(str,x,y);g.restore();
 }
 function stars(x,y,u){
  for(let i=0;i<8;i++){const a=i*pi/4,r=38+u*119;mark('✦',x+r*Math.cos(a),y+r*Math.sin(a),'#ffdf58',Math.max(5,32*(1-u)))}
 }
 return (j,t,span,reduced)=>{
  if(needed.some(k=>!imgs[k]))return;
  const l=m.lines[j],dt=reduced?span*.5:Math.max(0,t-l.at),u=clamp(dt/span),time=l.at+dt;
  const v=ease(u*1.4),beat=Math.sin(time*5),step=Math.floor(dt*7)%4,hop=Math.abs(Math.sin(dt*7));
  const talk=l.mouth[Math.floor((dt-l.lead)*10)]==='1',sway=2.4*beat;
  const actor=(k,id,x,flip=false,h=395,y=508,angle=0)=>sprite(k,id,x,y,h,flip,angle,true);
  const walk=(a,x,flip=false,h=386)=>actor('w',4*a+step,x,flip,h,510-9*hop);
  const feel=(a,p,x,flip=false,h=395,y=508)=>actor('e',4*a+p,x,flip,h+sway,y,p===3?.05*beat:0);
  const prop=(p,x,y,h,r=0)=>sprite('p',p,x,y,h,false,r);
  const close=(a,flip=false,happy=false)=>{
   const pose=happy&&u>.65?3:talk?1:0;
   sprite('c',4*a+pose,flip?680:280,565,493+12*v,flip,.018*beat);
  };
  const focus=(k,id)=>bg(k,id,1.04+.09*v,(l.side?1:-1)*(.8-v));
  const enter=(a,x,flip=false)=>{
   if(u<.61)walk(a,mix(flip?1080:-120,x,ease(u*1.6)),flip);
   else feel(a,m.id===7?0:2,x,flip);
  };
  const ball=(x,y,r=0)=>prop(12,x,y+41,82,r);
  function court(a,shoot){
   const base=a===2?4:8;
   // Hoop and net, with the ball crossing the rim at 78% of the shot.
   stroke([[875,514],[875,92]],'#285478',15);
   g.fillStyle='#fff7df';g.fillRect(842,48,42,143);
   for(let i=0;i<6;i++)stroke([[698+i*27,178],[732+i*14,243]],'#fff9dc',4);
   stroke([[698,177],[843,177]],'#e34e22',12);
   if(!shoot){
    const bounce=Math.abs(Math.sin((u-.2)*pi/.3));
    actor('s',base,295,false,370+16*bounce);
    ball(426,465-175*bounce,time*4);return;
   }
   const q=clamp((u-.32)/.46),fall=clamp((u-.78)/.15);
   const jump=Math.sin(pi*clamp((u-.17)/.43));
   actor('s',base+(u<.17?1:u<.32?2:3),263,false,365,510-60*jump);
   const x=mix(370,770,q),y=mix(292,112,ease(u/.32))+65*q-360*q*(1-q);
   ball(x+38*fall,Math.max(46,y)+288*fall*fall-74*clamp((u-.93)/.07),q*7);
   if(u>.78)stars(770,179,clamp((u-.78)*5));
  }
  g.clearRect(0,0,960,540);
  // Reframe reaction shots around the listener or the action, not the subtitle.
  const shots={1:{3:710,8:245,9:700},2:{1:647,4:631,6:245},3:{0:235,1:720,9:510},4:{4:550,7:540},5:{7:245,8:690,10:480},6:{1:615,9:630},7:{4:715,7:629},8:{2:710,3:221,4:693,5:218,6:707,7:690,8:213},9:{3:440},10:{0:475}};
  const target=shots[m.id]?.[j];
  g.save();
  if(target){const z=1.09+.21*v;g.translate((1-z)*target,(1-z)*239);g.scale(z,z)}
  switch(m.id){
   case 1:
    if(j<2){focus('old',0);actor('b',13,720,true,446);if(!j)enter(0,305);else close(0,false,true)}
    else if(j<4){focus('set',0);if(j===2)feel(3,2,198,false,441);else{feel(0,0,720,true,425);mark('!',554,145)}}
    else if(j<6){bg('set',1,1.14,2*u-1);if(j===4){feel(3,2,185);walk(0,470+230*u,false,345)}else walk(0,mix(50,1030,u),false,345)}
    else if(j<10){focus('set',5);actor('b',j===8?12:13,224,false,435);if(j===6)enter(0,709,true);else if(j===7)actor('b',1,700,true,400);else feel(0,j===8?0:1,705,true);if(j===8)mark('Shh…',461,115,'#fff')}
    else{focus('room',0);if(j===10){close(3);prop(3,715,375,215)}else walk(0,mix(110,995,u),false,390)}
    break;
   case 2:
    if(j<8){
     focus('room',2);
     const pose=[0,u<.5?1:2,1,u<.45?2:0,u<.15?0:3,3,3,4][j];
     actor('m',j<4?(j===2?9:8):j===4||j===7?12:13,196,false,395);
     actor('m',pose,661,true,pose===0?235+sway:335,449-(j===4?55*Math.sin(pi*clamp((u-.15)*3)):0));
     if(j===1||j>=6)mark(j===1?'7:00':'7:30',480,95,'#fff2a0',63);
     if(j===4){prop(4,433+7*Math.sin(dt*42),247,111,.15*beat);mark('!',809,116)}
     if(pose===0)mark('z Z',760,192-18*u,'#f3fcff',41);
    }else if(j===8){bg('set',2,1.12,1-2*u);actor('m',14,162);if(u<.75)actor('m',5+step%2,mix(1080,594,u/.75),true,365,512-hop*16);else actor('m',7,594,true)}
    else{focus('set',6);actor('m',15,205,false,427);actor('b',15,555+440*(j===10?u:0),true,370,506-hop*5)}
    break;
   case 3:
    focus('room',0);
    if(j<2){actor('b',7,238,false,374+sway);actor('b',8,720,true,377-sway)}
    else if(j===2){walk(1,120+480*u);walk(2,388+480*u)}
    else if(j<5){close(l.side?2:1,!!l.side);prop(6,l.side?265:693,401,235+15*v)}
    else if(j<7){bg('room',3,1+.14*v);close(l.side?2:1,!!l.side,true)}
    else if(j===7){feel(1,0,180);actor('b',9,mix(1100,710,v),true,378);mark('?',478,170)}
    else{actor('b',j===9&&u>.26?10:9,504,false,462+sway);if(j===8)stars(655,295,v)}
    break;
   case 4:{
    bg('set',4,1.1+.12*v,.7-1.4*u);
    if(j<2)actor('n',j===0?step:3,615-150*u,true,269,419-hop*6);
    else if(j<4){actor('n',4,900-92*v,true,151,420);mark('?',578,201)}
    else if(j<6){const q=clamp(u*1.6);actor('n',j===4?4+Math.min(3,Math.floor(q*4)):7,j===4?850-372*q:478,true,191,415-135*Math.sin(pi*q)*(j===4?1:0))}
    else if(j<9)actor('n',8+Math.floor(dt*2)%2,539,false,256,423);
    else sprite('n',step<2?10:11,540+100*beat,372+43*hop,237,false,step<2?.22*beat:dt*4);
    sprite(j===2||j===3?'n':'e',j===2||j===3?15:l.side*4+(j===4?0:2),116,635,388);
    break;}
   case 5:
    bg('set',7,1.04);
    if(j<2){const q=clamp((u-.13)/.55);actor('s',j?14:q===0?0:q<.33?1:q<1?2:3,271,false,319,508-160*4*q*(1-q));actor('s',15,726,true,359+sway)}
    else if([3,4,9].includes(j))court(j===9?2:0,j!==3);
    else if(j===10){actor('s',14,315,false,382,505-hop*54);actor('s',15,682,true);stars(490,164,v)}
    else if(j===2||j===6){close(j===2?2:0,j===6);ball(j===2?663:302,353,time*.4)}
    else{actor('s',j===7?12:j===5?14:5,239);actor('s',j===8?13:15,730,true);if(j===7)ball(366,465-140*Math.abs(Math.sin((u-.2)*pi/.3)));else ball(j===8?mix(619,350,v):373,j===8?304+100*Math.sin(v*pi):299,v*3)}
    break;
   case 6:
    bg('old',5,1.18,2*u-1);
    if(j<2){feel(1,2,215);for(let i=0;i<3;i++)prop(13,510+126*i,470-i*20,147+i*16,.08*beat)}
    else if(j<8){if(j===3||j===7)close(0);else actor('n',15,174,false,338);for(let i=0;i<2;i++)sprite('n',12+(step+i)%2,422+175*i+145*u,220+48*Math.sin(time*3+i),89);if(j===7)mark('?',355,170)}
    else{actor('n',14,213);for(let i=0;i<2;i++){const x=565+i*220+44*beat,y=176+41*Math.sin(time*2+i);stroke([[325,342],[x-31,y-38]],'#fff9ce',2);prop(15,x,y+62,171,.17*beat)}}
    break;
   case 7:
    focus('room',1);
    if(j<3){if(j===0)feel(1,0,226);else close(1);prop(16,569,j===0?mix(462,309,v):309,182,.09*beat);mark('?',740,152)}
    else if(j<7){if(j===3)enter(2,746,true);else feel(2,j===4?0:3,746,true);feel(1,2,226);prop(16,j<5?370:j===5?mix(370,613,v):613,320-35*Math.sin(pi*v),115)}
    else if(j<9){actor('b',11,630,true,404);feel(1,2,208);if(j===8)stroke([[616,412],[616+95*ease((u-.46)*8),412]],'#ffda64',6)}
    else{actor('m',11,220);if(j===9)close(2,true,true);else walk(2,643+411*u)}
    break;
   case 8:
    focus('set',5);
    if(j===9){actor('b',6,225);actor('b',0,704,true);stars(465,172,v);break}
    actor('b',j===3?4:j===5||j===8?5:6,213,false,394+sway);
    if(j===6||((j===5||j===8)&&u>.58))feel(0,1,712,true);else actor('b',[0,0,1,0,2,2,0,3,3,0][j],709,true,404,508-(j===2?hop*22:0),j===2?.08*beat:0);
    if(j===3)mark('Shh…',472,146,'#fff');
    if((j===5||j===8)&&u<.65)mark('!',520,154);
    break;
   case 9:{
    const room=j<3?6:j<5?8:j<7?2:3;
    bg(room===8?'old':'set',room===8?8:room,1.13,2*u-1);
    if([1,5,7].includes(j)){walk(0,345+519*u);walk(1,39+497*u)}
    else if(j===0)enter(0,310);
    else if([2,4,6,8,9,10].includes(j))close(j===9?0:1,j!==9,j!==8);
    else{feel(0,2,145,false,340);feel(1,j===8?2:0,829,true,337)}
    break;}
   case 10:
    if(j>=9){bg('set',7);court(0,j===10);break}
    focus('old',8);
    if(j===0)actor('b',14,475,false,454);
    else{
     const x=l.side?275:686;
     g.save();g.translate(x,252);g.rotate(-.055+.04*v);g.fillStyle='#ffedc0';g.fillRect(-165,-197,330,412);g.fillStyle='#cadfee';g.fillRect(-146,-178,292,337);sprite('p',j<5?23:24,0,159,322);g.restore();
     close(l.side?0:1,!!l.side);
    }
    break;
  }
  g.restore();
 };
}
