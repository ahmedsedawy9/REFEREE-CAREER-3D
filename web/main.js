import {record68,timed,timePanel} from './time68.js'
import {cfg,settings65} from './settings65.js'
import {assignSquads} from './competitions.js'
import {fixtureHub,bindTeams,roster,directory} from './fixture66.js'
import {restore,checkpoint} from './checkpoint66.js'
import {venue66} from './stadium.js'
import {pad62} from './pad62.js'
import {menu60,office93} from './menu60.js'
import {gather,calm,release,retake} from './restarts.js'
import {console59} from './console59.js'
import {station,lang} from './reviewStation.js'
import {advancePose} from './contact.js'
import {contactView,describe} from './contactView.js'
import {seasonPanel} from './seasonView.js'
import {trip,partnerships} from './season.js'
import {identity} from './identity.js'
import {monitor,halt,initSafety} from './crisis.js'
import {emergencies,placeObject} from './incidentView.js'
import './locale.js'
import {academy} from './academy.js'
import {director,reason} from './director.js'
import {Observer,playback,retainReview} from './analysis.js'
import {dashboard} from './desk.js'
import {setup} from './prep.js'
import {weather,netResponse} from './stadium.js'
import {Lens} from './lens.js'
import {Mix} from './audio.js'
import {display} from './display.js'
import * as T from './vendor/three.module.min.js'
import {scene,camera,mesh,extras,atmosphere} from './stadium.js'
import {football,person,ballShade,actorBatches} from './actors.js'
import {Career,logs,crewTable} from './career.js'
import {Film,verifiedPass,dossier,ruling,reviewText} from './replay.js'
import {Match,team} from './match.js'
import {assetUrl} from './mable-assets.js'
const $=id=>document.getElementById(id),P=window.MABLE_PARAMS
const career=new Career(),t=(k,v)=>MableI18n.t(k,v)
window.progressRC(2,'تجهيز طاقم المباراة','Preparing squad')
let film=new Film()
let homeMenu,resting=false,paused=false,timer,heading=.32,run=false,quality=2
const lens=new Lens(),mix=new Mix(),sound=id=>mix.sound(id)
function audio(){mix.sleep=paused;mix.update()}
function note(t){clearTimeout(timer);$('toast').hidden=!t;$('toast').textContent=t;timer=setTimeout(()=>$('toast').hidden=true,2900)}
let m=new Match(sound,note),models=m.all.map(p=>person(p.team,p.n))
const attendant=person(2,-7);models.push(attendant)
const batch=actorBatches(models)
window.progressRC(3,'إعداد الرسومات','Setting up graphics')
let defaultCam='follow',crewNames=[],prevMode='',prevEvent=null,previousCard=0
function changeCam(mode){
 lens.switch(mode);canvas.dataset.camera=mode
 $('camera').classList.toggle('active',mode!=='follow')
}
function autoCut(mode){
 if($('cinema').checked&&!cast.watching)changeCam(mode)
}
$('camera').onclick=()=>{
 defaultCam=lens.mode==='follow'?'tv':'follow';changeCam(defaultCam)
}
$('focusStaff').onclick=()=>{
 let signal=m.alert||m.notice;if(!signal||signal.member>2)return
 lens.member=signal.member;changeCam('crewCam')
}
$('yesCall').onclick=()=>answer(true)
$('noCall').onclick=()=>answer(false)
function answer(value){
 if(paused||m.mode==='film'||m.process||visit.phase)return
 resetInput();m.respond(value);sync()
 if(m.mode==='stop')autoCut('foulCam')
 else changeCam(defaultCam)
}
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'}),canvas=renderer.domElement
document.body.append(canvas);canvas.id='pitch'
window.progressRC(4,'تجهيز الملعب','Preparing stadium')
let auto=2,hub66,settings,saveAt=3,splash63=true
let surfaceDirty=false,contextPaused=false,lastWidth=0,lastHeight=0,lastRatio=0
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h||contextPaused)return
 const ratio=Math.min(1.5,devicePixelRatio||1)*[1,1,.65,.30][$('clarity').selectedIndex]
 if(w===lastWidth&&h===lastHeight&&lastRatio===ratio)return
 lastWidth=w;lastHeight=h;lastRatio=ratio
 renderer.setDrawingBufferSize(w,h,ratio)
 camera.aspect=w/h;camera.fov=w<h?69:56;camera.updateProjectionMatrix()
 surfaceDirty=true
}
function level65(k){const index=$('detail').selectedIndex;return index===4?cfg[k]:index||auto}
function detail(){
 let n=$('detail').selectedIndex||auto;if(n===4)n=cfg.fxDetail;quality=n
 extras.visible=level65('lit')>=2
 scene.fog.density=[0,.0052,.004,.003][n]
 scene.traverse(o=>{if(o.isSprite)o.visible=n===3||n===2&&o.position.x===0||n===1&&o.position.x===0&&o.parent.position.z<0})
}
for(const id of ['clarity','detail']){
 const el=$(id)
 try{
 const n=Number(localStorage.getItem('rc-render-'+id))
 if(Number.isInteger(n)&&n>=0&&n<el.options.length)el.selectedIndex=n
 }catch{}
 el.onchange=()=>{
 try{localStorage.setItem('rc-render-'+id,el.selectedIndex)}catch{}
 if(id==='clarity')resize();else detail()
 }
}
detail();resize()
const marker=mesh(new T.ConeGeometry(.17,.29,4),0x61eaff);marker.rotation.z=Math.PI
const ring=mesh(new T.RingGeometry(.49,.55,48),0x65edff);ring.rotation.x=-Math.PI/2
const visit=station()
const controls=console59(()=>({m,crewNames,visit,mix,career,paused}),tab)
const spray=new T.Mesh(new T.PlaneGeometry(4,.105),new T.MeshBasicMaterial({color:0xffffff,transparent:true}))
scene.add(spray)
$('wall58').onclick=()=>{if(m.setPiece)m.setPiece.metres=9.15}
$('spray58').onclick=()=>{if(m.setPiece)m.setPiece.spray=8}
$('fire58').onclick=()=>release(m)
$('retake58').onclick=()=>{if(visit.phase==='decide'){m.askRetake=true;confirmReview()}else{retake(m);sync()}}
const keys=new Set(),stick=$('stick')
let stickBox,sx=0,sy=0,thumb=null,driveX=0,driveZ=0
function center(){sx=sy=0;stick.classList.remove('held','aiming');stick.firstElementChild.style.transform=''}
function resetInput(){thumb=null;driveX=driveZ=0;keys.clear();center();run=false;$('run').classList.remove('active')}
function pause(v){
 if(m.mode==='end')return
 resetInput();paused=v;$('pause').hidden=!v;audio()
 if(v){$('restart').hidden=m.mode==='ready';$('close').querySelector('span').textContent=m.mode==='ready'?t('return'):t('close');$('pause').querySelector('article').scrollTop=0}
 if(v)checkpoint(career,m)
 settings?.enter(v)
}
$('settings').onclick=()=>pause(true);$('close').onclick=()=>pause(false)
window.onblur=()=>{resetInput();if($('journalView').hidden&&(m.mode==='live'||m.mode==='stop'))pause(true)}
const launch=display(resize,resetInput)
let recoveryTimer
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 contextPaused=true
 resetInput()
 if(m.mode==='live'||m.mode==='stop')checkpoint(career,m)
 const box=$('displayRecovery')
 box.hidden=false;$('retryDisplay').hidden=true
 box.querySelector('strong').textContent=lang('استعادة عرض الملعب…','Restoring stadium…')
 clearTimeout(recoveryTimer)
 recoveryTimer=setTimeout(()=>window.dispatchEvent(new Event('pitch-timeout')),8000)
})
canvas.addEventListener('webglcontextrestored',()=>{
 clearTimeout(recoveryTimer)
 contextPaused=false;lastRatio=0;resize()
 prev=performance.now()
 $('displayRecovery').hidden=true
})
window.addEventListener('orientationchange',resetInput)
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput()})
const touch=$('touch')
touch.checked=matchMedia('(pointer:coarse)').matches||innerWidth<=940
for(const id of ['touch','cinema','orientation']){
 const el=$(id),field=id==='orientation'?'value':'checked'
 try{const value=localStorage.getItem('rc-pref-'+id);if(value!=null)el[field]=JSON.parse(value)}catch{}
 el.addEventListener('change',()=>{try{localStorage.setItem('rc-pref-'+id,JSON.stringify(el[field]))}catch{}})
}
touch.onchange=()=>document.body.classList.toggle('touch',touch.checked);touch.onchange()
const locale=$('locale')
const settingsLang=$('gameLang')
for(let lang of MableI18n.locales)for(let el of [locale,settingsLang])el.add(new Option(MableI18n.localeName(lang),lang))
settingsLang.value=MableI18n.locale
settingsLang.onchange=()=>{MableI18n.setLocale(settingsLang.value);settingsLang.blur();sync()}
locale.value=MableI18n.locale
locale.onchange=()=>{MableI18n.setLocale(locale.value);locale.blur()}
const itineraryPanel=seasonPanel(career,refresh)
const studio=identity(career,models,batch,canvas,refresh)
function refresh(){
 homeMenu?.paint()
 studio.wear()
 $('career').textContent=career.status()
 let a=career.assignment
 const route=trip(career.d,a)
 const offers=partnerships(career.d).filter(x=>x.status==='offer').length
 $('homeClub').textContent=a.a
 $('awayClub').textContent=a.b
 const notices=[route&&!route.ready?t('travel46'):'',offers?t('partners45')+' '+offers:''].filter(Boolean)
 $('notices').textContent=notices.join('   •   ')
 $('notices').hidden=!notices.length
 career.save()
 m.limit=a.pressure>2?5:3;m.pressure=a.pressure;m.fitness=career.d.fit
 crewNames=career.crew(a.i)
 document.querySelectorAll('#board span').forEach((el,i)=>{el.removeAttribute('data-i18n');el.textContent=i?a.b:a.a})
}
MableI18n.onChange(()=>{locale.value=settingsLang.value=MableI18n.locale;refresh()})
let overview93
function tab(i){document.querySelectorAll('#office main').forEach((el,j)=>{el.hidden=i!==j;$('tab'+j).classList.toggle('active',i===j)});overview93?.(i===0)}
for(let i=0;i<4;i++)$('tab'+i).onclick=()=>tab(i)
career.wire(refresh);tab(0)
$('careerOpen').onclick=()=>{career.setup();$('office').hidden=false;tab(0)}
$('officeBack').onclick=()=>{$('office').hidden=true;refresh()}
$('journal').onclick=$('endLog').onclick=()=>{resetInput();paused=true;audio();$('journalView').hidden=false;$('movement').textContent=t('motion',{dist:m.travel.toFixed(1),run:m.runDist.toFixed(1),walk:(m.travel-m.runDist).toFixed(1),speed:m.ref.speed.toFixed(1),peak:m.peak.toFixed(1),energy:Math.floor(m.energy),bursts:m.bursts,stops:m.stops})
 let ctx=$('heat').getContext('2d');ctx.fillStyle='#1e5938';ctx.fillRect(0,0,224,144);ctx.strokeStyle='white';ctx.strokeRect(0,0,112,144);ctx.strokeRect(112,0,112,144)
 m.heat.forEach((v,i)=>{if(v){ctx.fillStyle=v>.8?'#ff7134':'#ffdb55';ctx.fillRect(216-Math.floor(i/18)*8,(i%18)*8,8,8)}})
 $('entries').innerHTML=crewTable(m.staff,crewNames)+logs(m.log)}
