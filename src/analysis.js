import {capture} from './replay.js'
const cap=n=>Math.min(100,Math.max(0,Math.round(n)))
export const axes=['accuracy','foulQuality','cardQuality','controlScore','positionScore','fitnessScore','teamScore','clockScore']
const signed=(u)=>u>127?u-256:u
// Keyframes are numerical simulation states. Store positions at centimetre resolution.
function pack(f){
 const data=new Uint8Array(f.all.length*9+6),v=new DataView(data.buffer)
 v.setInt16(0,Math.round(f.ball.x*100));v.setInt16(2,Math.round(f.ball.z*100));v.setUint16(4,Math.round(f.ball.y*1000))
 f.all.forEach((p,i)=>{
 const j=6+i*9
 v.setInt16(j,Math.round(p.x*100));v.setInt16(j+2,Math.round(p.z*100))
 data[j+4]=Math.round(p.yaw*40);data[j+5]=Math.round((p.phase||0)*128/Math.PI)
 data[j+6]=Math.round((p.weight||0)*255);data[j+7]=p.n
 data[j+8]=(p.out?1:0)|(p.fall?2:0)|(p.kick?4:0)|(p.protest?8:0)|((p.signal||0)<<4)|((p.card||0)<<6)
 })
 const row=[Math.round(f.time*1000),btoa(String.fromCharCode(...data))]
 f.all.forEach((p,i)=>{if(p.duel||p.jump||p.down!=null)row.push([i,p.duel,p.jump,p.down])})
 return row
}
function unpack([ms,src,...poses]){
 const a=Uint8Array.from(atob(src),c=>c.charCodeAt(0)),v=new DataView(a.buffer),all=[]
 for(let j=6;j<a.length;j+=9){
 let flags=a[j+8]
 all.push({x:v.getInt16(j)/100,z:v.getInt16(j+2)/100,yaw:signed(a[j+4])/40,phase:a[j+5]*Math.PI/128,weight:a[j+6]/255,n:signed(a[j+7]),out:flags&1,fall:flags&2,kick:flags&4?.16:0,protest:flags&8,signal:(flags>>4)&3,card:flags>>6})
 }
 for(const [i,duel,jump,down] of poses)Object.assign(all[i],{duel,jump,down})
 return {time:ms/1000,ball:{x:v.getInt16(0)/100,y:v.getUint16(4)/1000,z:v.getInt16(2)/100},all}
}
export class Observer{
 constructor(m){
 this.m=m;this.frames=[];this.last=-1;this.samples=0;this.quality=0;this.time=0;this.counter=0
 m.observe=entry=>this.record(entry)
 }
 tick(){
 const m=this.m
 if(m.time-this.last<.16||m.mode!=='live')return
 this.last=m.time
 const distance=Math.hypot(m.ref.x-m.ball.x,m.ref.z-m.ball.z)
 this.quality+=m.guide?.quality??cap(100-Math.max(0,Math.abs(distance-11)-5)*3);this.samples++
 this.frames.push(pack(capture(m)))
 }
 record(e){
 const m=this.m,incident=m.event||m.info
 const p=incident?.offender||m.players.find(x=>x.n===e.num&&x.team===e.team)||m.ref
 e.idx=m.all.indexOf(p);e.loc=Math.round(Math.hypot(m.ref.x-e.x,m.ref.z-e.z))
 if(incident?.hit)e.hit=incident.hit
 if(e.key==='contact'&&m.lastDuel){e.hit=m.lastDuel;e.idx=e.hit.i}
 if(incident?.line)e.line=incident.line
 if(incident?.goal){e.goal=true;e.valid=incident.valid}
 if(incident?.victim){e.expected=incident.level;e.injury=!!incident.injury;e.actor=incident.offender.n;e.actorSide=incident.offender.team}
 if(e.key==='reaction')e.delay=Number(m.responseTime.toFixed(2))
 if(e.key==='blow')this.counter++
 e.sequence=this.counter
 if(incident?.frame&&incident._mark==null){
 incident._mark=this.frames.length
 this.frames.push(pack(incident.frame))
 }
 e.mark=incident?._mark??this.frames.length
 e.frame=this.frames.length
 this.frames.push(pack(capture(m)))
 }
 finish(){
 const frames=this.frames,m=this.m
 const keep=new Set()
 for(let e of m.log){
 for(const id of [e.mark,e.frame]){
 if(id==null||!frames[id])continue
 keep.add(id)
 const time=frames[id][0]
 for(let j=id-1;j>=0&&j>=id-60;j--)if(frames[j][0]>=time-2100&&frames[j][0]<=time)keep.add(j)
 }
 }
 const ids=[...keep].sort((a,b)=>a-b),mapping=new Map(ids.map((id,j)=>[id,j]))
 for(let e of m.log){e.frame=mapping.get(e.frame);e.mark=mapping.get(e.mark)}
 return ids.map(i=>frames[i])
 }
}
export function playback(r,e){
 if(e.take?.frames?.length)return {clip:e.take.frames.map(unpack),mark:e.take.mark,index:e.take.index,hit:e.hit,line:e.line,goal:e.goal}
 const refs=r.frames,mark=refs[e.mark],end=refs[e.frame]
 if(!mark||!end)return null
 const keys=refs.filter(f=>f[0]>=mark[0]-2100&&f[0]<=mark[0]+480&&f[0]<=end[0])
 if(!keys.includes(end)&&!e.line)keys.push(end)
 keys.sort((a,b)=>a[0]-b[0])
 const clip=keys.map(unpack)
 return {clip,hit:e.hit,mark:keys.indexOf(mark),index:e.idx,line:e.line,goal:e.goal}
}
export function compile(m,fitness,management,cooperation){
 const logs=m.log,rows=logs.filter(e=>e.member==null)
 const count=(...keys)=>rows.filter(e=>keys.includes(e.key)).length
 const judged=rows.filter(e=>['advDone','missedFoul','flag','onside','acceptGoal','cancelGoal','kind0','kind1','kind2','continue','throwIn','reverseThrow'].includes(e.key)&&e.ok!=null)
 const fouls=judged.filter(e=>['kind0','kind1','kind2','continue','missedFoul'].includes(e.key))
 const cards=rows.filter(e=>['second','redCard','yellowCard'].includes(e.key))
 const wrongCard=cards.filter(e=>e.expected!==(e.key==='redCard'?2:1)||e.num!==e.actor||e.team!==e.actorSide).length
 const omitted=fouls.filter(e=>e.expected>0&&!cards.some(c=>c.sequence===e.sequence&&c.actor===e.actor)).length
 const errors=fouls.filter(e=>e.key==='missedFoul'||e.key==='continue'&&e.expected!=null||e.key.startsWith('kind')&&(e.expected!==Number(e.key.slice(-1))||e.num!==e.actor||e.team!==e.actorSide)).length
 const timing=count('missedFoul')+rows.filter(e=>e.key==='reaction'&&!e.ok).length
 const accuracy=cap(100*m.good/Math.max(1,m.total))
 const values=[accuracy,cap(100-100*errors/Math.max(1,fouls.length)),cap(100-100*(wrongCard+omitted)/Math.max(1,cards.length+omitted)),cap(management-5*Math.max(0,logs.filter(e=>e.key==='benchProtest').length-count('benchWarning','benchDismiss','coachY','coachR'))),cap((m.observer?.quality||0)/Math.max(1,m.observer?.samples||0)),fitness,cooperation,cap(100-100*timing/Math.max(1,count('reaction','missedFoul')))]
 const byTeam=[0,1].map(i=>[rows.filter(e=>e.team===i&&['yellowCard','second'].includes(e.key)).length,rows.filter(e=>e.team===i&&['redCard','second'].includes(e.key)).length])
 const stats={foul:count('free','penalty'),yellow:count('yellowCard','second','coachY'),red:count('redCard','second','coachR'),flag:count('flag'),penalty:count('penalty'),review:count('review'),acceptGoal:m.score[0]+m.score[1],cancelGoal:count('cancelGoal')+rows.filter(e=>e.key==='acceptGoal'&&e.valid===false).length,injuries:m.injuries||0,substitution:count('substitution'),stoppages:count('blow'),medical:count('medIn'),medSeconds:Math.round(m.medSeconds||0),fieldSeconds:Math.round(m.fieldSeconds||0)}
 const histogram=Array(6).fill(0)
 rows.filter(e=>['free','penalty'].includes(e.key)).forEach(e=>histogram[Math.min(5,Math.floor(e.t/30))]++)
 const halves=[0,1].map(i=>{let h=judged.filter(e=>Number(e.t>=(m.halfLength||90))===i);return [h.filter(e=>e.ok).length,h.length]})
 return {values,byTeam,stats,histogram,halves,heat:Array.from(m.heat,v=>Math.round(v*10)),distance:Math.round(m.travel),duration:Math.round(m.time),added:Math.max(0,Math.round(m.time-2*(m.halfLength||90))),correct:m.good,total:m.total,frames:m.observer?.finish()||[],prep:m.prep}
}

// Retain a bounded set of the reviewed frames, including the exact mark and cuts.
export function retainReview(entry,film){
 const last=film.end??film.clip.length-1
 const keys=new Set([film.start,film.mark,last])
 for(let i=1;i<24;i++)keys.add(Math.round(film.start+(last-film.start)*i/24))
 const list=[...keys].sort((a,b)=>a-b)
 entry.take={mark:list.indexOf(film.mark),index:film.index,frames:list.map(i=>pack(film.clip[i]))}
}
