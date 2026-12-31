import {dressSquads,assignSquads} from './competitions.js'
import {otherKit} from './wardrobe.js'
import {pressPay} from './season.js'
import {label as label44} from './bilingual.js'
import {booked,quote,money,currency} from './finance.js'
import {grade} from './profession.js'
import {roomView,hideRoom} from './room.js'
import {date} from './desk.js'
import {camera,scene} from './stadium.js'
const $=id=>document.getElementById(id),t=(k,v)=>MableI18n.t(k,v),limit=(x,l,h)=>Math.min(h,Math.max(l,x))
export function setup(c,models,batch,canvas,keys,begin,back,sound,review,complete){
 const walk={x:0,z:3.35,h:0,turn:0,u:0},panel=$('prep'),checks=new Set()
 let m,stage='',point=0,reply,drag=null,ready=false,fault=false
 const kit=()=>c.d.kit??={color:0,hair:0,number:1}
 function update(){
 canvas.dataset.check=point;panel.hidden=!stage
 document.body.dataset.stage=canvas.dataset.stage=stage
 for(let id of ['arrival','interval','toss','room','meeting','inspection','entrance','press'])$(id).hidden=id!==stage
 $('nextPrep').disabled=stage==='room'&&checks.size<6||stage==='inspection'&&fault||stage==='meeting'&&!m.prep.linked
 $('nextPrep').hidden=stage==='press'
 $('cancelPrep').hidden=['exit','interval','press'].includes(stage)
 $('nextPrep').textContent=t(stage==='room'?'meeting':stage==='meeting'?'walkout':stage==='inspection'?(point===8?'entrance':'checkNow'):ready?'kickoff':'skip')
 if(stage==='interval')$('nextPrep').textContent=m.prep.finished?label44('اعتماد التقرير'):label44('بدء الشوط الثاني')
 if(stage==='toss')$('nextPrep').textContent=m.prep.first==null?label44('إجراء القرعة'):label44('تأكيد الجاهزية • صافرة')
 if(stage==='arrival')$('nextPrep').textContent=label44('تخطي إلى غرفة الحكام')
 if(stage==='inspection'){
 $('checkName').textContent=(point+1)+' / 9  •  '+t('inspection'+point)
 $('problem').textContent=t(fault?'repair':'problem')
 }
 }
 function dress(){
 const k=kit();for(let i of [22,23,24])models[i].dress({...k,rank:grade(c.d)},m.weather);m.prep.kit={...k};c.save()
 }
 for(let i=0;i<6;i++){
 let b=document.createElement('button');b.dataset.i18n='gear'+i
 b.onclick=()=>{if(checks.has(i))checks.delete(i);else checks.add(i);b.classList.toggle('packed',checks.has(i));update()}
 $('gear').append(b)
 }
 $('packAll').onclick=()=>{for(let b of $('gear').children)if(!b.classList.contains('packed'))b.click()}
 const swap=document.createElement('button')
 swap.id='swap61';$('room').querySelector('.uniform').after(swap)
 function swapText(){swap.textContent=MableI18n.locale==='ar'?(kit().alternate?'ارتداء الطقم الأساسي':'ارتداء الطقم البديل'):(kit().alternate?'Wear primary kit':'Wear alternate kit')}
 swap.onclick=()=>{
 c.d.kit=otherKit(kit());$('uniform').value=kit().color;$('shirtNo').value=kit().number;swapText();dress()
 }
 $('uniform').onchange=e=>{kit().color=+e.target.value;dress()}
 $('appearance').onclick=()=>{kit().hair=(kit().hair+1)%3;dress()}
 $('turn').onclick=()=>{walk.turn+=Math.PI}
 $('shirtNo').onchange=e=>{e.target.value=kit().number=limit(Math.round(+e.target.value),1,99);dress()}
 $('climate').onchange=e=>{m.weather=+e.target.value;m.friendly=true;m.climate();m.prep.weather=m.weather;dress()}
 $('problem').onclick=()=>{if(!fault)m.prep.issues.push(point);fault=!fault;update()}
 const reset=()=>{stage='';hideRoom();update()}
 $('cancelPrep').onclick=()=>{reset();back()}
 $('density').onchange=()=>{c.d.density=$('density').selectedIndex;c.save()}
 $('link33').onclick=()=>{m.prep.linked=true;$('answer33').textContent='✓ '+c.crew(m.prep.offer.i).filter((_,i)=>i!==2).join(' • ');sound('whistle');update()}
 function center(side){
 for(let a of m.players)if(!a.out){a.x=a.ox;a.z=a.oz||3;a.speed=0}
 const p=m.near(side,{x:0,z:0})[0];p.x=p.z=m.ball.x=m.ball.z=0;m.ball.y=.13
 m.ref.x=-3;m.ref.z=9;m.attack=0;m.kickoff(p)
 }
 function interval(){
 stage='interval';walk.x=walk.turn=0;walk.z=3.35
 $('periodTitle').textContent=m.prep.finished?label44('إعداد تقرير المباراة'):label44('استراحة الشوط الأول')
 $('scores33').textContent=m.score.join(' – ')+label44(' • قرارات صحيحة ')+m.good+'/'+m.total+label44(' • بطاقات ')+m.cards+label44(' • مخالفات ')+m.log.filter(e=>['free','penalty'].includes(e.key)).length
 $('orders33').hidden=!!m.prep.finished
 $('list33').replaceChildren()
 for(const e of [...m.log].reverse().filter(e=>e.member==null&&e.frame!=null&&['free','penalty','yellowCard','redCard','missedFoul','flag','onside','acceptGoal','cancelGoal','managed38'].includes(e.key))){
 const b=document.createElement('button');b.textContent='▶ '+e.t+' • '+t(e.key)
 b.onclick=()=>{reset();review(e,interval)}
 $('list33').append(b)
 }
 update()
 }
 function next(){
 if(!stage||$('nextPrep').disabled)return
 if(stage==='arrival'){stage='room';walk.u=0}
 else if(stage==='exit'){interval();return}
 else if(stage==='interval'){
 reset()
 if(m.prep.finished)complete(true)
 else{m.prep.focus=$('focus33').value;center(1-m.prep.first);complete(false)}
 return
 }
 else if(stage==='toss'){
 if(m.prep.first==null){const team=m.prep.first=Math.floor(Math.random()*2);$('winner').textContent=label44('ركلة البداية • ')+(team?m.prep.offer.b:m.prep.offer.a);center(team)}
 else{reset();begin();return}
 }
 else if(stage==='room')stage='meeting'
 else if(stage==='meeting'){stage='inspection';point=0;m.prep.met=true}
 else if(stage==='inspection'){
 if(++point===9){stage='entrance';walk.u=0;sound('chant');m.prep.rating=100}
 }else if(stage==='entrance'){
 ready=true;stage='toss';hideRoom()
 }
 update()
 }
 $('nextPrep').onclick=next
 canvas.addEventListener('pointerdown',e=>{if(stage==='room'){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}})
 canvas.addEventListener('pointermove',e=>{if(drag&&stage==='room'){walk.x=limit(walk.x+(drag[0]-e.clientX)*.013,-3.45,3.45);walk.z=limit(walk.z+(e.clientY-drag[1])*.013,1.35,4.4);drag=[e.clientX,e.clientY]}})
 canvas.addEventListener('lostpointercapture',()=>drag=null)
 for(let id of ['speakGood','speakBad'])$(id).onclick=()=>{
 if(!reply||reply.reply)return
 reply.reply=id;pressPay(c.d,reply);c.d.rep=limit(c.d.rep+(id==='speakGood'?2:-2),0,100);c.save();reset();back(reply)
 }
 return {
 pauseDay(end){
 m.mode='brief';walk.u=0;m.prep.finished=end
 if(end){stage='exit';update()}else{m.prep.half=true;sound('halfWhistle');sound('arHalf');interval()}
 },
 attach(match){m=match;reset();dress()},
 get stage(){return stage},next,
 start(match){
 m=match;point=0;ready=fault=false;walk.turn=walk.x=0;walk.z=3.35
 checks.clear();for(let b of $('gear').children)b.classList.remove('packed')
 const o=c.assignment
 m.prep={offer:o,weather:o.weather,hour:new Date(o.date).getHours(),issues:[],kit:{...kit()}}
 dressSquads(c.d,o);assignSquads(m,models,true)
 m.prep.trip=booked(c.d,o)
 const route=c.d.journeys?.[o.fixture]
 m.fitness=c.d.fit+(route?.ready?route.fitness:m.prep.trip?6:0)
 m.weather=o.weather;m.climate()
 $('gameInfo').textContent=[o.title,o.a+' × '+o.b,o.venue,date(o),money(quote(c.d,o,grade(c.d)).guaranteed,currency(o.i))+(m.prep.trip?' • '+t('rested44'):'')].join(' • ')
 $('roomStaff').textContent=c.crew(o.i).map((v,i)=>t('role'+i)+' • '+v).join('  /  ')
 $('gameRules').textContent=t(o.final?'final':'leagueRule')+' • '+t('subLimit',{n:m.limit})+' • '+t('observer')+' '+o.observer
 $('climate').replaceChildren(...Array.from({length:8},(_,i)=>new Option(t('weather'+i),i)))
 $('climate').value=m.weather
 $('uniform').replaceChildren(...Array.from({length:c.d.rank>0||c.d.sponsor?4:2},(_,i)=>new Option(t('kit'+i),i)))
 if(c.d.wallet?.purchases.uniform)$('uniform').add(new Option(t('kit4'),4))
 if(!c.d.rank&&c.d.sponsor)$('uniform').options[2].disabled=true
 $('uniform').value=kit().color;$('shirtNo').value=kit().number
 $('seasonName').textContent=t('season'+o.season)+' • '+[26,18,29,16,10,14][c.d.history.length%6]+'°'
 $('arrival').textContent=o.venue+' • '+o.a+' × '+o.b
 $('answer33').textContent=$('winner').textContent='';$('density').selectedIndex=c.d.density??2
 swapText();dress();stage='arrival';walk.u=0;update()
 },
 press(r){reply=r;stage='press';$('question5').textContent=t(r.stats.review?'pressVar':'pressMatch');update()},
 render(dt,renderer){
 if(stage&&stage!=='inspection'){
 const movie=['arrival','entrance','exit'].includes(stage)
 if(movie)walk.u=Math.min(1,walk.u+dt/4)
 if(stage==='room'){
 walk.x=limit(walk.x+dt*3*(keys.has('KeyD')-keys.has('KeyA')),-3.5,3.5)
 walk.z=limit(walk.z+dt*3*(keys.has('KeyS')-keys.has('KeyW')),1.4,4.4)
 }
 roomView(stage,m,models,dt,walk,batch);renderer.render(scene,camera)
 if(movie&&walk.u>=1)next()
 return true
 }
 hideRoom();return false
 },
 inspect(){
 if(stage!=='inspection')return
 const [x,y,z,u,v,w]=[[10,2.8,6,8,0,0],[3,1.9,46,0,1,53],[.68,.45,.4,0,.18,-.5],[-31,1.8,23,-34.6,1,20],[32,1.55,2,35.7,1,0],[18,17,22,0,0,42],[2,2,-46,0,1,-53],[31,1.7,49,34,1,52.5],[31,2,-17,34.6,1,-20]][point]
 camera.position.set(x,y,z);camera.lookAt(u,v,w)
 }}
}
