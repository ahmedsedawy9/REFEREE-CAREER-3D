import {dissent,calm,arrange,organize,runup} from './restarts.js'
import {engage,steer,resolvePress,clearPress,advancePose,loft,contest} from './contact.js'
import {capture,verifiedPass} from './replay.js'
const tr=(k,v)=>MableI18n.t(k,v)
export const team=i=>tr(i?'redTeam':'blueTeam')
const P=window.MABLE_PARAMS, clamp=(a,b,c)=>Math.max(b,Math.min(c,a)),dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)

const shape=[[0,49],[-23,31],[-9,34],[9,34],[23,31],[-19,13],[0,0],[17,14],[-13,6],[6,4],[23,4]]
const actor=(team,n,x,z)=>({team,n,role:n,x,z,ox:x,oz:z,yaw:team===1?Math.PI:0,speed:0,yellow:0})
function face(p,x,z){if(Math.hypot(x,z)>.001)p.yaw=Math.atan2(-x,-z)}
function move(p,x,z,s,dt){
 let dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),k=Math.min(d,s*dt)
 p.speed=k/dt
 if(d>.001){p.x+=dx*k/d;p.z+=dz*k/d;if(k>.001)face(p,dx,dz)}
}
export function crosses(b){
 return Math.abs(b.z)-.126>52.5+.0675+1e-9&&Math.abs(b.x)+.126<3.60&&b.y+.126<2.44
}
// A challenge is judged once on approach. Ball-first tackles and parallel runs
// do not create incidents. Coordinates use metres from the centre spot.
function inBox(x,z,d){return Math.abs(x)<=20.16&&z*d>=36&&z*d<=52.5}
export function assess(m,a,p,hand=false,hit=null){
 const b=m.ball,d=p.team?1:-1,dx=p.x-a.x,dz=p.z-a.z,r=Math.hypot(dx,dz)
 if(a.out||p.out||a.team===p.team||a.role===1||!r)return
 const closing=((a.vx-p.vx)*dx+(a.vz-p.vz)*dz)/r
 const x=hit?.point.x??(hand?b.x:p.x),z=hit?.point.z??(hand?b.z:p.z)
 const penalty=inBox(x,z,d)
 let reason,level=0
 if(hand){
 const side=(b.x-a.x)*Math.cos(a.yaw)-(b.z-a.z)*Math.sin(a.yaw)
 const depth=(b.x-a.x)*Math.sin(a.yaw)+(b.z-a.z)*Math.cos(a.yaw)
 if(!a.reach||Math.abs(depth)>.2||Math.abs(side)<.37||Math.abs(side)>.87||Math.abs(b.y-1.36)>.2)return
 reason='arm'
 }else if(hit){
 reason=hit.reason
 level=hit.force>8?2:hit.force>=3.7||reason==='pull'?1:0
 }else{
 if(r>.86||dist(p,b)>1.1||!Number.isFinite(closing)||closing<.75||dist(a,b)<.41)return
 const fromBack=dz*d/r>.48,force=closing+Math.max(0,a.speed-4)*.38
 reason=force>6?'violent':fromBack&&a.temper>5?'pull':fromBack?'push':'trip'
 level=force>6?2:force>=2.65||reason==='pull'?1:0
 }
 const cover=m.players.some(q=>!q.out&&q.team===a.team&&q!==a&&q.role!==1&&(q.z-z)*d>0&&Math.abs(q.x-x*(52.5-d*q.z)/Math.max(.1,52.5-d*z))<6)
 const shot=hand&&m.flight?.shot&&Math.abs(m.flight.tx)<3.47
 const clear=!!shot||(!hand&&d*z>28&&Math.abs(x)<17&&!cover&&p.vz*d>1&&dist(p,b)<.9)
 if(clear)level=Math.max(level,penalty&&reason==='trip'?1:2)
 else if(!cover&&z*d>15&&!penalty)level=Math.max(level,1)
 return {reason,level,clear,penalty,spot:{x,z},closing:Math.round((hit?.force??closing)*10)/10}
}
export function sight(m){
 const b=m.event?.spot||m.ball,r=m.ref,d=m.dir
 const lane=(a,c,p)=>{
 const x=c.x-a.x,z=c.z-a.z,u=((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)
 return u>.03&&u<.94&&Math.hypot(a.x+x*u-p.x,a.z+z*u-p.z)<.65
 }
 const blocked=q=>m.players.some(a=>!a.out&&a!==m.owner&&a!==m.event?.offender&&lane(q,b,a))
 const range=dist(b,r),hidden=blocked(r)
 const quality=clamp(100-Math.max(0,Math.abs(range-11)-5)*4-(hidden?38:0),0,100)
 // A reflection has velocity but no receiver. Predict the remaining free flight.
 const f=m.flight,horizon=f?.ricochet?Math.max(0,.36-f.age):0
 const target=f?.ricochet?{x:b.x+horizon*f.vx,z:b.z+horizon*f.vz}:f?{x:f.tx,z:f.tz}:m.owner
 let best=Infinity,aim
 for(let side of [-1,1])for(let width of [6,10]){
 let q={x:clamp(b.x+side*width+(target.x-b.x)*.28,-32,32),z:clamp(b.z-d*(width===6?9:5)+(target.z-b.z)*.32,-50,50)}
 const cost=dist(q,r)+(blocked(q)?35:0)+(lane(b,target,q)?22:0)+(m.players.some(a=>!a.out&&dist(a,q)<2)?18:0)
 if(cost<best){best=cost;aim=q}
 }
 return {quality,hidden,aim,range}
}
const radius=.126
// Sweep a ball centre against the three cylindrical members of a goal.
// Work in the local depth of the attacking end so either goal is identical.
export function frameContact(from,to,side){
 if(Math.max(from.z*side,to.z*side)<52.314||Math.min(from.z*side,to.z*side)>52.686)return null
 const dx=to.x-from.x,dy=to.y-from.y,dz=(to.z-from.z)*side
 const z=from.z*side-52.5,R=radius+.06
 let hit=null
 function cylinder(bar,offset){
 const x=bar?from.y-offset:from.x-offset,v=bar?dy:dx
 const A=v*v+dz*dz,B=x*v+z*dz,C=x*x+z*z-R*R
 if(A<1e-10||B>=0)return
 const disc=B*B-A*C
 if(disc<0)return
 const t=Math.max(0,(-B-Math.sqrt(disc))/A)
 if(t>1||hit&&t>=hit.t)return
 if(bar?Math.abs(from.x+dx*t)>3.72:from.y+dy*t>2.5)return
 const h=x+t*v,n=z+t*dz,len=Math.hypot(h,n)||1
 hit={t,nx:bar?0:h/len,ny:bar?h/len:0,nz:n*side/len,kind:bar?'bar':'post'}
 }
 cylinder(false,-3.66);cylinder(false,3.66);cylinder(true,2.5)
 return hit
}
function groundStep(b,f,dt,wet){
 const gravity=9.81
 b.y+=f.vy*dt-gravity*dt*dt*.5
 f.vy-=gravity*dt
 if(b.y<radius){
 b.y=radius
 const hitSpeed=Math.abs(f.vy)
 f.vy=hitSpeed*(.55-.19*wet-.055*Math.min(1,hitSpeed/9))
 if(f.ricochet&&hitSpeed>1){f.vx*=.94-wet*.05;f.vz*=.94-wet*.05}
 if(f.vy<.45)f.vy=0
 }
}
function closestPath(a,from,to){
 const x=to.x-from.x,z=to.z-from.z,t=clamp(((a.x-from.x)*x+(a.z-from.z)*z)/(x*x+z*z||1),0,1)
 const dx=a.x-from.x-x*t,dz=a.z-from.z-z*t
 return dx*dx+dz*dz
}
export class Match{
 constructor(sound,note){
 this.serial=0;this.log=[];this.pressure=1;this.fitness=0;this.sound=sound;this.note=note;this.players=[]
 for(let t of [0,1])shape.forEach(([x,z],i)=>this.players.push(actor(t,i+1,t?-x:x,t?-z- (i===6?3:0):z)))
 this.ref=actor(2,0,-3,9);this.lines=[actor(2,-1,-34.6,20),actor(2,-1,34.6,-20)]
 this.fourth=actor(2,-2,35.7,0);this.fourth.yaw=Math.PI/2
 this.coach=actor(2,-3,36,7);this.coach.yaw=Math.PI/2
 this.reserve=actor(2,-4,36,8);this.reserve.yaw=Math.PI/2
 this.all=[...this.players,this.ref,...this.lines,this.fourth,this.coach,this.reserve]
 this.staff=Array.from({length:5},()=>({calls:0,right:0,replies:0}))
 this.bench=[[12,13,14,15,16,17],[12,13,14,15,16,17]];this.limit=3;this.lost=0;this.process=null;this.energy=100;this.runDist=0;this.peak=0;this.stops=0;this.bursts=0;this.heat=new Float32Array(18*28)
 this.medics=[actor(2,-5,36,12),actor(2,-6,36,-12)];this.all.push(...this.medics)
 this.weather=1;this.wet=0;this.wind=0;this.fog=0
 this.players.forEach((a,i)=>{a.skill=.78+(i*7%11)*.023;a.temper=i*5%9;a.load=0})
 this.nextThrow=19;this.subs=0;this.extra=0;this.age=0;this.disruptions=0;this.alert=null;this.pendingBench=false;this.pulse=0;this.ball={x:0,z:-.5,y:.13}
 this.score=[0,0];this.good=0;this.total=0;this.time=0;this.travel=0;this.cards=0;this.calls=0;this.mode='ready';this.next=7;this.attack=0;this.kickoff(this.players[6])
 }
 kickoff(p){
 this.drop=null;this.play(p)
 this.runner=this.near(p.team).find(a=>a.role!==1&&a!==p&&a.role>=9)
 this.next=this.time+8;this.rushUntil=this.time+(this.attack++%2===0?3.40:2.92)
 this.hold=this.rushUntil-this.time
 }
 play(p){clearPress(this);this.rollAway=null;this.netBall=null;if(this.owner?.team!==p.team)this.blockedSide=null;this.runner=null;this.owner=p;this.dir=p.team?1:-1;this.flight=null;this.hold=1.65}
 near(t,q=this.ball){return this.players.filter(p=>!p.out&&(t==null||t===p.team)).sort((a,b)=>dist(a,q)-dist(b,q))}
 report(member,key,right=true,player=null,passive=false){
 const s=this.staff[member];s.calls++;if(right)s.right++
 this.logCall(key,player,this.ball,right)
 Object.assign(this.log.at(-1),{member})
 ;(this.messages??=[]).push({time:this.time,member,key})
 const signal={member,key,right,passive,until:this.time+4}
 if(passive){s.replies++;this.notice=signal}else this.alert=signal
 }
 consult(){
 let e=this.info
 if(!e||e.reviewed)return
 e.reviewed=true
 this.report(4,'anglesChecked',true,null,true)
 if(e.line&&!verifiedPass(this,e)){this.report(3,'anglesChecked',true,null,true);return}
 e.advising=true;this.report(3,e.line?(e.offside?'flag':'onside'):e.goal?(e.valid?'acceptGoal':'cancelGoal'):'kind'+e.level,true,e.offender);delete e.advising
 this.sound('arVar')
 }
 respond(accept){
 if(!this.alert)return
 const {member,right,key}=this.alert
 this.staff[member].replies++
 this.logCall(accept?'acceptAdvice':'declineAdvice',null,this.ball,accept===right)
 this.log.at(-1).member=member;this.alert=null
 let e=this.event
 if(member===2){this.coach.protest=this.reserve.protest=false;this.fourth.signal=accept?3:0;this.coach.warned=accept;this.logCall(accept?'benchWarning':'benchDismiss');return}
 if(!e||this.mode==='film')return
 if(this.mode==='live')this.stop()
 if(e.throwIn){this.flag=!accept;this.resume();return}
 if(e.line||e.goal){this.flag=accept?(key==='flag'||key==='cancelGoal'):(key!=='flag'&&key!=='cancelGoal');this.resume();return}
 if(accept){this.pick(e.offender);this.kind=e.level;this.award()}
 else{this.foul=false;this.resume()}
 }
 incident(a,p,rule){
 if(!rule||this.event||this.adv||this.mode!=='live')return false
 const hand=rule.reason==='arm'
 this.disruptions++
 // Card severity can reflect tactics alone. Only physical impacts create injury risk.
 const impact=(rule.closing||0)+Math.min(1,p.load||0)*1.25+this.wet*.38
 const injury=!hand&&rule.reason!=='pull'&&dist(a,p)<=.86&&impact>=4.45&&
   this.time>=(this.nextInjury||0)&&this.time>=(p.recoveredAt||0)
 const severe=injury&&impact>=6.2
 if(injury){
 this.injuries=(this.injuries||0)+1
 this.nextInjury=this.time+49;p.recoveredAt=this.time+90
 p.hurt=severe
 }
 this.event={...rule,id:++this.serial,injury,severe,stamp:this.time,frame:capture(this),offender:a,victim:p,until:this.time+6.1-this.pressure*.35}
 if(!hand&&(!rule.hit||rule.hit.fall||injury))p.fall=true
 a.protest=a.temper>2||this.pressure>=3
 this.hold=.25
 this.note(tr(severe?'urgentCare':injury?'injuryCheck':'reviewContact'));return true
 }
 officials(dt){
 const b=this.ball
 for(let i=0;i<2;i++){
 let a=this.lines[i],d=i?-1:1,first=0,second=0
 for(let p of this.players)if(p.team===i&&!p.out){let z=p.z*d;if(z>first){second=first;first=z}else if(z>second)second=z}
 move(a,a.x,d*clamp(Math.max(second,b.z*d),0,52),(this.prep?.focus==='line'?10.5:9)+((this.expertise||2)-2)*.42,dt)
 a.yaw=i?Math.PI/2:-Math.PI/2
 a.signal=this.event?.assistant===i?this.event.signal:0
 }
 let f=this.fourth
 if(this.board&&this.board.until<=this.time)this.board=null
 move(f,35.6,this.board?0:this.coach.protest?6:Math.sin(this.time*.41)*2.6,2.3,dt);f.yaw=Math.PI/2;if(this.prep?.focus==='bench'&&!this.board&&!this.coach.protest)move(f,35.6,5,4,dt);f.board=!!this.board;f.sign=this.board?(this.board.extra?'+'+(this.board.extra+Math.ceil(this.lost)):this.board.old+'/'+this.board.incoming):''
 if(!this.coach.protest)f.signal=0
 move(this.coach,this.coach.protest?35:36.8,7+Math.sin(this.time*1.6)*.65,1.1,dt);this.coach.yaw=1.57
 move(this.reserve,36.5,this.board?.incoming?1:10+Math.sin(this.time*1.3)*1.7,3,dt);this.reserve.yaw=1.57
 if(this.alert?.member===2&&this.alert.until<this.time){this.alert=null;this.coach.protest=this.reserve.protest=false}
 if(this.notice?.until<this.time)this.notice=null
 if(this.event&&!this.event.notified){
 let e=this.event;e.id??=++this.serial;e.stamp??=this.time;e.notified=true;this.alert=null
 if(e.goal){if(e.valid)this.players.filter(a=>a.team===e.side).forEach(a=>a.celebrate=true);this.sound(e.valid?'applause':'boos');if(e.valid)this.sound('arGoal');return}
 let i=e.throwIn?Number(b.x>0):e.line?Number(e.line.d<0):Number((e.spot||b).z<0)
 e.assistant=i
 let correct=true
 if(e.line){
 if(!verifiedPass(this,e))return
 const margin=Math.abs(e.line.attack-e.line.z)
 correct=!(margin<.48+this.fog*.62-((this.expertise||2)-2)*.06&&Math.abs(this.lines[i].z-e.line.z)>2.3)
 const raised=correct===e.offside
 e.signal=raised?1:0;if(raised)this.sound(e.id%2?'arOff':'arLine')
 this.report(i,raised?'flag':'onside',correct,e.offender)
 }else if(e.throwIn){
 e.signal=2;this.report(i,'throwIn',true,e.offender)
 }else{e.signal=3;this.report(i,'kind'+e.level,true,e.offender);if(!e.hit)this.sound('tackle');this.sound(['arFoul','arAppeal','arContact'][e.id%3])}
 this.lines[i].signal=e.signal
 }
 if(this.event||this.adv||this.flight||this.board)return
 if(this.pendingBench&&!this.coach.out&&!this.coach.warned&&!this.alert){
 this.pendingBench=false;this.coach.protest=this.reserve.protest=true;this.report(2,'benchProtest');this.sound('arCoach')
 }
 if(this.time>=2*(this.halfLength||90)-11&&!this.extra){
 this.extra=clamp(Math.round(this.calls*.55+this.subs+this.disruptions*.5),2,12)
 this.board={extra:this.extra,until:this.time+6};this.sound('arAdded');this.report(2,'addedTime',true,null,true);this.log.at(-1).board='+'+(this.extra+Math.ceil(this.lost))
 }
 }
 replace(side,num,incoming){
 const a=this.players.find(p=>p.team===side&&p.n===num&&!p.out&&!p.sent)
 if(this.mode!=='stop'||this.process||!a||a===this.info?.victim&&this.info.severe&&!this.info.treated||this.bench[side].length<=6-this.limit||!this.bench[side].includes(incoming)||this.flight||a===this.info?.offender||a===this.target&&(this.shown||this.foul))return false
 this.sound('arFourth');this.report(2,'approvedSub',true,a,true)
 this.coach.protest=true;this.board={old:num,incoming,side,until:this.time+2}
 this.fourth.yaw=Math.PI/2;this.fourth.board=true;this.fourth.sign=num+'/'+incoming;this.fourth.z=0
 this.process={a,x:a.x,z:a.z,phase:'exitPitch',age:0,incoming}
 this.bench[side].splice(this.bench[side].indexOf(incoming),1)
 a.fall=false;a.protest=false;return true
 }
 treat(){
 if(this.mode!=='stop'||this.process||!this.info?.injury||this.info.treated)return
 const victim=this.info.victim,a=this.medics[victim.team]
 const side=Math.sign(victim.x||1)
 // Dispatch from the nearest access point. The match clock remains frozen during care.
 a.x=side*35.4;a.z=Math.round(victim.z/12)*12
 this.process={a,x:a.x,z:a.z,victim,side,phase:'medIn',age:0}
 this.logCall('medIn',victim)
 }
 progress(dt){
 let q=this.process;if(!q)return
 const {a,victim,phase}=q
 this.lost+=dt;q.age+=dt
 if(!victim&&q.age<1.6)return
 if(victim){
 if(phase==='medIn'){
 move(a,victim.x+q.side*.68,victim.z,8,dt)
 if(dist(a,victim)<.8){q.phase='exam';q.check=q.age;a.kneel=true;a.speed=0;face(a,victim.x-a.x,victim.z-a.z)}
 }else if(phase==='exam'){
 if(q.age-q.check>(this.info.severe?2.1:1.35)){q.phase='medOut';a.kneel=false;victim.fall=false}
 }else move(a,q.x,q.z,8,dt)
 }else if(phase==='exitPitch'){
 move(a,34.25,0,8,dt)
 if(a.x>=34.21&&Math.abs(a.z)<.1){
 this.logCall('substitution',a);this.log.at(-1).board=a.n+' → '+q.incoming
 Object.assign(a,{n:q.incoming,fresh:true,yellow:0,hurt:false,recoveredAt:0,load:0,vx:0,vz:0,kick:0,jump:0,called:false});if(a===this.info?.victim)this.info.replaced=true;this.subs++;q.phase='enterPitch'
 this.sound('applause');this.fourth.board=false;this.board=null
 }
 }else move(a,q.x,q.z,8,dt)
 if((phase==='medOut'||phase==='enterPitch')&&Math.hypot(q.x-a.x,q.z-a.z)<.1){
 a.speed=0;this.coach.protest=false;this.process=null
 if(victim){this.info.treated=true;victim.load=Math.min(1,victim.load+(this.info.severe?.24:.08));this.medSeconds=(this.medSeconds||0)+q.age}
 this.logCall(victim?'treated':'changeDone',victim||a)
 this.log.at(-1).board=q.age.toFixed(1)+' '+tr('secondUnit')
 this.note(tr(victim?(this.info.severe?'recommendSub':'treated'):'changeDone'))
 }
 }
  logCall(key,p=null,spot=this.ball,ok=null){
 const incident=this.event||this.adv
 const meta=incident?{caseId:incident.id,stamp:incident.stamp,reason:incident.reason,clear:incident.clear,area:incident.penalty,victim:incident.victim?.n,victimSide:incident.victim?.team,closing:incident.closing}:{}
 this.log.push({...meta,period:this.et68?2+this.et68:this.prep?.half?2:1,key,t:Math.floor(this.time),team:p?.team,num:p?.n,x:Math.round(spot.x*10)/10,z:Math.round(spot.z*10)/10,ok})
 const row=this.log.at(-1)
 if(incident?.reviewed&&!incident.advising&&['retake58','acceptGoal','cancelGoal','flag','onside','penalty','free','continue','redCard','second','yellowCard','kind0','kind1','kind2'].includes(key)){
 const e=incident,l=e.line,en=MableI18n.locale==='en'
 const evidence=key==='retake58'?(e.repeat?(en?'Early infringement':'تقدم مبكر'):(en?'No retake required':'لا تستوجب الإعادة')):l?(en?'Pass gap ':'فارق التمرير ')+((l.attack-l.z)*l.d).toFixed(2)+(en?' m':' م'):
 e.goal?(e.valid?(en?'Valid crossing':'عبور صحيح'):e.priorOffside?(en?'Prior offside':'تسلل سابق'):(en?'No valid crossing':'لم يتحقق العبور الصحيح')):
 [e.penalty?(en?'Inside area':'داخل المنطقة'):(en?'Outside area':'خارج المنطقة'),tr('kind'+e.level),'#'+e.offender.n].join(' • ')
 row.board='VAR • '+evidence;row.reviewed=true
 }
 this.observe?.(row)
 }
 advantage(){
 let e=this.event
 if(!e?.victim||e.severe||e.level===2||this.mode!=='live')return
 e.victim.fall=e.offender.protest=false
 this.alert=null;this.logCall('advantage',e.offender,e.spot)
 this.adv={...e,until:this.time+4};this.event=null;this.next=this.time+8;this.hold=4.2;this.ref.protest=true
 this.note(tr('advActive'))
 }
 start(){this.logCall('kickoff');this.mode='live';this.sound('whistle');this.note(tr('follow'))}
 stop(){
 if(this.mode!=='live')return
 if(this.adv){
 let a=this.adv;this.logCall('recall',a.offender,a.spot);this.event=a;this.adv=null;this.ref.protest=false
 Object.assign(this.ball,a.spot);this.play(a.victim);a.victim.x=a.spot.x;a.victim.z=a.spot.z
 }
 clearPress(this)
 this.spot={...(this.event?.spot||this.ball)};this.kind=this.event?.level??0
 if(this.event?.stamp!=null){this.responseTime=this.time-this.event.stamp;this.logCall('reaction',null,this.spot,this.responseTime<=2.8)}
 this.logCall('blow',null,this.spot)
 this.cleanStop=!this.event&&this.lastDuel&&!this.lastDuel.foul&&this.time-this.lastDuel.time<1
 this.ref.whistle=.67;this.mode='stop';this.sound(this.event?.victim?'foulWhistle':'stopwhistle');this.calls++;this.info=this.event;this.flag=false
 let p=this.info?.offender||this.near(1-this.owner.team)[0];this.target=p;this.foul=false;this.penalty=false;this.shown=0;this.ref.card=0
 this.all.forEach(a=>a.speed=0);this.note(tr(this.info?.throwIn?'throwIn':this.info?.line?'reviewPass':this.info?.goal?'reviewGoal':this.info?'reviewContact':'stopped'))
 }
 pick(p){if(this.cleanStop||this.shown||this.info?.throwIn||this.info?.line||this.info?.goal||p.out)return;this.target=p;this.foul=false;this.penalty=false}
 award(){
 if(this.cleanStop||this.info?.throwIn||this.info?.line||this.info?.goal||this.process)return;let p=this.target;this.foul=true;this.penalty=inBox(this.spot.x,this.spot.z,p.team?-1:1)
 p.protest=true;dissent(this);this.note(this.penalty?tr('penalty'):tr('freeFor',{team:team(1-p.team)}))
 }
 withdrawReview(){
 const p=this.target
 if(this.shown){
 const row=this.log.findLast(r=>['redCard','second','yellowCard'].includes(r.key))
 if(!row||row.num!==p.n||row.team!==p.team||row.caseId!==this.info?.id)return false
 if(this.shown===1)p.yellow--
 p.sent=false;this.cards--;this.shown=this.ref.card=0
 row.withdrawn=row.key;row.key='decision'
 row.board='VAR • '+tr(row.withdrawn)+' • '+(MableI18n.locale==='en'?'Withdrawn':'سُحبت البطاقة')
 }
 this.foul=this.penalty=false
 return true
 }
 book(c){
 if(this.cleanStop||this.shown||this.info?.throwIn||this.info?.line||this.info?.goal)return
 if(this.process||!this.target||this.target.sent||this.target.out||c!==1&&c!==2)return
 if(!this.foul)this.award()
 let p=this.target;this.shown=c;calm(this)
 if(c===1)p.yellow++
 if(c===2||p.yellow===2)p.sent=true
 this.logCall(p.yellow===2?'second':p.sent?'redCard':'yellowCard',p,this.spot)
 for(let other of this.near(p.team,p).slice(1,1+Math.ceil(this.pressure)))other.protest=true
 this.alert=null;this.pendingBench=true;
 if(p.protest&&p.temper>=5){this.logCall('protest',p,this.spot)}
 this.sound(p.sent?'arRed':'arCard');this.sound('protest');this.sound('boos')
 this.ref.card=p.sent?2:c;p.protest=true;this.cards++
 this.note(tr(p.yellow===2?'second':p.sent?'redCard':'yellowCard'))
 }
 resolve(flag=false){
 const e=this.event,b=this.ball
 if(!e)return
 this.alert=null
 if(e.throwIn){
 this.logCall(flag?'reverseThrow':'throwIn',e.offender,e.spot,!flag)
 this.total++;if(!flag)this.good++
 let taker=this.near(flag?e.offender.team:1-e.offender.team)[0]
 this.play(taker);taker.x=b.x=Math.sign(e.spot.x)*33.7;taker.z=b.z=e.spot.z;b.y=.13;this.hold=.8
 this.event=this.info=null;this.next=this.time+4;return
 }
 if(e.line&&!verifiedPass(this,e)){this.event=this.info=null;this.next=this.time+2.6;return}
 const correct=e.line?flag===e.offside:flag===!e.valid
 this.logCall(e.goal?(flag?'cancelGoal':'acceptGoal'):(flag?'flag':'onside'),e.offender,e.spot||b,correct)
 this.total++;if(correct)this.good++;this.sound(correct?'applause':'boos')
 this.event=null;this.info=null
 if(e.goal){
 this.penRun=null;this.players.forEach(a=>a.celebrate=false)
 if(!flag&&e.valid){
 this.score[e.side]++
 for(let a of this.players){a.x=a.ox;a.z=a.oz}
 let p=this.near(1-e.side,{x:0,z:0})[0]
 for(let a of this.players)if(a!==p&&!a.out&&Math.hypot(a.x,a.z)<.62)a.z=a.team?-3:3
 p.x=p.z=b.x=b.z=0;b.y=.13;this.kickoff(p)
 }else{this.play(this.near(1-e.side)[0]);this.hold=.6}
 this.note(e.valid?tr(flag?'disallowed':'counted',{team:team(e.side)}):tr('noGoal'))
 }else{
 if(!flag&&e.offside)this.blockedSide=e.offender.team
 if(flag){
 b.x=e.spot.x;b.z=e.spot.z;b.y=.13
 let taker=this.near(1-e.offender.team)[0];this.play(taker);taker.x=b.x;taker.z=b.z-this.dir*.5;this.hold=.52
 }
 this.next=this.time+2.6
 this.note(tr(correct?(flag?'correctFlag':'correctPlay'):(flag?'badFlag':'missedFlag')))
 }
 }
 resume(){
 if(this.safety?.active||this.mode!=='stop'||this.process||this.hazard)return
 if(this.info?.severe&&!this.info.treated){this.note(tr('medical'));return}
 let p=this.target,e=this.info,b=this.ball
 this.alert=null;if(e?.throwIn||e?.line||e?.goal){this.resolve(this.flag)
 if(e.goal)this.sound(!this.flag&&e.valid?'arCount':'arNoGoal')
 if(e.line&&e.reviewed)this.sound(this.flag?'arReviewOff':'arRestart')
 this.logCall('resume');this.mode='live';this.sound('whistle');return}
 let ok=e?this.foul&&e.offender===p&&this.shown===e.level&&this.kind===e.level:!this.foul
 if(this.foul&&!this.shown)this.sound(ok?'applause':'boos')
 this.logCall(this.foul?'kind'+this.kind:'continue',p,this.spot,ok)
 if(this.foul)this.logCall(this.penalty?'penalty':'free',p,this.spot)
 this.logCall('resume')
 this.total++;if(ok)this.good++
 this.note(ok?tr('correct'):e?tr('assessment'+e.level,{team:team(e.offender.team),num:e.offender.n}):tr('noFoul'))
 if(p.sent)p.out=true
 this.players.forEach(a=>{a.grievance=null});this.players.forEach(a=>a.called=a.fall=a.protest=false);this.ref.card=0;this.event=this.info=null;this.next=this.time+7+Math.abs(p.x%5)
 if(this.foul){
 Object.assign(b,this.spot);if(this.penalty){b.x=0;b.z=p.team?-41.5:41.5}
 let taker=this.near(1-p.team)[0]
 if(!taker||this.near(p.team).length<7){this.finish();return}
 this.play(taker);taker.x=b.x;taker.z=b.z-this.dir*.6;b.y=.13;this.hold=.55;this.mustShoot=this.penalty
 }
 if(this.foul&&this.prep){this.mode='live';arrange(this,this.penalty);if(this.setPiece)return}
 if(this.penalty&&this.foul){this.sound('penWhistle');this.sound('arPenalty')}
 else{this.sound('whistle');if(this.foul&&!this.shown)this.sound('arWall');else if(e?.reviewed&&!this.shown)this.sound('arRestart')}
 this.mode='live'
 }
 finish(){this.logCall('end');this.mode='end';this.sound('finalwhistle');this.sound('arEnd');this.all.forEach(p=>p.speed=0)}
 send(q,shot=false,power=1){
 const b=this.ball;this.flight={x:b.x,z:b.z,tx:q.x,tz:q.z,target:q,age:0,span:Math.max(.24,dist(b,q)/(P.pass*(shot?1.55:1)*clamp(power,.45,1.55))),shot}
 clearPress(this);this.owner.kick=.22;this.owner.strike=shot?1:.62
 if(!shot){
 const d=this.dir, opponents=this.near(1-this.owner.team).sort((a,b)=>d*(b.z-a.z))
 const line=d*Math.max(0,b.z*d,opponents[1].z*d)
 const gap=(q.z-line)*d
 if(q===this.runner||gap>0||Math.abs(gap)<1.6&&q.z*d>0){
 this.flight.check={offender:q,offside:gap>0,line:{z:line,attack:q.z,d,defender:opponents[1].n,defZ:opponents[1].z,pass:this.time},frame:capture(this),spot:{x:q.x,z:q.z}}
 }
 }
 this.flight.span*=1+this.wet*.14
 this.flight.drag=shot?.035:.075+this.wet*.075
 this.flight.spin=clamp((q.x-b.x)*.038,-1,1)
 b.spin=this.flight.spin
 this.flight.vy=shot?Math.min(8,4.905*this.flight.span+.9):Math.min(4,3.35*this.flight.span)
 loft(this,this.flight)
 this.sound(shot?'strike':'kick')
 }
 // Resolve frame contact at the first impact, not the last frame of the shot.
 bounce(from,dt,hit){
 const b=this.ball,d=this.dir
 const dx=b.x-from.x,dy=b.y-from.y,dz=b.z-from.z
 const incoming=(dx*hit.nx+dy*hit.ny+dz*hit.nz)*1.72
 const vx=(dx-incoming*hit.nx)/dt,vy=(dy-incoming*hit.ny)/dt,vz=(dz-incoming*hit.nz)/dt
 b.x=from.x+dx*hit.t+hit.nx*.003;b.y=Math.max(radius,from.y+dy*hit.t+hit.ny*.003);b.z=from.z+dz*hit.t+hit.nz*.003
 this.lastImpact={kind:hit.kind,x:b.x,y:b.y,z:b.z,time:this.time}
 this.flight={ricochet:true,age:0,vx,vy,vz,shot:vz*d>0}
 this.sound('post');this.sound('boos')
 }
 settleNet(dt){
 const f=this.netBall,b=this.ball
 if(!f)return
 f.age+=dt
 b.x+=f.vx*dt;b.z+=f.vz*dt
 groundStep(b,f,dt,.45)
 if(Math.abs(b.x)>3.5){b.x=Math.sign(b.x)*3.5;f.vx*=-.24}
 if(b.y>2.30){b.y=2.30;f.vy=-Math.abs(f.vy)*.28}
 if(b.z*f.side>=54.3-radius){
 b.z=f.side*(54.3-radius)
 this.netStrike={x:b.x,y:b.y,side:f.side,strength:Math.min(.84,Math.abs(f.vz)*.036)}
 f.vz*=-.18;f.vx*=.26;f.vy*=.35
 }
 const drag=Math.exp(-dt*(f.vz*f.side<0?5:.4))
 f.vx*=drag;f.vz*=drag
 if(f.age>1.2)this.netBall=null
 }
 climate(){
 const w=this.weather,p=.76+.24*Math.sin(this.time*.075)
 this.wet=([0,0,.44,1,.11,.1,0,.66][w]||0)*p
 this.wind=(w===5?2.1:w===3?.75:w===7?.36:0)*Math.sin(.25*this.time+.7)
 this.fog=w===4?p:0
 if(w===3&&!this.safety?.active&&!this.checked&&this.time>84&&!this.event&&!this.flight&&!this.adv){this.checked=true;this.hazard=true;this.logCall('badWeather');this.stop();this.report(2,'badWeather');this.note(tr('badWeather'))}
 }
 tick(dt,input){
 if(this.mode!=='live')return
 for(const a of this.players)advancePose(a,dt)
 if(this.setPiece){if(this.setPiece.run)runup(this,dt);else organize(this,dt);return}
 this.time+=dt;this.climate();if(this.mode!=='live')return;this.officials(dt)
 if(!this.guide||this.time>=this.nextGuide){this.nextGuide=this.time+.16;this.guide=sight(this)}
 const extraSpan=Math.round((this.halfLength||90)/6)
 if(this.time>=2*(this.halfLength||90)+(this.extra||2)+Math.ceil(this.lost)+(this.et68||0)*extraSpan&&!this.event&&!this.adv&&!this.safety?.active&&!this.flight){
 if(!this.et68&&this.prep?.offer?.knockout&&this.score[0]===this.score[1]||this.et68===1){
 this.et68=(this.et68||0)+1
 if(this.et68===1)this.limit=Math.min(6,this.limit+1)
 const side=this.et68===1?this.prep.first:1-this.prep.first
 const p=this.near(side,{x:0,z:0})[0]
 p.x=p.z=this.ball.x=this.ball.z=0;this.ball.y=.13;this.kickoff(p);this.sound('whistle');this.logCall('kickoff');return
 }
 if(this.prep?.offer)this.due68=true
 else this.finish()
 return
 }
 let r=this.ref,b=this.ball,p=this.owner,d=this.dir,t=p.team
 const running=input.run&&this.energy>7,prior=r.speed
 let v=running?P.sprint*(1+this.fitness/500)*(.69+.31*this.energy/100):P.walk*(.83+.17*this.energy/100),dx=input.x,dz=input.z
 v*=1-.09*this.wet
 let x=r.x+dx*v*dt,z=r.z+dz*v*dt
 for(let a of this.players)if(!a.out&&Math.hypot(x-a.x,z-a.z)<.54){let ang=Math.atan2(z-a.z,x-a.x);x=a.x+.54*Math.cos(ang);z=a.z+.54*Math.sin(ang)}
 move(r,clamp(x,-33.8,33.8),clamp(z,-52,52),v,dt);this.travel+=r.speed*dt
 this.heat[clamp(Math.floor((r.z+52.5)/105*28),0,27)*18+clamp(Math.floor((r.x+34)/68*18),0,17)]+=dt
 this.peak=Math.max(this.peak,r.speed)
 if(prior<=5.5&&r.speed>5.5)this.bursts++
 if(prior>.25&&r.speed<=.25)this.stops++
 if(running)this.runDist+=r.speed*dt
 this.energy=clamp(this.energy+dt*(running&&r.speed>1?-r.speed*.65*(1+this.time/400+this.wet*.16):r.speed>.2?1.4:4),0,100)
 if(r.speed<.1)face(r,b.x-r.x,b.z-r.z)
 if(this.safety?.active)return
 if(this.drop){
 const age=this.drop.age+=dt
 b.y=Math.max(.13,1.1-4.905*age*age)
 if(b.y<=.13)this.drop=null
 return
 }
 if(this.adv&&this.time>=this.adv.until){
 this.ref.protest=false;this.logCall('advDone',this.adv.offender,this.adv.spot,true);this.adv=null;this.total++;this.good++;this.note(tr('advDone'))
 }
 if(this.event?.reason==='arm'&&this.time<=this.event.until)return
 if(this.event&&(this.event.throwIn||this.event.line||this.event.goal)){
 if(this.event.goal)this.settleNet(dt)
 this.players.forEach(a=>{a.speed=0;a.kick=0})
 if(this.time>this.event.until){this.logCall('continue',null,this.ball);this.resolve(this.event.goal&&!this.event.valid)}
 return
 }
 if(this.event?.severe&&this.time-this.event.stamp>3){this.stop();return}
 if(this.event&&this.time>this.event.until){
 this.alert=null;this.logCall('missedFoul',this.event.offender,this.event.spot,false);this.event.victim.fall=this.event.offender.protest=false;this.event=null;this.total++;this.note(tr('missedFoul'));this.next=this.time+9+Math.abs(this.owner.x%3)
 }
 let rivals=this.near(1-t,p),chaser=rivals.find(a=>a.role!==1)||rivals[0]
 const q=engage(this,chaser,p,dt)
 const late=this.time>110,urgent=this.score[1-t]<this.score[t]&&late,high=urgent||(!late&&t===0)
 for(let a of this.players){
 if(a.out)continue
 a.reach=false
 a.load=Math.min(1,a.load+dt*a.speed*.00085)
 a.jump=Math.max(0,(a.jump||0)-dt);a.kick=Math.max(0,(a.kick||0)-dt)
 if(a.fall||this.flight?.target===a){a.speed=a.vx=a.vz=0;continue}
 let tx=a.ox*.85+b.x*.32+3*Math.sin(this.time*.69+a.role),tz=a.oz*.7+b.z*.63+(a.team?1:-1)*(a.team===t?12:-4)
 let speed=P.pace*(.75+.03*this.pressure)*(a.fresh?1.08:1)
 if(a.team===t){
 if(a.ox!==0)tx+=Math.sign(a.ox)*(a.role>5?4:1)
 if(a.role>8)tz+=d*(late&&this.score[t]<this.score[1-t]?9:4)
 }else{
 tx+=(b.x-tx)*(high?.21:.105)
 tz+=d*(high?-3:5)
 if(high&&a===rivals[1]&&a.role!==1){tx=p.x-2;tz=p.z+d*3}
 }
 if(a.role===1){tx=b.x*.15;tz=a.team?-50:50}
 if(this.runner&&!this.flight&&a.team!==t&&a.role>1&&a!==chaser){tz=d*15;speed=P.pace*1.12}
 if(a===this.runner){tx=7;tz=d*44;speed=P.pace*1.2}
 if(a===chaser){tx=p.x+.57;tz=p.z;speed=P.pace*1.26}
 if(q&&a===q.a){
 const [x,z,v]=steer(q);tx=x;tz=z
 speed=q.kind==='shoulder'?Math.min(speed,v):speed
 }
 if(this.flight?.air===a){tx=this.flight.tx;tz=this.flight.tz;speed=P.pace*1.23}
 if(a===p&&!this.flight){tx=p.x*.53+Math.sin(this.time)*3+(dist(chaser,p)<3?(p.x>chaser.x?3:-3):0);tz=d*51;speed=this.mustShoot?0:this.runner?P.pace*.49:P.pace*.84}
 if(!this.runner){
 speed*=(this.challenge||1)*a.skill*(1-.17*a.load)*(a.yellow?.94:1)*(a.hurt?.8:1)
 }
 if(a.duel&&a.recovery)speed*=1-a.duel.value*(a.duel.type==='header'?.4:.93)
 speed*=1-.16*this.wet
 const ax=a.x,az=a.z
 move(a,clamp(tx,-31,31),clamp(tz,-50,50),speed,dt)
 const inertia=Math.exp(-dt*(34-25*this.wet))
 a.vx=(a.vx||0)*inertia+(a.x-ax)/dt*(1-inertia)
 a.vz=(a.vz||0)*inertia+(a.z-az)/dt*(1-inertia)
 if(a.impulse){
 const u=a.impulse
 a.vx+=u.x*dt*18;a.vz+=u.z*dt*18;u.x*=Math.exp(-dt*9);u.z*=Math.exp(-dt*9)
 if(Math.abs(u.x)+Math.abs(u.z)<.025)a.impulse=null
 }
 a.x=ax+a.vx*dt;a.z=az+a.vz*dt
 if(a.recovery&&a.duel.value>.22)a.yaw=a.recovery.yaw
 a.speed=Math.hypot(a.vx,a.vz)
 if(a.speed<.1)face(a,b.x-a.x,b.z-a.z)
 }
 // Resolve overlapping collision discs without moving the receiver off its recorded mark.
 for(let pass=0;pass<3;pass++){
 let overlaps=0
 for(let i=0;i<this.players.length;i++){
 const a=this.players[i];if(a.out)continue
 // A stationary referee also occupies space. Yield with the moving player.
 let rx=a.x-r.x,rz=a.z-r.z
 if(Math.abs(rx)<.56&&Math.abs(rz)<.56&&a!==this.flight?.target){
 const length=Math.hypot(rx,rz)
 if(length<.56){
 a.x=r.x+(length?rx/length:1)*.56;a.z=r.z+(length?rz/length:0)*.56;overlaps++
 }
 }
 for(let j=i+1;j<this.players.length;j++){
 let o=this.players[j],x=o.x-a.x,z=o.z-a.z
 if(o.out||Math.abs(x)>.62||Math.abs(z)>.62)continue
 if(x===0&&z===0)x=.001;let l=Math.hypot(x,z);if(l>=.62)continue
 overlaps++
 let pinned=this.flight?.target
 let k=(.62-l)/l*(a===pinned||o===pinned?1:.5)
 if(a!==this.flight?.target){a.x-=x*k;a.z-=z*k}
 if(o!==this.flight?.target){o.x+=x*k;o.z+=z*k}
 }
 }
 if(!overlaps)break
 }

 let f=this.flight
 if(f){
 const from={x:b.x,y:b.y,z:b.z}
 f.age+=dt
 let u=f.ricochet?0:Math.min(1,f.age/f.span)
 if(f.ricochet){
 b.x+=f.vx*dt;b.z+=f.vz*dt
 const drag=Math.exp(-dt*(b.y<=.127?1.3+this.wet*.6:.24))
 f.vx*=drag;f.vz*=drag
 }else{
 // Analytic horizontal drag: stronger deceleration on wet grass, exact target at u=1.
 const k=u+(f.drag||0)*u*(1-u)
 b.x=f.x+(f.tx-f.x)*k+this.wind*Math.sin(Math.PI*u)*Math.min(1,f.span)
 b.z=f.z+(f.tz-f.z)*k
 }
 f.vy??=2.2
 groundStep(b,f,dt,this.wet)
 if(f.air&&contest(this,f,from,dt)){this.duelFrame=capture(this);return}
 if(!f.air&&b.y>1.1&&b.y<2.18&&dist(b,chaser)<1.2&&!chaser.jump)chaser.jump=.38
 if(f.shot){
 const hit=frameContact(from,b,d)
 if(hit){this.bounce(from,dt,hit);return}
 if(f.ricochet&&b.z*d>=52.71)u=1
 }
 if(f.ricochet&&u!==1){
 if(f.age>.36||Math.abs(b.x)>32||Math.abs(b.z)>53){
 const target=this.near(null,{x:b.x,z:clamp(b.z,-49,49)})[0]
 this.flight={x:b.x,z:b.z,tx:target.x,tz:target.z,target,age:0,span:Math.max(.3,dist(target,b)/12),vy:1.1,rebound:true}
 }
 return
 }
 if(!f.rebound&&!f.outside&&u>.08&&u<.98&&b.y>1.15&&b.y<1.57){
 for(let a of rivals){
 if(a.role===1||dist(a,b)>1.05||a.temper<5||a.speed<1.5)continue
 a.reach=true
 if(this.incident(a,p,assess(this,a,p,true))){this.flight=null;return}
 }
 }
 if(!f.outside&&!f.rebound&&u>.1&&u<.97&&b.y<(f.shot?1.52:.84)){
 let interceptor=rivals.find(a=>a.role!==1&&!a.fall&&Math.abs(a.x-b.x)<1.2&&Math.abs(a.z-b.z)<1.2&&closestPath(a,from,b)<(b.y>.53?.105:.16))
 if(interceptor){
 this.lastImpact={kind:'player',x:b.x,z:b.z,time:this.time}
 this.play(interceptor);this.sound('kick');return
 }
 }
 if(u>=1){
 if(f.outside){
 this.event={id:++this.serial,stamp:this.time,throwIn:true,offender:p,spot:{x:b.x,z:b.z},frame:capture(this),until:this.time+5}
 this.flight=null;this.note(tr('throwIn'));return
 }
 if(f.shot){
 const keeper=rivals.find(a=>a.role===1)
 if(keeper&&Math.abs(b.x-keeper.x)<.88&&b.y<2.23&&Math.abs(keeper.z-b.z)<4){
 b.z=d*52.65;keeper.jump=.38
 this.lastImpact={kind:'save',x:b.x,z:b.z,time:this.time}
 }
 if(Math.abs(b.z)>52.3){
 const valid=crosses(b)&&this.blockedSide!==t
 if(crosses(b)){
 const vx=f.ricochet?f.vx:(f.tx-f.x)/f.span
 const vz=f.ricochet?f.vz:(f.tz-f.z)/f.span
 this.netBall={side:d,vx,vy:f.vy,vz,age:0}
 }
 this.logCall(valid?'crossed':'noGoal',p,b,valid)
 this.event={id:++this.serial,stamp:this.time,goal:true,valid,priorOffside:this.blockedSide===t,repeat:!!(this.penRun&&(this.penRun.keeper&&!valid||this.penRun.entry&&valid)),offender:p,frame:capture(this),side:t,until:this.time+5}
 this.flight=null;this.note(tr(valid?'crossed':'noGoal'))
 }else{this.note(tr('save',{team:team(1-t)}));this.play(this.near(1-t)[0]);this.sound('applause')}
 }else{
 this.play(f.target)
 if(f.check&&f.target===f.check.offender&&verifiedPass(this,f.check)){this.event={id:++this.serial,stamp:this.time,...f.check,until:this.time+6};this.note(tr('reviewPass'))}
 }
 }return
 }
 if(this.rollAway){
 const u=this.rollAway;u.left-=dt;b.x+=u.x*dt;b.z+=u.z*dt;b.y=.13+Math.max(0,u.left)*(.25-u.left)*3
 if(u.left<=0)this.rollAway=null
 return
 }
 const touch=.48+.042*Math.sin(this.time*10)*Math.min(1,p.speed/5)
 const destX=p.x-touch*Math.sin(p.yaw),destZ=p.z-touch*Math.cos(p.yaw)
 const follow=Math.min(1,dt*16/Math.max(.001,Math.hypot(destX-b.x,destZ-b.z)))
 b.x+=(destX-b.x)*follow;b.z+=(destZ-b.z)*follow
 b.y=Math.max(.13+.037*Math.abs(Math.sin(this.time*9)),b.y-6*dt);b.spin=0
 if(this.event)return
 if(resolvePress(this,q,assess)){this.duelFrame=capture(this);return}
 if(q&&q.age<.44&&!this.runner)return
 if(!this.adv&&(this.hold-=dt)<0){
 if(!this.runner&&!this.mustShoot&&this.time>=this.nextThrow){
 this.nextThrow=this.time+45
 let tx=b.x>=0?34.18:-34.18,tz=clamp(b.z+d*5,-48,48)
 this.flight={x:b.x,z:b.z,tx,tz,age:0,span:Math.hypot(b.x-tx,b.z-tz)/21,outside:true}
 this.sound('kick');p.kick=.22;return
 }
 if(this.runner){this.send(this.runner);return}
 if(this.mustShoot||p.z*d>34){this.mustShoot=false;this.send({x:((rivals.find(a=>a.role===1)?.x||0)>0?-1:1)*(1.35+2.37*Math.abs(Math.sin(p.x*.3+p.n+this.time*.19))),z:d*52.75},true);return}
 let choices=this.near(t,p).filter(a=>a!==p&&a.role!==1&&d*(a.z-p.z)>1)
 if(choices.length&&!(this.time>=this.next&&dist(chaser,p)<6&&this.hold>-.85)){
 const score=a=>{
 let clear=10
 for(let v of rivals)clear=Math.min(clear,dist(v,a))
 return d*(a.z-p.z)*.72+clear*.9-dist(p,a)*.42+a.skill*4-a.load*4-(a.hurt?5:0)
 }
 this.send(choices.reduce((best,a)=>score(a)>score(best)?a:best))
 }
 else if(!choices.length)this.hold=.3
 }
 }
}
