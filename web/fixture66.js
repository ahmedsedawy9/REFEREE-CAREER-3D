import {competitions as list,season,officials,dressSquads,playerLook} from './competitions.js'
import {ranks,grade,needed} from './profession.js'
import {lang as L} from './reviewStation.js'
const $=id=>document.getElementById(id),t=k=>MableI18n.t(k)
const cap=[18500,38000,72000]
const text=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const first='آدم سامر مالك خالد يوسف كريم علي أحمد رامز زياد ياسر فهد نادر محمد محمود حسام عمر'.split(' ')
const last='نجم عادل منصور كمال هلال عوض أمين سالم عاصم فهمي سليمان شريف زكي رامي جمال سليم خليل'.split(' ')
const firstEn='Adam Samer Malek Khaled Youssef Karim Ali Ahmed Ramez Ziad Yasser Fahd Nader Mohamed Mahmoud Hossam Omar'.split(' ')
const lastEn='Najm Adel Mansour Kamal Hilal Awad Amin Salem Assem Fahmy Soliman Sherif Zaki Ramy Gamal Selim Khalil'.split(' ')
export function roster(o,side,n,en=MableI18n.locale==='en'){
 n=o.squads?.[side]?.find(a=>a.number===n)?.slot??n
 const seed=o.i*4+o.pair[side]
 return (en?firstEn:first)[(seed+n*3)%17]+' '+(en?lastEn:last)[(seed*7+n+Math.floor(seed/17))%17]
}
export function bindTeams(m){
 const o=m.prep.offer
 for(const p of m.players){
 const seed=o.i*4+o.pair[p.team]
 p.skill=.78+((p.role-1)*7+seed)%11*.023;p.temper=((p.role-1)*5+seed)%9
 p.playerName=roster(o,p.team,p.n);p.captain=p.role===7
 }
 m.expertise=o.crewLevel
}
export function fixtureHub(c,refresh,start,resume,desk){
 const panel=document.createElement('div')
 panel.id='fixtures66';panel.hidden=true
 document.body.append(panel)
 let i,pair,venue,crew,weather,hour,view=0,group=0
 const state=()=>{const s=c.state(i);return s.round===s.bracket.length?{...season(),year:s.year+1}:s}
 function load(j){
 i=j;const o=c.offer(i)
 pair=0;venue=o.stadium;crew=o.unit;weather=o.weather;hour=new Date(o.date).getHours()
 }
 function open(j,sel=0,section=0){load(Number.isInteger(j)?j:c.current);pair=sel;view=section;group=0;panel.hidden=false;$('opening').inert=true;draw()}
 function close(){panel.hidden=true;$('opening').inert=false}
 const choices=(id,name,items,value)=>'<label>'+name+'<select id="'+id+'">'+items.map(([k,s])=>'<option value="'+k+'" '+(value===k?'selected':'')+'>'+text(s)+'</option>').join('')+'</select></label>'
 const filters66=[()=>true,v=>!v[2],v=>v[2]&&v[1]<3,v=>v[1]===3,v=>v[1]===4,v=>v[1]===4,(v,j)=>v[4]>=5||c.offer(j).final]
 function draw(){
 const o=c.offer(i),s=state(),round=s.bracket[s.round],clubs=c.names(i),names=round[pair].map(n=>clubs[n]),ok=c.eligible(i),fixed=c.d.journeys?.[o.fixture]?.state&&c.d.journeys[o.fixture].state!=='plan'
 const date=new Date(o.date);date.setHours(hour)
 const info={...o,pair:round[pair]}
 const categories=L(['كل المسابقات','الدوريات المحلية','الكؤوس المحلية','القارية','الدولية','المنتخبات','الكبرى والنهائيات'],['All competitions','Domestic leagues','Domestic cups','Continental','International','National teams','Majors & finals'])
 const tabs=L(['التعيينات','الملعب','الطاقم','التفاصيل','السجل'],['Fixtures','Stadium','Crew','Briefing','History'])
 const dateText=date.toLocaleString(L('ar-EG','en-GB'),{dateStyle:'medium',timeStyle:'short'})
 const stage=o.final?L('النهائي','Final'):list[i][2]?L('نصف النهائي','Semi-final'):L('الجولة ','Round ')+(s.round+1)
 const surface=weather===7?L('ثلج','Snow'):[2,3].includes(weather)?L('عشب مبلل','Wet turf'):L('عشب طبيعي','Grass')
 const rank=needed(i,c.tier(i))
 const row=(a,b)=>'<div class="row66"><span>'+text(a)+'</span><b>'+text(b)+'</b></div>'
 let html=''
 if(!view){
 const tests=filters66
 const options=list.flatMap((v,j)=>tests[group](v,j)?[[j,(c.eligible(j)?'':'◇ ')+c.title(j)]]:[])
 html=choices('class66',L('التصنيف','Category'),categories.map((k,j)=>[j,k]),group)+choices('cup66',L('البطولة','Competition'),options,i)
 html+=round.map(([a,b],j)=>'<button data-pair="'+j+'" class="fixtureRow '+(pair===j?'chosen':'')+'"><b>'+text(clubs[a])+' × '+text(clubs[b])+'</b><span>'+(pair===j?'✓ ': '')+stage+'</span></button>').join('')
 html+=row(L('حالة التعيين','Status'),!ok?L('يتطلب رتبة ','Requires ')+ranks[rank]+L(' وشروط التأهيل',' & eligibility'):c.blocked?L('اختبار إلزامي','Test required'):i===c.current&&!pair&&c.d.accepted?L('مقبول','Accepted'):L('متاح','Available'))
 html+='<button id="offers66">'+L('جدول التعيينات والاعتذار','All appointments & declines')+'</button>'
 }else if(view===1){
 html=choices('venue66',L('الملعب والسعة','Venue & capacity'),cap.map((n,k)=>[k,t('venue'+k)+' · '+n.toLocaleString()]),venue)
 html+=choices('sky66',L('الطقس','Weather'),Array.from({length:8},(_,k)=>[k,t('weather'+k)]),weather)
 html+=choices('hour66',L('الإضاءة','Lighting'),[[13,L('ظهراً','Noon')],[16,L('عصراً','Afternoon')],[18,L('غروب','Sunset')],[20,L('ليلاً','Night')]],hour)
 html+=row(L('الأرضية','Surface'),surface)
 html+='<p>'+(fixed?L('موعد السفر مؤكد، لا يمكن تغيير الساعة.','Travel confirmed. Kickoff locked.'):L('تتغير الإضاءة مع موعد البداية.','Light follows kickoff time.'))+'</p>'
 }else if(view===2){
 html=choices('unit66',L('مجموعة الحكام','Crew'),[[0,L('تكليف اللجنة','Assigned')],[1,L('طاقم بديل','Alternate')],[2,L('طاقم متمرس','Experienced')]],crew)
 html+=row(L('الحكم الرئيسي','Referee'),c.d.name||ranks[grade(c.d)])+c.crew(i,crew).map((n,j)=>row(t('role'+j),n)).join('')
 html+='<p>'+L('خبرة المساندة','Support experience')+' '+c.experience(i,crew)+'/5 · '+L('تؤثر في مواكبة خط التسلل.','Affects line tracking.')+'</p>'
 }else if(view===3){
 dressSquads(c.d,info)
 html=row(L('المراقب','Observer'),o.observer)+row(L('التبديلات لكل فريق','Subs per team'),o.pressure>2?5:3)
 html+='<p>'+text(t(o.final?'final':'leagueRule'))+' · '+(o.pressure>2?L('راقب الاعتراضات وحدود منطقة الجزاء.','Watch dissent and box edges.'):L('نسّق الراية المؤجلة مع المساعدين.','Coordinate delayed flags.'))+' '+([2,3,7].includes(weather)?L('انتبه للانزلاقات.','Watch for slips.'):'')+'</p>'
 html+=names.map((name,j)=>'<details><summary>'+text(name)+' · '+L('القائد ','Captain ')+roster(info,j,info.squads[j][6].number)+'</summary>'+info.squads[j].map(({number},k)=>row((k===11?L('البدلاء · ','Bench · '):'')+number,roster(info,j,number))).join('')+'</details>').join('')
 }else html=c.d.history.slice().reverse().map(r=>row(r.title+' · '+r.a+' '+r.score+' '+r.b,r.rating+'/100')).join('')||'<p>'+L('لا توجد مباريات مكتملة بعد','No completed matches yet')+'</p>'
 const saved=c.d.live66
 panel.innerHTML='<article><header><h2>'+L('اختيار المباراة','Match centre')+'</h2><button id="back66">'+L('رجوع','Back')+'</button></header><div class="grid66"><div id="card66"><canvas id="preview66"></canvas><div><strong>'+text(o.title)+'</strong><small>'+stage+'　·　'+'★'.repeat(o.pressure)+'</small><div id="duel66" dir="ltr">'+names.map((name,j)=>'<b>'+$('board').querySelectorAll('svg')[j].outerHTML+text(name)+'</b>').join('<em>×</em>')+'</div><span>'+text(t('venue'+venue))+'　·　'+text(t('weather'+weather))+'</span><time>'+dateText+'</time></div></div><main><nav>'+tabs.map((a,j)=>'<button data-view="'+j+'" class="'+(j===view?'chosen':'')+'">'+a+'</button>').join('')+'</nav><div id="body66">'+html+'</div></main></div><footer>'+(saved&&saved.fixture===c.assignment.fixture&&!c.blocked?'<button id="resume66">'+L('استكمال ','Resume ')+text(c.assignment.a)+' · '+Math.floor(saved.time)+'″</button>':'')+'<button class="primary" id="continue60" '+(ok?'':'disabled')+'>'+(c.blocked?L('التأهيل المطلوب','Qualification'):L('بدء المباراة','Start match'))+'</button></footer></article>'
 const change=(id,fn)=>{if($(id))$(id).onchange=e=>{fn(+e.target.value);draw()}}
 change('class66',k=>{group=k;load(list.findIndex(filters66[k]))});change('cup66',load)
 change('sky66',v=>weather=v);change('hour66',v=>hour=v);change('venue66',v=>venue=v);change('unit66',v=>crew=v)
 if(fixed&&$('hour66'))$('hour66').disabled=true
 $('back66').onclick=close
 if($('offers66'))$('offers66').onclick=()=>{close();desk.offers()}
 if($('resume66'))$('resume66').onclick=()=>{close();resume(saved)}
 $('continue60').onclick=()=>{
 if(!c.eligible(i))return
 if(c.blocked){close();start();return}
 if(saved&&!confirmStart){confirmStart=true;$('continue60').textContent=L('تأكيد استبدال المباراة الجارية','Replace match in progress?');return}
 c.d.seasons[i]=s
 if(pair)round.reverse()
 c.selected=c.d.active=i;c.d.accepted=true
 c.d.pick66={fixture:o.fixture,venue,weather,hour,crew,n:c.d.history.length}
 delete c.d.live66
 refresh();close();start()
 }
 let confirmStart=false
 }
 panel.onclick=e=>{
 const d=e.target.closest('button')?.dataset
 if(d?.view!=null){view=+d.view;draw()}
 if(d?.pair!=null){pair=+d.pair;draw()}
 }
 $('matches59').onclick=open
 $('begin').onclick=()=>{open();if(!panel.hidden)$('resume66')?.click()}
 return {open,get active(){return !panel.hidden},close,get scene(){return {venue,weather,hour}},copy(canvas){
 const dest=$('preview66')
 if(!dest)return
 const w=Math.round(dest.clientWidth),h=Math.round(dest.clientHeight)
 if(!w||!h)return
 if(dest.width!==w||dest.height!==h){dest.width=w;dest.height=h}
 const f=Math.max(w/canvas.width,h/canvas.height)
 dest.getContext('2d').drawImage(canvas,(w-canvas.width*f)/2,(h-canvas.height*f)/2,canvas.width*f,canvas.height*f)
 }}
}

