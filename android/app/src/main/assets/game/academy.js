import {Match,assess} from './match.js'
import {Observer,playback} from './analysis.js'
const $=id=>document.getElementById(id),t=k=>MableI18n.t(k)
const l=(ar,en)=>MableI18n.locale==='ar'?ar:en
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const clock=s=>'\u2066'+Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')+'\u2069'
const labels=()=>[l('تمريرة','Pass'),l('التحام','Challenge'),l('خط المرمى','Goal line'),l('خط التماس','Touchline')]
const choices=[
 ['flag','onside'],['continue','foul','yellow','red'],['acceptGoal','cancelGoal'],['throwIn','reverseThrow']
]
export function classify(e){
 if(e.member!=null||typeof e.ok!=='boolean')return
 if(e.line&&['flag','onside'].includes(e.key))return [0,(e.line.attack-e.line.z)*e.line.d>0?'flag':'onside']
 if(['kind0','kind1','kind2','missedFoul','continue'].includes(e.key))return [1,['foul','yellow','red'][e.expected]||'continue']
 if(e.goal&&typeof e.valid==='boolean'&&choices[2].includes(e.key))return [2,e.valid?'acceptGoal':'cancelGoal']
 if(choices[3].includes(e.key))return [3,'throwIn']
}
export function cases(report,id,practice=false){
 if(!Array.isArray(report.log)||!Array.isArray(report.frames))return []
 const out=[]
 report.log.forEach((e,i)=>{
 const a=classify(e)
 if(!a||(!practice&&e.ok)||!report.frames[e.mark]||!report.frames[e.frame])return
 out.push({report,e,i,id:id+'-'+i,type:a[0],answer:a[1],practice})
 })
 return out
}
// Run a separate fixture so new careers can practise without modifying match history.
let starter
export function drills(){
 if(starter)return starter
 const m=new Match(()=>{},()=>{}),o=new Observer(m),seen=new Set()
 m.start()
 for(let i=0;i<3600&&seen.size<4;i++){
 m.tick(1/60,{x:0,z:-.2});o.tick()
 const e=m.event
 if(!e?.notified)continue
 m.stop()
 if(e.line){m.flag=e.offside;seen.add(0)}
 else if(e.goal){m.flag=!e.valid;seen.add(2)}
 else if(e.throwIn)seen.add(3)
 else{m.award();if(e.level)m.book(e.level);seen.add(1)}
 m.resume()
 }
 const report={log:m.log,frames:o.finish()}
 const chosen=new Map()
 for(let c of cases(report,'practice',true))if(!chosen.has(c.type))chosen.set(c.type,c)
 starter=[...chosen.values()].map(c=>({...c,id:'practice-'+[3,9,15,23][c.type]}))
 return starter
}
function button(text,fn,cls=''){
 const b=document.createElement('button');b.textContent=text;b.className=cls;b.onclick=fn;return b
}
function explanation(c){
 let e=c.e
 if(c.type===0){
 const gap=Math.abs(e.line.attack-e.line.z).toFixed(2)
 return c.answer==='flag'?l('تجاوز المستلم خط التسلل لحظة التمرير بفارق '+gap+' م ثم شارك في اللعب.','The receiver was '+gap+' m beyond the line at release and became involved.'):l('كان المستلم على الخط أو خلفه بفارق '+gap+' م عند التمرير.','The receiver was level or behind the line by '+gap+' m at release.')
 }
 if(c.type===1){
 if(e.expected==null)return t('noFoul')
 return MableI18n.t('incident'+e.expected,{team:t(e.actorSide?'redTeam':'blueTeam'),num:e.actor})+' · '+[l('دون بطاقة','No card'),l('تهوّر يستوجب الإنذار','Reckless challenge'),l('قوة مفرطة تستوجب الطرد','Excessive force')][e.expected]
 }
 if(c.type===2)return t(e.valid?'crossed':'noGoal')
 return l('الرمية لمنافس آخر لاعب لمس الكرة.','The opponents of the last player to touch the ball take the throw.')
}
function interpolate(a,b,u){
 const lerp=(x,y)=>x+(y-x)*u
 const move=(p,q)=>({...p,x:lerp(p.x,q.x),z:lerp(p.z,q.z)})
 const all=a.all.map((p,i)=>{
 const q=b.all[i],d=q.yaw-p.yaw
 return {...move(p,q),yaw:p.yaw+Math.atan2(Math.sin(d),Math.cos(d))*u}
 })
 return {all,ball:{...move(a.ball,b.ball),y:lerp(a.ball.y,b.ball.y)}}
}
// Sessions use independent actors in pitch coordinates. Motion before the
// decision is scripted. Judgements use the same contact and offside rules.
const titles=()=>[l('مبتدئ','Beginner'),l('محترف','Professional'),l('دولي','International')]
const curriculum=()=>[
 ['speed',0,l('سرعة وتغيير اتجاه','Agility sprint')],
 ['law',0,l('اختبار القوانين','Laws quiz')],
 ['box',0,l('حدود المنطقة','Penalty area')],
 ['dissent',0,l('الاعتراضات','Dissent')],
 ['endurance',1,l('جري التحمل','Endurance')],
 ['arm',1,l('اعتراض تمريرة','Blocked pass')],
 ['heavy',1,l('شدة التدخل','Tackle severity')],
 ['time',1,l('إدارة الوقت','Added time')],
 ['break',2,l('تمركز في مرتدة','Counterattack positioning')],
 ['fight',2,l('فض اشتباك','Confrontation')],
 ['assistant',2,l('راية المساعد','Assistant flag')],
 ['var',2,l('اختبار التأهيل بالفيديو','Video qualification')]
].map(([id,tier,title])=>({id,tier,title,custom:true,practice:true,type:1,e:{t:0},fitness:['speed','endurance','break'].includes(id)}))
function rank(d){
 const count=tier=>curriculum().filter(c=>c.tier===tier&&d.academy?.[c.id]?.passed).length
 return count(0)<2?0:count(1)<2?1:2
}
function badge(d){
 return !!(d.academy?.var?.passed&&d.academy?.break?.passed)
}
const label=k=>({holdFlag:l('أبقِ الراية منخفضة','Keep flag down'),raiseFlag:l('ارفع الراية','Raise flag'),separate:l('افصل واستدعِ القائدين','Separate and call captains'),direct:l('ركلة حرة مباشرة','Direct free kick'),ten:l('١٠ ث','10 s'),six:l('٦ ث','6 s'),eight:l('٨ ث','8 s')})[k]||t(k)
const choiceList=c=>c.options||choices[c.type]
function training(c,n){
 const m=new Match(()=>{},()=>{}),all=m.all,p=all[9],a=all[13],ref=m.ref,id=c.id
 const side=n%2?1:-1,ox=side*(3+(n*3%8)),oz=id==='box'?(n%2?-35:-38):id==='fight'?-8:-19
 const place=(q,x,z,yaw=0)=>Object.assign(q,{x,z,yaw})
 for(let q of m.players)if(q!==a&&q!==p&&Math.hypot(q.x-ox,q.z-oz)<9)q.x=q.x>0?25:-25
 place(ref,ox-side*3,oz+14)
 const frames=[]
 c.type=1;c.options=['continue','foul','yellow','red'];c.prompt='';c.flag=false
 const line=['assistant','var'].includes(id)
 if(c.fitness){
 c.route=id==='speed'?[[0,0],[-6,0],[-6,-7],[2,-7]]:id==='endurance'?[[0,0],[0,-18],[10,-18],[10,2],[-2,2],[-2,-10]]:[[0,0],[0,-9],[5,-19],[5,-31],[0,-38]]
 c.route=c.route.map(([x,z])=>({x:side*x,z:z+15}))
 c.limit={speed:7,endurance:17,break:9}[id]
 place(ref,0,15)
 }
 if(line){
 c.type=0;c.options=choices[0]
 const defender=-31,receiver=defender+(n%2?1:-1)*(id==='var'?.24:1.15)
 for(let q of m.players)if(q.team===1&&q!==a&&q.role!==1)q.z=Math.max(q.z,-27)
 place(a,ox+4,defender,Math.PI);place(p,ox,receiver)
 place(ref,ox-3,-17)
 const sender=m.players[7];place(sender,ox+3,-19);m.play(sender)
 Object.assign(m.ball,{x:sender.x,z:sender.z-.4,y:.13})
 m.send(p)
 const check=m.flight.check
 c.line=check?.line||{z:defender,attack:receiver,d:-1}
 c.answer=check?.offside?'flag':'onside'
 if(id==='assistant'){
 c.flag=true;c.options=['raiseFlag','holdFlag'];c.answer=check?.offside?'raiseFlag':'holdFlag'
 }
 c.why=l('لحظة التمرير، الفارق عن خط ثاني آخر مدافع ','At the pass, distance to the line was ')+Math.abs(receiver-defender).toFixed(2)+l(' م. شارك المستلم في اللعب.',' m. The receiver became involved.')
 }
 let rule
 for(let k=0;k<=60;k++){
 const u=k/60,rem=1-u
 m.time=u*2.4
 if(line){
 const sender=m.players[7];sender.kick=u>.9
 place(p,ox,c.line.attack+4*rem);place(a,ox+4,-31+2*rem,Math.PI)
 m.lines[1].z=a.z
 m.ball.z=-19.4+4*rem;sender.z=m.ball.z+.4
 }else{
 place(p,ox,oz+5*rem);place(a,ox+.64+rem*(id==='heavy'?17:10),oz+5*rem,Math.PI/2)
 Object.assign(m.ball,{x:p.x,z:p.z-.48,y:.13})
 Object.assign(p,{vx:0,vz:-2,speed:2});Object.assign(a,{vx:id==='heavy'?-7.1:-4.1,vz:-2,speed:id==='heavy'?7.4:4.55})
 if(id==='arm'){
 place(a,ox,oz,0);place(p,ox+.62,oz+11)
 a.reach=n%2===0&&u>.65
 Object.assign(m.ball,{x:ox+(a.reach?.62:.12),z:oz+11*rem,y:1.36-1.23*rem*rem})
 }
 if(id==='dissent'||id==='fight'){
 place(a,ox+.45,oz+2*rem,Math.PI/2);place(p,ox-.45,oz,Math.PI*1.5)
 a.protest=u>.18;p.protest=id==='fight'&&u>.32
 if(id==='fight')for(const [j,q] of [all[5],all[16]].entries()){
 place(q,ox+(j?1:-1)*(1.4+5*rem),oz+1,j?-1:1);q.protest=u>.4
 }
 }
 if(k===60&&['heavy','box','arm'].includes(id)){
 rule=assess(m,a,p,id==='arm')
 if(id!=='arm')p.fall=!!rule
 }
 }
 const state={time:m.time,ball:{...m.ball},all:all.map(q=>({...q,phase:14*u,weight:q===p||q===a?.7:0}))}
 frames.push(state)
 }
 if(id==='arm'){
 c.options=['continue','foul'];c.answer=rule?'foul':'continue'
 c.why=rule?l('أوقفت الذراع الممدودة الكرة خارج محيط الجسم.','An extended arm blocked the pass.'):l('اصطدمت الكرة بالجذع والذراع في وضع طبيعي.','The ball struck the torso with arms tucked in.')
 }
 if(id==='heavy'){
 c.answer=['foul','yellow','red'][rule.level]
 c.why=l('تدخل بقوة مفرطة دون لعب الكرة. سرعة الاقتراب ','Excessive force without playing the ball. Closing speed ')+rule.closing+l(' م/ث',' m/s')
 }
 if(id==='box'){
 c.answer=rule.penalty?'penalty':'direct';c.options=['direct','penalty','continue']
 c.why=l('موضع العرقلة يبعد عن خط المرمى ','Trip distance from the goal line ')+(52.5-Math.abs(rule.spot.z))+l(' م. عمق المنطقة ١٦٫٥ م.',' m. The area extends 16.5 m.')
 }
 if(id==='dissent'){
 c.answer='yellow';c.prompt=l('اعتراض علني متكرر بلا إساءة لفظية','Repeated public dissent without abuse')
 c.why=l('الاعتراض الواضح بالقول أو الفعل يستوجب الإنذار.','Clear dissent by word or action merits a caution.')
 }
 if(id==='fight'){
 c.options=['continue','separate','red'];c.answer='separate'
 c.prompt=l('تجمهر ومشادة دون ضربة','Players surround the pair. No strike.')
 c.why=l('امنع التصعيد وافصل اللاعبين قبل تحديد المسؤوليات.','Separate the players before assigning individual sanctions.')
 }
 if(id==='time'){
 m.time=170;m.calls=4;m.lost=n%2?6:4;m.officials(.016)
 c.options=['six','eight','ten'];c.answer=m.extra+m.lost===6?'six':'eight'
 c.prompt=l('توقفات محسوبة ٢ ث + علاج ','Stoppages 2 s + treatment ')+m.lost+l(' ث',' s')
 c.why=l('يضاف زمن العلاج الفعلي إلى الوقت المعلن في المحاكاة.','Add treatment time to the simulated stoppage allowance.')
 }
 if(id==='law'){
 const i=n%4;c.options=['yes','no'];c.answer=[false,true,true,false][i]?'yes':'no';c.prompt=t('q'+i)
 c.why=[l('المشاركة الفعلية شرط للمخالفة.','Active involvement is required.'),l('إنذاران في المباراة نفسها يوجبان الطرد.','Two cautions mean dismissal.'),l('عرقلة داخل المنطقة أثناء اللعب.','A trip inside the area during play.'),l('الاستلام المباشر من رمية تماس مستثنى.','Receiving directly from a throw-in is exempt.')][i]
 }
 return {clip:frames,mark:60,index:line?9:13,line:c.line}
}

