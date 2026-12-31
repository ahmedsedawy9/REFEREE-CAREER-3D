import {lines} from './transmissions.js'
import {lang as L} from './reviewStation.js'
const $=id=>document.getElementById(id),t=k=>MableI18n.t(k),word=k=>L(lines[k][1],lines[k][2])
export function exchange(m,i,area=false){
 const e=m.event||m.adv,problem=m.safety?.active?.k
 if(i===2)return ['Bench',e?.injury?'Medical':problem==='fight'?'Fight':m.coach.protest?'Protest':'Quiet']
 if(i>2){
 if(m.safety?.failure==='blind')return ['Angle','Blind']
 if(i===4)return ['Angle',e?.line?'Flag':e?'Angles':'Standby']
 return ['Video',e?.goal?'Goal':e?.reviewed?'Screen':e&&!e.throwIn?'Review':'Watching']
 }
 if(e?.line)return ['Line',e.offside?'Off':'On']
 if(e?.throwIn)return ['Check','Out']
 if(e?.victim){
 const a=e.spot||m.ball
 if(area||e.penalty)return ['Area',Math.abs(a.x)<=20.16&&a.z*(e.offender.team?-1:1)>=36?'Inside':'Outside']
 return ['Foul',e.reason==='arm'?'Hand':e.behind?'Behind':'Trip']
 }
 if(m.lastDuel&&!m.lastDuel.foul&&m.time-m.lastDuel.time<4)return ['Foul','Fair']
 return ['Check',i?'ReadyB':'ReadyA']
}
export function wireless(get){
 $('tools').insertAdjacentHTML('afterbegin','<button id="linkButton"><svg viewBox="0 0 24 24"><path d="M3 15V11a9 9 0 0 1 18 0v6h-5v-7h5M3 11h5v6H3zM19 17q0 5-7 4h-2"/></svg></button>')
 document.body.insertAdjacentHTML('beforeend','<div id="linkPanel" hidden><div id="contacts"></div><div id="channel" hidden><button id="person58"></button><small id="state58"></small><p id="speech58"></p><button hidden id="area58"></button><button id="ptt" class="primary"></button></div><button id="chat58"></button><div id="transcript58" hidden></div></div>')
 let contact=-1,area=false,pair,session,stage=0,until=0,clip,seen,active
 const panel=$('linkPanel'),role=i=>t('role'+i),name=i=>role(i)+' · '+get().crewNames[i]
 function set(stageId,ms){
 $('linkButton').dataset.stage=stage=stageId;until=performance.now()+ms
 $('state58').textContent=[L('متصل','Connected'),L('جاري الاتصال…','Connecting…'),L('الحكم يتحدث','Speaking'),L('جاري الاستماع','Listening'),L('تم استلام الرسالة','Received')][stage]
 $('ptt').disabled=stage===1||stage===3
 }
 function cancel(){
 if(session){session.ref.comms=false;for(const a of [...session.lines,session.fourth])a.comms=false;session.transmitting=-1}
 session=null;clip?.pause();clip=null;$('linkButton').dataset.stage=stage=0
 }
 function choose(i){
 cancel();contact=i;area=false
 $('contacts').hidden=i>=0;$('channel').hidden=i<0;$('transcript58').hidden=true
 if(i<0)return
 $('person58').textContent='‹ '+name(i);set(1,300)
 }
 $('person58').onclick=()=>choose(-1)
 $('area58').onclick=()=>{area=!area;if(!session)set(0,0)}
 $('linkButton').onclick=()=>{
 panel.hidden=!panel.hidden;choose(-1)
 $('linkButton').classList.toggle('active',!panel.hidden)
 $('contacts').replaceChildren(...[0,1,2,3,4].map(i=>{
 const b=document.createElement('button');b.textContent=name(i);b.onclick=()=>choose(i);return b
 }))
 $('chat58').textContent=L('سجل المحادثات','Radio log')
 $('ptt').textContent=L('اضغط للتحدث  •  T','Hold to talk  •  T')
 $('area58').textContent=L('الموقع / المخالفة','Location / foul')
 }
 $('chat58').onclick=()=>{
 const {m,career}=get(),box=$('transcript58')
 box.hidden=!box.hidden
 box.textContent=[...(career.d.history.at(-1)?.messages||[]).slice(-16),...(m.messages||[])].reverse().map(v=>Math.floor(v.time)+'″ '+(v.member<0?L('الحكم','Referee'):role(v.member))+' · '+(v.text||(v.key?t(v.key):word(v.voice)))).join('\n')||L('لا رسائل','No messages')
 }
 function begin(){
 if(panel.hidden||contact<0||stage!==0&&stage!==4)return
 const {m,mix,paused}=get()
 if(paused)return;cancel()
 if(m.safety?.failure==='outage'&&contact>2){$('speech58').textContent=t('outage');set(4,2000);return}
 session=m;pair=exchange(m,contact,area);set(2,0)
 m.ref.comms=true;m.transmitting=contact
 mix.sound('pttClick');clip=mix.transmit(pair[0])
 $('speech58').textContent=word(pair[0])
 ;(m.messages??=[]).push({time:m.time,member:-1,voice:pair[0]})
 }
 function end(){if(stage===2)set(3,350)}
 const mic=$('ptt')
 mic.onpointerdown=e=>{mic.setPointerCapture(e.pointerId);begin()}
 mic.onlostpointercapture=mic.onpointerup=mic.onpointercancel=end
 window.addEventListener('keydown',e=>{if(e.code==='KeyT'&&!e.repeat)begin()})
 window.addEventListener('keyup',e=>{if(e.code==='KeyT')end()})
 return ()=>{
 const {m,mix,paused,visit}=get()
 if(active!==m){cancel();active=m;seen=new Set()}
 const visible=['live','stop'].includes(m.mode)||visit.phase==='view'
 $('linkButton').hidden=!visible
 if((!visible||paused)&&!panel.hidden){$('linkButton').click();return}
 const a=m.alert||m.notice
 if(a&&!seen.has(a)){seen.add(a);if(!session&&visible){mix.sound('pttClick');if(a.member<2&&['flag','onside','throwIn'].includes(a.key))mix.transmit(({flag:'Off',onside:'On',throwIn:'Out'})[a.key])}}
 if(panel.hidden||contact<0)return
 const now=performance.now()
 if(stage===1&&now>=until)set(0,0)
 $('area58').hidden=contact>1||!m.event?.victim||stage===2||stage===3
 if(!stage)$('speech58').textContent=word(exchange(m,contact,area)[0])
 if(stage===3&&now>=until&&(!clip||clip.paused||clip.ended||now>until+3800)){
 const reply=pair[1];clip=mix.transmit(reply);set(4,3400)
 const member=[...m.lines,m.fourth][contact];if(member)member.comms=true
 $('speech58').textContent=role(contact)+' • '+word(reply)+(contact===2?' · '+L('بدل الضائع','Added')+' +'+((m.extra||0)+Math.ceil(m.lost))+'″':'')
 m.messages.push({time:m.time,member:contact,voice:reply})
 if(m.event&&!m.event.radioDone){m.event.radioDone=true;m.commsGood=(m.commsGood||0)+1}
 }
 if(stage===4&&now>=until){cancel();set(0,0)}
 }
}
