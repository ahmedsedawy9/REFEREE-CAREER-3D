import {wireless} from './wireless.js'
import {lang as L} from './reviewStation.js'
const $=id=>document.getElementById(id)
export function console59(get,tab){
 const tick=wireless(get),config={tick}
 const slogan='من أول صافرة إلى منصة التتويج'
 $('titlePanel').insertAdjacentHTML('afterbegin','<div id="brand59"></div>')
 for(const el of document.querySelectorAll('#titlePanel>.crest,#titlePanel>.wordmark,#tagline'))$('brand59').append(el)
 $('brand59').insertAdjacentHTML('beforeend','<div id="motto59"></div>')
 document.body.insertAdjacentHTML('beforeend','<div id="panel59" class="shade" hidden><article><header><h2></h2><button id="exit59">×</button></header><div id="detail59"></div></article></div>')
 $('exit59').onclick=()=>$('panel59').hidden=true
 const labels={careerOpen:['مسيرتي المهنية','My career','profile'],cups59:['بطولاتي','Tournaments','cup'],matches59:['المباريات','Matches','pitch'],edit35:['ملفي الشخصي','My profile','person'],stats59:['الإحصائيات','Statistics','history'],awards59:['الإنجازات','Awards','medal'],settings59:['الإعدادات','Settings','list'],help59:['المساعدة','Help','flag']}
 for(const [id,[a,b,icon]] of Object.entries(labels)){
 const btn=$(id)||document.createElement('button')
 btn.id=id;btn.style.setProperty('--symbol','url(assets/brand/'+icon+'.svg)');btn.removeAttribute('data-i18n');$('titleActions').append(btn)
 }
 $('titleActions').append($('academyOpen'))
 $('cups59').onclick=()=>{$('careerOpen').click();tab(1)}
 $('settings59').onclick=()=>$('settings').click()
 const ranges={sensitivity:[55,155,100,'حساسية العصا','Sensitivity'],fade:[40,100,95,'شفافية الأزرار','Button opacity'],zoom:[80,145,100,'مسافة الكاميرا','Camera distance']}
 const checks={map:['الخريطة المصغرة','Radar'],compact:['إخفاء الأدوات الثانوية','Hide extra tools']}
 const groups=[['run','blow'],['linkButton','camera','journal','settings','audio','director'],['yellow','red','foul','watch','resume','manage']]
 const prefs=$('layoutPrefs')
 for(const [k,[min,max,v]] of Object.entries(ranges))prefs.insertAdjacentHTML('beforeend','<label><span id="'+k+'Label"></span><input id="'+k+'59" type="range" min="'+min+'" max="'+max+'" value="'+v+'"></label>')
 for(const k in checks)prefs.insertAdjacentHTML('beforeend','<label><span id="'+k+'Label"></span><input type="checkbox" id="'+k+'59" '+(k==='map'?'checked':'')+'></label>')
 prefs.insertAdjacentHTML('beforeend','<label><select id="move59"></select><button id="swap59"></button></label><button id="reset59"></button>')
 const names=['جري','صافرة','اتصال','كاميرا','السجل','الإعدادات','الصوت','البث','إنذار','طرد','مخالفة','الفيديو','استئناف','إدارة']
 function local(){
 for(const [id,[a,b]] of Object.entries(labels))$(id).textContent=L(a,b)
 $('begin').querySelector('span').textContent=L('ابدأ اللعبة','Start game')
 $('motto59').textContent=L(slogan,'From first whistle to the podium')
 for(const [k,v] of Object.entries({...ranges,...checks}))$(k+'Label').textContent=L(...v.slice(-2))
 $('move59').replaceChildren(...groups.flat().map((k,i)=>new Option(L(names[i],k),k)))
 $('swap59').textContent=L('تبديل الموضع','Swap position')
 $('reset59').textContent=L('استعادة الإعدادات','Reset controls')
 $('linkButton').title=L('اتصال','Connect')
 $('wall58').textContent=L('إبعاد الحائط ٩٫١٥ م','Move wall 9.15 m')
 $('spray58').textContent=L('رذاذ','Spray')
 $('fire58').textContent=L('صافرة التنفيذ','Whistle')
 }
 local();MableI18n.onChange(local)
 let order={}
 const ids=Object.keys({...ranges,...checks})
 function apply(){
 const data={order}
 for(const k of ids){
 const e=$(k+'59');data[k]=checks[k]?e.checked:+e.value;config[k]=checks[k]?e.checked:data[k]/100
 }
 document.body.style.setProperty('--fade59',config.fade)
 for(const k in checks)document.body.classList.toggle(k+'59',config[k])
 for(const g of groups)g.forEach((id,i)=>$(id).style.order=order[id]??i)
 try{localStorage.rc59=JSON.stringify(data)}catch{}
 }
 try{const data=JSON.parse(localStorage.rc59);order=data.order||{};for(const k of ids)if(k in data)$(k+'59')[checks[k]?'checked':'value']=data[k]}catch{}
 ids.forEach(k=>$(k+'59').oninput=apply)
 $('swap59').onclick=()=>{
 const id=$('move59').value,g=groups.find(g=>g.includes(id)),i=+$(id).style.order,j=(i+1)%g.length
 order[g.find(k=>+$(k).style.order===j)]=i;order[id]=j;apply()
 $('swap59').textContent=L('الموضع ','Slot ')+(j+1)
 }
 $('reset59').onclick=()=>{order={};for(const e of prefs.querySelectorAll('input')){e.value=e.defaultValue;e.checked=e.defaultChecked;e.oninput?.()}apply();local()}
 apply();return config
}
