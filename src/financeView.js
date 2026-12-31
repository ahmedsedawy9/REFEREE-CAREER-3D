import {account,quote,price,products,totals,seasonOf,money,currency,transact} from './finance.js'
import {grade} from './profession.js'
const l=(ar,en)=>MableI18n.locale==='en'?en:ar
const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const amount=(v,c)=>'<bdi>'+money(v,c)+'</bdi>'
const names={
 partner:['شراكة','Partnership'],ride:['تذكرة سفر','Transport'],stay:['إقامة','Hotel'],
 base:['أجر المباراة','Match fee'],stakes:['أهمية البطولة','Competition premium'],final:['النهائي','Final'],performance:['التميز','Excellence'],
 discipline:['الالتزام والانضباط','Discipline'],tight:['إدارة نتيجة متقاربة','Close match'],international:['مشاركة خارجية','International duty'],
 promotion:['ترقية','Promotion'],award:['جوائز','Awards'],sponsor:['رعاية','Sponsorship'],contract:['حافز العقد','Contract incentive'],
 fine:['غرامة اللجنة','Committee fine'],refund:['رد غرامة','Fine reversal'],prior:['مستحقات سابقة','Previous fees'],
 fitness:['معسكر لياقة','Fitness camp'],course:['دورة قوانين','Laws course'],radio:['تدريب التواصل','Communication'],control:['إدارة الضغوط','Pressure management'],
 uniform:['طقم مرجاني','Coral kit'],boots:['حذاء قرمزي','Crimson boots'],whistle:['صفارة ذهبية','Gold whistle'],travel:['السفر والإقامة','Travel & lodging']
}
const name=k=>names[k]?l(...names[k]):'—'
const description=k=>({
 fitness:l('زيادة اللياقة ٥ نقاط حتى ١٠٠','+5 fitness up to 100'),
 course:l('١٢ نقطة خبرة دون تجاوز الاختبارات','+12 XP • exams still required'),
 radio:l('نقطتا تعاون عند الرد على الطاقم','+2 teamwork when responding'),
 control:l('تقليل خصم الإدارة نصف نقطة لكل خطأ','0.5 less management loss per error'),
 travel:l('٦ نقاط لياقة مؤقتة للتعيين التالي في هذه المسابقة','+6 fitness for this fixture only')
}[k]||l('ارتداء فوري وفتح دائم في هوية الحكم','Equip now and unlock in the editor'))
const messages={
 poor:['الرصيد غير كافٍ','Insufficient balance'],owned:['اكتمل التطوير','Already unlocked'],paid:['تم الشراء وتحديث الحساب','Purchase complete'],signed:['تم توقيع العقد','Contract signed'],
 locked:['شروط العقد غير مكتملة','Requirements not met'],unsaved:['تعذّر الحفظ، ألغيت العملية. راجع مساحة التخزين أو النسخة المفتوحة.','Save failed. Purchase cancelled. Check storage or other tabs.']
}
export function financeView(c,refresh,body){
 let tab='summary',pending='',notice='',filter=0
 const action=(key,label,disabled=false)=>'<button data-wallet="'+key+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 function draw(keep=false){
 const top=body.scrollTop,d=c.d,o=c.assignment,g=grade(d),w=account(d),sum=totals(d),q=quote(d,o,g),cc=currency(o.i)
 const fixture=safe(o.a)+' × '+safe(o.b)
 const stats=[[l('الأرباح','Earnings'),sum.income],[l('المصروفات','Expenses'),sum.spent],[l('الصافي','Net income'),sum.net]]
 const tabs={summary:l('الحساب','Account'),store:l('التطوير','Development'),ledger:l('السجل','Ledger'),deals:l('العقود','Contracts')}
 let html='<div class="wallet44"><div class="tabs44">'+Object.entries(tabs).map(([k,v])=>action('tab-'+k,v).replace('<button','<button class="'+(tab===k?'active':'')+'"')).join('')+'</div>'
 html+='<div class="cash44"><div><small>'+l('الرصيد الافتراضي','Virtual balance')+' • '+safe(d.name||MableI18n.t('rookie'))+'</small><strong>'+amount(d.balance)+'</strong></div>'+stats.map(([k,v])=>'<div><small>'+k+'</small>'+amount(v)+'</div>').join('')+'</div>'
 if(notice)html+='<div role="status">'+l(...messages[notice])+'</div>'
 if(!c.local)html+='<p>'+l('الحفظ المحلي غير متاح. احفظ رمز المسيرة من ملف الحكم.','Local saving unavailable. Export your career code.')+'</p>'
 if(tab==='summary'||tab==='deals'){
 html+='<div class="due44"><div><small>'+l('مستحقات التعيين عند اعتماد التقرير','Due on official sign-off')+' • '+safe(o.title)+'</small><b>'+fixture+'</b></div><div>'+amount(q.guaranteed,cc)+(cc!=='EGP'?' <small>≈ '+amount(q.guaranteed)+'</small>':'')+'</div></div>'
 if(q.deal)html+='<small>'+l('حافز معلّق عند تقييم ','Conditional bonus at ')+q.deal.target+'+ • '+amount(q.deal.pay)+'</small>'
 if(c.blocked)html+='<small>'+MableI18n.t('suspended')+'</small>'
 if(tab==='summary'){
 const years=sum.years.length?sum.years:[{season:seasonOf(d),income:0,spent:0}]
 const peak=Math.max(1,...years.flatMap(y=>[y.income,Math.abs(y.spent)]))
 html+='<div class="cols44"><div><h3>'+l('حسب الموسم','By season')+'</h3><small class="key44">'+l('● الأرباح　','● Earnings　')+'<em>'+l('● المصروفات','● Expenses')+'</em></small>'+years.map(y=>'<div class="year44"><b>'+l('الموسم ','Season ')+y.season+'</b>'+['income','spent'].map(key=>'<div><i><u style="width:'+Math.abs(y[key])*100/peak+'%"></u></i>'+amount(y[key])+'</div>').join('')+'</div>').join('')+'</div><div><h3>'+l('آخر المعاملات','Latest activity')+'</h3>'+rows(w.rows.slice(-4).reverse())+'</div></div>'
 }else{
 const deal=q.deal,rate=deal?.pay??(q.elite?140:75)+g*15,min=deal?.target??(q.elite?80:70)
 html+='<div class="line44"><span>'+l('أجر الدرجة','Grade fee')+' '+amount(q.base)+' • '+l('أهمية البطولة والمرحلة','Competition & stage')+' '+amount(q.guaranteed-q.base)+'</span></div>'
 html+='<p>'+l('حوافز مشروطة • ١٥٠ لتقييم ٨٠، و٦٠ للانضباط، و٥٠ لفارق هدف أو أقل مع تقييم ٧٥. الوديات بلا أجر.','Bonuses • 150 at 80 rating, 60 for discipline, 50 for a margin of one goal or less at 75 rating. Friendlies are unpaid.')+'</p>'
 html+='<div class="line44"><span><b>'+l('عقد أداء • ','Performance contract • ')+safe(o.title)+'</b><small>'+l('مباريات متبقية ','Fixtures left ')+(deal?.left??3)+' • '+l('حافز عند تقييم ','Bonus at rating ')+min+'+ '+amount(rate)+'</small></span>'+action('sign',deal?l('نشط','Active'):l('توقيع','Sign'),!!deal||!q.canSign||c.blocked)+'</div>'
 html+='<small>'+l('شروط التوقيع • سمعة ٣٠ ومتوسط ٦٥ لآخر ثلاث مباريات متاحة. عرض أفضل من مباراتين وسمعة ٤٠ ومتوسط ٧٨.','Requires 30 reputation and 65 average over up to three recent matches. Improved terms at two matches, 40 reputation and 78 average.')+'</small>'
 for(const [i,v] of Object.entries(w.deals))if(+i!==o.i&&v.left)html+='<p>'+safe(c.title(+i))+' • '+v.left+' × '+amount(v.pay)+' • '+v.target+'+</p>'
 if(cc!=='EGP')html+='<p>'+l('التحويل ثابت وافتراضي داخل اللعبة','Fixed fictional exchange rate')+' • '+amount(100)+' = '+amount(100,cc)+'</p>'
 }
 }
 if(tab==='store'){
 html+='<small>'+fixture+' • '+safe(o.title)+'</small>'
 if(pending){
 const p=price(d,o,pending)
 html+='<div class="confirm44"><b>'+name(pending)+' • '+amount(p.cost)+'</b><small>'+description(pending)+'</small>'+action('confirm',l('تأكيد الشراء','Confirm purchase'))+action('cancel',l('إلغاء','Cancel'))+'</div>'
 }
 html+='<div class="shop44">'+Object.keys(products).map(key=>{
 const p=price(d,o,key)
 return '<div class="line44"><span><b>'+name(key)+(p.limit>1?' • '+p.count+'/'+p.limit:'')+'</b><small>'+description(key)+'</small></span>'+action('buy-'+key,p.full?'✓':amount(p.cost),p.full||!!pending||p.cost>d.balance)+'</div>'
 }).join('')+'</div>'
 }
 if(tab==='ledger'){
 html+='<div class="tabs44">'+[l('الكل','All'),l('الدخل','Income'),l('المصروفات','Expenses')].map((v,i)=>action('filter-'+i,(filter===i?'✓ ':'')+v)).join('')+'</div>'
 html+=rows(w.rows.filter(x=>!filter||(filter===1?x.value>0:x.value<0)).reverse(),true)
 if(w.opening)html+='<p>'+l('رصيد افتتاحي مُرحّل','Opening balance')+' '+amount(w.opening)+'</p>'
 }
 function rows(list,full=false){
 return list.map(x=>{
 const r=x.match==null?null:d.history[x.match]
 const stamp=x.at?new Date(x.at).toLocaleDateString(l('ar-EG','en-GB')):''
 const local=currency(x.competition)
 return '<div class="line44"><span>'+name(x.kind)+'<small>'+safe(r?.title||c.title(x.competition))+' • '+stamp+(full?' • '+l('موسم ','Season ')+x.season+(r?' • '+safe(r.a)+' '+safe(r.score)+' '+safe(r.b)+' • '+r.rating+'/100':''):'')+'</small></span><div class="'+(x.value>0?'gain44':'loss44')+'">'+amount(x.value)+(full&&local!=='EGP'?'<small>'+amount(x.value,local)+'</small>':'')+'</div></div>'
 }).join('')||'<p>'+l('لا توجد معاملات بعد','No entries yet')+'</p>'
 }
 body.innerHTML=html+'</div>';body.scrollTop=keep?top:0
 }
 return {open(){tab='summary';pending=notice='';filter=0;draw()},click(key){
 notice=''
 if(key.startsWith('tab-')){tab=key.slice(4);pending=''}
 else if(key.startsWith('filter-'))filter=+key.slice(7)
 else if(key.startsWith('buy-'))pending=key.slice(4)
 else if(key==='cancel')pending=''
 else if(key==='sign'||key==='confirm'&&pending){
 notice=transact(c,pending||key,grade(c.d));pending='';refresh()
 if(!document.getElementById('office').hidden)c.setup()
 }
 draw()
 }}
}
