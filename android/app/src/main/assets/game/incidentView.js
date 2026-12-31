import {mesh,box,scene} from './stadium.js'
import {football} from './actors.js'
import {respond} from './crisis.js'
const spare=football.clone(),bottle=box(.12,.12,.42,0xff7937),patch=box(2,.024,1.2,0x886032)
scene.add(spare)
const panel=document.createElement('div')
panel.id='incident38';document.body.append(panel)
let held=null
export function placeObject(model){
 if(held)held.position.set(.035,-.37,-.048).applyMatrix4(model.hand.matrixWorld)
}
let previous=''
export function emergencies(m,sync,model,dt){
 model.body.visible=false;held=null
 spare.visible=bottle.visible=patch.visible=false
 let s=m.safety,q=s?.active,k=q?.k||s?.failure
 const stop=m.mode==='stop',t=k=>MableI18n.t(k)
 panel.hidden=!k||!stop&&m.mode!=='live'
 if(panel.hidden){previous='';return}
 const job=q?.service,running=job&&q.action&&job.phase!=='staffClear'
 if(job&&job.phase!=='staffClear'){
 const obj=k==='spare'?spare:k==='debris'?bottle:patch
 const a=job.worker
 if(running){
 model.body.visible=true;model.body.position.set(a.x,0,a.z)
 model.body.rotation.y=a.yaw;model.body.userData.range=6;model.pose(dt,a)
 }
 const f=k==='surface'?0:Math.max(0,1-(m.time-q.when+q.wait)/1.6)
 obj.visible=!a.holding||obj!==patch
 if(obj===patch){
 obj.scale.x=obj.scale.z=1-(job.progress||0);obj.visible=job.phase!=='staffOut'
 }
 if(a.holding&&obj!==patch)held=obj
 else obj.position.set(q.ox+f*(Math.sign(q.ox||1)*34-q.ox),k==='surface'?.022:(obj===bottle?.067:.135)+Math.sin(f*Math.PI)*2,q.oz)
 obj.rotation.x=f*9
 }
 const state=[k,stop,q?.action,q?.card,q?.when,job?.phase,MableI18n.locale].join()
 if(state!==previous){
 previous=state;panel.replaceChildren()
 const title=document.createElement('b');title.textContent=t(k);panel.append(title,document.createElement('small'))
 function button(id){
 const b=document.createElement('button');b.textContent=t(id);b.dataset.respond=id
 b.onclick=()=>{respond(m,id==='dropRestart'?'resume':id);sync()};panel.append(b)
 }
 if(q&&stop){
 if(!q.action)button(q.step)
 else if(!running){
 if((q.people||k==='technical')&&!q.card){button('yellowCard');button('redCard')}
 button(job?'dropRestart':'resume')
 }
 }
 }
 panel.querySelector('small').textContent=q?(stop?(q.action&&job?' • '+t(job.phase):'')+' +'+q.wait.toFixed(1):' • '+Math.round(Math.hypot(m.ref.x-q.x,m.ref.z-q.z))+' '+t('whistleNow')):' • '+Math.ceil(s.until-m.time)+' '+t('secondUnit')
}
