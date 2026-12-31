import {post,account,booked} from './finance.js'
import {grade} from './profession.js'
export const sponsors=[
 ['نبض المسار','Pulse Route',0,30,65,65,3],
 ['قمّة النسيج','Summit Weave',1,35,70,85,4],
 ['مدار الحكم','Orbit Officials',2,43,73,110,3],
 ['منارة الرياضة','Beacon Sports',3,48,75,160,4],
 ['صدى الملاعب','Arena Echo',4,55,77,210,5]
]
export const brand=(i)=>sponsors[i][MableI18n.locale==='en'?1:0]
export function appeal(d){
 const recent=d.history.slice(-4)
 const avg=recent.reduce((v,r)=>v+r.rating,0)/Math.max(1,recent.length)
 const stars=d.history.filter(r=>r.star||r.awards?.length).length
 return {avg,stars,value:Math.min(100,Math.round(.4*d.rep+.35*avg+2*grade(d)+Math.min(10,stars*2)+.1*(d.trust??75)))}
}
export function partnerships(d){
 const a=d.partners??=[],n=d.history.length,{avg,stars,value}=appeal(d)
 for(const f of a)if(f.status==='offer'&&n>=f.until)f.status='expired'
 sponsors.forEach(([, ,g,rep,min,base,duration],i)=>{
 const last=a.filter(f=>f.i===i).at(-1)
 if(!n||grade(d)<g||d.rep<rep||avg<min||d.remedial>d.tests||i>=2&&!stars||i===4&&!d.history.some(r=>r.final||r.international||r.offer?.pressure>=3))return
 if(last&&(!last.closed&&last.status!=='expired'||n<(last.closed||last.until)+2))return
 if(a.filter(f=>f.status==='offer').length>=3)return
 a.push({id:a.length+1,i,status:'offer',start:n,until:n+2,duration,rate:base+5*Math.floor(value/12),min,history:[]})
 })
 return a
}
export function partnerAction(d,id,action){
 const a=partnerships(d),f=a.find(x=>x.id===id),n=d.history.length
 if(!f)return false
 const leverage=appeal(d).value+Math.min(12,Math.floor(d.xp/80))
 if(f.status==='offer'){
 if(action==='reject'){f.status='rejected';f.closed=n}
 else if(action==='accept'&&a.filter(x=>x.status==='active').length<2&&!(d.remedial>d.tests)){
 f.status='active';f.start=n;f.until=n+f.duration;f.fitness=d.fit;f.tests=d.tests
 }else if(action==='negotiate'&&!f.negotiated){
 f.negotiated=leverage>=51+f.i*4?'raised':'counter'
 f.rate+=f.negotiated==='raised'?25:10
 if(f.negotiated==='counter')f.min+=4
 }else return false
 }else if(f.status==='active'){
 if(action==='renew'&&f.until-n===1&&d.rep>=sponsors[f.i][3]&&appeal(d).avg>=f.min&&!(d.remedial>d.tests)){f.until+=f.duration;f.renewed=(f.renewed||0)+1}
 else if(action==='cancel'&&n>f.start){f.closed=n;f.status='ended'}
 else return false
 }else return false
 return true
}
function pay(d,f,r,entry,index){
 if(entry.paid)return
 if(post(d,'partner/'+f.id+'/'+index,'partner',f.rate,r.offer.i,index,r.season)){
 entry.paid=f.rate;r.sponsor=(r.sponsor||0)+f.rate;r.gross=(r.gross||0)+f.rate
 }
}
export function performance(d,r){
 const n=d.history.length
 for(const f of d.partners||[]){
 if(f.status!=='active'||f.history.some(e=>e.match===n))continue
 const ok=r.rating>=f.min&&!(d.remedial>d.tests)
 const duty=[d.fit>=45||d.tests>f.tests,r.prep?.rating===100,r.cooperation>=60,r.offer.pressure>=3||r.final,false][f.i]
 const entry={match:n,eligible:ok,paid:0};f.history.push(entry)
 if(ok&&duty)pay(d,f,r,entry,n)
 if(n+1>=f.until){f.closed=n+1;f.status='completed'}
 }
}
export function pressPay(d,r){
 const n=d.history.indexOf(r)
 if(n<0||r.reply!=='speakGood')return
 for(const f of d.partners||[]){
 const e=f.history.find(x=>x.match===n)
 if(e?.eligible&&f.i===4)pay(d,f,r,e,n)
 }
}
export const unlock=(d,i)=>d.partners?.some(f=>f.i===i&&f.status==='active')
const cities=[
 ['القاهرة','Cairo','مصر','Egypt',0],['السويس','Suez','مصر','Egypt',135],['طنطا','Tanta','مصر','Egypt',95],['الإسكندرية','Alexandria','مصر','Egypt',220],['المنصورة','Mansoura','مصر','Egypt',135],
 ['لندن','London','إنجلترا','England',3500],['مدريد','Madrid','إسبانيا','Spain',3300],['ميلانو','Milan','إيطاليا','Italy',2600],['ميونخ','Munich','ألمانيا','Germany',2650],['باريس','Paris','فرنسا','France',3200],['أكرا','Accra','غانا','Ghana',4200],['تونس','Tunis','تونس','Tunisia',2100],['لشبونة','Lisbon','البرتغال','Portugal',3800],['روما','Rome','إيطاليا','Italy',2200],['الرباط','Rabat','المغرب','Morocco',3570],['داكار','Dakar','السنغال','Senegal',5300],['الدوحة','Doha','قطر','Qatar',2000]]
