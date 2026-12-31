import {dispatch,work} from './service.js'
const kinds=['duel','spare','outage','mob','debris','radioLoss','surface','blind','brawl','technical']
export function monitor(m,dt){
 const s=m.safety
 if(!s||!s.level)return
 if(s.failure&&m.time>=s.until){m.logCall('restored38');s.failure=null}
 if(s.active){
 const q=s.active
 if(m.mode==='stop'){q.wait+=dt;m.lost+=dt;if(q.action)work(m,q,dt)}
 else if(m.time-q.when>8)halt(m)
 if(q.people)for(let [i,a] of q.people.entries()){
 const dir=i*2*Math.PI/q.people.length,r=q.action?2.5:.64
 a.x+=(q.x+Math.cos(dir)*r-a.x)*Math.min(1,dt*3)
 a.z+=(q.z+Math.sin(dir)*r-a.z)*Math.min(1,dt*3)
 a.yaw=Math.atan2(a.x-q.x,a.z-q.z);a.protest=!q.action
 }
 return
 }
 if(m.mode!=='live'||m.time<s.next||m.time>2*(m.halfLength||90)-12||m.event||m.flight||m.adv||m.hazard||m.mustShoot||s.failure||m.alert)return
 const idx=(s.seed+s.count*3)%kinds.length,k=kinds[idx]
 s.count++;s.next=m.time+[0,80,43,21][s.level]+Math.abs(m.score[0]-m.score[1])*2-m.pressure
 if(['radioLoss','blind','outage'].includes(k)){
 s.failure=k;s.until=m.time+15;m.logCall(k,m.fourth);m.sound('tackle');return
 }
 const a=m.owner,b=m.near(1-a.team,a)[0]
 const q=s.active={k,x:Math.max(-31,Math.min(31,a.x)),z:Math.max(-49,Math.min(49,a.z)),when:m.time,wait:0,
 step:['duel','brawl','mob'].includes(k)?'separate38':k==='technical'?'bench38':k==='surface'?'repair38':'clear38'}
 if(q.step==='clear38'||q.step==='repair38')dispatch(m,q)
 if(q.step==='separate38')q.people=k==='mob'?m.near(a.team,a).slice(0,4):[a,b]
 if(k==='technical'){q.x=m.coach.x;q.z=m.coach.z;m.coach.protest=m.reserve.protest=true}
 m.logCall(k,k==='technical'?m.coach:a,q.service?{x:q.ox,z:q.oz}:q);m.log.at(-1).board=q.people?.map(p=>p.n).join(' / ')
 m.sound(k==='debris'?'boos':'protest')
}
export function halt(m){
 const q=m.safety.active
 if(!q||m.mode!=='live')return
 q.delay=m.time-q.when;q.distance=Math.hypot(m.ref.x-q.x,m.ref.z-q.z)
 m.stop();m.target=q.k==='technical'?m.coach:q.people?.[0]||m.owner
}
export function respond(m,id){
 const s=m.safety,q=s.active
 if(!q||m.mode!=='stop')return
 if(id===q.step&&!q.action){q.action=true;m.logCall(id,q.service?null:m.target,q.service?{x:q.ox,z:q.oz}:q);m.sound('whistle');return}
 if(!q.action||q.service&&q.service.phase!=='staffClear')return
 if(id==='yellowCard'||id==='redCard'){
 if(q.card||!q.people&&q.k!=='technical')return
 const p=m.target
 q.card=id==='yellowCard'?1:2;m.cards++;m.ref.card=q.card
 if(q.card===1)p.yellow=(p.yellow||0)+1
 if(q.card===2||p.yellow===2){p.sent=true;m.ref.card=2}
 m.logCall(id,p,q);m.sound('arCard');return
 }
 if(id!=='resume')return
 const good=q.delay<5&&(q.k!=='brawl'||q.card===2)&&!(q.k==='duel'&&q.card===2)
 s.done++;if(good)s.good++
 m.logCall('managed38',m.target,q,good);m.log.at(-1).board=q.delay.toFixed(1)+' / +'+q.wait.toFixed(1)
 if(m.target.sent)m.target.out=true
 m.players.forEach(a=>a.protest=false);m.coach.protest=m.reserve.protest=false
 m.ref.card=0;s.active=null;m.mode='live';m.sound('whistle')
 const p=m.owner.out?m.near(null)[0]:m.owner
 m.play(p);m.ball.x=p.x;m.ball.z=p.z;m.ball.y=.13
 if(q.service){
 m.drop={age:0};m.ball.y=1.1;m.logCall('dropRestart',p)
 }
 m.logCall('resume',p)
}
export function initSafety(m,d){
 m.safety={level:d.density??2,seed:(d.history.length+m.pressure-1)%10,count:0,next:26-m.pressure,done:0,good:0}
}
