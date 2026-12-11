const integer = (min,max) => min + Math.floor(Math.random()*(max-min+1));
export function shuffled(items) {
  const copy = [...items];
  for (let i=copy.length-1;i>0;i--) {
    const j=integer(0,i);
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
function question(text,answer,unit,hint,solution,extras={}) {
  return {text,answer:String(answer),unit,hint,solution,...extras};
}
function digits(type) {
  const top=integer(12,98), low=integer(11,97), tail=integer(1000,9999);
  const number=top*10000+low;
  if(type===0)return question('一个数由 '+top+' 个万和 '+low+' 个一组成。写出这个数。',number,'','画出万级、个级，每一级各有四个数位。',top+' 个万是 '+top*10000+'，加上 '+low+'，得到 '+number+'。个级要补足四位。');
  if(type===1)return question('把 '+(top*10000+tail)+' 四舍五入到万位，约是多少万？',top+(tail>=5000?1:0),'万','只看万位右边紧挨着的千位。','千位是 '+Math.floor(tail/1000)+'，'+(tail>=5000?'达到 5，万位进 1。':'小于 5，万位保持不变。')+'约是 '+(top+(tail>=5000?1:0))+' 万。');
  if(type===2)return question('图书馆藏书 '+(top*10000)+' 册，正好是多少万册？',top,'万册','把 10000 册看作一组。',top*10000+' ÷ 10000 = '+top+'。这是准确的改写。');
  const n=top*100000000+low*10000+tail;
  return question('在 '+n+' 中，万级上的四个数字表示多少个万？',low,'个万','从右往左，每四位分一级。','分级为 '+top+' | '+String(low).padStart(4,'0')+' | '+tail+'。中间一级表示 '+low+' 个万。');
}
function angles(type) {
  const a=integer(2,16)*5;
  if(type===0)return question('一条直线上的两个相邻角合成一个平角。一个是 '+a+'°，另一个是多少度？',180-a,'°','一个平角等于两个直角。','平角为 180°，另一个角是 180° − '+a+'° = '+(180-a)+'°。');
  if(type===1)return question('读图。以向右的水平射线为起始边，这个角是多少度？',a,'°','从右边的 0° 开始数，每一小格是 5°。','从 0° 转过 '+a/5+' 小格，共 '+a/5+' × 5° = '+a+'°。',{diagram:{kind:'angle',angle:a}});
  if(type===2){const b=integer(92,178);return question('一个角是 '+b+'°。它属于哪一类角？','钝角','','先跟 90° 比，再跟 180° 比。','90° < '+b+'° < 180°，所以是钝角。',{options:shuffled(['直角','锐角','钝角','平角'])})}
  return question('一个直角被分成两个角，其中一个是 '+a+'°，另一个是多少度？',90-a,'°','两个小角的和是 90°。','用 90° − '+a+'° = '+(90-a)+'°，加回去正好是直角。');
}
function multiply(type){
  const a=integer(104,386),tens=integer(2,5)*10,ones=integer(2,8),b=tens+ones;
  if(type===0)return question('计算 '+a+' × '+b+'。',a*b,'','把 '+b+' 拆成 '+tens+' 和 '+ones+'。',a+' × '+ones+' = '+a*ones+'，'+a+' × '+tens+' = '+a*tens+'。两个积相加得 '+a*b+'。');
  if(type===1)return question('每套积木有 '+a+' 块，学校采购 '+tens+' 套，一共有多少块？',a*tens,'块','先求 '+a+' 乘 '+tens/10+'，再扩大到 10 倍。',a+' × '+tens/10+' = '+a*tens/10+'，再乘 10 得 '+a*tens+' 块。');
  if(type===2)return question('已知 '+a+' × '+ones+' = '+a*ones+'。那么 '+a+' × '+ones*10+' 等于多少？',a*ones*10,'','一个因数保持不变，另一个因数扩大了几倍？','第二个因数变为原来的 10 倍，积也是原来的 10 倍，等于 '+a*ones*10+'。');
  return question('小林算 '+a+' × '+b+' 时只算了 '+a+' × '+ones+'。还应该加上多少？',a*tens,'','十位上的数字表示几十。','漏掉了 '+a+' × '+tens+'，所以还要加 '+a*tens+'。');
}
function models(type){
  const price=integer(13,47),count=integer(11,23),extra=integer(35,95);
  if(type===0)return question('每盒彩笔 '+price+' 元。买 '+count+' 盒，结账时共减 '+extra+' 元。实付多少元？',price*count-extra,'元','先用单价和数量求原价，再扣掉一次优惠。','原价 '+price+' × '+count+' = '+price*count+' 元，实付 '+price*count+' − '+extra+' = '+(price*count-extra)+' 元。');
  if(type===1){const h=integer(2,6);return question('一辆客车每小时行 '+extra+' 千米，从上午 8 时到 '+(8+h)+' 时，一直按这个速度行驶。共行多少千米？',extra*h,'千米','先算经历的时间，再用速度乘时间。','行驶 '+(8+h)+' − 8 = '+h+' 小时。路程是 '+extra+' × '+h+' = '+extra*h+' 千米。')}
  if(type===2)return question('两班共收集 '+(price+extra)+' 枚邮票，一班收集 '+extra+' 枚。二班收集多少枚？',price,'枚','两部分相加等于总数，已知总数和其中一部分。','总数减去一班的枚数，'+(price+extra)+' − '+extra+' = '+price+' 枚。');
  const second=count-4,total=count+second;
  return question('学校先买 '+count+' 本同价笔记本，又买 '+second+' 本。每本 '+price+' 元，共花多少元？',total*price,'元','把两次的本数合起来，再乘每本的价格。','共买 '+count+' + '+second+' = '+total+' 本。总价为 '+total+' × '+price+' = '+total*price+' 元。');
}
function shapes(type){
  const a=integer(7,23),b=integer(3,6);
  if(type===0)return question('一个平行四边形两条相邻的边分别长 '+a+' 厘米和 '+b+' 厘米。周长是多少厘米？',2*(a+b),'厘米','平行四边形的对边长度相等。','两组对边各有两条，周长是（'+a+' + '+b+'）× 2 = '+2*(a+b)+' 厘米。');
  if(type===1)return question('一块梯形纸板的四条边长分别是 '+a+'、'+(a+2)+'、'+b+'、'+b+' 厘米。围一圈要多长的彩带？',2*a+2+2*b,'厘米','周长要数到四条边，每条边只数一次。','把四条边相加，'+a+' + '+(a+2)+' + '+b+' + '+b+' = '+(2*a+2+2*b)+' 厘米。');
  if(type===2)return question('一个四边形只有一组对边平行。它是什么图形？','梯形','','找出有几组对边互相平行。','只有一组对边平行的四边形叫作梯形。',{options:shuffled(['梯形','长方形','正方形','平行四边形'])});
  return question('平行四边形的周长是 '+2*(a+b)+' 厘米，其中一边长 '+a+' 厘米。与它相邻的边长多少厘米？',b,'厘米','周长的一半就是两条相邻边的长度和。',2*(a+b)+' ÷ 2 = '+(a+b)+' 厘米，再减 '+a+' 厘米，得 '+b+' 厘米。');
}
function charts(type){
  const values=shuffled([integer(2,5)*2,integer(6,8)*2,integer(9,12)*2,integer(13,16)*2]);
  const labels=['一班','二班','三班','四班'], info={diagram:{kind:'bars',values,labels}};
  const intro='四年级各班参加跳绳活动的人数见图。';
  if(type===0)return question(intro+'三班有多少人参加？',values[2],'人','从三班的条形顶端向左读数。','每格 4 人。三班的条形对应 '+values[2]+' 人。',info);
  if(type===1)return question(intro+'参加人数最多的班比最少的班多几人？',Math.max(...values)-Math.min(...values),'人','找到最高和最低的条形，再相减。',Math.max(...values)+' − '+Math.min(...values)+' = '+(Math.max(...values)-Math.min(...values))+' 人。',info);
  if(type===2)return question(intro+'一班和四班共有几人参加？',values[0]+values[3],'人','分别读出一班、四班的数据。',values[0]+' + '+values[3]+' = '+(values[0]+values[3])+' 人。',info);
  const next=values.map(n=>n+2*integer(1,2));
  return question('看两周跳绳人数的复式条形统计图。二班第二周比第一周多几人？',next[1]-values[1],'人','先找二班，对照图例读出两根条形对应的人数。','二班第一周 '+values[1]+' 人，第二周 '+next[1]+' 人，相差 '+next[1]+' − '+values[1]+' = '+(next[1]-values[1])+' 人。',{diagram:{kind:'bars',values,labels,next}});
}
function route(type){
  const east=integer(3,9),north=integer(2,6),scale=integer(2,9)*10;
  if(type===0)return question('地图上每格代表 '+scale+' 米。从起点向东 '+east+' 格，再向北 '+north+' 格。一共走了多少米？',(east+north)*scale,'米','先数沿路线走了几格。','沿路线共走 '+east+' + '+north+' = '+(east+north)+' 格，再乘 '+scale+' 得 '+(east+north)*scale+' 米。');
  if(type===1)return question('从图书馆向东走 '+east+' 格到花坛，再向北走 '+north+' 格到亭子。沿原路返回，第一段朝哪个方向？','南','','沿原路返回要先倒着走最后一段。','从花坛到亭子向北走，返回花坛应向南走。',{options:shuffled(['东','西','南','北'])});
  if(type===2)return question('寻宝路线全长 '+east*scale+' 米，地图上正好 '+east+' 格。每格代表多少米？',scale,'米','总长度平均分给每一格。',east*scale+' ÷ '+east+' = '+scale+' 米。');
  return question('小乐向东走 '+(east+north)+' 格，再向西走 '+north+' 格。现在距离起点有多少格？',east,'格','向东和向西是相反方向。','向西返回了 '+north+' 格，还在起点东侧 '+(east+north)+' − '+north+' = '+east+' 格处。');
}
function animals(type){
  const rabbits=integer(2,14),chickens=integer(3,16),heads=rabbits+chickens,feet=4*rabbits+2*chickens;
  if(type===0||type===1)return question('鸡和兔共有 '+heads+' 个头、'+feet+' 只脚。'+(type===0?'兔':'鸡')+'有几只？',type===0?rabbits:chickens,'只','先假设全是鸡。每把一只鸡换成兔，脚就多 2 只。','假设全是鸡，共有 '+2*heads+' 只脚。比实际少 '+2*rabbits+' 只脚，所以有 '+2*rabbits+' ÷ 2 = '+rabbits+' 只兔，鸡有 '+heads+' − '+rabbits+' = '+chickens+' 只。');
  if(type===2)return question('笼子里有 '+rabbits+' 只兔和 '+chickens+' 只鸡，一共有多少只脚？',feet,'只脚','兔有 4 只脚，鸡有 2 只脚。',rabbits+' × 4 + '+chickens+' × 2 = '+feet+' 只脚。');
  return question('车棚里有自行车和三轮车共 '+heads+' 辆，车轮共有 '+(heads*2+rabbits)+' 个。三轮车有几辆？',rabbits,'辆','先把每辆车都看作两轮车。','假设全是自行车，有 '+2*heads+' 个轮子。每辆三轮车多 1 个轮子，所以有 '+(heads*2+rabbits)+' − '+2*heads+' = '+rabbits+' 辆三轮车。');
}
const factories={digits,angles,multiply,models,shapes,charts,route,animals};
export function makeSet(ids,count) {
  const topics=shuffled(ids);
  const variants=Object.fromEntries(topics.map(id=>[id,shuffled([0,1,2,3])]));
  const seen=new Set(), result=[];
  for(let i=0;i<count;i++){
    const id=topics[i%topics.length];
    let problem;
    for(let attempt=0;attempt<40;attempt++){
      const type=variants[id][(Math.floor(i/topics.length)+attempt)%4];
      problem=factories[id](type);
      const key=problem.text+JSON.stringify(problem.diagram||'');
      if(!seen.has(key)){seen.add(key);break}
    }
    result.push({...problem,topic:id});
  }
  return result;
}