export const destinations=o=>o.i===0&&o.fixture.endsWith('-1')?cities[2]:o.i===0&&o.fixture.endsWith('-2')?cities[3]:cities[o.i]
export function trip(d,o){
 const city=destinations(o)
 if(!city[4])return null
 const trips=d.journeys??={}
 let j=trips[o.fixture]
 if(!j)j=trips[o.fixture]={fixture:o.fixture,i:o.i,city,away:o.i>=5,state:'plan',event:(o.i+d.history.length*3)%10,route:o.i>=5?3:0,hotel:0,attempt:0,cost:0}
 if(!j.done){j.date=o.date;j.title=o.title;j.venue=o.venue;j.included=booked(d,o)}
 return j
}
export function itinerary(j){
 const dist=j.city[4],time=[4,3,2,3+Math.ceil(dist/750)][j.route]
 const cost=j.included?0:[0,65,105,0][j.route]
 const stay=j.included?0:[0,85,180][j.hotel]
 const early=j.early?2:0
 const dep=j.date-(time+6+(j.hotel?10:0)+early)*3600000
 const arrival=dep+(time+(j.solved?([1,2,1,0,0,-1,1][j.event]||0):0))*3600000
 return {time,cost,stay,dep,arrival,comfort:[1,2,3,2][j.route]+j.hotel}
}
export function journeyAction(d,o,action){
 const j=trip(d,o);if(!j||j.done)return false
 const p=itinerary(j),w=account(d),key='journey/'+j.fixture+'/'+j.attempt+'/'
 if(j.state==='plan'){
 if(action==='book'){
 if(p.cost+p.stay>d.balance)return false
 if(p.cost)post(d,key+'ride','ride',-p.cost,o.i)
 if(p.stay)post(d,key+'stay','stay',-p.stay,o.i)
 j.cost=p.cost+p.stay;j.state='reserved'
 }else if(/^route[0-2]$/.test(action)&&!j.away)j.route=+action.at(-1)
 else if(/^hotel[0-2]$/.test(action)&&!j.included)j.hotel=+action.at(-1)
 else return false
 }else if(j.state==='reserved'){
 if(action==='cancel'){
 if(j.cost)post(d,key+'refund','refund',j.cost,o.i)
 j.state='cancelled';j.cost=0;j.attempt++
 }else if(action==='depart')j.state='road'
 else return false
 }else if(j.state==='cancelled'&&action==='rebook'){j.state='plan';j.event=7}
 else if(j.state==='road'&&action==='solve'&&j.event<=6&&!j.solved){
 j.solved=true
 if(j.event===4)j.alternate=true
 if(j.event===3)j.replaced=true
 if([0,1,2,6].includes(j.event))j.early=true
 }else if(j.state==='road'&&action==='arrive'&&(j.solved||j.event>6))j.state='arrived'
 else if(j.state==='arrived'&&!j.ready){
 if(['review','food','rest'].includes(action))j[action]=true
 else if(action==='ready'&&j.review){
 j.ready=true
 j.fitness=(j.included?6:p.comfort-2)+(j.rest?2:-2)+(j.food?1:-1)
 j.focus=(j.rest?1:-1)+(j.hotel===2?1:0)
 }else return false
 }else return false
 return true
}
