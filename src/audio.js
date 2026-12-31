import {lines} from './transmissions.js'
import {assetUrl} from './mable-assets.js'
const $=id=>document.getElementById(id)
const items={
rainfield:['assets/field/rainfield.mp3','fans',0,true],windfield:['assets/field/windfield.mp3','fans',0,true],
 crowd:['assets/media/f9a3043ddb2d8f9a8b24a8ce4bd5ffe82870ff5ab93c42697b88a12f55862dcd/crowd.m2a','fans',.52,true],
 match:['assets/media/0daad482aec9a7dd3174c23bfa701e571cfd408835e5813ae8ca3d596ae56320/match.m2a','music',.28,true],
 whistle:['assets/whistle.mp3','fx',.72],kick:['assets/kick.mp3','fx',.66]
}
for(let id of ['stopwhistle','finalwhistle','strike','post','tackle','protest','applause','boos','chant','arCard','arFoul','arGoal','arOff','arStart','arVar']){
 items[id]=['assets/field/'+id+'.mp3',id.startsWith('ar')?'voice':['applause','boos','chant'].includes(id)?'fans':'fx',id.startsWith('ar')?.94:.68]
}
const field=['arRefMonitor','arCoach','arFourth','arLine','arWall','arAppeal']
const whistles=['whistle','stopwhistle','finalwhistle','halfWhistle','penWhistle','foulWhistle']
for(const id of ['arRefMonitor',"arAdded","arAppeal","arChance","arCoach","arContact","arCount","arDanger","arEnd","arFourth","arHalf","arLine","arNoGoal","arPenalty","arRed","arRestart","arReviewOff","arSecond","arTeams","arWall","foulWhistle","halfWhistle","lineCue","penWhistle","reviewCue"]){
 items[id]=['assets/field/'+id+'.mp3',field.includes(id)?'players':id.startsWith('ar')?'voice':'fx',id==='penWhistle'?.63:.92]
}
for(const key of [...Object.keys(lines),'Click'])items['ptt'+key]=['assets/radio/ptt'+key+'.mp3','radio',key==='Click'?.3:.98]
for(const id of whistles)items[id][1]='whistles'
for(const id of ['protest','tackle'])items[id][1]='players'
const priority={arRefMonitor:14,arEnd:12,arHalf:11,arStart:9,arSecond:9,arCount:10,arNoGoal:10,arReviewOff:9,arGoal:8,arPenalty:9,arRed:9,arCard:7,arVar:8,arAdded:6,arOff:4,arFourth:4,arContact:3,arFoul:3,arTeams:2}
// Locally selected 18-cue commentary sheet. Never fetch speech during play.
const cues='Start Chance Danger Foul Card Red Penalty Off Var Goal Count NoGoal Half Second Added Restart ReviewOff End'.split(' ')
function storePack(file){
 return new Promise((resolve,reject)=>{
 const request=indexedDB.open('rcAudio',1)
 request.onupgradeneeded=()=>request.result.createObjectStore('packs')
 request.onerror=()=>reject(request.error)
 request.onsuccess=()=>{
 const db=request.result,tx=db.transaction('packs',file?'readwrite':'readonly'),s=tx.objectStore('packs')
 const op=file?s.put(file,'en'):s.get('en')
 tx.oncomplete=()=>{db.close();resolve(op.result)}
 tx.onabort=()=>{db.close();reject(tx.error)}
 }
 })
}
export class Mix{
 async install(file){
 if(!file)return
 if(file.size!==10368044)throw Error()
 const bytes=await file.arrayBuffer(),v=new DataView(bytes)
 if(bytes.byteLength!==10368044||v.getUint32(0)!==0x52494646||v.getUint32(36)!==0x64617461||v.getUint32(28,true)!==192000)throw Error()
 for(const [i,key] of cues.entries()){
 const id='en'+key
 if(this.bank[id]){this.bank[id].a.pause();delete this.bank[id]}
 if(items[id])URL.revokeObjectURL(items[id][0])
 const header=bytes.slice(0,44),h=new DataView(header),size=576000
 h.setUint32(4,size+36,true);h.setUint32(40,size,true)
 const start=44+size*i
 items[id]=[URL.createObjectURL(new Blob([header,file.slice(start,start+size)],{type:'audio/wav'})),'voice',.94]
 }
 this.english=true
 }
 constructor(){
 this.bank={};this.hot=0;this.enabled=false;this.sleep=false
 this.settings={radio:70,music:35,fx:82,fans:65,whistles:80,players:70,voice:95,narrate:true,muted:false,audioQuality:'full',voiceLang:'ar'}
 try{Object.assign(this.settings,JSON.parse(localStorage.rcSound||'{}'))}catch{}
 this.reset()
 const pack=document.createElement('input'),status=document.createElement('small')
 pack.type='file';pack.accept='audio/wav,.wav';pack.hidden=true
 $('voiceLang').parentElement.after(status,pack)
 const msg=(ar,en)=>status.textContent=MableI18n.locale==='ar'?ar:en
 storePack().then(f=>this.install(f)).catch(()=>{}).finally(()=>{
 if(this.settings.voiceLang==='en'&&!this.english){
 $('voiceLang').value=this.settings.voiceLang='ar';this.settings.lastLanguage='ar'
 msg('أعد اختيار ملف التعليق الإنجليزي','Reselect the English commentary WAV')
 }
 })
 pack.onchange=async()=>{
 const file=pack.files[0];if(!file)return
 try{
 await this.install(file)
 $('voiceLang').value='en';$('voiceLang').oninput()
 msg('تم تحميل التعليق الإنجليزي','English loaded')
 try{await storePack(file)}catch{msg('لهذه الجلسة فقط','Session only')}
 }catch{msg('اختر ملف التعليق الإنجليزي المخصص للعبة','Select the game commentary WAV')}
 pack.value=''
 }
 for(const id of ['music','fx','fans','voice','players','whistles','narrate','audioQuality','voiceLang']){
 const el=$(id),field=id==='narrate'?'checked':'value'
 el[field]=this.settings[id]
 const meter=el.type==='range'?document.createElement('output'):null
 if(meter){el.after(meter);meter.textContent=el.value+'%'}
 el.oninput=()=>{
 this.settings[id]=el[field]
 if(meter)meter.textContent=el.value+'%'
 if(id==='voiceLang'||id==='narrate'){
 let choice=id==='narrate'?(el.checked?(this.settings.lastLanguage||'ar'):'off'):el.value
 if(choice==='en'&&!this.english){
 msg('اختر تسجيل التعليق الإنجليزي للعبة','Select the English commentary pack')
 pack.click();choice=this.settings.narrate?'ar':'off'
 }
 if(this.voice?.group==='voice'){this.voice.a.pause();this.voice.resume=false};this.pending=null
 this.settings.narrate=$('narrate').checked=choice!=='off'
 if(choice!=='off')this.settings.lastLanguage=choice
 this.settings.voiceLang=$('voiceLang').value=choice
 }
 this.update()
 }
 }
 $('voiceLang').value=this.settings.narrate?this.settings.voiceLang:'off'
 $('audio').onclick=()=>{this.enabled=true;this.settings.muted=!this.settings.muted;this.update()}
 this.update()
 }
 reset(){
 for(const e of Object.values(this.bank))if(!e.a.loop){e.a.pause();e.resume=false}
 this.voice=this.blast=null;this.last={};this.recent='';this.nextChant=7;this.attack=0;this.variant=0;this.hot=0;this.pending=null
 }
 load(id){
 if(this.bank[id])return this.bank[id]
 const [path,group,gain,loop=false]=items[id],a=new Audio()
 a.preload='auto';a.loop=loop;a.dataset.sound=id
 const e=this.bank[id]={id,a,group,gain}
 a.onerror=()=>{e.failed=true}
 a.src=path.startsWith('blob:')?path:assetUrl(path)
 return e
 }
 play(e){
 if(e.failed)return
 e.a.volume=e.gain*this.settings[e.group]/100
 e.a.play().catch(()=>{})
 }
 update(){
 const s=this.settings
 try{localStorage.rcSound=JSON.stringify(s)}catch{}
 $('audio').classList.toggle('off',s.muted)
 if(this.enabled&&!s.muted)for(const id of ['crowd','match','whistle','stopwhistle','kick','arStart'])this.load(id)
 for(const e of Object.values(this.bank)){
 const {a,group,gain}=e
 const disabled=s.muted||group==='voice'&&!s.narrate
 if(disabled||this.sleep){e.resume=!disabled&&(e.resume||!a.paused);a.pause()}
 else if(this.enabled&&(e.resume||a.loop&&a.paused)){e.resume=false;this.play(e)}
 a.volume=gain*s[group]/100
 }
 }
 transmit(key){
 if(!this.enabled||this.sleep||this.settings.muted)return
 this.voice?.a.pause();this.pending=null
 const e=this.load('ptt'+key);e.priority=15;this.voice=e;e.a.currentTime=0;this.play(e);return e.a
 }
 sound(id){
 if(['applause','boos','arGoal'].includes(id))this.hot=1
 if(['strike','tackle'].includes(id))this.hot=.78
 if(!items[id]||!this.enabled||this.sleep||this.settings.muted)return
 if(items[id][1]==='voice'&&this.settings.voiceLang==='en'&&!items['en'+id.slice(2)])return
 const now=performance.now(),group=items[id][1],speech=id.startsWith('ar'),p=priority[id]||1
 if(!+this.settings[group]||group==='voice'&&!this.settings.narrate)return
 if(now-(this.last[id]??-1e6)<(speech?(p>=7?2000:9500):group==='whistles'?480:group==='fans'?1500:160))return
 if(speech){
 if(this.recent===id&&now-this.last[id]<12000)return
 if(this.voice&&!this.voice.a.paused&&this.voice.priority>=p)return
 this.voice?.a.pause()
 this.pending=null;this.recent=id
 }
 if(group==='whistles'){
 if(this.blast&&!this.blast.a.paused&&id==='whistle'&&now-this.last[this.blast.id]<450)return
 this.blast?.a.pause()
 }
 if(group==='fans'||this.settings.audioQuality==='lite'&&group==='fx'){
 for(const e of Object.values(this.bank))if(!e.a.loop&&e.group===group)e.a.pause()
 }
 let sample=id
 if(group==='voice'&&this.settings.voiceLang==='en'){
 sample='en'+id.slice(2)
 if(!items[sample])return
 }
 const entry=this.load(sample)
 this.last[id]=now
 if(speech){entry.priority=p;this.voice=entry}
 if(group==='whistles')this.blast=entry
 if(id==='arStart'&&sample===id)this.pending={id:'arTeams',until:now+4300}
 entry.a.currentTime=0;this.play(entry)
 }
 tick(dt,m){
 const s=this.settings
 if(!this.enabled||s.muted||this.sleep)return
 if(this.pending&&this.voice?.a.paused){
 const next=this.pending;this.pending=null
 if(performance.now()<next.until&&m.mode==='live')this.sound(next.id)
 }
 const weather={rainfield:m.weather===7?0:m.wet,windfield:Math.abs(m.wind)/2}
 for(const [k,v] of Object.entries(weather)){
 if(!v&&!this.bank[k])continue
 const e=this.load(k)
 if(v>.01&&e.a.paused&&!e.failed)this.play(e)
 if(!v&&!e.a.paused)e.a.pause()
 e.a.volume=Math.min(1,v*s.fans/(s.audioQuality==='lite'?340:175))
 }
 this.hot=Math.max(0,this.hot-dt*.32)
 const danger=m.mode==='live'?Math.max(0,(Math.abs(m.ball.z)-30)/23):0
 if(danger>.35&&m.time>this.attack&&!m.event){
 this.attack=m.time+14
 this.sound(this.variant++%2?'arChance':'arDanger')
 }
 const duck=this.voice&&!this.voice.a.paused?.52:1
 const vol=s.fans/100*Math.min(1,.25+.063*m.pressure+this.hot*.35+.28*danger)*duck*(m.mode==='film'?.46:1)
 const a=this.bank.crowd?.a
 if(a&&Math.abs(a.volume-vol)>.005)a.volume+=(vol-a.volume)*Math.min(1,dt*5)
 if(this.bank.match)this.bank.match.a.volume=s.music/100*.22*duck
 if(m.mode==='live'&&m.time>this.nextChant){
 this.nextChant=m.time+34-3*m.pressure
 if(this.hot<.45)this.sound('chant')
 }
 }
}
