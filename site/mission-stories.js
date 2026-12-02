// The first option in each authored set is the key. Display order is shuffled separately.
export const MISSION_STORIES = [
  {
    title:'把书送到哪儿', setting:'你和小芽给新同学带路。',
    heard:['小芽正在介绍哪里？',['图书馆','美术室','音乐室'],'听地点词 library。'],
    line:'I have a book for May. She is reading. Tom is on the playground. Where can I find May?',
    reply:['In the library.','On the playground.','In the music room.'], hint:'留意谁在读书，谁在操场。', 
    follow:'Here is May! She wants to sing after school. Where shall we go next?',
    action:['To the music room.','To the art room.','To the library.'], clue:'sing 是唱歌，想想在哪间教室唱歌。', end:'你把书交给了 May，又带她找到了音乐室。',
    fill:['May and I are at school. This is ___ library.（用“我们的”填空）','our','our 表示“我们的”，后面接名词。']
  },{
    title:'赶上早餐', setting:'你要和小芽一起安排早晨的活动。',
    heard:['听小芽说，七点钟她做什么？',['起床','吃午饭','上床睡觉'],'get up 是起床。'],
    line:'I get up at seven. Breakfast is at half past seven. It is seven now. Is it time for breakfast?',
    reply:['Not yet.','Yes, it is.','It is time for bed.'],hint:'比较现在的时间和吃早餐的时间。',
    follow:'It is half past seven now. Which meal shall we have?',
    action:['Breakfast.','Lunch.','Dinner.'],clue:'现在是早晨七点半。', end:'你们准时吃上了早餐。',
    fill:['Breakfast is at 7:30. It is half ___ seven.','past','half past seven 表示七点半。']
  },{
    title:'送对两份午餐',setting:'你在食堂帮小芽给两个同学配餐。',
    heard:['小芽想吃哪一种食物？',['米饭','鱼','面条'],'分清 like 和 don’t like 后面的食物。'],
    line:'I like rice and fish. May likes rice too, but she does not like fish. What can we both eat?',
    reply:['Rice.','Fish.','Noodles.'],hint:'both 表示两个人都，找两份餐里都有的食物。',
    follow:'I have my rice. May has her rice too. Who would like the fish?',
    action:['You would.','May would.','Both of you would.'],clue:'现在是你对小芽说话。谁说过自己喜欢鱼？',end:'两个人都拿到了喜欢的午餐。',
    fill:['May 问你是否喜欢面条。补全问句：___ you like noodles?','Do','询问对方是否喜欢某物，用 Do you like …?']
  },{
    title:'寻找动物朋友',setting:'你和小芽给动物园的照片配解说。',
    heard:['听指令，小芽让你看谁？',['熊猫','老虎','大象'],'panda 是熊猫。'],
    line:'One animal is black and white. Another is big and has a long nose. Which animal has the long nose?',
    reply:['The elephant.','The panda.','The tiger.'],hint:'先把两只动物的线索分开。',
    follow:'Now look at the black and white animal. What shall we write under its photo?',
    action:['A panda.','An elephant.','A lion.'],clue:'这次问的是另一只动物，颜色是黑白相间。',end:'两张动物照片都贴对了解说。',
    fill:['Look ___ the elephant.（在空格处填一个词）','at','look at 后面可以接要看的动物。']
  },{
    title:'组一支运动队',setting:'小芽需要你帮忙分配运动员。',
    heard:['小芽说自己会什么？',['游泳','飞行','打篮球'],'can 表示会，can’t 表示不会。'],
    line:'May can swim, but she cannot run fast. Tom can run fast. Who can help us in the running race?',
    reply:['Tom can.','May can.','Both can run fast.'],hint:'这一次要选跑得快的同学。',
    follow:'Tom is on the running team. May wants to join a team too. Which team is right for her?',
    action:['The swimming team.','The running team.','The football team.'],clue:'注意 May 能做的运动。',end:'两位同学都找到了适合自己的项目。',
    fill:['把括号里的词变成正确形式：May can ___ (swimming) well.','swim','can 后面接动词原形。']
  },{
    title:'给郊游照片配音',setting:'你是摄影师，小芽帮你记录近处和远处的景物。',
    heard:['小芽说远处是什么？',['树','花','蜜蜂'],'those 指距离较远的多个事物。'],
    line:'Look! These are flowers by my feet. Those are birds in a tall tree. What are those?',
    reply:['They are birds.','They are flowers.','It is a bird.'],hint:'those 指远处，回答时还要注意数量。',
    follow:'Let us take a photo of the flowers by my feet. What can I say?',
    action:['These are flowers.','Those are birds.','This is a flower.'],clue:'花就在脚边，而且有好几朵。',end:'你给近景和远景配上了正确的英文。',
    fill:['Look over there! ___ are trees.（用 those 或 these）','Those','over there 告诉你树在远处。']
  },{
    title:'还给真正的失主',setting:'小芽在失物招领台等你一起核对物品。',
    heard:['小芽在问的是什么？',['手表的主人','现在几点','手表的颜色'],'whose 问的是“谁的”。'],
    line:'May has a red cap. Tom has a red watch. Here is a red watch. Whose is it?',
    reply:["It is Tom’s.","It is May’s.","It is a cap."],hint:'颜色一样，物品不同。先确认物品，再找主人。',
    follow:'Tom has his watch now. Here comes May. What will you give her?',
    action:['The red cap.','The red watch.','The red key.'],clue:'回忆 May 自己的那件物品。',end:'两件失物都送回到了主人手里。',
    fill:['___ watch is this? It is Tom’s.（填疑问词）','Whose','问物品属于谁，用 whose。']
  },{
    title:'当一次图书管理员',setting:'你和小芽一起帮助第一次来图书馆的同学。',
    heard:['小芽希望你做哪个动作？',['坐下','吃东西','大声说话'],'sit down 是坐下。'],
    line:'Ben is reading quietly. May is eating in the library. What should we say to May?',
    reply:["Don’t eat here, please.","Don’t read here, please.","Don’t sit down, please."],hint:'找出 May 的动作，再选对应的提醒。',
    follow:'May puts her food away. Ben wants to read. Where can we talk loudly?',
    action:['Outside the library.','Next to Ben.','At the reading table.'],clue:'Ben 还在安静地看书。',end:'小芽带朋友到室外聊天，Ben 能安心看书了。',
    fill:['补全提醒：Don’t ___ on the desk.（写字）','write','Don’t 后面接动词原形 write。']
  },{
    title:'带客人找房间',setting:'你是家里的小主人，小芽来帮你招待客人。',
    heard:['录音中介绍的是家里的哪个房间？',['卧室','厨房','浴室'],'bedroom 是卧室，注意后半句。'],
    line:'My dad is in the kitchen. My sister is reading on her bed. Where shall we take this book for my sister?',
    reply:['To the bedroom.','To the kitchen.','To the bathroom.'],hint:'书给妹妹，要看妹妹在哪里。',
    follow:'She has her book. Dad needs the rice. Where shall we go now?',
    action:['To the kitchen.','To the bedroom.','To the living room.'],clue:'现在要找爸爸。',end:'书和米都送到了需要它们的人手里。',
    fill:['There ___ a bed in my room.（用 is 或 are）','is','a bed 是单数，用 There is。']
  },{
    title:'职业日找搭档',setting:'小芽在职业日展台等你帮忙介绍两位嘉宾。',
    heard:['录音里的男性从事什么工作？',['教师','医生','护士'],'听问句后的回答 He is a teacher。'],
    line:'My mother helps sick people. My father teaches English. Who can help us with an English lesson?',
    reply:['Your father.','Your mother.','Both teach English.'],hint:'找出 teaches English 对应的人。',
    follow:'Good! Mum is a doctor. Which bag shall we take to her?',
    action:['The bag for a doctor.','The bag for a teacher.','The bag for a writer.'],clue:'这次要帮的是妈妈。',end:'你帮老师和医生找到了各自的展台用品。',
    fill:['She is ___ astronaut.（填 a 或 an）','an','astronaut 以元音音素开头，用 an。']
  }
];

export function missionQuestions(unit) {
  const s=MISSION_STORIES[unit.id-1];
  const base={unitId:unit.id};
  return [
    {...base,id:'mission-hear-'+unit.id,type:'listening',audio:unit.grammar[0].example,prompt:s.heard[0],choices:s.heard[1],answer:s.heard[1][0],why:s.heard[2]},
    {...base,id:'mission-read-'+unit.id,type:'choice',passage:s.line,prompt:'读小芽的话，选择你会怎样回答。',choices:s.reply,answer:s.reply[0],why:s.hint},
    {...base,id:'mission-write-'+unit.id,type:'input',prompt:s.fill[0],answer:s.fill[1],why:s.fill[2]}
  ];
}
