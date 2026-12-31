// A temporary pitch worker follows a route from the nearest sideline.
// Only the result and duration enter history; no change to the saved team skeleton.
export function dispatch(m,q){
 const side=q.x>=0?1:-1
 const obstacles=[m.ref,...m.players.filter(p=>!p.out)]
 // Select a free patch close to the incident, including room to kneel beside it.
 let best=-1
 for(let i=0;i<12;i++){
 const angle=i*Math.PI/6,x=q.x+1.45*Math.cos(angle),z=q.z+1.45*Math.sin(angle)
 const score=Math.min(...obstacles.map(a=>Math.hypot(a.x-x,a.z-z)))
 if(score>best){best=score;q.ox=x;q.oz=z}
 }
 const x=q.ox+.54*side,z=q.oz
 let left=35.6*side,depth=z
 const points=[{x:left,z:depth}]
 while((left-x)*side>1.2){
 left-=side
 const base=depth+(z-depth)*.45
 let cost=Infinity
 for(const dz of [0,.45,-.45,.92,-.92]){
 const p=base+dz
 let score=Math.abs(dz)+Math.abs(p-z)*.12
 for(const a of obstacles)score+=Math.max(0,1.25-Math.hypot(a.x-left,a.z-p))*6
 if(score<cost){cost=score;depth=p}
 }
 points.push({x:left,z:depth})
 }
 points.push({x,z})
 q.service={phase:'staffIn',index:1,points,worker:{...points[0],speed:0,yaw:side*Math.PI/2},duration:q.k==='surface'?2.2:1.05,elapsed:0}
}
export function work(m,q,dt){
 const job=q.service
 if(!job||job.phase==='staffClear')return
 const {worker:a,points}=job
 job.elapsed+=dt
 if(job.phase==='staffWork'){
 job.progress=Math.min(1,(job.elapsed-job.start)/job.duration)
 if(job.progress===1){
 job.phase='staffOut';a.kneel=false;a.holding=q.k!=='surface';job.index--
 }
 return
 }
 const target=points[job.index],dx=target.x-a.x,dz=target.z-a.z
 const d=Math.hypot(dx,dz),step=Math.min(d,6.7*dt)
 if(d>.0001){
 a.x+=dx*step/d;a.z+=dz*step/d
 const turn=Math.atan2(-dx,-dz)-a.yaw
 a.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*17))
 }
 a.speed=6.7
 if(d>step)return
 if(job.index===points.length-1){
 job.phase='staffWork';job.start=job.elapsed;job.progress=0
 a.speed=0;a.kneel=true;a.yaw=Math.atan2(a.x-q.ox,a.z-q.oz)
 }else if(job.index===0){
 job.phase='staffClear';a.speed=0
 m.fieldSeconds=(m.fieldSeconds||0)+job.elapsed
 m.logCall('staffClear',null,{x:q.ox,z:q.oz})
 m.log.at(-1).board=job.elapsed.toFixed(1)+' '+MableI18n.t('secondUnit')
 m.sound('applause')
 }else job.index+=job.phase==='staffIn'?1:-1
}
