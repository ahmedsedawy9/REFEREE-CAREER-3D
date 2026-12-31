import {lang as L} from './reviewStation.js'
import {grade,ranks,requirements} from './profession.js'
import {label} from './bilingual.js'
import {drills,cases} from './academy.js'
import {playback} from './analysis.js'
const $=id=>document.getElementById(id),t=k=>MableI18n.t(k)
function make(tag,txt,cls){
 const el=document.createElement(tag);el.textContent=txt;if(cls)el.className=cls;return el
}
function medals(r){return [r.star,...(r.awards||[])].filter(Boolean)}
const badges=[
 ['best','تقييم ٨٥ أو أكثر','Rating ≥ 85'],
 ['precise','دقة ٩٠٪ دون جائزة الأفضل','Accuracy ≥ 90% without best referee'],
 ['athlete','لياقة ٩٠٪ دون الشارتين السابقتين','Fitness ≥ 90% without either higher badge'],
 ['merit','تقييم ٦٥ فأكثر دون الشارات السابقة','Rating ≥ 65 without a higher badge'],
 ['cupStar','ختام البطولة بتقييم ٨٥ فأكثر','Competition finale rated 85+'],
 ['annualStar','متوسط تقييم ٧٥','Average rating ≥ 75'],
 ['eliteStar','مباراة بتقييم ٩٠','One rating ≥ 90'],
 ['worldStar','مباراة دولية بتقييم ٨٥','International rating ≥ 85'],
 ['finalStar','نهائي بتقييم ٨٠','Final rating ≥ 80'],
 ['assistantStar0','المساعد الأول الأفضل بدقة ٩٠٪','First assistant leads at 90% accuracy'],
 ['assistantStar1','المساعد الثاني الأفضل بدقة ٩٠٪','Second assistant leads at 90% accuracy']
]
export function menu60(c,desk,start,replay,power){
 const home=$('opening'),panel=$('panel59'),detail=$('detail59'),content=panel.querySelector('article')
 const title=panel.querySelector('h2')
 title.id='panelTitle60';panel.setAttribute('role','dialog');panel.setAttribute('aria-labelledby',title.id)
 panel.setAttribute('aria-modal','true')
 $('titleActions').insertAdjacentHTML('beforeend','<button id="quit60"></button>')
 $('brand59').querySelector('em').before(document.createElement('br'))
 home.insertAdjacentHTML('beforeend','<header id="rank60"><b></b><span></span><span></span></header><nav id="dock60"><button id="video60"></button><button id="controls60"></button></nav><aside id="recent60"><span></span><span></span></aside>')
 $('dock60').append($('academyOpen'))
 home.insertAdjacentHTML('beforeend',`
 <div id="home91">
   <div id="brand91" dir="ltr"></div>
   <div id="badge91"><small id="saved91"></small></div>
   <div id="game91">
     <div id="next91"><small></small></div>
     <div id="grid91"><button id="new91"></button></div>
   </div>
   <nav id="quick91"></nav>
 </div>`)
 // Move the live controls so the original shortcuts, search and handlers stay attached.
 $('brand91').append(...$('brand59').querySelectorAll('.crest,.wordmark'))
 $('home91').append($('screenTools'),$('credit'))
 $('badge91').append($('rank60'),$('recent60'),$('notices'),$('careerOpen'))
 $('next91').append($('fixture48'))
 $('grid91').before($('begin'))
 for(const id of ['matches59','edit35','academyOpen','cups59','stats59','awards59','settings59'])$('grid91').append($(id))
 for(const id of ['video60','controls60','help59','quit60'])$('quick91').append($(id))
 $('titlePanel').hidden=$('dock60').hidden=true
 $('license').insertAdjacentHTML('afterend','<details id="ladder60"><summary></summary><p></p><button id="offers60"></button></details>')
 document.body.insertAdjacentHTML('beforeend','<section id="sleep60" hidden><img crossorigin="anonymous" src="assets/brand/crest.svg" width="150" height="150" alt=""><strong dir="ltr">REFEREE CAREER 3D</strong><p></p><button class="primary" id="wake60"></button><small dir="ltr">Developed by ahmedsedawy</small></section>')
 let focus
 function hide(){
 panel.hidden=true;home.inert=false;$('tools').inert=false
 focus?.focus({preventScroll:true})
 }
 function open(id){
 focus=$(id);detail.replaceChildren()
 title.textContent=id==='begin'?focus.querySelector('span').textContent:focus.textContent;panel.hidden=false;panel.dataset.page=id
 home.inert=true;$('tools').inert=true;content.scrollTop=0
 $('exit59').focus({preventScroll:true})
 }
 $('exit59').onclick=hide
 panel.onclick=e=>{if(e.target===panel)hide()}
 function pair(a,b,cls=''){
 const row=make('div','','pair60 '+cls);row.append(make('span',a),make('bdi',b));detail.append(row)
 }
 function action(id,text,fn,primary=false){
 const b=make('button',text,primary?'primary':'');b.id=id
 b.onclick=()=>{hide();fn()};detail.append(b)
 }
 $('new91').onclick=()=>{
 open('new91')
 detail.append(make('p',L('ستبقى مسيرتك الحالية محفوظة. يمكنك التبديل بين المسيرات هنا.','Your current career stays saved. Switch careers here at any time.')))
 const input=make('input','')
 input.id='name91';input.maxLength=32;input.dir='auto'
 input.placeholder=L('اسم الحكم','Referee name')
 input.setAttribute('aria-label',input.placeholder)
 const error=make('p','')
 error.setAttribute('role','alert')
 detail.append(input,error)
 function activate(slot){
 if(!slot&&!input.value.trim()){input.focus();return}
 if(!c.activateCareer(slot,input.value))error.textContent=L('تعذّر الحفظ. تحقق من مساحة التخزين وأعد فتح اللعبة.','Could not save. Check storage and reopen the game.')
 }
 const create=make('button',L('إنشاء المسيرة','Create career'),'primary')
 create.id='create91';create.disabled=true
 input.oninput=()=>create.disabled=!input.value.trim()
 create.onclick=()=>activate(null)
 detail.append(create)
 const others=c.otherCareers()
 if(others.length)detail.append(make('h3',L('العودة إلى مسيرة محفوظة','Switch to a saved career')))
 for(const {slot,name,xp} of others){
 const b=make('button',(name||L('حكم','Referee'))+' · '+xp+L(' خبرة',' XP'),'switch91')
 b.onclick=()=>activate(slot);detail.append(b)
 }
 }
 function paint(){
 const d=c.d,h=d.history,r=h.at(-1),g=grade(d)
 const live=d.live66&&d.live66.fixture===c.assignment.fixture&&!c.blocked
 $('saved91').textContent=c.local?(live?L('مباراة محفوظة','Match saved'):L('مسيرة محفوظة محليًا','Career saved locally')):L('الحفظ المحلي غير متاح','Local save unavailable')
 $('new91').disabled=!c.local
 $('new91').textContent=L('بدء مسيرة جديدة','New career')
 $('stats59').textContent=L('الإحصائيات','Statistics')
 $('edit35').textContent=L('ملف الحكم','Referee profile')
 $('academyOpen').textContent=L('مركز التدريب','Training center')
 $('matches59').textContent=L('مركز المباريات','Match center')
 $('cups59').textContent=L('البطولات','Competitions')
 $('awards59').textContent=L('الإنجازات','Achievements')
 $('begin').querySelector('span').textContent=live?L('استكمال المباراة','Resume match'):L('متابعة مسيرتي','Continue career')
 $('next91').querySelector('small').textContent=c.assignment.title
 $('badge91').style.setProperty('--xpFill',((d.xp%50)*2)+'%')
 const earned=h.slice().reverse().find(x=>medals(x).length)
 const [rank,xp,rep]=$('rank60').children
 rank.textContent=(d.name?d.name+'  ·  ':'')+ranks[g]
 xp.textContent=d.xp+L(' خبرة',' XP')
 rep.textContent=L('السمعة ','Rep ')+d.rep
 const [last,award]=$('recent60').children
 last.textContent=r?L('آخر نتيجة  ','Last  ')+r.a+'  '+r.score+'  '+r.b:L('بانتظار أول مباراة','First fixture ahead')
 award.textContent=earned?'★ '+t(medals(earned).at(-1)):L('★  لم تُفتح شارة بعد','★  No badge yet')
 $('video60').textContent=h.some(x=>x.frames?.length)?L('مراجعة VAR','VAR replay'):L('تدريب VAR','VAR practice')
 $('controls60').textContent=L('التحكم','Controls')
 $('quit60').textContent=L('خروج','Exit')
 $('wake60').textContent=L('العودة إلى اللعبة','Return to game')
 $('exit59').setAttribute('aria-label',L('رجوع','Back'))
 $('offers60').textContent=L('عرض التعيينات','View appointments')
 $('ladder60').querySelector('summary').textContent=(ranks[g+1]?L('شروط الترقية إلى ','Promotion to ')+ranks[g+1]:ranks[g])+'  ·  '+c.assignment.title
 $('ladder60').querySelector('p').textContent=requirements(d).map(([k,a,b])=>(a>=b?'✓ ':'◇ ')+label(k)+'  '+a+' / '+b).join('   •   ')
 }
 $('matches59').onclick=$('offers60').onclick=()=>desk.offers()
 $('controls60').onclick=()=>{
 $('settings').click();$('soundPrefs').open=false;$('layoutPrefs').open=true
 requestAnimationFrame(()=>$('layoutPrefs').scrollIntoView({block:'start'}))
 }
 $('stats59').onclick=()=>{
 open('stats59')
 const d=c.d,h=d.history,sum=k=>h.reduce((n,x)=>n+(x[k]||0),0)
 const avg=k=>h.length?Math.round(sum(k)/h.length)+'%':'—'
 pair(L('المباريات','Matches'),h.length)
 pair(L('القرارات الصحيحة / الإجمالي','Correct / total'),sum('correct')+' / '+sum('total'))
 pair(L('متوسط الدقة','Mean accuracy'),avg('accuracy'))
 pair(L('التقييم العام','Rating'),avg('rating'))
 pair(L('إدارة المباراة','Management'),avg('management'))
 pair(L('اللياقة','Fitness'),d.fit)
 pair(L('الخبرة','XP'),d.xp)
 pair(L('السمعة','Reputation'),d.rep)
 action('medals91',L('الإنجازات','Achievements'),()=>$('awards59').click())
 action('history60',L('سجل المباريات','Match history'),()=>{$('careerOpen').click();$('tab3').click()},true)
 }
 $('awards59').onclick=()=>{
 open('awards59')
 const h=c.d.history,won=h.flatMap(medals)
 badges.forEach(([id,a,b],i)=>{
 if(i===5)detail.append(make('h3',L('جوائز كل ٦ مباريات','Every six matches')))
 const n=won.filter(k=>k===id).length
 pair((n?'★ ':'◇ ')+t(id),n?L('مفتوح × ','Earned × ')+n:L('مقفل · ','Locked · ')+L(a,b),n?'won':'')
 })
 }
 $('help59').onclick=()=>{
 open('help59')
 for(const [a,b,x,y] of [
 ['الحركة','Move','استخدم العصا أو الأسهم أو WASD. اضغط جري أو استمر بالضغط على Shift.','Move with the stick, arrows or WASD. Tap sprint or hold Shift.'],
 ['القرار','Decision','أوقف اللعب بالصافرة أو المسافة. اختر اللاعب ونوع المخالفة والبطاقة عند الحاجة ثم أكّد.','Whistle with Space. Select a player, offence and any card, then confirm.'],
 ['التنفيذ','Restart','أبعد الحائط إلى ٩٫١٥ م وانتظر جاهزية اللاعبين ثم أطلق الصافرة.','Move the wall to 9.15 m, wait for readiness, then whistle.'],
 ['الفيديو','VAR','اضغط V عند إتاحة المراجعة واتبع مسار الشاشة. راجع الإعادة ثم اتخذ قرارك.','Press V when available. Follow the path, review the clip and decide.'],
 ['الاتصال','Radio','اختر عضواً من قائمة السماعة. اضغط مطولاً على الميكروفون أو T ثم أفلت للاستماع.','Choose a headset channel. Hold the mic or T and release to listen.'],
 ['المسيرة','Career','اختر بطولة متاحة من بطولاتي. تُحفظ النتائج بعد إتمام المباراة.','Select an eligible tournament. Completed results are saved locally.']
 ])pair(L(a,b),L(x,y))
 action('adjust60',L('تخصيص التحكم','Customize controls'),()=>$('controls60').click(),true)
 }
 $('begin').onclick=()=>{
 open('begin')
 const o=c.assignment
 detail.append(make('h3',o.title),make('strong',o.a+'   ×   '+o.b,'teams60'))
 pair(L('الملعب','Venue'),o.venue)
 pair(L('الموعد','Kickoff'),new Date(o.date).toLocaleString(L('ar-EG','en-GB'),{dateStyle:'medium',timeStyle:'short'}))
 pair(L('الحكم','Referee'),c.d.name||ranks[grade(c.d)])
 action('continue60',c.blocked?L('التأهيل المطلوب','Qualification'):L('استكمال المسيرة','Continue career'),start,true)
 action('select60',L('اختيار مباراة أخرى','Select another fixture'),()=>desk.offers())
 }
 $('video60').onclick=()=>{
 const button=$('video60');button.disabled=true;button.setAttribute('aria-busy','true')
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
 try{
 let saved
 for(let i=c.d.history.length-1;i>=0&&!saved;i--)saved=cases(c.d.history[i],'clip'+i,true).reverse().find(v=>v.type!==3)
 const item=saved||drills().find(v=>v.type===0)||drills()[0]
 if(!item)return $('academyOpen').click()
 const clip=playback(item.report,item.e)
 if(clip)replay(clip,item.e,saved?item.report:{title:L('تدريب الفيديو','VAR practice')})
 else $('academyOpen').click()
 }finally{button.disabled=false;button.removeAttribute('aria-busy')}
 }))
 }
 $('quit60').onclick=()=>{
 open('quit60');c.save()
 detail.append(make('p',c.local?L('تم حفظ مسيرتك. هل تريد إنهاء جلسة اللعب؟','Career saved. End this session?'):L('تعذّر حفظ التقدم محلياً. هل تريد إنهاء الجلسة؟','Local save unavailable. End this session?')))
 action('cancel60',L('متابعة اللعب','Keep playing'),()=>{},true)
 action('confirm60',L('تأكيد الخروج','Confirm exit'),()=>{
 power(true);$('sleep60').hidden=false;home.inert=true;$('tools').inert=true
 $('sleep60').querySelector('p').textContent=L('انتهت جلسة اللعب. يمكنك إغلاق النافذة الآن.','Session ended. You can close this window.')
 $('wake60').focus()
 })
 }
 $('wake60').onclick=()=>{$('sleep60').hidden=true;home.inert=false;$('tools').inert=false;power(false)}
 function keys(e){
 if(!$('sleep60').hidden){if(e.code==='Escape')$('wake60').click();return true}
 if(!panel.hidden){if(e.code==='Escape')hide();return true}
 return false
 }
 MableI18n.onChange(paint)
 return {paint,keys}
}

