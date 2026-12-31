import {lang as L} from './reviewStation.js'
const $=id=>document.getElementById(id)
const spec={
 blow:['صافرة','Whistle','M10 9H22V5H12L9 8A7 7 0 1 0 13 14L22 9M5 14a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],
 run:['جري','Run','M14 6a2 2 0 1 0 0-4a2 2 0 1 0 0 4M4 10L8 7L13 9L10 15L15 17L14 22M10 15L6 19H2M13 9L16 13H21'],
 signal:['إشارة','Signal','M4 12L2 9Q2 6 5 9L8 12V4Q9 1 11 4V10V2Q13 0 14 3V10V4Q16 2 17 5V11V7Q20 5 20 9V15Q20 22 13 22Q8 22 4 12Z'],
 camera:['كاميرا','View','M2 7H8L10 4H14L16 7H22V20H2ZM8 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0'],
 linkButton:['اتصال','Radio','M3 16V11a9 9 0 0 1 18 0v6h-5v-7h5M3 11h5v6H3zM19 17q0 5-7 4h-2'],
 var:['مراجعة','Review',''],
 yellow:['إنذار','Yellow','M8 2L21 5L16 22L3 19Z'],
 red:['طرد','Red','M8 2L21 5L16 22L3 19Z'],
 stick:['عصا الحركة','Joystick','']
}
const keys=Object.keys(spec),clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const label=k=>L(...spec[k])
function icon(k){
 return k==='stick'?'<i></i>':(k==='var'?'<b>VAR</b>':'<svg viewBox="0 0 24 24"><path d="'+spec[k][2]+'"/></svg>')+'<small>'+label(k)+'</small>'
}
export function pad62(get,signal){
 $('board').insertAdjacentHTML('beforeend','<b id="half64"></b><div id="league64"></div>')
 $('tools').insertAdjacentHTML('beforeend','<button id="more62" hidden>•••</button>')
 $('layoutPrefs').insertAdjacentHTML('beforebegin','<button id="edit62"></button>')
 $('layoutPrefs').insertAdjacentHTML('afterend','<small dir="ltr" id="credit64">Developed by ahmedsedawy</small>')
 document.body.insertAdjacentHTML('beforeend',`
 <div id="crew64" hidden><section></section><strong></strong></div><div id="news64" hidden></div>
 <div id="extra62" hidden></div><div id="dock62" hidden></div>
 <div id="layout62" hidden>
 <header><b></b><button id="try62"></button><button id="reset62"></button><button id="cancel62"></button><button class="primary" id="save62"></button></header>
 <section><select id="pick62"></select><label><span></span><input id="scale62" type="range" min="80" max="135"></label><label><span></span><input id="alpha62" type="range" min="35" max="100"></label><label><span></span><input id="sense62" type="range" min="55" max="155"></label><label><span></span><input id="show62" type="checkbox"></label></section>
 <output id="test62"></output><div id="ghost62"></div></div>`)
 let saved={},draft,selected='blow',testing=false,drag=null,last='',old={},sources={},message,signature,crewKey
 try{saved=JSON.parse(localStorage.rcPad62)||{}}catch{}
 function setup(){
 $('edit62').textContent=$('layout62').querySelector('header b').textContent=L('تخصيص أزرار التحكم','Customize controls')
 $('reset62').textContent=L('افتراضي','Reset');$('cancel62').textContent=L('إلغاء','Cancel');$('save62').textContent=L('حفظ','Save')
 $('pick62').replaceChildren(...keys.map(k=>new Option(label(k),k)))
 $('layout62').querySelectorAll('label span').forEach((s,i)=>s.textContent=L(['الحجم','الشفافية','الحساسية','إظهار'][i],['Size','Opacity','Sensitivity','Show'][i]))
 $('crew64').firstElementChild.innerHTML=[L('مساعد ١','AR1'),L('مساعد ٢','AR2'),L('الرابع','4th'),'VAR'].map(x=>'<i>'+x+'</i>').join('')
 for(const id of ['ghost62','dock62'])$(id).innerHTML=keys.filter(k=>id==='ghost62'||k!=='stick').map(k=>'<button class="key62" data-k="'+k+'" id="'+id+k+'">'+icon(k)+'</button>').join('')
 last=crewKey=''
 }
 setup();MableI18n.onChange(setup)
 function fire(k){
 if(get().paused)return
 $('extra62').hidden=true
 if(k==='signal')signal()
 else if(sources[k])$(sources[k]).click()
 }
 let held=null
 $('dock62').onpointerdown=e=>{
 const b=e.target.closest('button')
 if(!b||held||b.hidden||e.button!==0)return
 e.preventDefault();held=[e.pointerId,b];b.setPointerCapture(e.pointerId);b.classList.add('pressed')
 // Timestamp the whistle on contact. Cards still require release on the same target.
 if(b.dataset.k==='blow')fire('blow')
 }
 window.addEventListener('blur',()=>{held?.[1].classList.remove('pressed');held=null})
 function up(e){
 if(held?.[0]!==e.pointerId)return
 const b=held[1];held=null;b.classList.remove('pressed')
 if(b.dataset.k!=='blow'&&!b.hidden&&e.type==='pointerup'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('button')===b)fire(b.dataset.k)
 }
 $('dock62').onpointercancel=$('dock62').onpointerup=$('dock62').onlostpointercapture=up
 $('dock62').onclick=e=>{if(!e.detail&&e.target.closest('button'))fire(e.target.closest('button').dataset.k)}
 $('more62').onclick=()=>$('extra62').hidden=!$('extra62').hidden
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#more62,#extra62'))$('extra62').hidden=true})
 function arrange(edit=false){
 const w=innerWidth,h=innerHeight,config=edit?draft:saved
 const style=getComputedStyle(document.body)
 const inset=k=>parseFloat(style.getPropertyValue('--safe'+k))||0
 const l=10+inset('L'),r=w-10-inset('R'),bottom=h-10-inset('B')
 const top=edit?$('layout62').querySelector('section').getBoundingClientRect().bottom+6:inset('T')+Math.min(114,h*.29)
 const size=clamp(Math.min(h*.14,w*.128)*$('size').value/100,46,68)
 const x=r-w*($('offsetX').value-2)/100,y=bottom-h*($('offsetY').value-3)/100
 const slots={run:[.53,.54],blow:[1.94,.78],signal:[3.34,.56],camera:[1.93,2.2],linkButton:[.54,1.91],var:[3.34,1.92],yellow:[1.94,.7],red:[.55,.56]}
 if(edit){slots.yellow=[2.63,3.47];slots.red=[1.2,3.42]}
 if(+$('run').style.order===1)[slots.run,slots.blow]=[slots.blow,slots.run]
 if(+$('yellow').style.order===1)[slots.yellow,slots.red]=[slots.red,slots.yellow]
 if(+$('camera').style.order===0)[slots.camera,slots.linkButton]=[slots.linkButton,slots.camera]
 const stop=get().m.mode==='stop',taken=[]
 if(!edit){
 if(stop){const a=$('decide').getBoundingClientRect();taken.push(a)}
 else for(const id of ['radar','situations']){const a=$(id).getBoundingClientRect();if(a.width)taken.push(a)}
 }
 const order=keys.filter(k=>edit||sources[k]).sort((a,b)=>Number(!!config[b]?.x)-Number(!!config[a]?.x))
 for(const k of order){
 const o=config[k]||{},stick=k==='stick',el=edit?$('ghost62'+k):stick?$('stick'):$('dock62'+k)
 if(!edit&&o.hide)continue
 let d=Math.min(bottom-top,Math.max(44,size*(stick?2.24*$('stickScale').value/100:k==='blow'?1.36:1)*(o.scale||100)/100))
 const ox=o.x*w||(stick?w*$('stickX').value/100+d/2:x-slots[k][0]*size)
 const oy=o.y*h||(stick?h-h*$('stickY').value/100-d/2:y-slots[k][1]*size)
 let cx,cy
 function fit(px,py){
 cx=clamp(px,l+d/2,r-d/2);cy=clamp(py,top+d/2,bottom-d/2)
 return taken.every(a=>a.d?Math.hypot(cx-a.cx,cy-a.cy)>(d+a.d)/2+7:cx+d/2<a.left-4||cx-d/2>a.right+4||cy+d/2<a.top-4||cy-d/2>a.bottom+4)
 }
 if(!fit(ox,oy)){
 let best=Infinity,bx=ox,by=oy
 for(let py=bottom-d/2;py>=top+d/2;py-=9)for(let px=l+d/2;px<=r-d/2;px+=9){
 const dist=(px-ox)**2+(py-oy)**2
 if(dist<best&&fit(px,py)){best=dist;bx=px;by=py}
 }
 fit(bx,by)
 }
 taken.push({cx,cy,d})
 const dest=stick&&!edit?document.body:el
 for(const [name,val] of Object.entries({x:cx-d/2+'px',y:cy-d/2+'px',d:d+'px',a:o.hide?.28:(o.alpha||+$('fade59').value)/100}))dest.style.setProperty('--pad'+name,val)
 if(edit){el.hidden=testing&&!!o.hide;el.classList.toggle('picked',!testing&&k===selected)}
 }
 }
 function editUI(){
 const o=draft[selected]||{}
 $('pick62').value=selected;$('scale62').value=o.scale||100;$('alpha62').value=o.alpha||$('fade59').value;$('show62').checked=!o.hide
 $('try62').textContent=testing?L('تعديل','Edit'):L('تجربة','Test')
 $('layout62').querySelector('section').inert=testing
 $('test62').textContent=testing?L('حرّك العصا واضغط الأزرار','Move the stick and tap controls'):L('اسحب الزر لتغيير موضعه','Drag a control to reposition it')
 arrange(true)
 }
 $('edit62').onclick=()=>{draft=structuredClone(saved);testing=false;$('sense62').value=$('sensitivity59').value;$('layout62').hidden=false;editUI()}
 const close=()=>{draft=null;drag=null;$('layout62').hidden=true;last=''}
 $('cancel62').onclick=close
 $('save62').onclick=()=>{
 saved=draft
 try{localStorage.rcPad62=JSON.stringify(saved)}catch{$('test62').textContent=L('تعذر الحفظ المحلي','Local storage unavailable');return}
 $('sensitivity59').value=$('sense62').value;$('sensitivity59').oninput()
 if(!$('touch').checked)$('touch').click()
 close()
 }
 $('reset62').onclick=()=>{draft={};testing=false;$('sense62').value=100;editUI()}
 $('reset59').addEventListener('click',()=>{saved={};last='';try{delete localStorage.rcPad62}catch{}})
 $('try62').onclick=()=>{testing=!testing;editUI()}
 $('pick62').onchange=e=>{selected=e.target.value;editUI()}
 for(const k of ['scale','alpha','show'])$(k+'62').oninput=e=>{(draft[selected]??={})[k==='show'?'hide':k]=k==='show'?!e.target.checked:+e.target.value;arrange(true)}
 const ghost=$('ghost62')
 ghost.onpointerdown=e=>{
 const b=e.target.closest('button');if(!b||drag)return
 selected=b.dataset.k;const a=b.getBoundingClientRect()
 drag={id:e.pointerId,b,x:e.clientX,y:e.clientY,a};b.setPointerCapture(e.pointerId)
 if(testing){$('test62').textContent=label(selected);b.classList.add('pressed')}else editUI()
 }
 ghost.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const {b,x,y,a}=drag,dx=e.clientX-x,dy=e.clientY-y
 if(testing){
 if(selected==='stick'){
 const p=Math.hypot(dx,dy),f=Math.pow(Math.min(1,p/(a.width*.32)),90/$('sense62').value)
 b.firstChild.style.transform='translate('+dx/(p||1)*f*a.width*.32+'px,'+dy/(p||1)*f*a.width*.32+'px)'
 $('test62').textContent=Math.round(f*100)+'%'
 }
 return
 }
 const o=draft[selected]??={}
 o.x=clamp((a.x+a.width/2+dx)/innerWidth,.01,.99);o.y=clamp((a.y+a.height/2+dy)/innerHeight,.01,.99)
 arrange(true)
 }
 ghost.onlostpointercapture=e=>{if(e.pointerId===drag?.id){drag.b.classList.remove('pressed');drag.b.firstChild.style.transform='';drag=null}}
 window.addEventListener('resize',()=>{last='';if(draft)editUI()})
 function announce(text){
 const el=$('news64');el.textContent=text;el.hidden=false
 el.animate([{opacity:0,transform:'translate(-50%,-6px)'},{opacity:1,transform:'translateX(-50%)'}],{duration:200})
 clearTimeout(message);message=setTimeout(()=>el.hidden=true,2250)
 }
 function tick(){
 const {m,visit,cast,crewNames,paused}=get(),live=m.mode==='live',stop=m.mode==='stop',visible=live||stop
 const on=visible&&$('touch').checked&&!visit.phase&&!m.setPiece&&!m.process&&!m.safety?.active&&!cast.watching
 const v=live?(!$('liveVAR').hidden?'liveVAR':!$('cleanVAR').hidden?'cleanVAR':''):!$('watch').hidden?'watch':''
 const next={camera:'camera',linkButton:'linkButton'}
 if(live)Object.assign(next,{stick:'stick',blow:'blow',run:'run',signal:'signal'})
 if(stop)for(const k of ['yellow','red'])if(!$(k).hidden&&!$(k).disabled)next[k]=k
 if(v)next.var=v
 const key=[on,paused,m.mode,v,!!next.red,!!next.yellow,m.foul,m.info?.treated,$('advantage').hidden,$('recall').hidden,$('decide').className,$('offside48').hidden,MableI18n.locale].join()
 if(last!==key){
 last=key;sources=next
 document.body.classList.toggle('pad62',on)
 $('more62').hidden=$('dock62').hidden=!on
 $('extra62').hidden=true
 if(on){
 const extra=$('extra62');extra.replaceChildren()
 function add(name,action){const b=document.createElement('button');b.textContent=name;b.onclick=()=>{extra.hidden=true;action()};extra.append(b)}
 for(const k of keys){
 if(k!=='stick')$('dock62'+k).hidden=!sources[k]||!!saved[k]?.hide
 if(sources[k]&&saved[k]?.hide&&k!=='stick')add(label(k),()=>fire(k))
 }
 document.body.classList.toggle('noStick62',!!saved.stick?.hide)
 for(const [k,a,b] of [['director','البث','TV'],['journal','السجل','Log'],['audio','الصوت','Audio']])if(!$(k).hidden)add(L(a,b),()=>$(k).click())
 add(L('تخصيص','Customize'),()=>{$('settings').click();$('edit62').click()})
 arrange()
 }
 }
 $('crew64').hidden=!visible||!!visit.phase
 if(!visible){old={};$('news64').hidden=true;return}
 if(on)for(const [k,val] of [['run',$('run').classList.contains('active')],['linkButton',!$('linkPanel').hidden]])$('dock62'+k).classList.toggle('on',val)
 const ev=m.alert||m.notice,stage=+$('linkButton').dataset.stage||0,speaker=stage>=2?m.transmitting:ev?.member
 const ck=[m.prep?.half,speaker,stage,m.safety?.failure,crewNames[speaker],MableI18n.locale,m.prep?.offer?.title].join()
 if(ck!==crewKey){
 crewKey=ck
 $('half64').textContent=m.prep?.half?L('ش٢','2H'):L('ش١','1H')
 $('league64').textContent=m.prep?.offer?.title||$('career').textContent.split('•')[0]
 const panel=$('crew64')
 Array.from(panel.querySelectorAll('i')).forEach((el,i)=>{
 el.className=(i===3?m.safety?.failure==='outage':m.safety?.failure==='radioLoss')?'offline':i===Math.min(3,speaker)?'talk':''
 })
 panel.lastChild.textContent=stage===2?L('الحكم الرئيسي','Referee'):stage===3?L('استماع','Listening'):crewNames[speaker]||''
 }
 let text=''
 if(live&&old.stop)text=L('استئناف اللعب','Restart')
 if(ev&&ev!==old.ev&&ev.member<2&&m.event?.line&&m.event.offside)text=L('راية تسلل','Offside flag')
 if(stop&&m.foul&&(!old.foul||!old.stop||old.pen!==m.penalty))text=L(m.penalty?'ركلة جزاء':'مخالفة',m.penalty?'Penalty':'Foul')
 if(stop&&m.shown&&m.shown!==old.shown)text=L(m.target.sent?'بطاقة حمراء':'بطاقة صفراء',m.target.sent?'Red card':'Yellow card')+'  #'+m.target.n
 if(visit.phase==='out'&&old.phase!=='out')text=L('استدعاء إلى شاشة VAR','VAR review')
 if(text)announce(text)
 old={stop,ev,phase:visit.phase,shown:stop?m.shown:0,foul:m.foul,pen:m.penalty}
 }
 return {tick,close,get editing(){return !!draft}}
}