const clubAr={"Accra": "أكرا", "Alexandria": "الإسكندرية", "Argentina": "الأرجنتين", "Aswan": "أسوان", "Barcelona": "برشلونة", "Berlin": "برلين", "Brazil": "البرازيل", "Bremen": "بريمن", "Cairo": "القاهرة", "Casablanca": "الدار البيضاء", "Dakar": "داكار", "Delta": "الدلتا", "Dortmund": "دورتموند", "Egypt": "مصر", "Fayoum": "الفيوم", "France": "فرنسا", "Germany": "ألمانيا", "Giza": "الجيزة", "Ismailia": "الإسماعيلية", "Italy": "إيطاليا", "Lagos": "لاغوس", "Leeds": "ليدز", "Lille": "ليل", "Lisbon": "لشبونة", "Liverpool": "ليفربول", "London": "لندن", "Lyon": "ليون", "Madrid": "مدريد", "Manchester": "مانشستر", "Mansoura": "المنصورة", "Milano": "ميلانو", "Minya": "المنيا", "Morocco": "المغرب", "Munich": "ميونخ", "Napoli": "نابولي", "Nice": "نيس", "Nigeria": "نيجيريا", "Nile": "النيل", "Paris": "باريس", "Port Said": "بورسعيد", "Qena": "قنا", "Rabat": "الرباط", "Roma": "روما", "Rome": "روما", "Sahel": "الساحل", "Senegal": "السنغال", "Sevilla": "إشبيلية", "Spain": "إسبانيا", "Suez": "السويس", "Tanta": "طنطا", "Torino": "تورينو", "Tunis": "تونس", "Valencia": "فالنسيا", "Wadi": "الوادي"}
const leagueAr=["الدوري المصري • الدرجة الثالثة", "كأس المحافظات", "الدوري المصري • الدرجة الثانية", "الدوري المصري الممتاز", "كأس مصر", "الدوري الإنجليزي", "الدوري الإسباني", "الدوري الإيطالي", "الدوري الألماني", "الدوري الفرنسي", "كأس الكونفدرالية الأفريقية", "دوري أبطال أفريقيا", "الدوري الأوروبي", "دوري أبطال أوروبا", "كأس الأمم الأفريقية", "دوري الأمم", "كأس العالم"]
const leagueEn='Egyptian Third Division|Local Cup|Egyptian Second Division|Egyptian Premier League|Egypt Cup|English League|Spanish League|Italian League|German League|French League|CAF Confederation Cup|CAF Champions League|Europa League|Champions League|Africa Cup of Nations|Nations League|World Cup'.split('|')
const officialsEn='Omar Salem|Ali Hamad|Tarek Fawzy|Ramy Saad|Gamal Hassan|Yahya Samir|Walid Youssef|Amr Mahmoud'.split('|')
const normalize=q=>String(q).toLowerCase().normalize('NFKD').replace(/[\u0640\u064b-\u065f\u0300-\u036f]/g,'').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,n=>'٠١٢٣٤٥٦٧٨٩'.indexOf(n)).trim()
export function directory(c,studio,fixture){
 const root=document.createElement('div')
 root.hidden=true;root.id='directory99';document.body.append(root)
 const btn=document.createElement('button')
 btn.id='find99';btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><span></span>'
 $('screenTools').append(btn)
 function labels(){btn.title=btn.ariaLabel=L('البحث وتخصيص اللاعبين','Search and edit players');btn.lastChild.textContent=L('بحث','Search')}
 labels();MableI18n.onChange(labels)
 let rows=[],max=24
 const close=()=>{root.hidden=true;$('opening').inert=false;rows=[];btn.focus()}
 function index(){
 rows=[]
 function add(type,name,sub,other,action,extra={}){
 rows.push({type,name,sub,action,...extra,rank:normalize(name),key:normalize([name,sub,other,extra.num].join(' '))})
 }
 add(1,c.d.name||L('الحكم الرئيسي','Main referee'),c.d.nation||L('ملفي','My profile'),c.d.profID||'',()=>{close();$('edit35').click()},{nation:c.d.nation})
 const en=MableI18n.locale==='en',roles=['حارس مرمى','مدافع','وسط','مهاجم','بديل'],eng=['Goalkeeper','Defender','Midfielder','Forward','Substitute']
 list.forEach((league,i)=>{
 const title=c.title(i),competition=leagueAr[i]+' '+leagueEn[i],teams=c.names(i),state=c.state(i)
 const round=(state.bracket[state.round]||season().bracket[0])
 const open=(j=0)=>{close();fixture(i,j)}
 add(3,title,c.eligible(i)?L('متاحة','Available'):L('مقفلة','Locked'),competition,()=>open(),{i})
 round.forEach(([h,a],j)=>add(4,teams[h]+' × '+teams[a],title,[competition,league[3][h],league[3][a],clubAr[league[3][h]],clubAr[league[3][a]]].join(' '),()=>open(j),{i}))
 c.crew(i).forEach((n,r)=>{let english=officialsEn[officials.indexOf(n)];add(1,en?english:n,t('role'+r)+' · '+title,n+' '+english+' '+competition,()=>{open();root.hidden=true;$('fixtures66').querySelector('[data-view="2"]').click()},{i})})
 teams.forEach((team,club)=>{
 const code=league[3][club],aliases=team+' '+code+' '+clubAr[code],nation=i>=14?code:''
 const key=i+'-'+club
 add(2,team,title,aliases+' '+competition,()=>{$('type99').value=0;$('team99').value=key;$('query99').value='';draw()},{i,keyClub:key})
 const offer={i,pair:[club]}
 for(let slot=1;slot<=17;slot++){
 const num=playerLook(c.d,i,club,slot).number,role=slot===1?0:slot<=5?1:slot<=8?2:slot<=11?3:4
 const name=roster(offer,0,slot),position=(en?eng:roles)[role]
 const info={i,club,slot,team,name,position,back:()=>{root.hidden=false;index();draw()}}
 add(0,name,team+' · '+position+' · '+title,[roster(offer,0,slot,!en),aliases,roles[role],eng[role],competition].join(' '),()=>{root.hidden=true;$('opening').inert=false;studio.editPlayer(info)},{num,i,role,keyClub:key,nation})
 }
 })
 })
 }
 function draw(keep=false){
 if(!keep)max=24
 const value=id=>$(id+'99').value,q=normalize(value('query')),tokens=q.split(/\s+/)
 let results=[]
 for(const item of rows){
 if(value('type')&&+value('type')!==item.type||value('team')&&value('team')!==item.keyClub||value('role')&&+value('role')!==item.role||value('nation')&&value('nation')!==item.nation)continue
 if(!tokens.every(k=>/^#?\d+$/.test(k)?item.num===+k.replace('#',''):item.key.includes(k)))continue
 item.order=item.rank===q?0:item.rank.startsWith(q)?1:item.rank.includes(q)?2:3
 results.push(item)
 }
 results.sort((a,b)=>a.order-b.order||a.type-b.type||Number(b.i===c.current)-Number(a.i===c.current))
 const box=$('hits99')
 box.replaceChildren();if(!keep)box.scrollTop=0
 $('count99').textContent=results.length+' '+L('نتيجة','results')
 if(!results.length)box.textContent=L('لم نجد نتيجة. جرّب اسماً أو رقماً آخر.','No results. Try another name or number.')
 for(const a of results.slice(0,max)){
 const row=document.createElement('button'),b=document.createElement('b'),small=document.createElement('small'),number=document.createElement('i')
 number.textContent=a.num?'#'+a.num:['','◎','◆','★','VS'][a.type];number.dir='ltr'
 b.textContent=a.name;small.textContent=a.sub;row.dataset.type=a.type;row.append(number,b,small)
 row.onclick=()=>{root.hidden=true;$('opening').inert=false;a.action();if(!root.hidden)$('opening').inert=true}
 if(a.type===2)row.onclick=a.action
 box.append(row)
 }
 if(results.length>max){const more=document.createElement('button');more.textContent=L('عرض المزيد','Load more');more.onclick=()=>{max+=24;draw(true)};box.append(more)}
 }
 btn.onclick=()=>{
 root.innerHTML='<article><header><h2></h2><button id="leave99"></button></header><input id="query99" type="search" autocomplete="off"><div id="filters99"></div><strong id="count99"></strong><div id="hits99"></div></article>'
 root.querySelector('h2').textContent=L('دليل اللعبة · تخصيص اللاعبين','Game directory · Player studio')
 $('leave99').textContent=L('رجوع','Back');$('leave99').onclick=close
 $('query99').placeholder=L('اسم، رقم القميص، النادي أو المركز…','Name, shirt number, team or position…')
 function filter(key,name,opts){
 const el=document.createElement('select');el.id=key+'99';el.ariaLabel=name;el.add(new Option(name,''));opts.forEach(([v,caption])=>el.add(new Option(caption,v)))
 el.onchange=()=>draw();$('filters99').append(el)
 }
 const seq=arr=>arr.map((n,i)=>[i,n])
 filter('type',L('الكل','All'),seq(L(['اللاعبون','الحكام','الفرق','البطولات','المباريات'],['Players','Officials','Teams','Competitions','Matches'])))
 filter('team',L('الفريق','Team'),list.flatMap((_,i)=>c.names(i).map((team,j)=>[i+'-'+j,team+' · '+c.title(i)])))
 filter('role',L('المركز','Position'),seq(L(['حارس مرمى','مدافع','وسط','مهاجم','بديل'],['Goalkeeper','Defender','Midfielder','Forward','Substitute'])))
 filter('nation',L('الجنسية المسجّلة','Nationality'),[...new Set([...list.slice(14).flatMap(a=>a[3]),c.d.nation].filter(Boolean))].map(n=>[n,L(clubAr[n]||n,n)]))
 $('query99').oninput=()=>draw()
 index();draw();root.hidden=false;$('opening').inert=true;$('query99').focus()
 }
 return {get active(){return !root.hidden},close}
}
