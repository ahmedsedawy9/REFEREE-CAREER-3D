// The review buffer contains copies only. Never rewind the simulation clock.
export function capture(m){
 return {time:m.time,ball:{...m.ball},all:m.all.map(({x,z,yaw,speed,duel,down,fall,kick,strike,reach,celebrate,jump,protest,out,phase,weight,n,signal,board,sign,card})=>({x,z,yaw,speed,duel,down,fall,kick,strike,reach,celebrate,jump,protest,out,phase,weight,n,signal,board,sign,card}))}
}
export class Film{
 constructor(){this.frames=[]}
 record(m){
 if(m.mode!=='live'||this.frames.at(-1)?.time>m.time-1/25)return
 // Reuse expired snapshots only when no review clip still refers to them.
 const slot=this.frames.length>=215?this.frames.shift():null
 if(!slot||this.clip?.includes(slot)||slot.all.length!==m.all.length){
  this.frames.push(capture(m));return
 }
 slot.time=m.time;slot.ball={...m.ball}
 for(let i=0;i<m.all.length;i++){
  const p=m.all[i],a=slot.all[i]
  a.x=p.x;a.z=p.z;a.yaw=p.yaw;a.speed=p.speed;a.duel=p.duel;a.down=p.down
  a.fall=p.fall;a.kick=p.kick;a.strike=p.strike;a.reach=p.reach;a.celebrate=p.celebrate;a.jump=p.jump
  a.protest=p.protest;a.out=p.out;a.phase=p.phase;a.weight=p.weight;a.n=p.n
  a.signal=p.signal;a.board=p.board;a.sign=p.sign;a.card=p.card
 }
 this.frames.push(slot)
 }
 open(m){
 const incident=m.info, key=incident?.frame
 this.index=Math.max(0,m.all.indexOf(incident?.offender||m.target));this.start=0;this.end=null
 this.hit=incident?.hit;this.line=incident?.line
 this.clip=this.frames.filter(f=>f.time>=(key?.time??m.time)-2.5&&f.time<=(key?.time??m.time)+2.3)
 if(key)this.clip.push(key)
 if((this.clip.at(-1)?.time??0)<m.time&&(!key||m.time-key.time<2.3))this.clip.push(capture(m))
 this.clip.sort((a,b)=>a.time-b.time)
 this.mark=key?this.clip.indexOf(key):this.clip.length-1
 this.angle=this.hit?2:this.line?0:incident?.goal?4:3
 this.cursor=this.line?this.mark:0;this.running=!this.line;this.slow=!!this.hit
 }
 advance(dt){
 if(this.running){
 const last=this.end??this.clip.length-1
 let amount=dt*(this.slow?(this.hit&&Math.abs(this.clip[Math.floor(this.cursor)].time-this.hit.time)>.48?.9:.24):1)
 while(amount>0&&this.cursor<last){
 const i=Math.floor(this.cursor),span=Math.max(.033,Math.min(.23,this.clip[i+1].time-this.clip[i].time))
 const left=(i+1-this.cursor)*span
 if(amount<left){this.cursor+=amount/span;break}
 this.cursor=i+1;amount-=left
 }
 if(this.cursor>=last){if(document.getElementById('repeat65')?.checked&&last>(this.start||0))this.cursor=this.start||0;else this.running=false}
 }
 const i=Math.floor(this.cursor),u=this.cursor-i,a=this.clip[i],b=this.clip[i+1]
 if(!u||!b||b.time-a.time>.3)return a
 // Interpolate copies only. Do not blend cuts, substitutions or restarts.
 const lerp=(x,y)=>x+u*(y-x)
 const pos=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.z-q.z)<8?{...p,x:lerp(p.x,q.x),z:lerp(p.z,q.z)}:p
 const angle=(x,y)=>x+u*Math.atan2(Math.sin(y-x),Math.cos(y-x))
 const ball=pos(a.ball,b.ball)
 return {time:lerp(a.time,b.time),ball:{...ball,y:lerp(a.ball.y,b.ball.y)},all:a.all.map((p,j)=>{
 const q=b.all[j]
 if(!q||p.n!==q.n||p.out||q.out)return p
 const duel=p.duel&&p.duel.type===q.duel?.type?{...p.duel,value:lerp(p.duel.value,q.duel.value),len:lerp(p.duel.len,q.duel.len)}:p.duel
 return {...pos(p,q),duel,down:p.down==null?q.down:lerp(p.down,q.down??p.down),jump:lerp(p.jump||0,q.jump||0),yaw:angle(p.yaw,q.yaw),phase:angle(p.phase||0,q.phase||0),weight:lerp(p.weight||0,q.weight||0)}
 })}
 }
}

