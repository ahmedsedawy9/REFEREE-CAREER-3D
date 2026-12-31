import {reviewText} from './replay.js'
import {partnerships,performance as partnerPerformance,brand} from './season.js'
import {validateAccount,account,settle} from './finance.js'
import {grade,ranks,needed,qualified,promote,investigate} from './profession.js'
import {compile} from './analysis.js'
import {competitions as list,officials,season,roundResult,table} from './competitions.js'
const capScore=x=>Math.max(0,Math.min(100,Math.round(x)))
const key='rc3d-2',t=(k,v)=>MableI18n.t(k,v),$=id=>document.getElementById(id)
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const initial=()=>({v:2,name:'',nation:'',age:24,photo:'',xp:0,rep:25,fit:40,tests:0,rank:0,history:[],seasons:{},edit:{},active:0})
export function crewTable(staff,crew){
 if(!staff)return ''
 return '<details class="staffStats" open><summary>'+t('crewStats')+'</summary><table><tr>'+['position','calls','accurate','wrongCount','responded'].map(k=>'<th>'+t(k)+'</th>').join('')+'</tr>'+staff.map((a,i)=>'<tr><td>'+t('role'+i)+'<br><small>'+safe(crew[i])+'</small></td><td>'+a.calls+'</td><td>'+a.right+'</td><td>'+(a.calls-a.right)+'</td><td>'+a.replies+'</td></tr>').join('')+'</table></details>'
}
export function logs(log){
 return [...log].reverse().map(e=>'<div class="log"><time dir="ltr">'+String(Math.floor(e.t/60)).padStart(2,'0')+':'+String(e.t%60).padStart(2,'0')+'</time><b>'+(e.member!=null?t('role'+e.member)+' • ':'')+safe(t(e.key))+(e.varRecord?'<br>'+safe(reviewText(e.varRecord)):e.board?' '+safe(e.board):'')+(e.num?' • '+t(e.team?'redTeam':'blueTeam')+' '+e.num:'')+'</b><small dir="ltr">'+e.x+', '+e.z+' '+t('metre')+' '+(e.ok==null?'':e.ok?'✓':'✕')+'</small></div>').join('')
}
export class Career{
 constructor(){
 this.d=initial()
 this.slot=key
 try{
 const selected=localStorage.getItem('rc-active91')
 if(/^rc3d-2-[0-9]+$/.test(selected)&&localStorage.getItem(selected)!==null)this.slot=selected
 this.snapshot=localStorage.getItem(this.slot)
 if(this.snapshot)this.load(this.snapshot)
 }catch{this.protected=true}
 this.selected=this.d.active;this.save()
 }
 load(raw){
 const d=JSON.parse(raw)
 if(d.v!==2||!list[d.active]||![d.rank,d.xp,d.rep,d.fit,d.tests,d.age].every(v=>Number.isInteger(v)&&v>=0)||d.rank>5||!Array.isArray(d.history)||!d.seasons||!d.edit||typeof d.name!=='string'||typeof d.nation!=='string'||typeof d.photo!=='string'||(d.photo&&!d.photo.startsWith('data:image/jpeg;base64,')))throw Error()
 const club=i=>Number.isInteger(i)&&i>=0&&i<4
 const pair=p=>Array.isArray(p)&&p.length===2&&p.every(club)&&p[0]!==p[1]
 if(!Number.isInteger(d.active)||typeof d.seasons!=='object'||Array.isArray(d.seasons)||typeof d.edit!=='object'||Array.isArray(d.edit))throw Error()
 for(let [id,o] of Object.entries(d.seasons)){
 if(!Object.hasOwn(list,id)||!Array.isArray(o.bracket)||!o.bracket.length||o.bracket.length>3||
 !o.bracket.every(round=>Array.isArray(round)&&round.length&&round.every(pair))||
 !Array.isArray(o.results)||!o.results.every(r=>club(r.h)&&club(r.a))||
 !Number.isInteger(o.round)||o.round<0||o.round>o.bracket.length)throw Error()
 }
 for(const edit of Object.values(d.edit))if(!Array.isArray(edit.names)||edit.names.length!==4||!edit.names.every(x=>typeof x==='string'))throw Error()
 for(const report of d.history)if(!report||typeof report!=='object'||(report.log&&!Array.isArray(report.log)))throw Error()
 validateAccount(d);account(d);this.d=d;this.selected=d.active
 }
 otherCareers(){
 const result=[]
 try{
 for(let i=0;i<localStorage.length;i++){
 const slot=localStorage.key(i)
 if(slot===this.slot||!/^rc3d-2(-[0-9]+)?$/.test(slot))continue
 try{
 const preview=Object.create(Career.prototype)
 preview.load(localStorage.getItem(slot))
 const {name,xp}=preview.d
 result.push({slot,name,xp})
 }catch{}
 }
 }catch{}
 return result
 }
 activateCareer(slot,name){
 this.save()
 if(!this.local)return false
 try{
 if(!slot){
 if(!name?.trim())return false
 slot=key+'-'+Date.now()
 if(localStorage.getItem(slot)!==null)return false
 const data=initial()
 data.name=name.trim().slice(0,32)
 localStorage.setItem(slot,JSON.stringify(data))
 }else if(!this.otherCareers().some(x=>x.slot===slot))return false
 localStorage.setItem('rc-active91',slot)
 location.reload()
 return true
 }catch{return false}
 }
 save(){
 this.local=false
 try{
 // Keep incompatible saves and progress written by another tab intact.
 if(this.protected||localStorage.getItem(this.slot)!==this.snapshot)return
 const next=JSON.stringify(this.d)
 if(next!==this.snapshot)localStorage.setItem(this.slot,next)
 this.snapshot=next;this.local=true
 }catch{}
 }
 state(i){return this.d.seasons[i]??=season()}
 title(i){return this.d.edit[i]?.name||t(list[i][0])}
 names(i){return this.d.edit[i]?.names||list[i][3].map(x=>t('club'+x.replaceAll(' ','')))}
 tier(i){return i===list.length-1&&this.state(i).round===1?5:list[i][1]}
 eligible(i){
 let tier=this.tier(i)
 const d=this.d,n=needed(i,tier)
 return n<=grade(d)&&d.rep>=n*10&&(n<3||d.tests>0&&d.fit>=44&&!(d.remedial>d.tests)&&(d.trust??75)>=40)&&(n<5||qualified(d)||d.history.some(r=>r.international))
 }
 get current(){
 if(!this.eligible(this.d.active))this.d.active=0
 return this.d.active
 }
 get blocked(){return (this.d.required||0)>this.d.tests}
 get assignment(){return this.offer(this.current)}
 offer(i){
 let s=this.state(i),done=s.round>=s.bracket.length
 let [a,b]=s.bracket[done?0:s.round][0],names=this.names(i)
 const n=this.d.history.length,month=n*2%12,season=Math.floor(month/3)
 let date=new Date(2026+Math.floor(n/6),month,12+i%12, [20,16,13,18][n%4])
 const fixture=[i,s.year+Number(done),done?0:s.round].join('-')
 const choice=this.d.pick66
 const pick=choice?.fixture===fixture&&choice.n===n?choice:null
 if(pick)date.setHours(pick.hour)
 const stadium=pick?.venue??i%3,unit=pick?.crew??0
 return {knockout:list[i][2],fixture,stadium,unit,pair:[a,b],crewLevel:this.experience(i,unit),date:date.getTime(),venue:t('venue'+stadium),season,observer:officials[(n+i+6)%8],final:!!list[i][2]&&!done&&s.round===1,weather:pick?.weather??[1,2,0,5,3,4][n%6],i,a:names[a],b:names[b],pressure:list[i][4],title:this.title(i)}
 }
 experience(i,unit){return Math.min(5,2+Math.floor(list[i][1]/2)+[0,1,2][unit])}
 crew(i,unit=this.offer(i).unit){let k=(i+this.state(i).round+this.d.history.length+unit*2)%officials.length;return [0,1,2,3,4].map(j=>officials[(j+k)%officials.length])}
 status(){
 let d=this.d,a=this.assignment
 return t('career',{level:ranks[grade(d)],count:d.history.length,good:d.xp,total:d.rep})+'  •  '+a.title
 }
 finish(m){
 if(m.credited)return
 m.credited=true
 const d=this.d,offer=m.prep?.offer||this.assignment
 const {i,a,b,pressure,title}=offer,crew=this.crew(i)
 offer.fixture??=this.offer(i).fixture
 if(this.d.live66?.fixture===offer.fixture)delete this.d.live66
 const previous=d.history.find(r=>r.fixture===offer.fixture)
 if(previous&&!m.friendly){m.report=previous;return}
 const training=account(d).purchases
 let s=this.state(i)
 const accuracy=Math.round(100*m.good/Math.max(1,m.total)),fitness=Math.round(Math.min(100,m.travel/7+d.fit*.48))
 const management=Math.max(0,100-Math.min(9,((m.situations||0)-(m.settled||0))*2)-(m.total-m.good)*(9-(training.control||0)*.5)-(m.calls>m.total+3?10:0))
 const calls=m.staff.reduce((n,a)=>n+a.calls,0),cooperation=calls?capScore(Math.min(5,m.commsGood||0)+100*m.staff.reduce((n,a)=>n+a.replies,0)/calls+Math.min(3,training.radio||0)*2*Number(m.staff.some(a=>a.replies))):0
 const teamwork=calls?m.staff.reduce((n,a)=>n+a.right,0)/calls:0
 const analytics=compile(m,fitness,management,cooperation);Object.assign(analytics,{messages:m.messages||[],situations:m.situations||0,settled:m.settled||0})
 const safety=m.safety||{done:0,good:0},crisis=safety.good*2
 const route=d.journeys?.[offer.fixture]
 const rating=capScore((route?.ready?route.focus:0)+(safety.done?4*safety.good/safety.done-2:0)+analytics.values.reduce((n,x,i)=>n+x*[.40,.11,.09,.10,.07,.09,.07,.07][i],0)-(pressure-1)*.65+(m.prep?.rating||0)*.02)
 const before=d.rep
 const xp=(route?.ready&&route.away?10:0)+crisis+Math.floor(rating*.7)+pressure*4
 if(m.friendly){m.report={friendly:true,...analytics,title,a,b,crew,staff:m.staff,accuracy,fitness,management,cooperation,score:m.score.join(' – '),log:m.log,offer,rating,change:0,xp:0,base:0,bonus:0,sponsor:0,awards:[],decision:'friendly'};return}
 if(s.round>=s.bracket.length)s=d.seasons[i]={...season(),year:s.year+1}
 d.xp+=xp;d.rep=Math.max(0,Math.min(100,d.rep+(rating>=70?8+pressure:rating>=50?3:-6)))
 let prev=grade(d),level=needed(i,this.tier(i))
 d.trust=capScore((d.trust??75)+(rating>=75?3:0))
 const promoted=promote(d,{correct:m.good,rating,accuracy,management,values:analytics.values,level})
  roundResult(s,list[i],m.score)
 const star=rating>=85?'best':accuracy>=90?'precise':fitness>=90?'athlete':rating>=65?'merit':''
 const annual=(d.history.length+1)%6===0,annualReports=[...d.history.slice(-5),{rating,accuracy,staff:m.staff,final:offer.final,international:this.tier(i)>=4}]
 const awards=[]
 if(annual){
 if(annualReports.reduce((n,r)=>n+r.rating,0)>=450)awards.push('annualStar')
 if(annualReports.some(r=>r.international&&r.rating>=85))awards.push('worldStar')
 if(annualReports.some(r=>r.final&&r.rating>=80))awards.push('finalStar')
 if(annualReports.some(r=>r.rating>=90))awards.push('eliteStar')
 const assistants=[0,1].map(i=>annualReports.reduce((v,r)=>[v[0]+(r.staff?.[i].right||0),v[1]+(r.staff?.[i].calls||0)],[0,0]))
 let best=assistants[0][0]>=assistants[1][0]?0:1
 if(assistants[best][1]&&assistants[best][0]/assistants[best][1]>=.9)awards.push('assistantStar'+best)
 }
 if(s.round===s.bracket.length&&rating>=85)awards.push('cupStar')
 const fame=Math.max(0,Math.round((accuracy-50)/6)+pressure)
 d.fame=Math.max(0,(d.fame||0)+fame-(rating<50?5:0))
 if(rating<45&&(d.history.at(-1)?.rating??100)<45)d.required=d.tests+2
 const decision=this.blocked?'suspended':rating<50?'warning':promoted?'promotion':rating>=80?'nomination':'maintained'
 let result={...analytics,timing:m.timing,extraPeriods:m.et68||0,creditedSeconds:(m.extra||0)+Math.ceil(m.lost),decision,offer,international:this.tier(i)>=4,final:offer.final,awards,change:d.rep-before,title,a,b,crew,staff:m.staff,cooperation,date:Date.now(),score:m.score.join(' – '),accuracy,fitness,management,rating,xp,star,log:m.log,promoted:promoted}
 if(promoted)result.certificate={grade:grade(d),number:'RC-'+(d.history.length+1)+'-'+grade(d)}
 result.international=offer.i>=14
 Object.assign(result,{level,crisis,managed:safety.good,events:safety.done,publicScore:capScore((accuracy+management)/2),mediaScore:capScore((rating+accuracy)/2)})
 result.files=investigate(result)
 settle(d,result,prev,m.score)
 partnerPerformance(d,result)
 if(route?.ready){route.done=true;result.journey=route.fixture;if(route.away&&route.focus>0&&rating>=75)d.rep=Math.min(100,d.rep+1);result.change=d.rep-before}

 delete d.live66;d.history.push(result);partnerships(d);m.report=result;this.save()
 }
 report(r){
 return t('rating',{rating:r.rating,accuracy:r.accuracy,management:r.management,fitness:r.fitness,xp:r.xp})+(r.staff?' • '+t('teamwork',{n:r.cooperation}):'')+(r.star?' • ★ '+t(r.star):'')+(r.promoted?' • '+t('promotion'):'')
 }
 setup(){
 this.onOffice93?.()
 let d=this.d
 $('refName').value=d.name;$('nation').value=d.nation;$('age').value=d.age
 $('portrait').hidden=!d.photo;if(d.photo)$('portrait').src=d.photo
 $('league').replaceChildren(...list.map((c,i)=>new Option((this.eligible(i)?'':'◇ ')+this.title(i),i)))
 $('league').value=this.selected
 $('stats').textContent=this.status()
 $('commercial').textContent=[...(d.sponsor?['NOVA']:[]),...partnerships(d).filter(f=>f.status==='active').map(f=>brand(f.i))].join(' • ')
 $('license').textContent=t('licence',{n:grade(d)+1,level:1+Math.floor(d.xp/50),fit:d.fit,tests:d.tests})
 $('badges').textContent=[...new Set(d.history.map(r=>r.star).filter(Boolean))].map(k=>'★ '+t(k)).join(' • ')
 $('saveInfo').textContent=t(this.local?'local':'manual')
 $('code').value=JSON.stringify(d)
 $('history').innerHTML=d.history.slice().reverse().map((r,i)=>(r.values?'<button class="pastReport" data-past="'+(d.history.length-i-1)+'">'+t('hub')+' • '+r.rating+'</button>':'')+'<details><summary>'+(r.date?new Date(r.date).toLocaleDateString(MableI18n.locale==='ar'?'ar-EG':'en-GB')+' • ':'')+safe(r.title+' • '+r.a+' '+r.score+' '+r.b)+'</summary><p>'+safe(this.report(r))+'</p>'+crewTable(r.staff,r.crew)+logs(r.log)+'</details>').join('')||t('empty')
 this.schedule()
 }
 schedule(){
 const i=this.selected,c=list[i],s=this.state(i),names=this.names(i),crew=this.crew(i),tier=this.tier(i)
 $('compName').value=this.title(i);$('clubs').value=names.join(' / ')
 $('assign').disabled=!this.eligible(i)
 $('assign').textContent=t(this.eligible(i)?(s.round>=s.bracket.length?'nextSeason':'assign'):'locked',{level:ranks[needed(i,tier)],rep:needed(i,tier)*10})
 const stage=c[2]?(s.round===1?'final':'semi'):'leagueRule'
 $('rules').textContent=t(stage)+' • '+t('pressure',{n:c[4],year:s.year})
 $('crew').textContent=t('crew',{ref:this.d.name||t('rookie'),a:crew[0],b:crew[1],four:crew[2],v:crew[3],av:crew[4]})
 $('fixtures').innerHTML=s.bracket.map((round,j)=>'<div class="fixture '+(s.round===j?'now':'')+'">'+round.map(([a,b],index)=>{
 let res=s.results[j*2+index]
 return safe(names[a])+' <b dir="ltr">'+(res?res.x+' – '+res.y+(res.shoot?' ('+t('pens')+' '+safe(names[res.shoot===1?a:b])+')':''):t('versus'))+'</b> '+safe(names[b])+(j===s.round&&!index?' ◀':'')
 }).join('  /  ')+'</div>').join('')+(s.champion!=null?'★ '+safe(names[s.champion]):'')
 $('table').innerHTML='<tr>'+['club','played','wins','goals','points'].map(k=>'<th>'+t(k)+'</th>').join('')+'</tr>'+table(s).map(r=>'<tr><td>'+safe(names[r.i])+'</td><td>'+r.n+'</td><td>'+r.w+'</td><td dir="ltr">'+r.f+' : '+r.a+'</td><td>'+r.p+'</td></tr>').join('')
 }
 wire(refresh){
 const update=()=>{this.save();this.setup();refresh()}
 $('league').onchange=e=>{this.selected=+e.target.value;this.schedule()}
 $('assign').onclick=()=>{if(this.eligible(this.selected)){this.d.active=this.selected;const s=this.state(this.selected);if(s.round>=s.bracket.length){let year=s.year+1;this.d.seasons[this.selected]={...season(),year}}update();$('office').hidden=true}}
 $('editLeague').onclick=()=>{
 let names=$('clubs').value.split('/').map(v=>v.trim())
 if(names.length!==4||names.some(v=>!v)){$('rules').textContent=t('fourNames');return}
 this.d.edit[this.selected]={name:$('compName').value.trim(),names};update()
 }
 for(let id of ['refName','nation','age'])$(id).onchange=()=>{
 this.d.name=$('refName').value.trim();this.d.nation=$('nation').value.trim();this.d.age=Math.min(65,Math.max(16,Math.trunc(+$('age').value)));this.save();$('saveInfo').textContent=t(this.local?'local':'manual');this.schedule();$('code').value=JSON.stringify(this.d)
 }
 $('photo').onchange=async e=>{
 try{
 let bitmap=await createImageBitmap(e.target.files[0]),c=document.createElement('canvas');c.width=c.height=112
 let l=Math.min(bitmap.width,bitmap.height);c.getContext('2d').drawImage(bitmap,(bitmap.width-l)/2,(bitmap.height-l)/2,l,l,0,0,112,112);bitmap.close()
 this.d.photo=c.toDataURL('image/jpeg',.8);update()
 }catch{$('saveInfo').textContent=t('invalid')}
 }
 $('restore').onclick=()=>{
 const prev=this.d,selected=this.selected
 try{
 this.load($('code').value)
 this.setup();refresh()
 }catch{
 this.d=prev;this.selected=selected;$('saveInfo').textContent=t('invalid');return
 }
 this.protected=false
 this.save()
 $('saveInfo').textContent=t(this.local?'restored':'manual')
 }
 let active=false,start=0,hits=0,test=false
 $('drill').onclick=()=>begin(false);$('test').onclick=()=>begin(true)
 function begin(v){test=v;active=true;start=performance.now();hits=0;$('tap').hidden=false;$('trainResult').textContent=t('tapHelp');draw()}
 const draw=()=>{
 if(!active)return
 let elapsed=performance.now()-start
 $('meter').value=Math.max(0,1-elapsed/8000)
 if(elapsed>8000||$('office').hidden){
 active=false;$('tap').hidden=true
 let pass=hits>=(test?22:14)
 if(pass){this.d.fit=Math.min(100,this.d.fit+(test?8:5));if(test){this.d.fitPass=true;this.d.tests++;this.d.trust=capScore((this.d.trust??75)+2)};update()}
 $('trainResult').textContent=t(pass?'passed':'failed',{hits});return
 }
 requestAnimationFrame(draw)
 }
 $('tap').onclick=()=>{if(active)$('trainResult').textContent=String(++hits)}
 let q=0
 const question=()=>{$('question').textContent=t('q'+q)}
 question()
 for(let i=0;i<2;i++)$('answer'+i).onclick=()=>{
 const correct=i===[1,0,0,1][q]
 if(correct){this.d.lawMask=(this.d.lawMask||0)|(1<<q);if(this.d.lawMask===15)this.d.lawsPass=true;this.d.xp+=2;this.d.tests++;if(this.d.remedial===this.d.tests){this.d.trust=capScore((this.d.trust??75)+2);this.d.rep=capScore(this.d.rep+1)}update()}
 $('lawResult').textContent=t(correct?'correct':'wrong')+' • '+(this.d.lawMask||0).toString(2).replaceAll('0','').length+' / 4'
 q=(q+1)%4;question()
 }
 MableI18n.onChange(question)
 }
}
