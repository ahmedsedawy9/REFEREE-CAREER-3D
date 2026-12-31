import {reviewText} from './replay.js'
import {label as label44} from './bilingual.js'
import {financeView} from './financeView.js'
import {money,currency} from './finance.js'
import {grade,ranks,needed,requirements,ruling} from './profession.js'
import {reason} from './director.js'
import {axes,playback} from './analysis.js'
import {competitions} from './competitions.js'
const $=id=>document.getElementById(id),t=(k,v)=>MableI18n.t(k,v),safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const btn=(k,i=k)=>'<button id="'+i+'">'+t(k)+'</button>',tile=(k,v)=>'<div class="tile"><b>'+safe(v)+'</b>'+t(k)+'</div>'
const time=n=>[Math.floor(n/60),Math.floor(n%60)].map(i=>String(i).padStart(2,'0')).join(':')
export const date=o=>new Date(o.date).toLocaleString(MableI18n.locale==='ar'?'ar-EG':'en-GB',{dateStyle:'medium',timeStyle:'short'})
function bars(rows){return rows.map(([k,v])=>'<div class="metric"><span>'+safe(k)+'</span><progress max="100" value="'+v+'"></progress><b>'+v+'</b></div>').join('')}
const tip=r=>r.values.indexOf(Math.min(...r.values))
export function dashboard(c,refresh,openClip,press){
 let section='report',r,fromHistory=false
 const desk=$('desk'),body=$('deskBody')
 const wallet=financeView(c,refresh,body)
 function open(k){
 section=k;desk.hidden=false
 $('deskTitle').textContent=t(k)
 $('deskNav').innerHTML=(r?['report','grades','timeline','graphs','audit','finance']:['committee','offers','life','audit','finance']).map(x=>'<button data-section="'+x+'" class="'+(x===k?'active':'')+'">'+t(x)+'</button>').join('')
 const d=c.d,h=d.history,n=h.length
 if(k==='finance'){wallet.open();return}
 let html=''
 if(k==='audit'){
 const rows=(r?[r]:h.slice().reverse()).flatMap(x=>(x.files||[]).map((f,j)=>({x,f,j})))
 html=label44('<h3>لجنة مراجعة القرارات • الثقة ')+(d.trust??75)+label44('</h3><p>مفتوحة ')+rows.filter(a=>!a.f.decided).length+label44(' • صدرت ')+rows.filter(a=>a.f.decided).length+label44(' • يُقبل الاستئناف عند غياب الإطار أو فارق تسلل دون ١٠ سم</p>')
 for(let {x,f,j} of rows.sort((a,b)=>Number(!!a.f.decided)-Number(!!b.f.decided))){
 const e=x.log[f.i],id=h.indexOf(x)+'-'+j
 const button=(a,l)=>'<button data-case="'+id+'" data-do="'+a+'">'+l+'</button>'
 html+='<details class="offer"><summary>'+time(e.t)+' • '+safe(f.side?x.b:x.a)+' • '+safe(t(e.key))+' • '+(f.decided?label44('صدرت'):label44('مفتوحة'))+'</summary><p>'+safe(x.title)+label44(' • المراقب ')+safe(x.offer.observer)+' • '+x.rating+label44('/100 • إدارة ')+x.management+label44('</p><b>المادة ')+f.law+' • '+safe(label44(f.why))+'</b><p>'+f.history.map(v=>safe(label44(v))).join('<br>')+'</p>'+(f.video?button('clip',label44('▶ الدليل')):'')+(!f.decided?(!f.reply?label44('<input maxlength="220" placeholder="تفسير القرار">')+button('explain',label44('حفظ الرد')):'')+button('decide',label44('إصدار قرار اللجنة')):f.penalty?label44(' السمعة −')+f.loss+label44(' • خصم ')+(f.fine||0)+(!f.appealed?button('appeal',label44('استئناف')):''):'')+'</details>'
 }
 }
 if(k==='report'){
 html='<h2>'+safe(r.a+'   '+r.score+'   '+r.b)+'</h2><p>'+safe(r.title)+' • '+time(r.duration)+' ( +'+r.added+' ) • '+t('ratingShort')+' '+r.rating+'/100</p><div class="tiles">'+Object.entries(r.stats).map(([key,v])=>tile(key,v)).join('')+'</div><p>'+safe(c.report(r))+'</p>'
 if(r.gross!=null)html+='<button data-section="finance">'+t('finance')+' • +'+money(r.gross,currency(r.offer.i))+'</button>'
 if(r.events!=null)html+=label44('<p>إدارة الطوارئ ')+r.managed+' / '+r.events+label44(' • خبرة إضافية ')+r.crisis+label44(' • الجمهور ')+r.publicScore+label44(' • الإعلام ')+r.mediaScore+'</p>'
 if(!fromHistory&&!r.reply&&!r.friendly&&(r.offer.pressure>=3||r.final||r.stats.review))html+=btn('conference')
 }
 if(k==='grades'){
 html='<p>'+t('observer')+' • '+safe(r.offer.observer)+' • '+t(r.decision)+'</p>'+bars(axes.map((a,i)=>[t(a),r.values[i]]))+'<p>'+t('strength')+' '+t(axes[r.values.indexOf(Math.max(...r.values))])+' • '+t('train'+tip(r))+'</p><p>'+t('readiness')+' '+(r.prep?.rating||0)+'% • '+date(r.offer)+' • '+safe(r.offer.venue)+'</p><p>'+safe(r.crew.join(' • '))+'</p>'
 html+=r.prep?.issues?.map(i=>t('inspection'+i)+' ✓').join(' • ')||''
 }
 if(k==='timeline'){
 html='<p>'+t('tapClip')+'</p>'+r.log.map((e,i)=>{
 let why=e.line?'law11':e.goal?'law10':e.expected!=null?'law12':e.key==='throwIn'?'law15':e.key==='reaction'?'reaction':'registered'
 let verdict=e.ok==null?'':e.ok?'✓':'✕'
 return '<button class="record" data-clip="'+i+'"><b dir="ltr">'+time(e.t)+'</b><span>'+safe(t(e.key))+' '+verdict+(e.num?' • '+safe(e.team?r.b:r.a)+' '+e.num:'')+'<small>'+safe(e.varRecord?reviewText(e.varRecord):e.board||'')+' '+safe(reason(e))+' '+t(why)+(e.expected!=null?' • '+t('kind'+e.expected)+' #'+e.actor:'')+'</small></span><small dir="ltr">'+e.x+' / '+e.z+' ▶</small></button>'
 }).join('')
 }
 if(k==='graphs'){
 html='<h3>'+t('byPeriod')+'</h3><div class="hist">'+r.histogram.map((v,i)=>'<div><b>'+v+'</b><i style="height:'+Math.round(58*v/Math.max(1,...r.histogram))+'px"></i>'+time(i*30)+'</div>').join('')+'</div><div class="compare"><canvas id="map5" width="224" height="144"></canvas><div>'+r.byTeam.map((a,i)=>'<p>'+safe(i?r.b:r.a)+' 🟨 '+a[0]+' 🟥 '+a[1]+'</p>').join('')+r.halves.map((a,i)=>t('half'+i)+' '+a.join('/')+' ').join('')+'</div></div>'+bars(h.slice(-5).map(x=>[x.title,x.rating]))
 }
 if(k==='committee'){
 html='<h3>'+t('chief')+'</h3><p>'+t('members')+'</p><div class="tiles">'+tile('matches',n)+tile('international',h.filter(x=>x.international).length)+tile('finals',h.filter(x=>x.final).length)+tile('avg',Math.round(h.reduce((v,x)=>v+x.rating,0)/Math.max(1,n)))+tile('promotions',grade(d))+tile('licences',grade(d)+1)+tile('renown',d.rep)+tile('xp',d.xp)+'</div><p>'+t(c.blocked?'suspended':h.at(-1)?.decision||'maintained')+'</p><p>'+t('promotionRule')+'</p><p>'+t('nextGame')+' • '+safe(c.assignment.title)+' • '+date(c.assignment)+'</p>'
 }
 if(k==='committee'){
 const g=grade(d),en=MableI18n.locale==='en'
 const certs=h.filter(x=>x.certificate).map(x=>'<article class="offer"><b style="color:#ffd47d">◆ '+ranks[x.certificate.grade]+' · '+safe(x.certificate.number)+'</b><p>'+safe(d.name)+' • '+safe(x.title)+' • '+x.rating+'/100</p></article>').join('')
 const total=h.reduce((a,r)=>a+(r.total||0),0),good=h.reduce((a,r)=>a+(r.correct||0),0)
 const video=h.flatMap(r=>r.log||[]).filter(e=>e.key==='review').length
 html+='<div class="tiles">'+tile('review',video)+tile('fame',d.fame||0)+tile('accuracy',total?Math.round(100*good/total)+'%':'—')+'</div><h3>'+(en?'Licence certificates':'شهادات الترقي')+'</h3>'+(certs||t('empty'))
 html='<h3>'+ranks[g]+' • '+(d.balance||0)+label44(' رصيد • ثقة ')+(d.trust??75)+'</h3><p>'+ranks.join(' • ')+'</p><b>'+(ranks[g+1]?label44('متطلبات ')+ranks[g+1]:label44('أعلى درجة'))+'</b><p>'+requirements(d).map(([k,a,b])=>(a>=b?'✓ ':'◇ ')+label44(k)+' '+a+' / '+b).join(' • ')+'</p>'+(d.remedial>d.tests?label44('<p>التعيينات الكبرى معلقة حتى اجتياز اختبار</p>'):'')+html
 }
 if(k==='offers'){
 html='<p>'+t('offerHelp')+'</p>'+competitions.map((v,i)=>c.offer(i)).sort((a,b)=>b.pressure-a.pressure).map(o=>'<div class="offer"><b>'+safe(o.title+' • '+o.a+' × '+o.b)+'</b><p>'+date(o)+' • '+o.venue+' • '+t('roleRef')+' • '+t('observer')+' '+o.observer+'</p><small>'+safe(c.crew(o.i).join(' • '))+'</small><br>'+(c.eligible(o.i)&&!c.blocked?'<button data-take="'+o.i+'">'+t('assign')+'</button><button data-pass="'+o.i+'">'+t('declineJob')+'</button>':ranks[needed(o.i,c.tier(o.i))])+'</div>').join('')
 }
 if(k==='life'){
 html='<div class="tiles">'+tile('fame',d.fame||0)+tile('renown',d.rep)+tile('balance',d.balance||0)+tile('scope',t(d.rank>=4?'international':d.rank>=3?'continental':'localLevel'))+'</div><p>'+t('contract',{n:200+100*grade(d)})+'</p><p>'+t(d.sponsor?'sponsorSigned':'sponsorRule')+'</p>'+(!d.sponsor&&d.fame>=5?btn('signSponsor'):'')
 html+=h.slice().reverse().map(x=>'<div class="offer">'+safe(x.title)+' • '+t(x.final?'finalNews':x.rating>=70?'positive':'negative')+' '+x.rating+label44('/100 • خصومات ')+(x.files||[]).reduce((n,f)=>n+(f.fine||0),0)+'<p>'+t('income',{a:x.base||0,b:x.bonus||0,c:x.sponsor||0})+'</p>'+[...(x.awards||[]),x.star,x.reply].filter(Boolean).map(y=>t(y)).join(' • ')+'</div>').join('')
 }
 body.innerHTML=html;body.scrollTop=0
 if(k==='graphs'){
 let ctx=$('map5').getContext('2d');ctx.fillStyle='#16442f';ctx.fillRect(0,0,224,144);ctx.strokeStyle='white';ctx.strokeRect(0,0,112,144);ctx.strokeRect(112,0,112,144)
 r.heat.forEach((v,i)=>{if(v){ctx.fillStyle=v>8?'#ff6040':'#ffdb55';ctx.fillRect(216-Math.floor(i/18)*8,i%18*8,8,8)}})
 }
 }
 $('closeDesk').onclick=()=>{if(section==='finance'&&r){open('report');return}desk.hidden=true;if(!$('office').hidden)c.setup()}
 desk.onclick=e=>{
 let a=e.target.closest('button');if(!a)return
 if(a.dataset.wallet){wallet.click(a.dataset.wallet);return}
 let {section,clip,take,pass}=a.dataset
 if(a.dataset.case){
 const [i,j]=a.dataset.case.split('-').map(Number),x=hCase(i),f=x.files[j]
 function hCase(i){return c.d.history[i]}
 if(a.dataset.do==='clip'){
 const data=playback(x,x.log[f.i]);if(!data)return
 desk.hidden=true;$('office').hidden=true;openClip(data,x.log[f.i],x)
 }else if(ruling(c,x,f,a.dataset.do,a.parentElement.querySelector('input')?.value)){
 const top=body.scrollTop;refresh();open('audit')
 body.querySelector('[data-case="'+i+'-'+j+'"]')?.closest('details')?.setAttribute('open','')
 body.scrollTop=top
 }
 return
 }
 if(section)open(section)
 if(clip!=null){
 let data=playback(r,r.log[clip]);if(!data)return
 desk.hidden=true;$('office').hidden=true;openClip(data,r.log[clip],r)
 }
 if(take!=null&&c.eligible(+take)&&!c.blocked){c.d.active=+take;c.selected=+take;c.d.accepted=true;c.save();refresh();desk.hidden=true;$('office').hidden=true}
 if(pass!=null){c.d.declined=(c.d.declined||0)+1;if(+pass===c.current)c.d.active=+pass===0?1:0;c.save();refresh();a.parentElement.remove()}
 if(a.id==='signSponsor'){c.d.sponsor=true;c.save();open('life')}
 if(a.id==='conference'){desk.hidden=true;press(r)}
 }
 $('financeOpen').onclick=()=>{r=null;fromHistory=true;open('finance')}
 $('committeeOpen').onclick=()=>{r=null;fromHistory=true;open('committee')}
 $('history').addEventListener('click',e=>{if(e.target.dataset.past!=null){fromHistory=true;r=c.d.history[+e.target.dataset.past];open('report')}})
 return {offers(){r=null;fromHistory=true;open('offers')},show(result){fromHistory=false;r=result;open('report')},restore(){desk.hidden=false;$('office').hidden=!fromHistory}}
}