// Career overview uses the same reports, awards and promotion gates as the office.
export function careerTotals93(history){
 const rated=history.filter(r=>Number.isFinite(r.rating))
 const count=(field,...keys)=>history.reduce((total,r)=>total+(r.stats?.[field]??
 (r.log||[]).filter(e=>e.member==null&&keys.includes(e.key)).length),0)
 const ids=new Map(history.filter(r=>r.offer?.i!=null).map(r=>[r.title,r.offer.i]))
 return {
 matches:history.length,success:rated.filter(r=>r.rating>=65).length,
 competitions:new Set(history.map(r=>r.offer?.i??ids.get(r.title)??r.title).filter(x=>x!=null)).size,
 rating:rated.length?Math.round(rated.reduce((n,r)=>n+r.rating,0)/rated.length):'—',
 yellow:count('yellow','yellowCard','second','coachY'),red:count('red','redCard','second','coachR'),
 penalty:count('penalty','penalty'),flag:count('flag','flag'),
 earned:[...new Set(history.flatMap(medals))]
 }
}

export function office93(c,desk,portrait,brief){
 const office=$('office'),article=office.querySelector('article'),nav=article.querySelector('nav')
 const root=make('section','')
 root.id='overview93';root.hidden=true
 nav.before(root)
 const heading=make('strong','')
 heading.id='heading93';heading.hidden=true
 $('stats').after(heading)
 const bio=office.querySelector('main')
 const note=make('div','')
 note.id='mark93';note.hidden=true;note.dir='ltr';note.textContent='Developed by ahmedsedawy'
 nav.after(note)
 const icon=(key)=>'<i aria-hidden="true" style="--pic:url(assets/brand/'+key+'.svg)"></i>'
 const button=(id,key,txt)=>'<button id="'+id+'">'+icon(key)+'<span>'+txt+'</span></button>'
 const leave=id=>()=>{$('officeBack').click();$(id).click()}
 const actions={
 manage93:leave('matches59'),records93:()=>$('tab3').click(),
 offers93:()=>desk.offers(),video93:leave('video60'),profile93:leave('edit35'),
 awards93:leave('awards59'),settings93:leave('settings59'),
 brief93:()=>{$('officeBack').click();brief()},
 bio93:()=>{show(false);$('refName').focus()},
 }
 function show(on){
 office.classList.toggle('overview93',on)
 root.hidden=heading.hidden=note.hidden=!on
 $('stats').hidden=on
 if(on){
 bio.hidden=true
 paint()
 }else if($('tab0').classList.contains('active'))bio.hidden=false
 article.scrollTop=0
 }
 function paint(){
 if(!office.classList.contains('overview93'))return
 const d=c.d,g=grade(d),o=c.assignment,s=careerTotals93(d.history)
 const loc=L('ar-EG','en-GB'),date=new Date(o.date)
 const gates=requirements(d)
 const xpGoal=gates.find(([k])=>k==='الخبرة')?.[2]
 const work=gates.filter(([,a,b])=>b>0)
 if(d.remedial>d.tests)work.push([L('اختبارات إعادة التأهيل','Remedial tests'),d.tests,d.remedial])
 const done=work.filter(([,a,b])=>a>=b).length
 const pct=work.length?Math.round(done*100/work.length):100
 const metrics=[
 ['pitch',L('المباريات','Matches'),s.matches],
 ['profile',L('ناجحة · 65 فأعلى','Rated 65+'),s.success],
 ['yellow',L('بطاقات صفراء','Yellow cards'),s.yellow],
 ['red',L('بطاقات حمراء','Red cards'),s.red],
 ['whistle',L('ركلات الجزاء','Penalties'),s.penalty],
 ['flag',L('قرارات التسلل','Offsides'),s.flag],
 ['medal',L('متوسط التقييم','Avg. rating'),s.rating]]
 const links=[
 ['manage93','pitch',L('إدارة المباريات','Matches')],['records93','history',L('سجل المباريات','History')],
 ['offers93','list',L('التعيينات','Appointments')],['video93','video',L('تقنية الفيديو','VAR review')],
 ['profile93','person',L('ملف الحكم','Profile')],['awards93','medal',L('الإنجازات','Awards')],
 ['settings93','gear',L('الإعدادات','Settings')]]
 heading.textContent=L('مسيرة الحكم','Referee career')
 $('tab0').textContent=L('لوحة المسيرة','Overview')
 root.innerHTML=`
 <div class="top93">
 <section class="id93">
 <div class="picture93"><canvas id="face93" width="360" height="420"></canvas><img id="photo93" crossorigin="anonymous" alt="" hidden></div>
 <div class="info93">
 <small id="grade93"></small>
 <strong id="name93"></strong>
 <span id="country93"></span>
 <div class="numbers93"><span><b>${s.matches}</b>${L('مباراة','Matches')}</span><span><b>${s.competitions}</b>${L('بطولة','Events')}</span><span><b>${s.rating}</b>${L('التقييم','Rating')}</span></div>
 ${button('bio93','person',L('تعديل البيانات','Edit details'))}
 </div></section>
 <section class="up93">
 <div class="row93"><small>${icon('cup')}${c.blocked?L('التأهيل مطلوب','Qualification required'):L('التعيين القادم','Next assignment')}</small><time id="date93"></time></div>
 <bdi id="comp93"></bdi>
 <div id="duel93"><bdi></bdi><b dir="ltr"></b><bdi></bdi></div>
 <div id="venue93"></div>
 ${button('brief93','list',L('عرض تفاصيل التعيين','Appointment details'))}
 </section></div>
 <div class="links93">${links.map(x=>button(...x)).join('')}</div>
 <div class="progress93">
 <div class="row93"><strong id="nextGrade93"></strong><b dir="ltr">${d.xp}${xpGoal?' / '+xpGoal:''} XP</b></div>
 <div class="track93" role="progressbar" aria-labelledby="nextGrade93" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
 <details id="goals93"><summary>${L('شروط الترقية','Promotion criteria')}　<bdi dir="ltr">${done} / ${work.length}</bdi>　·　${pct}%</summary><div></div></details>
 <div id="won93"></div>
 </div>
 <h3>${icon('history')}${L('إحصائيات المسيرة','Career statistics')}</h3>
 <div class="metrics93">${metrics.map(([pic,k,v])=>'<div>'+(pic==='yellow'||pic==='red'?'<i class="'+pic+'93"></i>':icon(pic))+'<b>'+v+'</b><span>'+k+'</span></div>').join('')}</div>
 <div id="trendNG" hidden></div>
 <h3>${icon('list')}${L('إدارة المسيرة','Career management')}</h3>`
 const trend=$('trendNG')
 const recent=d.history.filter(x=>Number.isFinite(x.rating)).slice(-8)
 if(recent.length){
 trend.hidden=false
 trend.append(make('h3',L('تقييم آخر المباريات','Recent match ratings')))
 const chart=make('div','')
 for(const r of recent){
 const column=make('div','')
 const bar=make('i','')
 bar.style.height=Math.min(100,Math.max(0,r.rating))+'%'
 column.append(make('b',r.rating),bar,make('small',r.a+' · '+r.b))
 chart.append(column)
 }
 trend.append(chart)
 }
 const put=(id,text)=>$(id).textContent=text
 put('grade93',ranks[g]+'  ·  '+L('المستوى ','Level ')+(1+Math.floor(d.xp/50)))
 put('name93',d.name||t('rookie'))
 put('country93',d.nation||L('الجنسية غير محددة','Nationality unset'))
 put('date93',date.toLocaleDateString(loc,{day:'numeric',month:'short',year:'numeric'}))
 put('comp93',o.title)
 const [home,time,away]=$('duel93').children
 home.textContent=o.a;away.textContent=o.b
 document.querySelectorAll('#board svg').forEach((badge,i)=>{
 if(i<2)[home,away][i].prepend(badge.cloneNode(true))
 })
 time.textContent=date.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})
 put('venue93',o.venue+'  ·  '+t('roleRef'))
 put('nextGrade93',ranks[g+1]?L('نحو ','Next • ')+ranks[g+1]:L('أعلى رتبة · ','Top rank • ')+ranks[g])
 $('goals93').hidden=!work.length
 for(const [k,a,b] of work){
 const row=make('div','',a>=b?'met93':'')
 row.append(make('span',(a>=b?'✓ ':'◇ ')+label(k)),make('bdi',a+' / '+b))
 row.lastChild.dir='ltr';$('goals93').lastChild.append(row)
 }
 put('won93',s.earned.length?s.earned.map(id=>'★ '+t(id)).join('　'):L('لم تُفتح إنجازات بعد','No awards yet'))
 $('video93').lastChild.textContent=$('video60').textContent
 if(d.photo){
 $('photo93').onerror=()=>{$('photo93').hidden=true;portrait($('face93'))}
 $('photo93').hidden=false;$('photo93').src=d.photo
 }else portrait($('face93'))
 for(const [id,fn] of Object.entries(actions))if($(id))$(id).onclick=fn
 }
 c.onOffice93=()=>{if(!office.hidden)paint()}
 return show
}