// Recompute the second-last opponent at release, never at the later whistle.
export function verifiedPass(m,e){
 const l=e?.line,f=e?.frame,p=e?.offender
 if(!l||!p||!f?.all||!f.ball||![-1,1].includes(l.d)||l.d!==(p.team?1:-1)||
  ![l.attack,l.pass,l.defZ,l.z,f.ball.z].every(Number.isFinite)||l.pass!==f.time)return false
 const a=f.all[m.all.indexOf(p)]
 if(!a||a.out||a.n!==p.n||a.z!==l.attack)return false
 const opponents=m.players.filter(v=>v.team!==p.team).map(v=>f.all[m.all.indexOf(v)])
 if(opponents.some(v=>!v||!Number.isFinite(v.z)))return false
 const b=opponents.filter(v=>!v.out).sort((x,y)=>l.d*(y.z-x.z))[1]
 if(!b||b.z!==l.defZ||!opponents.some(v=>!v.out&&v.z===b.z&&v.n===l.defender))return false
 return l.z===l.d*Math.max(0,f.ball.z*l.d,b.z*l.d)&&e.offside===((a.z-l.z)*l.d>0)
}
export function ruling(m){
 const e=m.info
 if(m.askRetake)return 'retake58'
 if(e?.goal)return m.flag?'cancelGoal':'acceptGoal'
 if(e?.line)return verifiedPass(m,e)?m.flag?'flag':'onside':'unknown'
 return m.foul?(m.penalty?'penalty':'free')+['','+yellowCard','+redCard'][m.shown]:'continue'
}
export function dossier(m,clean){
 const e=m.info,identity=!clean&&!e.goal&&!e.line&&m.target!==e.offender
 const decision=e.line?!verifiedPass(m,e)?'unknown':e.offside?'flag':'onside':
 e.goal?e.repeat?'retake58':e.valid?'acceptGoal':'cancelGoal':clean?'continue':
 (e.penalty?'penalty':'free')+['','+yellowCard','+redCard'][e.level]
 const prior=[]
 if(e.goal)for(let i=m.log.length-1;i>=0;i--){
  const row=m.log[i]
  if(row.t<m.time-12||['kickoff','throwIn'].includes(row.key)||row.key==='resume'&&m.log[i-1]?.key!=='onside')break
  if(row.member==null&&['contact','advantage','onside','missedFoul','continue'].includes(row.key))prior.unshift([row.t,row.key,row.num,i])
 }
 const who=p=>p?[p.team,p.n]:null
 return {type:identity?'identity':e.goal?'goal':e.line?'pass':clean?'contact':e.penalty?'penalty':e.level===2||m.shown===2?'redCard':'foul',
 event:e.frame?.time??e.stamp??m.time,initial:m.foul||m.shown?ruling(m):'pending',target:who(m.target),actor:who(e.offender),
 advice:decision,seconds:0,prior,priorOffside:e.priorOffside}
}
export function reviewText(r,brief=false){
 if(!r)return ''
 const ar=MableI18n.locale!=='en',l=(a,b)=>ar?a:b
 const labels={pending:l('قيد التحقق','Pending'),identity:l('هوية اللاعب','Player identity'),pass:l('موقف التسلل','Offside check'),goal:l('مراجعة هدف','Goal check'),unknown:l('أدلة غير كافية','Insufficient evidence'),contact:l('التحام','Contact')}
 const text=k=>k.split('+').map(s=>labels[s]||MableI18n.t(s)).join(' + ')
 const who=p=>p?' '+MableI18n.t(p[0]?'redTeam':'blueTeam')+' #'+p[1]:''
 const time=s=>'⁦'+Math.floor(s/60)+':'+(s%60).toFixed(2).padStart(5,'0')+'⁩'
 const advice='VAR • '+text(r.advice)+(r.type==='identity'?who(r.actor):'')
 if(brief)return advice
 const lines=[text(r.type)+'  '+time(r.event),l('الأولي • ','Initial • ')+text(r.initial)+who(r.target),advice]
 if(r.priorOffside)lines.push(l('تسلل سابق في الهجمة','Prior offside in attack'))
 for(const [s,key,n] of r.prior)lines.push(time(s)+' '+text(key)+(n?' #'+n:''))
 if(r.final)lines.push(l('النهائي • ','Final • ')+text(r.final)+who(r.selected),
 r.advice==='unknown'?text('unknown'):r.agreed?l('وافق التوصية','Agreed with VAR'):l('خالف التوصية','Overruled VAR'))
 lines.push(l('مدة المراجعة ','Review time ')+r.seconds.toFixed(1)+l(' ث',' s'))
 return lines.join('  ·  ')
}
