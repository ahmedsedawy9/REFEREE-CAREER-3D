import {lang as L} from './reviewStation.js'
const $=id=>document.getElementById(id)
const defaults={shade:2,lit:2,fansDetail:2,grass:2,fxDetail:2,limit:0,cam:'follow',turn:100,tracking:100,shake:true,autoRun:false,text:100,challenge:100,pace:100,half:90,repeat:false,alerts:true,help:true,video:true,counter:false}
export const cfg={...defaults}
try{
 const data=JSON.parse(localStorage.rc65)
 for(const k in defaults)if(typeof data?.[k]===typeof defaults[k])cfg[k]=data[k]
}catch{}
const graph=['shade','lit','fansDetail','grass','fxDetail']
export function settings65(mix,update){
 const box=$('pause').querySelector('article'),head=box.querySelector('h2')
 const names=[['الرسومات','Graphics','pitch'],['الصوت','Audio','whistle'],['الكاميرا','Camera','camera'],['التحكم','Controls','flag'],['العرض','Display','globe'],['اللعب','Match','cup']]
 const labels=[],options=[]
 function local(el,a,b){labels.push([el,a,b]);el.textContent=L(a,b);return el}
 function add(parent,tag,id,a,b){
 const el=document.createElement(tag);if(id)el.id=id;parent.append(el)
 return a?local(el,a,b):el
 }
 const title=head.firstChild;title.removeAttribute('data-i18n');local(title,'إعدادات اللعبة','Game settings')
 const nav=add(box,'nav','tabs65'),area=add(box,'main','pages65')
 const pages=names.map(([a,b,icon],i)=>{
 const btn=add(nav,'button','tab65'+i,a,b);btn.style.setProperty('--ico','url(assets/brand/'+icon+'.svg)')
 btn.onclick=()=>tab(i)
 return add(area,'div','page65'+i)
 })
 function tab(i){pages.forEach((p,j)=>{p.hidden=i!==j;$('tab65'+j).classList.toggle('chosen',i===j)});area.scrollTop=0}
 const foot=add(box,'footer','foot65')
 const reset=add(foot,'button','all65','استعادة الافتراضي','Reset all')
 foot.append($('restart'),$('close'))
 const prompt=add(box,'div','confirm65');prompt.hidden=true
 add(prompt,'strong','','هل تريد استعادة جميع الإعدادات؟ ستبقى المسيرة محفوظة.','Restore all settings? Career data will be kept.')
 add(prompt,'button','no65','إلغاء','Cancel').onclick=()=>prompt.hidden=true
 const yes=add(prompt,'button','yes65','تأكيد','Confirm')
 reset.onclick=()=>prompt.hidden=false
 const move=(p,...ids)=>ids.forEach(id=>p.append($(id).closest('label')||$(id)))
 const [graphics,sound,cam,pad,display,game]=pages
 function input(page,k,a,b,type,desc){
 const row=add(page,'label'),name=add(row,'span','',a,b)
 if(desc)add(name,'small','',...desc)
 const el=add(row,Array.isArray(type)?'select':'input',k+'65')
 if(Array.isArray(type)){
 for(const [v,ar,en] of type){const item=new Option(ar,v);el.add(item);local(item,ar,en||ar)}
 }else if(type==='range'){
 el.type=type;el.min=45;el.max=155;el.step=5
 }else el.type='checkbox'
 const field=el.type==='checkbox'?'checked':'value'
 el[field]=cfg[k]
 options.push(()=>el[field]=cfg[k])
 el.oninput=()=>{
 cfg[k]=typeof defaults[k]==='number'?Number(el[field]):el[field]
 if(graph.includes(k)){$('detail').selectedIndex=4;saveDetail()}
 apply(k)
 }
 }
 const qualities=[[1,'منخفضة','Low'],[2,'متوسطة','Medium'],[3,'عالية','High']]
 move(graphics,'detail','clarity')
 const custom=new Option('مخصصة','custom');$('detail').add(custom);local(custom,'مخصصة','Custom')
 const saveDetail=()=>{try{localStorage.setItem('rc-render-detail',$('detail').selectedIndex)}catch{}}
 try{if(localStorage.getItem('rc-render-detail')==='4')$('detail').selectedIndex=4}catch{}
 add($('detail').closest('label').firstChild,'small','','تضبط مستويات التفاصيل معاً.','Sets all detail levels.')
 const hints=add(graphics,'small','','خفض الدقة يقلل عدد البكسلات المرسومة.','Lower resolution renders fewer pixels.')
 input(graphics,'shade','ظلال اللاعبين','Player shadows',qualities,['المنخفضة تُخفي الظلال البعيدة.','Low hides distant shadows.'])
 input(graphics,'lit','الإضاءة','Lighting',qualities,['العالية تضيف لمعاناً وإضاءة جانبية.','High adds flares and rim lighting.'])
 input(graphics,'fansDetail','كثافة الجمهور','Crowd',qualities,['زيادة الصفوف ترفع عدد المجسمات.','More rows draw more models.'])
 input(graphics,'grass','العشب','Turf',qualities,['ترشيح أوضح عند النظر بزاوية، بكلفة أعلى.','Sharper angles cost more texture samples.'])
 input(graphics,'fxDetail','المؤثرات','Effects',qualities,['تزيد قطرات المطر وآثار الالتحام.','Higher rain and impact particle count.'])
 input(graphics,'limit','حد الإطارات','FPS cap',[[0,'حسب الشاشة','Display'],[30,'30'],[45,'45'],[60,'60']],['خفض الحد يوفر الطاقة.','Lower caps save power.'])
 input(graphics,'counter','قياس الإطارات داخل المباراة','Live FPS')
 const warn=add(graphics,'p','heavy65','قد ترفع التفاصيل العالية استهلاك الطاقة والحرارة.','High detail can increase power and heat.')
 const rec=(navigator.deviceMemory||4)<=3||(navigator.hardwareConcurrency||4)<=4?1:2
 const recommend=add(graphics,'button','suggest65',rec===1?'المقترح للجهاز • منخفضة':'المقترح للجهاز • متوسطة',rec===1?'Recommended • Low':'Recommended • Medium')
 recommend.onclick=()=>preset(rec)
 add(graphics,'button','economy65','توفير الطاقة','Battery saver').onclick=()=>{cfg.limit=30;preset(1);setIndex('clarity',2)}
 const hardware=add(graphics,'details');add(hardware,'summary','','معلومات الجهاز','Device info')
 hardware.ontoggle=()=>{if(hardware.open){hardware.querySelector('p')?.remove();add(hardware,'p').textContent=innerWidth+' × '+innerHeight+' · DPR '+devicePixelRatio+' · CPU × '+(navigator.hardwareConcurrency||'—')}}
 const mute=add(sound,'button','mute65')
 mute.onclick=()=>{$('audio').click();muteLabel()}
 function muteLabel(){mute.textContent=mix.settings.muted?L('تشغيل الصوت','Unmute'):L('كتم الصوت','Mute')}
 move(sound,'soundPrefs')
 const prefs=$('soundPrefs');prefs.open=true
 const radio=add(prefs,'label');add(radio,'span','','الاتصالات اللاسلكية','Radio')
 const vol=add(radio,'input','wire65');vol.type='range';vol.value=mix.settings.radio
 const meter=add(radio,'output');meter.textContent=vol.value+'%'
 vol.oninput=()=>{mix.settings.radio=+vol.value;meter.textContent=vol.value+'%';mix.update()}
 let clip,timer
 function silence(){clearTimeout(timer);clip?.pause()}
 const samples={whistles:'whistle',players:'tackle',fans:'chant',fx:'kick',voice:'arStart',music:'match',wire65:'pttClick'}
 for(const [k,v] of Object.entries(samples)){
 const btn=add($(k).closest('label'),'button');btn.textContent='▶'
 btn.setAttribute('aria-label',L('معاينة','Preview')+' '+$(k).closest('label').firstChild.textContent)
 btn.onclick=e=>{
 e.preventDefault();silence()
 if(mix.settings.muted)return
 const sample=mix.load(k==='voice'&&mix.english&&mix.settings.voiceLang==='en'?'enStart':v);clip=sample.a.cloneNode();clip.loop=false;clip.volume=sample.gain*$(k).value/100
 clip.play().catch(()=>{});timer=setTimeout(silence,2500)
 }
 }
 input(cam,'cam','الكاميرا المفضلة','Preferred camera',[['follow','خلف الحكم','Follow'],['close','قريبة','Close'],['wide','واسعة','Wide'],['tv','تلفزيونية','TV']])
 input(cam,'turn','حساسية الدوران','Turn sensitivity','range')
 input(cam,'tracking','سرعة التتبع','Tracking speed','range')
 move(cam,'zoom59','cinema');input(cam,'shake','اهتزاز الالتحامات','Impact shake')
 move(pad,'touch','edit62')
 input(pad,'autoRun','الجري عند دفع العصا للنهاية','Sprint at full deflection')
 move(pad,'layoutPrefs');$('layoutPrefs').open=true
 pad.append(box.querySelector('p[data-i18n=help]'))
 move(display,'gameLang','orientation','full','rotateNote')
 input(display,'text','حجم النصوص','Text size',[[94,'صغير','Small'],[100,'عادي','Standard'],[110,'كبير','Large']])
 move(display,'credit64')
 input(game,'challenge','سرعة استجابة المنافسين','AI pace',[[92,'سهل','Easy'],[100,'عادي','Normal'],[108,'متقدم','Expert']])
 input(game,'pace','سرعة المباراة','Game speed',[[80,'×0.8'],[100,'×1'],[120,'×1.2']])
 input(game,'half','مدة الشوط التالي بالثواني','Half length (next game)',[[60,'60'],[90,'90'],[120,'120'],[180,'180']],['تُطبق عند بدء مباراة جديدة.','Applied at the next kickoff.'])
 input(game,'repeat','تكرار الإعادة تلقائياً','Loop replays')
 input(game,'video','استدعاء VAR التلقائي','Automatic VAR call')
 move(game,'map59')
 input(game,'alerts','إشعارات القرارات','Decision notices')
 input(game,'help','تلميحات التمركز','Position hints')
 add(document.body,'output','fps65').hidden=true
 function apply(k){
 try{localStorage.rc65=JSON.stringify(cfg)}catch{}
 document.body.classList.toggle('quiet65',!cfg.alerts);document.body.classList.toggle('noHelp65',!cfg.help)
 document.documentElement.style.fontSize=16*cfg.text/100+'px'
 document.body.style.setProperty('--type65',cfg.text/100)
 warn.hidden=!(graph.some(key=>cfg[key]===3)||$('detail').selectedIndex===3)
 update(k)
 }
 function preset(index){
 $('detail').selectedIndex=index;saveDetail()
 for(const k of graph)cfg[k]=index||2
 for(const f of options)f()
 apply()
 }
 function setIndex(id,n){$(id).selectedIndex=n;$(id).dispatchEvent(new Event('change'))}
 $('detail').addEventListener('change',()=>{if($('detail').selectedIndex!==4)preset($('detail').selectedIndex);else apply()})
 yes.onclick=()=>{
 silence();prompt.hidden=true
 Object.assign(cfg,defaults);preset(0);setIndex('clarity',0)
 $('reset59').click()
 for(const [id,value] of Object.entries({whistles:80,players:70,music:35,fans:65,fx:82,voice:95,wire65:70,voiceLang:'ar',audioQuality:'full'})){$(id).value=value;$(id).oninput()}
 if(mix.settings.muted)mute.click()
 for(const id of ['touch','cinema']){$(id).checked=id==='cinema'||matchMedia('(pointer:coarse)').matches||innerWidth<=940;$(id).dispatchEvent(new Event('change'))}
 setIndex('orientation',0);$('gameLang').value='ar';$('gameLang').onchange();apply('cam')
 }
 $('controls60').onclick=()=>{$('settings').click();tab(3)}
 MableI18n.onChange(()=>{for(const [el,a,b] of labels)el.textContent=L(a,b);muteLabel()})
 function enter(v){
 silence();prompt.hidden=true;muteLabel()
 if(v){tab(0);$('close').firstChild.textContent=$('restart').hidden?L('رجوع للرئيسية','Main menu'):L('متابعة اللعب','Resume')}
 }
 if($('detail').selectedIndex>0&&$('detail').selectedIndex<4)preset($('detail').selectedIndex)
 apply('cam');tab(0)
 return {enter}
}
