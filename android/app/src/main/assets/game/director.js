const $=id=>document.getElementById(id),l=(ar,en)=>MableI18n.locale==='ar'?ar:en,t=k=>MableI18n.t(k)
const names=()=>({follow:l('خلف الحكم','Follow referee'),tv:l('البث الرئيسي','Broadcast'),wide:l('جانبية واسعة','Wide'),net:l('خلف المرمى','Behind goal'),close:l('قريبة للحكم','Referee close-up'),top:l('تكتيكية','Tactical'),ball:l('تتبع الكرة','Ball tracking')})
export function reason(e){
 if(!e?.reason)return ''
 const name={arm:l('لمسة ذراع ممتدة','Extended arm'),pull:l('شدّ','Holding'),push:l('دفع من الخلف','Push from behind'),trip:l('عرقلة','Trip'),violent:l('تدخل عنيف','Excessive force'),dissent:l('اعتراض غير رياضي','Dissent')}[e.reason]
 return [name,e.clear&&l('منع فرصة محققة','Clear chance denied'),(e.penalty||e.area)&&t('penalty')].filter(Boolean).join(' • ')
}
const watchable=new Set(['contact','flag','onside','yellowCard','redCard','second','penalty','free','acceptGoal','cancelGoal','missedFoul','throwIn','advDone','continue','substitution'])
export function director(canvas,get,choose,clip,reset){
 const menu=$('directorMenu'),picture=$('reference'),ctx=picture.getContext('2d')
 let previous,pan,zoom=1,px=0,py=0,watching=false,lastEntry,lastCount,refKey=null
 let guide=true
 try{guide=localStorage.getItem('rc-line')!=='off'}catch{}
 const toggleGuide=()=>{$('sightToggle').checked=guide}
 toggleGuide()
 $('sightToggle').onchange=e=>{guide=e.target.checked;try{localStorage.setItem('rc-line',guide?'on':'off')}catch{}}
 function close(){menu.hidden=true;reset()}
 $('directorClose').onclick=close
 function open(){
 const {m,lens}=get()
 if(!['stop','live'].includes(m.mode)||m.process)return
 reset();menu.hidden=false
 $('castTitle').textContent=l('إخراج المباراة','Match director')
 $('sightLabel').textContent=l('مؤشر التمركز','Position guide')
 $('directorClose').textContent=t('return')
 $('viewOnly').textContent=watching?l('التحكم بالحكم','Control referee'):l('المشاهدة التلفزيونية','Watch broadcast')
 $('viewOnly').onclick=()=>{watching=!watching;choose(watching?'tv':'follow');close()}
 $('cameras').replaceChildren(...Object.entries(names()).map(([k,name])=>{
 const b=document.createElement('button');b.textContent=name;b.dataset.lens=k;b.classList.toggle('active',lens.mode===k)
 b.onclick=()=>{choose(k);close()};return b
 }))
 const rows=m.log.filter(e=>e.member==null&&(watchable.has(e.key)||e.hit&&e.key==='blow')&&e.frame!=null).slice(-12).reverse()
 $('recentTitle').textContent=rows.length?l('إعادة آخر القرارات','Recent replays'):l('تتوفر الإعادة بعد أول قرار','Replays unlock after the first decision')
 $('replays').replaceChildren(...rows.map(e=>{
 const b=document.createElement('button');b.textContent=[Math.floor(e.t/60)+':'+String(e.t%60).padStart(2,'0'),t(e.key),e.num?'#'+e.num:''].join('  ');b.dataset.clipKey=e.key
 b.onclick=()=>{close();clip(e)};return b
 }))
 }
 $('director').onclick=open
 $('takeControl').onclick=()=>{watching=false;choose('follow');reset()}
 function resetView(){
 zoom=1;px=py=0;pan=null;picture.hidden=true;$('compare').classList.remove('active')
 }
 $('magnify').onclick=()=>{zoom=Math.min(3,zoom+.5)}
 $('reduce').onclick=()=>{zoom=Math.max(1,zoom-.5);if(zoom===1)px=py=0}
 $('compare').onclick=()=>{picture.hidden=!picture.hidden;$('compare').classList.toggle('active',!picture.hidden)}
 canvas.addEventListener('pointerdown',e=>{
 if(get().m.mode!=='film')return
 canvas.setPointerCapture(e.pointerId);pan={x:e.clientX,y:e.clientY,px,py}
 })
 canvas.addEventListener('pointermove',e=>{
 if(!pan||!canvas.hasPointerCapture(e.pointerId))return
 px=Math.max(-.45,Math.min(.45,pan.px+(e.clientX-pan.x)/innerWidth))
 py=Math.max(-.45,Math.min(.45,pan.py+(e.clientY-pan.y)/innerHeight))
 })
 canvas.onlostpointercapture=()=>pan=null
 function sync(){
 const {m,film}=get()
 if(m.mode==='ready'){watching=false;refKey=null}
 if(m.mode===previous)return
 previous=m.mode
 resetView()
 if(m.mode==='film'){
 $('compare').textContent=l('الأصل','Original')
 $('compare').hidden=!refKey||refKey!==m.info?.id
 $('slow').classList.toggle('active',!!film.slow)
 $('pitch').style.cursor='grab'
 }else $('pitch').style.cursor=''
 }
 function image(){
 const {m}=get()
 if(m.mode!=='live'||!m.event?.id||refKey===m.event.id)return
 refKey=m.event.id
 picture.height=Math.round(360*canvas.height/canvas.width)
 try{ctx.drawImage(canvas,0,0,picture.width,picture.height)}catch{refKey=null}
 }
 function hud(camera){
 const {m,lens}=get(),live=m.mode==='live',on=live||m.mode==='stop'
 $('takeControl').hidden=!watching||!on
 $('takeControl').textContent=l('تحكم','Control')
 $('director').hidden=!on
 $('ticker').hidden=!on
 $('position31').hidden=!guide||!live||!m.guide||watching||!!m.event
 if(!$('position31').hidden){
 const {quality,hidden,aim}=m.guide
 const angle=Math.atan2(aim.x-m.ref.x,m.ref.z-aim.z)
 const axis=['tv','wide','net','ball','top'].includes(lens.mode)?Math.atan2(lens.aim.x-lens.pos.x,lens.pos.z-lens.aim.z):get().heading
 $('compass').style.transform='rotate('+(angle-axis)+'rad)'
 const label=Math.round(quality)+'% '+(hidden?l('رؤية محجوبة','Blocked'):l('تمركز','Position'))
 if($('viewQuality').textContent!==label)$('viewQuality').textContent=label
 }
 if(!on)return
 if(lastCount!==m.log.length||lastEntry!==m.log.at(-1)){
 lastCount=m.log.length;lastEntry=m.log.at(-1)
 let last=m.log.findLast(e=>e.member==null&&(watchable.has(e.key)||e.hit&&e.key==='blow'))
 let msg=last?'  ·  '+t(last.key)+(last.num?' #'+last.num:''):''
 $('ticker').textContent='🟨 '+m.log.filter(e=>['yellowCard','second'].includes(e.key)).length+'  🟥 '+m.log.filter(e=>['redCard','second'].includes(e.key)).length+'  ⇅ '+m.subs+'  •  '+t('foul')+' '+m.log.filter(e=>e.key==='free'||e.key==='penalty').length+msg
 }
 }
 function adjust(camera){
 camera.zoom=zoom;camera.updateProjectionMatrix()
 camera.rotateY(px*.95/zoom);camera.rotateX(py*.8/zoom)
 canvas.dataset.zoom=zoom
 }
 return {hud,adjust,sync,image,close,get watching(){return watching},get open(){return !menu.hidden}}
}
