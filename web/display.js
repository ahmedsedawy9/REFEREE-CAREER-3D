const $=id=>document.getElementById(id)
export function display(resize,center){
 const range=['size','offsetX','offsetY','stickX','stickY','stickScale']
 const root=document.documentElement
 const apply=()=>{
 for(let id of range){
 const val=Number($(id).value)
 root.style.setProperty('--'+id,(id==='size'||id==='stickScale')?String(val/100):val+(id.endsWith('X')?'vw':'dvh'))
 }
 center()
 }
 range.forEach(id=>{
 const el=$(id)
 try{el.value=localStorage['rc-'+id]||el.value}catch{}
 el.oninput=()=>{apply();try{localStorage['rc-'+id]=el.value}catch{}}
 })
 apply()
 const expand=$('expandScreen'),notice=$('screenNotice'),fullButton=$('full')
 const english=()=>document.documentElement.lang==='en'
 const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
 const embedded=window.self!==window.top
 const phone=()=>navigator.maxTouchPoints>0||matchMedia('(pointer: coarse)').matches
 const canExpand=()=>!!((document.fullscreenEnabled!==false&&root.requestFullscreen)||(document.webkitFullscreenEnabled!==false&&root.webkitRequestFullscreen))
 const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg>'
 const shrink='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3V9H3M21 9H15V3M15 21V15H21M3 15H9V21"/></svg>'
 const splash=document.createElement('button')
 splash.id='splashExpand';splash.type='button'
 $('loading').append(splash)
 let queued=0,settle,toast,request,exitByChoice=false,opened=false
 function status(){
 const active=isFull(),available=canExpand()
 const enter=english()?'Full screen':'ملء الشاشة'
 const name=active?(english()?'Exit full screen':'خروج من ملء الشاشة'):enter
 expand.hidden=!available&&!active
 splash.hidden=active||!available||!embedded&&!phone()
 expand.innerHTML=(active?shrink:icon)+'<span>'+name+'</span>'
 expand.setAttribute('aria-label',name);expand.title=name
 splash.innerHTML=icon+'<span>'+enter+'</span>'
 fullButton.textContent=name
 root.classList.toggle('inScreen',active)
 root.classList.toggle('frameSmall',embedded&&!active&&innerHeight<300)
 if(active){notice.hidden=true;$('rotateNote').textContent=''}
 }
 function denied(){
 const msg=english()?'This view blocks full screen. Expand the game from the host controls.':'نافذة العرض تمنع ملء الشاشة. استخدم زر التكبير في التطبيق المضيف إن توفّر.'
 $('rotateNote').textContent=notice.textContent=msg
 notice.hidden=false;clearTimeout(toast);toast=setTimeout(()=>notice.hidden=true,4400)
 }
 function viewport(){
 if(queued)return
 queued=requestAnimationFrame(()=>{
 queued=0
 resize()
 })
 }
 function transition(){
 center();viewport();clearTimeout(settle)
 settle=setTimeout(viewport,320)
 }
 async function rotate(){
 const o=$('orientation').value
 try{
 if(o==='auto')screen.orientation.unlock()
 else await screen.orientation.lock(o)
 $('rotateNote').textContent=''
 }catch{$('rotateNote').textContent=MableI18n.t('turnPhone')}
 transition()
 }
 function enter(explicit=false){
 if(isFull())return Promise.resolve(true)
 if(request)return request
 if(!canExpand()){if(explicit)denied();return Promise.resolve(false)}
 const fn=root.requestFullscreen||root.webkitRequestFullscreen
 let result
 try{result=fn.call(root,{navigationUI:'hide'})}
 catch{try{result=fn.call(root)}catch{if(explicit)denied();return Promise.resolve(false)}}
 request=Promise.resolve(result).then(()=>true,()=>{if(explicit)denied();return false}).finally(()=>{request=null;transition()})
 return request
 }
 async function toggle(e){
 e.stopPropagation()
 opened=true
 if(isFull()){
 exitByChoice=true
 try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{denied()}
 }else{
 exitByChoice=false
 if(await enter(true)&&document.body.dataset.mode!=='ready')await rotate()
 }
 }
 expand.onclick=fullButton.onclick=toggle
 splash.onclick=e=>{opened=true;enter(true)}
 $('orientation').onchange=rotate
 for(const event of ['fullscreenchange','webkitfullscreenchange']){
 document.addEventListener(event,()=>{status();transition()})
 }
 window.addEventListener('resize',()=>{viewport();const small=embedded&&!isFull()&&innerHeight<300;root.classList.toggle('frameSmall',small)})
 window.addEventListener('orientationchange',transition)
 window.addEventListener('pageshow',transition)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)transition()})
 window.visualViewport?.addEventListener('resize',viewport)
 if(window.ResizeObserver)new ResizeObserver(viewport).observe($('pitch'))
 document.addEventListener('click',e=>{
 if(opened||e.target.closest('#full,#expandScreen,#splashExpand'))return
 if(!phone()&&!embedded)return
 opened=true
 if(!isFull())enter()
 },true)
 MableI18n.onChange(status)
 status()
 if(embedded&&navigator.userActivation?.isActive)enter()
 return async()=>{
 if(!phone()&&!embedded)return
 if(!exitByChoice)await enter()
 await rotate()
 }
}
