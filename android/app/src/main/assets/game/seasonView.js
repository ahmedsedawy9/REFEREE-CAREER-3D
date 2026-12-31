import {partnerships,appeal,partnerAction,brand,trip,journeyAction,itinerary} from './season.js'
import {money} from './finance.js'
const $=id=>document.getElementById(id),l=(ar,en)=>MableI18n.locale==='en'?en:ar
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const date=v=>new Date(v).toLocaleString(l('ar-EG','en-GB'),{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
const cash=n=>'<bdi>'+money(n)+'</bdi>'
const btn=(id,v,active=false,disabled=false)=>'<button data-do="'+id+'" class="'+(active?'primary':'')+'" '+(disabled?'disabled':'')+'>'+v+'</button>'
const city=j=>j.city[l(0,1)]+' • '+j.city[l(2,3)]
function deals(d){
 const list=partnerships(d),n=d.history.length,a=appeal(d)
 const active=list.filter(x=>x.status==='active'),offers=list.filter(x=>x.status==='offer')
 const terms=l(['تدريب • لياقة ٤٥ أو اجتياز اختبار جديد','ملابس • تجهيز كامل في يوم المباراة','معدات • تعاون الطاقم ٦٠','حملة • أهمية ٣ أو نهائي','إعلام • رد مهني في المؤتمر'],['Training • fitness 45 or a new test','Apparel • complete match preparation','Equipment • teamwork 60','Campaign • pressure 3 or final','Media • professional press response'])
 const earned=d.history.reduce((v,r)=>v+(r.sponsor||0),0)
 const end=f=>date(new Date(2026+Math.floor((f.until-1)/6),((f.until-1)%6)*2+1,28))
 function card(f){
 const id=f.id+'-',live=f.status==='active',offer=f.status==='offer'
 const paid=f.history.reduce((v,h)=>v+h.paid,0)
 return '<div class="offer"><h3>'+brand(f.i)+'　'+cash(f.rate)+'</h3><p>'+terms[f.i]+l(' • تقييم ',' • rating ')+f.min+'+</p><small>'+l('لكل مباراة مؤهلة • المدة ','Per qualifying match • term ')+f.duration+l(' مباريات • مدفوع ',' matches • paid ')+cash(paid)+'</small><p>'+
 (offer?l('العرض متاح حتى ','Offer until ')+end(f):live?l('المتبقي ','Remaining ')+(f.until-n)+' • '+end(f):({ended:l('إنهاء مبكر','Terminated'),expired:l('انقضى العرض','Expired offer'),rejected:l('عرض مرفوض','Declined'),completed:l('انتهى العقد','Completed')})[f.status])+'</p>'+
 (f.negotiated?'<p>'+l(f.negotiated==='raised'?'تحسّن المقابل دون شروط إضافية':'عرض مضاد • أجر وتقييم مطلوب أعلى',f.negotiated==='raised'?'Improved rate':'Counteroffer • higher rating required')+'</p>':'')+
 (offer?btn(id+'accept',l('قبول','Accept'),true,active.length>=2||d.remedial>d.tests)+btn(id+'negotiate',l('تفاوض','Negotiate'),false,!!f.negotiated)+btn(id+'reject',l('رفض','Decline')):
 live?btn(id+'renew',l('تجديد','Renew'),false,f.until-n!==1||a.avg<f.min||d.remedial>d.tests)+btn(id+'cancel',l('إنهاء','Terminate'),false,n<=f.start):'')+
 f.history.map(h=>'<small class="entry45">'+l('مباراة ','Match ')+(h.match+1)+' • '+(h.paid?cash(h.paid):h.eligible?l('الالتزام غير مكتمل','Duty unmet'):l('التقييم أو الإيقاف','Rating or suspension'))+'</small>').join('')+'</div>'
 }
 return '<h2>'+esc(d.name||MableI18n.t('rookie'))+' • '+l('الجاذبية ','Appeal ')+a.value+'/100</h2><p>'+l('القيمة المتبقية ','Remaining value ')+cash(active.reduce((v,f)=>v+(f.until-n)*f.rate,0))+'　'+l('إجمالي الأرباح ','Total earnings ')+cash(earned)+'</p><small>'+l('عقدان كحد أقصى. التجديد في المباراة الأخيرة عند الحفاظ على التقييم والسمعة. الإنهاء بعد مشاركة واحدة. قد تتوقف الدفعات خلال العقوبة.','Two deals maximum. Renew before the last match with sufficient rating and reputation. End after one match. Suspensions can block payment.')+'</small>'+
 (d.sponsor?'<p>'+MableI18n.t('sponsorSigned')+'</p>':'')+
 '<h3>'+l('عقود نشطة','Active')+' • '+active.length+'</h3>'+active.map(card).join('')+
 '<h3>'+l('عروض جديدة','Offers')+' • '+offers.length+'</h3>'+(offers.map(card).join('')||l('ابدأ بمباراة رسمية ومتوسط ٦٥ وسمعة ٣٠.','Start with an official match, 65 average and 30 reputation.'))+
 '<details><summary>'+l('السجل','Archive')+'</summary>'+list.filter(f=>!['offer','active'].includes(f.status)).reverse().map(card).join('')+'</details>'
}
function route(d,o){
 const j=trip(d,o),past=Object.values(d.journeys||{}).filter(x=>x.done)
 const modes=l(['حافلة الاتحاد','قطار','سيارة','طيران الاتحاد'],['Federation bus','Train','Car','Federation flight'])
 const hotels=l(['مقر الطاقم','فندق وسط المدينة','فندق الاستاد'],['Crew base','City hotel','Stadium hotel'])
 const state=l({plan:'قيد التجهيز',reserved:'مؤكدة',cancelled:'ألغيت',road:'في الطريق',arrived:'وصل الحكم'},{plan:'Planning',reserved:'Reserved',cancelled:'Cancelled',road:'In transit',arrived:'Arrived'})
 let out='<p>'+esc(o.title)+' • '+esc(o.venue)+' • '+date(o.date)+'</p>'
 if(j){
 const p=itinerary(j),available=j.state==='plan',total=p.cost+p.stay
 out+='<div class="map46"><b>'+l('القاهرة','Cairo')+'</b><i>'+j.city[4]+l(' كم',' km')+'</i><b>'+city(j)+'</b></div><h3>'+state[j.state]+' • '+cash(total)+' / '+cash(d.balance||0)+'</h3><small>'+l('مغادرة ','Depart ')+date(p.dep)+' • '+l('وصول ','Arrive ')+date(p.arrival)+' • '+l('فحص ','Inspect ')+date(o.date-5400000)+'</small>'
 if(available){
 out+='<div>'+modes.map((v,i)=>j.away!==(i===3)?'':btn('route'+i,v+' • '+itinerary({...j,route:i}).time+l(' س ',' h ')+cash(itinerary({...j,route:i}).cost),j.route===i)).join('')+'</div>'
 out+=j.included?'<p>'+MableI18n.t('rested44')+'</p>':'<div>'+hotels.map((v,i)=>btn('hotel'+i,v+' • '+cash(itinerary({...j,hotel:i}).stay),j.hotel===i)).join('')+'</div>'
 out+='<p>'+l('الراحة ','Comfort ')+p.comfort+'/5</p>'+btn('book',l('تأكيد الحجز','Book'),true,total>(d.balance||0))
 }else out+='<p>'+modes[j.route]+' • '+hotels[j.hotel]+'</p>'
 if(j.state==='reserved')out+=btn('depart',l('مغادرة','Depart'),true)+btn('cancel',l('إلغاء واسترداد','Cancel & refund'))
 if(j.state==='cancelled')out+=btn('rebook',l('إعادة التخطيط','Replan'),true)
 if(j.state==='road'){
 const events=l(['تأخير • تقديم المغادرة','تغيّر الموعد • رحلة مبكرة','ازدحام • مسار بديل','فقد المعدات • استلام البديل','تغيّر الفندق • نقل الحجز','وصول مبكر • تسجيل الدخول','إلغاء • رحلة بديلة'],['Delay • depart earlier','Schedule change • earlier service','Traffic • detour','Lost kit • collect spare','Hotel change • transfer','Early arrival • check in','Cancellation • rebook'])
 out+=j.event<=6&&!j.solved?btn('solve',events[j.event],true):btn('arrive',l('تأكيد الوصول','Check in'),true)
 }
 if(j.state==='arrived'){
 if(!j.ready)out+=btn('review',l('مراجعة التعيين','Review assignment'),!!j.review)+btn('food',l('وجبة','Meal'),!!j.food)+btn('rest',l('نوم وراحة','Rest'),!!j.rest)+btn('ready',l('اعتماد الاستعداد','Confirm readiness'),true,!j.review)
 else out+='<p>'+l('اللياقة ','Fitness ')+j.fitness+l(' • التركيز ',' • Focus ')+j.focus+'</p>'+btn('go',l('إلى الملعب','To stadium'),true)
 }
 }else out+='<p>'+l('داخل القاهرة • لا يلزم سفر','Cairo • no trip required')+'</p>'
 const all=Object.values(d.journeys||{})
 out+='<h3>'+l('تكاليف التنقل والإقامة ','Travel costs ')+cash(all.reduce((v,x)=>v+x.cost,0)+(d.wallet?.rows||[]).filter(x=>x.kind==='travel').reduce((a,x)=>a-x.value,0))+'</h3><small>'+l('مشاركات دولية ','International ')+past.filter(x=>x.away).length+l(' • محلية ',' • Domestic ')+past.filter(x=>!x.away).length+'</small>'
 return out+all.filter(x=>x!==j).reverse().map(x=>'<p>'+city(x)+' • '+esc(x.title)+' • '+date(x.date)+' • '+state[x.state]+' • '+modes[x.route]+' • '+hotels[x.hotel]+' • '+cash(x.cost)+'</p>').join('')
}
export function seasonPanel(c,refresh){
 let mode,launch
 const panel=$('seasonPanel'),content=$('seasonContent')
 function draw(){
 $('seasonTitle').textContent=MableI18n.t(mode)
 content.innerHTML=mode==='partners45'?deals(c.d):route(c.d,c.assignment)
 c.save()
 }
 function show(id,callback){launch=callback;mode=id;panel.hidden=false;draw();content.scrollTop=0}
 function close(){panel.hidden=true;refresh();if(!$('office').hidden)c.setup()}
 $('seasonClose').onclick=close
 for(const id of ['partners45','travel46'])$(id).onclick=()=>show(id)
 content.onclick=e=>{
 const id=e.target.closest('button')?.dataset.do;if(!id)return
 if(id==='go'){close();$('office').hidden=true;if(launch)launch();else $('begin').click();return}
 const [n,a]=id.split('-')
 if(mode==='partners45')partnerAction(c.d,+n,a)
 else journeyAction(c.d,c.assignment,id)
 draw()
 }
 return {open:()=>!panel.hidden,close,gate(callback){
 const j=trip(c.d,c.assignment)
 if(j&&!j.ready){show('travel46',callback);return}
 callback()
 }}
}
