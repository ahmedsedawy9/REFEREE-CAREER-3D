import {lang as L} from './reviewStation.js'
const $=id=>document.getElementById(id)
export function record68(m,member,text){
 ;(m.messages??=[]).push({time:m.time,member,text})
 m.note(text)
}
export function timed(m,dt,phase){
 if(!m.prep||!m.safety)return
 const reason=phase?'review':m.process?.victim?'medical':m.process?'sub':m.mode==='stop'?'stop':''
 if(!reason){m.stopAge=0;return}
 const ledger=m.timing??={review:0,stop:0,medical:0,sub:0,manual:0}
 ledger[reason]+=dt
 if(reason==='stop'||reason==='review'){
 m.stopAge=(m.stopAge||0)+dt
 if(!m.safety.active&&m.stopAge<20)m.lost+=dt*(reason==='review'?.5:.25)
 }
}
export function timePanel(get,finish){
 $('countSub').insertAdjacentHTML('afterend','<div id="time68"><output></output><button id="ask68"></button><button id="add68"></button></div>')
 document.body.insertAdjacentHTML('beforeend','<button id="end68" class="primary" hidden></button>')
 $('end68').onclick=()=>{if(get().due68)finish()}
 function update(){
 const m=get(),t=m.timing||{}
 const credit=Math.ceil(m.lost)+(m.extra||0)
 $('time68').firstChild.textContent=L('بدل الضائع','Added')+' +'+credit+'″ • '+L('تبديل','Subs')+' '+Math.round(t.sub||0)+'″ · VAR '+Math.round(t.review||0)+'″ · '+L('علاج','Care')+' '+Math.round(t.medical||0)+'″'
 $('add68').textContent=L('إضافة ثانية','Add 1 s')
 $('ask68').textContent=L('تأكيد الوقت مع الرابع','Check with fourth')
 $('add68').disabled=(t.manual||0)>=5||Math.floor((t.stop||0)+(t.review||0)-m.lost)<1
 }
 $('add68').onclick=()=>{
 const m=get();if(!m.timing||$('add68').disabled)return
 m.lost++;m.timing.manual++;m.logCall('addedTime');m.log.at(-1).board='+1″';update()
 }
 $('ask68').onclick=()=>{
 const m=get(),n=Math.ceil(m.lost)+(m.extra||0)
 if(m.safety?.failure==='radioLoss')return
 const text=L('الحكم الرابع • الوقت المحتسب ','Fourth official • credited time ')+n+'″'
 m.sound('pttClick');record68(m,2,text);record68(m,-1,L('شكراً، وصلتني المعلومة','Thanks, received'))
 $('time68').firstChild.textContent=text;m.board={extra:m.extra||0,clock68:true,until:m.time+3};m.fourth.board=true;m.fourth.sign='+'+n
 }
 return update
}
