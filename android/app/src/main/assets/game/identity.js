import {playerLook,silhouettes,squadKey} from './competitions.js'
import {crestSVG} from './insignia61.js'
import {thumbnail} from './thumbnails61.js'
import {otherKit} from './wardrobe.js'
const L=(a,b)=>MableI18n.locale==='en'?b:a
import {unlock} from './season.js'
import {label as label44} from './bilingual.js'
import {grade,ranks} from './profession.js'
import {camera,scene} from './stadium.js'
import {roomView,hideRoom} from './room.js'
const $=k=>document.getElementById(k),colors='أسود|كحلي|رمادي'
const pages=[
 [['skin','البشرة','قمحي|برونزي|أسمر|داكن|فاتح'],['hair','لون الشعر','بني|أسود|كستنائي'],['cut','التسريحة','كلاسيكية|قصيرة|مموّجة|جانبية'],['face','الوجه','متوازن|طويل|عريض'],['eyes','العينان','بني|عسلي|أخضر|أزرق'],['beard','اللحية','حليق|ذقن|كاملة|شارب'],['brow','الحاجبان','طبيعي|مائل|كثيف'],['body','البنية','متوسطة|نحيلة|رياضية']],
 [['color','القميص','ذهبي|فيروزي|برتقالي|بنفسجي|مرجاني'],['crest','الشعار','الدرع|النجمة|البرق'],['accent','حواف الزي','أسود|أبيض|ذهبي|عنابي'],['shorts','الشورت',colors],['socks','الجوارب',colors],['layer','الأكمام','وفق الطقس|قصيرة|طويلة'],['boots','الحذاء','أسود|أبيض|فيروزي|ذهبي|قرمزي']],
 [['watch','الساعة','سوداء|فضية|ذهبية|مدار'],['whistle','الصفارة','سوداء|فضية|حمراء|ذهبية'],['audio','السماعة','سوداء|فضية'],['cards','البطاقات','سادة|شريط داكن'],['flag','الرايات','برتقالي|أحمر'],['bag','الحقيبة',colors+'|قمّة']]
]
export function identity(c,models,batch,canvas,changed){
 let player=null
 const kitStyle=['pattern','تصميم القميص','سادة|خطوط طولية|خطوط أفقية']
 pages[1].splice(1,0,kitStyle)
 const colors='أزرق|أحمر|أخضر|بنفسجي|برتقالي|كحلي|ذهبي|أبيض|أسود|فيروزي'
 const playerKit=[['jersey','قميص الفريق',colors],kitStyle,['trunks','سروال الفريق',colors],['stockings','جوارب الفريق',colors],pages[1].find(a=>a[0]==='boots')]
 const enLabels={'تصميم القميص':'Shirt design','قميص الفريق':'Team shirt','سروال الفريق':'Team shorts','جوارب الفريق':'Team socks','سادة':'Plain','خطوط طولية':'Stripes','خطوط أفقية':'Bands'}
 colors.split('|').forEach((k,i)=>enLabels[k]='Blue Red Green Violet Orange Navy Gold White Black Teal'.split(' ')[i])
 const translate=v=>L(v,enLabels[v]||label44(v))
 let active=false,draft,page,zoom=0,walk={turn:0},demo=0,depth=0,angle=0
 const points=new Map()
 const root=$('studio'),inputs=$('kitChoices')
 const heading=$('sheet35').querySelector('header strong')
 const profiles=document.createElement('div')
 profiles.id='profiles99'
 inputs.before(profiles)
 const text=(id,a,b)=>$(id).textContent=L(a,b)
 $('bio35').before(document.createElement('details'))
 const bio=$('bio35').previousElementSibling
 bio.id='details61';bio.innerHTML='<summary id="name61"></summary>'
 bio.append($('bio35'))
 bio.insertAdjacentHTML('afterend','<div id="slots61"><button id="first61"></button><button id="second61"></button></div>')
 inputs.insertAdjacentHTML('afterend','<label id="heightBox61"><span id="tall61"></span><input type="range" id="height61" min="165" max="195" step="1"><bdi id="cms61"></bdi></label>')
 $('turn35').insertAdjacentHTML('beforeend','<button id="random61"></button>')
 root.insertAdjacentHTML('beforeend','<div id="tag61"><b></b><span></span></div><aside id="angles61"><button id="front61"></button><button id="side61"></button><button id="back61"></button></aside>')
 $('tabs35').insertAdjacentHTML('beforeend','<button value="3" id="tabID61"></button>')
 inputs.insertAdjacentHTML('afterend','<div hidden id="pass61"><article><header><span></span><bdi></bdi></header><section><aside></aside><div><h2></h2><strong></strong><p></p></div></section><footer><bdi></bdi><span></span></footer></article><div id="numbers61"></div><button id="revise61"></button></div>')
 $('revise61').onclick=()=>{$('tabs35').children[0].click();bio.open=true;$('name35').focus()}
 function badge(d){
 const box=$('pass61')
 const put=(query,value)=>box.querySelector(query).textContent=value
 put('header span',L('بطاقة تعريف الحكم','REFEREE ID'))
 put('header bdi',d.profID||L('يصدر الرقم عند الحفظ','ID issued on save'))
 box.querySelector('aside').innerHTML=crestSVG(draft.crest,grade(d))
 put('h2',$('name35').value.trim()||L('حكم المباراة','Match official'))
 put('section strong',ranks[grade(d)])
 put('section p',[$('country35').value.trim(),(Math.max(16,Math.min(65,Math.floor(+$('age35').value))))+L(' سنة',' yrs'),(draft.height||181)+L(' سم',' cm')].filter(Boolean).join('  ·  '))
 put('footer bdi','REFEREE CAREER 3D')
 put('footer span',L('القميص','Shirt')+'  '+draft.number)
 const stats=[[d.history.length,L('مباراة','Matches')],[d.xp,L('خبرة','XP')],[d.rep,L('سمعة','Rep')],[d.history.at(-1)?.rating??'—',L('آخر تقييم','Last rating')]]
 $('numbers61').replaceChildren(...stats.map(([v,name])=>{
 const row=document.createElement('div'),b=document.createElement('b')
 b.textContent=v;row.append(b,name);return row
 }))
 text('revise61','تعديل بيانات الحكم','Edit identity')
 }
 $('name35').required=false
 function wear(k=c.d.kit||{number:1},w=c.assignment.weather){
 if(player){models[player.index].stylePlayer(k);return}
 for(let i of [22,23,24])models[i].dress({...k,rank:grade(c.d)},w)
 }
 function update(){
 const d=c.d
 root.classList.toggle('footballer',!!player)
 heading.textContent=player?L('تخصيص اللاعب','Player studio'):L('هوية الحكم','Referee identity')
 $('tabID61').hidden=$('tabs35').children[2].hidden=!!player
 profiles.hidden=page!==0;profiles.replaceChildren()
 if(page===0){
 const title=document.createElement('strong');title.textContent=L('مكتبة الشخصيات','Character library');profiles.append(title)
 silhouettes.forEach((item,i)=>{
 const btn=document.createElement('button')
 btn.title=btn.ariaLabel=L('نموذج ','Preset ')+(i+1)
 btn.dataset.preset=i
 btn.innerHTML=thumbnail('face',item.face,{...draft,...item})+'<small>'+item.height+'</small>'
 btn.onclick=()=>{Object.assign(draft,item);demo=0;walk.turn=0;update()}
 profiles.append(btn)
 })
 }
 $('license35').textContent=ranks[grade(d)]+' • '+(d.profID||label44('رقم جديد'))+' • '+d.history.length+label44(' مباراة • ')+d.xp+label44(' خبرة • سمعة ')+d.rep+label44(' • التقييم ')+(d.history.at(-1)?.rating??'—')+' • ★ '+d.history.filter(x=>x.star).length
 text('tabID61','بطاقتي','My ID')
 $('pass61').hidden=page!==3;inputs.hidden=page===3;$('editBody').lastElementChild.hidden=page===3
 if(page===3)badge(d)
 bio.hidden=page!==0;$('num35').hidden=$('slots61').hidden=page!==1
 $('heightBox61').hidden=page!==0
 $('height61').value=draft.height||181
 $('cms61').textContent=$('height61').value+L(' سم',' cm')
 text('tall61','الطول','Height');text('first61','الطقم الأساسي','Primary');text('second61','الطقم البديل','Alternate')
 text('random61','عشوائي','Random');text('front61','أمام','Front');text('side61','جانب','Side');text('back61','خلف','Back')
 text('cancel35','إلغاء','Cancel')
 $('name61').textContent=L('بيانات الحكم','Referee details')+'  ·  '+($('name35').value.trim()||L('إدخال الاسم','Add name'))
 $('tag61').firstElementChild.textContent=demo===5?L('الحكم المساعد','Assistant'):($('name35').value.trim()||ranks[grade(d)])
 $('tag61').lastElementChild.textContent=(d.profID||'RC')+'   /   '+(draft.alternate?L('بديل','Alternate'):L('أساسي','Primary'))+'   ·   '+draft.number
 for(const [j,id] of ['first61','second61'].entries())$(id).classList.toggle('active',j===+!!draft.alternate)
 $('number35').value=draft.number
 $('editBody').lastElementChild.textContent=L('◇ تفتح الخيارات المقفلة بالترقية أو الشراء أو الرعاية.','◇ Unlock through promotion, purchase or sponsorship.')
 text('zoom35',...(zoom>.5?['إبعاد','Zoom out']:['تقريب','Zoom in']))

 if(player){
 bio.hidden=$('slots61').hidden=true
 $('license35').textContent=player.team+' · '+player.position
 $('tag61').firstElementChild.textContent=player.name
 $('tag61').lastElementChild.textContent=player.team+' · #'+draft.number
 $('editBody').lastElementChild.textContent=player.slot===1?L('ألوان خاصة بحارس المرمى','Goalkeeper colours'):L('ألوان مشتركة للاعبي الفريق، والحذاء فردي','Team colours • individual boots')
 }
 inputs.replaceChildren()
 for(const [key,title,options] of (player&&page===1?playerKit:pages[page])||[]){
 const block=document.createElement('div'),label=document.createElement('label'),select=document.createElement('select'),gallery=document.createElement('div')
 block.className='choice61';gallery.className='thumbs61'
 label.textContent=translate(title);select.id='kit_'+key
 options.split('|').forEach((name,i)=>{
 const premium=key==='color'&&i===4||key==='boots'&&i===4||key==='whistle'&&i===3
 const locked=!player&&(key==='bag'&&i===3?!unlock(d,1):key==='watch'&&i===3?!unlock(d,2):premium?!d.wallet?.purchases[key==='color'?'uniform':key]:key==='color'&&(i===2&&!d.rank||i===3&&!d.sponsor&&!d.rank)||key==='boots'&&i===3&&grade(d)<2)
 const opt=new Option(translate(name)+(locked?' ◇':''),i);opt.disabled=locked;select.add(opt)
 const b=document.createElement('button')
 b.disabled=locked;b.dataset.part=key;b.dataset.index=i;b.title=opt.text;b.setAttribute('aria-label',translate(title)+' · '+opt.text)
 b.setAttribute('aria-pressed',String(i===(draft[key]||0)))
 b.innerHTML=thumbnail(key,i,{...draft,rank:grade(d)})
 b.onclick=()=>{select.value=i;select.onchange()}
 gallery.append(b)
 })
 select.value=draft[key]||0
 select.onchange=()=>{
 draft[key]=+select.value
 demo=key==='flag'?5:key==='cards'?1:key==='audio'?4:0
 if(key==='flag'||key==='cards'||key==='bag'){zoom=0;walk.turn=0}
 if(key==='crest'||key==='accent'){zoom=.69;walk.turn=0}
 if(key==='eyes'){zoom=1;walk.turn=0}
 if(key==='audio'){zoom=.95;walk.turn=-.56}
 if(key==='watch'||key==='whistle'){zoom=.41;walk.turn=key==='watch'?-.72:.28}
 if(['pattern','jersey','stockings','trunks','shorts','boots','socks','body','layer','color'].includes(key))zoom=0
 update()
 }
 label.append(select);block.append(label,gallery);inputs.append(block)
 }
 Array.from($('tabs35').children).forEach((b,i)=>b.classList.toggle('active',page===i))
 wear(draft)
 }
 function swap(){
 draft=otherKit(draft);demo=0;zoom=0;update()
 }
 $('first61').onclick=()=>{if(draft.alternate)swap()}
 $('second61').onclick=()=>{if(!draft.alternate)swap()}
 $('height61').oninput=e=>{draft.height=+e.target.value;$('cms61').textContent=draft.height+L(' سم',' cm');wear(draft)}
 $('name35').oninput=e=>{$('tag61').firstElementChild.textContent=e.target.value.trim()||ranks[grade(c.d)]}
 $('random61').onclick=()=>{
 for(const [key,,options] of pages[0])draft[key]=Math.floor(Math.random()*options.split('|').length)
 draft.height=165+Math.floor(Math.random()*31);demo=0;walk.turn=0;page=0;bio.open=false;update()
 }
 $('front61').onclick=()=>walk.turn=0
 $('side61').onclick=()=>walk.turn=Math.sin(walk.turn)>.8?-Math.PI/2:Math.PI/2
 $('back61').onclick=()=>walk.turn=Math.PI
 function close(){
 const context=player
 if(context)models[context.index].register(null,context.slot)
 player=null;points.clear();active=false;root.hidden=true;hideRoom();wear();changed()
 if(context)context.back()
 }
 function editPlayer(info){
 player={...info,index:info.slot===1?0:Math.min(10,info.slot-1)}
 draft=playerLook(c.d,info.i,info.club,info.slot)
 page=demo=depth=angle=zoom=walk.turn=0;bio.open=false
 root.hidden=false;active=true;update();$('editBody').scrollTop=0
 }
 $('edit35').onclick=()=>{
 const d=c.d;draft={color:0,hair:0,number:1,...d.kit};page=0;demo=0;zoom=depth=angle=0;walk.turn=0;bio.open=false
 $('name35').value=d.name;$('country35').value=d.nation;$('age35').value=d.age;$('number35').value=draft.number
 root.hidden=false;active=true;update();$('editBody').scrollTop=0
 }
 $('tabs35').onclick=e=>{if(e.target.tagName==='BUTTON'){page=+e.target.value;demo=0;zoom=page===3?.64:0;walk.turn=0;update();$('editBody').scrollTop=0}}
 $('number35').oninput=e=>{draft.number=Math.max(1,Math.min(99,Math.floor(+e.target.value)));if(player){$('tag61').lastElementChild.textContent=player.team+' · #'+draft.number;wear(draft);return}$('tag61').lastElementChild.textContent=(c.d.profID||'RC')+' / '+draft.number;wear(draft)}
 $('default35').onclick=()=>{draft=player?playerLook(c.d,player.i,player.club,player.slot,true):{number:1,color:0,hair:0};$('number35').value=1;demo=0;zoom=walk.turn=0;update()}
 $('save35').onclick=()=>{
 if(player){
 const {i,club,slot}=player
 if(!Number.isInteger(+$('number35').value)||+$('number35').value!==draft.number||
 Array.from({length:17},(_,n)=>n+1).some(n=>n!==slot&&playerLook(c.d,i,club,n).number===draft.number)){
 page=1;update()
 $('license35').textContent=L('اختر رقماً متاحاً من ١ إلى ٩٩','Choose an unused number, 1–99')
 $('number35').focus();return
 }
 const all=c.d.squads??={},id=squadKey(i,club),team=all[id]??={players:{}}
 const {jersey,trunks,stockings,pattern,...look}=draft
 team[slot===1?'keeper':'kit']={jersey,trunks,stockings,pattern}
 team.players[slot]=look
 c.save()
 if(!c.local){$('license35').textContent=L('تعذّر الحفظ الدائم','Storage unavailable');return}
 close();return
 }
 if(!$('name35').value.trim())$('name35').value=c.d.name||L('حكم المباراة','Match official')
 Object.assign(c.d,{kit:draft,name:$('name35').value.trim(),nation:$('country35').value.trim(),age:Math.max(16,Math.min(65,Math.floor(+$('age35').value))),profID:c.d.profID||'RC-'+String(Date.now()).slice(-6)})
 c.save();close()
 if(!c.local){$('toast').hidden=false;$('toast').textContent=L('تعذر الحفظ الدائم. التعديلات متاحة لهذه الجلسة.','Storage unavailable. Changes apply to this session.');setTimeout(()=>$('toast').hidden=true,4200)}
 }
 $('cancel35').onclick=close
 $('spin35').onclick=()=>walk.turn+=Math.PI/2
 function scale(v){
 zoom=Math.min(1,Math.max(0,v));text('zoom35',...(zoom>.5?['إبعاد','Zoom out']:['تقريب','Zoom in']))
 }
 $('zoom35').onclick=()=>scale(zoom>.5?0:1)
 $('demo35').onclick=()=>{demo=player?(demo?0:3):(demo+1)%(page===3?5:6);zoom=0;walk.turn=0;update()}
 const gap=()=>{const [a,b]=points.values();return Math.hypot(b.x-a.x,b.y-a.y)}
 canvas.addEventListener('pointerdown',e=>{
 if(!active||points.size>=2)return
 points.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
 const pt=points.get(e.pointerId);if(!active||!pt)return
 const distance=points.size===2?gap():0
 if(points.size===1)angle=walk.turn+=(e.clientX-pt.x)*.015
 pt.x=e.clientX;pt.y=e.clientY
 if(points.size===2)scale(zoom+(gap()-distance)/160)
 })
 canvas.addEventListener('wheel',e=>{if(active){e.preventDefault();scale(zoom-e.deltaY*.0016)}},{passive:false})
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>points.delete(e.pointerId))
 return {wear,editPlayer,get active(){return active},render(m,dt,renderer){
 const width=innerWidth,h=innerHeight,vertical=matchMedia('(orientation:portrait)').matches
 const sheet=$('sheet35'),tools=$('turn35')
 const viewH=(vertical?h-sheet.offsetHeight:h)-tools.offsetHeight-25
 const viewW=vertical?width:width-sheet.offsetWidth
 const factor=1-Math.exp(-dt*14)
 depth+=(zoom-depth)*factor;angle+=Math.atan2(Math.sin(walk.turn-angle),Math.cos(walk.turn-angle))*factor
 const mult=demo===5?1:(draft.height||181)/181
 const full=Math.max((demo===5?3.07:demo===1||demo===2?2.75:2.17)*mult,(demo===5?2.3:1.03)*viewH/viewW)
 const face=Math.max(.74,.72*viewH/viewW)
 const span=(full+(face-full)*depth)*h/viewH
 const baseFocus=demo===5?1.35:demo===1||demo===2?1.24:.93
 const focus=baseFocus+(1.585-baseFocus)*depth
 roomView('studio',m,models,dt,{turn:angle,demo,subject:player?.index,number:draft.number,bag:draft.bag,span,focus},batch)
 camera.setViewOffset(width,h,(width-viewW)/2,(h-viewH)/2-10,width,h)
 renderer.render(scene,camera);camera.clearViewOffset()
 }}
}
