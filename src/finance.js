// All book entries are integer Egyptian pounds. Rates are fixed game rules.
export const currency=i=>i===5?'GBP':i>=6&&i<=9||i===12||i===13?'EUR':i>=10?'USD':'EGP'
const rates={EGP:1,USD:50,EUR:50,GBP:100}
export const seasonOf=d=>Math.floor(d.history.length/6)+1
const whole=n=>Number.isSafeInteger(n)&&n>=0
export function validateAccount(d){
 if(!whole(d.balance??0))throw Error('balance')
 if(!d.wallet)return
 const w=d.wallet,ids=new Set()
 if(!Array.isArray(w.rows)||!w.purchases||!w.deals||!whole(w.opening))throw Error('wallet')
 let amount=w.opening
 for(const row of w.rows){
 if(!row.id||ids.has(row.id)||!Number.isSafeInteger(row.value)||!whole(row.season)||!Number.isFinite(row.at)||typeof row.kind!=='string')throw Error('entry')
 ids.add(row.id);amount+=row.value
 }
 if(amount!==d.balance)throw Error('sum')
 for(const [key,value] of Object.entries(w.purchases)){
 if(!whole(value)||value>(key.startsWith('trip/')?1:products[key]?.[1]??0))throw Error('purchase')
 }
 for(const v of Object.values(w.deals)){
 if(!whole(v.left)||v.left>3||!whole(v.pay)||v.pay>245||![70,80].includes(v.target))throw Error('deal')
 }
 for(const r of d.history){
 if(r.fixture&&!ids.has('match/'+r.fixture+'/base'))throw Error('missing payment')
 }
}
export function account(d){
 if(d.wallet)return d.wallet
 const balance=d.balance??0
 const w=d.wallet={opening:balance,rows:[],deals:{},purchases:{}}
 d.balance=balance
 // Import old income only if the old statement reconciles. Otherwise preserve the entire opening balance.
 const rows=[]
 d.history.forEach((r,n)=>{
 if(r.friendly)return
 const paid=(r.base||0)+(r.bonus||0)+(r.sponsor||0)
 const fine=(r.files||[]).reduce((s,f)=>s+(f.fine||0),0)
 for(const [kind,value] of [['prior',paid],['fine',-fine]])if(value&&Number.isSafeInteger(value))rows.push({id:'old/'+n+'/'+kind,kind,value,at:r.date||0,season:1+Math.floor(n/6),competition:r.offer?.i??0,match:n})
 })
 const net=rows.reduce((s,x)=>s+x.value,0)
 if(net<=balance){w.rows=rows;w.opening=balance-net}
 return w
}
export function post(d,id,kind,value,competition,match=null,season=seasonOf(d)){
 const w=account(d)
 if(!Number.isSafeInteger(value)||value===0||value+d.balance<0||w.rows.some(row=>row.id===id))return false
 w.rows.push({id,kind,value,competition,match,season,at:Date.now()})
 d.balance+=value
 return true
}
export function totals(d){
 const {rows,opening}=account(d),years=new Map()
 let income=0,spent=0
 for(const row of rows){
 const key=row.season
 if(!years.has(key))years.set(key,{season:key,income:0,spent:0})
 const y=years.get(key)
 if(row.value>0&&row.kind!=='refund'){income+=row.value;y.income+=row.value}
 else{spent-=row.value;y.spent-=row.value}
 }
 return {opening,income,spent,net:income-spent,years:[...years.values()].sort((a,b)=>b.season-a.season)}
}
export function quote(d,o,g){
 const deal=account(d).deals[o.i]
 const last=d.history.slice(-3)
 const average=last.reduce((a,r)=>a+r.rating,0)/Math.max(1,last.length)
 const elite=d.rep>=40&&average>=78&&last.length>=2
 const canSign=d.rep>=30&&average>=65&&last.length>0
 const base=200+100*g,stakes=o.pressure*45,final=o.final?300:0,international=o.i>=14?130:o.i>=10?80:0
 return {base,stakes,final,international,guaranteed:base+stakes+final+international,canSign,elite,deal:deal?.left?deal:null}
}
export function settle(d,r,g,score){
 const o=r.offer,number=d.history.length,w=account(d)
 const id='match/'+o.fixture+'/'
 if(w.rows.some(row=>row.id===id+'base'))return false
 const {base,stakes,final,international,deal}=quote(d,o,g)
 const reward={base,stakes,final,international,performance:r.rating>=80?150:0,
 discipline:r.rating>=70&&r.accuracy>=85&&r.management>=75&&!r.log.some(e=>e.key==='managed38'&&e.ok===false)?60:0,
 tight:Math.abs(score[0]-score[1])<=1&&r.rating>=75?50:0,
 promotion:r.promoted?160:0,award:Math.min(3,r.awards.length)*70,
 sponsor:d.sponsor&&r.rating>=75?120:0,contract:deal&&r.rating>=deal.target?deal.pay:0}
 if(deal)deal.left--
 let gross=0
 for(const [kind,value] of Object.entries(reward))if(value&&post(d,id+kind,kind,value,o.i,number))gross+=value
 Object.assign(r,{base,bonus:gross-base-reward.sponsor,sponsor:reward.sponsor,gross,season:seasonOf(d),fixture:o.fixture})
 return true
}
export function discipline(d,r,f,refund=false){
 const n=d.history.indexOf(r),j=r.files?.indexOf(f)??-1
 const key=(r.fixture??('old'+n))+'/'+(j>=0?j:f.i)
 const amount=refund?f.fine:Math.min(50,d.balance||0,Math.max(0,(r.bonus||0)-(r.files||[]).reduce((s,a)=>s+(a.fine||0),0)))
 if(!amount)return 0
 const kind=refund?'refund':'fine'
 return post(d,kind+'/'+key,kind,refund?amount:-amount,r.offer?.i||0,n>=0?n:null)?amount:0
}
export const products={
 fitness:[130,5],course:[175,3],radio:[210,3],control:[225,3],
 uniform:[320,1],boots:[245,1],whistle:[115,1],travel:[90,1]
}
export function price(d,o,key){
 if(!Object.hasOwn(products,key))return null
 const p=account(d).purchases,[base,limit]=products[key],sku=key==='travel'?'trip/'+o.fixture:key
 const count=p[sku]||0,cost=key==='travel'?base+o.pressure*20:base+count*60
 return {sku,count,cost,limit,full:key==='travel'&&['reserved','road','arrived'].includes(d.journeys?.[o.fixture]?.state)||count>=limit||key==='fitness'&&d.fit>=100}
}
export function transact(c,key,g){
 const d=c.d,o=c.assignment,w=account(d)
 const before=JSON.stringify({balance:d.balance,wallet:w,kit:d.kit??null,fit:d.fit,xp:d.xp})
 if(key==='sign'){
 const q=quote(d,o,g)
 if(!q.canSign||q.deal||c.blocked)return 'locked'
 w.deals[o.i]={left:3,pay:(q.elite?140:75)+g*15,target:q.elite?80:70}
 }else{
 const item=price(d,o,key)
 if(!item||item.full)return 'owned'
 if(!post(d,'buy/'+item.sku+'/'+item.count,key,-item.cost,o.i))return 'poor'
 w.purchases[item.sku]=item.count+1
 if(key==='fitness')d.fit=Math.min(100,d.fit+5)
 if(key==='course')d.xp+=12
 if(['uniform','boots','whistle'].includes(key)){
 const kit=d.kit??={number:1,hair:0,color:0}
 kit[key==='uniform'?'color':key]=key==='whistle'?3:4
 }
 }
 c.save()
 if(!c.local&&!(c.protected&&c.snapshot===undefined)){
 Object.assign(d,JSON.parse(before))
 return 'unsaved'
 }
 return key==='sign'?'signed':'paid'
}
export function booked(d,o){return !!d.wallet?.purchases['trip/'+o.fixture]}
export function money(value,code='EGP'){
 const en=MableI18n.locale==='en'
 return new Intl.NumberFormat(en?'en-GB':'ar-EG',{style:'currency',currency:code,maximumFractionDigits:code==='EGP'?0:2,minimumFractionDigits:code==='EGP'?0:2}).format(value/rates[code])
}
