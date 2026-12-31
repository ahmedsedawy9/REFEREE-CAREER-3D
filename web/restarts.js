// Referee-controlled restarts. Play time stays paused until the referee signals.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const clip=(v,l,h)=>Math.max(l,Math.min(v,h))
function walk(a,b,dt,speed){
 const l=distance(a,b),k=Math.min(1,dt*speed/(l||1))
 if(l>.02)a.yaw=Math.atan2(a.x-b.x,a.z-b.z)
 a.x+=(b.x-a.x)*k;a.z+=(b.z-a.z)*k;a.speed=l*k/dt
 a.vx=a.vz=0
 return l<.11
}
export function dissent(m){
 const a=m.target
 if(!a||!m.event?.victim||m.shown||a.sent||a.fall||m.event.dissent)return
 if(!a.protest&&a.temper<3&&!m.penalty)return
 m.event.dissent=true;a.protest=true;a.objections=(a.objections||0)+1
 m.logCall('protest',a,m.spot)
 m.situations=(m.situations||0)+1
 const near=m.near(a.team,m.ref).filter(v=>!v.fall&&v!==m.event.victim&&v.role!==1)
 const group=[a,...near.filter(v=>v!==a)].slice(0,m.penalty||m.pressure>2?3:1)
 group.forEach((v,i)=>{v.grievance={i,age:0};v.protest=true})
 if(m.penalty||a.temper>=6){
 m.coach.protest=!m.coach.out
 if(m.coach.protest)m.report(2,'benchProtest')
 m.sound('boos')
 }
}
export function calm(m){
 if(m.event?.dissent&&!m.event.settled){
 m.settled=(m.settled||0)+1;m.event.settled=true
 }
 for(const a of m.players)if(a.grievance){a.grievance=null;a.protest=false}
}
export function gather(m,dt){
 for(const a of m.players){
 const g=a.grievance
 if(!g||a.fall||a.sent||a.called)continue
 g.age+=dt
 if(g.age>5.2){a.grievance=null;a.protest=false;a.speed=0;continue}
 const angle=m.ref.yaw+[0,1.04,-1.04][g.i]
 const at={x:m.ref.x-1.6*Math.sin(angle),z:m.ref.z-1.6*Math.cos(angle)}
 if(walk(a,at,dt,3.25))a.yaw=Math.atan2(a.x-m.ref.x,a.z-m.ref.z)
 for(const p of m.players){
 if(p===a||p.out)continue
 const d=distance(a,p)
 if(d>0&&d<.64){a.x=p.x+.64*(a.x-p.x)/d;a.z=p.z+.64*(a.z-p.z)/d}
 }
 }
}
export function arrange(m,pen,retake=false){
 const p=m.owner,d=m.dir,b=m.ball
 const k=m.near(1-p.team).find(v=>v.role===1)
 if(!k)return
 const length=Math.hypot(b.x,52.5*d-b.z)||1
 const ux=-b.x/length,uz=(52.5*d-b.z)/length
 const wall=pen?[]:m.near(k.team,b).filter(v=>v!==k&&!v.sent).slice(0,length<36?4:2)
 const s=m.setPiece={p,k,pen,d,wall,ux,uz,metres:8.15,age:0,spray:0,retake,ready:false,mark:{x:b.x,z:b.z}}
 s.people=m.players.filter(v=>v!==p&&v!==k&&!v.out&&!v.sent&&!wall.includes(v))
 s.targets=s.people.map((v,i)=>{
 if(pen)return {x:(i%10-4.5)*2.42,z:d*(31-2*Math.floor(i/10))}
 if(distance(v,b)>10.5)return {x:v.x,z:v.z}
 const angle=(i%7-3)*.31
 const x=ux*Math.cos(angle)-uz*Math.sin(angle),z=uz*Math.cos(angle)+ux*Math.sin(angle)
 return {x:clip(b.x-12*x,-33,33),z:clip(b.z-12*z,-51,51)}
 })
 m.coach.protest=false
 m.sound(pen?'arPenalty':'arWall')
}
export function organize(m,dt){
 const s=m.setPiece,{p,k,d,wall,pen,ux,uz,mark:b}=s
 s.age+=dt;s.spray=Math.max(0,s.spray-dt)
 const move=(v,target)=>{const done=walk(v,target,dt,8.6);if(done)v.yaw=Math.atan2(v.x-b.x,v.z-b.z);return done}
 let ready=move(p,{x:b.x-ux*(pen?2.2:1.1),z:b.z-uz*(pen?2.2:1.1)})
 ready=move(k,{x:0,z:d*(pen?52.49:51)})&&ready
 s.people.forEach((v,i)=>{const done=move(v,s.targets[i]);if(pen||distance(v,b)<9.15&&v.team!==p.team)ready=ready&&done})
 wall.forEach((v,i)=>{
 const offset=(i-(wall.length-1)/2)*.72
 const target={x:b.x+ux*s.metres+uz*offset,z:b.z+uz*s.metres-ux*offset}
 ready=move(v,target)&&ready
 })
 const ref=pen?{x:7,z:d*40}:{x:clip(b.x+uz*5,-33,33),z:clip(b.z-ux*5,-51,51)}
 ready=move(m.ref,ref)&&ready
 s.ready=ready&&(pen||s.metres>=9.15)
}
export function release(m){
 const s=m.setPiece
 if(!s?.ready||s.run)return
 s.run=.01
 m.logCall('resume',s.p,m.ball)
 m.sound(s.pen?'penWhistle':'whistle')
}
export function runup(m,dt){
 const s=m.setPiece,{k,p,d,mark:b,pen,ux,uz}=s
 s.run+=dt
 if(pen&&!s.retake){
 // An aggressive keeper anticipates a shot in a high-pressure fixture.
 if(k.temper+m.pressure>=4)k.z-=d*dt*1.2
 const runner=s.people.find(a=>a.temper>=6&&a.team===p.team)
 if(runner&&m.pressure>=4)runner.z+=d*dt*19
 }
 if(!walk(p,{x:b.x-.46*ux,z:b.z-.46*uz},dt,4.4))return
 m.setPiece=null
 if(pen){
 const keeper=k.z*d<52.36,entry=s.people.find(a=>a.z*d>36&&Math.abs(a.x)<20.16||distance(a,b)<9.15)
 m.penRun={keeper,entry:entry?.n,taker:p,retake:s.retake,team:entry?.team}
 if(keeper||entry)m.report(2,'early58',true,entry||k,true)
 }
 m.mustShoot=false
 if(pen||Math.hypot(b.x,d*52.5-b.z)<32){
 const x=Math.sin(m.time+p.n)*3.2
 m.send({x,z:d*52.8},true,pen?1.14:1.06)
 }else{
 const receiver=m.near(p.team,b).find(v=>v!==p&&v.role>1)
 if(receiver)m.send(receiver)
 }
}
export function retake(m){
 const s=m.penRun
 if(!s||s.retake||!m.event?.goal)return
 m.logCall('retake58',s.taker,m.ball,!!m.event.repeat)
 m.total++;if(m.event.repeat)m.good++
 m.alert=m.event=m.info=null;m.flag=false;m.mode='live'
 m.play(s.taker);m.ball.x=0;m.ball.z=m.dir*41.5;m.ball.y=.13
 m.players.forEach(a=>a.celebrate=false)
 m.penRun=null;arrange(m,true,true)
}
