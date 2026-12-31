import {label} from './bilingual.js'
import {discipline} from './finance.js'
const rankNames=['حكم مبتدئ','حكم محلي','حكم درجة أولى','حكم محترف','حكم نخبة','حكم دولي','حكم بطولات قارية','حكم بطولات عالمية']
export const ranks=rankNames.slice()
function translateRanks(){rankNames.forEach((v,i)=>ranks[i]=label(v))}
translateRanks()
MableI18n.onChange?.(translateRanks)
export const grade=d=>d.grade??[0,1,3,6,6,7][d.rank]
export const needed=(i,tier)=>i===16?7:i>=14?5:i>=10?6:i>=5?3:tier
export const qualified=d=>!!(d.academy?.var?.passed&&d.academy?.break?.passed)
export function requirements(d,r=d.history.at(-1)){
 const g=grade(d),n=g+1
 if(g===7)return []
 const en=MableI18n.locale==='en'
 const laws=d.lawsPass||d.academy?.law?.passed
 const fitness=d.fitPass||['speed','endurance','break'].some(id=>d.academy?.[id]?.passed)
 return [[en?'Correct decisions':'قرارات صحيحة',r?.correct||0,1],[en?'Fitness test':'اختبار اللياقة',Number(!!fitness),+(g>=2)],[en?'Laws test':'اختبار القوانين',Number(!!laws),+(g>=2)],['الخبرة',d.xp,n*52],['السمعة',d.rep,n*10],['اللياقة',d.fit,40+2*g],['تقييم المراقب',r?.rating||0,65+2*g],['دقة القرارات',r?.accuracy||0,65+3*g],['التمركز',r?.values?.[4]||0,30+4*g],['إدارة المباراة',r?.management||0,37+4*g],['اختبارات ناجحة',d.tests,g>=2?1:0],['تمارين الأكاديمية',Object.values(d.academy||{}).filter(x=>x.passed).length,[0,0,1,2,4,5,6][g]],['اختبار الفيديو والمرتدة',+qualified(d),+(g>=4)],['درجة التعيين',r?.level??0,[0,1,2,3,3,5,6][g]],['الثقة',d.trust??75,40+3*g]]
}
export function promote(d,r){
 const g=grade(d)
 if(g<7&&requirements(d,r).every(([,a,b])=>a>=b)&&!(d.remedial>d.tests)){
 d.grade=g+1;d.rank=Math.max(d.rank,[0,1,2,2,2,4,4,5][d.grade]);return true
 }
 return false
}
export function investigate(r){
 const files=[]
 r.log.forEach((e,i)=>{
 if(e.member!=null)return
 let law=0,ok,serious=false,side=e.team,why=''
 if(['acceptGoal','cancelGoal'].includes(e.key)){
 law=10;ok=e.ok;serious=true;side=e.key==='acceptGoal'?1-e.team:e.team
 why=e.valid?'العبور واللعب السابق صحيحان':'لم تتحقق شروط الهدف'
 }else if(['flag','onside'].includes(e.key)&&e.line){
 law=11;ok=e.ok;side=e.key==='flag'?e.team:1-e.team
 why='فارق المهاجم عن الخط '+((e.line.attack-e.line.z)*e.line.d).toFixed(2)+' م'
 }else if(['yellowCard','second','redCard'].includes(e.key)&&e.expected!=null){
 law=12;ok=e.expected===(e.key==='redCard'?2:1)&&e.actor===e.num&&e.actorSide===e.team
 serious=e.key!=='yellowCard'||e.expected===2;why='المستحق '+['دون بطاقة','إنذار','طرد'][e.expected]+' • رقم '+e.actor
 }else if(e.key==='penalty'||e.area&&['free','missedFoul','continue'].includes(e.key)&&e.expected!=null){
 law=14;serious=true;ok=e.key==='penalty'&&!!e.area&&e.num===e.actor&&e.team===e.actorSide
 why=e.area?'احتكاك داخل المنطقة':'لا دليل على مخالفة داخل المنطقة'
 if(e.key!=='penalty')side=e.victimSide
 }else return
 if(typeof ok!=='boolean')return
 const frame=r.frames?.[e.mark],end=r.frames?.[e.frame]
 files.push({i,law,why,side,ok,serious,video:!!(frame&&end),history:['احتجاج النادي • فحص سجل الواقعة']})
 })
 return files
}
export function ruling(c,r,f,action,text){
 const d=c.d,e=r.log[f.i]
 if(action==='explain'&&!f.decided&&!f.reply&&text?.trim()){
 f.reply=text.trim().slice(0,220);f.history.push('رد الحكم • '+f.reply)
 }else if(action==='decide'&&!f.decided){
 f.decided=true
 const proven=!f.ok&&f.video
 f.penalty=!proven?0:f.serious?3:1
 f.history.push(f.ok?'رُفض الاحتجاج لصحة القرار':!proven?'حُفظت الشكوى لنقص الأدلة':'قُبل الاحتجاج • '+(f.serious?'خطأ مؤثر • تدريب وتجميد التعيينات الكبرى حتى اجتياز اختبار':'تنبيه رسمي وملاحظة بالسجل'))
 if(proven){
 f.loss=Math.min(d.rep,f.penalty);d.rep-=f.loss
 d.trust=Math.max(0,(d.trust??75)-f.penalty*2)
 if(f.serious){
 d.remedial=Math.max(d.remedial||0,d.tests+1)
 f.fine=discipline(d,r,f)
 }
 }
 }else if(action==='appeal'&&f.penalty&&!f.appealed){
 f.appealed=true
 const frame=r.frames?.[e.mark]
 const margin=e.line?Math.abs(e.line.attack-e.line.z):1
 const reduce=!frame||margin<.1
 f.history.push(reduce?'قُبل الاستئناف • نقص الإطار أو فارق أقل من ١٠ سم • رُفعت العقوبة':'رُفض الاستئناف • تأييد الدليل المسجّل ومطابقته لسبب القرار')
 if(reduce){
 d.rep=Math.min(100,d.rep+f.loss);d.trust=Math.min(100,d.trust+2*f.penalty);discipline(d,r,f,true);f.fine=f.penalty=0
 }
 }else return false
 c.save();return true
}
