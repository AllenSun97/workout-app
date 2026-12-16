if('scrollRestoration' in history)history.scrollRestoration='manual';/* 返回時瀏覽器不要自己還原捲動（會讓舊頁快照跳） */
{
const $=s=>document.querySelector(s),RM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(n,c='i')=>`<svg class="${c}"><use href="#i-${n}"/></svg>`;
const M={chest:'胸',lats:'背闊肌',traps:'斜方肌',lowback:'下背',fdelt:'肩膀前束',sdelt:'肩膀中束',rdelt:'肩膀後束',biceps:'二頭肌',triceps:'三頭肌',forearm:'前臂',abs:'核心',quads:'股四頭肌',hams:'腿後肌',glutes:'臀肌',abd:'外展肌',add:'內收肌',calves:'小腿',hipflex:'髖屈肌'};
const MK=Object.keys(M);
const MC={chest:'#e3906f',fdelt:'#e3906f',sdelt:'#e3906f',triceps:'#e3906f',rdelt:'#7aa2cf',lats:'#7aa2cf',traps:'#7aa2cf',lowback:'#7aa2cf',biceps:'#7aa2cf',forearm:'#7aa2cf',abs:'#a597d6',hipflex:'#a597d6',quads:'#6fb98d',hams:'#6fb98d',glutes:'#6fb98d',abd:'#2fb36b',add:'#2fb36b',calves:'#2fb36b'};
const EQ={db:'啞鈴',bb:'槓鈴',cable:'纜繩',mach:'機械',bw:'徒手',kb:'壺鈴'};
/* 運動資料庫的部位分組：依主要肌群篩選 */
const PART={chest:['胸',['chest']],back:['背',['lats','traps','lowback']],sh:['肩',['fdelt','sdelt','rdelt']],arm:['手臂',['biceps','triceps','forearm']],glute:['臀',['glutes','abd']],leg:['腿',['quads','hams','add','calves']],core:['核心',['abs','hipflex']]};
/* 搜尋用的別名（常見簡稱、口語說法） */
const ALIAS={bench:'推胸',dbbench:'推胸',mchest:'推胸',smbench:'推胸',rdl:'rdl',dbrdl:'rdl',slrdl:'rdl',ohp:'ohp',seatrow:'划船',pushdown:'下壓',ropepd:'下壓',plank:'平板支撐',splank:'平板支撐',legpress:'腳推',hack:'深蹲',dip:'撐體',burpee:'波比',ropes:'battle rope'};
/* 名稱裡的字眼對應口語說法，例如「蹲舉」也能用「深蹲」找到 */
const SYN=[['蹲舉','深蹲'],['肩推','推舉 肩上推'],['弓步','弓箭步'],['滑輪下拉','背肌下拉 拉背'],['引體向上','拉單槓'],['臀推','hip thrust']];
const srchN=t=>String(t||'').toLowerCase().replace(/[\s\-_.'’·、，,（）()]/g,'');
const srchT=e=>srchN([e.n,e.en,musc(e),EQ[e.eq],...e.p.flatMap(m=>Object.values(PART).filter(v=>v[1].includes(m)).map(v=>v[0])),ALIAS[e.id],...SYN.filter(x=>e.n.includes(x[0])).map(x=>x[1])].join(' '));
/* [id, 中文名, English, 器材, 主要肌群, 輔助肌群, 類型 C=大型複合 c=複合 i=孤立 a=核心 s=以秒計] */
const LIB=[
['bench','槓鈴臥推','Barbell Bench Press','bb','chest','triceps fdelt','C'],['incbench','上斜槓鈴臥推','Incline Barbell Bench Press','bb','chest fdelt','triceps','C'],['dbbench','啞鈴臥推','Dumbbell Bench Press','db','chest','triceps fdelt','c'],['incdb','上斜啞鈴臥推','Incline Dumbbell Press','db','chest fdelt','triceps','c'],['dbfly','啞鈴飛鳥','Dumbbell Fly','db','chest','','i'],['cross','纜繩夾胸','Cable Crossover','cable','chest','fdelt','i'],['mchest','機械胸推','Machine Chest Press','mach','chest','triceps fdelt','c'],['pecdeck','蝴蝶機夾胸','Pec Deck','mach','chest','','i'],['pushup','伏地挺身','Push-Up','bw','chest','triceps fdelt abs','c'],['dip','雙槓撐體','Dip','bw','chest triceps','fdelt','c'],
['pullup','引體向上','Pull-Up','bw','lats','biceps forearm','C'],['chinup','反手引體向上','Chin-Up','bw','lats biceps','forearm','C'],['hpullup','對握引體向上','Hammer-Grip Pull-Up','bw','lats','biceps forearm','C'],['apull','輔助引體向上','Assisted Pull-Up','mach','lats','biceps','c'],['latwide','寬握滑輪下拉','Lat Pulldown (Wide Grip)','cable','lats','biceps','c'],['latnarrow','窄握 V 把下拉','Lat Pulldown (V-Grip)','cable','lats','biceps','c'],['latsingle','單臂滑輪下拉','Single-Arm Lat Pulldown','cable','lats','biceps','c'],['straightpd','直臂下壓','Straight-Arm Pulldown','cable','lats','','i'],['seatrow','坐姿划船','Seated Cable Row','cable','lats traps','biceps rdelt','c'],['singlerow','單臂纜繩划船','Single-Arm Cable Row','cable','lats','biceps traps rdelt','c'],['dbrow','單臂啞鈴划船','One-Arm Dumbbell Row','db','lats','biceps traps rdelt','c'],['csrow','胸靠啞鈴划船','Chest-Supported Dumbbell Row','db','lats traps','biceps rdelt','c'],['bbrow','槓鈴划船','Barbell Bent-Over Row','bb','lats traps','biceps rdelt lowback','C'],['revrow','反握槓鈴划船','Reverse-Grip Barbell Row','bb','lats','biceps traps rdelt','C'],['landrow','地雷管划船','Landmine Row','bb','lats traps','biceps rdelt','c'],['tbar','T 槓划船','T-Bar Row','bb','lats traps','biceps rdelt','C'],['highrow','機械高位划船','Machine High Row','mach','lats traps','biceps rdelt','c'],['mrow','機械划船','Machine Row','mach','lats traps','biceps rdelt forearm','c'],['invrow','反式划船','Inverted Row','bw','lats traps','biceps rdelt','c'],['renegade','叛逆者划船','Dumbbell Renegade Row','db','lats','abs triceps','c'],['pullover','啞鈴仰臥拉舉','Dumbbell Pullover','db','chest lats','triceps','i'],
['deadlift','傳統硬舉','Barbell Deadlift','bb','glutes hams lowback','traps quads forearm','C'],['trapdl','六角槓硬舉','Trap Bar Deadlift','bb','quads glutes','hams lowback traps','C'],['backext','背部伸展','Back Extension','bw','lowback','glutes hams','i'],['bbshrug','槓鈴聳肩','Barbell Shrug','bb','traps','forearm','i'],['dbshrug','啞鈴聳肩','Dumbbell Shrug','db','traps','forearm','i'],['facepull','繩索面拉','Face Pull','cable','rdelt traps','','i'],
['ohp','站姿槓鈴肩推','Barbell Overhead Press','bb','fdelt','sdelt triceps traps','C'],['dbsp','坐姿啞鈴肩推','Seated Dumbbell Shoulder Press','db','fdelt','sdelt triceps','c'],['arnold','阿諾肩推','Arnold Press','db','fdelt','sdelt triceps','c'],['msp','機械肩推','Machine Shoulder Press','mach','fdelt','sdelt triceps','c'],['lmpress','地雷管推舉','Landmine Press','bb','fdelt chest','triceps','c'],['lat','啞鈴側平舉','Dumbbell Lateral Raise','db','sdelt','','i'],['clat','纜繩側平舉','Cable Lateral Raise','cable','sdelt','','i'],['mlat','機械側平舉','Machine Lateral Raise','mach','sdelt','','i'],['front','啞鈴前平舉','Dumbbell Front Raise','db','fdelt','','i'],['revfly','反向蝴蝶機','Reverse Pec Deck','mach','rdelt','traps','i'],['rdraise','俯身反向飛鳥','Bent-Over Reverse Fly','db','rdelt','traps','i'],['crfly','纜繩反向飛鳥','Cable Rear Delt Fly','cable','rdelt','traps','i'],
['altcurl','啞鈴交替彎舉','Dumbbell Alternating Curl','db','biceps','forearm','i'],['bbcurl','槓鈴彎舉','Barbell Curl','bb','biceps','forearm','i'],['ezcurl','曲槓彎舉','EZ-Bar Curl','bb','biceps','forearm','i'],['hammer','錘式彎舉','Hammer Curl','db','biceps forearm','','i'],['inccurl','上斜啞鈴彎舉','Incline Dumbbell Curl','db','biceps','','i'],['ccurl','纜繩彎舉','Cable Curl','cable','biceps','forearm','i'],['preacher','機械牧師椅彎舉','Machine Preacher Curl','mach','biceps','','i'],['conc','集中彎舉','Concentration Curl','db','biceps','','i'],['revcurl','反握彎舉','Reverse Barbell Curl','bb','forearm','biceps','i'],
['pushdown','纜繩三頭下壓','Cable Triceps Pushdown','cable','triceps','','i'],['ropepd','繩索三頭下壓','Rope Pushdown','cable','triceps','','i'],['cohext','纜繩過頭三頭伸展','Cable Overhead Triceps Extension','cable','triceps','','i'],['ohext','啞鈴過頭三頭伸展','Overhead Dumbbell Triceps Extension','db','triceps','','i'],['skull','仰臥三頭伸展','Skull Crusher','bb','triceps','','i'],['cgbench','窄握臥推','Close-Grip Bench Press','bb','triceps','chest fdelt','C'],['benchdip','板凳撐體','Bench Dip','bw','triceps','chest fdelt','i'],
['wrist','啞鈴腕彎舉','Dumbbell Wrist Curl','db','forearm','','i'],['farmer','農夫走路','Farmer\'s Walk','db','forearm traps','abs','cs'],
['squat','槓鈴背蹲舉','Barbell Back Squat','bb','quads glutes','add lowback','C'],['fsquat','槓鈴前蹲舉','Barbell Front Squat','bb','quads','glutes add abs','C'],['smsquat','史密斯深蹲','Smith Machine Squat','mach','quads glutes','add','C'],['goblet','高腳杯深蹲','Goblet Squat','kb','quads glutes','add','c'],['legpress','腿推機','Leg Press','mach','quads glutes','add','C'],['hack','哈克深蹲','Hack Squat','mach','quads','glutes add','C'],['bss','保加利亞分腿蹲','Bulgarian Split Squat','db','quads glutes','add','c'],['lunge','啞鈴行走弓步','Dumbbell Walking Lunge','db','quads glutes','add','c'],['revlunge','後跨弓步','Dumbbell Reverse Lunge','db','glutes quads','add','c'],['stepup','啞鈴登階','Dumbbell Step-Up','db','quads glutes','add','c'],['legext','腿伸展機','Leg Extension','mach','quads','','i'],
['rdl','槓鈴羅馬尼亞硬舉','Barbell Romanian Deadlift','bb','hams glutes','lowback','C'],['dbrdl','啞鈴羅馬尼亞硬舉','Dumbbell Romanian Deadlift','db','hams glutes','lowback','c'],['slrdl','單腿羅馬尼亞硬舉','Single-Leg Romanian Deadlift','db','hams glutes','abd','c'],['gm','早安式','Good Morning','bb','hams lowback','glutes','C'],['lcurl','站姿腿彎舉','Standing Leg Curl','mach','hams','','i'],['scurl','坐姿腿彎舉','Seated Leg Curl','mach','hams','','i'],['nordic','北歐腿彎舉','Nordic Hamstring Curl','bw','hams','','i'],['thrust','槓鈴臀推','Barbell Hip Thrust','bb','glutes','hams','C'],['bridge','臀橋','Glute Bridge','bw','glutes','hams','i'],['kickback','纜繩後踢','Cable Glute Kickback','cable','glutes','hams','i'],['abdm','髖外展機','Hip Abduction Machine','mach','abd','glutes','i'],['addm','髖內收機','Hip Adduction Machine','mach','add','','i'],['calf','站姿提踵','Standing Calf Raise','mach','calves','','i'],['scalf','坐姿提踵','Seated Calf Raise','mach','calves','','i'],['swing','壺鈴擺盪','Kettlebell Swing','kb','glutes hams','lowback','c'],
['crunch','捲腹','Crunch','bw','abs','','a'],['ccrunch','纜繩捲腹','Cable Crunch','cable','abs','','a'],['hlr','懸吊抬腿','Hanging Leg Raise','bw','abs hipflex','forearm','a'],['llr','仰臥抬腿','Lying Leg Raise','bw','hipflex','abs','a'],['plank','棒式','Plank','bw','abs','','as'],['splank','側棒式','Side Plank','bw','abs','abd','as'],['pallof','帕洛夫抗旋推','Pallof Press','cable','abs','','a'],['deadbug','死蟲式','Dead Bug','bw','abs','hipflex','a'],['twist','俄羅斯轉體','Russian Twist','bw','abs','','a'],['wheel','健腹輪','Ab Wheel Rollout','bw','abs','lats','a'],['climber','登山者','Mountain Climber','bw','hipflex','abs','a'],
/* 2026-12-13 加入的常用動作（插圖同樣來自 Open Exercise Art） */
['declbench','下斜槓鈴臥推','Decline Barbell Bench Press','bb','chest','triceps fdelt','C'],['decdb','下斜啞鈴臥推','Decline Dumbbell Press','db','chest','triceps fdelt','c'],['incfly','上斜啞鈴飛鳥','Incline Dumbbell Fly','db','chest','fdelt','i'],['inccross','上斜纜繩飛鳥','Incline Cable Fly','cable','chest','fdelt','i'],['smbench','史密斯臥推','Smith Machine Bench Press','mach','chest','triceps fdelt','C'],['smincbench','史密斯上斜臥推','Smith Machine Incline Press','mach','chest fdelt','triceps','C'],['incpush','上斜伏地挺身','Incline Push-Up','bw','chest','triceps fdelt','c'],['decpush','下斜伏地挺身','Decline Push-Up','bw','chest fdelt','triceps abs','c'],['kneepush','跪姿伏地挺身','Knee Push-Up','bw','chest','triceps fdelt','c'],['widepush','寬距伏地挺身','Wide Push-Up','bw','chest','fdelt triceps','c'],['adip','輔助雙槓撐體','Assisted Dip','mach','chest triceps','fdelt','c'],
['dbbrow','雙手啞鈴俯身划船','Dumbbell Bent-Over Row','db','lats traps','biceps rdelt lowback','c'],['smrow','史密斯划船','Smith Machine Row','mach','lats traps','biceps rdelt lowback','c'],['negpull','離心引體向上','Negative Pull-Up','bw','lats','biceps forearm','c'],['hang','懸吊','Dead Hang','bw','forearm','lats','is'],['rackpull','架上拉','Rack Pull','bb','lowback glutes traps','hams forearm lats','C'],['superman','超人式','Superman','bw','lowback','glutes','i'],
['smohp','史密斯肩推','Smith Machine Shoulder Press','mach','fdelt','sdelt triceps','c'],['seatohp','坐姿槓鈴肩推','Seated Barbell Shoulder Press','bb','fdelt','sdelt triceps','C'],['pushpress','借力推','Push Press','bb','fdelt','sdelt triceps quads glutes','C'],['stdbsp','站姿啞鈴肩推','Standing Dumbbell Shoulder Press','db','fdelt','sdelt triceps abs','c'],['uprow','槓鈴直立划船','Barbell Upright Row','bb','sdelt traps','fdelt biceps','c'],['dbuprow','啞鈴直立划船','Dumbbell Upright Row','db','sdelt traps','fdelt biceps','c'],['cfront','纜繩前平舉','Cable Front Raise','cable','fdelt','','i'],['extrot','啞鈴肩外旋','Dumbbell External Rotation','db','rdelt','','i'],['pikepush','屈體伏地挺身','Pike Push-Up','bw','fdelt','triceps sdelt','c'],
['diamond','鑽石伏地挺身','Diamond Push-Up','bw','triceps chest','fdelt','c'],['dbcurl','啞鈴彎舉','Dumbbell Biceps Curl','db','biceps','forearm','i'],['bbpreacher','槓鈴牧師椅彎舉','Barbell Preacher Curl','bb','biceps','','i'],['dbpreacher','單臂啞鈴牧師椅彎舉','One-Arm Dumbbell Preacher Curl','db','biceps','','i'],['spider','蜘蛛彎舉','Spider Curl','bb','biceps','','i'],['zottman','佐特曼彎舉','Zottman Curl','db','biceps forearm','','i'],['ropehammer','繩索錘式彎舉','Rope Hammer Curl','cable','biceps forearm','','i'],['tkick','啞鈴三頭後踢','Dumbbell Triceps Kickback','db','triceps','','i'],['vbarpd','V 把三頭下壓','V-Bar Pushdown','cable','triceps','','i'],['revpd','反握三頭下壓','Reverse-Grip Pushdown','cable','triceps','','i'],['dbskull','啞鈴仰臥三頭伸展','Dumbbell Skull Crusher','db','triceps','','i'],['mtri','機械三頭伸展','Machine Triceps Extension','mach','triceps','','i'],['revwrist','反握腕彎舉','Reverse Wrist Curl','db','forearm','','i'],
['sumo','相撲硬舉','Sumo Deadlift','bb','glutes quads add','hams lowback traps forearm','C'],['dbdl','啞鈴硬舉','Dumbbell Deadlift','db','glutes hams lowback','quads traps forearm','c'],['pullthru','纜繩後拉','Cable Pull-Through','cable','glutes hams','lowback','c'],['dbsquat','啞鈴深蹲','Dumbbell Squat','db','quads glutes','add','c'],['bwsquat','徒手深蹲','Bodyweight Squat','bw','quads glutes','add','c'],['jumpsq','跳躍深蹲','Jump Squat','bw','quads glutes','calves','c'],['sumosq','啞鈴相撲深蹲','Dumbbell Sumo Squat','db','quads glutes add','','c'],['beltsq','腰帶深蹲','Belt Squat','mach','quads glutes','add','C'],['split','原地分腿蹲','Split Squat','db','quads glutes','add','c'],['bblunge','槓鈴弓步','Barbell Lunge','bb','quads glutes','add','c'],['latlunge','側弓步','Lateral Lunge','bw','quads glutes add','','c'],['curtsy','交叉後弓步','Curtsy Lunge','bw','glutes quads','abd add','c'],['sissy','西西深蹲','Sissy Squat','bw','quads','','i'],['wallsit','靠牆深蹲','Wall Sit','bw','quads','glutes','is'],['lyingcurl','俯臥腿彎舉','Lying Leg Curl','mach','hams','calves','i'],['smthrust','史密斯臀推','Smith Machine Hip Thrust','mach','glutes','hams','C'],['bbbridge','槓鈴臀橋','Barbell Glute Bridge','bb','glutes','hams','c'],['slbridge','單腿臀橋','Single-Leg Glute Bridge','bw','glutes','hams','i'],['mkick','機械臀部後踢','Machine Glute Kickback','mach','glutes','hams','i'],['donkey','驢踢','Donkey Kick','bw','glutes','hams','i'],['hydrant','消防栓式','Fire Hydrant','bw','abd glutes','','i'],['clam','蚌殼式','Clamshell','bw','abd','glutes','i'],['cabd','纜繩髖外展','Cable Hip Abduction','cable','abd','glutes','i'],['cadd','纜繩髖內收','Cable Hip Adduction','cable','add','','i'],['lpcalf','腿推機提踵','Leg Press Calf Raise','mach','calves','','i'],
['bicycle','腳踏車捲腹','Bicycle Crunch','bw','abs','hipflex','a'],['revcrunch','反向捲腹','Reverse Crunch','bw','abs','hipflex','a'],['hkr','懸吊屈膝抬腿','Hanging Knee Raise','bw','abs hipflex','forearm','a'],['cckr','羅馬椅抬膝','Captain\'s Chair Knee Raise','bw','abs hipflex','','a'],['t2b','懸吊舉腿觸槓','Toes-to-Bar','bw','abs hipflex','lats forearm','a'],['situp','下斜仰臥起坐','Decline Sit-Up','bw','abs hipflex','','a'],['vup','V 字起身','V-Up','bw','abs hipflex','','a'],['hollow','空心支撐','Hollow Hold','bw','abs','hipflex','as'],['flutter','交替踢腿','Flutter Kick','bw','hipflex abs','','a'],['birddog','鳥狗式','Bird Dog','bw','abs lowback','glutes','a'],['woodchop','纜繩伐木','Cable Woodchop','cable','abs','','a'],['sidebend','啞鈴側彎','Dumbbell Side Bend','db','abs','','a'],['burpee','波比跳','Burpee','bw','quads chest','glutes fdelt triceps abs','c'],['ropes','戰繩','Battle Ropes','bw','fdelt','abs forearm','cs']
].map(([id,n,en,eq,p,s,k])=>({id,n,en,eq,p:p.split(' '),s:s?s.split(' '):[],k:k[0],u:k.includes('s')?'s':''}));
/* default rest by exercise type (seconds) */
const restFor=e=>({C:150,c:120,i:75,a:60})[e.k]||90;
/* 休息：倒數顯示在「下一組」那一列的休息格；每組可以有自己的預計休息（s.rt），沒有就用動作的預設 */
const planRest=(x,s)=>s&&s.rt!=null?s.rt:(x.rest||restFor(exById(x.id)));
function nextRow(a,i,j){const x=a.ex[i];if(x){for(let k=j+1;k<x.sets.length;k++)if(!x.sets[k].done)return [i,k];for(let k=0;k<x.sets.length;k++)if(!x.sets[k].done)return [i,k]}
 for(let k=i+1;k<a.ex.length;k++){const y=a.ex[k].sets.findIndex(z=>!z.done);if(y>=0)return [k,y]}for(let k=0;k<a.ex.length;k++){const y=a.ex[k].sets.findIndex(z=>!z.done);if(y>=0)return [k,y]}return null}
/* older data used one 'delts' group: map it to the split heads */
const DELTS={delts:['fdelt','sdelt']};
const fixMus=a=>a.flatMap(m=>DELTS[m]||[m]).filter((m,i,x)=>M[m]&&x.indexOf(m)===i);
const T0=(id,name,prog,rows)=>({id,name,prog,sample:true,last:0,ex:rows.map(([e,n,r])=>({id:e,block:'',sets:Array.from({length:n},()=>({r,kg:''}))}))});
const PROG={split:['分部訓練','每週 4 天，每個部位一週練一次'],full:['全身訓練','每週 3 天，A、B 輪流（A B A，下週 B A B）'],ul:['上下肢','每週 4 天：上 A、下 A、休、上 B、下 B']};
const STARTER=[
T0('s-sh','肩＋腹肌','split',[['ohp',4,8],['lat',4,15],['clat',3,15],['crfly',3,15],['hlr',3,12],['ccrunch',3,12]]),
T0('s-back','背＋二頭','split',[['latwide',4,10],['bbrow',3,8],['singlerow',3,10],['straightpd',3,12],['altcurl',3,10],['hammer',3,12]]),
T0('s-legs','臀＋腿','split',[['squat',4,8],['rdl',3,10],['legpress',3,12],['lcurl',3,12],['thrust',3,10],['calf',3,15]]),
T0('s-push','胸＋三頭','split',[['bench',4,8],['incdb',3,10],['cross',3,12],['ropepd',3,12],['cohext',3,12]]),
T0('s-fa','全身 A','full',[['squat',3,6],['bench',3,8],['seatrow',3,10],['rdl',3,10],['lat',3,15],['plank',3,40]]),
T0('s-fb','全身 B','full',[['trapdl',3,6],['ohp',3,8],['latwide',3,10],['bss',3,10],['lcurl',3,12],['crfly',3,15]]),
T0('s-ua','上肢 A','ul',[['bench',4,6],['bbrow',4,8],['dbsp',3,10],['latwide',3,10],['ropepd',3,12],['altcurl',3,12]]),
T0('s-la','下肢 A','ul',[['squat',4,6],['rdl',3,8],['legext',3,12],['lcurl',3,12],['calf',4,12],['pallof',3,12]]),
T0('s-ub','上肢 B','ul',[['incdb',3,10],['csrow',3,10],['pullup',3,8],['lat',4,15],['facepull',3,15],['cohext',3,12],['hammer',3,12]]),
T0('s-lb','下肢 B','ul',[['trapdl',3,6],['bss',3,10],['thrust',3,10],['nordic',3,6],['scalf',3,15],['hlr',3,12]])];
const SV=3;
const clone=o=>JSON.parse(JSON.stringify(o)),fresh=()=>({profile:{tpls:clone(STARTER),custom:[],del:[],t:0,sv:SV},active:null,activeT:0,workouts:[]});
const S=Object.assign(fresh(),{mode:'local',uid:null,db:null,note:'只存在這台裝置的瀏覽器'});
const UI={day:null,L:null};
const CK='fitlog.v1';
const exById=id=>LIB.find(e=>e.id===id)||S.profile.custom.find(e=>e.id===id)||{id,n:'（已刪除的動作）',eq:'bw',p:[],s:[]};
const allEx=()=>LIB.concat(S.profile.custom);
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pad=n=>String(n).padStart(2,'0');
const mmss=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h}:${pad(m)}:${pad(s%60)}`:`${pad(m)}:${pad(s%60)}`};
const dk=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const WD=['週日','週一','週二','週三','週四','週五','週六'];
const fmtD=t=>{const d=new Date(t);return `${d.getMonth()+1}/${d.getDate()} ${WD[d.getDay()]}`};
const fmtKg=v=>{const n=+v;return Number.isFinite(n)?(Math.round(n*100)/100).toString():''};
const fmtSet=(s,e)=>s.kg!==''&&+s.kg>0?`${s.r}${e&&e.u==='s'?' 秒':''} × ${fmtKg(s.kg)} kg`:`${s.r} ${e&&e.u==='s'?'秒':'次'}`;
/* bodyweight share lifted in common bodyweight moves (Suprak 2011 for push-ups) */
const BWC={pullup:.95,chinup:.95,hpullup:.95,negpull:.95,dip:.9,pushup:.65,widepush:.65,diamond:.65,decpush:.7,incpush:.45,kneepush:.5,invrow:.5,benchdip:.5};
const loadKg=(id,kg)=>(+kg||0)+(BWC[id]&&+S.profile.bw>0?S.profile.bw*BWC[id]:0);
const vol=w=>w.ex.reduce((a,x)=>exById(x.id).u==='s'?a:a+x.sets.reduce((b,s)=>b+(+s.r||0)*loadKg(x.id,s.kg),0),0);
const nSets=w=>w.ex.reduce((a,x)=>a+x.sets.length,0);
const fmtVol=v=>v>=10000?(v/1000).toFixed(1)+'k':Math.round(v).toLocaleString();
const ago=t=>{if(!t||t<1e12)return '–';const d=Math.floor((Date.now()-t)/864e5);if(d<1)return '今天';if(d<2)return '昨天';if(d<30)return d+' 天前';if(d<365)return Math.floor(d/30)+' 個月前';return Math.floor(d/365)+' 年前'};
/* exercise illustrations (art.json: id -> [svg]; Open Exercise Art, CC BY-SA 4.0) */
let ART=null;
fetch('art.json?v=oea3').then(r=>r.ok?r.json():null).then(j=>{if(j){ART=j;render()}}).catch(()=>{});
const TH0=new Set(['bench','incbench','cgbench']);
const artSvg=(id,f,thumb)=>{const a=ART&&ART[id];if(!a)return '';if(thumb)f=TH0.has(id)?0:1;const v=a[Math.min(f,a.length-1)];return thumb?v.replace(/viewBox="[^"]+"/,'viewBox="'+(v.match(/data-tb="([^"]+)"/)||[])[1]+'"'):v};
const thumb=e=>{const a=artSvg(e.id,1,true);return a?`<div class="thumb art" aria-hidden="true">${a}</div>`:`<div class="thumb">${ic(e.eq)}<i style="background:${MC[e.p[0]]||'#999'}"></i></div>`};
/* muscle map (react-native-body-highlighter, MIT) */
let BODY=null;
fetch('body.json').then(r=>r.ok?r.json():null).then(j=>{if(j){BODY=j;render()}}).catch(()=>{});
const BSKIP=new Set(['hair','head','hands','feet','ankles','knees','neck','tibialis']);
const M2S={chest:{f:['chest']},lats:{b:['upper-back']},traps:{f:['trapezius'],b:['trapezius']},lowback:{b:['lower-back']},fdelt:{f:['deltoids']},sdelt:{f:['deltoids'],b:['deltoids']},rdelt:{b:['deltoids']},biceps:{f:['biceps']},triceps:{f:['triceps'],b:['triceps']},forearm:{f:['forearm'],b:['forearm']},abs:{f:['abs','obliques']},quads:{f:['quadriceps']},hams:{b:['hamstring']},glutes:{b:['gluteal']},abd:{b:['gluteal']},add:{f:['adductors'],b:['adductors']},calves:{f:['calves'],b:['calves']},hipflex:{}};
const S2M={f:{chest:'chest',trapezius:'traps',deltoids:'sdelt',biceps:'biceps',triceps:'triceps',forearm:'forearm',abs:'abs',obliques:'abs',quadriceps:'quads',adductors:'add',calves:'calves'},b:{trapezius:'traps',deltoids:'rdelt','upper-back':'lats',triceps:'triceps','lower-back':'lowback',forearm:'forearm',gluteal:'glutes',adductors:'add',hamstring:'hams',calves:'calves'}};
// 身體圖：pc(區塊) 回傳 [class, 額外屬性]
function bmSvg(side,pc){if(!BODY)return '';const f=side==='f',d=BODY[f?'front':'back'];
 return `<svg class="bm" viewBox="${f?'0 0 724 1448':'724 0 724 1448'}" aria-hidden="true"><path class="ol" d="${BODY.outline[f?0:1]}"/>${d.map(q=>{const [c,a]=pc(q);return q.d.map(x=>`<path d="${x}" class="${c}"${a}/>`).join('')}).join('')}</svg>`}
function bodySvg(side,cls,tap){return bmSvg(side,q=>{const m=S2M[side][q.s];return [BSKIP.has(q.s)?'k':(m&&cls(m))||'',tap&&m?` data-act="mus" data-m="${m}"`:'']})}
function exBody(e,side){const sl=ms=>new Set(ms.flatMap(m=>(M2S[m]&&M2S[m][side])||[]));const P=sl(e.p),Q=sl(e.s);
 return bmSvg(side,q=>[BSKIP.has(q.s)?'k':P.has(q.s)?'p':Q.has(q.s)?'s':'',''])}
const musc=e=>e.p.concat(e.s).filter((m,i,a)=>a.indexOf(m)===i).map(m=>M[m]).filter(Boolean).join('、');
function lastOf(id,skip){for(const w of S.workouts){if(w.id===skip)continue;const x=w.ex.find(x=>x.id===id);if(x&&x.sets.length)return {w,sets:x.sets}}return null}
/* estimated 1RM (Epley); only meaningful for compound lifts at 10 reps or fewer */
const e1rm=(id,s)=>{const e=exById(id),r=+s.r||0,kg=loadKg(id,s.kg);if(!kg||!r||r>10||e.u==='s')return 0;return r===1?kg:kg*(1+r/30)};
const canE1=e=>(e.k==='C'||e.k==='c')&&e.u!=='s';
function bestOf(id,skip){let b=null;for(const w of S.workouts){if(w.id===skip)continue;const x=w.ex.find(x=>x.id===id);if(!x)continue;for(const s of x.sets){const v=e1rm(id,s);if(v&&(!b||v>b.v))b={v,s,w}}}return b}
/* rep ranges for double progression */
const RR=[[4,6],[6,8],[8,12],[10,15],[12,20]],RRS=[[20,40],[30,60],[45,90]];
const rrFor=(e,r)=>{if(e.u==='s')return r<=30?[20,40]:r<=60?[30,60]:[45,90];r=+r||10;return r<=5?[4,6]:r<=8?[6,8]:r<=11?[8,12]:r<=14?[10,15]:[12,20]};
const incFor=e=>e.eq==='bw'?0:e.eq==='db'||e.eq==='kb'?2:(e.p.some(m=>m==='quads'||m==='hams'||m==='glutes')&&e.eq!=='cable'?5:2.5);
/* progression suggestion from the last session of this exercise */
function progress(id,rr){const e=exById(id),p=lastOf(id);if(!p||!rr)return null;const [lo,hi]=rr;const work=p.sets.filter(s=>+s.r>0);if(!work.length)return null;
 const allTop=work.every(s=>+s.r>=hi),inc=incFor(e),kg=Math.max(...work.map(s=>+s.kg||0));
 if(allTop&&inc&&kg>0)return {up:true,kg:kg+inc,lo,txt:`上次每組都做到 ${hi} ${unit(e)}，這次加重到 ${fmtKg(kg+inc)} kg，從 ${lo} ${unit(e)}開始`};
 if(allTop)return {up:true,lo,txt:e.u==='s'?`上次每組都撐到 ${hi} 秒，這次每組加 10 秒`:`上次每組都做到 ${hi} 下，這次加負重或改難一點的變化`};
 return {up:false,txt:`每組都做到 ${hi} ${unit(e)}，下次就加重`}}
const bestSet=sets=>sets.reduce((b,s)=>((+s.kg||0)>(+b.kg||0)||((+s.kg||0)===(+b.kg||0)&&(+s.r||0)>(+b.r||0)))?s:b,sets[0]);

/* ---------- storage ---------- */
function migrate(){const p=S.profile;p.custom=p.custom||[];p.tpls=p.tpls||[];
 p.custom.forEach(e=>{e.p=fixMus(e.p||[]);e.s=fixMus(e.s||[]);if(!e.p.length)e.p=['chest']});
 if((p.sv||0)<SV){const old=new Map(p.tpls.filter(t=>t.sample).map(t=>[t.id,t]));const nu=clone(STARTER);nu.forEach(t=>{const o=old.get(t.id);if(o)t.last=o.last||0});p.tpls=p.tpls.filter(t=>!t.sample).concat(nu);p.sv=SV}
 /* 範例不能刪：少了哪個就照原本的順序補回來 */
 {const sid=new Set(STARTER.map(t=>t.id));p.tpls.forEach(t=>{if(!t.sample&&sid.has(t.id))t.id=uid('t')})}
 {const have=new Map(p.tpls.filter(t=>t.sample).map(t=>[t.id,t]));if(STARTER.some(t=>!have.has(t.id))){const ids=new Set(STARTER.map(t=>t.id));p.tpls=p.tpls.filter(t=>!t.sample).concat(STARTER.map(t=>have.get(t.id)||clone(t)),[...have.values()].filter(t=>!ids.has(t.id)))}}}
function cache(){try{localStorage.setItem(CK,JSON.stringify({profile:S.profile,active:S.active,activeT:S.activeT,workouts:S.workouts}))}catch(e){}}
function loadCache(){try{const c=JSON.parse(localStorage.getItem(CK)||'null');if(c){if(c.profile)S.profile=c.profile;S.active=c.active||null;S.activeT=c.activeT||0;S.workouts=c.workouts||[]}}catch(e){}migrate()}
const Q={};
function put(key,data){cache();if(S.mode!=='db')return;const q=Q[key]||(Q[key]={busy:false,next:null});q.next=data;pump(key)}
async function pump(key){const q=Q[key];if(q.busy||!q.next)return;const data=q.next;q.next=null;q.busy=true;try{const ref=S.db.collection('data/users/'+S.uid).doc(key);data===DEL?await ref.delete():await ref.set(data)}catch(e){if(e&&e.code==='quota_exceeded')toast('雲端空間已滿，這筆只存在這台裝置');}q.busy=false;if(q.next)pump(key)}
const DEL={};
function saveProfile(){S.profile.t=Date.now();put('profile',S.profile);bkMark()}
let at=0;function saveActive(now){S.activeT=Date.now();clearTimeout(at);const go=()=>put('active',{a:S.active,t:S.activeT});if(now)go();else{cache();at=setTimeout(go,700)}}
function saveWorkout(w){w.t=Date.now();put(w.id,Object.assign({kind:'w'},w));bkMark()}
async function connect(){
 const use=window.claude&&window.claude.use;if(!use){render();return}
 let db=null,uid=null;
 try{db=await window.claude.use('db');const u=await window.claude.use('user');uid=u?await u.id():null}catch(e){db=null}
 if(!db||!uid){render();return}
 S.db=db;S.uid=uid;S.note='同步中…';render();
 const col=db.collection('data/users/'+uid);
 const timer=new Promise(r=>setTimeout(()=>r('timeout'),10000));
 try{
  const got=await Promise.race([Promise.all([col.doc('profile').get(),col.doc('active').get(),col.where('kind','==','w').get()]),timer]);
  if(got==='timeout'){S.note='雲端暫時連不上，先存在這台裝置';render();return}
  const [p,a,ws]=got;S.mode='db';
  const dp=p.exists?p.data():null;
  if(dp&&(dp.t||0)>=(S.profile.t||0))S.profile=clone(dp);else if(S.profile.t)put('profile',S.profile);migrate();
  const da=a.exists?a.data():null;
  if(da&&(da.t||0)>=S.activeT){S.active=da.a?clone(da.a):null;S.activeT=da.t||0}else if(S.activeT)put('active',{a:S.active,t:S.activeT});
  const del=new Set(S.profile.del||[]);const map=new Map();
  ws.docs.forEach(d=>{const w=clone(d.data());w.id=d.id;if(!del.has(w.id))map.set(w.id,w)});
  S.workouts.forEach(w=>{if(del.has(w.id))return;const r=map.get(w.id);if(!r||(w.t||0)>(r.t||0)){map.set(w.id,w);put(w.id,Object.assign({kind:'w'},w))}});
  S.workouts=[...map.values()].sort((x,y)=>y.start-x.start);
  S.note='已同步到你的 Claude 帳號，換裝置也看得到';cache();render();
 }catch(e){S.mode='local';S.note='雲端暫時連不上，先存在這台裝置';render()}
}

/* ---------- derived ---------- */
const DAY=864e5;
/* weekly effective sets: primary 1, secondary 0.5; sets under 5 reps don't count; past 10 sets per muscle per session count half */
const VOL={chest:[10,20],lats:[10,20],quads:[10,18],glutes:[8,16],hams:[8,16],sdelt:[8,20],rdelt:[6,16],biceps:[8,16],triceps:[8,16],calves:[8,16],traps:[6,12],abs:[6,12],fdelt:[0,8],lowback:[0,10]};
const VK=Object.keys(VOL),PRI=['rdelt','hams','lats'];
const wIn=days=>{const t=Date.now()-days*DAY;return S.workouts.filter(w=>w.start>=t)};
function weekVol(days=14){const v={};MK.forEach(m=>v[m]=0);const ws=wIn(days);if(!ws.length)return v;
 const first=Math.min(...S.workouts.map(w=>w.start)),span=Math.min(days,Math.max(7,(Date.now()-first)/DAY));
 for(const w of ws){const per={};
  for(const x of w.ex){const e=exById(x.id),n=x.sets.filter(z=>e.u==='s'||(+z.r||0)>=5).length;if(!n)continue;
   e.p.forEach(m=>per[m]=(per[m]||0)+n);e.s.forEach(m=>{if(!e.p.includes(m))per[m]=(per[m]||0)+n*.5})}
  for(const m in per)if(m in v){const t=per[m];v[m]+=t>10?10+(t-10)*.5:t}}
 for(const m in v)v[m]=v[m]*7/span;return v}
function vstat(m,x){const r=VOL[m];if(!r)return 'na';const [lo,hi]=r;if(x>hi)return 'hi';if(!lo)return 'ok';if(x<lo/2)return 'low2';if(x<lo)return 'low';return 'ok'}
const VST={low2:'明顯不足',low:'偏少',ok:'剛好',hi:'偏多',na:'沒有建議值'};
const enough=()=>wIn(14).length>=2;
function deficits(v){if(!enough())return [];v=v||weekVol();return VK.filter(m=>VOL[m][0]&&v[m]<VOL[m][0]).sort((a,b)=>((vstat(a,v[a])==='low2'?0:1)-(vstat(b,v[b])==='low2'?0:1))||((PRI.includes(b)?1:0)-(PRI.includes(a)?1:0))||(v[a]/VOL[a][0]-v[b]/VOL[b][0])).slice(0,2)}
/* exercises to fix a weak muscle: it must be a primary mover; favour what you already do and own */
function sugFor(m,k=2){const used={},eqs=new Set();S.workouts.forEach(w=>w.ex.forEach(x=>{used[x.id]=(used[x.id]||0)+1;eqs.add(exById(x.id).eq)}));
 return allEx().filter(e=>e.p.includes(m)).map(e=>({e,sc:(used[e.id]?3+Math.min(used[e.id],5)*.2:0)+(eqs.has(e.eq)?1:0)+(e.p.length===1?.6:0)+(e.k==='i'||e.k==='a'?.3:0)})).sort((a,b)=>b.sc-a.sc).slice(0,k).map(o=>o.e)}
const dose=e=>e.u==='s'?'3 組 × 30–45 秒':e.k==='C'?'3 組 × 6–10 下':e.k==='c'?'3 組 × 8–12 下':'3 組 × 10–15 下';
const doseR=e=>e.u==='s'?[30,60]:e.k==='C'?[6,8]:e.k==='c'?[8,12]:[10,15];
/* push/pull and front/back leg balance over 4 weeks */
const VPULL=new Set(['pullup','chinup','hpullup','apull','latwide','latnarrow','latsingle']),HPULL=new Set(['seatrow','singlerow','dbrow','csrow','bbrow','revrow','landrow','tbar','highrow','mrow','invrow','renegade']),KFLEX=new Set(['lcurl','scurl','nordic']);
function balance(){const ws=wIn(28);if(ws.length<2)return null;let push=0,pull=0,vp=0,hp=0,kf=0,q=0,h=0;const t14=Date.now()-14*DAY;
 for(const w of ws)for(const x of w.ex){const e=exById(x.id),n=x.sets.length;
  if(e.p.some(m=>m==='chest'||m==='fdelt'||m==='triceps'))push+=n;if(e.p.some(m=>m==='lats'||m==='rdelt'||m==='biceps'))pull+=n;
  if(VPULL.has(x.id))vp+=n;if(HPULL.has(x.id))hp+=n;if(KFLEX.has(x.id)&&w.start>=t14)kf+=n;
  if(e.p.includes('quads'))q+=n;else if(e.s.includes('quads'))q+=n*.5;if(e.p.includes('hams'))h+=n;else if(e.s.includes('hams'))h+=n*.5}
 const out=[];
 if(push||pull)out.push({n:'拉與推',v:`拉 ${pull}：推 ${push} 組`,s:!push||pull>=push*.8?'ok':pull>=push*.6?'low':'low2',tip:'拉的組數至少要有推的八成，加划船或面拉，保護肩膀。',ok:'拉和推差不多，肩膀前後平衡。'});
 if(q||h){const r=h?q/h:9;out.push({n:'大腿前側與後側',v:h?`${(Math.round(r*10)/10)}：1`:'只有前側',s:r<=1.5?'ok':r<=2?'low':'low2',tip:'股四頭的量比腿後多太多，加腿彎舉或羅馬尼亞硬舉。',ok:'前後側比例在 1.5：1 以內。'})}
 out.push({n:'屈膝的腿後動作',v:kf?`近兩週 ${kf} 組`:'近兩週沒有',s:kf?'ok':'low',tip:'腿後只靠硬舉類不夠，每週加一個腿彎舉或北歐腿彎舉。',ok:'有練到腿彎舉這類動作。'});
 if(vp||hp)out.push({n:'垂直拉與水平拉',v:`下拉 ${vp}／划船 ${hp} 組`,s:vp&&hp?'ok':'low',tip:vp?'只有下拉沒有划船，加一個划船練背的厚度。':'只有划船沒有下拉，加引體向上或滑輪下拉練背的寬度。',ok:'下拉和划船都有。'});
 return out}
/* fatigue model: each set adds fatigue that decays with a muscle-specific time constant (hours) */
const TAU={forearm:48,calves:48,abs:48,hipflex:48,abd:48,biceps:54,triceps:54,fdelt:54,sdelt:54,rdelt:54,traps:54,chest:60,lats:60,add:60,quads:72,glutes:72,hams:72,lowback:72};
const ECC=new Set(['rdl','dbrdl','deadlift','bss','lunge','dbfly','pullover','inccurl','ohext','skull','nordic','slrdl','gm']);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&route()==='train'&&!ST.length)render()});
function recovery(){
 const now=Date.now(),F={},last={},seen={},first=S.workouts.length?Math.min(...S.workouts.map(w=>w.start)):now;MK.forEach(m=>{F[m]=0;last[m]=0});
 for(const w of S.workouts.slice().sort((a,b)=>a.start-b.start)){const end=w.end||w.start,t=(now-end)/36e5;
  for(const x of w.ex){const e=exById(x.id),pv=seen[x.id],isNew=w.start-first>=28*DAY&&(!pv||w.start-pv>28*DAY);/* 新動作（重複訓練效應）：累積滿 28 天紀錄後才判斷 */seen[x.id]=w.start;
   const k=Math.min(x.sets.length,12)*(ECC.has(x.id)?1.25:1)*(isNew?1.5:1);
   for(const m of e.p.concat(e.s.filter(m=>!e.p.includes(m)))){if(!(m in F))continue;if(end>last[m])last[m]=end;if(t>=0&&t<=168)F[m]+=(e.p.includes(m)?1:.5)*k*Math.exp(-3*t/TAU[m])}}}
 const r={};MK.forEach(m=>{const f=F[m],left=f>.5?Math.ceil(TAU[m]/3*Math.log(f/.5)):0;r[m]={pct:left?Math.max(1,Math.min(99,100-left)):100,left,last:last[m]}/* 12/9 運動科學審查：百分比只由剩餘時數決定（1% ≈ 1 小時），跨肌群一致 */});return r}
const RG=p=>p>=100?['#22b37a','#7fe3b9']:p>=60?['#e8962a','#f8d27c']:['#e5484d','#f7998a'];
const HL=r=>{const c=Math.cos(Math.PI/6)*r,h=r/2,f=v=>v.toFixed(2);return {d:`M${f(100-c)} ${f(100+h)}A${r} ${r} 0 0 1 ${f(100-h)} ${f(100-c)}`,g:`x1="${f(100-c)}" y1="${f(100+h)}" x2="${f(100-h)}" y2="${f(100-c)}"`}};
const TW=21;
const ARCR=r=>{const k=r*Math.SQRT1_2;return `M${(100-k).toFixed(2)} ${(100+k).toFixed(2)}A${r} ${r} 0 1 1 ${(100+k).toFixed(2)} ${(100+k).toFixed(2)}`};
function weekStart(t){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime()}
function streak(){const ws=new Set(S.workouts.map(w=>weekStart(w.start)));let k=weekStart(Date.now());if(!ws.has(k)){const d=new Date(k);d.setDate(d.getDate()-7);k=d.getTime()}let n=0;while(ws.has(k)){n++;const d=new Date(k);d.setDate(d.getDate()-7);k=d.getTime()}return n}
function curEx(a){let bi=-1,bt=0;a.ex.forEach((x,i)=>x.sets.forEach(s=>{if(s.done&&s.at>bt){bt=s.at;bi=i}}));if(bi>=0&&a.ex[bi].sets.some(s=>!s.done))return bi;const i=a.ex.findIndex(x=>x.sets.some(s=>!s.done));return i>=0?i:Math.max(0,bi)}

/* ---------- views ---------- */
const ARC='M42.02 157.98A82 82 0 1 1 157.98 157.98';
function vTrain(){
 const rec=recovery();const list=MK.map(k=>Object.assign({k},rec[k])).sort((a,b)=>b.pct-a.pct||(a.left-b.left)||(!a.last-!b.last)||(a.last-b.last));
    /* 12/8 Allen：列出全部部位，從完全恢復的排到最沒恢復的（同為 100% 時，練過且最久沒練的在前，沒練過的排在 100% 的最後） */
    const show=list;const slides=show.map(o=>`<div class="slide" data-go="recovery" data-bm="rec" data-p="${o.pct}"><div class="ring" style="--gl:${RG(o.pct)[0]}"><svg class="tube" viewBox="0 0 200 200" aria-hidden="true"><defs><mask id="tm-${o.k}" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><path d="${ARC}" stroke="#fff" stroke-width="${TW+2}" fill="none" stroke-linecap="round"/><path d="${ARC}" stroke="#000" stroke-width="${TW}" fill="none" stroke-linecap="round"/></mask><linearGradient id="hg-${o.k}" gradientUnits="userSpaceOnUse" ${HL(82+TW/2-2).g}><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="hi-${o.k}" gradientUnits="userSpaceOnUse" ${HL(82-TW/2+1.5).g}><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path class="t-body" d="${ARC}" pathLength="100" style="stroke-width:${TW}px"/><path class="t-rim" d="${ARC}" style="stroke-width:${TW+2}px" mask="url(#tm-${o.k})"/><path class="t-hi" d="${HL(82+TW/2-2).d}" style="stroke:url(#hg-${o.k})"/><path class="t-hi2" d="${HL(82-TW/2+1.5).d}" style="stroke:url(#hi-${o.k})"/></svg><svg class="liq" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="rg-${o.k}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${RG(o.pct)[0]}"/><stop offset="1" stop-color="${RG(o.pct)[1]}"/></linearGradient><linearGradient id="lg-${o.k}" gradientUnits="userSpaceOnUse" ${HL(87).g}><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path class="l-fill" d="${ARC}" pathLength="100" style="stroke:url(#rg-${o.k});stroke-dasharray:${Math.max(o.pct,.001)} 200"/><path class="l-body" d="${ARCR(86.5)}" pathLength="100" style="stroke-dasharray:${Math.max(o.pct-1.5,0)} 200;stroke-dashoffset:-.8"/>${(()=>{const v=Math.min(1,Math.max(0,(o.pct-5.6)/33.3))*100;return `<path class="l-spec" d="${HL(87).d}" pathLength="100" style="stroke:url(#lg-${o.k});stroke-dasharray:${v} 200"/>`})()}</svg><div class="rt"><b>${M[o.k]}</b><strong>${o.pct}<em>%</em></strong><span><i style="color:var(${o.pct>=100?'--s-ok':o.pct>=60?'--s-mid':'--s-low'})">${o.pct>=100?'已恢復':o.pct>=60?'恢復中':'還很累'}</i><u>${o.pct<100?`約 ${o.left} 小時`:o.last?`${Math.floor((Date.now()-o.last)/864e5)||'不到 1'} 天沒練`:'還沒練過'}</u></span></div></div></div>`).join('');
 const ws=weekStart(Date.now()),today=dk(Date.now());const done=new Set(S.workouts.filter(w=>w.start>=ws).map(w=>dk(w.start)));
 const days=Array.from({length:7},(_,i)=>{const d=new Date(ws);d.setDate(d.getDate()+i);return d});
 const wk=S.workouts.filter(w=>w.start>=ws);
 const tp=S.profile.tpls.filter(t=>!t.sample).sort(byLast);
 return `<div class="top home"><h1>Workout</h1><button class="ib" data-go="log" aria-label="日曆">${ic('cal')}</button><button class="ib" data-act="lplus" data-today="1" aria-label="新增訓練" aria-haspopup="menu">${ic('plus')}</button></div>
  <div class="dial"><div class="car" id="car">${slides}</div><div class="sw"${show.length<2?' data-one':''}><button data-act="car" data-d="-1" aria-label="上一個部位">${ic('back')}</button><span id="swl" data-go="recovery" data-bm="rec" role="link" style="cursor:pointer;flex:1;text-align:center" data-n="${esc(show.map(o=>M[o.k]).join('|'))}"><b>${esc(M[show[0].k])}</b>${show.length>1?' · 1/'+show.length:''}</span><button data-act="car" data-d="1" aria-label="下一個部位">${ic('next')}</button></div></div>
 <div class="kpi"><div><span>連續週數</span><b>${streak()}<em>週</em></b></div><div><span>本週訓練</span><b>${wk.length}<em>次</em></b></div><div><span>本週總量 (kg)</span><b>${fmtVol(wk.reduce((s,w)=>s+vol(w),0))}</b></div></div>
 <div class="btns"><button class="big dark" data-act="blank">空白訓練</button><button class="big accb" data-go="plans">從範本開始</button></div>
 ${(()=>{const df=deficits();return df.length?`<button class="card nudge" data-go="recovery" data-bm="vol">${ic('body')}<span class="nd"><b>${df.map(m=>M[m]).join('、')}</b><small>近兩週練得比較少，看看怎麼補</small></span>${ic('next')}</button>`:''})()}
 <div class="card" id="wk"><div class="h2" style="margin-top:0"><h2>我的一星期</h2><button data-go="log" aria-label="看紀錄">${ic('next')}</button></div>
 <div class="wk">${days.map(d=>{const k=dk(d.getTime()),on=done.has(k);return `<div><div class="dy ${on?'on':''} ${k===today?'today':''}">${on?ic('bb'):d.getDate()}</div><small class="${on?'on':''}">${WD[d.getDay()]}</small></div>`}).join('')}</div>
</div>
 <div class="h2"><h2>我的範本</h2><button data-go="plans">檢視全部</button></div>
 <div class="hs">${tp.map(t=>`<button class="tc" data-act="tpl" data-id="${esc(t.id)}"><b>${esc(t.name)}</b><span class="mute" style="font-size:13px">${esc(tMus(t))}</span><span class="pill">${Math.round(nSets(t)*2.6+5)}m</span></button>`).join('')||'<button class="empty" style="flex:1" data-go="plans">還沒有自己的範本。到「範本」頁把範例另存一份，就能照自己的需要改。</button>'}</div>
 <div class="h2"><h2>最近的訓練</h2><button data-go="log">全部紀錄</button></div>
 ${S.workouts.length?`<div class="list">${S.workouts.slice(0,3).map(wRow).join('')}</div>`:'<div class="empty">完成第一次訓練後，紀錄會出現在這裡。</div>'}
 <p class="sync">${esc(S.note)}</p>`;
}
function tMus(t){const c={};t.ex.forEach(x=>exById(x.id).p.forEach(m=>c[m]=(c[m]||0)+x.sets.length));const k=Object.keys(c).sort((a,b)=>c[b]-c[a]);return k.slice(0,2).map(m=>M[m]).join('、')+(k.length>2?`，及另 ${k.length-2} 個`:'')}
function wRow(w){const dur=Math.round(((w.end||w.start)-w.start)/60000);return `<button class="row" data-act="wdetail" data-id="${esc(w.id)}">${thumb(exById(w.ex[0]?.id))}<div class="t"><b>${esc(w.name)}</b><span>${fmtD(w.start)} · ${dur} 分 · ${nSets(w)} 組 · ${fmtVol(vol(w))} kg</span></div>${ic('next')}</button>`}

function moOf(k){const p=k2iso(k).split('-'),n=new Date();return (n.getFullYear()-+p[0])*12+n.getMonth()+1-+p[1]}
function vLog(){
 const now=new Date();const first=S.workouts.length?Math.min(...S.workouts.map(w=>w.start)):Date.now();
 const fd=new Date(first);let months=(now.getFullYear()-fd.getFullYear())*12+now.getMonth()-fd.getMonth()+1;months=Math.min(Math.max(months,12),36);/* 12/9 Allen：當月在最下面、一進來就停在當月，往上滑看更早的月份（至少一年，最多三年） */
 const done={};S.workouts.forEach(w=>{const k=dk(w.start);(done[k]=done[k]||[]).push(w)});const today=dk(Date.now());
 let cal='';const selM=UI.day?moOf(UI.day):0;
 for(let i=months-1;i>=0;i--){const m=new Date(now.getFullYear(),now.getMonth()-i,1);if(!i)cal+='<div class="lognow">';const off=(m.getDay()+6)%7;const n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate();
  cal+=`<div class="mo" data-mo="${i}"><h3>${m.getFullYear()} 年 ${m.getMonth()+1} 月</h3><div class="cal">${['週一','週二','週三','週四','週五','週六','週日'].map(d=>`<div class="wd">${d}</div>`).join('')}${'<div></div>'.repeat(off)}${Array.from({length:n},(_,j)=>{const t=new Date(m.getFullYear(),m.getMonth(),j+1).getTime(),k=dk(t),on=!!done[k];return `<button class="cd ${on?'on':''} ${k===today?'today':''} ${UI.day===k?'sel':''}" data-act="day" data-k="${k}" aria-label="${m.getMonth()+1} 月 ${j+1} 日${on?'，有訓練':''}">${on?ic('bb'):j+1}</button>`}).join('')}</div></div>`;
  {const sel=UI.day&&i===selM?(done[UI.day]||[]):null;cal+=`<div class="dayp" data-m="${i}">`+(sel?`<div class="h2"><h2>${UI.day.split('-').slice(1).join('/')} 的訓練</h2><button data-act="day" data-k="">顯示全部</button></div>${sel.length?`<div class="list">${sel.map(wRow).join('')}</div>`:'<div class="empty">這天沒有訓練。</div>'}${k2iso(UI.day)<=isoD(Date.now())?`<button class="big ghost" style="margin-top:var(--space-s)" data-act="pnew" data-k="${UI.day}">${ic('plus')} 補登 ${UI.day.split('-').slice(1).join('/')} 的訓練</button>`:''}`:'')+'</div>'}
 }
 return `<div class="top"><h1>紀錄</h1><button class="ib" data-act="lplus" aria-label="新增訓練" aria-haspopup="menu">${ic('plus')}</button></div>${cal}<p class="mute" style="font-size:12.5px;line-height:18px;margin:var(--space-s) 4px 0;text-align:center">往上滑看更早的月份 · 點日期可查看或補登</p>
 <div class="h2"><h2>全部訓練（${S.workouts.length}）</h2></div>${S.workouts.length?`<div class="list">${S.workouts.slice(0,60).map(wRow).join('')}</div>`:'<div class="empty">還沒有紀錄。按右上角＋或從範本開始第一次訓練。</div>'}</div>`;
}

function vPlans(){
 const q=(UI.tq||'').trim().toLowerCase();
 const list=S.profile.tpls.filter(t=>!q||t.name.toLowerCase().includes(q)||t.ex.some(x=>{const e=exById(x.id);return (e.n+' '+(e.en||'')).toLowerCase().includes(q)}));
 const trow=t=>`<button class="row" data-act="tpl" data-id="${esc(t.id)}">${thumb(exById(t.ex[0]?.id))}<div class="t"><b>${esc(t.name)}</b><span>${[`${t.ex.length} 項運動`,`${nSets(t)} 組`,`約 ${Math.round(nSets(t)*2.6+5)} 分`,t.last>1e12?'上次 '+ago(t.last):'還沒用過'].map((x,i,a)=>`<em class="nw">${x}${i<a.length-1?' ·':''}</em>`).join(' ')}</span></div>${ic('next')}</button>`;
 const mine=list.filter(t=>!t.sample),groups=Object.keys(PROG).map(k=>[k,list.filter(t=>t.sample&&t.prog===k)]).filter(g=>g[1].length),other=list.filter(t=>t.sample&&!PROG[t.prog]);
 return `<div class="top"><h1>範本</h1><button class="ib" data-act="newtpl" aria-label="新增範本">${ic('plus')}</button></div>
 <div class="srch">${ic('search')}<input id="tq" placeholder="搜尋範本或動作" value="${esc(UI.tq||'')}" autocomplete="off"></div>
 <div class="h2"><h2>我的範本</h2></div>${mine.length?`<div class="list">${mine.map(trow).join('')}</div>`:`<div class="empty">${q?'沒有符合的範本。':'還沒有自己的範本。打開下面的範例，按<span style="white-space:nowrap">「另存成我的範本」</span>，或按右上角＋新增。'}</div>`}
 ${groups.map(([k,ts])=>`<div class="h2" style="display:block"><h2>${PROG[k][0]} <span class="pill s">範例</span></h2><p class="mute" style="margin:2px 0 0;font-size:13px">${PROG[k][1]}</p></div><div class="list">${ts.map(trow).join('')}</div>`).join('')}
 ${other.length?`<div class="list">${other.map(trow).join('')}</div>`:''}
 ${list.length?'':'<div class="empty">沒有符合的範本。</div>'}
 <p class="sync">範例是固定的公式，不會被改動。打開範例按<span style="white-space:nowrap">「另存成我的範本」</span>，或在訓練紀錄裡按<span style="white-space:nowrap">「存成範本」</span>，就會出現在<span style="white-space:nowrap">「我的範本」</span>。</p>`;
}

function vBody(){
 const mode=UI.bm||'vol',v=weekVol(),rec=recovery(),ok=enough();
 const cls=m=>{if(mode==='rec'){const p=rec[m].pct;return p>=100?'r-ok':p>=60?'r-mid':'r-low'}return ok?'v-'+vstat(m,v[m]):''};
 const lg=mode==='rec'?[['var(--vok)','已恢復'],['var(--vlow)','恢復中'],['var(--vlow2)','還很累']]:[['var(--vlow2)','明顯不足'],['var(--vlow)','偏少'],['var(--vok)','剛好'],['var(--vhi)','偏多']];
 let html=`<div class="top"><h1>部位</h1></div>
 <div class="seg" role="tablist"><button role="tab" aria-selected="${mode==='vol'}" class="${mode==='vol'?'on':''}" data-act="bm" data-v="vol">訓練量</button><button role="tab" aria-selected="${mode==='rec'}" class="${mode==='rec'?'on':''}" data-act="bm" data-v="rec">恢復</button></div>
 <div class="card"><div class="bodies"><figure>${bodySvg('f',cls,true)}<figcaption>正面</figcaption></figure><figure>${bodySvg('b',cls,true)}<figcaption>背面</figcaption></figure></div>
 ${mode==='vol'&&!ok?'<p class="cap" style="font-size:14px;margin-top:var(--space-m)">近兩週訓練少於 2 次，資料還不夠判斷。先照範本練幾次。</p>':`<div class="legend">${lg.map(([c,t])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>`}
 <p class="cap">點肌肉看詳細和建議動作</p></div>`;
 if(mode==='vol'){
  const df=deficits(v);
  if(df.length)html+=`<div class="h2"><h2>優先補強</h2></div>`+df.map(m=>`<div class="card def"><button class="bar" data-act="mus" data-m="${m}" style="margin:0"><b>${M[m]}</b> <span class="st ${vstat(m,v[m])}">${VST[vstat(m,v[m])]}</span><p>近兩週平均每週 ${fmtKg(Math.round(v[m]*10)/10)} 組，建議 ${VOL[m][0]}–${VOL[m][1]} 組</p></button>${sugFor(m).map(e=>sugRow(e)).join('')}</div>`).join('');
  const bl=balance();
  if(bl)html+=`<div class="h2"><h2>平衡（近 4 週）</h2></div><div class="card" style="padding-block:6px">${bl.map(b=>`<div class="bal"><i class="dot" style="background:var(--v${b.s})"></i><div class="t"><b>${b.n}</b><small>${b.s==='ok'?b.ok:b.tip}</small></div><span class="v">${esc(b.v)}</span></div>`).join('')}</div>`;
  const rows=VK.slice().sort((a,b)=>(v[a]/(VOL[a][0]||VOL[a][1]))-(v[b]/(VOL[b][0]||VOL[b][1])));
  html+=`<div class="h2"><h2>每週有效組數</h2></div><div class="card">${rows.map(m=>{const [lo,hi]=VOL[m],mx=hi*1.3,st=ok?vstat(m,v[m]):'na';return `<button class="bar" data-act="mus" data-m="${m}"><div class="l">${M[m]}<span>${fmtKg(Math.round(v[m]*10)/10)} <small>／ ${lo?lo+'–':'最多 '}${hi}</small></span></div><div class="tr"><b class="band" style="left:${lo/mx*100}%;width:${(hi-lo)/mx*100}%"></b><i style="width:${v[m]>0||st==='na'?Math.min(100,v[m]/mx*100)+'%':'10px'};--gl:${st==='na'?'transparent':'var(--v'+st+')'};background:${st==='na'?'var(--mute)':'var(--v'+st+')'}"></i></div></button>`}).join('')}</div>
  <p class="sync">算法：近兩週每週平均。主要肌群 1 組、輔助 0.5 組；少於 5 下的組不算；同一次訓練同一肌群超過 10 組，多的每組算半組。綠色區間是建議範圍。<br><button class="lnk" data-act="src">資料來源與算法</button></p>`;
 }else{
  const list=MK.filter(m=>m!=='hipflex').map(k=>Object.assign({k},rec[k])).sort((a,b)=>a.pct-b.pct);
  const nOk=list.filter(o=>o.pct>=100).length,last=S.workouts[0];
  html+=`<div class="card three"><div><b>${last?Math.floor((Date.now()-(last.end||last.start))/DAY):'–'}</b><span>距上次訓練（天）</span></div><div><b style="color:var(--s-ok)">${nOk}</b><span>已恢復</span></div><div><b style="color:var(--s-mid)">${list.length-nOk}</b><span>恢復中</span></div></div>
  <div class="card">${list.map(o=>`<button class="bar" data-act="mus" data-m="${o.k}"><div class="l">${M[o.k]}<span>${o.pct}%</span></div><div class="tr"><i style="width:${o.pct}%;--gl:${RG(o.pct)[0]};background:linear-gradient(90deg,${RG(o.pct)[0]},${RG(o.pct)[1]})"></i></div>${o.pct<100?`<small class="mute">約 ${o.left} 小時後恢復</small>`:''}</button>`).join('')}</div>
  <p class="sync">算法：每一組都會累積疲勞，疲勞隨時間消退；大肌群（腿、臀、下背）消退得慢，小肌群快。離心為主的動作和 4 週沒做過的動作疲勞較多。只是參考，身體感覺優先。<br><button class="lnk" data-act="src">資料來源與算法</button></p>`;
 }
 return html;
}
const sugRow=e=>`<div class="sug"><button class="tb" data-act="exinfo" data-id="${esc(e.id)}" aria-label="${esc(e.n)} 動作說明">${thumb(e)}</button><div class="t"><b>${esc(e.n)}</b><span>${dose(e)}</span></div><button class="addb" data-act="sugadd" data-id="${esc(e.id)}">加入範本</button></div>`;
function shMus(m){const v=weekVol(),rec=recovery()[m],ok=enough(),st=ok?vstat(m,v[m]):'na',r=VOL[m];
 const cls=x=>x===m?'p':'';
 const used={};wIn(28).forEach(w=>w.ex.forEach(x=>{const e=exById(x.id);if(e.p.includes(m)||e.s.includes(m))used[x.id]=(used[x.id]||0)+x.sets.length}));
 const ul=Object.keys(used).sort((a,b)=>used[b]-used[a]);
 return {title:M[m],body:`<div class="card mrow"><div class="bodies bsm"><figure>${bodySvg('f',cls)}</figure><figure>${bodySvg('b',cls)}</figure></div><div>
  ${r?`<div class="ml">每週有效組數</div><b class="num" style="font-size:23px">${fmtKg(Math.round(v[m]*10)/10)}</b> <span class="mute">／ 建議 ${r[0]?r[0]+'–':'最多 '}${r[1]}</span><div style="margin-top:4px"><span class="st ${st}">${ok?VST[st]:'資料不足'}</span></div>`:'<div class="ml">這個肌群沒有每週組數建議，跟著其他動作一起練到就好。</div>'}
  <div class="ml">恢復</div><b style="color:var(${rec.pct>=100?'--s-ok':rec.pct>=60?'--s-mid':'--s-low'})">${rec.pct>=100?'已恢復':rec.pct+'%，約 '+rec.left+' 小時'}</b>${rec.last?`<div class="ml">上次練到：${ago(rec.last)}</div>`:''}</div></div>
 ${m==='fdelt'?'<p class="mute" style="font-size:13px;margin:var(--space-s) 4px 0">肩膀前束在各種推的動作裡都會練到，通常不必另外加。</p>':''}
 ${ul.length?`<div class="h2"><h2>近 4 週練到它的動作</h2></div><div class="card" style="padding-block:4px">${ul.slice(0,5).map(id=>{const e=exById(id);return `<div class="sug" style="margin:var(--space-xs) 0"><button class="tb" data-act="exinfo" data-id="${esc(id)}" aria-label="${esc(e.n)} 動作說明">${thumb(e)}</button><div class="t"><b>${esc(e.n)}</b><span>${used[id]} 組 · ${e.p.includes(m)?'主要':'輔助'}</span></div></div>`}).join('')}</div>`:''}
 <div class="h2"><h2>建議動作</h2></div><div class="card" style="padding-top:6px">${sugFor(m,4).map(sugRow).join('')||'<p class="mute">動作庫裡沒有以這個肌群為主的動作。</p>'}</div>`}}
/* exercise detail: start/end drawings, muscles, personal numbers */
function shEx(id){const e=exById(id),a0=artSvg(id,0),a1=artSvg(id,1);
 const b=canE1(e)?bestOf(id):null,l=lastOf(id),cnt=S.workouts.filter(w=>w.ex.some(x=>x.id===id)).length;
 let top=null;S.workouts.forEach(w=>w.ex.forEach(x=>{if(x.id===id&&x.sets.length){const bs=bestSet(x.sets);if(!top||(+bs.kg||0)>(+top.kg||0)||((+bs.kg||0)===(+top.kg||0)&&(+bs.r||0)>(+top.r||0)))top=bs}}));
 return {title:e.n,body:`${a0?(ART[id].length<2?`<div class="exart one" aria-hidden="true"><div class="fr">${a0}</div></div>`:`<div class="exart" aria-hidden="true"><div class="fr">${a0}<span class="n">1</span></div><div class="fr">${a1}<span class="n">2</span></div></div>`):''}
 <p class="exen">${esc(e.en||'自訂動作')} · ${EQ[e.eq]||''}${e.u==='s'?' · 以秒計':''}</p>
 <div class="card mrow"><div class="bodies bsm"><figure>${exBody(e,'f')}<figcaption>正面</figcaption></figure><figure>${exBody(e,'b')}<figcaption>背面</figcaption></figure></div>
 <div><div class="ml"><i style="background:var(--vlow2)"></i>主要肌群</div><b>${esc(e.p.map(m=>M[m]).join('、'))}</b>${e.s.length?`<div class="ml"><i style="background:var(--vlow)"></i>輔助肌群</div><div>${esc(e.s.map(m=>M[m]).join('、'))}</div>`:''}<div class="ml">建議</div><div style="white-space:nowrap">${dose(e)}</div><div>休息 ${(t=>t>=120&&t%60===0?t/60+' 分鐘':t+' 秒')(restFor(e))}</div></div></div>
 <div class="card three"><div><b>${cnt}</b><span>做過次數</span></div><div><b>${b?fmtKg(Math.round(b.v*2)/2):top?esc(fmtSet(top,e)).replace(' × ','×'):'–'}</b><span>${b?'估計 1RM（kg）':'最佳一組'}</span></div><div><b>${l?ago(l.w.start).replace(' 天前','天'):'–'}</b><span>上次</span></div></div>
 ${l?`<p class="mute" style="margin:var(--space-m) 4px 0;font-size:14px">上次 ${fmtD(l.w.start)}：${l.sets.map(s=>fmtSet(s,e)).join('、')}</p>`:''}`}}
/* ---------- coach ---------- */
const CHK='fitlog.chat';let CHAT=[];try{CHAT=JSON.parse(localStorage.getItem(CHK)||'[]')}catch(e){}
const saveChat=()=>{CHAT=CHAT.slice(-40);try{localStorage.setItem(CHK,JSON.stringify(CHAT))}catch(e){}};
let SAMPLE;
const QS=['我近兩週哪個部位練不夠？怎麼補？','我哪個動作卡關了？下次該加重還是加次數？','依恢復狀況，今天練什麼最好？','幫我把最常用的範本壓到 45 分鐘內','我的推拉和前後腿平衡嗎？'];
const RULES=`你是專業健身教練，也是運動科學博士，在使用者的健身記錄 app 裡回答問題。
回答方式：
・繁體中文、台灣用語。先講結論，再給理由。全文約 150 字內，除非使用者要求詳細。
・一定要給具體數字：組數、次數、重量（kg）、休息秒數或天數。
・只根據 <資料> 判斷；資料不足就直說，並說明要多記錄什麼。
・建議動作時用 <資料> 的 library 裡的中文名，方便使用者在 app 裡找到。
・不要用 Markdown 符號（不要 **、#、表格）。條列用「・」開頭，用換行分段。
安全：
・提到胸痛、胸悶、暈眩、呼吸困難：請他立刻停止運動，必要時就醫或撥打 119。
・關節或肌肉疼痛、麻木、刺痛，或疼痛超過 10 分裡的 3 分：先停做會痛的動作，請物理治療師或醫師評估，不做診斷。
・不給藥物、補充劑劑量（蛋白質除外）或極端節食建議。蛋白質建議每公斤體重每天 1.6–2.2 公克。
實證守則：
・每個肌群每週 10–20 個有效組（接近力竭、5 下以上）效果最好；新手 10 組左右就夠。
・同一次訓練同一肌群超過約 10 組，效益遞減，分到兩天練較好。
・每個肌群每週至少練 2 次。
・漸進超負荷用雙重進步法：所有組都做到次數範圍上限再加重（上肢約 +2.5 kg、下肢約 +5 kg、啞鈴 +2 kg）。
・大型複合動作休息 2–3 分鐘，孤立動作 1–2 分鐘。
・同一肌群大量訓練後間隔 48–72 小時；離心為主或新動作會更痠。
・拉與推的組數約 1：1；股四頭與腿後組數比不超過約 1.5。`;
function coachData(){const p=S.profile,v=weekVol(),rec=recovery(),now=Date.now();
 const e1={};S.workouts.filter(w=>w.start>=now-90*DAY).slice().reverse().forEach(w=>w.ex.forEach(x=>{const e=exById(x.id);if(!canE1(e))return;const b=Math.max(0,...x.sets.map(s=>e1rm(x.id,s)));if(!b)return;(e1[e.n]=e1[e.n]||[]).push(fmtD(w.start)+' '+Math.round(b))}));
 const tp=p.tpls.slice().sort(byLast);
 return {today:fmtD(now),profile:{bodyweight_kg:p.bw||'未填',goal:p.goal||'未填',experience:p.yrs||'未填',injuries:p.inj||'無'},
  workouts_last_28_days:wIn(28).slice(0,24).map(w=>({date:fmtD(w.start),minutes:Math.round(((w.end||w.start)-w.start)/6e4),exercises:w.ex.map(x=>{const e=exById(x.id);return e.n+'：'+x.sets.map(s=>s.kg!==''&&+s.kg>0?`${s.r}${e.u==='s'?'秒':''}×${fmtKg(s.kg)}kg`:`${s.r}${unit(e)}`).join('、')})})),
  weekly_effective_sets:enough()?VK.map(m=>`${M[m]} ${fmtKg(Math.round(v[m]*10)/10)} 組（建議 ${VOL[m][0]}–${VOL[m][1]}，${VST[vstat(m,v[m])]}）`):'近兩週少於 2 次訓練，資料不足',
  recovery:MK.filter(m=>rec[m].pct<100).map(m=>`${M[m]} ${rec[m].pct}%，約 ${rec[m].left} 小時後恢復`),
  balance_4_weeks:(balance()||[]).map(b=>`${b.n}：${b.v}（${b.s==='ok'?'OK':'需要調整'}）`),
  e1rm_trend_90_days:e1,
  templates:tp.slice(0,8).map(t=>({name:t.name,last_used:t.last?fmtD(t.last):'沒用過',exercises:t.ex.map(x=>`${exById(x.id).n} ${x.sets.length}組×${x.sets[0]?.r||''}`)})),
  active_workout:S.active?{name:S.active.name,exercises:S.active.ex.map(x=>exById(x.id).n)}:null,
  library:LIB.map(e=>`${e.n}（${e.p.map(m=>M[m]).join('/')}）`).join('、')}}
async function coachAsk(q){q=(q||'').trim();if(!q||UI.busy)return;if(!SAMPLE){toast('教練目前無法使用');return}
 CHAT.push({r:'u',t:q});const a={r:'a',t:''};CHAT.push(a);UI.busy=true;UI.cq='';const row=!!document.querySelector('#main .qs.qr');flipY(CQ,()=>render());if(!RM()){document.querySelectorAll('#main .msg').forEach((m,k,l)=>{if(k>=l.length-2)m.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:240,delay:(k-l.length+2)*70,easing:'ease-out',fill:'backwards'})});const qs=document.querySelector('#main .qs');if(qs&&!row)qs.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'})}scrollChat();
 const prior=CHAT.slice(0,-2),hist=[];prior.forEach((m,i)=>{if(!m.t||m.err)return;if(m.r==='u'&&(!prior[i+1]||prior[i+1].err||!prior[i+1].t))return;hist.push({role:m.r==='u'?'user':'assistant',content:m.t})});hist.splice(0,Math.max(0,hist.length-8));hist.push({role:'user',content:q});
 while(hist.length&&hist[0].role!=='user')hist.shift();
 hist[hist.length-1]={role:'user',content:RULES+'\n\n<資料>\n'+JSON.stringify(coachData())+'\n</資料>\n\n使用者的問題：'+q};
 try{const res=await SAMPLE(hist,{cache:false,onText:({text})=>{a.t=text;const n=document.querySelector('.msg.live');if(n&&n.textContent!==text)flipY(CQ,()=>{n.textContent=text},200)}});
  a.t=(res&&res.text)||a.t||'（沒有回答）';if(res&&res.truncated)a.t+='\n（回答太長，後面被截掉了）'}
 catch(e){a.err=true;const c=e&&e.code;if(c==='not_granted'){UI.denied=true;a.t='你沒有允許這個頁面詢問 Claude，所以教練問答關閉了。重新整理頁面可以再選一次。'}else if(c==='rate_limited')a.t='問得有點快，請過一分鐘再試。';else a.t='教練暫時沒有回應，請稍後再試。';if(e&&e.text)a.t=e.text+'\n\n'+a.t}
 UI.busy=false;saveChat();flipY(CQ,()=>render());scrollChat()}
const CQ=['#main .qs','#main .comp','#main .sync'];
function scrollChat(){requestAnimationFrame(()=>{if(route()!=='coach')return;window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'})})}
function vCoach(){
 const n=CHAT.length,on=SAMPLE&&!UI.denied;
 return `<div class="top"><h1>教練</h1><button class="ib" data-act="me" aria-label="個人資料">${ic('user')}</button>${n?`<button class="ib" data-act="chatclr" aria-label="清除對話">${ic('trash')}</button>`:''}</div>
 <p class="lead">我會看你的訓練紀錄回答，問什麼都可以。</p>
 ${!S.profile.bw||!S.profile.goal?`<button class="card nudge" data-act="me">${ic('user')}<span>先填體重和目標，建議會更準</span>${ic('next')}</button>`:''}
 <div class="chat" aria-live="polite">${CHAT.map((m,i)=>`<div class="msg ${m.r}${m.err?' err':''}${UI.busy&&i===n-1?' live':''}">${esc(m.t)}</div>`).join('')}</div>
 ${SAMPLE===undefined?'<div class="empty">連線中…</div>':!on?`<div class="empty">${UI.denied?'教練問答已關閉。重新整理頁面可以再次允許。':'教練問答要在 Claude 裡打開這個頁面才能用。'}</div>`:
 `<div class="qs ${n?'qr':''}">${QS.map((q,i)=>`<button data-act="cq" data-i="${i}" ${UI.busy?'disabled':''}>${esc(q)}</button>`).join('')}</div>
 <div class="comp glass"><textarea id="cin" rows="1" placeholder="問教練…" aria-label="輸入問題" enterkeyhint="send">${esc(UI.cq||'')}</textarea><button data-act="csend" aria-label="送出" ${UI.busy?'disabled':''}>${ic('send')}</button></div>`}
 <p class="sync">回答由 Claude 依你的紀錄產生，只供參考，不能取代醫師或物理治療師。<br><button class="lnk" data-act="src">資料來源</button></p>`}
function shMe(){const p=S.profile,opt=(a,v)=>`<option value="">未填</option>`+a.map(g=>`<option ${v===g?'selected':''}>${g}</option>`).join('');
 return {title:'個人資料',body:`<label class="fld">體重（kg）<input id="mbw" inputmode="decimal" value="${esc(p.bw||'')}" placeholder="例如 70" autocomplete="off"></label>
 <label class="fld">目標<select id="mgoal">${opt(['增肌','力量','減脂','健康與體能'],p.goal)}</select></label>
 <label class="fld">重訓年資<select id="myrs">${opt(['未滿 1 年','1–3 年','3 年以上'],p.yrs)}</select></label>
 <label class="fld">傷病或限制（選填）<input id="minj" value="${esc(p.inj||'')}" placeholder="例如：右肩夾擠、下背曾受傷" autocomplete="off"></label>
 <p class="mute" style="font-size:12px;margin:var(--space-l) 4px 0">體重用來估算引體向上、雙槓撐體等徒手動作的負重。這些資料存在你的紀錄裡，只在你問教練時一起送給 Claude。</p>${bkSec()}`}}

/* ---------- Google Drive sync via the user's own Apps Script, plus file export/import ----------
 每次存檔幾秒後自動同步；打開 App、回到前景、連上網路時也會同步。
 同步＝先抓 Drive 最新一份合併進來（依 id 合併，較新的修改勝出，刪掉的不會被救回），
 合併後如果這台和雲端不一樣才上傳。沒網路時先記成「待上傳」，之後自動補傳。 */
const BK='fitlog.backup';let BKS={};try{BKS=JSON.parse(localStorage.getItem(BK)||'{}')||{}}catch(e){BKS={}}
const bkSave=()=>{try{localStorage.setItem(BK,JSON.stringify(BKS))}catch(e){}};
const snap=()=>({app:'fitlog',v:1,at:Date.now(),profile:S.profile,workouts:S.workouts});
const bkOk=u=>/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u||'');
const bkFetch=(o)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);return fetch(BKS.url,Object.assign({signal:c.signal},o||{})).then(r=>r.json()).finally(()=>clearTimeout(t))};
/* 內容指紋：鍵排序、紀錄依 id 排序，不同裝置存的同一份資料會得到同一個值 */
const canon=o=>Array.isArray(o)?'['+o.map(canon).join(',')+']':o&&typeof o==='object'?'{'+Object.keys(o).filter(k=>k!=='kind'&&o[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(o[k])).join(',')+'}':JSON.stringify(o===undefined?null:o);
const bkHash=(p,ws)=>{const t=canon({p:p||null,w:(ws||[]).filter(w=>w&&w.id).slice().sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)});let h=5381;for(let i=0;i<t.length;i++)h=(h*33+t.charCodeAt(i))|0;return t.length+':'+h};
const bkCode=()=>`// 健身計時記錄：Google Drive 同步（貼到 script.google.com）
// 網址本身就是通行證，不要分享給別人。每天留一份檔案，當天的變更會更新同一個檔案。
const FOLDER = '健身紀錄備份';
function folder_() { const it = DriveApp.getFoldersByName(FOLDER); return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function files_() { const a = [], it = folder_().getFiles(); while (it.hasNext()) { const f = it.next(); if (/^fitlog-.*\\.json$/.test(f.getName())) a.push(f); } return a.sort((x, y) => y.getLastUpdated() - x.getLastUpdated()); }
function doPost(e) {
  let d; try { d = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, err: 'data' }); }
  if (!d || d.app !== 'fitlog' || !Array.isArray(d.workouts) || !d.workouts.length) return out_({ ok: false, err: 'data' });
  const name = 'fitlog-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd') + '.json';
  const it = folder_().getFilesByName(name), body = JSON.stringify(d);
  if (it.hasNext()) it.next().setContent(body); else folder_().createFile(name, body, 'application/json');
  return out_({ ok: true, name: name });
}
function doGet() {
  const f = files_()[0];
  return out_({ ok: true, name: f ? f.getName() : null, data: f ? JSON.parse(f.getBlob().getDataAsString()) : null });
}
`;
const bkErr=e=>e&&e.name==='AbortError'?'Apps Script 太久沒回應':navigator.onLine===false?'沒有網路':'連不上 Apps Script，請檢查網址和部署設定（存取權要選「任何人」）';
let bkT=0,bkSeq=0,bkTry=0,bkRetry=0;
/* 存檔時呼叫：記成待上傳，5 秒內沒有新的變更就同步 */
function bkMark(){fbMark();if(!bkOk(BKS.url))return;bkSeq++;if(!BKS.dirty){BKS.dirty=Date.now();bkSave()}clearTimeout(bkT);bkT=setTimeout(()=>bkSync(false),5000)}
async function bkSync(manual){if(!bkOk(BKS.url)){if(manual)toast('先貼上 Apps Script 的網址');return false}
 if(bkSync.busy){if(manual)bkSync.again=true;else bkSync.later=true;return false}
 clearTimeout(bkT);clearTimeout(bkRetry);bkSync.busy=true;bkTry=Date.now();bkStat('同步中…');if(manual)toast('同步中…',20000);
 const seq=bkSeq;let ok=false,n=0,up=false;
 try{const g=await bkFetch();if(!g||!g.ok)throw new Error('Apps Script 回傳錯誤，請確認貼上的是最新的程式碼');
  let rh='';if(g.data&&g.data.app==='fitlog'){rh=bkHash(g.data.profile,g.data.workouts);n=restoreFrom(g.data,true)}
  if(S.workouts.length&&bkHash(S.profile,S.workouts)!==rh){const j=await bkFetch({method:'POST',body:JSON.stringify(snap())});if(!j||!j.ok)throw new Error('Apps Script 回傳錯誤，請確認貼上的是最新的程式碼');up=true}
  BKS.last=Date.now();BKS.err='';BKS.fails=0;if(seq===bkSeq)BKS.dirty=0;ok=true;
  if(manual)toast(n?`已同步，帶回 ${n} 筆其他裝置的紀錄`:up?'已同步到 Google Drive':'已經是最新的了')}
 catch(e){BKS.err=e&&e.message&&/Apps Script 回傳/.test(e.message)?e.message:bkErr(e);if(navigator.onLine!==false)BKS.fails=(BKS.fails||0)+1;if(manual)toast(navigator.onLine===false?'沒有網路，連上後會自動同步':'同步失敗')}
 bkSave();bkSync.busy=false;bkStat();
 if(!ok){const d=isoD(Date.now());if(!manual&&BKS.fails>=3&&BKS.nag!==d){BKS.nag=d;bkSave();toast('Google Drive 同步一直失敗，到「個人資料」看看',4000)}
  if(BKS.dirty)bkRetry=setTimeout(()=>bkSync(false),Math.min(10,Math.max(1,BKS.fails||1))*60e3)}
 if(bkSync.again||bkSync.later){const m=!!bkSync.again;bkSync.again=bkSync.later=false;if(ok||m)setTimeout(()=>bkSync(m),ok?500:0)}
 return ok}
/* 打開、回到前景、連上網路：抓最新的；離開前景：有待上傳就馬上傳 */
document.addEventListener('visibilitychange',()=>{if(!bkOk(BKS.url))return;if(document.hidden){if(BKS.dirty)bkSync(false)}else if(BKS.dirty||Date.now()-bkTry>30e3)bkSync(false)});
window.addEventListener('online',()=>{if(bkOk(BKS.url))bkSync(false)});
window.addEventListener('offline',()=>bkStat());
/* ---------- 帳號同步（Firebase）：Email＋密碼登入，紀錄存在 Firestore 的 users/{uid}，每個人只能讀寫自己的 ----------
 12/15 Allen：其他人不會用 Apps Script，要能登入帳號就同步。不載 Firebase SDK，直接打它的網路 API（REST）。
 同步邏輯和 Drive 一樣：抓雲端最新一份、依 id 合併、有差異才上傳；上傳時帶「版本比對」，兩支手機同時存檔會自動重抓重合併。
 金鑰（apiKey）是公開值，不是密碼；誰能讀寫什麼由 Firestore 的安全規則管。 */
const FBC={apiKey:'AIzaSyCEUC4Dsc1hHbCEjIk5Xnmc81e1D3PQjAs',projectId:'fitnesspro-9b29b'};
const FB_K='fitlog.fb';let FBS={};try{FBS=JSON.parse(localStorage.getItem(FB_K)||'{}')||{}}catch(e){FBS={}}
const fbSave=()=>{try{localStorage.setItem(FB_K,JSON.stringify(FBS))}catch(e){}};
const fbOn=()=>!!(FBS.rt&&FBS.uid);
const FBE={EMAIL_EXISTS:'這個 Email 已經註冊過了，請改按「登入」',INVALID_LOGIN_CREDENTIALS:'Email 或密碼不對',INVALID_PASSWORD:'密碼不對',EMAIL_NOT_FOUND:'找不到這個 Email，請先按「建立帳號」',WEAK_PASSWORD:'密碼至少要 6 個字',INVALID_EMAIL:'Email 格式不對',MISSING_PASSWORD:'請輸入密碼',MISSING_EMAIL:'請輸入 Email',TOO_MANY_ATTEMPTS_TRY_LATER:'試太多次了，請稍後再試',USER_DISABLED:'這個帳號已停用',OPERATION_NOT_ALLOWED:'後台還沒開啟 Email 登入',PERMISSION_DENIED:'沒有權限，請確認 Firestore 的安全規則已發布',INVALID_ARGUMENT:'資料太大或格式不對，上傳失敗'};
const fbMsg=m=>{const k=String(m||'').split(/[ :]/)[0];return FBE[k]||(navigator.onLine===false?'沒有網路':'連不上雲端，請稍後再試')};
async function fbPost(url,body,form){const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);try{const r=await fetch(url,{method:'POST',signal:c.signal,headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error&&j.error.message||'HTTP '+r.status);e.fb=1;throw e}return j}finally{clearTimeout(t)}}
const fbAuth=(path,b)=>fbPost(`https://identitytoolkit.googleapis.com/v1/accounts:${path}?key=${FBC.apiKey}`,b);
function fbTok(j){FBS.uid=j.localId||j.user_id||FBS.uid;FBS.rt=j.refreshToken||j.refresh_token||FBS.rt;FBS.it=j.idToken||j.id_token;FBS.exp=Date.now()+(+(j.expiresIn||j.expires_in)||3600)*1000-60e3;fbSave()}
async function fbToken(){if(FBS.it&&Date.now()<FBS.exp)return FBS.it;const j=await fbPost(`https://securetoken.googleapis.com/v1/token?key=${FBC.apiKey}`,`grant_type=refresh_token&refresh_token=${encodeURIComponent(FBS.rt)}`,true);fbTok(j);return FBS.it}
const fbDoc=()=>`https://firestore.googleapis.com/v1/projects/${FBC.projectId}/databases/(default)/documents/users/${FBS.uid}`;
async function fbReq(url,o){const t=await fbToken(),c=new AbortController(),tm=setTimeout(()=>c.abort(),20000);try{const r=await fetch(url,Object.assign({signal:c.signal},o,{headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'}}));const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error&&j.error.status||'HTTP '+r.status);e.code=r.status;e.fb=1;throw e}return j}finally{clearTimeout(tm)}}
async function fbGet(){try{const j=await fbReq(fbDoc());let d=null;try{d=JSON.parse(j.fields.data.stringValue)}catch(e){}return {d,ut:j.updateTime}}catch(e){if(e.code===404)return {d:null,ut:null};throw e}}
const fbPut=ut=>fbReq(fbDoc()+`?updateMask.fieldPaths=data&updateMask.fieldPaths=at&currentDocument.${ut?'updateTime='+encodeURIComponent(ut):'exists=false'}`,{method:'PATCH',body:JSON.stringify({fields:{data:{stringValue:JSON.stringify(snap())},at:{integerValue:String(Date.now())}}})});
let fbT=0,fbSeq=0,fbTry=0,fbRetry=0;const fbBad=/TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|USER_DISABLED|CREDENTIAL_TOO_OLD/;
function fbMark(){if(!fbOn())return;fbSeq++;if(!FBS.dirty){FBS.dirty=Date.now();fbSave()}clearTimeout(fbT);fbT=setTimeout(()=>fbSync(false),5000)}
async function fbSync(manual){if(!fbOn()){if(manual)toast('先登入帳號');return false}
 if(fbSync.busy){if(manual)fbSync.again=true;else fbSync.later=true;return false}
 clearTimeout(fbT);clearTimeout(fbRetry);fbSync.busy=true;fbTry=Date.now();fbStat('同步中…');if(manual)toast('同步中…',20000);
 const seq=fbSeq;let ok=false,n=0,up=false;
 try{for(let k=0;k<4;k++){const g=await fbGet();let rh='';
   if(g.d&&g.d.app==='fitlog'){rh=bkHash(g.d.profile,g.d.workouts);n+=restoreFrom(g.d,true)}
   if(S.workouts.length&&bkHash(S.profile,S.workouts)!==rh){try{await fbPut(g.ut);up=true;break}catch(e){if(k<3&&(e.code===409||/FAILED_PRECONDITION|ABORTED|ALREADY_EXISTS/.test(e.message)))continue;throw e}}else break}
  FBS.last=Date.now();FBS.err='';FBS.fails=0;if(seq===fbSeq)FBS.dirty=0;ok=true;
  if(manual)toast(n?`已同步，帶回 ${n} 筆其他裝置的紀錄`:up?'已同步到你的帳號':'已經是最新的了')}
 catch(e){if(e&&e.fb&&fbBad.test(e.message)){FBS.rt='';FBS.it='';FBS.err='登入過期了，請重新登入'}else FBS.err=fbMsg(e&&e.message);
  if(navigator.onLine!==false)FBS.fails=(FBS.fails||0)+1;if(manual)toast(navigator.onLine===false?'沒有網路，連上後會自動同步':'同步失敗')}
 fbSave();fbSync.busy=false;fbStat();
 if(!ok&&fbOn()&&FBS.dirty)fbRetry=setTimeout(()=>fbSync(false),Math.min(10,Math.max(1,FBS.fails||1))*60e3);
 if(fbSync.again||fbSync.later){const m=!!fbSync.again;fbSync.again=fbSync.later=false;if(ok||m)setTimeout(()=>fbSync(m),ok?500:0)}
 return ok}
document.addEventListener('visibilitychange',()=>{if(!fbOn())return;if(document.hidden){if(FBS.dirty)fbSync(false)}else if(FBS.dirty||Date.now()-fbTry>30e3)fbSync(false)});
window.addEventListener('online',()=>{if(fbOn())fbSync(false)});
window.addEventListener('offline',()=>fbStat());
function fbStText(){if(!fbOn())return FBS.err?`<span style="color:var(--s-low)">${esc(FBS.err)}</span>`:'';
 if(FBS.dirty&&navigator.onLine===false)return '沒有網路，新的紀錄先存在這支手機，連上後自動上傳';
 if(FBS.err)return `<span style="color:var(--s-low)">同步失敗：${esc(FBS.err)}</span>${FBS.dirty?'，會自動再試':''}${FBS.last?`<br>上次成功：${bkAgo(FBS.last)}`:''}`;
 if(FBS.dirty)return '有新的變更，馬上自動上傳';
 return FBS.last?`上次同步：${bkAgo(FBS.last)}`:'已登入，還沒同步過'}
function fbStat(t){const e=document.getElementById('fbst');if(e)e.innerHTML=t||fbStText()}
async function fbSign(sign){const em=(($('#fbem')||{}).value||'').trim(),pw=($('#fbpw')||{}).value||'';if(!em||!pw){fbStat(esc(em?'請輸入密碼':'請輸入 Email 和密碼'));return}
 fbStat('處理中…');
 try{const j=await fbAuth(sign?'signUp':'signInWithPassword',{email:em,password:pw,returnSecureToken:true});
  if(FBS.linked&&FBS.linked!==j.localId&&!confirm('這支手機上的紀錄原本屬於另一個帳號。\n繼續登入的話，這些紀錄會合併進這個帳號。\n\n要繼續嗎？')){fbStat('已取消');return}
  FBS.email=j.email||em;FBS.linked=j.localId;FBS.err='';FBS.fails=0;fbTok(j);renderSheet();toast(sign?'帳號建好了，開始同步':'登入成功，開始同步');fbSync(true)}
 catch(e){fbStat(esc(fbMsg(e&&e.message)))}}
async function fbReset(){const em=(($('#fbem')||{}).value||'').trim();if(!em){fbStat('先輸入 Email，再按「忘記密碼」');return}
 try{await fbAuth('sendOobCode',{requestType:'PASSWORD_RESET',email:em});fbStat('已寄出重設密碼的信，請到信箱收（也看看垃圾郵件）')}catch(e){fbStat(esc(fbMsg(e&&e.message)))}}
function fbOut(){if(!confirm('要登出嗎？\n這支手機上的紀錄會保留，雲端的紀錄也不受影響。'))return;clearTimeout(fbT);clearTimeout(fbRetry);FBS={linked:FBS.linked};fbSave();renderSheet();toast('已登出')}
function fbSec(){const on=fbOn();
 return `<div class="h2 bkh"><h2>帳號同步</h2></div>
 <div class="card bk"><b>${on?'已登入：'+esc(FBS.email||''):'用 Email 登入，紀錄自動同步'}</b>
 <p class="mute">${on?'紀錄會自動同步到你的帳號，換手機登入同一個帳號就能帶回來。每個人的紀錄分開存，別人看不到。':'建立一個帳號，紀錄就會自動存到雲端，換手機、換瀏覽器登入同一個帳號就能帶回來。不用設定任何東西。每個人的紀錄分開存，別人看不到。'}</p>
 ${on?'':`<label class="fld">Email<input id="fbem" type="email" value="${esc(FBS.email||'')}" placeholder="you@example.com" autocomplete="username" autocapitalize="off" spellcheck="false" inputmode="email"></label>
 <label class="fld">密碼（至少 6 個字）<input id="fbpw" type="password" placeholder="密碼" autocomplete="current-password"></label>`}
 <p class="bkst" id="fbst">${fbStText()}</p>
 <div class="bkb">${on?`<button class="big" data-act="fbnow">立即同步</button><button class="big" data-act="fbout">登出</button>`:`<button class="big pri" data-act="fblogin">登入</button><button class="big" data-act="fbsignup">建立帳號</button>`}</div>
 ${on?'':`<button class="lnk" data-act="fbreset">忘記密碼</button>`}</div>`}
const bkAgo=t=>{const m=Math.floor((Date.now()-t)/60e3);return m<1?'剛剛':m<60?m+' 分鐘前':m<24*60?Math.floor(m/60)+' 小時前':fmtD(t)+' '+hm(t)};
function bkStText(){if(!bkOk(BKS.url))return '還沒設定';
 if(BKS.dirty&&navigator.onLine===false)return '沒有網路，新的紀錄先存在這支手機，連上後自動上傳';
 if(BKS.err)return `<span style="color:var(--s-low)">同步失敗：${esc(BKS.err)}</span>${BKS.dirty?'，會自動再試':''}${BKS.last?`<br>上次成功：${bkAgo(BKS.last)}`:''}`;
 if(BKS.dirty)return '有新的變更，馬上自動上傳';
 return BKS.last?`上次同步：${bkAgo(BKS.last)}`:'已設定，還沒同步過'}
function bkStat(t){const e=document.getElementById('bkst');if(e)e.innerHTML=t||bkStText()}
function restoreFrom(d,quiet){if(!d||d.app!=='fitlog'||!Array.isArray(d.workouts)){if(!quiet)toast('這不是健身紀錄的備份檔');return 0}
 const del=new Set((S.profile.del||[]).concat(d.profile&&d.profile.del||[])),map=new Map(S.workouts.map(w=>[w.id,w]));let n=0;
 for(const w of d.workouts){if(!w||!w.id||del.has(w.id))continue;const o=map.get(w.id);if(!o||(w.t||0)>(o.t||0)){map.set(w.id,w);n++;put(w.id,Object.assign({kind:'w'},w))}}
 for(const id of del)if(map.has(id)){map.delete(id);put(id,DEL);n++}
 S.workouts=[...map.values()].sort((x,y)=>y.start-x.start);
 let pc=false;if(d.profile&&(d.profile.t||0)>(S.profile.t||0)){S.profile=clone(d.profile);migrate();pc=true}
 const dl=S.profile.del||[];if(del.size>dl.length){S.profile.del=[...del];pc=true}if(pc)put('profile',S.profile);
 if(n||pc){cache();render()}return n}
async function bkExport(){const name='fitlog-'+isoD(Date.now())+'.json',blob=new Blob([JSON.stringify(snap())],{type:'application/json'});
 if(window.claude&&claude.use){let dl=null;try{dl=await claude.use('downloads')}catch(e){}if(dl){try{await dl.save({filename:name,data:JSON.stringify(snap())});toast('已存成備份檔')}catch(e){if(!e||e.code!=='declined')toast('這裡存不了檔案，請改用網址版')}return}}
 try{const f=new File([blob],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'健身紀錄備份'});return}}catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
let bkAdv=false;
document.addEventListener('toggle',e=>{if(e.target.id==='bkadv')bkAdv=e.target.open},true);
function bkSec(){const on=bkOk(BKS.url),st=bkStText();
 return fbSec()+`<div class="h2 bkh"><h2>備份</h2></div>
 <details class="card bk bkadv" id="bkadv"${bkAdv?' open':''}><summary>進階：Google Drive 備份<span class="mute">（額外一份，一般不用設定）</span></summary><b>Google Drive 自動同步</b><p class="mute">設定一次後，每次存檔都會自動存進你的 Google Drive「健身紀錄備份」資料夾，打開 App 時也會自動抓最新的紀錄，不用手動備份或還原。沒網路時先存在這支手機，連上後自動補傳。換手機時，在新手機貼上同一個網址，紀錄就會自動回來。</p><p class="bkst" id="bkst">${st}</p>
 ${on?'':`<ol class="bksteps"><li>按「複製程式碼」。</li><li>到 script.google.com 按「新專案」，刪掉原本的內容後貼上。</li><li>按「部署 → 新增部署作業」，類型選「網頁應用程式」，執行身分選「我」，存取權選「任何人」，按「部署」並允許存取。</li><li>把產生的網址貼到下面。</li></ol>`}
 ${on?'':`<div class="bkb"><button class="big pri" data-act="bkcode">複製程式碼</button></div>`}
 <label class="fld">Apps Script 網址<input id="bkurl" value="${esc(BKS.url||'')}" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="url"></label>
 ${on?`<div class="bkb"><button class="big" data-act="bknow">立即同步</button></div>`:''}
 <details class="bkd"><summary>${on?'Apps Script 程式碼（重新設定時用）':'看程式碼'}</summary><textarea readonly rows="8">${esc(bkCode())}</textarea>${on?`<button class="lnk" data-act="bkcode">複製程式碼</button>`:''}</details></details>
 <div class="card bk"><b>備份檔</b><p class="mute">手動存一份檔案，或把 Claude 版、別台裝置的紀錄搬過來。要用 Drive 裡較舊的備份，先下載那個檔案再按「匯入備份檔」。</p><div class="bkb"><button class="big" data-act="bkexp">匯出備份檔</button><button class="big" data-act="bkimp">匯入備份檔</button></div><input type="file" id="bkfile" accept=".json,application/json" hidden></div>`}
function shSrc(){return {title:'資料來源與算法',body:`<div class="src">
 <h4>動作插圖</h4><p>Open Exercise Art，作者 Alex Mollard，CC BY-SA 4.0 授權（creativecommons.org/licenses/by-sa/4.0）。原始專案：github.com/AlexMollard/Open-Exercise-Art。插圖由 AI 生成，再經作者審閱。本 App 做了裁切，並把線條改成配合淺色、深色模式的單色；少數動作沒有對應的圖，改用最接近的動作圖。</p>
 <h4>人體肌肉圖</h4><p>react-native-body-highlighter，作者 ELABBASSI Hicham，MIT 授權。授權全文如下。</p>
 <pre>MIT License

Copyright (c) 2022 ELABBASSI Hicham

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.</pre>
 <h4>每週組數建議</h4><p>參考肌肥大訓練量的劑量反應研究（Schoenfeld 等，2017 統合分析）與常見的每週 10–20 組建議。每個人不同，只是起點。</p>
 <h4>估計 1RM</h4><p>Epley 公式：重量 ×（1 ＋ 次數 ÷ 30），只算複合動作、10 下以內的組。徒手動作用體重乘上比例估算（例如伏地挺身約 65%）。</p>
 <h4>恢復估算</h4><p>每組累積疲勞，依肌群以 48–72 小時的時間常數消退；離心為主的動作 ×1.25；累積滿 28 天紀錄後，4 週沒做過的動作 ×1.5；每個動作最多算 12 組。剩下的恢復時間約 1 小時 = 1%。</p>
 <h4>教練問答</h4><p>由 Claude 根據你的紀錄產生，只供參考，不能取代醫師或物理治療師。</p></div>`}}
/* 動作換位置或刪除時，休息計時跟著原本那個動作走 */
function keepRest(a,fn){const r=a&&a.rest,p=r&&r.prev,y=r&&a.ex[r.i],py=p&&a.ex[p.i];fn();if(!r||a.rest!==r)return;
 const f=(q,z)=>{if(!q||!z)return;const k=a.ex.indexOf(z);if(k>=0){q.i=q.e=k}else{q.e=Math.max(0,Math.min(q.i,a.ex.length-1));q.i=null}};f(r,y);f(p,py)}
function restFix(a){const r=a&&a.rest;if(!r)return;const x=a.ex[r.i];if(r.i!=null&&x&&x.sets[r.j]&&!x.sets[r.j].done)return;
 const n=nextRow(a,r.i!=null?r.i:(r.e||0),-1);if(n){r.i=n[0];r.j=n[1];r.e=n[0]}else a.rest=null}
function restCell(a,x,s,i,j){const r=a.rest;
 /* 休息格：做完的組＝實際休息（打勾時由下方計時條登錄），未做的組＝預計休息；都可以點來改 */
 if(s.done)return s.rest==null&&j===0&&!a.ex.slice(0,i).some(y=>y.sets.some(z=>z.done))?`<span class="rs">–</span>`:`<button class="rs rsd" data-act="restcell" data-e="${i}" data-s="${j}" aria-label="第 ${j+1} 組前實際休息 ${s.rest!=null?mmss(s.rest):'未記錄'}，按一下修改">${s.rest!=null?mmss(s.rest):'–'}</button>`;
 if(i===0&&j===0&&!a.ex.some(y=>y.sets.some(z=>z.done)))return `<span class="rs">–</span>`;
 const live=r&&r.i===i&&r.j===j,v=live?r.target:planRest(x,s),over=live&&(Date.now()-r.at)/1000>r.target;
 return `<button class="rs ${live?'rsl':'rsp'} ${over?'over':''}" data-act="restcell" data-e="${i}" data-s="${j}" aria-label="第 ${j+1} 組前休息 ${mmss(v)}${live?'，計時中':''}，按一下調整">${mmss(v)}</button>`}
function vWorkout(){
 const a=S.active;restFix(a);let html='',blk=null;
 a.ex.forEach((x,i)=>{
  if((x.block||'')!==blk){blk=x.block||'';if(blk)html+=`<div class="blk">${esc(blk)}</div>`}
  const e=exById(x.id),prev=lastOf(x.id),rr=x.rr||rrFor(e,prev?prev.sets[0].r:10),pg=progress(x.id,rr),un=unit(e);
  html+=`<section class="ex dgi" data-dl="act" data-di="${i}"><div class="exh" data-dh><button style="display:flex;align-items:center;gap:14px;flex:1;text-align:left" data-act="toggle" data-e="${i}" aria-expanded="${!!x.open}">${thumb(e)}<div class="t"><b>${esc(e.n)}</b><div class="dash">${x.sets.map(s=>`<i class="${s.done?'d':''}"></i>`).join('')}</div>${!x.open&&prev?`<small>上次：${fmtSet(bestSet(prev.sets),e)}</small>`:''}</div></button><button class="ib" style="box-shadow:none;background:none" data-act="exmenu" data-e="${i}" aria-label="動作選項">${ic('more')}</button></div>`;
  if(x.open){
   html+=`<div class="sets"><div class="hint ${pg&&pg.up?'up':''}"><button class="rrb" data-act="rrcyc" data-e="${i}" aria-label="目標次數範圍，按一下更換">${rr[0]}–${rr[1]} ${un}</button><span>${pg?esc(pg.txt):`第一次做：選一個剛好能做 ${rr[1]} ${un}的${e.u==='s'?'難度':'重量'}`}</span></div><div class="sr hd"><span>組</span><span>休息</span><span>${e.u==='s'?'秒數':'次數'}</span><span>kg</span><span>${ic('check')}</span></div>${x.sets.map((s,j)=>`<div class="sr ${s.done?'d':''}"><span class="sn">${j+1}</span>${restCell(a,x,s,i,j)}<input id="r-${i}-${j}" inputmode="numeric" pattern="[0-9]*" data-in="r" data-e="${i}" data-s="${j}" value="${esc(s.r)}" placeholder="${esc(s.pr??'')}" aria-label="第 ${j+1} 組次數"><input id="k-${i}-${j}" inputmode="decimal" data-in="kg" data-e="${i}" data-s="${j}" value="${esc(s.kg)}" placeholder="${esc(s.pk??'')}" aria-label="第 ${j+1} 組重量"><button class="ck" data-act="check" data-e="${i}" data-s="${j}" aria-label="完成第 ${j+1} 組">${ic('check')}</button></div>`).join('')}
   <div class="sf"><button data-act="addset" data-e="${i}">新增一組</button>${x.sets.length>1?`<button data-act="delset" data-e="${i}">刪除一組</button>`:''}</div>
   ${prev?`<div class="prev"><span>上次 ${fmtD(prev.w.start)}</span>${prev.sets.map(s=>`<span>${fmtSet(s,e)}</span>`).join('')}</div>`:'<div class="prev">第一次做這個動作</div>'}</div>`;
  }
  html+='</section>';
 });
 return `<div class="wh"><div class="whl"><button class="ib" data-act="wdown" aria-label="返回，訓練繼續計時">${ic('back')}</button><button class="ib" data-act="wmenu" aria-label="訓練選項">${ic('more')}</button></div><div class="clock" data-tick="el">${mmss((Date.now()-a.start)/1000)}</div><div class="whr"><button class="fin" data-act="finish">完成</button></div></div>
 <input class="wname" id="wname" value="${esc(a.name)}" aria-label="訓練名稱">
 ${html||'<div class="empty">還沒有動作，按下面加入。</div>'}
 <button class="big ghost" data-act="addex">${ic('plus')} 新增動作</button>`;
}
function restHtml(){
 const r=S.active&&S.active.rest;if(!r)return '';
 const el=(Date.now()-r.at)/1000,over=el>r.target;
 return `<div class="restbar" role="timer"><div class="r1"><b class="${over?'over':''}" data-tick="rest">${mmss(el)}</b><span class="tg tt">/ ${mmss(r.target)}</span></div><div class="pb"><i data-tick="restbar" class="${over?'over':''}" style="transform:translateX(${(Math.min(1,el/r.target)-1)*100}%)"></i></div></div>`;
}

/* ---------- render ---------- */
const VIEWS={train:vTrain,log:vLog,plans:vPlans,recovery:vBody,coach:vCoach,workout:vWorkout};
let lastRoute='';
const ORD={train:0,log:1,plans:2,recovery:3,coach:4,workout:5},SCR={};
/* snapshot the outgoing page so it can slide out while the new one slides in */
let PGX=null;
function pageOut(from,to,main){
 PGX=null;if(!from||from===to)return null;
 const kind=to==='workout'?'push':from==='workout'?'pop':ORD[to]>ORD[from]?'fwd':'back';
 document.querySelectorAll('.pgx,.pgf,.pgbg,.pgdim').forEach(g=>g.remove());
 SCR[from]=window.scrollY;if(from==='workout'&&!S.active)delete SCR.workout;
 // mid-transition (page still faded) or reduced motion: no snapshot, or it would flash a full-opacity copy
 if(RM()||/\bp-/.test(main.className))return kind;
 const b=main.getBoundingClientRect(),g=main.cloneNode(true);
 const vals=[...main.querySelectorAll('input')].map(i=>i.value);
 g.querySelectorAll('input').forEach((i,k)=>i.setAttribute('value',vals[k]));
 g.removeAttribute('id');g.className='app pgx g-'+kind;g.setAttribute('aria-hidden','true');g.inert=true;
 g.querySelectorAll('[id]').forEach(e=>{if(!e.closest('svg'))e.removeAttribute('id')});
 g.querySelectorAll('[data-tick]').forEach(e=>e.removeAttribute('data-tick'));
 g.style.cssText=`top:${b.top}px;left:${b.left}px;width:${b.width}px`;
 if(from==='log'&&$('#navbar').classList.contains('on')){const nh=$('#navbar').offsetHeight;g.style.clipPath=`inset(${-b.top+nh}px 0 0 0)`}/* 12/9 不透明導覽列淡出時，舊頁快照上緣（上一個月）不能透出來 */
 const wh=g.querySelector('.wh');if(wh&&b.top<0)wh.style.cssText+=`;position:relative;top:${-b.top}px`;/* 黏在頂端的計時列，快照裡也要留在畫面上 */
 const fl=[g],shc=!ST.length&&$('#sheets .scrim');
 {const nv=$('#navbar');if(nv&&nv.classList.contains('on')&&getComputedStyle(nv).display!=='none'){const c=nv.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));c.querySelectorAll('[data-act],[data-go]').forEach(e=>{e.removeAttribute('data-act');e.removeAttribute('data-go')});c.classList.add('pgnv');c.inert=true;c.setAttribute('aria-hidden','true');if(kind==='fwd'||kind==='back')c.style.animation='xout .12s cubic-bezier(.4,0,1,1) both';fl.push(c)}}/* 12/9 標題列跟著舊頁一起走 */
 if(kind==='push')for(const el of [$('nav.tabs'),$('#minibox .mini')]){if(!el)continue;const c=el.cloneNode(true);c.removeAttribute('data-go');c.classList.add('pgf');c.setAttribute('aria-hidden','true');c.inert=true;fl.push(c)}
 let shTop=0;if(shc){const c=shc,ob=shc.querySelector('.shb');c.querySelectorAll('[id]').forEach(e=>{if(!e.closest('svg'))e.removeAttribute('id')});shTop=ob?ob.scrollTop:0;c.classList.add('keep','pgf');c.removeAttribute('data-act');c.querySelectorAll('[data-act]').forEach(e=>e.removeAttribute('data-act'));c.inert=true;c.setAttribute('aria-hidden','true');c.style.animation='xout .12s cubic-bezier(.4,0,1,1) both';c._sh=1;fl.push(c);UI.shSkip=true}
 const shFix=()=>{const c=fl.find(c=>c._sh),b=c&&c.querySelector('.shb');if(b)b.scrollTop=shTop};
 if(kind==='push'||kind==='pop'){fl.forEach(c=>{c.style.zIndex=kind==='push'?'0':'3';c.style.animation='none';document.body.appendChild(c)});shFix();PGX=fl;return kind}
 for(const c of fl){document.body.appendChild(c);c.addEventListener('animationend',e=>{if(e.target===c)c.remove()});setTimeout(()=>c.remove(),500)}
 shFix();return kind;
}
/* iOS 推入／返回：新頁連同背景一起從右邊進來，舊頁往左退 30%、蓋一層淡淡的暗；返回時反過來 */
function pageAnim(kind,main){const fl=PGX;PGX=null;if(!fl)return false;
 const D=innerWidth,T={duration:480,easing:'cubic-bezier(.32,.72,0,1)'},push=kind==='push';
 const bg=document.createElement('div'),dim=document.createElement('div');bg.className='pgbg';dim.className='pgdim';
 bg.style.backgroundColor=getComputedStyle(document.body).backgroundColor;bg.style.backgroundImage=getComputedStyle(document.body,'::before').backgroundImage;
 const bars=[$('nav.tabs'),$('#minibox .mini'),$('#restbox .restbar'),$('#navbar.on')].filter(e=>e&&getComputedStyle(e).display!=='none'),an=[];
 const TF={...T,fill:'forwards'},mv=(e,x0,x1,keep)=>an.push(e.animate([{translate:x0+'px 0'},{translate:x1+'px 0'}],keep?TF:T));
 if(push){/* 下層：舊頁快照（含舊的分頁列）→ 變暗層 → 新頁背景；最上面是新頁 */
  dim.style.zIndex=bg.style.zIndex='0';fl[fl.length-1].after(dim,bg);
  fl.forEach(c=>mv(c,0,-.3*D,1));an.push(dim.animate([{opacity:0},{opacity:.1}],TF));mv(bg,D,0,1);mv(main,D,0);
  bars.forEach(e=>{e.style.zIndex=e.id==='navbar'?'2':'1';mv(e,D,0)})}
 else{/* 新頁在下面從左邊 -30% 回來；舊頁快照連同背景往右滑出 */
  dim.style.zIndex='2';bg.style.zIndex='3';fl[0].before(dim,bg);
  an.push(dim.animate([{opacity:.1},{opacity:0}],TF));mv(main,-.3*D,0);bars.forEach(e=>{e.style.zIndex=e.id==='navbar'?'2':'1';mv(e,-.3*D,0)});
  mv(bg,0,D,1);fl.forEach(c=>mv(c,0,D,1))}
 let ok=0;const done=()=>{if(ok++)return;fl.forEach(e=>e.remove());bg.remove();dim.remove();bars.forEach(e=>e.style.zIndex='')};
 Promise.all(an.map(x=>x.finished.catch(()=>{}))).then(done);setTimeout(done,1000);return true}
function route(){let r=location.hash.slice(1)||'train';if(!VIEWS[r])r='train';if(r==='workout'&&!S.active)r='train';return r}
function homeScroll(r){if(r!=='log')return 0;let e=$('#main .mo[data-mo="0"] h3'),y=0;if(!e)return 0;while(e){y+=e.offsetTop;e=e.offsetParent}const nb=$('#navbar');return Math.max(0,y-(nb?nb.offsetHeight:56)-12)}
function render(){
 const r=route(),main=$('#main'),keep=r===lastRoute?window.scrollY:0;if(r==='workout'&&lastRoute&&lastRoute!=='workout')UI.wfrom=lastRoute;
 const f=document.activeElement&&document.activeElement.id;
 let kind=pageOut(lastRoute,r,main);
 main.innerHTML=VIEWS[r]();
 let pk=null;if((kind==='push'||kind==='pop')&&PGX){pk=kind;kind=null}
 if(kind){main.classList.remove('p-fwd','p-back','p-push','p-pop');void main.offsetWidth;main.classList.add('p-'+kind);for(const x of (kind==='pop'?[$('nav.tabs')]:[])){x.classList.remove('p-in');void x.offsetWidth;x.classList.add('p-in');setTimeout(()=>x.classList.remove('p-in'),500)}main.addEventListener('animationend',function f(e){if(e.target!==main)return;main.classList.remove('p-'+kind);main.removeEventListener('animationend',f)})}
 document.body.classList.toggle('wo',r==='workout');document.body.classList.toggle('rlog',r==='log');
 document.querySelectorAll('nav.tabs>div>a').forEach((a,ai)=>{const on=a.dataset.tab===r,was=a.classList.contains('on');a.classList.toggle('on',on);if(on&&!was&&lastRoute!==r)popIc(ai);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 {const rb=$('#restbox'),h=r==='workout'?restHtml():'';if(r!=='workout')rb.innerHTML='';const cur=rb.querySelector('.restbar:not(.out)');
  if(!h){if(cur){if(RM())cur.remove();else{cur.classList.remove('rin');cur.classList.add('out');cur.inert=true;setTimeout(()=>cur.remove(),230)}}}
  else if(cur){const t=document.createElement('div');t.innerHTML=h;cur.innerHTML=t.firstElementChild.innerHTML}
  else{rb.insertAdjacentHTML('beforeend',h);const nb=rb.lastElementChild;if(lastRoute==='workout'){nb.classList.add('rin');nb.addEventListener('animationend',()=>nb.classList.remove('rin'),{once:true})}}}
 restSync();
 if(ORD[r]<5)$('nav.tabs>div').style.setProperty('--ti',ORD[r]);movePill();
 {const mb=$('#minibox'),h=S.active&&r!=='workout'?miniHtml():'';document.body.classList.toggle('hasmini',!!h);if(mb._h!==h||!mb.firstElementChild!==!h){mb.innerHTML=h;mb._h=h}}
 fitRing();/* 新頁第一幀就用對的圓環大小 */
 window.scrollTo(0,r!==lastRoute?(r in SCR?SCR[r]:homeScroll(r)):keep);
 lastRoute=r;navSync();
 {const nv=$('#navbar');if(nv&&(kind||pk)&&!RM()){nv.classList.add('nvx');nv.getAnimations().forEach(a=>a.cancel());if(kind&&nv.classList.contains('on')){const fo=[{opacity:0},{opacity:1}],fx={duration:260,delay:120,easing:'cubic-bezier(.2,0,0,1)',fill:'backwards'};if(document.body.classList.contains('rlog'))nv.querySelectorAll('#navt,#navb').forEach(e=>{e.getAnimations().forEach(a=>a.cancel());e.animate(fo,fx)});else nv.animate(fo,fx)};clearTimeout(nv._t);nv._t=setTimeout(()=>nv.classList.remove('nvx'),450)}}
 if(pk)pageAnim(pk,main);
 if(f&&document.getElementById(f)&&f!=='wname'){const el=document.getElementById(f);el.focus({preventScroll:true})}
 const car=$('#car');if(car){ringFix(car);car.addEventListener('scroll',()=>{const i=Math.round(car.scrollLeft/car.clientWidth),l=$('#swl');if(l){const n=l.dataset.n.split('|');l.innerHTML=`<b>${esc(n[i]||'')}</b>${n.length>1?` · ${i+1}/${n.length}`:''}`}setRing(car,i)},{passive:true})}
 renderSheet();
 requestAnimationFrame(fitRing);
}
/* size the home ring so 我的一星期 ends just above the nav (Allen 12/7) */
/* 分頁列水滴（skill「Bottom Bar（Rubber Dock）」）：左右兩邊各一個彈簧，往前那邊用 lead 640／38、後面那邊用 trail 150／16，
   後緣慢半拍所以水滴會拉長再縮回；拉長時高度跟著稍微變扁（體積不變）。中途再點別的分頁會從目前的形狀接著動 */
let pillAt=null,pillT=0;const DK={raf:0,L:null},FOLLOW=[6400,160],FOLLOWS=[520,45];/* 拖曳貼手用硬的；剛按下的前 0.26 秒用軟的，鏡片是滑過去而不是瞬移 *//* 12/15 實測 900／50 跟手會落後約 26px，改硬 */
/* 水滴的彈簧迴圈：目標可以隨時換（點分頁、手指拖），從目前的位置和速度接著動 */
/* 12/15 Allen：果凍不適合，改成液態玻璃鏡片（skill ecc:liquid-glass-design、ecc:make-interfaces-feel-better）。
   按下去鏡片浮起（420／26，放大 1.3×1.2、上抬 6px、亮邊淡入）、圖示依距離放大；拖動用 follow 900／50；
   放開後落到分頁用 settle 的軟版 300／26（不拉長、不變扁），落下用比較硬的 520／36（退場比進場短、不彈）。
   鏡片只有一層玻璃（分頁列本身），鏡片是半透明加亮邊，不再疊第二層 backdrop-filter。 */
/* 12/15 Allen：太卡。原本每次切換都改字重（重排版）、圖示做模糊過渡、每格寫 5 個圖示的縮放，樣式重算很重。
   改成「揭露式鏡片」：底層永遠是一般版（線條、灰字），鏡片裡面放一份綠色實心加粗版的複本，鏡片用 overflow:hidden 裁出來，
   複本反向位移對齊底層。鏡片移動只動兩個 transform（外層位移＋放大，內層反向位移），不切 class、不改字重、不做模糊；
   鏡片放大時裡面的圖示和字自然跟著放大（像放大鏡）。 */
/* 鏡片放大時，裡面的複本用反向縮放抵銷，文字圖示永遠和底層同位置同大小（不會往下跑、不會疊影） */
const LT=(px,py,sx,sy,w,h)=>`translate(${(w/2-(px+w/2)/sx).toFixed(2)}px,${(h/2-(py+h/2)/sy).toFixed(2)}px) scale(${(1/sx).toFixed(4)},${(1/sy).toFixed(4)})`;
const SETD=[300,26],dockCache=nav=>{const p=nav.querySelector('.tpill'),as=[...nav.querySelectorAll(':scope>a')];
 if(p){p.style.setProperty('--nw',nav.clientWidth+'px');p.style.setProperty('--nh',nav.clientHeight+'px');p.style.setProperty('--lp',getComputedStyle(nav).padding)}
 return{n:nav,as,aw:as[0]?as[0].offsetWidth:0}};
function buildLens(){const nav=$('nav.tabs>div'),p=nav&&nav.querySelector('.tpill'),lr=p&&p.querySelector('.lr');if(!lr||lr.firstChild)return;
 nav.querySelectorAll(':scope>a').forEach(a=>{const c=a.cloneNode(true);c.removeAttribute('href');c.removeAttribute('data-tab');c.removeAttribute('aria-current');c.classList.remove('on');c.classList.add('lt');c.tabIndex=-1;c.setAttribute('aria-hidden','true');lr.appendChild(c)})}

/* 12/15 WebGL 折射鏡片（實驗頁 Allen 說不錯）。底層分頁列不動；鏡片是一張只畫鏡片範圍的 WebGL 畫布，
   貼圖是「綠色實心版」分頁列（位置全部從 DOM 量出來，所以和底層對得準）。不支援 WebGL2／減少動態效果／出錯就退回 CSS 鏡片。 */
const GLN={on:false,tried:false,PAD:16,rk:.8};window.GLN=GLN;
GLN.init=async function(){
 if(GLN.tried||RM()||!GLN.glass())return;const nav=$('nav.tabs>div');if(!nav||!nav.offsetWidth)return;GLN.tried=true;
 const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.className='glens';
 const g=cv.getContext('webgl2',{premultipliedAlpha:true,alpha:true,antialias:false});if(!g){GLN.tried=false;GLN.dead=true;return}
 const VS='#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 const FS=`#version 300 es
precision highp float;out vec4 o;
uniform sampler2D t;uniform vec2 res;uniform vec2 c;uniform vec2 hs;uniform float r;uniform float lift;uniform float dk;uniform vec4 kk;uniform vec3 ec;
float sdb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
 vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec2 p=f-c;float d=sdb(p,hs,r);
 float cov=1.-smoothstep(-1.,1.,d);if(cov<=0.){o=vec4(0.);return;}
 float depth=-d;float E=hs.y*.20;float k=clamp(1.-depth/E,0.,1.);float bend=k*k*(3.-2.*k);
 vec2 e=vec2(1.,0.);vec2 n=normalize(vec2(sdb(p+e.xy,hs,r)-sdb(p-e.xy,hs,r),sdb(p+e.yx,hs,r)-sdb(p-e.yx,hs,r))+1e-5);
 float S=hs.y*(.11+.08*lift);vec2 off=n*bend*S;vec2 m=(f-off)/res;vec2 dir=off/res;
 vec3 col;col.r=texture(t,m+dir*.05).r;col.g=texture(t,m).g;col.b=texture(t,m-dir*.05).b;
 float lit=dot(n,normalize(vec2(-.7,-.9)));
 float rim=pow(k,4.)*(.35+.65*max(lit,0.))+pow(k,10.)*.25;float rimD=pow(k,3.)*max(-lit,0.)*(dk>.5?.10:.07);
 col=mix(col,vec3(1.),rim*kk.x);col-=rimD;
 float ay=p.y/hs.y;
 float top=pow(k,2.2)*smoothstep(.05,-.75,n.y);col=mix(col,vec3(1.),top*(.55+.30*lift)*kk.y);
 float bot=pow(k,3.)*smoothstep(.25,.9,n.y);col=mix(col,vec3(1.),bot*kk.y*.48);
 float gl=smoothstep(.25,-1.,ay)*(1.-k*.6);col+=gl*kk.z;
 col-=smoothstep(.35,1.,ay)*(1.-k)*kk.w;
 float edge=smoothstep(2.,0.,depth);col=mix(col,ec,edge*.45);
 o=vec4(col,1.)*cov;}`;
 const sh=(t,src)=>{const x=g.createShader(t);g.shaderSource(x,src);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x));return x};
 try{
  const pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,VS));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw new Error('link');g.useProgram(pr);
  const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
  const l=g.getAttribLocation(pr,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  const U={};['t','res','c','hs','r','lift','dk','kk','ec'].forEach(n=>U[n]=g.getUniformLocation(pr,n));
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  const tex=g.createTexture();Object.assign(GLN,{nav,cv,g,U,tex});
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();GLN.off()});
  nav.insertBefore(cv,nav.firstChild);
  await GLN.rebuild();GLN.on=true;nav.classList.add('gl');movePill(true);
 }catch(err){console.warn('GL lens off',err);GLN.off()}};
GLN.off=function(){GLN.on=false;GLN.dead=true;GLN.nav&&GLN.nav.classList.remove('gl');GLN.cv&&GLN.cv.remove();movePill(true)};
GLN.dark=()=>matchMedia('(prefers-color-scheme:dark)').matches;
/* 白天分頁列滑塊三選一（localStorage.navstyle）：green＝原本線上的綠底玻璃（WebGL）、groove＝8+5 融合的凹槽、soft＝8 號軟底加圖示彈起（預設）。深色一律綠色玻璃 */
GLN.ns=()=>{let k=GLN._ns||'soft';if(!GLN._ns)try{k=localStorage.getItem('navstyle')||'soft'}catch(_){}return ['green','groove','soft'].includes(k)?k:'soft'};
GLN.glass=()=>GLN.dark()||GLN.ns()==='green';
GLN.VAR={green:{fill:'#fbfdfc',tint:'rgba(31,122,85,.10)',ink:null,hole:'#dfece5',k:[.62,0,0,0],ec:[.12,.48,.33]}};
GLN.vk=()=>GLN.VAR.green;
GLN.loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
GLN.rebuild=async function(){
 const{nav,cv,g,tex,PAD}=GLN;if(!nav||!cv)return;const dpr=Math.min(devicePixelRatio||1,2),dk=GLN.dark();
 const W=nav.clientWidth,H=nav.clientHeight,CW=W+PAD*2,CH=H+PAD*2;GLN.dpr=dpr;GLN.W=W;GLN.H=H;
 cv.width=Math.round(CW*dpr);cv.height=Math.round(CH*dpr);cv.style.width=CW+'px';cv.style.height=CH+'px';cv.style.left=-PAD+'px';cv.style.top=-PAD+'px';g.viewport(0,0,cv.width,cv.height);
 const V=GLN.vk();const probe=document.createElement('i');probe.style.color='var(--navsel)';nav.appendChild(probe);const sel=getComputedStyle(probe).color;probe.remove();
 const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.scale(dpr,dpr);
 x.fillStyle=dk?'#2b2f2d':V.fill;x.fillRect(0,0,CW,CH);x.fillStyle=dk?'rgba(120,230,170,.16)':V.tint;x.fillRect(0,0,CW,CH);
 const nr=nav.getBoundingClientRect(),hole=dk?'#34443b':V.hole;
 const as=[...nav.querySelectorAll(':scope>a')];
 const imgs=await Promise.all(as.map(a=>{const u=a.querySelector('.f use'),id=u&&u.getAttribute('href'),sym=id&&document.querySelector(id);if(!sym)return null;
  const ic=a.querySelector('.ic svg.f'),z=ic.getBoundingClientRect().width||27;
  const html=sym.innerHTML.replace(/var\(--hole,#fff\)/g,hole);
  return GLN.loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="'+z+'" height="'+z+'" color="'+sel+'">'+html+'</svg>')).then(im=>({im,a,z}))}));
 x.fillStyle=sel;x.textAlign='center';x.textBaseline='middle';
 imgs.forEach(o=>{if(!o||!o.im)return;const a=o.a,ir=a.querySelector('.ic').getBoundingClientRect(),cx=ir.left+ir.width/2-nr.left-nav.clientLeft+PAD,cy=ir.top+ir.height/2-nr.top-nav.clientTop+PAD;
  x.drawImage(o.im,cx-o.z/2,cy-o.z/2,o.z,o.z);
  const tn=[...a.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(tn){const rg=document.createRange();rg.selectNodeContents(tn);const tr=rg.getBoundingClientRect(),cs=getComputedStyle(a);
   x.font='600 '+cs.fontSize+' '+cs.fontFamily;x.fillText(tn.textContent.trim(),tr.left+tr.width/2-nr.left-nav.clientLeft+PAD,tr.top+tr.height/2-nr.top-nav.clientTop+PAD+.5)}});
 g.bindTexture(g.TEXTURE_2D,tex);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)};
/* x：鏡片左緣；ww：鏡片寬；y、h：鏡片上緣與高度（相對分頁列內緣）；lf：浮起 0..1 */
GLN.draw=function(x,ww,y,h,lf){const{g,U,cv,PAD,dpr}=GLN;if(!GLN.on||!g)return;
 const sc=1+.12*lf,hw=ww/2*sc,hh=h/2*sc,cx=x+ww/2,cy=y+h/2-5*lf;
 g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.uniform1i(U.t,0);g.uniform2f(U.res,cv.width,cv.height);
 g.uniform2f(U.c,(PAD+cx)*dpr,(PAD+cy)*dpr);g.uniform2f(U.hs,hw*dpr,hh*dpr);g.uniform1f(U.r,hh*dpr*(GLN.rk||1));g.uniform1f(U.lift,lf);g.uniform1f(U.dk,GLN.dark()?1:0);{const V=GLN.vk(),d=GLN.dark();g.uniform4fv(U.kk,d?[.34,.34,.05,0]:V.k);g.uniform3fv(U.ec,d?[.56,.89,.71]:V.ec)}g.drawArrays(g.TRIANGLE_STRIP,0,4)};
GLN.refresh=function(){if(GLN.on)GLN.rebuild().then(()=>movePill(true))};
function dockGo(p,tl,w,y,h,kl,kr){Object.assign(DK,{p,tl,tr:tl+w,w,y,h,kl,kr});DK.lf=DK.lf||0;DK.lt=DK.lt||0;DK.vf=DK.vf||0;
 const nav=p.parentNode;if(!DK.ck||DK.ck.n!==nav)DK.ck=dockCache(nav);
 /* 寬度固定；浮起把「等比放大 1.25 倍」和上抬 6px 一起算進 transform，內層用 CSS 變數反向位移 */
 const set=(x,ww,sy,lf)=>{lf=GLN.glass()?lf:0;if(GLN.on){GLN.draw(x,ww,y,h,lf);return}p.style.setProperty('--px',(x+(ww-w)/2)+'px');p.style.setProperty('--py',(y-6*lf)+'px');p.style.setProperty('--pw',w+'px');p.style.setProperty('--ph',h+'px');p.style.setProperty('--psx',(ww/w)*(1+.25*lf));p.style.setProperty('--psy',sy*(1+.25*lf));p.style.setProperty('--lf',lf);const li=DK.li||(DK.li=p.querySelector('.lensin'));if(li)li.style.transform=LT(x+(ww-w)/2,y-6*lf,(ww/w)*(1+.25*lf),sy*(1+.25*lf),w,h)};
 const stopW=()=>{if(DK.wa){DK.wa.cancel();DK.wa=null}(DK.wx||[]).forEach(x=>x.cancel());DK.wx=[]};
 if(RM()){stopW();cancelAnimationFrame(DK.raf);DK.raf=0;DK.L=tl;DK.R=tl+w;DK.vl=DK.vr=0;DK.lf=DK.lt=DK.vf=0;p.classList.add('nt');set(tl,w,1,0);p.offsetWidth;p.classList.remove('nt');return}
 const cur=()=>{const nr=nav.getBoundingClientRect(),r=p.getBoundingClientRect();return[r.left-nr.left-nav.clientLeft,r.right-nr.left-nav.clientLeft]};
 /* 點分頁的彈簧先算好每一格，用 Web Animations 交給合成器跑（主執行緒卡住也不停）；按住拖的 FOLLOW 逐格算 */
 if(!GLN.on&&kl!==FOLLOW&&kl!==FOLLOWS&&!DK.raf){let L0=DK.L??tl,R0=DK.R??tl+w;const lf0=DK.lf;if(DK.wa){[L0,R0]=cur();stopW()}
  const E=edges(L0-tl,R0-tl-w,kl===TRAIL,kl===SETD?SETD:null),LF=SPR(520,36,lf0,0),n=Math.max(E.length,LF.length),dur=(n-1)*1000/60;
  set(tl,w,1,0);p.classList.add('nt');DK.L=tl;DK.R=tl+w;DK.vl=DK.vr=0;DK.lf=DK.lt=DK.vf=0;
  const FR=[];for(let j=0;j<n;j++){const[L,R]=E[Math.min(j,E.length-1)],lf=LF[Math.min(j,LF.length-1)],ww=Math.max(w+R-L,w*.5);FR.push({L,R,lf,ww,sy:Math.max(.84,Math.min(1.06,Math.sqrt(w/ww)))})}
  const a=p.animate(FR.map(({L,lf,ww,sy})=>({transform:`translate(${(tl+L+(ww-w)/2).toFixed(2)}px,${(y-6*lf).toFixed(2)}px) scale(${(ww/w*(1+.25*lf)).toFixed(4)},${(sy*(1+.25*lf)).toFixed(3)})`})),{duration:dur,easing:'linear'});
  DK.wa=a;DK.wx=[];const li=p.querySelector('.lensin');
  if(li)DK.wx.push(li.animate(FR.map(({L,lf,ww,sy})=>({transform:LT(tl+L+(ww-w)/2,y-6*lf,ww/w*(1+.25*lf),sy*(1+.25*lf),w,h)})),{duration:dur,easing:'linear'}));
  try{DK.wx.push(p.animate(FR.map(f=>({opacity:f.lf.toFixed(3)})),{duration:dur,easing:'linear',pseudoElement:'::after'}))}catch(e){}
  const fin=()=>{if(DK.wa===a){DK.wa=null;DK.wx=[];p.classList.remove('nt')}};a.finished.then(fin,fin);return}
 if(DK.wa){const[c0,c1]=cur();stopW();DK.L=c0;DK.R=c1;DK.vl=DK.vr=0}
 if(DK.raf)return;if(DK.L==null){DK.L=tl;DK.R=tl+w}DK.vl=DK.vl||0;DK.vr=DK.vr||0;p.classList.add('nt');let last=performance.now();
 const f=now=>{const dt=Math.min(.05,Math.max(0,(now-last)/1000)),n=Math.max(1,Math.ceil(dt*120)),s=dt/n,{kl,kr,tl,tr,w}=DK;last=now;
  for(let i=0;i<n;i++){DK.vl+=(-kl[0]*(DK.L-tl)-kl[1]*DK.vl)*s;DK.L+=DK.vl*s;DK.vr+=(-kr[0]*(DK.R-tr)-kr[1]*DK.vr)*s;DK.R+=DK.vr*s;
   const[ks,cs]=DK.lt?[560,32]:[520,36];DK.vf+=(-ks*(DK.lf-DK.lt)-cs*DK.vf)*s;DK.lf+=DK.vf*s}
  const ww=Math.max(DK.R-DK.L,w*.5);set(DK.L,ww,Math.max(.84,Math.min(1.06,Math.sqrt(w/ww))).toFixed(3),DK.lf);
  if(Math.abs(DK.L-tl)+Math.abs(DK.R-tr)<.3&&Math.abs(DK.vl)+Math.abs(DK.vr)<4&&Math.abs(DK.lf-DK.lt)<.003&&Math.abs(DK.vf)<.05){DK.raf=0;DK.L=tl;DK.R=tr;DK.vl=DK.vr=0;DK.lf=DK.lt;DK.vf=0;set(tl,w,1,DK.lf);p.offsetWidth;p.classList.remove('nt');return}
  DK.raf=requestAnimationFrame(f)};
 DK.raf=requestAnimationFrame(f)}
function movePill(instant){if(instant)DK.ck=null;const nav=$('nav.tabs>div'),p=nav&&nav.querySelector('.tpill'),a=nav&&nav.querySelector(':scope>a.on');if(!p||!a)return;if(!a.offsetWidth){pillAt=null;return}
 const x1=a.offsetLeft,y=a.offsetTop,w=a.offsetWidth,h=a.offsetHeight;clearTimeout(pillT);
 if(instant||pillAt===null||RM()||(!DK.raf&&!(DK.lf>.02)&&Math.abs((DK.L??pillAt)-x1)<1)){if(DK.wa){DK.wa.cancel();DK.wa=null}(DK.wx||[]).forEach(x=>x.cancel());DK.wx=[];cancelAnimationFrame(DK.raf);DK.raf=0;DK.L=x1;DK.R=x1+w;DK.vl=DK.vr=0;DK.lf=DK.lt=DK.vf=0;p.style.setProperty('--lf',0);p.classList.add('nt');p.style.setProperty('--px',x1+'px');p.style.setProperty('--py',y+'px');p.style.setProperty('--pw',w+'px');p.style.setProperty('--ph',h+'px');p.style.setProperty('--psx',1);p.style.setProperty('--psy',1);GLN.draw(x1,w,y,h,0);{const li=p.querySelector('.lensin');if(li)li.style.transform=`translate(${-x1}px,${-y}px)`}p.offsetWidth;p.classList.remove('nt');pillAt=x1;return}
 pillAt=x1;dockGo(p,x1,w,y,h,SETD,SETD)}
buildLens();
/* 12/14 Allen：分頁列可以按住左右滑（手機上的 hover）。水滴用 skill 的 follow 900／50 跟著手指走，手指下的分頁先亮起來，
   放開就切到那一頁；滑出分頁列或被系統取消就彈回原本的分頁。只是點一下的話照舊 */
{const nav=$('nav.tabs>div');let sc=null,eat=0;
 const tabAt=x=>{let best=null,d=1e9;nav.querySelectorAll(':scope>a').forEach(a=>{const r=a.getBoundingClientRect(),c=Math.abs(r.left+r.width/2-x);if(c<d){d=c;best=a}});return best};
 const hv=a=>{};/* 揭露式鏡片不再靠 .hv 改樣式，省掉每次切換的樣式重算 */
 const end=go=>{const s=sc;sc=null;nav.classList.remove('scrub');hv(null);DK.lt=0;if(!s||!s.moved){if(s&&s.touch&&go&&s.hv&&!s.hv.classList.contains('on')){eat=Date.now();location.hash=s.hv.getAttribute('href');return}setTimeout(()=>{if(!DK.wa&&DK.lf>.02)movePill()},160);return}eat=Date.now();
  const a=go&&s.hv;if(a&&!a.classList.contains('on'))location.hash=a.getAttribute('href');else movePill()};
 if(nav){
 /* 12/15 Allen：太滯後。按下去鏡片立刻跳到手指下面（原本要拖 8px 才動），拖曳全程都跟，不等門檻 */
 const lensTo=e=>{const p=nav.querySelector('.tpill'),as=[...nav.querySelectorAll(':scope>a')],a0=as[0],an=as[as.length-1],nr=nav.getBoundingClientRect();if(!p||!a0)return;
  const w=a0.offsetWidth,fx=e.clientX-nr.left-nav.clientLeft,L=Math.max(a0.offsetLeft,Math.min(an.offsetLeft,fx-w/2));
  const K=performance.now()-(sc?sc.t0:0)<260?FOLLOWS:FOLLOW;dockGo(p,L,w,a0.offsetTop,a0.offsetHeight,K,K);return tabAt(e.clientX)};
 /* 手指按在連結上，iOS 會當成長按：跳連結預覽、拖曳、選取。touchstart 直接擋掉，點擊改由 pointerup 自己切頁 */
 nav.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
 nav.addEventListener('pointerdown',e=>{if(e.button>0||!e.isPrimary)return;sc={id:e.pointerId,x:e.clientX,moved:false,hv:null,t0:performance.now(),touch:e.pointerType==='touch'};
  if(!RM()){DK.lt=1;const t=lensTo(e);sc.hv=t;hv(t)}});
 nav.addEventListener('pointermove',e=>{if(!sc||e.pointerId!==sc.id)return;
  if(!sc.moved&&Math.abs(e.clientX-sc.x)>=8){sc.moved=true;try{nav.setPointerCapture(e.pointerId)}catch(_){}}
  const t=lensTo(e);if(t!==sc.hv){sc.hv=t;hv(t)}});
 nav.addEventListener('pointerup',e=>{if(sc&&e.pointerId===sc.id){const r=nav.getBoundingClientRect(),inside=e.clientY>=r.top-40&&e.clientY<=r.bottom+40;end(inside)}});
 nav.addEventListener('pointercancel',()=>end(false));
 nav.addEventListener('click',e=>{if(Date.now()-eat<400){e.preventDefault();e.stopPropagation()}},true)}}
/* 12/15 iPhone 長按分頁會跳出連結預覽／拖曳影像（出現灰色網址框、黑色方塊）。全部擋掉 */
{const nv=$('nav.tabs>div');if(nv){nv.querySelectorAll('a,img,svg').forEach(e=>e.setAttribute('draggable','false'));['contextmenu','dragstart','selectstart'].forEach(t=>nv.addEventListener(t,e=>e.preventDefault()))}}
addEventListener('resize',()=>{movePill(true);GLN.refresh()});document.fonts&&document.fonts.ready.then(()=>{movePill(true);GLN.on?GLN.refresh():GLN.init()});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>GLN.apply());GLN.apply=function(){document.documentElement.dataset.ns=GLN.ns();if(GLN.on&&!GLN.glass()){GLN.off();GLN.dead=false;GLN.tried=false}else if(!GLN.on&&GLN.glass()){GLN.dead=false;GLN.tried=false;GLN.init()}else if(GLN.on)GLN.refresh();else movePill(true)};
window.setNavStyle=v=>{GLN._ns=v;try{localStorage.setItem('navstyle',v)}catch(_){}GLN.apply()};
function popIc(i){if(RM()||GLN.dark()||GLN.ns()!=='soft')return;const c=document.querySelectorAll('nav.tabs .lr>a.lt')[i],ic=c&&c.querySelector('.ic');ic&&ic.animate([{scale:.8},{scale:1.12,offset:.55},{scale:1}],{duration:460,delay:110,easing:'ease-out',fill:'backwards'})}
document.documentElement.dataset.ns=GLN.ns();
setTimeout(()=>GLN.init(),0);
/* Home dial: one fixed ring; only the text slides. The arc and colour animate to the shown muscle's recovery. */
function ringFix(car){const first=car.querySelector('.ring');if(!first||car.parentNode.querySelector('.rfix'))return;
 const fx=first.cloneNode(true);fx.querySelector('.rt')?.remove();fx.classList.add('rfix');fx.style.removeProperty('--gl');fx.setAttribute('aria-hidden','true');
 car.parentNode.insertBefore(fx,car);car.querySelectorAll('.ring').forEach(r=>{r.querySelectorAll('svg').forEach(v=>v.remove());r.classList.add('gh')});
 car._ri=-1;setRing(car,0,true)}
function setRing(car,i,now){const sl=car.children[i],fx=car.parentNode.querySelector('.rfix');if(!sl||!fx||car._ri===i)return;car._ri=i;
 const p=+sl.dataset.p||0,[c0,c1]=RG(p),v=Math.min(1,Math.max(0,(p-5.6)/33.3))*100;
 if(now)fx.classList.add('nt');fx.style.setProperty('--rc0',c0);fx.style.setProperty('--rc1',c1);
 const q=c=>fx.querySelector(c);q('.l-fill').style.strokeDasharray=`${Math.max(p,.001)} 200`;q('.l-body').style.strokeDasharray=`${Math.max(p-1.5,0)} 200`;const sp=q('.l-spec');if(sp)sp.style.strokeDasharray=`${v} 200`;
 if(now){fx.offsetWidth;fx.classList.remove('nt')}}
function fitRing(){const ring=$('.ring'),wk=$('#wk'),nav=$('nav.tabs>div');if(!ring||!wk||!nav)return;
 const root=document.documentElement,mx=Math.min(innerWidth*.88,440);
 for(let k=0;k<3;k++){const cur=ring.getBoundingClientRect().width,sv=$('#svh'),mn=$('#minibox .mini'),nt=Math.min(nav.getBoundingClientRect().top,mn&&mn.offsetWidth?mn.getBoundingClientRect().top:1e9),navTop=sv?sv.offsetHeight-(innerHeight-nt):nt,avail=navTop-14-(wk.getBoundingClientRect().bottom+scrollY);
  const nx=Math.max(180,Math.min(mx,Math.floor(cur+avail/.845)));if(Math.abs(nx-cur)<1)break;root.style.setProperty('--rw',nx+'px')}}
let frT=0,frW=innerWidth;addEventListener('resize',()=>{if(innerWidth===frW)return;frW=innerWidth;clearTimeout(frT);frT=setTimeout(fitRing,120)});
document.fonts&&document.fonts.ready.then(()=>fitRing());
function miniHtml(){const a=S.active,i=curEx(a),x=a.ex[i],e=x?exById(x.id):null,prev=x&&lastOf(x.id);const r=a.rest;const el=r?(Date.now()-r.at)/1000:(Date.now()-a.start)/1000;
 return `<button class="mini" data-go="workout">${e?thumb(e):`<div class="thumb">${ic('db')}</div>`}<div class="t"><b>${esc(e?e.n:a.name)}</b><span>${prev?'上次：'+fmtSet(bestSet(prev.sets),e):r?'休息中':'訓練中'}</span></div><span class="cw"><small>${r?'休息':'已進行'}</small><span class="c ${r&&el>r.target?'over':''}" data-tick="${r?'rest':'el'}">${mmss(el)}</span></span></button>`}

const NT={train:'Workout',log:'紀錄',plans:'範本',recovery:'部位',coach:'教練'};
function navSync(){const r=route();$('#navt').textContent=NT[r]||'';$('#navb').innerHTML=[...document.querySelectorAll('#main .top .ib')].map(b=>b.outerHTML).join('');$('#navbar').classList.toggle('on',r!=='workout'&&window.scrollY>44)}
window.addEventListener('scroll',()=>$('#navbar').classList.toggle('on',route()!=='workout'&&window.scrollY>44),{passive:true});
/* ---------- timers & sound ---------- */
let AC=null;
document.addEventListener('pointerdown',()=>{if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}else if(AC.state==='suspended')AC.resume().catch(()=>{})},{passive:true});
function beep(){try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}if(!AC)return;try{[0,.25].forEach(d=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=880;o.connect(g);g.connect(AC.destination);const t=AC.currentTime+d;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.start(t);o.stop(t+.2)})}catch(e){}}
/* 計時文字：每 250ms 檢查，秒數變了才改字；進度條交給合成器跑（restSync），不靠每秒更新 */
let TK={};
setInterval(()=>{const a=S.active;if(!a)return;
 const t=mmss((Date.now()-a.start)/1000);if(TK.el!==t){TK.el=t;document.querySelectorAll('[data-tick=el]').forEach(n=>odo(n,t,1))}
 const r=a.rest;if(!r)return;const el=(Date.now()-r.at)/1000,over=el>r.target,rt=mmss(el);
 if(TK.rest!==rt||!document.querySelector(`[data-tick=rest][data-v="${rt}"]`)){TK.rest=rt;document.querySelectorAll('[data-tick=rest]').forEach(n=>{odo(n,rt,1);n.dataset.v=rt;n.classList.toggle('over',over)})}
 document.querySelectorAll('.rsl').forEach(n=>n.classList.toggle('over',over));
 document.querySelectorAll('.mini .c').forEach(n=>n.classList.toggle('over',over));
 const b=document.querySelector('[data-tick=restbar]');if(b){const an=b.getAnimations()[0],pr=an&&an.effect.getComputedTiming().progress,pa=an&&pr!=null?b._p0+(1-b._p0)*pr:null,pt=Math.min(1,el/r.target);if((over&&!b.classList.contains('over'))||(pa!=null&&Math.abs(pa-pt)>.01))restSync()}
 if(over&&!r.beeped){r.beeped=true;saveActive();beep()}
},250);
['visibilitychange','pageshow','focus'].forEach(t=>(t==='visibilitychange'?document:window).addEventListener(t,()=>{if(!document.hidden)restSync()}));
/* 休息進度條：從目前比例線性跑到滿格，用 transform 交給合成器，換頁、重繪都接得上 */
function restSync(){const r=S.active&&S.active.rest,b=document.querySelector('#restbox [data-tick=restbar]');if(!b)return;b.getAnimations().forEach(x=>x.cancel());if(!r)return;
 const el=(Date.now()-r.at)/1000,p=Math.max(0,Math.min(1,el/r.target)),tx=v=>`translateX(${(v-1)*100}%)`;b.classList.toggle('over',p>=1);b.style.transform=tx(p);b._p0=p;
  if(p<1&&!RM())b.animate([{transform:tx(p)},{transform:tx(1)}],{duration:(r.target-el)*1000,easing:'linear',fill:'forwards'})}

/* ---------- sheets / modal / toast ---------- */
const ST=[];
function openSheet(fn){ST.push(fn);renderSheet()}
/* 把整疊換成新的一層（存檔後直接看結果）：照「推進新頁」的動畫走，舊的那層當殘影墊在下面 */
function replaceSheet(fn){ST.length=0;ST.push(fn);UI.shRep=true;render()}
function closeSheet(){ST.pop();renderSheet()}
/* 每一層：詳細頁（page:true）從右邊推進來，編輯／選動作這類工作用的維持從下面升上來的表單。
   換層時把舊的那層複製一份（.shg）留在畫面上做動畫：往下一層走時它墊在下面、往回走時它在上面滑走。 */
function shGhost(box,above){const g=box.querySelector('.scrim');if(!g)return null;const b=g.querySelector('.shb'),st=b?b.scrollTop:0;/* 直接把舊的那層搬出來當殘影（不複製，大清單也不會卡） */
 g.classList.add('shg');g.removeAttribute('data-act');g.inert=true;g.setAttribute('aria-hidden','true');g.querySelectorAll('[id]').forEach(e=>{if(!e.closest('svg'))e.removeAttribute('id')});g.querySelectorAll('[data-act]').forEach(e=>e.removeAttribute('data-act'));
 box.parentNode.insertBefore(g,above?box.nextSibling:box);if(b)b.scrollTop=st;return g}
function renderSheet(){const box=$('#sheets'),n=ST.length,n0=box._n||0,k0=box._k||null;box._sc=box._sc||[];const prevB=box.querySelector('.shb');if(prevB&&n0)box._sc[n0-1]=prevB.scrollTop;box._n=n;
 const top=n?ST[n-1]():null,k=top&&top.page?'pg':'sh',f=document.activeElement&&document.activeElement.id,sh=box.querySelector('.sheet'),rep=!!(UI.shRep&&n&&n0);UI.shRep=false;
 const hd=top?`${top.left||(k==='pg'?`<button class="ib" data-act="close" aria-label="返回">${ic('back')}</button>`:`<button class="ib" data-act="close" aria-label="關閉">${ic('x')}</button>`)}<h3>${esc(top.title)}</h3>${top.right||'<span style="width:46px"></span>'}`:'';
 if(top&&sh&&n===n0&&k===k0&&!rep){/* same layer re-render: update in place */
  const sh0=sh.offsetHeight;if(sh._ha){sh._ha.cancel();sh._ha=null}sh.setAttribute('aria-label',top.title);sh.querySelector('.shh').innerHTML=hd;const b=sh.querySelector('.shb'),hx=[...b.querySelectorAll('*')].filter(e=>e.scrollLeft>0).map(e=>[e.className,[...b.getElementsByClassName(e.className.split(' ')[0])].indexOf(e),e.scrollLeft]);b.innerHTML=top.body;hx.forEach(([c,i,x])=>{const e=c&&b.getElementsByClassName(c.split(' ')[0])[i];if(e)e.scrollLeft=x});let ft=sh.querySelector('.shf');
  if(top.foot){if(!ft){ft=document.createElement('div');ft.className='shf';sh.appendChild(ft)}ft.innerHTML=top.foot}else if(ft)ft.remove();
  /* 內容變多變少時，表單高度順順地長高／縮回，不要一下跳上去 */
  const sh1=sh.offsetHeight;if(k==='sh'&&Math.abs(sh1-sh0)>2&&!RM()){const ly=[...sh.children];ly.forEach(e=>e.style.willChange='transform');sh._ha=sh.animate([{height:sh0+'px'},{height:sh1+'px'}],{duration:440,easing:'cubic-bezier(.32,.72,0,1)'});const un=()=>ly.forEach(e=>e.style.willChange='');sh._ha.finished.then(un,un)}
  if(f&&document.getElementById(f))document.getElementById(f).focus({preventScroll:true});return}
 const rm=RM();if(n>n0||rep)UI.shAt=performance.now();
 document.querySelectorAll('.shg').forEach(g=>g.remove());
 const gU=sh&&(n>n0||rep)&&n0?shGhost(box,false):null,gO=sh&&n<n0&&!rm&&!UI.shSkip?shGhost(box,true):null;UI.shSkip=false;
 if(!n){box.innerHTML='';box._sc=[];box._k=null;document.body.style.overflow=''}
 else{box.innerHTML=`<div class="scrim${k==='pg'?' pg':''}${n<=n0&&!rep?' keep':''}" data-act="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(top.title)}"><div class="shh">${hd}</div><div class="shb">${top.body}</div>${top.foot?`<div class="shf">${top.foot}</div>`:''}</div></div>`;
  const nb=box.querySelector('.shb');if(n<n0){if(nb)nb.scrollTop=box._sc[n-1]||0;box._sc.length=n}else box._sc.length=n-1;
  box._k=k;document.body.style.overflow='hidden';if(f&&document.getElementById(f))document.getElementById(f).focus({preventScroll:true})}
 if(rm)return;
 const D=innerWidth,T={duration:480,easing:'cubic-bezier(.32,.72,0,1)'},ns=box.querySelector('.scrim'),nsh=ns&&ns.querySelector('.sheet');
 const bgOf=e=>getComputedStyle(e).backgroundColor,clear='rgba(0,0,0,0)';
 const base=()=>D<=700?[$('#main'),$('nav.tabs'),$('#minibox .mini'),$('#restbox .restbar')].filter(Boolean):[];
 const mv=(e,x0,x1,t=T)=>e.animate([{translate:x0+'px 0'},{translate:x1+'px 0'}],t),TF={...T,fill:'forwards'};
 if((n>n0||rep)&&k==='pg'){/* 推進詳細頁 */
  mv(nsh,D,0);ns.animate([{backgroundColor:clear},{backgroundColor:bgOf(ns)}],T);
  if(n0){if(gU)mv(gU.querySelector('.sheet'),0,-.3*D,TF)}else for(const e of base())mv(e,0,-.3*D)}
 else if(n<n0&&gO){const gs=gO.querySelector('.sheet'),a=[];
  if(k0==='pg'){/* 返回：這頁往右滑走，下一層從 -30% 回來 */
   a.push(mv(gs,0,D,TF),gO.animate([{backgroundColor:bgOf(gO)},{backgroundColor:clear}],{...T,fill:'forwards'}));
   for(const e of n?(nsh?[nsh]:[]):base())mv(e,-.3*D,0)}
  else{/* 關掉表單：往下收 */
   const t={duration:340,easing:'cubic-bezier(.4,0,.9,.55)',fill:'forwards'};
   a.push(gs.animate([{translate:'0 0'},{translate:'0 100%'}],t),gO.animate([{backgroundColor:bgOf(gO)},{backgroundColor:clear}],t))}
  Promise.all(a.map(x=>x.finished.catch(()=>{}))).then(()=>gO.remove());setTimeout(()=>gO.remove(),900)}
}
/* 詳細頁＝推進來的整頁；剛練完的「訓練完成」維持從下面升上來 */
{const pg=f=>(...a)=>Object.assign(f(...a),{page:true});shTpl=pg(shTpl);shEx=pg(shEx);shMus=pg(shMus);shSrc=pg(shSrc);shMe=pg(shMe);
 const w=shWorkout;shWorkout=(id,fresh)=>Object.assign(w(id,fresh),{page:fresh!==true})}
/* 展開／收合：卡片高度順順地長高或縮回，內容跟著淡入；收合時舊內容留著被裁掉 */
function busySr(){return [...document.querySelectorAll('.sr')].some(e=>e._out&&!e._done)}
function liveSr(key,i){return [...document.querySelectorAll(`section.ex[data-dl="${key}"][data-di="${i}"] .sr:not(.hd)`)].filter(e=>!e._out)}
function lastSr(key,i){const l=liveSr(key,i);return l[l.length-1]||null}
function accord(key,i,fn){grow(`section.ex[data-dl="${key}"][data-di="${i}"]`,1,fn)}
function grow(q,keep,fn){const o=document.querySelector(q),h0=o?o.offsetHeight:0,old=o?[...o.children].slice(keep).map(e=>e.cloneNode(true)):[];fn();
 const el=document.querySelector(q);if(!el||!o||RM())return;const h1=el.offsetHeight;if(Math.abs(h1-h0)<2)return;
 const T={duration:420,easing:'cubic-bezier(.32,.72,0,1)'};el.style.overflow='hidden';
 /* 下面被推動的區塊先各自成層：動畫中只移動位置、不用每格重畫（手機上才跑得到滿 fps） */
 const mov=[];for(let n=el;n&&n.parentElement&&!n.matches('#main,.shb');n=n.parentElement){let x=n.nextElementSibling;while(x&&mov.length<40){const r=x.getBoundingClientRect();if(r.top>innerHeight*1.6)break;if(r.bottom>-100)mov.push(x);x=x.nextElementSibling}}
 mov.forEach(e=>e.style.willChange='transform');
 const nw=[...el.children].slice(keep);nw.forEach(c=>c.animate([{opacity:0,translate:'0 -6px'},{opacity:1,translate:'0 0'}],{duration:320,delay:70,easing:'ease-out',fill:'backwards'}));
 if(h1<h0){if(!el.offsetHeight)el.style.display='flow-root';old.forEach(c=>{c.inert=true;c.removeAttribute('id');c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));c.classList.add('acg');el.appendChild(c);c.animate([{opacity:1},{opacity:0}],{duration:120,easing:'ease-out',fill:'forwards'})})}
 const a=el.animate([{height:h0+'px'},{height:h1+'px'}],{...T,fill:'forwards'}),fin=()=>{el.querySelectorAll('.acg').forEach(c=>c.remove());el.style.overflow='';el.style.display='';mov.forEach(e=>e.style.willChange='');a.cancel()};a.finished.then(fin,()=>{el.querySelectorAll('.acg').forEach(c=>c.remove());el.style.overflow='';el.style.display='';mov.forEach(e=>e.style.willChange='')})}
const IOS='cubic-bezier(.32,.72,0,1)';
/* 彈簧（照 d3motion-pro skill 的預設值）：settle 280／22 是「滑到定點」，soft 260／24 是「大區塊換位置」；crossfade 用 skill 的 soft(p) 曲線。瀏覽器支援 CSS linear() 才用，不然退回 iOS 曲線、原本的時間 */
const SPS=!!(window.CSS&&CSS.supports&&CSS.supports('transition-timing-function','linear(0,1)')),SETTLE=(ms)=>SPS?{duration:533,easing:'linear(0,0.157,0.42,0.67,0.857,0.973,1.031,1.049,1.046,1.034,1.021,1.01,1.003,0.999,0.998,0.998,1)'}:{duration:ms,easing:IOS},SOFT=(ms)=>SPS?{duration:533,easing:'linear(0,0.144,0.381,0.607,0.781,0.898,0.967,1.002,1.016,1.019,1.016,1.011,1.007,1.004,1.002,1.001,1)'}:{duration:ms,easing:IOS},SOFTE='linear(0,0.144,0.381,0.607,0.781,0.898,0.967,1.002,1.016,1.019,1.016,1.011,1.007,1.004,1.002,1.001,1)',XF=SPS?'linear(0,0.072,0.22,0.38,0.526,0.647,0.743,0.816,0.87,0.91,0.939,0.96,0.974,0.985,0.992,0.997,1)':'ease-out';
/* skill 的彈簧解法（半隱式 Euler、每步 1/120 秒），算出每一格（60fps）的位置；v0 是起始速度 */
const SPR=(k,c,a,b,v0=0)=>{let x=a,v=v0;const f=[a];for(let n=0;n<240;n++){for(let t=0;t<2;t++){v+=(-k*(x-b)-c*v)/120;x+=v/120}f.push(x);if(n>6&&Math.abs(v)<.01&&Math.abs(x-b)<.001)break}f[f.length-1]=b;return f};
const FMS=f=>(f.length-1)*1000/60,EXPO=SPS?'linear(0,0.352,0.58,0.728,0.824,0.886,0.927,0.953,0.97,0.981,0.988,0.992,0.995,0.997,0.999,0.999,1)':'cubic-bezier(.16,1,.3,1)';
/* skill「Bottom Bar（Rubber Dock）」：前緣用 lead 640／38、後緣用 trail 150／16，兩邊各自一個彈簧，後緣慢半拍就會拉長，像液體 */
const LEAD=[640,38],TRAIL=[150,16];
function edges(d0,d1,right,K){const kl=K||(right?TRAIL:LEAD),kr=K||(right?LEAD:TRAIL);let L=d0,R=d1,vl=0,vr=0;const f=[[L,R]];
 for(let n=0;n<300;n++){for(let t=0;t<2;t++){vl+=(-kl[0]*L-kl[1]*vl)/120;L+=vl/120;vr+=(-kr[0]*R-kr[1]*vr)/120;R+=vr/120}f.push([L,R]);if(n>6&&Math.abs(vl)+Math.abs(vr)<.02&&Math.abs(L)+Math.abs(R)<.05)break}
 f[f.length-1]=[0,0];return f}
/* skill「roll()／Number Stepper」：數字改變時，只有變的那一位往上（或往下）滾，用 settle 彈簧，從左到右每位差 40ms。減少動態時直接換字 */
const ODU=SPR(280,22,100,0).map(v=>({translate:`0 ${v.toFixed(1)}%`})),ODD=ODU.map(k=>({translate:k.translate.replace(/ (-?)/,(m,s)=>' '+(s?'':'-'))})),
 ODGU=SPR(280,22,0,-100).map(v=>({translate:`0 ${v.toFixed(1)}%`})),ODGD=ODGU.map(k=>({translate:k.translate.replace(/ (-?)/,(m,s)=>' '+(s?'':'-'))}));
function odo(el,to,dir,from){if(from==null)from=el._t!=null?el._t:el.textContent;el._t=to;to=String(to);from=String(from);
 if(RM()||!el.animate||from.length!==to.length||from===to){el.textContent=to;return}
 let cs=el.querySelectorAll(':scope>.rc');if(cs.length!==to.length){el.innerHTML=[...from].map(ch=>`<span class="rc" data-c="${esc(ch)}"><span class="d">${esc(ch)}</span></span>`).join('');cs=el.querySelectorAll(':scope>.rc')}
 let k=0;[...to].forEach((ch,i)=>{const c=cs[i],old=c.dataset.c;if(old===ch)return;c.dataset.c=ch;
  if(!/\d/.test(ch)||!/\d/.test(old)){c.innerHTML=`<span class="d">${esc(ch)}</span>`;return}
  c.innerHTML=`<span class="d">${ch}</span><span class="d g" aria-hidden="true">${old}</span>`;const o={duration:FMS(ODU),easing:'linear',delay:k++*40,fill:'backwards'},[n,g]=c.children;
  n.animate(dir<0?ODD:ODU,o);g.animate(dir<0?ODGD:ODGU,{...o,fill:'both'}).finished.then(()=>g.remove(),()=>{})})}
/* skill「Number Stepper」：數字改變時整組按鈕往同方向輕推 3px，再用 settle 彈回 */
const NUDGE=d=>[{translate:'0 0'},{translate:`${d*7}px 0`},...SPR(280,22,d*7,0).slice(1).map(v=>({translate:`${v.toFixed(2)}px 0`}))];
/* skill「Checkbox List」：打勾時把勾勾一筆畫出來（stroke-dashoffset 從滿到 0） */
function drawCk(svg,ms=480){if(svg&&svg.animate&&!RM())svg.animate([{strokeDasharray:'20',strokeDashoffset:'20'},{strokeDasharray:'20',strokeDashoffset:'0'}],{duration:ms,easing:XF})}
/* skill「Like Burst」：圖示先縮到 .8，再用 pop 彈簧衝到約 1.25 落回 1；同時 7 顆小點沿放射方向減速飛出、縮小消失 */
const BURST=[1,.85,.65,...SPR(520,16,.65,1,14).slice(1)].map(v=>({scale:v.toFixed(3)}));
function burst(host,icon){if(!icon||!icon.animate||RM())return;icon.animate(BURST,{duration:(BURST.length-1)*1000/60,easing:'linear'});
 const cx=icon.offsetLeft+icon.offsetWidth/2,cy=icon.offsetTop+icon.offsetHeight/2,col=getComputedStyle(icon).color;
 for(let i=0;i<7;i++){const p=document.createElement('i'),t=i/7*Math.PI*2-Math.PI/2,r=28;p.className='bst';p.setAttribute('aria-hidden','true');Object.assign(p.style,{left:cx+'px',top:cy+'px',background:col});host.appendChild(p);
  /* 12/15 Allen：粒子一出來就淡掉。先用減速飛到位（透明度維持），再縮小淡出，整段約 0.9 秒 */
  const X=`${(Math.cos(t)*r).toFixed(1)}px ${(Math.sin(t)*r).toFixed(1)}px`,X2=`${(Math.cos(t)*r*1.25).toFixed(1)}px ${(Math.sin(t)*r*1.25).toFixed(1)}px`;
  p.animate([{translate:'0 0',scale:1,opacity:1,easing:EXPO},{offset:.5,translate:X,scale:1,opacity:1,easing:'ease-in'},{translate:X2,scale:0,opacity:0}],{duration:900,easing:'linear',delay:60,fill:'both'}).finished.then(()=>p.remove(),()=>p.remove())}}
/* 好幾張卡片同時展開／收合（例如做完一個動作自動換下一個、全部展開） */
function accordMany(key,ids,fn){ids.reduceRight((f,i)=>()=>accord(key,i,f),fn)()}
/* 一列消失：先把高度收到 0 再改資料，下面的東西跟著順順地往上補 */
function rowOut(el,fn,ms=260){if(el&&el._out)return;if(!el||RM()){fn();return}el._out=1;const h=el.offsetHeight;el.inert=true;el.style.overflow='hidden';el.style.pointerEvents='none';
 const a=el.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0,marginTop:'0px',marginBottom:'0px',paddingTop:'0px',paddingBottom:'0px',borderTopWidth:'0px',borderBottomWidth:'0px'}],{duration:ms,easing:IOS,fill:'forwards'});let done=0;const f=()=>{if(done++)return;fn()};a.finished.then(f,f)}
/* 一列出現：從 0 長到原本高度 */
function rowIn(el,ms=340){if(!el||RM())return;const cs=getComputedStyle(el),h=el.offsetHeight;el.style.overflow='hidden';
 const a=el.animate([{height:'0px',opacity:0,marginTop:'0px',marginBottom:'0px',paddingTop:'0px',paddingBottom:'0px'},{height:h+'px',opacity:1,marginTop:cs.marginTop,marginBottom:cs.marginBottom,paddingTop:cs.paddingTop,paddingBottom:cs.paddingBottom}],{duration:ms,easing:IOS});const f=()=>{el.style.overflow=''};a.finished.then(f,f)}
/* 改完畫面後，這幾個區塊從原本的位置滑到新位置（不要一下跳過去） */
function flipY(sels,fn,ms=280){const y0=sels.map(q=>{const e=document.querySelector(q);return e?e.getBoundingClientRect().top:null});fn();if(RM())return;
 sels.forEach((q,k)=>{const e=document.querySelector(q);if(!e||y0[k]==null)return;if(e._fy){e._fy.cancel();e._fy=null}const d=y0[k]-e.getBoundingClientRect().top;if(Math.abs(d)<1)return;e._fy=e.animate([{translate:`0 ${d}px`},{translate:'0 0'}],SOFT(ms))})}
/* 兩張卡片互換位置 */
function flipSwap(key,i,j,fn){const q=k=>document.querySelector(`section.ex[data-dl="${key}"][data-di="${k}"]`),a=q(i),b=q(j),ya=a&&a.getBoundingClientRect().top,yb=b&&b.getBoundingClientRect().top;fn();if(a==null||b==null||RM())return;
 [[q(i),yb],[q(j),ya]].forEach(([e,y])=>{if(!e)return;const d=y-e.getBoundingClientRect().top;if(Math.abs(d)>1)e.animate([{translate:`0 ${d}px`},{translate:'0 0'}],SOFT(440))})}
/* 分段按鈕：底色滑過去，下面內容淡入 */
function segSlide(fn){const o=document.querySelector('#main .seg>button.on'),r0=o&&o.getBoundingClientRect(),mn=$('#main'),ob=mn.querySelector('.seg+.card .bodies'),obr=ob&&ob.getBoundingClientRect(),oc=ob&&!RM()?ob.cloneNode(true):null;fn();
 /* 人體圖：舊的那張疊在上面淡出，看起來就是肌肉換色，不會整片變暗 */
 if(oc){const m=mn.getBoundingClientRect();oc.inert=true;oc.setAttribute('aria-hidden','true');oc.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));Object.assign(oc.style,{position:'absolute',left:(obr.left-m.left)+'px',top:(obr.top-m.top)+'px',width:obr.width+'px',height:obr.height+'px',margin:0,pointerEvents:'none',zIndex:2});mn.appendChild(oc);const fa=oc.animate([{opacity:1},{opacity:0}],{duration:320,easing:XF,fill:'forwards'}),rm=()=>oc.remove();fa.finished.then(rm,rm)}const s=document.querySelector('#main .seg'),n=s&&s.querySelector(':scope>button.on');if(!r0||!n||RM())return;
 const r1=n.getBoundingClientRect(),sr=s.getBoundingClientRect();if(Math.abs(r1.left-r0.left)<1)return;
 const g=document.createElement('button');g.className='on segg';g.tabIndex=-1;g.setAttribute('aria-hidden','true');Object.assign(g.style,{left:(r1.left-sr.left-s.clientLeft)+'px',top:(r1.top-sr.top-s.clientTop)+'px',width:r1.width+'px',height:r1.height+'px'});s.prepend(g);n.classList.add('segmv');
 {const on=getComputedStyle(n).color,off=getComputedStyle(o.isConnected?o:[...s.children].find(b=>b!==n&&b!==g)).color;if(on!==off){n.animate([{color:off},{color:off,offset:.3},{color:on}],{duration:380,easing:XF});[...s.querySelectorAll(':scope>button:not(.on):not(.segg)')].forEach(b=>{if(Math.abs(b.getBoundingClientRect().left-r0.left)<2)b.animate([{color:on},{color:on,offset:.3},{color:off}],{duration:380,easing:XF})})}}
 /* skill「Plan Switch」滑塊＋「Rubber Dock」雙邊彈簧：底色前緣先到、後緣慢半拍，滑過去時會拉長 */
 /* 12/14 Allen：滑塊會跑出底槽外。原本位置用 translate、寬度用 width，iPhone 會把兩者分開跑，對不上時右緣就衝出去；
    改成位置和寬度都用同一種（left＋width），每一格一定一致。兩邊的彈簧照舊，碰到底槽內緣就停住 */
 const cs=getComputedStyle(s),lo=sr.left+s.clientLeft+(parseFloat(cs.paddingLeft)||0)-r1.left,hi=sr.left+s.clientLeft+s.clientWidth-(parseFloat(cs.paddingRight)||0)-r1.right,
  E=edges(r0.left-r1.left,r0.right-r1.right,r1.left>r0.left).map(([L,R])=>[Math.max(L,Math.min(0,lo)),Math.min(R,Math.max(0,hi))]),a=g.animate(E.map(([L,R])=>({transform:`translateX(${L.toFixed(1)}px) scaleX(${((r1.width+R-L)/r1.width).toFixed(4)})`})),{duration:FMS(E),easing:'linear'}),f=()=>{g.remove();n.classList.remove('segmv')};a.finished.then(f,f);
 for(let e=s.nextElementSibling;e;e=e.nextElementSibling)if(!e.matches('.card')||e!==s.nextElementSibling)e.animate([{opacity:.6},{opacity:1}],{duration:220,easing:'ease-out'})}
/* 原生 <details>：高度順順地打開／收起 */
function dTog(d){if(RM()){d.open=!d.open;return}if(d._a){d._a.cancel();d._a=null}const h0=d.offsetHeight,op=d.open;d.open=!op;const h1=d.offsetHeight;d.open=true;d.style.overflow='hidden';
 const a=d._a=d.animate([{height:h0+'px'},{height:h1+'px'}],{duration:op?300:380,easing:IOS,fill:'forwards'});if(!op){const c=[...d.children].filter(e=>e.tagName!=='SUMMARY');c.forEach(e=>e.animate([{opacity:0},{opacity:1}],{duration:260,delay:60,easing:'ease-out',fill:'backwards'}))}
 a.finished.then(()=>{d.open=!op;d.style.overflow='';a.cancel();d._a=null},()=>{d.style.overflow=''})}
document.addEventListener('click',ev=>{const sm=ev.target.closest&&ev.target.closest('details>summary');if(!sm)return;ev.preventDefault();dTog(sm.parentElement)});
/* ---------- long-press drag to reorder (templates, live workout, past edit) ---------- */
const DG={t:0,on:null,sup:false};
function dgMove(arr,f,t){const[x]=arr.splice(f,1);arr.splice(t,0,x);return x}
function dgCommit(key,f,t,el){
 if(key==='tpl'){const c=curTpl();if(!c||c.sample)return;dgMove(c.ex,f,t);saveProfile();render();return}
 if(key==='act'){const a=S.active;if(!a)return;let x;keepRest(a,()=>{x=dgMove(a.ex,f,t)});const p=a.ex[t-1],n=a.ex[t+1];const pb=p?p.block||'':null,nb=n?n.block||'':null;
  if((x.block||'')!==pb&&(x.block||'')!==nb)x.block=pb??nb??'';saveActive(true);render();return}
 if(key==='past'&&UI.P){dgMove(UI.P.ex,f,t);renderSheet()}}
function dgScroller(el){return el.closest('.shb')||null}
function dgStart(h,x,y,pid){const it=h.closest('.dgi');if(!it)return;const key=it.dataset.dl,all=[...document.querySelectorAll(`.dgi[data-dl="${key}"]`)];if(all.length<2)return;
 const sc=dgScroller(it),st=()=>sc?sc.scrollTop:scrollY;if(key!=='tpl'){const y0=it.getBoundingClientRect().top,bx=sc||document.querySelector('main'),ch=()=>{const l=bx.lastElementChild;return l?l.getBoundingClientRect().bottom-bx.getBoundingClientRect().top+(sc?sc.scrollTop:0):0},H0=ch(),s0=st(),setS=v=>(sc||window).scrollTo({top:v,behavior:'instant'});document.body.classList.add('dg-col');const pad=(hh,before)=>{const pd=document.createElement('div');pd.className='dg-pad';pd.style.height=hh+'px';if(before)before.before(pd);else bx.appendChild(pd)};const up=y0+s0-(it.getBoundingClientRect().top+st());if(up>0)pad(up,all[0]);const lost=H0-ch();if(lost>0)pad(lost);setS(s0);const dd=it.getBoundingClientRect().top-y0;if(dd)setS(st()+dd)}const R=all.map(e=>{const r=e.getBoundingClientRect();return {e,top:r.top+st(),h:r.height}}),from=all.indexOf(it),me=R[from],gap=(R[1].top-(R[0].top+R[0].h))||10;
 DG.on={it,key,all,R,from,to:from,sc,st,y0:y,s0:st(),y,step:me.h+gap,pid,raf:0};
 all.forEach(e=>e!==it&&e.classList.add('dg-sib'));it.classList.add('dg-on');document.body.classList.add('dragging');try{h.setPointerCapture(pid)}catch(e){}
 navigator.vibrate&&navigator.vibrate(8);DG.on.raf=requestAnimationFrame(dgTick)}
function dgLayout(){const d=DG.on;if(!d)return;const dy=d.y-d.y0+d.st()-d.s0,me=d.R[d.from],c=me.top+dy+me.h/2;let to=d.from;
 d.it.style.transform=`translateY(${dy}px)`;
 d.R.forEach((r,j)=>{if(j===d.from)return;const m=r.top+r.h/2;let t=0;if(j>d.from&&m<c){t=-d.step;to++}else if(j<d.from&&m>c){t=d.step;to--}r.e.style.transform=t?`translateY(${t}px)`:''});
 if(to!==d.to){d.to=to;navigator.vibrate&&navigator.vibrate(4)}}
function dgTick(){const d=DG.on;if(!d)return;const lo=d.sc?d.sc.getBoundingClientRect().top:0,hi=d.sc?d.sc.getBoundingClientRect().bottom:innerHeight-90,ed=64;let v=0;
 if(d.y<lo+ed&&d.y<d.y0-12)v=-Math.ceil((lo+ed-d.y)/6);else if(d.y>hi-ed&&d.y>d.y0+12)v=Math.ceil((d.y-(hi-ed))/6);
 if(v)(d.sc||window).scrollBy({top:v,behavior:'instant'});dgLayout();d.raf=requestAnimationFrame(dgTick)}
function dgEnd(cancel){const d=DG.on;if(!d)return;if(!cancel)dgLayout();DG.on=null;cancelAnimationFrame(d.raf);document.body.classList.remove('dragging');
 DG.sup=true;setTimeout(()=>DG.sup=false,350);const mv=!cancel&&d.to!==d.from,gap=d.step-d.R[d.from].h;let off=0;
 if(mv){if(d.to>d.from)for(let j=d.from+1;j<=d.to;j++)off+=d.R[j].h+gap;else for(let j=d.to;j<d.from;j++)off-=d.R[j].h+gap}
 const fin=()=>{document.body.classList.remove('dg-col');document.querySelectorAll('.dg-pad').forEach(e=>e.remove());d.all.forEach(e=>{e.classList.remove('dg-sib','dg-on');e.style.transform='';e.style.transition=''});if(mv)dgCommit(d.key,d.from,d.to,d.it)};
 if(RM())return fin();
 d.it.style.transition='transform .24s cubic-bezier(.32,.72,0,1),scale .24s cubic-bezier(.32,.72,0,1),box-shadow .24s';d.it.style.transform=`translateY(${off}px)`;d.it.classList.add('dg-drop');setTimeout(fin,240)}
document.addEventListener('pointerdown',ev=>{if(ev.button>0||DG.on)return;const h=ev.target.closest('[data-dh]');if(!h||ev.target.closest('input,select,textarea'))return;
 clearTimeout(DG.t);const x=ev.clientX,y=ev.clientY,pid=ev.pointerId;DG.p={x,y};DG.t=setTimeout(()=>{DG.t=0;dgStart(h,x,y,pid)},420)});
document.addEventListener('pointermove',ev=>{if(DG.on){DG.on.y=ev.clientY;return}if(DG.t&&Math.hypot(ev.clientX-DG.p.x,ev.clientY-DG.p.y)>8){clearTimeout(DG.t);DG.t=0}});
document.addEventListener('pointerup',()=>{clearTimeout(DG.t);DG.t=0;dgEnd(false)});
document.addEventListener('pointercancel',()=>{clearTimeout(DG.t);DG.t=0;dgEnd(true)});
document.addEventListener('touchmove',ev=>{if(DG.on)ev.preventDefault()},{passive:false});
document.addEventListener('contextmenu',ev=>{if(DG.on||ev.target.closest('[data-dh]'))ev.preventDefault()});
/* sheets stay put on iOS: only let the sheet body scroll when it can actually scroll that way */
let shY=0,shX=0;
document.addEventListener('touchstart',e=>{shY=e.touches[0].clientY;shX=e.touches[0].clientX},{passive:true});
document.addEventListener('touchmove',e=>{if(DG.on||!document.querySelector('#sheets .scrim')||e.touches.length>1)return;
 const t=e.touches[0],dy=t.clientY-shY,dx=t.clientX-shX;shY=t.clientY;shX=t.clientX;const el=e.target.closest?e.target:e.target.parentElement;
 if(el.closest('textarea')||el.closest('.pop.long .popi'))return;if(el.closest('.chips')&&Math.abs(dx)>Math.abs(dy))return;
 const b=el.closest('#sheets .shb');if(!b){e.cancelable&&e.preventDefault();return}
 const top=b.scrollTop<=0,bot=b.scrollTop+b.clientHeight>=b.scrollHeight-1;
 if(((dy>0&&top)||(dy<0&&bot))&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('click',ev=>{if(DG.sup){DG.sup=false;ev.stopPropagation();ev.preventDefault()}},true);
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&DG.on){ev.stopImmediatePropagation();dgEnd(true)}},true);
const shTop=()=>{const b=$('#sheets .shb');if(b)b.scrollTop=0};
function lqRun(t){UI.L.q=t.value;const p=t.selectionStart;renderSheet();shTop();const n=$('#lq');if(n){n.focus({preventScroll:true});n.setSelectionRange(p,p)}}
document.addEventListener('compositionend',ev=>{if(ev.target.id==='lq')lqRun(ev.target)});
function ask(title,text,btns){return new Promise(res=>{const m=$('#modal');m.innerHTML=`<div class="scrim" style="align-items:center;z-index:50"><div class="modal" role="alertdialog" aria-modal="true"><h3>${esc(title)}</h3><p>${text}</p><div class="mb">${btns.map((b,i)=>`<button class="big ${b[1]||''}" style="${b[1]?'':'background:var(--tile)'}" data-i="${i}">${esc(b[0])}</button>`).join('')}</div></div></div>`;m.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{m.innerHTML='';res(+b.dataset.i)})})}
/* 休息時間轉盤：分、秒兩欄，原生捲動＋吸附（滑順、交給系統），按 ✓ 確定，點外面取消 */
function wheelPick(sec,anc){return new Promise(res=>{const m=$('#modal'),H=40,mm=Math.min(10,Math.floor(sec/60)),ss=Math.round((sec%60)/5)*5%60;
 const col=(k,n,step,u)=>`<div class="wpc" data-k="${k}" role="listbox" aria-label="${u}">${Array.from({length:n},(_,i)=>`<div role="option" data-v="${i*step}">${i*step} ${u}</div>`).join('')}</div>`;
 m.innerHTML=`<div class="scrim wps"><div class="wp" role="dialog" aria-modal="true" aria-label="休息時間"><div class="wph"><b>休息時間</b><button class="ib wpok" aria-label="確定">${ic('check')}</button></div><div class="wpw"><i class="wpband" aria-hidden="true"></i>${col('m',11,1,'分')}${col('s',12,5,'秒')}</div></div></div>`;
 const sc=m.querySelector('.wps'),cs=[...m.querySelectorAll('.wpc')];document.body.classList.add('wpopen');
 {const p=m.querySelector('.wp');if(anc&&anc.isConnected&&!anc.closest('.restbar')){const top=innerHeight-p.offsetHeight-8-parseFloat(getComputedStyle(p).marginBottom||0),b=anc.getBoundingClientRect().bottom+12;if(b>top)window.scrollBy({top:b-top,behavior:RM()?'auto':'smooth'})}}
 const mark=c=>{const i=Math.round(c.scrollTop/H),it=c.children;if(c._i===i)return;c._i=i;[...it].forEach((e,j)=>{e.classList.toggle('on',j===i);e.setAttribute('aria-selected',j===i)})};
 cs.forEach((c,k)=>{c.scrollTop=(k?ss/5:mm)*H;mark(c);let q=0;c.addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(()=>{q=0;mark(c)})},{passive:true});
  c.addEventListener('click',e=>{const t=e.target.closest('[data-v]');if(t)c.scrollTo({top:[...c.children].indexOf(t)*H,behavior:RM()?'auto':'smooth'})})});
 const done=v=>{document.body.classList.remove('wpopen');const p=m.querySelector('.wp');if(RM()||!p){m.innerHTML='';res(v);return}sc.classList.add('out');p.addEventListener('animationend',()=>{m.innerHTML=''},{once:true});setTimeout(()=>{if(m.contains(sc))m.innerHTML=''},400);res(v)};
 m.querySelector('.wpok').onclick=()=>{const v=(+cs[0].children[Math.round(cs[0].scrollTop/H)]?.dataset.v||0)*60+(+cs[1].children[Math.round(cs[1].scrollTop/H)]?.dataset.v||0);done(Math.max(5,v))};
 sc.addEventListener('click',e=>{if(e.target===sc)done(null)});
 m.querySelector('.wp').addEventListener('keydown',e=>{if(e.key==='Escape')done(null)});m.querySelector('.wpok').focus({preventScroll:true});
})}
function menu(title,items){return new Promise(res=>{
 const anc=UI.anc&&UI.anc.isConnected?UI.anc:null,rm=RM();
 document.querySelectorAll('.popc,.pop').forEach(e=>e.remove());
 const c=document.createElement('div'),p=document.createElement('div');c.className='popc';p.className='pop'+(items.length>5?' long':'');p.setAttribute('role','menu');p.setAttribute('aria-label',title);
 /* 12/12：每列可帶圖示（第三個值），class 有 sep 時在這列上面加分隔線；第一個 danger 上面也自動加 */
 let sep=false;p.innerHTML=`${title?`<div class="poph">${esc(title)}</div>`:''}<div class="popi">${items.map((t,i)=>{const d=/danger/.test(t[1]||''),g=/\bsep\b/.test(t[1]||'');const h=(i&&(g||(d&&!sep))?'<i class="pops"></i>':'')+`<button role="menuitem" data-i="${i}" class="${t[1]||''}">${t[2]?ic(t[2]):''}<span>${esc(t[0])}</span></button>`;if(d)sep=true;return h}).join('')}</div>`;
 document.body.append(c,p);
 const W=innerWidth,H=innerHeight,w=p.offsetWidth,h=p.offsetHeight,r=anc?anc.getBoundingClientRect():{left:W/2-22,right:W/2+22,top:H/2-22,bottom:H/2+22,width:44,height:44};
 const right=(r.left+r.right)/2>W/2;let x=right?r.right-w:r.left,y=r.top;if(y+h>H-12)y=r.bottom-h;y=Math.max(12,Math.min(H-12-h,y));x=Math.max(12,Math.min(W-12-w,x));
 p.style.left=x+'px';p.style.top=y+'px';p.style.transformOrigin='0 0';
 /* 12/12 Allen：液態玻璃變形。＋ 先變成一滴玻璃，邊移動邊變大成圓，再攤開成選單；關掉時倒著縮回按鈕。
    Safari 做不出真的折射，用位移＋縮放＋圓角＋亮邊光暈去接近。減少動態時只淡入淡出。 */
 const inner=p.querySelectorAll('.poph,.popi'),bx=(r.left+r.right)/2,by=(r.top+r.bottom)/2,bs=Math.max(20,Math.min(r.width,r.height)),mx=x+w/2,my=y+h/2;
 const at=(t,sw,sh)=>{const cx=bx+(mx-bx)*t,cy=by+(my-by)*t;return `translate(${(cx-sw/2-x).toFixed(1)}px,${(cy-sh/2-y).toFixed(1)}px) scale(${(sw/w).toFixed(4)},${(sh/h).toFixed(4)})`};
 const D=Math.min(Math.max(w,h),Math.min(w,h)*1.12);
 const K=[{offset:0,transform:at(0,bs,bs),borderRadius:'50%'},{offset:.2,transform:at(.28,bs*1.75,bs*1.5),borderRadius:'50%'},{offset:.5,transform:at(.82,D,D*.97),borderRadius:'50%'},{offset:.78,transform:at(1,w*1.025,h*1.03),borderRadius:'30px'},{offset:1,transform:'none',borderRadius:'30px'}];
 const sh0=getComputedStyle(p).boxShadow,none0='inset 0 0 0 0 rgb(0 0 0/0),inset 0 0 0 0 rgb(0 0 0/0)',glow='inset 0 0 22px 2px rgb(180 232 200/.5),inset 0 1px 2px rgb(255 255 255/.95)';
 const G=sh0&&sh0!=='none'?[`${glow},${sh0}`,`${none0},${sh0}`]:null,gk=g=>G?{boxShadow:g}:{};
 const mn=anc?(anc._mn=(anc._mn||0)+1):0,show=()=>{if(anc&&anc._mn===mn)anc.style.opacity=''};if(anc)anc.style.transition='opacity .12s',anc.style.opacity='0';
 const SP=.9; // 選單開關動畫速度：1 = 原速，數字越小越快
 const mo=!rm&&w>0&&h>0;
 if(!mo)p.animate([{opacity:0},{opacity:1}],{duration:160*SP,easing:'ease-out'});
 else{/* skill「Morph Island」：形狀變化用 soft 260／24 彈簧，內容用模糊淡入（原本就有） */p.animate(K,{duration:560*SP,easing:SPS?SOFTE:'cubic-bezier(.3,.7,.2,1)'});
  /* 12/15 Allen：＋選單太卡。內容的模糊淡入（filter:blur）和內發光（會跟著動的 box-shadow）每格都要重畫，改成只淡入 */
  p.animate([{opacity:.35},{offset:.25,opacity:1},{opacity:1}],{duration:620*SP,easing:'ease-out'});
  inner.forEach(e=>e.animate([{opacity:0},{offset:.45,opacity:.55},{opacity:1}],{duration:560*SP,easing:'ease-out',fill:'backwards'}))}
 let shut=false;const close=i=>{if(shut)return;shut=true;UI.popClose=null;res(i);c.remove();
  const end=()=>{p.remove();show()};
  if(!mo){p.animate([{opacity:1},{opacity:0}],{duration:140*SP,fill:'forwards'}).finished.then(end,end);setTimeout(end,220*SP);return}
  inner.forEach(e=>e.animate([{opacity:1},{opacity:0}],{duration:180*SP,fill:'forwards'}));
  p.animate([{transform:'none',borderRadius:'30px',opacity:1},{offset:.4,transform:at(.85,D*.9,D*.88),borderRadius:'50%',opacity:1},{offset:.8,transform:at(.15,bs*1.35,bs*1.25),borderRadius:'50%',opacity:.9},{transform:at(0,bs,bs),borderRadius:'50%',opacity:0}],{duration:400*SP,easing:'cubic-bezier(.4,0,.25,1)',fill:'forwards'}).finished.then(end,end);setTimeout(show,360*SP);setTimeout(()=>{if(p.isConnected)end()},700*SP)};
 UI.popClose=()=>close(-1);c.addEventListener('pointerdown',e=>{e.preventDefault();close(-1)});c.addEventListener('click',e=>e.stopPropagation());
 p.addEventListener('click',e=>{const b=e.target.closest('[data-i]');e.stopPropagation();if(b)close(+b.dataset.i)});
 /* 12/14 Allen：選單可以按住上下滑（手機上的 hover）。亮底是一塊會滑動的底色（skill「Command Palette」的 sliding highlight pill，
    settle 彈簧），跟著手指停在哪一項，放開就選那一項；滑到選單外放開就不選。很長、可以捲動的選單，上下拖是捲動 */
 {const pi=p.querySelector('.popi'),hl=document.createElement('i');hl.className='poph-l';hl.setAttribute('aria-hidden','true');pi&&pi.prepend(hl);let sc=null;
  const show=(b,jump)=>{if(!b){hl.style.opacity='0';return}if(jump||hl.style.opacity!=='1'){hl.style.transition='none';hl.offsetWidth}
   hl.style.transform=`translateY(${b.offsetTop}px)`;hl.style.height=b.offsetHeight+'px';hl.classList.toggle('danger',b.classList.contains('danger'));hl.style.opacity='1';hl.offsetWidth;hl.style.transition=''};
  p.addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-i]');if(!b||!e.isPrimary)return;sc={id:e.pointerId,b0:b,hv:b,y:e.clientY,moved:false};p.classList.add('scrub');show(b,true)});
  p.addEventListener('pointermove',e=>{if(!sc||e.pointerId!==sc.id)return;if(!sc.moved&&Math.abs(e.clientY-sc.y)<4)return;sc.moved=true;
   const el=document.elementFromPoint(e.clientX,e.clientY),b=el&&el.closest?el.closest('.pop button[data-i]'):null;if(b!==sc.hv){sc.hv=b;show(b)}});
  const stop=()=>{sc=null;p.classList.remove('scrub');show(null)};
  p.addEventListener('pointerup',e=>{if(!sc||e.pointerId!==sc.id)return;const s=sc;if(s.moved&&s.hv&&s.hv!==s.b0){close(+s.hv.dataset.i);return}stop()});
  p.addEventListener('pointercancel',stop)}
 p.tabIndex=-1;const f=UI.kbd?p.querySelector('button'):p;f&&f.focus({preventScroll:true})})}
let tt=0;function toastOut(n){if(!n||n.classList.contains('out'))return;if(RM()){n.remove();return}n.classList.add('out');setTimeout(()=>n.remove(),140)}
function toast(t,ms,icon){const old=document.querySelectorAll('.toast:not(.out)');old.forEach(toastOut);const n=document.createElement('div');n.className='toast'+(old.length?' swap':'');n.setAttribute('role','status');n.innerHTML=(icon?ic(icon):'')+esc(t);document.body.appendChild(n);if(icon==='trophy')setTimeout(()=>n.isConnected&&burst(n,n.querySelector('svg')),old.length?200:100);clearTimeout(tt);tt=setTimeout(()=>toastOut(n),ms||2200)}

/* ---------- workout actions ---------- */
function mkSets(id,tplSets,rr){const prev=lastOf(id);const base=tplSets&&tplSets.length?tplSets:(prev?prev.sets:[{r:10,kg:''},{r:10,kg:''},{r:10,kg:''}]);const pg=rr&&progress(id,rr);
 return base.map((s,j)=>{const p=prev&&prev.sets[Math.min(j,prev.sets.length-1)];let pr=p?p.r:(s.r??''),pk=p?(p.kg!==''&&p.kg!=null?fmtKg(p.kg):''):(s.kg!==''&&s.kg!=null?fmtKg(s.kg):'');if(pg&&pg.up&&pg.kg){pk=fmtKg(pg.kg);pr=pg.lo}return Object.assign({r:'',kg:pk,pr,pk,done:false,at:0,rest:null},pk!==''?{kp:1}:{})})}
const unit=e=>e.u==='s'?'秒':'下',numIn=v=>v.replace(',','.').replace(/[^0-9.]/g,''),
 byLast=(a,b)=>(b.last||0)-(a.last||0),tplsUsed=()=>S.profile.tpls.filter(t=>t.ex.length).sort((x,y)=>byLast(x,y)||(x.sample-y.sample)),
 nextRR=(e,cur)=>{const o=e.u==='s'?RRS:RR,k=o.findIndex(r=>r[0]===cur[0]&&r[1]===cur[1]);return o[(k+1)%o.length]},
 reTarget=(r,v)=>{r.target=v;r.beeped=(Date.now()-r.at)/1000>v};
const newEx=(id,block,sets,rr0,open)=>{const e=exById(id),prev=lastOf(id),rr=rr0||rrFor(e,(sets&&sets[0]&&sets[0].r)||(prev&&prev.sets[0].r)||(e&&e.k==='i'?12:10));return {id,block:block||'',rest:restFor(e),rr,open:!!open,sets:mkSets(id,sets,rr)}};
async function start(name,ex,tpl){
 if(S.active){const c=await ask('已有進行中的訓練',`「${esc(S.active.name)}」還沒結束。`,[['回到目前的訓練','dark'],['放棄它，開始新的'],['取消']]);if(c===0){location.hash='workout';return}if(c===2)return}
 S.active={id:uid('w'),name,start:Date.now(),tpl:tpl||null,rest:null,ex:ex.map((x,i)=>newEx(x.id,x.block,x.sets,x.rr,i===0))};
 saveActive(true);ST.length=0;if(location.hash==='#workout')render();else location.hash='workout';
}
/* 打勾鈕（d3motion-pro：選取時用 pop 520／16、狀態切換要 crossfade 不要瞬間換色）：打勾後整個畫面會重畫，新的按鈕和同一列的輸入框先從舊顏色淡到新顏色（200ms，soft 曲線），再用 pop 彈簧從按下的大小（.88）彈回 1，稍微超過一點再停。減少動態時只淡入淡出 */
/* 12/15 Allen：動畫都不明顯。打勾的圓從 .55 彈到約 1.2 再落回 1（原本從 .88 開始，只有 3% 看不出來） */
const CKS=SPR(520,16,.55,1).map(v=>({transform:`scale(${v.toFixed(4)})`}));
const ckEl=(i,j)=>document.querySelector(`#main .ck[data-e="${i}"][data-s="${j}"]`);
const ckIn=b=>[...b.closest('.sr').querySelectorAll('input')];
function ckWas(i,j){const b=ckEl(i,j);if(!b)return null;const c=getComputedStyle(b);return {bg:c.backgroundColor,c:c.color,ins:ckIn(b).map(e=>getComputedStyle(e).backgroundColor)}}
function ckFx(i,j,o){const b=ckEl(i,j);if(!b||!o||!b.animate)return;const c=getComputedStyle(b);
 b.animate([{backgroundColor:o.bg,color:o.c},{backgroundColor:c.backgroundColor,color:c.color}],{duration:200,easing:XF});
 ckIn(b).forEach((e,k)=>{const n=getComputedStyle(e).backgroundColor;if(o.ins[k]&&o.ins[k]!==n)e.animate([{backgroundColor:o.ins[k]},{backgroundColor:n}],{duration:200,easing:XF})});
 if(!RM()){b.animate(CKS,{duration:(CKS.length-1)*1000/60,easing:'linear'});if(b.closest('.sr.d')){drawCk(b.querySelector('svg'));
  /* 完成瞬間：一圈光環往外擴散＋整列淡淡閃一下綠，讓人一眼看到「這組做完了」 */
  const r=document.createElement('i');r.className='ckr';r.setAttribute('aria-hidden','true');b.appendChild(r);
  r.animate([{scale:.7,opacity:.75},{scale:2.6,opacity:0}],{duration:560,easing:EXPO,fill:'both'}).finished.then(()=>r.remove(),()=>r.remove());
  const row=b.closest('.sr');row.animate([{boxShadow:'inset 0 0 0 100px rgb(34 179 122/.22)'},{boxShadow:'inset 0 0 0 100px rgb(34 179 122/0)'}],{duration:700,easing:'ease-out'})}}}
function check(i,j){
 const a=S.active,x=a.ex[i],s=x.sets[j];
 if(Date.now()-(UI.ckT||0)<350&&UI.ckK===i+'-'+j)return;UI.ckT=Date.now();UI.ckK=i+'-'+j;
 const was=ckWas(i,j);
 if(s.done){if(a.rest&&a.rest.at===s.at){const p=a.rest.prev;a.rest=p||null}s.done=false;s.at=0;s.rest=null;saveActive();render();ckFx(i,j,was);return}
 if(s.r===''&&s.pr!=='')s.r=String(s.pr);if(s.kg===''&&s.pk!=='')s.kg=String(s.pk);
 if(!(+s.r>0)){toast('先填次數');const n=document.getElementById(`r-${i}-${j}`);n&&n.focus();return}
 const now=Date.now();let lastAt=0;a.ex.forEach(y=>y.sets.forEach(z=>{if(z.done&&z.at>lastAt)lastAt=z.at}));
 s.done=true;s.at=now;s.rest=lastAt?Math.round((now-lastAt)/1000):null;
 {const n=nextRow(a,i,j);const pv=a.rest?{...a.rest,prev:undefined,beeped:a.rest.beeped}:null;a.rest=n?{at:now,target:planRest(a.ex[n[0]],a.ex[n[0]].sets[n[1]]),e:n[0],i:n[0],j:n[1],prev:pv}:null}
 {const e=exById(x.id);if(canE1(e)){const v=e1rm(x.id,s),b=bestOf(x.id);if(b&&v>Math.max(b.v,x.prT||0)+.05){x.prT=v;toast(`新紀錄！估計 1RM ${fmtKg(Math.round(v*10)/10)} kg${BWC[x.id]?'（含體重）':''}`,3000,'trophy')}}}
 if(x.sets.every(z=>z.done)){const n=a.ex.findIndex((y,k)=>k>i&&y.sets.some(z=>!z.done)),ids=[...(x.open?[i]:[]),...(n>=0&&!a.ex[n].open?[n]:[])];
  accordMany('act',ids,()=>{x.open=false;if(n>=0)a.ex[n].open=true;saveActive(true);render()});return}
 saveActive(true);render();ckFx(i,j,was);
}
async function finish(){
 const a=S.active;const doneN=a.ex.reduce((n,x)=>n+x.sets.filter(s=>s.done).length,0),all=a.ex.reduce((n,x)=>n+x.sets.length,0);
 if(!doneN){const c=await ask('還沒完成任何一組','要放棄這次訓練嗎？紀錄不會儲存。',[['繼續訓練','dark'],['放棄這次訓練','danger']]);if(c===1){S.active=null;saveActive(true);location.hash='train'}return}
 const ex=a.ex.map(x=>({id:x.id,block:x.block,sets:x.sets.filter(s=>s.done).map(s=>({r:+s.r||0,kg:s.kg===''?'':+s.kg||0,rest:s.rest}))})).filter(x=>x.sets.length);
 let lastAt=0;a.ex.forEach(x=>x.sets.forEach(s=>{if(s.done&&s.at>lastAt)lastAt=s.at}));const late=lastAt&&Date.now()-lastAt>30*60e3;/* 忘了按完成：結束時間以最後一組後 5 分鐘計 */
 const w={id:a.id,name:a.name,start:a.start,end:late?Math.max(a.start,lastAt+5*60e3):Date.now(),tpl:a.tpl,ex};
 const prs=[];for(const x of ex){const e=exById(x.id);if(!canE1(e))continue;const prev=bestOf(x.id),cur=Math.max(0,...x.sets.map(s=>e1rm(x.id,s)));if(prev&&cur>prev.v+.05)prs.push({id:x.id,v:Math.round(cur*10)/10,d:Math.round((cur-prev.v)*10)/10})}
 if(prs.length)w.pr=prs;
 const c=await ask('完成訓練？',`${mmss((w.end-w.start)/1000)} · ${doneN} 組 · ${fmtVol(vol(w))} kg${late?`<br>最後一組已經過了 ${(m=>m>90?Math.round(m/6)/10+' 小時':m+' 分鐘')(Math.round((Date.now()-lastAt)/60e3))}，結束時間記為最後一組後 5 分鐘。`:''}${all>doneN?`<br>還沒打勾的 ${all-doneN} 組不會記錄。`:''}`,[['完成並儲存','dark'],['繼續訓練']]);
 if(c!==0)return;
 S.workouts.push(w);S.workouts.sort((x,y)=>y.start-x.start);saveWorkout(w);
 if(a.tpl){const t=S.profile.tpls.find(t=>t.id===a.tpl);if(t){t.last=w.end;if(!t.sample)t.ex.forEach(te=>{const ax=a.ex.find(y=>y.id===te.id);if(ax&&ax.rr)te.rr=ax.rr});saveProfile()}}
 S.active=null;saveActive(true);UI.after=()=>{clearTimeout(tt);document.querySelectorAll('.toast').forEach(n=>n.remove());openSheet(()=>shWorkout(w.id,true))};location.hash='train';
}
function tplFromW(w){const t={id:uid('t'),name:w.name,last:0,ex:w.ex.map(x=>({id:x.id,block:x.block||'',rr:x.rr,sets:x.sets.map(s=>({r:s.r,kg:s.kg}))}))};S.profile.tpls.unshift(t);saveProfile();return t}

/* ---------- 補登 ---------- */
const p2=n=>String(n).padStart(2,'0');
const isoD=t=>{const d=new Date(t);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const hm=t=>{const d=new Date(t);return p2(d.getHours())+':'+p2(d.getMinutes())};
function k2iso(k){const [y,m,d]=k.split('-');return y+'-'+p2(m)+'-'+p2(d)}
function pStart(P){const t=new Date(P.date+'T'+(P.time||'00:00')).getTime();return isNaN(t)?NaN:t}
function lastBefore(id,t,skip){for(const w of S.workouts){if(w.id===skip||w.start>=t)continue;const x=w.ex.find(x=>x.id===id);if(x&&x.sets.length)return x.sets}return null}
/* 12/13 Allen：補登從範本帶入時要填好上次的重量；補登日期之前沒做過，就用最近一次的 */
function pPrev(id,t){const skip=UI.P&&UI.P.id,b=lastBefore(id,t,skip);if(b)return b;const l=lastOf(id,skip);return l?l.sets:null}
function pSets(id,t,tplSets){const prev=pPrev(id,t),base=tplSets&&tplSets.length?tplSets:prev||[{r:'',kg:''},{r:'',kg:''},{r:'',kg:''}];
 return base.map((s,j)=>{const p=prev&&prev[Math.min(j,prev.length-1)];const r=p?p.r:s.r,kg=p?p.kg:s.kg;return {r:r===''||r==null?'':String(r),kg:kg===''||kg==null?'':fmtKg(kg)}})}
function pSum(x,e){const f=x.sets.filter(s=>+s.r>0),n=f.length,miss=x.sets.length-n,u=e.u==='s'?' 秒':' 下';
 if(!n)return `${x.sets.length} 組 · 還沒填`;const r=f.map(s=>+s.r),k=f.map(s=>parseFloat(s.kg)).filter(v=>v>0),lo=Math.min(...r),hi=Math.max(...r);
 return `${n} 組 · ${lo===hi?lo:lo+'–'+hi}${u}${k.length?' · '+fmtKg(Math.max(...k))+' kg':e.eq!=='bw'?' · 重量未填':''}${miss?` · ${miss} 組未填`:''}`}
function pNew(k){const today=isoD(Date.now());let date=k?k2iso(k):today;if(date>today)date=today;
 const dr=UI.P&&!UI.P.id&&UI.P.ex.length?UI.P:null,P=dr||{id:null,name:'',tpl:null,min:'60',ex:[]};
 if(!dr||dr.date!==date){if(date===today){const t=new Date(Date.now()-60*6e4);t.setMinutes(Math.floor(t.getMinutes()/15)*15,0,0);P.time=isoD(t.getTime())===today?hm(t.getTime()):'00:00'}else P.time='18:00'}
 P.date=date;UI.P=P;openSheet(shPast)}
function pEdit(id){const w=S.workouts.find(w=>w.id===id);if(!w)return;
 UI.P={id:w.id,name:w.name,tpl:w.tpl||null,date:isoD(w.start),time:hm(w.start),min:String(Math.max(1,Math.round(((w.end||w.start)-w.start)/6e4))),ex:w.ex.map(x=>({id:x.id,block:x.block||'',rr:x.rr,sets:x.sets.map(s=>({r:String(s.r??''),kg:s.kg===''||s.kg==null?'':fmtKg(s.kg),rest:s.rest}))}))};openSheet(shPast)}
function shPast(){const P=UI.P,today=isoD(Date.now()),t0=pStart(P);
 const tp=tplsUsed();
 const exh=P.ex.map((x,i)=>{const e=exById(x.id),un=e.u==='s'?'秒數':'次數';return `<section class="ex dgi" data-dl="past" data-di="${i}"><div class="exh" data-dh><button class="tb" style="border-radius:16px" data-act="exinfo" data-id="${esc(x.id)}" aria-label="${esc(e.n)} 動作說明">${thumb(e)}</button><button class="t ptg" data-act="ptog" data-e="${i}" aria-expanded="${!!x.open}"><b>${esc(e.n)}</b><small>${x.open?esc(e.p.map(m=>M[m]).join('、')):esc(pSum(x,e))}</small>${ic('next','i chv')}</button><button class="del" data-act="pexdel" data-i="${i}" aria-label="移除 ${esc(e.n)}">${ic('x')}</button></div>
  ${x.open?`<div class="sets"><div class="sr p hd"><span>組</span><span>${un}</span><span>kg</span></div>${x.sets.map((s,j)=>`<div class="sr p"><span class="sn">${j+1}</span><input id="pr-${i}-${j}" inputmode="numeric" pattern="[0-9]*" data-pin="r" data-e="${i}" data-s="${j}" value="${esc(s.r)}" placeholder="0" aria-label="${esc(e.n)} 第 ${j+1} 組${un}"><input id="pk-${i}-${j}" inputmode="decimal" data-pin="kg" data-e="${i}" data-s="${j}" value="${esc(s.kg)}" placeholder="${e.eq==='bw'?'徒手':'–'}" aria-label="${esc(e.n)} 第 ${j+1} 組重量"></div>`).join('')}
  <div class="sf"><button data-act="paddset" data-e="${i}">新增一組</button>${x.sets.length>1?`<button data-act="pdelset" data-e="${i}">刪除一組</button>`:''}</div></div>`:''}</section>`}).join('');
 return {title:P.id?'編輯紀錄':'補登訓練',body:`<div class="pf"><label class="fld">日期<input type="date" id="pdate" max="${today}" value="${esc(P.date)}"></label><label class="fld">開始時間<input type="time" id="ptime" value="${esc(P.time)}"></label></div>
 <div class="pf n"><label class="fld">名稱<input id="pname" value="${esc(P.name)}" placeholder="${esc('自由訓練 '+(isNaN(t0)?'':fmtD(t0)))}"></label><label class="fld">分鐘<input id="pmin" inputmode="numeric" pattern="[0-9]*" value="${esc(P.min)}"></label></div>
 ${S.active&&!P.id?'<p class="pmsg">進行中的訓練會另外記錄，這裡不用重複填。</p>':''}${P.id?'':`<div class="h2 ps"><h2>從範本帶入</h2></div><div class="chips">${tp.map(t=>`<button class="${P.tpl===t.id?'on':''}" data-act="ptpl" data-id="${esc(t.id)}">${esc(t.name)}</button>`).join('')}</div>`}
 <div class="h2 ps"><h2>動作（${P.ex.length}）</h2></div>
 <div class="pexs">${exh||'<div class="empty">從上面選一個範本，或按下面加入動作。<br>次數空白或 0 的組不會記錄。</div>'}</div>
 <button class="big ghost" data-act="paddex">${ic('plus')} 新增動作</button>`,
 foot:`<button class="big dark" style="width:100%" data-act="psave" ${P.ex.length?'':'disabled'}>${P.id?'儲存修改':'儲存紀錄'}</button>`}}
function prFor(w){const prs=[];for(const x of w.ex){const e=exById(x.id);if(!canE1(e))continue;let b=0;for(const o of S.workouts){if(o.id===w.id||o.start>=w.start)continue;const y=o.ex.find(y=>y.id===x.id);if(y)y.sets.forEach(s=>{const v=e1rm(x.id,s);if(v>b)b=v})}const cur=Math.max(0,...x.sets.map(s=>e1rm(x.id,s)));if(b&&cur>b+.05)prs.push({id:x.id,v:Math.round(cur*10)/10,d:Math.round((cur-b)*10)/10})}return prs}
function redoPR(ids,st){ids=new Set(ids);for(const w of S.workouts){if(w.start<=st||!w.ex.some(x=>ids.has(x.id)))continue;const n=prFor(w),o=JSON.stringify(w.pr||[]);if(JSON.stringify(n)!==o){if(n.length)w.pr=n;else delete w.pr;saveWorkout(w)}}}
async function pSave(){const P=UI.P;if(!P)return;const st=pStart(P),now=Date.now();
 if(isNaN(st)){toast('請選擇日期和時間');return}
 if(st>now){toast('時間不能晚於現在');return}
 const min=Math.min(600,Math.max(1,parseInt(P.min,10)||60));
 const ex=P.ex.map(x=>({id:x.id,block:x.block||'',...(x.rr?{rr:x.rr}:{}),sets:x.sets.filter(s=>+s.r>0).map(s=>({r:+s.r,kg:s.kg===''?'':+s.kg||0,rest:s.rest??null}))})).filter(x=>x.sets.length);
 if(!ex.length){toast('至少要填一組次數');return}
 const old=P.id&&S.workouts.find(w=>w.id===P.id);
 const w={id:P.id||uid('w'),name:(P.name||'').trim()||'自由訓練 '+fmtD(st),start:st,end:Math.min(now,st+min*6e4),tpl:P.tpl||null,ex};if(old)w.tpl=old.tpl||null;if(!old||old.manual)w.manual=true;
 S.workouts=S.workouts.filter(o=>o.id!==w.id);S.workouts.push(w);S.workouts.sort((x,y)=>y.start-x.start);{const prs=prFor(w);if(prs.length)w.pr=prs}saveWorkout(w);
 redoPR(ex.map(x=>x.id).concat(old?old.ex.map(x=>x.id):[]),old?Math.min(old.start,st):st);
 if(w.tpl){const t=S.profile.tpls.find(t=>t.id===w.tpl);if(t&&(t.last||0)<w.end){t.last=w.end;saveProfile()}}
 UI.P=null;UI.day=dk(st);const how=old?'edit':'past';replaceSheet(()=>shWorkout(w.id,how))}

/* ---------- sheets ---------- */
function shWorkout(id,fresh){
 const w=S.workouts.find(w=>w.id===id);if(!w)return {title:'紀錄',body:'<div class="empty">找不到這筆紀錄。</div>'};
 const sec=Math.round(((w.end||w.start)-w.start)/1000),dur=sec<60?sec:Math.round(sec/60);
 const msg=fresh==='past'?'已補登，紀錄和部位分析都會算進去。':fresh==='edit'?'已儲存修改。':'';if(fresh!==true)fresh=false;
 return {title:fresh?'訓練完成':fmtD(w.start),right:fresh?'':`<button class="tx" data-act="pedit" data-id="${esc(w.id)}">編輯</button>`,body:`${fresh?'<p style="text-align:center;font-size:18px;font-weight:700;margin:4px 0 0">做得好！已儲存。</p>':msg?`<p class="pmsg">${msg}</p>`:''}
 <div class="card three" style="margin-top:var(--space-s)"><div><b>${dur}</b><span>${sec<60?'秒':'分鐘'}</span></div><div><b>${nSets(w)}</b><span>組</span></div><div><b>${fmtVol(vol(w))}</b><span>總量 kg</span></div></div>
 ${w.pr&&w.pr.length?`<div class="card"><div class="prh">${ic('trophy')}新紀錄</div>${w.pr.map(p=>{const e=exById(p.id);return `<div class="prc">${thumb(e)}<div class="t"><b>${esc(e.n)}</b><span>估計 1RM ${fmtKg(p.v)} kg${BWC[p.id]?'（含體重）':''}，比之前多 ${fmtKg(p.d)} kg</span></div></div>`}).join('')}</div>`:''}
 <p class="mute" style="margin:var(--space-l) 2px 0">${w.manual?'補登 · ':''}${esc(w.name)} · ${new Date(w.start).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</p>
 ${w.ex.map(x=>{const e=exById(x.id);return `<div class="trow"><button class="tb" data-act="exinfo" data-id="${esc(x.id)}" aria-label="${esc(e.n)} 動作說明">${thumb(e)}</button><div class="t"><b>${esc(e.n)}</b><div class="wd-set">${x.sets.map(s=>`<span>${fmtSet(s,e)}</span>`).join('')}</div></div></div>`}).join('')}`,
 foot:`<div class="btns" style="margin:0"><button class="big dark" data-act="again" data-id="${esc(w.id)}">再做一次</button><button class="big" style="background:var(--tile)" data-act="w2t" data-id="${esc(w.id)}">存成範本</button></div><button class="big danger" style="width:100%;margin-top:6px" data-act="delw" data-id="${esc(w.id)}">刪除這筆紀錄</button>`};
}
function shTpl(id){
 const t=S.profile.tpls.find(t=>t.id===id);if(!t)return {title:'範本',body:'<div class="empty">找不到這個範本。</div>'};
 if(t.sample){const pr=PROG[t.prog];return {title:'範例範本',body:`<h3 class="tsh">${esc(t.name)}</h3><p class="pmsg">範例是固定的公式，不能直接修改。想調整，就按下方<span style="white-space:nowrap">「另存成我的範本」</span>改自己那份。</p>${pr?`<p class="mute" style="font-size:13px;margin:var(--space-s) 4px 0">${esc(pr[0])}：${esc(pr[1])}</p>`:''}
 ${t.ex.map(x=>{const e=exById(x.id),rr=x.rr||rrFor(e,x.sets[0]&&x.sets[0].r);return `<div class="trow"><button class="tb" data-act="exinfo" data-id="${esc(x.id)}" aria-label="${esc(e.n)} 動作說明">${thumb(e)}</button><div class="t"><b>${esc(e.n)}</b><span>${esc(e.p.map(m=>M[m]).join('、'))} · <b class="tro">${x.sets.length} 組 · ${rr[0]}–${rr[1]} ${unit(e)}</b></span></div></div>`}).join('')}`,
 foot:`<button class="big dark" style="width:100%" data-act="tstart">開始訓練</button><button class="big" style="width:100%;margin-top:6px;background:var(--tile)" data-act="tcopy">另存成我的範本</button>`,cur:t.id}}
 return {title:'範本',body:`<label class="fld">名稱<input id="tname" data-id="${esc(t.id)}" value="${esc(t.name)}"></label>
 ${t.ex.map((x,i)=>{const e=exById(x.id),rr=x.rr||rrFor(e,x.sets[0]&&x.sets[0].r);return `<div class="trow dgi" data-dl="tpl" data-di="${i}" data-dh><button class="tb" data-act="exinfo" data-id="${esc(x.id)}" aria-label="${esc(e.n)} 動作說明">${thumb(e)}</button><div class="t"><b>${esc(e.n)}</b><span>${esc(e.p.map(m=>M[m]).join('、'))}${x.block?' · '+esc(x.block):''}</span><div><div class="step"><button data-act="tset" data-i="${i}" data-d="-1" aria-label="少一組">−</button><span><i class="odo">${x.sets.length}</i> 組</span><button data-act="tset" data-i="${i}" data-d="1" aria-label="多一組">＋</button></div><button class="rrb" data-act="trr" data-i="${i}" aria-label="目標次數範圍，按一下更換">${rr[0]}–${rr[1]} ${unit(e)}</button></div></div><button class="sm" data-act="tdel" data-i="${i}" aria-label="移除">${ic('x')}</button></div>`}).join('')||'<div class="empty">還沒有動作</div>'}${t.ex.length>1?'<p class="mute" style="font-size:12.5px;margin:var(--space-xs) 6px 0">長按動作可以拖曳排序</p>':''}
 <button class="big ghost" data-act="tadd">${ic('plus')} 新增動作</button>`,
 foot:`<button class="big dark" style="width:100%" data-act="tstart" ${t.ex.length?'':'disabled'}>開始訓練</button><button class="big danger" style="width:100%;margin-top:6px" data-act="tremove">刪除範本</button>`,cur:t.id};
}
function shLib(){
 const L=UI.L;const q=L.q.trim().toLowerCase();
 if(L.create)return {title:'自訂動作',left:`<button class="ib" data-act="libback" aria-label="返回">${ic('back')}</button>`,body:`<label class="fld">動作名稱<input id="cname" value="${esc(L.cn||'')}" placeholder="例如：Smith Machine Squat"></label><label class="fld">主要肌群<select id="cmus">${MK.map(k=>`<option value="${k}" ${L.cm===k?'selected':''}>${M[k]}</option>`).join('')}</select></label><label class="fld">器材<select id="ceq">${Object.keys(EQ).map(k=>`<option value="${k}" ${L.ce===k?'selected':''}>${EQ[k]}</option>`).join('')}</select></label><label class="fld">類型<select id="ck">${[['c','複合動作（多關節，例如推舉、划船）'],['i','孤立動作（單關節，例如彎舉）'],['a','核心']].map(([k,t])=>`<option value="${k}" ${(L.ck||'c')===k?'selected':''}>${t}</option>`).join('')}</select></label>`,foot:`<button class="big dark" style="width:100%" data-act="cmake">建立並選取</button>`};
 const qs=q.split(/\s+/).map(srchN).filter(Boolean),pt=PART[L.pt];
 const list=allEx().filter(e=>(L.m?(e.p.includes(L.m)||e.s.includes(L.m)):!pt||e.p.some(m=>pt[1].includes(m)))&&(!L.eq||e.eq===L.eq)&&(!qs.length||(h=>qs.every(t=>h.includes(t)))(srchT(e)))).sort((a,b)=>(L.m?(b.p.includes(L.m)-a.p.includes(L.m)):0)||a.n.localeCompare(b.n));
 return {title:'運動資料庫',right:`<button class="ib" data-act="libnew" aria-label="自訂動作">${ic('plus')}</button>`,body:`<div class="srch">${ic('search')}<input id="lq" placeholder="搜尋動作、肌群或器材（中英文都可以）" value="${esc(L.q)}" autocomplete="off"></div>
 <div class="chips"><button class="${L.pt?'':'on'}" data-act="lpt" data-v="">所有部位</button>${Object.keys(PART).map(k=>`<button class="${L.pt===k?'on':''}" data-act="lpt" data-v="${k}">${PART[k][0]}</button>`).join('')}</div>
 ${pt?`<div class="chips" style="padding-top:2px"><button class="${L.m?'':'on'}" data-act="lm" data-v="">全部${pt[0]}</button>${pt[1].filter(k=>M[k]).map(k=>`<button class="${L.m===k?'on':''}" data-act="lm" data-v="${k}">${M[k]}</button>`).join('')}</div>`:''}
 <div class="chips" style="padding-top:2px"><button class="${L.eq?'':'on'}" data-act="leq" data-v="">所有器材</button>${Object.keys(EQ).map(k=>`<button class="${L.eq===k?'on':''}" data-act="leq" data-v="${k}">${EQ[k]}</button>`).join('')}</div>
 <p class="lcnt">${list.length} 個動作</p><div class="plist">${list.map(e=>{const on=L.sel.includes(e.id);return `<div class="pick ${on?'on':''}"><button class="tb" data-act="exinfo" data-id="${esc(e.id)}" aria-label="${esc(e.n)} 動作說明">${thumb(e)}<span class="zm">${ic('search')}</span></button><button class="pk" data-act="lpick" data-id="${esc(e.id)}" aria-pressed="${on}"><div class="t"><b>${esc(e.n)}</b><span>${(()=>{const a=musc(e).split('、').map(esc);return a.map((m,i)=>`<em class="nw">${m}${i<a.length-1?'、':' ·'}</em>`).join('')+` <em class="nw">${EQ[e.eq]}</em>`})()}</span></div><span class="rad">${on?ic('check'):''}</span></button></div>`}).join('')}</div>${list.length?'':'<div class="empty">找不到，按右上角＋自訂一個。</div>'}`,
 foot:`<button class="big dark" style="width:100%" data-act="ladd" ${L.sel.length?'':'disabled'}>${L.mode==='swap'?'換成這個動作':`加入運動項目（${L.sel.length}）`}</button>`};
}
function openLib(mode,target){UI.L={mode,target,q:'',pt:'',m:'',eq:'',sel:[]};openSheet(shLib)}

/* ---------- events ---------- */
const A={
 blank:()=>start('自由訓練 '+fmtD(Date.now()),[],null),
 /* 12/12 Allen：紀錄頁和首頁右上角＋先跳選單（首頁一律當今天）。日曆選的是今天（或沒選、或選到未來的日子）→ 開始新的訓練；選的是過去的日子 → 補登那天的訓練 */
 lplus:async d=>{const today=isoD(Date.now()),k=d&&d.today?null:UI.day,past=!!k&&k2iso(k)<today,lb=past?k.split('-').slice(1).join('/'):'';
  /* 12/13 Allen：過去的日子只留「補登訓練」，範本在補登頁裡用「從範本帶入」選 */
  if(past){const c=await menu(`${lb} 的訓練`,[['補登訓練','','hist']]);if(c===0)pNew(k);return}
  const c=await menu('今天',[['開始空白訓練','','bb'],['從範本開始','','tpl']]);
  if(c===0){A.blank();return}if(c!==1)return;
  const tp=tplsUsed();
  if(!tp.length){location.hash='plans';return}
  const j=await menu(past?`用哪個範本補登 ${lb}`:'用哪個範本開始',tp.map(t=>[t.name,'','tpl']).concat([['看全部範本','sep','list']]));if(j==null||j<0)return;
  if(j===tp.length){location.hash='plans';return}const t=tp[j];
  if(past){pNew(k);A.ptpl({id:t.id})}else start(t.name,t.ex,t.id)},
 car:d=>{const c=$('#car');if(!c)return;const n=c.children.length,r=Math.round(c.scrollLeft/c.clientWidth),i=c._tt&&Date.now()-c._tt<700?c._ti:r,j=(i+ +d.d+n)%n;c._ti=j;c._tt=Date.now();c.scrollTo({left:c.clientWidth*j,behavior:Math.abs(j-i)>1?'auto':'smooth'})},
 tpl:d=>openSheet(()=>shTpl(d.id)),
 newtpl:()=>{const t={id:uid('t'),name:'新範本',last:0,ex:[]};S.profile.tpls.unshift(t);saveProfile();render();openSheet(()=>shTpl(t.id))},
 wdetail:d=>openSheet(()=>shWorkout(d.id)),
 pnew:d=>pNew(d.k),pedit:d=>pEdit(d.id),psave:()=>pSave(),
 ptpl:async d=>{const P=UI.P,t=S.profile.tpls.find(t=>t.id===d.id);if(!t)return;if(P.ex.length&&P.tpl!==t.id&&await ask('換成這個範本？','目前填的動作會被取代。',[['取代','dark'],['取消']])!==0)return;const st=pStart(P);P.tpl=t.id;if(!P.name||P.name===P.an){P.name=t.name;P.an=t.name}grow('#sheets .scrim:not(.shg) .pexs',0,()=>{P.ex=t.ex.map(x=>({id:x.id,block:x.block||'',rr:x.rr,sets:pSets(x.id,isNaN(st)?Date.now():st,x.sets)}));renderSheet()})},
 pexdel:d=>{const P=UI.P,y=P.ex[+d.i];rowOut(document.querySelector(`#sheets section.ex[data-dl="past"][data-di="${d.i}"]`),()=>{const k=P.ex.indexOf(y);if(k<0)return;const[x]=P.ex.splice(k,1);renderSheet();if(x)toast('已移除 '+exById(x.id).n)})},
 ptog:d=>{const x=UI.P.ex[+d.e];accord('past',d.e,()=>{x.open=!x.open;renderSheet()})},
 paddset:d=>{const x=UI.P.ex[+d.e],l=x.sets[x.sets.length-1]||{r:'',kg:''};x.sets.push({r:l.r,kg:l.kg});renderSheet();rowIn(lastSr('past',d.e))},
 pdelset:d=>{const x=UI.P.ex[+d.e];if(x.sets.length>1){const el=lastSr('past',d.e);x.sets.pop();rowOut(el,()=>{if(el)el._done=1;if(!busySr())renderSheet()})}},
 paddex:()=>openLib('past'),
 day:d=>{const o=document.querySelector('#main .dayp:not(:empty)'),m0=o?+o.dataset.m:-1,m1=d.k?moOf(d.k):-1,set=()=>{UI.day=d.k||null;render()};
  const g=m=>f=>()=>grow(`#main .dayp[data-m="${m}"]`,0,f);let f=set;if(m1>=0&&m1!==m0)f=g(m1)(f);if(m0>=0)f=g(m0)(f);const oh=o&&m0>m1?o.offsetHeight:0;f();
  const p=d.k&&document.querySelector(`#main .dayp[data-m="${m1}"]`);if(p){const r=p.getBoundingClientRect(),top=r.top-oh,want=top+p.scrollHeight+(document.body.classList.contains('hasmini')?250:170)-innerHeight;const mo=document.querySelector(`#main .mo[data-mo="${m1}"]`),mt=mo?mo.getBoundingClientRect().top-oh-64:top-110;if(want>0)scrollBy({top:Math.min(want,mt),behavior:RM()?'auto':'smooth'})}},
 toggle:d=>{const x=S.active.ex[+d.e];accord('act',d.e,()=>{x.open=!x.open;saveActive();render()})},
 check:d=>check(+d.e,+d.s),
 addset:d=>{const x=S.active.ex[+d.e],l=x.sets[x.sets.length-1]||{};{const k=l.kg||l.pk||'';x.sets.push(Object.assign({r:'',kg:k,pr:l.r||l.pr||'',pk:k,done:false,at:0,rest:null},k!==''?{kp:1}:{}))};saveActive();render();rowIn(lastSr('act',d.e))},
 delset:d=>{const x=S.active.ex[+d.e];if(x.sets.length>1){const el=lastSr('act',d.e);x.sets.pop();saveActive();rowOut(el,()=>{if(el)el._done=1;if(!busySr())render()})}},
 resttime:async d=>{const i=+d.e,x=S.active.ex[i],v=await wheelPick(x.rest||90,UI.anc);if(v==null||!S.active)return;x.rest=v;const r=S.active.rest;if(r&&r.e===i)reTarget(r,v);saveActive();render()},
 restcell:async d=>{const a=S.active,i=+d.e,j=+d.s,x=a.ex[i],s=x.sets[j],r=a.rest,isR=r&&r.i===i&&r.j===j;
  if(s.done){const v=await wheelPick(s.rest!=null?s.rest:planRest(x,s),UI.anc);if(v==null||!S.active)return;s.rest=v;saveActive();render();return}
  const v=await wheelPick(isR?r.target:planRest(x,s),UI.anc);if(v==null||!S.active)return;
  for(let k=j;k<x.sets.length;k++)if(!x.sets[k].done)x.sets[k].rt=v;x.rest=v;const R=S.active.rest;if(R&&R.i===i&&R.j>=j)reTarget(R,v);saveActive();render()},
 restpick:async()=>{const r=S.active&&S.active.rest;if(!r)return;const v=await wheelPick(r.target);if(v==null||!S.active||S.active.rest!==r)return;reTarget(r,v);const x=r.e!=null&&S.active.ex[r.e];if(x)x.rest=v;saveActive();render()},
 restadj:d=>{const r=S.active&&S.active.rest;if(!r)return;reTarget(r,Math.max(5,r.target+ +d.d));const x=r.e!=null&&S.active.ex[r.e];if(x)x.rest=r.target;saveActive();render()},
 restskip:()=>{S.active.rest=null;saveActive();render()},
 addex:()=>openLib('w'),
 exmenu:async d=>{const i=+d.e,a=S.active;const c=await menu(exById(a.ex[i].id).n,[['動作說明','','info'],['上移','','up'],['下移','','down'],['更換動作','','swap'],['刪除這個動作','danger','trash']]);
  if(c===0){openSheet(()=>shEx(a.ex[i].id));return}
  const sv=()=>{saveActive(true);render()};
  if(c===1&&i>0)flipSwap('act',i,i-1,()=>{keepRest(a,()=>{[a.ex[i-1],a.ex[i]]=[a.ex[i],a.ex[i-1]]});sv()});else if(c===2&&i<a.ex.length-1)flipSwap('act',i,i+1,()=>{keepRest(a,()=>{[a.ex[i+1],a.ex[i]]=[a.ex[i],a.ex[i+1]]});sv()});else if(c===3){openLib('swap',i)}else if(c===4){if(a.ex[i].sets.some(s=>s.done)&&await ask('刪除這個動作？','已完成的組也會一起刪掉。',[['刪除','danger'],['取消']])!==0)return;const y=a.ex[i];rowOut(document.querySelector(`section.ex[data-dl="act"][data-di="${i}"]`),()=>{keepRest(a,()=>{const k=a.ex.indexOf(y);if(k>=0)a.ex.splice(k,1)});sv()})}},
 wdown:()=>{if(UI.wfrom&&UI.wfrom!=='workout'&&history.length>1)history.back();else location.replace('#train')},
 wmenu:async()=>{const a=S.active;const c=await menu('這次訓練',[['存成範本','','tpl'],['全部展開','','expand'],['放棄這次訓練','danger','trash']]);
  if(c===0){tplFromW({name:a.name,ex:a.ex.map(x=>({id:x.id,block:x.block,sets:x.sets.map(s=>({r:s.r||s.pr||10,kg:s.kg||s.pk||''}))}))});toast('已存成範本')}
  else if(c===1){accordMany('act',a.ex.map((x,k)=>x.open?-1:k).filter(k=>k>=0),()=>{a.ex.forEach(x=>x.open=true);saveActive();render()})}
  else if(c===2&&await ask('放棄這次訓練？','已記錄的組都不會儲存。',[['放棄','danger'],['繼續訓練']])===0){S.active=null;saveActive(true);location.hash='train'}},
 finish,
 close:closeSheet,
 scrim:(d,b,ev)=>{if(ev.target===b&&!b.classList.contains('pg')&&performance.now()-(UI.shAt||0)>450)closeSheet()},
 menupick:d=>UI.menuRes&&UI.menuRes(+d.i),
 again:d=>{const w=S.workouts.find(w=>w.id===d.id);if(w)start(w.name,w.ex,w.tpl)},
 w2t:d=>{const w=S.workouts.find(w=>w.id===d.id);if(!w)return;const t=tplFromW(w);toast('已存成範本');replaceSheet(()=>shTpl(t.id))},
 delw:async d=>{if(await ask('刪除這筆紀錄？','刪除後無法復原。',[['刪除','danger'],['取消']])!==0)return;const dw=S.workouts.find(w=>w.id===d.id);S.workouts=S.workouts.filter(w=>w.id!==d.id);if(dw)redoPR(dw.ex.map(x=>x.id),dw.start);(S.profile.del=S.profile.del||[]).push(d.id);saveProfile();put(d.id,DEL);ST.length=0;render();toast('已刪除')},
 tset:d=>{const t=curTpl(),x=t.ex[+d.i];if(t.sample)return;const n0=x.sets.length;if(+d.d>0){const l=x.sets[x.sets.length-1]||{r:10,kg:''};x.sets.push({r:l.r,kg:l.kg})}else if(x.sets.length>1)x.sets.pop();const n1=x.sets.length;saveProfile();render();
  /* skill「Number Stepper」：組數用滾輪數字換，整組 −／＋ 往同方向輕推一下 */
  if(n1!==n0){const st=document.querySelector(`.trow[data-dl="tpl"][data-di="${+d.i}"] .step`),o=st&&st.querySelector('.odo'),dir=n1>n0?1:-1;if(o){odo(o,n1,dir,n0);if(!RM()&&st.animate){const k=NUDGE(dir);st.animate(k,{duration:(k.length-1)*1000/60,easing:'linear'})}}}},
 tdel:d=>{const t=curTpl();if(t.sample)return;const y=t.ex[+d.i];rowOut(document.querySelector(`.trow[data-dl="tpl"][data-di="${d.i}"]`),()=>{const k=t.ex.indexOf(y);if(k<0)return;t.ex.splice(k,1);saveProfile();render()})},
 trr:d=>{const t=curTpl();if(t.sample)return;const x=t.ex[+d.i],e=exById(x.id);x.rr=nextRR(e,x.rr||rrFor(e,x.sets[0]&&x.sets[0].r));saveProfile();render()},
 rrcyc:d=>{const x=S.active.ex[+d.e],e=exById(x.id);x.rr=nextRR(e,x.rr||rrFor(e,10));
  const f=mkSets(x.id,x.sets.map(z=>({r:z.pr,kg:z.pk})),x.rr),[lo,hi]=x.rr;x.sets.forEach((z,j)=>{if(z.done||z.r!==''||(z.kg!==''&&!z.kp))return;const n=f[j]||f[f.length-1];let r=+n.pr||lo;z.pr=Math.min(hi,Math.max(lo,r));z.pk=n.pk;z.kg=n.pk;if(n.pk!=='')z.kp=1;else delete z.kp});saveActive();render()},
 exinfo:d=>openSheet(()=>shEx(d.id)),
 mus:d=>openSheet(()=>shMus(d.m)),
 bm:d=>{if((UI.bm||'vol')===d.v)return;segSlide(()=>grow('#main .seg+.card',99,()=>{UI.bm=d.v;render()}))},
 src:()=>openSheet(shSrc),
 me:()=>openSheet(shMe),
 bkcode:()=>{const c=bkCode();(navigator.clipboard?navigator.clipboard.writeText(c):Promise.reject()).then(()=>toast('已複製，貼到 Apps Script'),()=>{const d=$('.bkd');if(d){d.open=true;const t=d.querySelector('textarea');t.focus();t.select()}toast('請長按程式碼全選複製')})},
 bknow:()=>bkSync(true),
 fblogin:()=>fbSign(false),fbsignup:()=>fbSign(true),fbreset:()=>fbReset(),fbout:()=>fbOut(),fbnow:()=>fbSync(true),
 bkexp:()=>bkExport(),
 bkimp:()=>{const f=$('#bkfile');f&&f.click()},
 sugadd:async d=>{const ts=S.profile.tpls.filter(t=>!t.sample).sort(byLast);const e=exById(d.id);
  const c=await menu(`把「${e.n}」加入…`,ts.map(t=>[t.name,'','tpl']).concat([['新範本',ts.length?'sep':'','plus']]));if(c==null||c<0)return;
  let t=ts[c];if(t&&t.ex.some(x=>x.id===e.id)){toast(`已經在「${t.name}」裡了`);return}if(!t){t={id:uid('t'),name:'補強 '+M[e.p[0]],last:0,ex:[]};S.profile.tpls.unshift(t)}
  const rr=doseR(e),r=e.u==='s'?rr[0]:Math.round((rr[0]+rr[1])/2);t.ex.push({id:e.id,block:'',rr,sets:[{r,kg:''},{r,kg:''},{r,kg:''}]});t.sample=false;saveProfile();render();toast(`已加入「${t.name}」`)},
 cq:d=>{let q=QS[+d.i];if(+d.i===3){const t=S.profile.tpls.slice().sort(byLast)[0];if(t)q=`幫我把「${t.name}」這個範本壓到 45 分鐘內`}coachAsk(q)},
 csend:()=>{const n=$('#cin');coachAsk(n?n.value:UI.cq)},
 chatclr:async()=>{if(await ask('清除對話？','教練的對話紀錄會刪除，訓練紀錄不受影響。',[['清除','danger'],['取消']])!==0)return;if(UI.busy)return;CHAT=[];saveChat();render()},
 tadd:()=>{if(curTpl().sample)return;openLib('tpl',curTpl().id)},
 tstart:()=>{const t=curTpl();start(t.name,t.ex,t.id)},
 tcopy:()=>{const t=curTpl();const c=clone(t);c.id=uid('t');c.sample=false;delete c.prog;c.last=0;c.name=t.name+'（我的）';S.profile.tpls.unshift(c);saveProfile();ST[ST.length-1]=()=>shTpl(c.id);{const x=$('#sheets');if(x._sc)x._sc[ST.length-1]=0;x._n=ST.length+1}renderSheet();render();toast('已另存到「我的範本」，可以開始修改')},
 tremove:async()=>{const t=curTpl();if(!t||t.sample)return;if(await ask('刪除範本？',`「${esc(t.name)}」會被刪除，過去的紀錄不受影響。`,[['刪除','danger'],['取消']])!==0)return;S.profile.tpls=S.profile.tpls.filter(x=>x!==t);saveProfile();ST.length=0;render();toast('已刪除範本')},
 lpt:d=>{UI.L.pt=UI.L.pt===d.v?'':d.v;UI.L.m='';renderSheet();shTop()},lm:d=>{UI.L.m=d.v;renderSheet();shTop()},leq:d=>{UI.L.eq=d.v;renderSheet();shTop()},
 lpick:d=>{const L=UI.L;if(L.mode==='swap')L.sel=[d.id];else{const k=L.sel.indexOf(d.id);k<0?L.sel.push(d.id):L.sel.splice(k,1)}
  /* 只改勾勾和底下按鈕，不重畫整個清單（不然會跳） */
  const sc=document.querySelector('#sheets .scrim:not(.shg)');if(!sc){renderSheet();return}
  sc.querySelectorAll('.pick').forEach(p=>{const b=p.querySelector('.pk');if(!b)return;const on=L.sel.includes(b.dataset.id),r=b.querySelector('.rad');if(p.classList.contains('on')===on)return;p.classList.toggle('on',on);b.setAttribute('aria-pressed',on);if(r){r.innerHTML=on?ic('check'):'';if(on&&!RM()&&r.firstElementChild){/* skill「Checkbox List」＋ pop：圓圈用 pop 彈簧彈出，勾勾一筆畫出來 */const P=SPR(520,16,.4,1);r.firstElementChild.animate(P.map((v,i)=>({scale:v.toFixed(3),opacity:Math.min(1,i/4)})),{duration:FMS(P),easing:'linear'});drawCk(r.firstElementChild,280)}}});
  const f=sc.querySelector('[data-act=ladd]');if(f){f.disabled=!L.sel.length;f.textContent=L.mode==='swap'?'換成這個動作':`加入運動項目（${L.sel.length}）`}},
 libnew:()=>{Object.assign(UI.L,{create:true,cn:UI.L.q,cm:UI.L.m||(PART[UI.L.pt]||PART.chest)[1][0],ce:'db'});renderSheet()},
 libback:()=>{UI.L.create=false;renderSheet()},
 cmake:()=>{const L=UI.L,n=($('#cname').value||'').trim();if(!n){toast('請輸入名稱');return}const e={id:uid('c'),n,eq:$('#ceq').value,p:[$('#cmus').value],s:[],k:$('#ck').value||'c'};S.profile.custom.push(e);saveProfile();L.create=false;L.q='';if(L.mode==='swap')L.sel=[e.id];else L.sel.push(e.id);renderSheet()},
 ladd:()=>{const L=UI.L;if(!L.sel.length)return;
  if(L.mode==='past'){const P=UI.P;if(P){const st=pStart(P);L.sel.forEach(id=>P.ex.push({id,block:'',open:true,sets:pSets(id,isNaN(st)?Date.now():st)}))}const k=L.sel.length;closeSheet();if(k)setTimeout(()=>{const s=document.querySelectorAll('#sheets .ex'),n=s[s.length-k];n&&n.scrollIntoView({block:'center',behavior:RM()?'auto':'smooth'})},120);return}
  if(L.mode==='tpl'){const t=S.profile.tpls.find(t=>t.id===L.target);if(t&&!t.sample){const b=t.ex.length?t.ex[t.ex.length-1].block:'';L.sel.forEach(id=>{const p=lastOf(id),e=exById(id),rr=doseR(e),r=e.u==='s'?rr[0]:rr[1];t.ex.push({id,block:b,sets:p?p.sets.map(s=>({r:s.r,kg:s.kg})):[{r,kg:''},{r,kg:''},{r,kg:''}]})});t.sample=false;saveProfile()}closeSheet();render();return}
  const a=S.active;if(!a){closeSheet();return}
  if(L.mode==='swap'){const x=a.ex[L.target];a.ex[L.target]=newEx(L.sel[0],x.block,null,null,true)}
  else{const op=a.ex.map((x,k)=>x.open?k:-1).filter(k=>k>=0);closeSheet();accordMany('act',op,()=>{a.ex.forEach(x=>x.open=false);const b=a.ex.length?a.ex[a.ex.length-1].block:'';L.sel.forEach((id,k)=>a.ex.push(newEx(id,b,null,null,k===0)));saveActive(true);render()});
   const k0=a.ex.length-L.sel.length;setTimeout(()=>{const s=document.querySelectorAll('section.ex[data-dl="act"]'),n=s[k0];if(n){rowIn(n,420);n.scrollIntoView({block:'center',behavior:RM()?'auto':'smooth'})}},60);return}
  saveActive(true);closeSheet();render();setTimeout(()=>{const s=document.querySelectorAll('.ex');const n=L.mode==='swap'?s[L.target]:s[s.length-L.sel.length];n&&n.scrollIntoView({block:'center',behavior:'smooth'})},50)}
};
function curTpl(){let t=null;for(let k=ST.length-1;k>=0;k--){const r=ST[k]();if(r.cur){t=S.profile.tpls.find(x=>x.id===r.cur);break}}return t||{ex:[],name:''}}
/* 首頁恢復度圓圈：只有點在圓圈上（跟圓圈本身差不多大）才打開恢復度頁；左右滑動不受影響 */
const onRing=(sl,ev)=>{const r=sl.querySelector('.ring');if(!r||!ev.detail)return true;const q=r.getBoundingClientRect();return Math.hypot(ev.clientX-(q.left+q.width/2),ev.clientY-(q.top+q.height/2))<=q.width/2};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act],[data-go]');if(!b)return;if(b.classList.contains('slide')&&!onRing(b,ev))return;if(b.dataset.go){if(b.dataset.bm)UI.bm=b.dataset.bm;location.hash=b.dataset.go;return}const f=A[b.dataset.act];if(f){UI.anc=b;UI.kbd=ev.detail===0;if(b.dataset.act!=='scrim')ev.stopPropagation();f(b.dataset,b,ev)}});
document.addEventListener('input',ev=>{const t=ev.target;
 if(t.id==='bkurl'){const v=t.value.trim();clearTimeout(t._t);t._t=setTimeout(()=>{const was=bkOk(BKS.url);BKS.url=v;BKS.err='';bkSave();if(bkOk(v)&&!was)BKS.since=Date.now(),bkSave();if(bkOk(v)!==was){renderSheet();if(bkOk(v))bkSync(true)}},500);return}
 if(t.dataset.in){const s=S.active.ex[+t.dataset.e].sets[+t.dataset.s];s[t.dataset.in]=numIn(t.value);if(t.dataset.in==='kg')delete s.kp;saveActive();return}
 if(t.dataset.pin&&UI.P){const s=UI.P.ex[+t.dataset.e].sets[+t.dataset.s];s.ed=1;s[t.dataset.pin]=numIn(t.value);return}
 if(UI.P&&(t.id==='pname'||t.id==='pmin')){UI.P[t.id==='pname'?'name':'min']=t.id==='pmin'?t.value.replace(/[^0-9]/g,''):t.value;return}
 if(t.id==='wname'){S.active.name=t.value;saveActive();return}
 if(t.id==='tname'){const x=S.profile.tpls.find(x=>x.id===t.dataset.id);if(x&&!x.sample){x.name=t.value;clearTimeout(t._t);t._t=setTimeout(()=>{saveProfile();if(route()==='plans'||route()==='train')$('#main').innerHTML=VIEWS[route()]()},500)}return}
 if(t.id==='tq'){UI.tq=t.value;const p=t.selectionStart;render();const n=$('#tq');n.focus();n.setSelectionRange(p,p);return}
 if(t.id==='lq'){if(ev.isComposing)return;lqRun(t);return}
 if(t.id==='cname'){UI.L.cn=t.value}
 if(t.id==='cin'){UI.cq=t.value;return}
 if(t.id==='mbw'||t.id==='minj'){const v=t.id==='mbw'?(+t.value.replace(',','.')>0?Math.round(+t.value.replace(',','.')*10)/10:''):t.value.slice(0,120);S.profile[t.id==='mbw'?'bw':'inj']=v;clearTimeout(t._t);t._t=setTimeout(()=>{saveProfile();if(route()==='coach'){const f=document.activeElement;$('#main').innerHTML=vCoach();f&&f.focus&&f.focus()}},600);return}
});
document.addEventListener('change',ev=>{const t=ev.target;if(t.id==='bkfile'&&t.files&&t.files[0]){const f=t.files[0];f.text().then(x=>{let d;try{d=JSON.parse(x)}catch(e){toast('讀不懂這個檔案');return}const n=restoreFrom(d);if(n)bkMark();if(n||d.app==='fitlog')toast(`已匯入，新增或更新 ${n} 筆紀錄`)});t.value='';return}if(UI.P&&(t.id==='pdate'||t.id==='ptime')){UI.P[t.id==='pdate'?'date':'time']=t.value;if(t.id==='ptime')return;const P=UI.P,st=pStart(P);if(!P.id&&!isNaN(st))P.ex.forEach(x=>{const pv=pPrev(x.id,st);if(!pv)return;x.sets.forEach((z,j)=>{if(z.ed)return;const q=pv[Math.min(j,pv.length-1)];z.r=q.r===''||q.r==null?'':String(q.r);z.kg=q.kg===''||q.kg==null?'':fmtKg(q.kg)})});renderSheet();return}if(t.id==='cmus')UI.L.cm=t.value;if(t.id==='ceq')UI.L.ce=t.value;if(t.id==='ck')UI.L.ck=t.value;if(t.id==='mgoal'||t.id==='myrs'){S.profile[t.id==='mgoal'?'goal':'yrs']=t.value;saveProfile();render()}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){if(UI.popClose)return UI.popClose();if($('#modal').innerHTML)return;if(ST.length)closeSheet()}
 if(ev.key==='Enter'&&!ev.shiftKey&&!ev.isComposing&&ev.keyCode!==229&&ev.target.id==='cin'){ev.preventDefault();coachAsk(ev.target.value);return}
 const c=$('#car');if(c&&!ST.length&&route()==='train'&&(ev.key==='ArrowLeft'||ev.key==='ArrowRight')&&!/INPUT|SELECT/.test(document.activeElement.tagName))c.scrollBy({left:c.clientWidth*(ev.key==='ArrowLeft'?-1:1),behavior:'smooth'})});
window.addEventListener('hashchange',()=>{ST.length=0;render();if(UI.after){const f=UI.after;UI.after=null;f()}});
/* 12/13 Allen：畫面固定 1 倍。擋掉 iPhone 的雙指縮放 */
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});
loadCache();render();connect();setTimeout(()=>bkSync(false),1500);setTimeout(()=>fbSync(false),2000);
(async()=>{try{SAMPLE=window.claude&&window.claude.use?await window.claude.use('sample'):null}catch(e){SAMPLE=null}if(route()==='coach')render()})();
}