$('closeLog').onclick=()=>{$('journalView').hidden=true;paused=false;audio()}
$('kind').onchange=()=>{m.kind=$('kind').selectedIndex;$('kind').blur();m.award();sync()}
const side=$('side')
function lineup(){
 const i=+side.value
 $('outNum').replaceChildren(...m.near(i).filter(a=>!a.sent).map(a=>new Option('#'+a.n+' '+roster(m.prep.offer,i,a.n),a.n)))
 if(m.info?.victim?.team===i)$('outNum').value=m.info.victim.n
 $('inNum').replaceChildren(...m.bench[i].map(n=>new Option('#'+n+' '+roster(m.prep.offer,i,n),n)))
 $('countSub').textContent=t('infoSubs',{n:6-m.bench[i].length,limit:m.limit,count:m.subs,lost:Math.round(m.lost)})
}
const timeTools=timePanel(()=>m,()=>{m.due68=false;m.finish();prep.pauseDay(true);sync()})
function request68(){
 const text=lang('طلب تبديل من ','Sub request · ')+(side.value==='0'?career.assignment.a:career.assignment.b)
 if($('outNum').value&&$('inNum').value){
 $('bench').querySelector('h3').textContent=text
 if(m.request68!==side.value){m.request68=side.value;record68(m,2,text);m.sound('pttClick')}
 }
 timeTools()
}
side.onchange=()=>{lineup();request68()}
$('manage').onclick=()=>{
 const a=career.assignment
 side.replaceChildren(new Option(a.a,0),new Option(a.b,1));side.value=m.info?.victim?.team??0
 $('med').hidden=!m.info?.injury||!!m.info?.treated
 $('coachR').hidden=$('coachY').hidden=!m.coach.protest||!!m.coach.out
 lineup();request68();$('bench').hidden=false
}
$('careCall').onclick=()=>{if(m.info?.treated)$('manage').click();else $('med').click()}
$('leaveBench').onclick=()=>$('bench').hidden=true
$('approve').onclick=()=>{
 if(!m.replace(+side.value,+$('outNum').value,+$('inNum').value)){$('countSub').textContent=t('unavailable');return}
 record68(m,-1,lang('تمت الموافقة','Approved'));record68(m,2,lang('البديل جاهز','Substitute ready')+' #'+m.board.incoming)
 m.request68=null;$('bench').hidden=true;changeCam('subCam')
}
$('deny').onclick=()=>{m.logCall('declined');$('bench').hidden=true;note(t('declined'))}
$('med').onclick=()=>{m.treat();$('bench').hidden=true;changeCam('medCam')}
for(let id of ['coachY','coachR','verbal','captains'])$(id).onclick=()=>{
 if(id.startsWith('coach')){
 m.coach.warned=true;m.coach.out=id==='coachR';m.coach.protest=false;m.alert=null;m.ref.card=id==='coachR'?2:1;changeCam('cardCam')
 }else{
 calm(m);m.target.protest=false
 if(id==='captains')for(let i of [0,1]){let a=m.near(i,m.ref).find(a=>!a.fall);if(a)a.called=true}
 }
 m.logCall(id,id.startsWith('coach')?null:m.target);note(t(id));$('bench').hidden=true
}
$('slow').onclick=()=>{$('slow').classList.toggle('active',film.slow=!film.slow)}
const cast=director(canvas,()=>({m,film,lens,heading}),mode=>{defaultCam=mode;changeCam(mode)},entry=>{
 const data=playback(m.observer,entry)
 if(!data)return
 archive={mode:m.mode,info:m.info,film,instant:true}
 film=Object.assign(new Film(),data,{cursor:0,running:true,angle:data.line?0:data.goal?4:1})
 m.info={id:entry.caseId,goal:data.goal,frame:data.clip[data.mark],contact:entry.expected!=null}
 m.mode='film'
 $('scrub').max=film.clip.length-1;$('legend').hidden=!data.line
 $('sceneTitle').textContent=t(entry.key);$('mark').textContent=t(data.line?'moment':'decision')
 $('comms').textContent=reason(entry)||t('replay');sync()
},resetInput)
function updateCuts(){
 const active=m.mode==='film'&&visit.phase==='view'
 $('editVAR').hidden=!active
 if(!active)return
 const lo=film.start,hi=film.end??film.clip.length-1
 const stamp=i=>'⁦'+(film.clip[i].time-film.clip[film.mark].time).toFixed(2)+' s⁩'
 $('booth').textContent=visit.room?lang('خط التماس','Pitchside'):lang('غرفة الفيديو','VAR room')
 $('booth').classList.toggle('active',visit.room)
 $('cutIn').textContent=lang('بداية','In')+'\n'+stamp(lo)
 $('cutOut').textContent=lang('نهاية','Out')+'\n'+stamp(hi)
 $('uncut').textContent=lang('كامل','Full')
 $('slow').classList.toggle('active',!!film.slow)
}
$('booth').onclick=()=>{visit.toggle();updateCuts()}
$('cutIn').onclick=()=>{film.running=false;film.start=Math.round(film.cursor);film.cursor=film.start;updateCuts()}
$('cutOut').onclick=()=>{film.running=false;film.end=Math.round(film.cursor);film.cursor=film.end;updateCuts()}
$('uncut').onclick=()=>{film.start=0;film.end=null;film.cursor=0;film.running=true;updateCuts()}
let currentReview
function casePanel(){
 const live=visit.phase==='view'&&m.mode==='film',decide=visit.phase==='decide'&&m.mode==='stop'
 $('caseDesk').hidden=!live
 $('caseRuling').hidden=!decide
 if(!currentReview||!live&&!decide)return
 const e=m.info
 if(live){
 $('caseToggle').textContent=lang('ملف الحالة','Case file')+'  ⌕'
 const file=$('caseFile')
 file.textContent=reviewText(currentReview)
 if(!archive)for(const [time,key,n,id] of currentReview.prior){
 const row=m.log[id]
 if(!m.observer?.frames[row?.mark])continue
 const b=document.createElement('button')
 b.textContent='▶  '+t(key)+(n?' #'+n:'')+' · '+Math.floor(time/60)+':'+String(time%60).padStart(2,'0')
 b.onclick=()=>{
 if(archive||visit.phase!=='view')return
 const data=playback(m.observer,row)
 if(!data)return
 $('caseToggle').click()
 archive={mode:'film',info:m.info,film,restore:openScreen}
 film=Object.assign(new Film(),data,{cursor:data.mark,running:false,angle:data.line?0:2,start:0,end:null,slow:true})
 m.info={frame:data.clip[data.mark],contact:row.expected!=null}
 $('scrub').max=film.clip.length-1;$('legend').hidden=!data.line
 $('sceneTitle').textContent=lang('قبل الهدف','Build-up')+' • '+t(key)
 $('mark').textContent=t(data.line?'moment':'contact')
 sync()
 }
 file.append(b)
 }
 return
 }
 $('varAdvice').textContent=reviewText(currentReview,true)
 const a=e.offender
 $('changeIdentity').hidden=!!(m.cleanStop||e.goal||e.line||!a||m.target===a||a.out)
 $('changeIdentity').textContent=lang('تصحيح الهوية','Correct ID')+' #'+a?.n
 $('withdrawVAR').hidden=!m.foul
 $('withdrawVAR').textContent=m.shown?lang('سحب البطاقة','Withdraw card'):lang('إلغاء المخالفة','Undo foul')
}
$('caseToggle').onclick=()=>{
 const b=$('caseFile')
 b.hidden=!b.hidden;$('caseToggle').setAttribute('aria-expanded',String(!b.hidden))
 if(!b.hidden){film.running=false;casePanel()}
}
$('changeIdentity').onclick=()=>{
 if(visit.phase!=='decide'||$('changeIdentity').hidden)return
 const c=m.shown,awarded=m.foul
 if(!m.withdrawReview())return
 m.pick(m.info.offender)
 if(awarded)m.award()
 if(c)m.book(c)
 sync()
}
$('withdrawVAR').onclick=()=>{
 if(visit.phase!=='decide'||!m.foul)return
 const card=m.shown
 if(m.withdrawReview()&&card)m.award()
 sync()
}
function sync(){
 casePanel()
 updateCuts()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const entering=m.mode!==prevMode
 const card=m.mode==='stop'&&m.shown&&m.shown!==previousCard
 if(card||entering&&['stop','film','live'].includes(m.mode)){
 const hue=card?(m.shown===1?'#ffda44':'#ff5262'):'#45caff'
 const panel=$(m.mode==='film'?'reviewTop':m.mode==='live'?'board':'decide')
 panel.animate?.([{boxShadow:'0 0 20px '+hue,borderColor:hue},{boxShadow:'0 0 0 transparent'}],{duration:480,easing:'ease-out'})
 }
 }
 if(m.mode==='film'&&prevMode!=='film')sound(film.line?'lineCue':'reviewCue')
 if(m.mode!=='stop'||prevMode!=='stop'){$('decide').classList.remove('folded');$('fold48').setAttribute('aria-expanded','true')}
 $('lineFrame').hidden=m.mode!=='film'||!film.line||!archive&&m.safety?.failure==='blind'
 cast.sync()
 document.body.dataset.crisis=m.safety?.active?'yes':'no'
 $('back').textContent=t(archive?'return':'decision')
 document.body.dataset.mode=m.mode
 canvas.dataset.mode=m.mode;canvas.dataset.calls=m.calls;canvas.dataset.cards=m.cards
 $('end').hidden=m.mode!=='end'
 if(m.mode==='end'&&m.prep&&!m.prep.finished){prep.pauseDay(true);sync();return}
 if(m.mode==='end'){
 career.finish(m)
 const result=$('resultRibbon').children
 result[0].textContent=m.report?.a||$('homeClub').textContent
 result[1].textContent=m.score.join(' – ')
 result[2].textContent=m.report?.b||$('awayClub').textContent
 $('summary').textContent=t('summary',{good:m.good,total:m.total,cards:m.cards,meters:Math.round(m.travel)})
 $('finalRank').textContent=career.report(m.report)
 $('finalSave').textContent=t(career.local?'local':'manual')
 }
 if(m.mode==='live'){if(prevMode==='stop'||prevMode==='film')changeCam(defaultCam)}
 if(m.mode==='stop'){
 if(m.shown&&!previousCard)autoCut('cardCam')
 else if(prevMode!=='stop'&&m.info?.victim)autoCut('foulCam')
 else if(prevMode==='film')changeCam(defaultCam)
 }
 previousCard=m.mode==='stop'?m.shown:0;prevMode=m.mode
 if(m.mode!=='stop')return
 $('manage').hidden=false;$('drain').hidden=!m.hazard;$('resume').disabled=!!m.hazard||!!m.info?.severe&&!m.info.treated
 const care=m.info
 $('careBar').hidden=!care?.injury||!!care.replaced
 if(care?.injury){
 $('careStatus').textContent='#'+care.victim.n+' • '+t(care.treated?(care.severe?'recommendSub':'fitToPlay'):care.severe?'urgentCare':'injuryCheck')
 $('careCall').textContent=t(care.treated?'substitution':'medical')
 }
 let a=m.target,line=m.info?.line,goal=m.info?.goal,out=m.info?.throwIn,locked=!!(line||goal||out)
 $('who').textContent=t(a.sent?'sent':a.yellow?'warned':'player',{team:team(a.team),num:a.n})
 $('location').textContent=m.spot.x.toFixed(1)+' , '+m.spot.z.toFixed(1)+' '+t('metre')
 $('yellow').classList.toggle('issued',m.shown===1)
 $('red').classList.toggle('issued',!!m.shown&&a.sent)
 $('kind').selectedIndex=m.kind
 $('foul').textContent=t(m.foul?(m.penalty?'penalty':'free'):'foul')
 $('foul').classList.toggle('active',m.foul);canvas.dataset.foul=String(m.foul)
 for(let id of ['prev','next','yellow','red','foul','kind']){$(id).hidden=locked;$(id).disabled=!!m.shown||!!m.cleanStop}
 $('flag').hidden=!locked;$('flag').textContent=t(out?'reverseThrow':goal?'cancelGoal':'flag')
 $('watch').hidden=m.safety?.failure==='outage'||!m.info?.frame||!!out
 if(visit.phase==='decide'){
 if(m.cleanStop)for(const id of ['prev','next','kind','foul','yellow','red','manage'])$(id).hidden=true
 $('watch').hidden=false
 if(line&&!verifiedPass(m,m.info))$('flag').hidden=true
 $('resume').querySelector('span').textContent=locked?t(out?'throwIn':goal?'acceptGoal':'onside'):m.foul?lang('تأكيد القرار','Confirm'):lang('لا توجد مخالفة','No foul')
 }else $('resume').querySelector('span').textContent=t(out?'throwIn':goal?'acceptGoal':line?'onside':m.foul?'resume':'continue')
}
let archive=null,originMode
const school=academy(career,()=>{
 originMode=m.mode;m.mode='academy';mix.enabled=true;audio();note('');sync()
},()=>{m.mode=originMode;refresh();sync()},sound,resetInput)
const prep=setup(career,models,batch,canvas,keys,()=>{
 resetInput();saveAt=2;m.halfLength=cfg.half;bindTeams(m);m.observer=new Observer(m);m.prep.kit={...career.d.kit};initSafety(m,career.d);m.start();sound('arStart');sync()
},result=>{if(result){m.mode='end';sync();desk.show(result)}else restart()},sound,(entry,restore)=>{
 const data=playback(m.observer,entry)
 archive={mode:'brief',info:m.info,film,restore}
 film=Object.assign(new Film(),data,{cursor:0,running:true,angle:data.line?0:1})
 m.info={goal:data.goal,frame:data.clip[data.mark]};m.mode='film'
 $('scrub').max=film.clip.length-1;$('legend').hidden=!film.line;$('sceneTitle').textContent=t(entry.key);$('comms').textContent=t('replay');sync()
},end=>{resetInput();if(end)m.mode='end';else{m.start();sound('arSecond')}sync()})
function showReplay(clip,entry,report,instant=false){
 archive={mode:m.mode,info:m.info,film,instant}
 film=Object.assign(new Film(),clip,{cursor:0,running:true,angle:clip.line?0:clip.goal?4:1})
 m.info={goal:clip.goal,frame:clip.clip[clip.mark]}
 m.mode='film'
 $('scrub').max=film.clip.length-1;$('legend').hidden=!film.line
 $('sceneTitle').textContent=t(entry.key);$('mark').textContent=t(film.line?'moment':'decision')
 $('comms').textContent=report.title;sync()
}
const desk=dashboard(career,refresh,showReplay,r=>{m.mode='brief';sync();prep.press(r)})
$('hub').onclick=()=>desk.show(m.report)
$('framePrev').onclick=()=>{film.running=false;film.cursor=Math.max(film.start||0,Math.round(film.cursor)-1)}
$('frameNext').onclick=()=>{film.running=false;film.cursor=Math.min(film.end??film.clip.length-1,Math.round(film.cursor)+1)}
$('drain').onclick=()=>{m.hazard=false;m.weather=2;m.climate();m.alert=null;m.logCall('drain');sync()}
function restart(){visit.reset();m=new Match(sound,note);assignSquads(m,models,false);film=new Film();prevEvent=null;mix.reset();changeCam(defaultCam);refresh();heading=.32;pause(false);note('');sync()}
$('restart').onclick=$('again').onclick=restart
function callReview(clean=false){
 if(visit.phase||m.safety?.active||m.process||m.safety?.failure==='outage')return
 if(clean?!m.duelFrame:!m.event?.frame)return
 resetInput()
 if(clean){
 const h=m.lastDuel
 if(!h||h.foul||m.event||m.mode!=='live')return
 m.stop();m.cleanStop=true
 m.info={hit:h,frame:m.duelFrame,offender:m.players[h.i],spot:h.point}
 m.target=m.info.offender
 }else if(m.mode==='live')m.stop()
 m.logCall('review',m.target,m.info.spot||m.spot)
 currentReview=m.log.at(-1).varRecord=dossier(m,clean)
 $('caseFile').hidden=true;$('caseToggle').setAttribute('aria-expanded','false')
 ;(m.messages??=[]).push({time:m.time,member:-1,voice:'Video'})
 if(!clean)m.consult()
 else m.report(3,'continue',true,m.target,true)
 note('');film.open(m)
 if(m.info.line&&!verifiedPass(m,m.info)){film.line=null;film.angle=1}
 if(m.safety?.failure==='blind')film.angle=1
 m.messages.push({time:m.time,member:-1,voice:'Copy'})
 visit.start(m,clean);sync()
}
function openScreen(){
 resetInput()
 $('comms').textContent=crewNames[3]+'  /  '+reviewText(currentReview,true)
 m.mode='film'
 $('scrub').max=film.clip.length-1;$('legend').hidden=!film.line
 $('sceneTitle').textContent=film.line?t('lineInfo',{a:film.line.attack.toFixed(1),b:m.info.frame.ball.z.toFixed(1),l:film.line.z.toFixed(1)}):film.hit?describe(film.hit):t('review')
 if(film.line){
 const l=film.line,delta=(l.attack-l.z)*l.d
 $('sceneTitle').textContent=lang('المهاجم','ATT')+' #'+m.info.offender.n+' • '+lang('المدافع','DEF')+' #'+l.defender+' ('+l.defZ.toFixed(2)+') • '+lang('الفارق','Gap')+' ⁦'+(delta>0?'+':'')+delta.toFixed(2)+'⁩'+lang(' م',' m')
 }
 $('mark').textContent=t(film.line?'moment':m.info?.goal?'shot':'contact')
 sync()
}
function confirmReview(){
 if(m.process||m.hazard||m.info?.severe&&!m.info.treated){note(t('medical'));return}
 const entry=m.log.findLast(e=>e.varRecord===currentReview)
 if(entry){
 entry.reviewed=true
 const r=entry.varRecord
 r.final=ruling(m);r.selected=m.target?[m.target.team,m.target.n]:null
 r.agreed=r.final===r.advice&&(visit.clean||m.info.goal||m.info.line?true:m.target===m.info.offender)
 r.seconds=Number(r.seconds.toFixed(2))
 retainReview(entry,film)
 saveAt=0
 entry.range=[film.clip[film.start].time,film.clip[film.end??film.clip.length-1].time]
 entry.board=(visit.clean?'VAR • '+t('continue')+' • '+describe(film.hit)+' • ':'')+entry.range.map(v=>v.toFixed(2)).join(' – ')+' s'
 }
 resetInput();visit.depart(m);casePanel();m.ref.card=0
}
$('cleanVAR').onclick=()=>callReview(true)
function act(id){
 if(!paused&&m.setPiece){if(id==='blow'||id==='resume')release(m);return}
 if(m.due68||paused||m.process||!$('bench').hidden)return
 if(m.safety?.active&&['live','stop'].includes(m.mode)){if(id==='blow'){resetInput();halt(m);sync()}return}
 if(id==='watch'&&m.safety?.failure==='outage'){note(t('outage'));return}
 if(['out','return','arrive'].includes(visit.phase))return
 if(visit.phase==='decide'){
 if(id==='watch'){visit.view();openScreen();return}
 if(id==='flag'||id==='resume'){m.flag=id==='flag';confirmReview();return}
 }
 if(id==='watch'&&m.event&&!m.event.throwIn&&['live','stop'].includes(m.mode)&&m.event.frame){
 callReview();return
 }
 else if(id==='back'&&m.mode==='film'){
 if(archive){const saved=archive;archive=null;m.mode=saved.mode;m.info=saved.info;film=saved.film;if(saved.restore)saved.restore();else if(!saved.instant)desk.restore()}else {m.mode='stop';if(visit.phase==='view')visit.decide()}
 }
 else if(id==='advantage')m.advantage()
 else if(id==='begin'&&m.mode==='ready'){if(career.blocked){$('careerOpen').click();tab(2);$('trainResult').textContent=t('suspended');return}
 if(career.tier(career.current)>=4&&!school.qualified()&&!career.d.history.some(r=>r.international)){
 school.qualify()
 $('academyHelp').textContent=MableI18n.locale==='ar'?'قبل أول تعيين دولي، اجتز تمرينين في كل من المستويين الأول والثاني ثم اختبار الفيديو والمرتدة.':'Before your international debut, pass two drills per earlier tier, then video and counterattack tests.'
 return
 }
 itineraryPanel.gate(()=>{launch();mix.enabled=true;audio();m.mode='brief';prep.start(m);sync()})}
 else if(id==='blow'&&m.mode==='live'){resetInput();m.stop()}
 else if(m.mode==='stop'){
 if(id==='flag'&&(m.info?.line||m.info?.goal||m.info?.throwIn)){m.flag=true;m.resume()}
 else if(id==='resume')m.resume()
 else if(id==='foul')m.award()
 else if(id==='yellow'||id==='red')m.book(id==='yellow'?1:2)
 else if(['prev','next'].includes(id)){
 let list=m.near(null);m.pick(list[(list.indexOf(m.target)+(id==='next'?1:-1)+list.length)%list.length])
 }
 }
 sync()
}
$('fold48').onclick=()=>{$('fold48').setAttribute('aria-expanded',String(!$('decide').classList.toggle('folded')))}
$('lineFrame').onclick=()=>{film.angle=0;film.cursor=film.mark;film.running=false;sound('lineCue')}
$('offside48').onclick=()=>{act('watch');if(m.mode==='film')$('lineFrame').click()}
$('liveVAR').onclick=()=>act('watch');$('recall').onclick=()=>act('blow')
$('angle').onclick=()=>{film.angle=(film.angle+1)%(m.info?.goal?5:4);if(!archive&&!film.angle&&m.safety?.failure==='blind')film.angle=1;if(film.line&&!film.angle)sound('lineCue')}
$('playFilm').onclick=()=>{if(film.cursor>=(film.end??film.clip.length-1)){film.cursor=film.start||0;film.running=true}else film.running=!film.running}
$('mark').onclick=()=>{film.running=false;film.cursor=film.mark}
$('scrub').oninput=e=>{film.running=false;film.cursor=Math.max(film.start||0,Math.min(film.end??film.clip.length-1,+e.target.value))}
for(let id of ['watch','back','advantage','flag','begin','blow','foul','yellow','red','prev','next','resume'])$(id).onclick=()=>act(id)
homeMenu=menu60(career,desk,()=>act('begin'),(clip,e,r)=>showReplay(clip,e,r,true),v=>{
 resting=v;mix.sleep=v;mix.update();resetInput()
 if(v&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})
})
// Draw the current official once when the career card opens. The match camera
// stays unchanged and the existing office pause still stops the animation loop.
function portrait93(target){
 const lens=camera.clone(),r=m.ref
 const mult=(career.d.kit?.height||181)/181
 lens.fov=34;lens.aspect=Math.max(360/420,canvas.width/canvas.height)
 lens.position.set(r.x-.21,1.58*mult,r.z+1.54)
 lens.lookAt(r.x,1.48*mult,r.z)
 lens.updateProjectionMatrix()
 renderer.render(scene,lens)
 const w=Math.floor(canvas.width/lens.aspect*360/420)
 target.getContext('2d').drawImage(canvas,(canvas.width-w)/2,0,w,canvas.height,0,0,360,420)
 renderer.render(scene,camera)
}
overview93=office93(career,desk,portrait93,()=>hub66.open(career.current,0,3))
const library=directory(career,studio,(i,j)=>hub66.open(i,j))
const pads=pad62(()=>({m,visit,cast,crewNames,paused}),()=>{
 if(m.mode!=='live')return
 if(!$('advantage').hidden)act('advantage')
 else note(lang('استمرار اللعب','Play on'))
 m.signalUntil=m.time+1.6
})
window.addEventListener('keydown',e=>{
 if(library.active){if(e.code==='Escape')library.close();return}
 if(pads.editing){if(e.code==='Escape')pads.close();return}
 if(hub66?.active){if(e.code==='Escape')hub66.close();return}
 if(paused&&!$('pause').hidden){if(e.code==='Escape')pause(false);return}
 if(homeMenu.keys(e))return
 if(m.mode==='ready'&&e.target.tagName==='BUTTON'&&['Space','Enter'].includes(e.code))return
 if(itineraryPanel.open()){if(e.code==='Escape')itineraryPanel.close();return}
 if(studio.active){if(e.code==='Escape')$('cancel35').click();return}
 if(e.repeat)return
 if(visit.phase&&['out','arrive','return'].includes(visit.phase)&&!paused&&e.code!=='Escape'){keys.add(e.code);return}
 if(cast.open){if(e.code==='Escape')cast.close();return}
 if(school.browsing){if(e.code==='Escape')$('academyClose').click();return}
 if(school.active){
 if(e.code==='Escape')school.menu()
 else if(e.code==='Space'&&document.body.dataset.lesson==='run'){e.preventDefault();school.freeze()}
 else keys.add(e.code)
 return
 }
 if(!$('desk').hidden){if(e.code==='Escape')$('closeDesk').click();return}
 if(prep.stage){
 if(['INPUT','SELECT'].includes(e.target.tagName))return
 e.preventDefault()
 if(prep.stage==='meeting'&&!m.prep.linked&&e.code==='Space')$('link33').click();else if(e.code==='Space'||e.code==='Enter')prep.next()
 else if(e.code==='KeyE'&&prep.stage==='room')$('packAll').click()
 else keys.add(e.code)
 return
 }
 if(!$('bench').hidden){if(e.code==='Escape')$('leaveBench').click();return}
 if(!$('office').hidden){if(e.code==='Escape')$('officeBack').click();return}
 if(!$('journalView').hidden){if(e.code==='Escape')$('closeLog').click();return}
 if(e.target===locale||e.target===$('kind')&&e.code.startsWith('Arrow'))return
 if(m.mode==='film'&&!paused){if(e.code==='Escape'||e.code==='Enter')act('back');if(e.code==='Space'){$('playFilm').click();e.preventDefault()}return}
 if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))e.preventDefault()
 if(e.code==='Escape'){pause(!paused);return}
 if(paused)return
 if(e.code==='KeyC'){$('camera').click();return}
 let id=({KeyV:'watch',KeyG:'advantage',KeyO:'flag',Space:m.mode==='ready'?'begin':m.mode==='stop'?'resume':'blow',Enter:'resume',KeyF:'foul',KeyY:'yellow',KeyR:'red',ArrowLeft:'next',ArrowRight:'prev'})[e.code]
 if(id){e.preventDefault();if(id==='begin')$('begin').click();else act(id)}
 if(m.mode==='live')keys.add(e.code)
})
window.onkeyup=e=>keys.delete(e.code)
function drag(e){
 if(thumb!==e.pointerId||!stick.hasPointerCapture(e.pointerId))return
 const r=stickBox,x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
 const q=Math.hypot(x,y),power=Math.pow(Math.max(0,(q/Math.max(r.width*.32,q)-.03)/.97),.9/controls.sensitivity)
 stick.classList.toggle('aiming',power>0)
 if(power)stick.style.setProperty('--bearing',Math.atan2(y,x)+'rad')
 sx=power*x/(q||1);sy=power*y/(q||1);stick.firstElementChild.style.transform='translate('+sx*r.width*.32+'px,'+sy*r.height*.32+'px)'
}
stick.onpointerdown=e=>{if(thumb!=null)return;stickBox=stick.getBoundingClientRect();thumb=e.pointerId;stick.classList.add('held');stick.setPointerCapture(thumb);drag(e)}
stick.onpointermove=drag
window.addEventListener('resize',()=>{if(thumb!==null){thumb=null;driveX=driveZ=0;center()}})
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(thumb===e.pointerId){thumb=null;driveX=driveZ=0;center()}}
$('run').onclick=()=>{$('run').classList.toggle('active',run=!run)}
function step(dt){
 if(m.due68)return
 timed(m,dt,visit.phase)
 if(currentReview&&visit.phase&&!currentReview.final)currentReview.seconds+=dt

 if(school.active){
 school.tick(dt,sx+keys.has('KeyD')-keys.has('KeyA')+keys.has('ArrowRight')-keys.has('ArrowLeft'),sy+keys.has('KeyS')-keys.has('KeyW')+keys.has('ArrowDown')-keys.has('ArrowUp'))
 return
 }
 if(m.mode==='stop'&&!m.process&&!visit.phase)gather(m,dt)
 if(m.mode==='stop')for(const a of m.players)advancePose(a,dt)
 if(['out','arrive','return'].includes(visit.phase)){
 const next=visit.step(m,dt,sx+keys.has('KeyD')-keys.has('KeyA')+keys.has('ArrowRight')-keys.has('ArrowLeft'),sy+keys.has('KeyS')-keys.has('KeyW')+keys.has('ArrowDown')-keys.has('ArrowUp'),run||keys.has('ShiftLeft'))
 if(next==='view')openScreen()
 if(next==='resume'){
 resetInput();if(visit.clean){m.info=null;m.lastDuel=null}
 visit.reset();currentReview=null;if(m.askRetake){m.askRetake=false;retake(m)}else m.resume();sync();note(lang('إشارة استئناف اللعب','Restart play'))
 }
 return
 }
 if(!m.setPiece&&m.safety&&(m.mode==='live'||m.mode==='stop')){
 const prior=m.mode;monitor(m,dt)
 if(m.mode!==prior){resetInput();sync()}
 }
 if(m.mode==='stop'&&m.process){
 m.progress(dt)
 if(!m.process){for(const p of m.players)p.playerName=roster(m.prep.offer,p.team,p.n);changeCam(defaultCam);sync()}
 }
 if(m.mode==='stop')for(let a of m.players)if(a.called){
 let x=m.ref.x+(a.team?1:-1),z=m.ref.z-1.25,dist=Math.hypot(x-a.x,z-a.z)
 a.speed=Math.min(6,dist/dt);a.yaw=Math.atan2(a.x-x,a.z-z)
 if(dist>.08){a.x+=(x-a.x)*a.speed*dt/dist;a.z+=(z-a.z)*a.speed*dt/dist}
 }else{}
 if(m.mode!=='live'){driveX=driveZ=0;return}
 // Use the rendered screen's right vector, including a blended contact shot.
 const basis=camera.matrixWorld.elements,norm=Math.hypot(basis[0],basis[2])||1
 const c=basis[0]/norm,s=basis[2]/norm
 let ax=sx+keys.has('KeyD')-keys.has('KeyA')+keys.has('ArrowRight')-keys.has('ArrowLeft'),az=sy+keys.has('KeyS')-keys.has('KeyW')+keys.has('ArrowDown')-keys.has('ArrowUp'),k=Math.max(1,Math.hypot(ax,az))
 const acceleration=1-Math.exp(-dt*(sx||sy?54:ax||az?38:25))
 driveX+=((ax*c-az*s)/k-driveX)*acceleration
 driveZ+=((ax*s+az*c)/k-driveZ)*acceleration
 if(!ax&&!az&&Math.abs(driveX)+Math.abs(driveZ)<.012)driveX=driveZ=0
 if(lens.mode==='crewCam'&&(ax||az))changeCam(defaultCam)
 m.challenge=cfg.challenge/100; m.tick(dt,cast.watching?{x:0,z:0}:{x:driveX,z:driveZ,run:run||(cfg.autoRun&&Math.hypot(sx,sy)>.93)||keys.has('ShiftLeft')||keys.has('ShiftRight')})
 if(m.mode==='stop'){resetInput();sync()}
 film.record(m);m.observer?.tick()
 const e=m.event
 if(cfg.video&&m.mode==='live'&&e&&!e.reviewed&&!m.adv&&!m.safety.active&&m.safety.failure!=='outage'&&(e.goal||e.penalty||e.level===2)&&m.time-e.stamp>.87)callReview()
 if(m.mode==='end'||m.mode==='live'&&!m.setPiece&&m.time>=(m.halfLength||90)&&!m.prep.half&&!m.event&&!m.adv&&!m.flight&&!m.safety.active&&!m.mustShoot){
 resetInput();prep.pauseDay(m.mode==='end');sync()
 }
}
const field64=document.createElement('canvas')
field64.width=340;field64.height=220
{
 const c=field64.getContext('2d')
 c.lineWidth=2;c.strokeStyle='#e3f5ffb0';c.fillStyle='#fff'
 c.strokeRect(12.5,8,315,204);c.strokeRect(12.5,8,157.5,204)
 c.beginPath();c.arc(170,110,27.45,0,7);c.stroke()
 for(const dir of [1,-1]){
 c.save();c.translate(170-dir*157.5,110);c.scale(dir,1)
 c.strokeRect(0,-60.48,49.5,120.96);c.strokeRect(0,-27.48,16.5,54.96);c.strokeRect(-7,-11,7,22)
 c.fillRect(31,-2,4,4);c.beginPath();c.arc(33,0,27.45,-.925,.925);c.stroke();c.restore()
 }
}
let mapAt=-Infinity
function radar(){
 // The mini pitch is a separate canvas. Keep full-rate input and 3D rendering.
 if(clock-mapAt<1/24)return
 mapAt=clock
 const ctx=$('radar').getContext('2d')
 ctx.clearRect(0,0,340,220);ctx.drawImage(field64,0,0)
 function dot(a,color,r){
 if(a.out||a.sent)return
 ctx.fillStyle=color;ctx.lineWidth=2;ctx.strokeStyle='#031126';ctx.beginPath();ctx.arc(170-a.z*3,110+a.x*3,r,0,7);ctx.fill();ctx.stroke()
 }
 for(const a of m.players)dot(a,a.team?'#ff525e':'#60abff',6)
 for(const a of m.lines)dot(a,'#43ffc6',5)
 dot(m.ref,'#ffd046',9);dot(m.ball,'white',6)
}
const stripes=[0x15eaff,0xff3546,0xffdb47].map(color=>{let o=mesh(new T.PlaneGeometry(68,.155),new T.MeshBasicMaterial({color,depthWrite:false,transparent:true,opacity:.94}));o.rotation.x=-Math.PI/2;return o})
const spot=mesh(new T.RingGeometry(.33,.42,32),0xfada54);spot.rotation.x=-Math.PI/2
const view=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Sphere(new T.Vector3(),1.55)
let clock=0,signalKey='',lastMode='',visualTime=0
function radio(){
 const e=m.alert||m.notice,box=$('radio'),v=!visit.phase&&(m.mode==='live'||m.mode==='stop')
 box.hidden=!e||!v
 if(e&&v){
 let value=e.key+e.member+MableI18n.locale+m.event?.id
 if(signalKey!==value){
 signalKey=value
 $('speaker').textContent=t('role'+e.member)+' • '+crewNames[e.member]
 $('call').textContent=(m.event?.reason?reason(m.event)+' · ':'')+t(e.key)
 $('yesCall').hidden=$('noCall').hidden=!!e.passive
 $('focusStaff').hidden=e.member>2
 }
 }
 if(m.board&&v){
 $('board4').hidden=false;$('board4').textContent=m.board.extra||m.board.clock68?'+'+(m.board.extra+Math.ceil(m.lost))+'″':'↑ '+m.board.incoming+'  ↓ '+m.board.old
 }else $('board4').hidden=true
}
ballShade.material=ballShade.material.clone()
const anchor=new T.Vector3(),rollAxis=new T.Vector3()
let trailing=false,turnSpeed=0
function hudText(id,value){
 const el=$(id)
 if(el.textContent!==value)el.textContent=value
}
function render(dt){
 if(camera.projectionMatrix.elements[8])camera.updateProjectionMatrix()
 $('end68').hidden=!m.due68||paused
 if(m.due68)$('end68').textContent=lang('صافرة النهاية','Full-time whistle')

 if(camera.zoom!==1){camera.zoom=1;camera.updateProjectionMatrix()}
 clock+=dt
 if(studio.active){studio.render(m,dt,renderer);return}
 emergencies(m,sync,attendant,dt)
 if(prep.stage&&prep.render(dt,renderer)){window.mableTuningFrame?.();return}
 const preview=hub66?.active?hub66.scene:null
 const env=preview?{weather:preview.weather,wet:[2,3].includes(preview.weather)?.82:0,fog:preview.weather===4?.95:0,wind:0,prep:{hour:preview.hour}}:m
 weather(env,dt,quality,clock)
 netResponse(dt,!school.active&&m.mode!=='film'?m.netStrike:null)
 hudText('power',Math.round(m.energy)+'٪');const power=Math.round(m.energy*10)/10;if($('bar').value!==power)$('bar').value=power
 $('procedure').hidden=!m.process
 if(m.process)$('procedure').textContent=t(m.process.phase)+' • '+t('timeSpent',{n:m.process.age.toFixed(1)})
 $('decide').hidden=!!m.process
 $('radio').style.visibility=m.process||m.safety?.failure==='radioLoss'?'hidden':'visible'

 mix.tick(dt,m);atmosphere(clock,mix.hot+m.pressure*.045,level65('fansDetail'))
 venue66(preview?.venue??m.prep?.offer?.stadium??0,level65('lit'),level65('grass'),m.mode==='ready'&&!preview)
 scene.userData.shadows65=level65('shade');m.shake65=cfg.shake
 radio()
 if(m.event!==prevEvent){
 if(m.event?.goal)autoCut('goalCam')
 if(!m.event&&lens.mode==='goalCam')changeCam(defaultCam)
 prevEvent=m.event
 }
 if(lens.mode==='crewCam'&&(!m.alert&&!m.notice||lens.age>3.4))changeCam(defaultCam)
 if(lens.mode==='cardCam'&&lens.age>3.25)changeCam(defaultCam)

 const replay=m.mode==='film'||school.active;let shot=m.mode==='film'?film.advance(dt):null
 const active=!!m.event
 $('offside48').hidden=m.mode!=='live'||!m.event?.line||['blind','outage'].includes(m.safety?.failure)
 const last=m.lastDuel
 $('cleanVAR').hidden=!!m.event||!last||last.foul||m.time-last.time>3.35||!!m.safety?.active||m.safety?.failure==='outage'
 if(!$('cleanVAR').hidden)$('cleanVAR').textContent='VAR · '+describe(last)
 $('liveVAR').hidden=!active||!!m.event?.throwIn||m.safety?.failure==='outage';$('advantage').hidden=!m.event?.victim||m.event?.severe||m.event?.level===2
 $('recall').hidden=!m.adv
 if(m.adv)$('recall').textContent=t('recall')+' '+Math.ceil(m.adv.until-m.time)
 if(m.mode==='live')canvas.dataset.incident=m.event?.throwIn?'throw':m.event?.line?'pass':m.event?.goal?'goal':m.event?'contact':m.adv?'advantage':'none'
 stripes.forEach(o=>{o.visible=false;o.scale.y=1});spot.visible=false

 let r=m.ref,b=m.ball,stop=m.mode==='stop',focus=stop?m.target:b
 const dx=focus.x-r.x,dz=focus.z-r.z,d=Math.hypot(dx,dz)
 const behind=!replay&&lens.mode==='follow'&&(m.mode==='live'||stop)
 if(!behind||!trailing||Math.abs(anchor.x-r.x)+Math.abs(anchor.z-r.z)>5){
 anchor.set(r.x,0,r.z);turnSpeed=0
 }
 trailing=behind
 if(!replay&&(d>1.65||stop)){
 const angle=Math.atan2(dx,-dz)-heading
 const turn=Math.atan2(Math.sin(angle),Math.cos(angle))
 const target=Math.max(-2.95,Math.min(2.95,turn*(stop?7:4.8)*cfg.turn/100))
 turnSpeed+=(target-turnSpeed)*(1-Math.exp(-dt*14))
 if(Math.abs(turn)>.006)heading+=Math.sign(turn)===Math.sign(turnSpeed)?Math.sign(turn)*Math.min(Math.abs(turnSpeed*dt),Math.abs(turn)):0
 }else turnSpeed=0
 const smooth=1-Math.exp(-dt*(r.speed>6?12:9.5)*cfg.tracking/100)
 anchor.x+=(r.x-anchor.x)*smooth;anchor.z+=(r.z-anchor.z)*smooth
 let s=Math.sin(heading),c=Math.cos(heading),zoom=P.zoom*controls.zoom+Math.min(1.2,Math.max(0,d-11)*.045)
 camera.position.set(anchor.x-s*zoom+.57*c,P.height+.27,anchor.z+c*zoom+.57*s)
 camera.lookAt(anchor.x+s*2,1.05+Math.max(0,zoom-P.zoom)*.17,anchor.z-c*2)
 if(!replay)lens.show(m,dt*cfg.tracking/100)
 if(m.mode==='ready'){
 const narrow=camera.aspect<=1,intro=reduceMotion?0:Math.max(0,1-(performance.now()-homeStart)/1400)**3
 const h=(career.d.kit?.height||181)/181
 const arc=.22+(reduceMotion?0:.045*Math.sin(clock*.33))+intro*.15
 const distance=narrow?Math.max(1.45,.94/camera.aspect):Math.max(1.35,.97/camera.aspect)
 camera.position.set(r.x-distance*Math.sin(arc),1.48*h,r.z+distance*Math.cos(arc))
 camera.lookAt(r.x,narrow?1.82*h-distance*.45:1.3*h,r.z)
 camera.projectionMatrix.elements[8]=narrow?-.41:.35
 if(splash63){
 const push=(narrow?Math.max(1.15,.56/camera.aspect):1.24)*h+intro*.35
 camera.position.set(r.x-push*Math.sin(arc),1.48*h,r.z+push*Math.cos(arc))
 camera.lookAt(r.x,narrow?1.79*h-.51*push:1.33*h,r.z)
 camera.projectionMatrix.elements[8]=narrow?0:.48
 }
 if(preview){camera.updateProjectionMatrix();camera.position.set(24,15,44);camera.lookAt(0,3,-8)}
 }
 if(stop&&m.safety?.active){
 const q=m.safety.active,job=q.service
 let x=q.ox??q.x,z=q.oz??q.z
 if(job&&q.action&&job.phase!=='staffClear'){
 x=job.worker.x;z=job.worker.z
 }
 camera.position.set(x-(x>0?4:-4),2.85,z+4.6);camera.lookAt(x,.8,z)
 }
 if(m.process){
 let q=m.process,a=q.victim||q.a
 if(!q.victim&&q.age<1.58){camera.position.set(32.4,1.6,.09);camera.lookAt(35.6,1.55,0)}
 else{camera.position.set(a.x-6,3.6,a.z+4);camera.lookAt(a.x,.9,a.z)}
 }

 r.penSignal=stop&&m.penalty
 r.point=m.mode==="live"&&m.time<m.signalUntil||stop&&m.foul&&!m.shown&&!visit.phase;r.listen=visit.phase?['view','arrive','decide'].includes(visit.phase):stop&&!m.shown&&!m.foul
 ring.scale.setScalar(active&&!stop?1+.08*Math.sin(clock*6):1)
 const tint=m.mode==='stop'&&m.penalty?0xff543e:m.event?.line?0x28ffd8:m.event?.throwIn?0x68ccff:0xffcf4e
 marker.material.color.setHex(tint);ring.material.color.setHex(tint)
 marker.visible=ring.visible=(stop||!!m.event)&&lens.mode!=='cardCam'&&lens.mode!=='crewCam'
 let a=stop?m.target:m.event?.offender
 if(a){marker.position.set(a.x,2.22,a.z);ring.position.set(a.x,.034,a.z)}
 if(stop){
 spot.visible=true;spot.position.set(m.spot.x,.047,m.spot.z)
 }
 if(school.active){shot=school.frame(camera,stripes,marker,ring);b=shot.ball}
 else if(replay){
 b=shot.ball
 const target=shot.all[film.index],x=target.x,z=target.z,u=camera.aspect<.8?1.5:1
 const mid=film.line?(film.line.z+film.line.attack)/2:z
 if(film.angle===4){
 const side=Math.sign(m.info.frame.ball.z),line=side*52.5675
 camera.position.set(b.x+(b.x>0?-1.65:1.65),2.05,line);camera.lookAt(b.x,b.y,line)
 stripes[0].visible=true;stripes[0].position.set(0,.023,line);stripes[0].scale.y=.2
 }else if(film.angle===0){camera.position.set(x+(x>0?-1:1)*16*u,8*u,mid);camera.lookAt(x,0,mid)}
 else if(film.angle===1){camera.position.set(x,16*u,z+5);camera.lookAt(x,0,z)}
 else if(film.angle===2){camera.position.set(x-8,4.5*u,z+6);camera.lookAt(x,.7,z)}
 else {
 const a=.6+film.cursor*.009
 const xx=m.info?.goal?b.x:x,zz=m.info?.goal?b.z:z
 camera.position.set(xx+Math.cos(a)*6*u,2.8*u,zz+Math.sin(a)*6*(zz>0?-1:1))
 camera.lookAt(xx,.8,zz)
 }
 marker.visible=ring.visible=true;marker.position.set(x,2.35,z);ring.position.set(x,.03,z)
 if(visit.phase==='view'){
 const at=Math.round(film.cursor)
 $('cutIn').disabled=at>film.mark||at>=(film.end??film.clip.length-1)
 $('cutOut').disabled=at<film.mark||at<=film.start
 }
 if(film.line&&Math.abs(film.cursor-film.mark)<.01&&(!visit.phase||m.safety?.failure!=='blind')){
 ;[film.line.z,film.line.attack,m.info.frame.ball.z].forEach((v,i)=>{stripes[i].visible=true;stripes[i].scale.y=i===2?.52:Math.min(1.3,Math.max(.18,Math.abs(film.line.attack-film.line.z)*2.7));stripes[i].position.set(0,.055+i*.004,v)})
 }
 if($('scrub').valueAsNumber!==Math.round(film.cursor))$('scrub').value=Math.round(film.cursor)
 hudText('playFilm',t(film.running?'pauseFilm':'replay'))
 hudText('angle',t('angle'+film.angle))
 const camId=(film.angle+1)+'/'+(m.info?.goal?5:4)
 if($('angle').dataset.camera!==camId)$('angle').dataset.camera=camId
 hudText('elapsed',(shot.time-film.clip[film.mark].time).toFixed(2)+' '+t('secondUnit'))
 if(!film.hit&&(m.info.victim||m.info.contact)){
 const p=m.info.spot||m.info.frame.ball;spot.visible=true;spot.position.set(p.x,.05,p.z)
 }
 cast.adjust(camera)
 $('lineFrame').classList.toggle('active',film.angle===0&&Math.round(film.cursor)===film.mark&&!film.running)
 canvas.dataset.angle=film.angle
 }
 if(!school.active)contactView(m,film,shot,dt,lens.mode==='follow'&&$('cinema').checked&&!cast.watching,quality)
 if(visit.phase||shot&&film.hit){marker.visible=ring.visible=spot.visible=false}
 if(visit.phase==='view'&&shot&&!film.hit&&Math.abs(film.cursor-film.mark)<.01){
 if(m.info.victim&&m.info.spot){spot.visible=true;spot.position.set(m.info.spot.x,.05,m.info.spot.z)}
 if(film.line&&m.safety?.failure!=='blind'){ring.visible=true;ring.position.set(shot.all[film.index].x,.03,shot.all[film.index].z)}
 }
 visit.show(m,dt)
 controls.tick()
 const restart=m.setPiece
 spray.visible=!!restart?.spray
 $('retake58').hidden=!(stop&&m.info?.repeat&&!m.penRun?.retake)
 $('restart58').hidden=!restart
 document.body.classList.toggle('dead58',!!restart)
 if(restart){
 const {mark:b,d,ux,uz,pen,metres,ready,run}=restart
 camera.position.set(b.x+(b.x>0?-9:9),9,b.z-d*10);camera.lookAt(b.x+ux*5,.65,b.z+uz*5)
 spray.position.set(b.x+ux*9.15,.035,b.z+uz*9.15);spray.rotation.set(-Math.PI/2,Math.atan2(ux,uz),0,'YXZ');spray.material.opacity=Math.min(1,restart.spray*.5)
 $('wall58').hidden=pen||metres>=9.15;$('spray58').hidden=pen;$('fire58').disabled=!ready||!!run
 $('status58').textContent=(pen?t('penalty'):lang('الحائط ','Wall ')+metres+' m')+' • '+(ready?lang('جاهز','Ready'):lang('تنظيم اللاعبين','Positioning'))
 }
 prep.inspect();camera.updateMatrixWorld();view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const all=replay?shot.all:m.all
 all.forEach((p,i)=>{
 const atScreen=visit.phase==='view'&&i===22
 if(atScreen)p=m.ref
 let actor=models[i],o=actor.body;bounds.center.set(p.x,1,p.z)
 o.visible=atScreen||!p.out&&(visit.room&&visit.phase==='view'||view.intersectsSphere(bounds));if(!o.visible)return
 o.position.set(p.x,0,p.z);o.userData.range=camera.position.distanceTo(o.position)
 let angle=p===r&&m.mode==='ready'?Math.PI+.12:p===r&&stop&&!visit.phase?-heading:p.yaw
 o.rotation.y+=Math.atan2(Math.sin(angle-o.rotation.y),Math.cos(angle-o.rotation.y))*(replay||m.mode==='ready'?1:1-Math.exp(-dt*14))
 actor.pose(dt,replay&&!atScreen?{...p,recorded:true,phase:p.phase??0,weight:p.weight??0}:p)
 })
 batch(quality);placeObject(attendant)
 const dxBall=b.x-football.position.x,dzBall=b.z-football.position.z
 const travel=Math.hypot(dxBall,dzBall)
 if(travel>.00001&&travel<3){
 rollAxis.set(dzBall,travel*(b.spin||0)*.25,-dxBall).normalize()
 football.rotateOnWorldAxis(rollAxis,travel*(b.y>.22?.49:1)/.126)
 }
 const altitude=Math.max(0,b.y-.126)
 ballShade.material.opacity=.94/(1+altitude*1.8)
 ballShade.scale.set(.66+altitude*.4,.61+altitude*.36,1)
 football.position.set(b.x,b.y,b.z);ballShade.position.set(b.x+altitude*.23,.024,b.z-altitude*.15)
 if(m.mode==='live'){if(controls.map)radar()}
 $('hint').hidden=m.travel>3||m.time>8
 hudText('score',m.score.join(' – '))
 cast.hud(camera);pads.tick()
 if(m.et68)$('half64').textContent=lang('إضافي ','ET ')+m.et68
 hudText('clock',String(Math.floor(m.time/60)).padStart(2,'0')+':'+String(Math.floor(m.time%60)).padStart(2,'0')+(m.extra?' +'+(m.extra+Math.ceil(m.lost))+'″':''))
 canvas.dataset.walked=String(m.travel>0.3)
 if(visit.phase==='view')visit.draw(renderer,quality,{x:m.info.goal?b.x:shot.all[film.index].x,z:m.info.goal?b.z:shot.all[film.index].z,angle:film.angle,shot,idx:film.index,seconds:currentReview?.seconds,mark:film.clip[film.mark].time})
 else renderer.render(scene,camera)
 if(preview)hub66.copy(canvas)
 cast.image();window.mableTuningFrame?.()
}
hub66=fixtureHub(career,refresh,()=>act('begin'),saved=>{
 try{
 restore(m,saved);assignSquads(m,models,false);prep.attach(m);launch();mix.enabled=true;audio();film=new Film()
 crewNames=career.crew(m.prep.offer.i,m.prep.offer.unit);saveAt=m.time+12
 changeCam(defaultCam);sync()
 }catch{restart();note(lang('تعذّر استكمال اللقطة','Could not restore checkpoint'))}
},desk)
settings=settings65(mix,k=>{detail();if(k==='cam'){defaultCam=cfg.cam;if(!visit.phase&&!cast.watching)changeCam(defaultCam)}})
window.addEventListener('pagehide',()=>checkpoint(career,m))
let prev=performance.now(),total=0,count=0,rateStart=prev,frames=0,nextDraw=0
function frame(now){
 if(contextPaused){prev=now;requestAnimationFrame(frame);return}
 if(cfg.limit&&now<nextDraw-1){requestAnimationFrame(frame);return}
 nextDraw=cfg.limit?Math.max(nextDraw,now-1000/cfg.limit*.85)+1000/cfg.limit:now
 let delta=(now-prev)/1000;prev=now
 const measure=cfg.counter&&m.mode==='live'&&!paused
 $('fps65').hidden=!measure
 if(measure){frames++;if(now-rateStart>=750){$('fps65').textContent=Math.round(1000*frames/(now-rateStart))+' FPS';rateStart=now;frames=0}}
 else{rateStart=now;frames=0}
 if(!library.active&&!resting&&!itineraryPanel.open()&&!paused&&!cast.open&&!school.browsing&&!(!$('desk').hidden||!$('office').hidden)){
 let time=Math.min(.1,delta)
 if(m.mode==='live'&&document.hasFocus()&&count<150){total+=delta;if(++count===150){auto=total>5?1:total<3?3:2;detail()}}
 if(m.mode==='live'&&!visit.phase)time*=cfg.pace/100
 for(let t=time;t>0;t-=1/60)step(Math.min(t,1/60))
 render(time);surfaceDirty=false
 if(m.mode==="live"&&m.time>=saveAt&&!visit.phase){checkpoint(career,m);saveAt=m.time+(career.d.live66?.time===m.time?15:2)}
 }else if(surfaceDirty){
 // A resized WebGL buffer is blank until drawn, even when simulation is paused.
 if(visit.phase==='view')visit.draw(renderer,quality)
 else renderer.render(scene,camera)
 surfaceDirty=false
 }
 requestAnimationFrame(frame)
}
const homeStart=performance.now(),reduceMotion=matchMedia('(prefers-reduced-motion:reduce)').matches
refresh();changeCam(defaultCam);sync();render(.02)
window.progressRC(5,'الملعب جاهز','Stadium ready')
$('loading').classList.add('rendered63')
function reveal63(){
 if(!splash63)return
 splash63=false;camera.updateProjectionMatrix();$('loading').classList.add('depart60');$('loading').classList.remove('rendered63')
 setTimeout(()=>$('loading').hidden=true,reduceMotion?0:500)
}
$('loading').onclick=reveal63
setTimeout(reveal63,reduceMotion?0:1850)
canvas.dataset.gameReady='true';window.dispatchEvent(new Event('pitch-ready'));window.mableTuningReady?.();requestAnimationFrame(frame)
