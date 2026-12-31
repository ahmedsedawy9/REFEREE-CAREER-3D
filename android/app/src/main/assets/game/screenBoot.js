// Keep recovery independent of the 3D module graph, including on older WebViews.
;(()=>{
 const meter=document.querySelector('.meter91'),caption=document.getElementById('bootState')
 window.progressRC=(step,ar,english)=>{
  meter.setAttribute('aria-valuenow',String(step))
  meter.style.setProperty('--fraction',step/5)
  caption.textContent=(document.documentElement.lang==='en'?english:ar)+'  ·  '+step+' / 5'
 }
 window.progressRC(1,'تحميل محرك المباراة','Loading match engine')
 const box=document.getElementById('displayRecovery'),retry=document.getElementById('retryDisplay')
 const en=()=>document.documentElement.lang==='en'
 retry.onclick=()=>location.reload()
 function prompt(text){
 box.hidden=false
 box.querySelector('strong').textContent=text
 retry.textContent=en()?'Reload game':'إعادة تحميل اللعبة'
 retry.hidden=false
 }
 function failed(){
 if(!document.querySelector('#pitch[data-game-ready]'))prompt(en()?'Unable to start the 3D stadium. Check WebGL support or reload.':'تعذّر تشغيل الملعب ثلاثي الأبعاد. تأكّد من دعم WebGL أو أعد تحميل اللعبة.')
 }
 window.addEventListener('error',e=>{
 if(e.target?.tagName==='SCRIPT'||e.message)failed()
 },true)
 const boot=setTimeout(failed,26000)
 window.addEventListener('pitch-ready',()=>{clearTimeout(boot);box.hidden=true},{once:true})
 window.addEventListener('pitch-timeout',()=>prompt(en()?'The graphics device is still unavailable. Reload to retry.':'لم يستعد الجهاز عرض الملعب بعد. يمكنك إعادة تحميل اللعبة.'))
})()