export function academy(career,enter,exit,sound,reset){
 let items=[],current,source,clip,key,ref,at,elapsed,delay,view,phase='',before,point,initial,origin
 let course=false,stage=0,lap=0,meters=0,goodRun=0,reviewed=false,chosen='',decisionAt=0,decisionWait=0,decisionShown=false
 const title=()=>l('أكاديمية التحكيم','Referee Academy')
 const position=()=>dist(ref,point)
 const state=()=>career.d.academy?.[current.id]
 function setPhase(value){
 phase=value;document.body.dataset.lesson=value
 $('lessonControls').hidden=value!=='run'
 $('lessonAnswers').hidden=value!=='decide'
 $('lessonResult').hidden=value!=='result'
 $('lessonView').hidden=!!current?.fitness
 $('rewind31').hidden=value==='result'||!!current?.fitness
 $('review31').hidden=value!=='decide'||!!current?.fitness
 $('brief31').hidden=!current?.prompt||value==='result'
 $('brief31').textContent=current?.prompt||''
 }
 function menu(){
 reset()
 if(phase){setPhase('');$('lesson').hidden=true;exit()}
 $('academyMenu').hidden=false
 $('academyTitle').textContent=title()
 $('academyClose').textContent=t('return')
 const h=career.d.history
 items=h.flatMap((r,i)=>cases(r,'m'+i)).reverse()
 const personal=items.length
 items.push(...drills())
 const d=career.d,level=rank(d)
 if(course)items=curriculum().filter(c=>c.tier===stage)
 const tabs=$('courseTabs');tabs.replaceChildren()
 for(let i=-1;i<3;i++){
 const b=button(i<0?l('لقطاتي والتدريب الحر','My clips & practice'):titles()[i]+(i>level?' ◇':''),()=>{course=i>=0;stage=i;menu()})
 b.dataset.tier=i;b.classList.toggle('active',course?stage===i:i<0);tabs.append(b)
 }
 $('badges31').textContent=(level?l('شهادة ','Certificate · ')+titles()[level-1]:l('متدرّب','Trainee'))+(badge(d)?l('  •  رخصة المباريات الدولية','  •  International licence'):'')+'  •  '+d.xp+l(' خبرة',' XP')+'  •  '+l('لياقة ','Fitness ')+d.fit
 const records=items.map(c=>career.d.academy?.[c.id]).filter(Boolean)
 $('academySummary').textContent=l('أخطاء المسيرة','Career mistakes')+'  '+personal+'    •    '+l('محاولات','Attempts')+'  '+records.reduce((n,r)=>n+r.tries,0)+'    •    '+l('قرارات صُحّحت','Corrected')+'  '+items.slice(0,personal).filter(c=>career.d.academy?.[c.id]?.correct).length
 $('academyHelp').textContent=l('تحرّك بالعصا أو الأسهم لتقترب من الحالة. أطلق الصافرة عند وقوعها أو دع اللعب يستمر. لا تتغير نتائج مسيرتك.','Use the stick or arrows to get close. Whistle at the incident or play on. Official results stay unchanged.')
 if(course){
 $('academySummary').textContent=titles()[stage]+'   '+records.filter(r=>r.passed).length+' / '+items.length+'   ·   '+l('النجاح من ٧٠','Pass at 70')
 $('academyHelp').textContent=stage===2?l('تتطلب الرخصة اجتياز المرتدة واختبار الفيديو.','Pass the counter and video tests to qualify.'):l('اجتز تمرينين لفتح المستوى التالي. تُمنح الخبرة مرة واحدة لكل تمرين.','Pass two drills to unlock the next level. XP is awarded once per drill.')
 if(stage>level)$('academyHelp').textContent=l('اجتز تمرينين من كل مستوى سابق أولاً.','Pass two drills in each earlier tier first.')
 }
 const list=$('lessonList');list.replaceChildren()
 items.forEach((c,i)=>{
 if(!course&&(i===personal||i===0)){
 const h=document.createElement('h3');h.textContent=c.practice?l('تدريب حر','Practice'):l('من مبارياتك','From your matches');list.append(h)
 }
 let rec=career.d.academy?.[c.id]
 const b=button('',()=>start(c),'lessonRow')
 const tag=document.createElement('b'),desc=document.createElement('span'),best=document.createElement('em')
 tag.textContent=labels()[c.type]
 desc.textContent=c.practice?l('تمرين','Drill')+' '+(i-personal+1):c.report.a+' × '+c.report.b+'  ·  '+clock(c.e.t)
 best.textContent=rec?l('الأفضل ','Best ')+rec.best+'/100':l('ابدأ','Start')
 if(course){
 b.disabled=stage>level
 b.classList.toggle('certified',!!rec?.passed)
 tag.textContent=(rec?.passed?'✓ ':'')+c.title
 desc.textContent=b.disabled?l('مغلق','Locked'):c.fitness?l('لياقة','Fitness'):l('قرار','Decision')
 if(b.disabled)best.textContent='◇'
 }
 b.dataset.lessonId=c.id;b.append(tag,desc,best);list.append(b)
 })
 }
 function open(qualify=false){
 course=qualify===true;stage=rank(career.d)
 origin=!$('office').hidden?'office':!$('end').hidden?'end':'opening'
 $('office').hidden=true;menu()
 }
 $('academyClose').onclick=()=>{$('academyMenu').hidden=true;if(origin==='office'){career.setup();$('office').hidden=false}}
 for(const id of ['academyOpen','academyTrain','academyEnd']){
 $(id).onclick=open;$(id).textContent=title()
 MableI18n.onChange(()=>$(id).textContent=title())
 }
 function start(c,same=false){
 lap=meters=goodRun=0;reviewed=decisionShown=false;decisionWait=0;chosen=''
 $('lessonBlow').hidden=!!c.fitness
 $('rewind31').textContent=l('إعادة','Replay')
 $('review31').textContent=l('مراجعة الفيديو','VAR')
 $('review31').classList.remove('active')
 $('lessonProgress').value=0
 if(c.custom&&!same)c.variant=(career.d.academy?.[c.id]?.tries||0)+(career.d.history.length%3)
 try{
 source=c.custom?training(c,c.variant):playback(c.report,c.e)
 key=source.clip[source.mark]
 if(!key?.all[22]||!key.all[source.index])throw Error()
 // Never play the old ruling, the referee's raised card or a staff signal.
 clip=source.clip.filter(f=>f.time<key.time&&f.time>=key.time-(c.custom?2.5:2.1))
 clip.push(key)
 }catch{
 $('academyHelp').textContent=l('تعذّرت قراءة هذه الإعادة. اختر لقطة أخرى.','Replay unavailable. Choose another clip.');return
 }
 current=c
 if(!phase)enter()
 reset();$('academyMenu').hidden=true;$('lesson').hidden=false
 point=c.type===0?key.all[source.index]:key.ball
 ref={...clip[0].all[22],phase:0,weight:0,card:0,protest:false}
 initial=dist(key.all[22],point)
 elapsed=0;delay=null;view=0
 at=Math.max(2.5,(key.time-clip[0].time)*(1.75-(c.tier||0)*.26))
 if(c.fitness){at=c.limit;point=c.route[1];ref.x=c.route[0].x;ref.z=c.route[0].z}
 if(c.flag)c.prompt=l('استخدم الراية عند مشاركة المستلم','Signal when the receiver becomes involved')
 if(c.id==='var')c.prompt=l('راجع الفيديو قبل تثبيت القرار','Check video before confirming')
 $('lessonExit').textContent=t('return')
 $('lessonView').textContent=t('camera')
 $('lessonBlow').textContent=(c.flag?l('إشارة','Signal'):t('blow'))+'  ⎵'
 $('lessonPass').textContent=t('continue')
 $('lessonPass').hidden=c.type>1||c.custom
 $('lessonName').textContent=c.title||labels()[c.type]+'  ·  '+clock(c.e.t)
 $('lessonPrompt').textContent=c.fitness?l('اركض نحو الحلقة','Run to the ring'):l('اقترب وراقب','Move closer')
 $('lessonRetry').textContent=l('حاول مجددًا','Retry')
 $('lessonNext').textContent=l('التالية','Next')
 before=state()?.last;current.wasPassed=!!state()?.passed
 setPhase('run')
 }
 function freeze(play=false,timeout=false){
 if(phase!=='run'||current.fitness)return
 decisionAt=performance.now();decisionShown=true
 delay=elapsed-at;reset()
 if(!timeout&&!play&&!current.flag)sound('stopwhistle')
 if(play){finish(current.type===0?'onside':'continue');return}
 setPhase('decide')
 view=current.type===2?2:1
 $('lessonPrompt').textContent=l('ما قرارك؟','Your decision?')
 const box=$('lessonAnswers')
 box.replaceChildren(...choiceList(current).map(k=>{
 const b=button(label(k),()=>finish(k));b.disabled=current.id==='var'&&!reviewed;b.dataset.verdict=k;return b
 }))
 }
 function finish(verdict){
 if(phase!=='decide'&&phase!=='run')return
 const ok=verdict===current.answer,d=position()
 chosen=verdict
 if(decisionShown)decisionWait=(performance.now()-decisionAt)/1000
 const timing=Math.round(20*clamp(1-Math.abs(delay-.2)/2.6,0,1))
 const placement=Math.round(20*clamp(1-Math.max(0,Math.abs(d-11)-5)/16,0,1))
 const score=(ok?60:0)+timing+placement
 let record=state()
 if(!career.d.academy||Array.isArray(career.d.academy)||typeof career.d.academy!=='object')career.d.academy={}
 const last={score,d:+d.toFixed(1),delay:+delay.toFixed(2),verdict}
 career.d.academy[current.id]={last,best:Math.max(score,record?.best||0),correct:!!record?.correct||ok,tries:(record?.tries||0)+1}
 const xp=award(ok&&score>=70)
 career.save()
 sound(ok?'applause':'boos')
 setPhase('result');view=current.type===2?2:1
 $('lessonPrompt').textContent=ok?l('قرار صحيح','Correct'):l('راجع القرار','Review')
 $('lessonScore').textContent=score+'/100'
 $('lessonRuling').textContent=(ok?'✓ ':'✕ ')+l('قرارك ','You chose ')+label(verdict)+(ok?'':l(' • الصحيح ',' • Correct ')+label(current.answer))
 $('lessonWhy').textContent=current.why||explanation(current)
 const m=l(' م',' m'),s=l(' ث',' s')
 $('lessonMetrics').textContent=l('القرار ','Decision ')+(ok?60:0)+'/60  •  '+l('التمركز ','Position ')+placement+'/20 ('+last.d+m+')  •  '+l('التوقيت ','Timing ')+timing+'/20 ('+Math.abs(last.delay)+s+(delay<0?l(' مبكرًا',' early'):l(' بعد الحالة',' late'))+')'
 if(['yellow','red'].includes(current.answer)||['yellow','red'].includes(verdict))$('lessonMetrics').textContent+=l(' • البطاقة ',' • Card ')+(ok?'✓':'✕')
 $('lessonMetrics').textContent+=l(' • القرار خلال ',' • Choice in ')+decisionWait.toFixed(1)+s+(current.custom?' • +'+xp+l(' خبرة',' XP'):'')
 $('lessonCompare').textContent=before?l('المحاولة السابقة ','Previous ')+before.score+'/100 · '+before.d+m+' · '+before.delay+s:l('المسافة الأصلية ','Original distance ')+initial.toFixed(1)+m
 $('lessonTip').textContent=!career.local?t('manual'):d>16?l('اقترب حتى تصبح على بعد ٦–١٦ مترًا.','Move within 6–16 m.'):d<6?l('ابتعد عن مسار اللعب قليلًا.','Step back from play.'):delay<0?l('انتظر لحظة وقوع الحالة.','Wait for the incident.'):delay>1?l('حاول الاستجابة أسرع.','Try reacting sooner.'):l('حافظ على مسافتك وتوقيتك.','Keep this spacing and timing.')
 }
 function award(pass){
 if(!current.custom)return 0
 const rec=state()
 rec.passed=!!current.wasPassed||pass
 if(!pass||current.wasPassed)return 0
 const d=career.d,xp=5+current.tier*4
 d.xp+=xp
 if(current.fitness)d.fit=Math.min(100,d.fit+4)
 if(['law','var'].includes(current.id))d.tests++
 return xp
 }
 $('rewind31').onclick=()=>start(current,true)
 $('review31').onclick=()=>{
 reviewed=true;view=current.type===2?2:1
 $('review31').classList.add('active')
 $('lessonAnswers').querySelectorAll('button').forEach(b=>b.disabled=false)
 sound('arVar')
 }
 $('lessonBlow').onclick=()=>freeze()
 $('lessonPass').onclick=()=>freeze(true)
 $('lessonView').onclick=()=>{view=(view+1)%(current.type===2?3:2)}
 $('lessonRetry').onclick=()=>start(current)
 $('lessonNext').onclick=()=>start(items[(items.indexOf(current)+1)%items.length])
 $('lessonExit').onclick=menu
 function exercise(dt){
 const c=current
 if(c.id==='break'){
 const ball=15-10-elapsed*4.2
 if(Math.abs(ref.z-ball)<=16&&Math.abs(ref.z-ball)>=5)goodRun+=dt
 }
 if(position()<1.45)lap++
 const done=lap===c.route.length-1
 if(!done)point=c.route[lap+1]
 $('lessonProgress').value=lap/(c.route.length-1)
 $('lessonDistance').textContent=lap+'/'+(c.route.length-1)+' · '+(c.limit-elapsed).toFixed(1)+l(' ث',' s')
 if(!done&&elapsed<c.limit)return
 const pace=Math.max(0,1-elapsed/c.limit)
 const tracking=c.id==='break'?goodRun/elapsed:1
 const score=done?Math.round(60+20*tracking+20*pace):Math.round(60*lap/(c.route.length-1))
 const pass=done&&score>=70,prev=state()
 career.d.academy??={}
 career.d.academy[c.id]={tries:(prev?.tries||0)+1,best:Math.max(score,prev?.best||0),last:{score,meters,time:elapsed},correct:pass}
 const xp=award(pass)
 career.save();reset();setPhase('result');sound(pass?'applause':'finalwhistle')
 $('lessonPrompt').textContent=c.title
 $('lessonScore').textContent=score+'/100'
 $('lessonRuling').textContent=pass?l('اجتزت الاختبار','Passed'):l('حاول مرة أخرى','Try again')
 $('lessonMetrics').textContent=meters.toFixed(1)+l(' متر • ',' m • ')+elapsed.toFixed(2)+l(' ثانية • ',' s • ')+(meters/elapsed).toFixed(1)+l(' م/ث',' m/s')
 $('lessonWhy').textContent=lap+'/'+(c.route.length-1)+l(' نقاط عبور',' checkpoints')+(c.id==='break'?l(' • تمركز ',' • Tracking ')+Math.round(tracking*100)+'%':'')
 $('lessonCompare').textContent=l('الأفضل ','Best ')+state().best+'/100'
 $('lessonTip').textContent=career.local?'+'+xp+l(' خبرة • لياقة ',' XP • Fitness ')+career.d.fit:t('manual')
 }
 function tick(dt,x,z){
 if(phase!=='run'||document.hidden)return
 elapsed+=dt
 const oldX=ref.x,oldZ=ref.z,speed=Math.hypot(x,z),step=dt*7.6/Math.max(1,speed)
 ref.x=clamp(ref.x+x*step,-33.8,33.8);ref.z=clamp(ref.z+z*step,-52,52)
 ref.yaw=Math.atan2(ref.x-point.x,ref.z-point.z)
 ref.weight=Math.min(speed,1);ref.phase+=dt*11*ref.weight
 if(current.fitness){
 meters+=Math.hypot(ref.x-oldX,ref.z-oldZ)
 if(speed>.1)ref.yaw=Math.atan2(-x,-z)
 exercise(dt);return
 }
 const range=position().toFixed(1)+l(' م',' m');if($('lessonDistance').textContent!==range)$('lessonDistance').textContent=range
 $('lessonProgress').value=clamp(elapsed/at,0,1)
 if(elapsed>=at&&elapsed-dt<at)$('lessonPrompt').textContent=l('احسم الحالة','Make the call')
 if(elapsed>=at+3)freeze(false,true)
 }
 function frame(camera,stripes,marker,ring){
 const now=phase==='run'?key.time-Math.max(0,at-elapsed)/(1.75-(current.tier||0)*.26):key.time
 let i=clip.findIndex(f=>f.time>=now)
 if(i<0)i=clip.length-1
 const a=clip[Math.max(0,i-1)],b=clip[i]
 const shot=interpolate(a,b,clamp((now-a.time)/(b.time-a.time||1),0,1))
 shot.all[22]=ref
 for(let j=23;j<=24;j++)if(shot.all[j])shot.all[j].signal=0
 if(current.fitness){
 const p=shot.all[6]
 if(current.id==='break'){
 p.x=3;p.z=5-elapsed*4.2;p.phase=elapsed*10;p.weight=1
 shot.ball.x=p.x;shot.ball.z=p.z-.6
 }
 const x=(ref.x+point.x)/2,z=(ref.z+point.z)/2
 const h=Math.max(13,Math.abs(point.x-ref.x)*1.32/camera.aspect,Math.abs(point.z-ref.z)*1.38)
 camera.position.set(x,h,z+h*.42);camera.lookAt(x,0,z)
 marker.visible=ring.visible=true;marker.position.set(point.x,1.4,point.z);ring.position.set(point.x,.06,point.z);ring.scale.setScalar(2.6)
 return shot
 }
 if(current.flag&&phase==='result'&&chosen==='raiseFlag'){shot.all[24].signal=1;view=1}
 if(current.id==='fight'&&phase==='result'&&chosen==='separate'){
 shot.all[9].x-=2;shot.all[13].x+=2
 for(let i of [5,9,13,16])shot.all[i].protest=false
 }
 if(phase==='result'&&['red','yellow'].includes(chosen))ref.card=chosen==='red'?2:1
 const p=shot.all[source.index]
 marker.visible=ring.visible=true
 marker.position.set(ref.x,2.4,ref.z);ring.position.set(p.x,.05,p.z)
 const center=current.flag&&phase==='result'?shot.all[24]:current.type===0?p:shot.ball
 if(view===2){
 const line=Math.sign(key.ball.z)*52.5675
 camera.position.set(center.x+(center.x>0?-1.55:1.55),2.05,line);camera.lookAt(center.x,center.y,line)
 }else if(view===1){
 const side=current.type===0&&!(current.flag&&phase==='result')
 camera.position.set(center.x+(side?14:5),side?6:5,center.z+(side?0:6))
 camera.lookAt(center.x,.7,center.z)
 }else{
 const x=(ref.x+center.x)/2,z=(ref.z+center.z)/2
 const scale=Math.max(12,Math.abs(ref.x-center.x)*1.45/camera.aspect,Math.abs(ref.z-center.z)*1.45)
 camera.position.set(x,scale,z+scale*.6);camera.lookAt(x,0,z)
 }
 if((phase==='result'||reviewed)&&source.line){
 const line=source.line
 ;[line.z,line.attack,key.ball.z].forEach((z,i)=>{stripes[i].visible=true;stripes[i].position.set(0,.055+i*.004,z)})
 }
 return shot
 }
 return {tick,frame,menu,freeze,qualify:()=>open(true),qualified:()=>badge(career.d),get active(){return !!phase},get browsing(){return !$('academyMenu').hidden}}
}
