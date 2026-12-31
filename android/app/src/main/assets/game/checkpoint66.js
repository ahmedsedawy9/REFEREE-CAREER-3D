// Store the actors once. Passes, player roles and the referee all reference the same instances.
import {Observer} from './analysis.js'
const omit=new Set(['observer','all','heat','info','target','report','transmitting','alert','notice'])
export function checkpoint(c,m){
 if(m.mode!=='live'||!m.prep?.offer||!m.observer||m.event||m.process||m.safety?.active||m.adv||m.setPiece||m.penRun||m.credited)return
 const prev=c.d.live66
 if(prev?.fixture===m.prep.offer.fixture&&Math.abs(prev.time-m.time)<.1)return
 const ids=new Map(m.all.map((a,i)=>[a,i]))
 const state=Object.fromEntries(Object.entries(m).filter(([k,v])=>!omit.has(k)&&typeof v!=='function'))
 const {m:_,...watch}=m.observer
 try{
 const raw=JSON.stringify(state,(k,v)=>ids.has(v)?{actor66:ids.get(v)}:v)
 const actors=m.all.map(a=>({...a,comms:false}))
 c.d.live66={fixture:m.prep.offer.fixture,time:m.time,actors:JSON.parse(JSON.stringify(actors,(k,v)=>ids.has(v)?{actor66:ids.get(v)}:v)),raw,heat:Array.from(m.heat),watch:JSON.parse(JSON.stringify(watch))}
 c.save()
 if(!c.local){c.d.live66=prev;c.save()}
 }catch{c.d.live66=prev}
}
export function restore(m,s){
 const unpack=(k,v)=>v&&Number.isInteger(v.actor66)?m.all[v.actor66]:v
 const actors=JSON.parse(JSON.stringify(s.actors),unpack)
 const state=JSON.parse(s.raw,unpack)
 if(!state.owner||state.prep?.offer?.fixture!==s.fixture||actors.length!==m.all.length||state.mode!=='live')throw Error()
 actors.forEach((a,i)=>Object.assign(m.all[i],a))
 for(const [k,v] of Object.entries(state))if(!['__proto__','constructor','prototype'].includes(k)&&typeof m[k]!=='function')m[k]=v
 m.heat.set(s.heat);m.observer=Object.assign(new Observer(m),structuredClone(s.watch))
}
