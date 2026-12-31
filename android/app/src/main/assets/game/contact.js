// Metres, seconds, +Y up. The picked boot travels from the hip towards the
// challenge. Compare the first swept hit on the moving ball and both shins.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const side=(p,q)=>Math.sign((q.x-p.x)*Math.cos(p.yaw)-(q.z-p.z)*Math.sin(p.yaw))||1
const forward=(p,x,z)=>-Math.sin(p.yaw)*x-Math.cos(p.yaw)*z
export const contactName=k=>({
 shoulder:['كتف بكتف','Shoulder challenge'],poke:['قطع بالقدم','Standing tackle'],slide:['تدخل انزلاقي','Slide tackle'],
 push:['دفع','Push'],pull:['شد القميص','Shirt pull'],header:['التحام هوائي','Aerial duel'],trip:['عرقلة','Trip']
}[k]?.[MableI18n.locale==='en'?1:0]||'')
export function sweep(u,v,a,b,r){
 const x=u.x-a.x,y=u.y-a.y,z=u.z-a.z
 const dx=v.x-b.x-x,dy=v.y-b.y-y,dz=v.z-b.z-z
 const d=dx*dx+dy*dy+dz*dz,h=x*dx+y*dy+z*dz,c=x*x+y*y+z*z-r*r
 if(c<=0)return 0
 if(h>=0||d<1e-10||h*h<d*c)return Infinity
 const t=(-h-Math.sqrt(h*h-d*c))/d
 return t<=1?t:Infinity
}
function pose(a,type,sign,value,len=0){
 a.duel={type,sign,value,len}
}
function recover(a,seconds){
 if(!a.duel)return
 a.recovery={start:a.duel,yaw:a.yaw,left:seconds,span:seconds}
}
export function advancePose(a,dt){
 if(a.recovery){
 const q=a.recovery
 q.left-=dt
 if(q.left<=0){a.duel=a.recovery=null}
 else a.duel={...q.start,value:q.start.value*smooth(q.left/q.span*1.4)}
 }
 if(a.down!=null){
 a.down=clamp(a.down+dt*(a.fall?3.2:-1.9))
 if(!a.fall&&!a.down)delete a.down
 }
}
export function clearPress(m){
 const q=m.press
 if(q){recover(q.a,.31);recover(q.p,.28);m.press=null}
}
function record(m,a,p,kind,point,speed,first,fall=false){
 const hit={kind,point,speed:+speed.toFixed(2),first,fall,time:m.time,i:m.players.indexOf(a),j:m.players.indexOf(p)}
 m.lastDuel=hit;m.contactAfter=m.time+3.65
 m.press=null
 m.sound(kind==='header'?'kick':'tackle')
 if(first==='ball'&&kind!=='header')m.sound('kick')
 if(speed>5||kind==='header'||kind==='slide')m.sound(first==='shin'?'boos':'applause')
 return hit
}
export function engage(m,a,p,dt){
 if(m.press&&(m.press.a!==a||m.press.p!==p||m.event||m.flight||m.adv||a.out||p.out))clearPress(m)
 if(m.event||m.flight||m.adv||m.mustShoot||a.role===1||p.role===1||m.time<(m.contactAfter||0)||a.recovery||p.recovery||a.fall||p.fall)return
 const dx=p.x-a.x,dz=p.z-a.z,r=Math.hypot(dx,dz)||.001,b=m.ball
 if(r>2.6||dist(p,b)>1.13){clearPress(m);return}
 const back=forward(p,dx,dz)/r,closing=((a.vx-p.vx)*dx+(a.vz-p.vz)*dz)/r
 if(!m.press){
 if(r>2.15||b.y>.33||closing<.12&&r>.86)return
 const same=forward(p,a.vx,a.vz)>1,late=m.time>=m.next&&!m.runner
 let kind
 if(Math.abs(back)<.49&&same&&(!late||a.temper<4)&&m.lastDuel?.kind!=='shoulder')kind='shoulder'
 else if(back>.49&&late&&a.temper>=3)kind=a.temper>5?'pull':'push'
 else if(!late&&back>-.42){if(m.lastDuel?.kind==='shoulder')return;kind='shoulder'}
 else if(m.runner)return
 else kind=(closing>5.6||a.speed>4.6&&a.temper>4)&&!a.yellow&&r>.88?'slide':'poke'
 m.press={a,p,kind,late,age:0,peak:0,side:side(p,a),foot:side(a,b),ball:{...b},px:p.x,pz:p.z}
 }
 const q=m.press
 q.age+=dt;q.peak=Math.max(q.peak,closing)
 if(q.age>1.25){clearPress(m);m.contactAfter=m.time+.65;return}
 const pressure=smooth((2.15-r)/1.24)
 pose(p,'shield',q.side,pressure)
 if(q.kind==='shoulder')pose(a,'shoulder',-q.side,pressure)
 else if(q.kind==='push'||q.kind==='pull')pose(a,q.kind,side(a,p),pressure)
 return q
}
export function steer(q){
 const {a,p,kind,side:s}=q
 if(kind==='shoulder'){
 const ahead=clamp((a.z-p.z)*(p.team?1:-1),-.25,.25)
 return [p.x+s*.42,p.z+(p.team?1:-1)*(1.25+ahead),p.speed+.75]
 }
 if(kind==='push'||kind==='pull')return [p.x+.1*s,p.z,a.speed+.8]
 return [p.x*.38+q.ball.x*.62,p.z*.38+q.ball.z*.62,Math.max(4.2,a.speed)]
}
function strike(q,b,r){
 const {a,p,foot:s}=q,slide=q.kind==='slide'
 const max=slide?.99:.62
 const k=smooth(q.age/(slide?.16:.13))
 const aim=Math.atan2(a.x-b.x,a.z-b.z)+s*.107
 a.yaw=aim
 const len=k*max
 const toe={x:a.x+Math.cos(aim)*s*.093-Math.sin(aim)*len,y:.125,z:a.z-Math.sin(aim)*s*.093-Math.cos(aim)*len}
 const prev=q.toe||{x:a.x,y:.13,z:a.z}
 const ballTime=sweep(prev,toe,q.ball,b,.208)
 let legTime=Infinity
 for(const foot of [-1,1]){
 const ox=Math.cos(p.yaw)*foot*.103,oz=-Math.sin(p.yaw)*foot*.103
 const ankle={x:p.x+ox,y:.15,z:p.z+oz}
 legTime=Math.min(legTime,sweep(prev,toe,{x:q.px+ox,y:.15,z:q.pz+oz},ankle,.174))
 }
 q.toe=toe;q.px=p.x;q.pz=p.z;q.ball={...b}
 const u=Math.min(ballTime,legTime,1)
 const pos={x:prev.x+(toe.x-prev.x)*u,y:.13,z:prev.z+(toe.z-prev.z)*u}
 const reach=clamp(dist(a,pos),.09,max)
 pose(a,q.kind,s,slide?Math.min(1,k*1.6):k,reach)
 if(ballTime<Infinity&&ballTime<=legTime)return ['ball',pos]
 if(legTime<Infinity||r<=.635)return ['shin',pos]
}
export function resolvePress(m,q,assess){
 if(!q||m.press!==q)return
 const {a,p,kind,peak}=q,b=m.ball,r=dist(a,p)
 const shoulder=kind==='shoulder',arm=kind==='push'||kind==='pull'
 let impact
 if(arm||shoulder){
 if(r>(arm?.76:.65))return
 const alignment=Math.abs(forward(p,a.x-p.x,a.z-p.z)/r)
 if(shoulder&&(alignment>.63||forward(p,a.vx,a.vz)<.2))return
 a.yaw=shoulder?p.yaw:Math.atan2(a.x-p.x,a.z-p.z)
 impact=[arm?'shirt':'body',{x:(p.x+a.x)*.5,y:arm?1.29:1.4,z:(p.z+a.z)*.5}]
 }else impact=strike(q,b,r)
 if(!impact)return
 const [first,point]=impact
 const force=peak*(kind==='slide'?1.09:1)+Math.max(0,a.speed-4)*.28
 if(!q.late&&first==='shin'){clearPress(m);m.contactAfter=m.time+.8;return}
 const foul=arm||first==='shin'||shoulder&&force>4.7
 const fall=foul&&kind!=='pull'&&force+.45*m.wet+p.load>.9+2.15*p.skill
 const hit=record(m,a,p,kind,point,force,first,fall)
 const sign=q.side
 if(!shoulder)pose(p,kind==='pull'?'stretch':first==='ball'?'evade':'stumble',sign,clamp(.29+force*.095))
 recover(a,kind==='slide'?.95:.49);recover(p,fall?.4:.67)
 // Normal impulse decays under turf friction. Avoid a second hit on separation.
 const nx=(p.x-a.x)/r,nz=(p.z-a.z)/r,impulse=clamp(peak*.43,.65,3.4)
 a.impulse={x:-nx*impulse,z:-nz*impulse}
 p.impulse={x:nx*impulse,z:nz*impulse}
 if(foul){
 const reason=force>8?'violent':arm?kind:shoulder?'push':'trip'
 const rule=assess(m,a,p,false,{reason,force,point})
 if(rule){
 hit.foul=true;hit.level=rule.level
 if(fall)p.down=0
 m.incident(a,p,{...rule,hit})
 return true
 }
 }
 m.logCall('contact',a,point)
 const win=first==='ball'||shoulder&&a.skill-p.skill+.07*force-.08*a.load>.26
 if(win&&!m.runner){
 m.play(a)
 const len=dist(a,b)||1
 m.rollAway={x:(b.x-a.x)/len*2.6,z:(b.z-a.z)/len*2.6,left:.25}
 }else m.hold=Math.min(m.hold,m.runner?m.hold:.58)
 hit.won=win&&!m.runner
 return true
}
// Predict the intercept near the end of a contested lofted pass.
export function loft(m,f){
 if(f.shot||f.check||f.span<.7||m.time<(m.nextAir||0)||m.adv)return
 const q=f.target,a=m.near(1-q.team,q).find(o=>o.role!==1&&!o.fall)
 if(!a||dist(a,q)>Math.max(6,f.span*6))return
 f.air=a;f.span=Math.max(1.14,f.span*1.18)
 f.vy=4.905*f.span+1.77/f.span
 m.nextAir=m.time+13
}
export function contest(m,f,from,dt){
 const a=f.air,p=f.target,b=m.ball
 if(!a||f.span-f.age>.34)return
 const left=f.span-f.age
 let best,time=Infinity
 for(const c of [a,p]){
 if(left>.19||c.out||c.fall||dist(c,b)>5)continue
 c.jump=Math.max(.12,left+.19)
 c.yaw=Math.atan2(c.x-from.x,c.z-from.z)
 const y=1.655+Math.sin(Math.PI*c.jump/.38)*.31
 const head={x:c.x-.065*Math.sin(c.yaw),y,z:c.z-.065*Math.cos(c.yaw)}
 const u=sweep(from,b,{...head,y:y-.012},head,.253)
 if(u<time){time=u;best=c}
 }
 if(!best)return
 const rival=best===p?a:p
 pose(best,'header',side(best,rival),1);recover(best,.42)
 if(dist(rival,best)<1.2){pose(rival,'header',side(rival,best),.7);recover(rival,.4)}
 const point={x:from.x+(b.x-from.x)*time,y:from.y+(b.y-from.y)*time,z:from.z+(b.z-from.z)*time}
 Object.assign(b,point)
 record(m,best,rival,'header',point,dist(b,from)/dt,'ball')
 m.logCall('contact',best,point)
 m.play(best)
 const target=m.near(best.team,best).find(o=>o!==best&&o.role>1&&!o.fall)
 if(target){
 const span=clamp(dist(b,target)/12,.48,1.75)
 m.flight={x:b.x,z:b.z,tx:target.x,tz:target.z,age:0,target,span,vy:1.25,rebound:true}
 }
 return true
}
