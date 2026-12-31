import {dressedHuman} from './athletes/Loader.js'
import {controller} from './athletes/Motion.js'
import {strips,playerLook} from './competitions.js'
import {stamp,eyes,accents} from './insignia61.js'
import * as T from './vendor/three.module.min.js'
import {mesh,box,paint,scene,glow} from './stadium.js'
const cache={},geo={},mat=(color,map)=>map?new T.MeshStandardMaterial({color,map}):cache[color]??=new T.MeshLambertMaterial({color})
// Custom cross sections [elevation, half width, front, back, lateral offset].
// The surface follows the bone axis. Shared topology is built only once per LOD.
function anatomy(name,rows,segments,shape,cloth=false){
 if(geo[name])return geo[name]
 function build(count){
 const positions=[],uv=[],indices=[]
 for(let j=0;j<rows.length;j++){
 const [y,r,front,back,offset=0]=rows[j]
 for(let i=0;i<=count;i++){
 const a=i/count*Math.PI*2,s=Math.sin(a),c=Math.cos(a)
 let x=offset+s*r,z=(back-front)/2-c*(front+back)/2
 const vertex=shape?shape(x,y,z,c,s,j):[x,y,z]
 positions.push(...vertex);uv.push(i/count,(y-rows[0][0])/(rows.at(-1)[0]-rows[0][0]))
 if(i&&j){
 const b=j*(count+1)+i
 indices.push(b-count-2,b-1,b,b-count-2,b,b-count-1)
 }
 }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 const normals=g.attributes.normal,v=new T.Vector3(),u=new T.Vector3()
 for(let j=0;j<rows.length;j++){
 const a=j*(count+1),b=a+count
 v.fromBufferAttribute(normals,a).add(u.fromBufferAttribute(normals,b)).normalize()
 normals.setXYZ(a,v.x,v.y,v.z);normals.setXYZ(b,v.x,v.y,v.z)
 }
 g.name=name;g.userData.cloth=cloth
 return g
 }
 const g=build(segments)
 if(segments>=16)g.userData.lod=build(8)
 return geo[name]=g
}
function surface(parent,m,name,sections,N,deform,cloth){
 const part=mesh(anatomy(name,sections,N,deform,cloth),m,0,0,0,parent)
 part.name=name
 return part
}
const skull=[
 [-.136,.012,.089,-.06],[-.129,.043,.1,-.022],[-.116,.061,.105,.021],[-.095,.079,.105,.056],[-.072,.088,.108,.081],
 [-.051,.092,.106,.098],[-.033,.098,.108,.112],[-.019,.101,.11,.118],[-.006,.101,.112,.12],[.005,.1,.113,.121],
 [.018,.099,.116,.12],[.032,.097,.111,.118],[.064,.096,.105,.108],[.092,.084,.089,.094],[.113,.064,.062,.074],[.127,.009,.009,.011]]
function sculptFace(x,y,z,c,s){
 const bump=(a,b,w,h)=>Math.exp(-((x-a)**2/w**2+(y-b)**2/h**2))
 if(c>0){
 const side=Math.sign(x)
 z-=c*(.027*bump(0,-.032,.015,.016)+.017*bump(0,-.005,.012,.034)
 +.011*bump(.056*side,-.032,.034,.022)+.009*bump(.043*side,.016,.032,.012)
 +.006*bump(0,-.068,.038,.01)+.005*bump(0,-.113,.035,.014)
 -.005*bump(.043*side,-.002,.021,.011))
 }
 return [x,y,z]
}
function knit(x,y,z,c,s){
 const hem=Math.max(0,1-y/.37)
 const fold=hem*(.006*Math.sin(s*17+y*10)+.003*Math.cos(s*31-y*12))
 return [x+s*fold,y+.006*hem*Math.sin(s*9),z-c*fold]
}
const clothNormal=paint(64,64,ctx=>{
 for(let i=0;i<64;i++)for(let j=0;j<64;j++){
 const n=(i+(j>>1))%4
 ctx.fillStyle='rgb('+(n<2?110:146)+','+(j%3?120:148)+',251)'
 ctx.fillRect(i,j,1,1)
 }
},6,3)
clothNormal.colorSpace=T.NoColorSpace
function joint(p,x=0,y=0,z=0){let g=new T.Bone();p.add(g);g.position.set(x,y,z);return g}
function oval(p,m,x,y,z,w,h,d){
 let o=mesh(geo.ball??=new T.SphereGeometry(1,12,10),m,x,y,z,p);o.scale.set(w,h,d);return o
}
function cut(p,m,y,d,...a){
 const key=a.join()
 let o=mesh(geo[key]??=new T.LatheGeometry(a.reduce((b,v,i)=>{if(i%2)b.push(new T.Vector2(a[i-1],v));return b},[]),16),m,0,y,0,p);o.scale.z=d;return o
}
let shade=new T.MeshBasicMaterial({map:glow,color:0x041723,transparent:true,opacity:.91,depthWrite:false})
function shadow(p,w,h){let o=mesh(geo.shadow??=new T.PlaneGeometry(1,1),shade,0,.018,0,p);o.rotation.x=-Math.PI/2;o.scale.set(w,h,1);return o}
const ink=mat(0x101625),white=mat(0xf9fdff),gold=new T.MeshStandardMaterial({color:0xffca09,roughness:.82,emissive:0x352400,map:paint(64,64,c=>{
 c.fillStyle='#fff';c.fillRect(0,0,64,64);c.fillStyle='#f6f6f6'
 for(let i=0;i<64;i+=4)c.fillRect(i,0,2,64)
},25,15)})
export function person(team,n=0){
 if(team===0||team===1||team===2&&n===0)return dressedHuman(team,n,shadow,clothNormal)
 let ref=team===2,gk=n===1&&!ref,body=joint(scene),root=joint(body,0,.94),torso=joint(root)
 const chief=team===2&&n===0,custom=m=>chief||!ref?m.clone():m
 const skin=custom(mat([0xb9714c,0x82462d,0x603528,0xda946c,0xad633c][(n+team+11)%5])),shirt=n===-7?mat(0xd7f22b):n<=-5?mat(0x00a99c):n===-3?ink:n===-4?mat(0xff7742):ref?gold:custom(mat(team?0xe51d30:0x0955e6)),pants=custom(ink),sock=custom(ink),trim=ref?ink:custom(white)
 const cast=shadow(body,2.65,1.24)
 cast.position.x=.23;cast.position.z=-.14
 const ground=shadow(body,1.27,.82)
 const piping=ref?ink:custom(ink)
 const sole=ref?mat(0x202639):mat(n%3?0xedf6ff:0x182038)
 const boots=custom(ink)
 const detail=(o,r=12)=>{o.userData.near=r;return o}
 const fabric=surface(torso,shirt,'MatchKnit',[
 [.005,.152,.091,.09],[.014,.182,.115,.113],[.038,.188,.119,.117],[.074,.18,.113,.11],[.1,.183,.116,.117],[.142,.172,.106,.111],[.185,.168,.105,.109],[.22,.176,.11,.112],[.28,.186,.118,.118],[.351,.2,.13,.125],[.407,.22,.137,.129],[.462,.23,.14,.134],[.5,.226,.135,.126],[.529,.211,.124,.118],[.553,.186,.108,.105],[.58,.12,.085,.081],[.594,.076,.07,.067]],28,knit,true)
 const pinstripes=[],hoops=[]
 if(!ref||chief){
  for(const side of [-1,1]){
   const seam=detail(box(.023,.28,.008,chief?ink:trim,side*.073,.31,-.112,torso),18)
   seam.rotation.x=-.145;pinstripes.push(seam)
   detail(box(.018,.16,.01,piping,side*.146,.355,-.087,torso),11).rotation.z=-side*.22
  }
  for(const y of [.255,.298]){
   const width=.184+(y-.25)*.32
   hoops.push(detail(cut(torso,chief?ink:trim,y,.642,width,0,width+.009,.021),18))
  }
 }
 // Rounded shoulder insets, piped crew neck and chest seams.
 cut(torso,piping,.54,.637,.208,.003,.174,.028,.128,.046,.105,.059)
 cut(torso,trim,.537,.649,.215,0,.21,.01)
 for(let side of [-1,1]){
 detail(box(.014,.215,.018,trim,side*.176,.315,.088,torso),12).rotation.z=-side*.14
 detail(oval(torso,piping,side*.171,.231,.013,.015,.165,.053),17)
 detail(box(.075,.009,.016,trim,side*.093,.438,-.126,torso))
 detail(box(.074,.046,.009,shirt,side*.093,.404,-.125,torso))
 }
 if(ref){
 detail(box(.009,.128,.012,ink,0,.497,-.139,torso))
 detail(box(.013,.034,.018,white,0,.54,-.139,torso))
 }
 cut(torso,trim,.568,.87,.107,0,.097,.026)
 cut(torso,skin,.57,.98,.07,0,.071,.14)
 let head=joint(torso,0,.735,-.025)
 // Chin, cheekbones, temples and hairline share the same head pivot.
 surface(head,skin,'Portrait',skull,40,sculptFace)
 const nose=detail(oval(head,skin,0,-.033,-.132,.016,.011,.012))
 for(const side of [-1,1]){
 detail(oval(head,skin,side*.013,-.036,-.119,.009,.008,.011),7)
 detail(oval(head,mat(0x44211a),side*.01,-.041,-.128,.004,.0017,.003),6)
 detail(oval(head,skin,side*.042,-.011,-.106,.021,.005,.006),7)
 }
 let hair=mat([0x201915,0x181317,0x39271c,0x271810][Math.abs(n)%4])
 const crown=surface(head,hair,'SweptHair',[[.024,.105,.117,.129],[.046,.106,.117,.13],[.078,.104,.114,.123],[.112,.091,.101,.104],[.134,.07,.078,.077],[.144,.035,.043,.048],[.145,.001,.001,.001]],28,
 (x,y,z,c,s,j)=>[x+.012*j/6,y+(j<2?(c-1)*.025+.022*c-.009*Math.abs(s):.009*s)+.003*Math.cos(s*21),z])

 const brows=[],iris=custom(ink),accent=custom(ink)
 const lips=mat(0x6b352b)
 detail(oval(head,lips,0,-.072,-.112,.027,.003,.004),8)
 detail(oval(head,mat(0x99594a),0,-.077,-.11,.021,.004,.004),8)
 for(let s of [-1,1]){
 oval(head,skin,s*.104,-.017,0,.016,.031,.021)
 detail(oval(head,white,s*.042,-.002,-.106,.018,.006,.008),8)
 detail(oval(head,iris,s*.042,-.002,-.114,.006,.006,.002),10)
 if(chief||!ref)detail(oval(head,ink,s*.042,-.002,-.116,.0038,.004,.0015),6)
 const brow=detail(oval(head,hair,s*.043,.016,-.115,.024,.006,.005),10);brow.rotation.z=s*.11;brows.push(brow)
 detail(oval(head,hair,s*.098,.026,.008,.01,.038,.048))
 }
 const headset=custom(ink)
 if(ref){
 oval(head,headset,-.126,-.01,0,.027,.05,.044);oval(head,white,-.152,-.01,0,.004,.019,.015)
 detail(oval(head,headset,.119,-.01,-.006,.017,.026,.026))
 detail(box(.012,.01,.129,headset,.113,-.027,-.063,head)).rotation.x=-.31
 detail(box(.073,.01,.01,headset,.082,-.047,-.123,head)).rotation.y=-.19
 detail(oval(head,ink,.048,-.048,-.132,.016,.01,.012))
 }
 if(ref){box(.015,.05,.02,ink,.113,0,0,head);box(.11,.145,.04,ink,0,.063,.12,torso);box(.027,.102,.02,ink,.042,.17,.12,torso)}
 if(n===-7){
 for(const y of [.15,.21])cut(torso,white,y,.65,.187,0,.19,.031)
 for(const s of [-1,1])box(.044,.25,.016,white,s*.153,.368,.113,torso).rotation.z=-s*.18
 oval(head,ink,0,.101,0,.115,.067,.126);oval(head,ink,0,.065,-.104,.11,.013,.089)
 }
 let number=n,darkDigits=false
 function tagDraw(c){c.clearRect(0,0,256,256);c.textAlign='center';c.fillStyle=ref||darkDigits?'#101729':'white';c.font='bold '+(ref?53:195)+'px Arial';c.fillText(ref?(n===-7?'◆':n<=-5?'+':n===-3?'':n===-4?'':MableI18n.t('referee')):number,128,ref?88:208);if(ref){c.fillRect(42,105,172,7);if(n===0&&number)c.fillText(number,128,182)}}
 const tag=paint(256,256,tagDraw)
 const redraw=()=>{tagDraw(tag.image.getContext('2d'));tag.needsUpdate=true}
 if(ref)MableI18n.onChange(redraw)
 mesh(new T.PlaneGeometry(.317,.31),new T.MeshBasicMaterial({map:tag,transparent:true,depthWrite:false}),0,.356,.149,torso)
 box(.058,.067,.012,white,-.092,.422,-.134,torso)
 detail(box(.046,.014,.01,piping,-.092,.438,-.142,torso))
 detail(box(.013,.035,.012,trim,-.092,.415,-.142,torso))
 if(!ref)detail(box(.049,.011,.01,white,.094,.423,-.136,torso))
 cut(root,pants,.047,.68,.183,0,.18,.025)
 cut(root,pants,0,.63,0,-.092,.173,-.065,.183,.06,.02,.062)
 let limbs=[],watch=custom(ink)
 for(let s of [-1,1]){
 let thigh=joint(root,s*.093),knee=joint(thigh,0,-.432),arm=joint(torso,s*.224,.474),elbow=joint(arm,0,-.282)
 surface(thigh,skin,'Quadriceps',[[-.462,.032,.039,.033],[-.431,.064,.072,.045],[-.39,.069,.08,.062],[-.319,.083,.091,.085],[-.232,.091,.095,.096],[-.15,.087,.091,.102]],16)
 surface(thigh,pants,'MatchShorts',[[-.258,.094,.106,.104],[-.248,.103,.119,.113],[-.228,.1,.116,.111],[-.159,.098,.115,.118],[-.077,.101,.118,.122],[.008,.09,.102,.101],[.041,.066,.08,.075]],20,knit,true)
 box(.016,.202,.053,ref?gold:shirt,s*.103,-.144,0,thigh)
 oval(knee,skin,0,0,0,.062,.069,.067)
 surface(knee,sock,'CalfSock',[[-.442,.035,.048,.046],[-.385,.038,.047,.05],[-.319,.041,.046,.055],[-.245,.056,.052,.083],[-.175,.067,.063,.095],[-.128,.068,.067,.086],[-.086,.064,.066,.074],[-.052,.061,.067,.067],[-.005,.052,.06,.048]],16,null,true)
 cut(knee,ref?gold:white,0,1.16,.066,-.093,.066,-.072)
 detail(cut(knee,trim,0,1.17,.066,-.12,.066,-.111),15)
 let ankle=joint(knee,0,-.429)
 const boot=surface(ankle,boots,'SprintBoot',[[-.071,.025,.048,.048],[-.052,.057,.065,.064],[-.012,.062,.062,.063],[.034,.057,.041,.059],[.079,.061,.024,.059],[.128,.065,.012,.057],[.165,.05,.003,.05],[.189,.024,-.012,.043],[.193,.002,-.024,.026]],16,(x,y,z,c)=>[x,y,c<0?Math.min(z,.056):z])
 boot.rotation.x=-Math.PI/2
 const tread=surface(ankle,sole,'SprintSole',[[-.066,.019,-.052,.068],[-.051,.053,-.051,.07],[0,.064,-.053,.069],[.08,.059,-.053,.067],[.127,.067,-.051,.067],[.157,.057,-.046,.061],[.183,.035,-.036,.053],[.192,.012,-.03,.043]],12)
 tread.rotation.x=-Math.PI/2
 detail(oval(ankle,ref?gold:white,.061*s,-.01,-.045,.004,.012,.058),9).rotation.x=-.22
 if(ref||n%2){
 for(let i=0;i<3;i++)detail(box(.051,.006,.009,ref?mat(0x8892a0):ink,0,.036-.006*i,-.05-i*.019,ankle),7)
 for(let k of [-1,1])for(let z of [-.13,.018])detail(box(.02,.014,.022,ink,k*.032,-.067,z,ankle),7)
 }
 surface(arm,skin,'Biceps',[[-.318,.02,.03,.028],[-.28,.046,.048,.052],[-.245,.052,.054,.055],[-.194,.059,.062,.06],[-.142,.064,.065,.066],[-.08,.059,.062,.064]],16)
 cut(arm,shirt,0,1.09,.01,-.184,.072,-.184,.08,-.055,.075,.009,.044,.057,0,.065)
 cut(arm,chief?accent:trim,0,1.1,.074,-.19,.074,-.163)
 surface(elbow,skin,'Forearm',[[-.268,.03,.034,.031],[-.22,.036,.038,.035],[-.158,.039,.043,.046],[-.098,.048,.055,.052],[-.057,.052,.058,.056],[0,.044,.044,.051],[.024,.03,.025,.024]],16)
 const hand=joint(elbow,0,-.248,0)
 surface(hand,gk?white:skin,'Palm',[[-.085,.021,.025,.032],[-.068,.032,.034,.036],[-.032,.034,.036,.033],[0,.032,.033,.031],[.01,.028,.029,.03]],12)
 for(let k=0;k<4;k++){
 const digit=surface(hand,gk?white:skin,'CurledFinger',[[-.066,.002,.019,-.015],[-.06,.007,.023,-.01],[-.046,.008,.018,-.002],[-.027,.009,.012,.006],[0,.009,.009,.009]],8)
 digit.position.set((k-1.5)*.016,-.066,0);digit.scale.y=[.8,.96,1,.93][k];detail(digit,8)
 }
 if(ref){cut(elbow,watch,0,1.06,.041,-.249,.042,-.205);box(.025,.051,.065,watch,s*.04,-.226,0,elbow)}
 detail(oval(elbow,skin,s*.031,-.273,-.023,.017,.039,.015),9)
 if(ref&&s===-1)detail(box(.012,.032,.046,mat(0x66baad),-.053,-.226,0,elbow))
 limbs.push({s,thigh,knee,arm,elbow,ankle})
 }
 let card=ref?box(.121,.18,.016,0xffc500,0,-.406,0,limbs[1].elbow):null
 const tiles=[]
 if(n===-1){
 const e=limbs[1].elbow;box(.025,.56,.025,ink,0,-.56,0,e)
 for(let i=0;i<4;i++)tiles.push(box(.21,.157,.018,[0xff7022,0xfff900,0xfff900,0xff7022][i],.11+.21*(i%2),-.605-.16*Math.floor(i/2),0,e))
 }
 let board,boardMap,last=''
 if(n===-2){
 boardMap=paint(256,112,c=>c.fillRect(0,0,256,112))
 board=box(1.1,.48,.06,boardMap,0,1.2,0,root)
 }
 const outfit=ref&&n===0?gold.clone():null
 if(outfit)body.traverse(o=>{if(o.material===gold)o.material=outfit})
 const hairMat=custom(hair)
 if(outfit||!ref)head.traverse(o=>{if(o.material===hair)o.material=hairMat})

 const jaw=[],stache=[],sweep=[],sleeves=[],tuft=[],metal=custom(ink),badge=custom(white)
 let ribbon,patch,stampKey
 if(!ref){
  body.name='footballer-'+team+'-'+n
  head.name='head';root.name='physique';fabric.name='jersey'
  for(let side of [-1,1]){
   const whisker=detail(oval(head,hairMat,side*.076,-.089,-.049,.017,.055,.03),10)
   whisker.rotation.z=-side*.48;jaw.push(whisker)
   stache.push(detail(oval(head,hairMat,side*.019,-.061,-.11,.022,.007,.006),8))
   detail(oval(head,white,side*.042-.002,.001,-.118,.002,.002,.0015),5)
  }
  jaw.push(detail(oval(head,hairMat,0,-.113,-.077,.068,.027,.036),11))
  for(let i=-2;i<=2;i++){
   const wave=detail(oval(head,hairMat,i*.032,.124-.006*i*i,-.035,.042,.049,.072),16)
   tuft.push(wave)
  }
  for(const {arm,s,ankle,thigh} of limbs){
   detail(box(.024,.155,.011,trim,s*.046,-.087,-.055,arm),12).rotation.z=s*.09
   detail(box(.048,.01,.023,trim,0,.022,-.12,ankle),9)
   detail(box(.022,.19,.026,trim,s*.099,-.142,.028,thigh),14)
  }
 }
 if(chief){
 body.name='match-referee'
 root.name='physique';head.name='head';crown.name='hair'
 // Follow the chin and sideburns with tapered, overlapping tufts.
 const facial=(group,x,y,z,w,h,d,tilt=0)=>{
 const o=detail(oval(head,hairMat,x,y,z,w,h,d),8);o.rotation.z=tilt;group.push(o)
 }
 for(const side of [-1,1]){
 facial(jaw,side*.096,-.049,-.021,.009,.047,.019,side*.13)
 facial(jaw,side*.081,-.084,-.045,.012,.045,.021,-side*.34)
 facial(jaw,side*.058,-.107,-.067,.019,.036,.024,-side*.65)
 facial(stache,side*.019,-.061,-.109,.022,.0065,.005,-side*.14)
 facial(stache,side*.038,-.073,-.102,.006,.017,.007,side*.26)
 detail(oval(head,white,side*.042-.002,.001,-.118,.002,.002,.0015),5)
 detail(oval(head,headset,side*.127,-.01,.007,.022,.039,.032),10)
 }
 facial(jaw,0,-.119,-.085,.055,.023,.026)
 facial(jaw,0,-.101,-.095,.043,.013,.014)
 for(let i=-2;i<=2;i++)facial(sweep,i*.033,.13-i*.004-.005*i*i,-.039,.042,.038,.078,-.54)
 const names=new Map([[iris,"iris"],[accent,"accent"],[skin,'skin'],[hairMat,'hair'],[watch,'watch'],[boots,'boots'],[headset,'headset'],[metal,'whistle'],[outfit,'uniform'],[pants,'shorts'],[sock,'socks'],[badge,'insignia']])
 for(const {elbow,arm,s} of limbs){
 // Flexible piping rides the arm joint on both kits.
 detail(oval(arm,accent,s*.046,.028,0,.012,.012,.049),13)
 detail(cut(arm,accent,0,1.1,.075,-.154,.075,-.145),14)
 detail(box(.024,.028,.044,watch,s*.046,-.227,-.019,elbow),9)
 detail(box(.016,.008,.031,white,s*.053,-.225,-.026,elbow),7)

 sleeves.push(oval(arm,outfit,0,-.196,0,.062,.151,.063),oval(elbow,outfit,0,-.096,0,.055,.143,.055))
 }
 for(let i=-2;i<=2;i++)tuft.push(oval(head,hairMat,i*.034,.126-.007*i*i,-.034,.037,.047,.071))
 box(.052,.023,.017,metal,.095,.42,-.144,torso)
 box(.018,.047,.014,metal,.085,.397,-.144,torso)
 box(.044,.043,.006,badge,-.092,.419,-.149,torso)
 box(.026,.026,.006,badge,-.092,.401,-.149,torso).rotation.z=.785
 const crest=paint(128,128,()=>{})
 patch=mesh(new T.PlaneGeometry(.078,.083),new T.MeshBasicMaterial({map:crest,transparent:true,depthWrite:false}),-.092,.417,-.157,torso)
 patch.rotation.y=Math.PI;patch.name='referee-patch'
 for(const s of [-1,1])detail(box(.068,.008,.014,accent,s*.091,.467,-.126,torso),10)
 detail(oval(torso,metal,.085,.379,-.147,.018,.018,.01),9)
 detail(oval(torso,ink,.085,.379,-.157,.007,.007,.002),9)

 body.traverse(o=>{if(names.has(o.material))o.userData.part=names.get(o.material)})
 for(const o of sleeves)o.name='sleeve'
 for(const o of [...jaw,...stache])o.name='beard'
 for(const o of sweep)o.name='swept'
 ribbon=box(.115,.015,.019,ink.clone(),0,-.46,0,limbs[1].elbow)
 }
 let rosterMap=null,emblem,lastEmblem
 if(!ref){
 const texture=paint(96,96,()=>{})
 emblem=detail(mesh(new T.PlaneGeometry(.069,.078),new T.MeshBasicMaterial({map:texture,depthWrite:false,transparent:true}),-.092,.418,-.151,torso),13)
 emblem.rotation.y=Math.PI;emblem.name='ClubShield'
 }
 const standard=!ref?playerLook({},0,team,n):null
 function stylePlayer(k){
  if(!k||ref)return
  body.userData.shirt=k.number
  const crest=k.i*4+k.club
  if(crest!==lastEmblem){
   lastEmblem=crest
   const map=emblem.material.map
   stamp(map.image,crest%3,Math.min(7,Math.floor(crest/8)));map.needsUpdate=true
  }
  const dark=k.jersey===7||k.jersey===6
  shirt.color.set(strips[k.jersey]);pants.color.set(strips[k.trunks]);sock.color.set(strips[k.stockings])
  trim.color.set(dark?0x11264a:0xfff7df);piping.color.copy(shirt.color).multiplyScalar(.42)
  iris.color.set(eyes[k.eyes]);hairMat.color.set([0x271810,0x100f0d,0x855330][k.hair])
  skin.color.set([0xda946c,0xb9714c,0x82462d,0x603528,0xf4c298][k.skin])
  boots.color.set([0x101625,0xf6f8f9,0x1cc8b3,0xdbab42,0xf8474c][k.boots])
  body.scale.y=k.height/181
  root.scale.x=[1,.91,1.115][k.body];root.scale.z=[1,.93,1.07][k.body]
  head.scale.set([1,.95,1.082][k.face],k.face===1?1.075:1,1)
  nose.scale.x=[.016,.013,.021][k.face]
  crown.scale.y=k.cut===1?.68:k.cut===2?1.07:1
  brows.forEach((b,i)=>{b.rotation.z=(i?1:-1)*[.1,.28,.035][k.brow];b.scale.y=k.brow===2?.009:.006})
  jaw.forEach(o=>o.visible=k.beard===1||k.beard===2)
  stache.forEach(o=>o.visible=k.beard>=2)
  tuft.forEach((o,i)=>{o.visible=k.cut>=2;o.rotation.z=k.cut===3?-.57:0;o.scale.y=k.cut===3?.038:.043+(i%2)*.008})
  pinstripes.forEach(o=>o.visible=k.pattern===1);hoops.forEach(o=>o.visible=k.pattern===2)
  if(number!==k.number||darkDigits!==dark){number=k.number;darkDigits=dark;redraw()}
 }
 if(!ref)stylePlayer(standard)
 const bones=[]
 body.traverse(o=>{if(o.isBone){if(!o.name)o.name='Joint'+bones.length;bones.push(o)}})
 root.name='Pelvis';torso.name='Spine';head.name='Head'
 for(const limb of limbs)for(const key of ['arm','elbow','thigh','knee','ankle'])limb[key].name=key+(limb.s<0?'_L':'_R')
 body.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(bones)
 body.userData.model=chief?'RC • Match Official':ref?'RC • Crew':'RC • Field Athlete'

 const animate=controller({ref,chief,n,body,root,torso,head,limbs,cast,ground,card,ribbon,board,boardMap,fabric})
 return {body,skeleton,stylePlayer,register(list,num){
  rosterMap=list?new Map(list.map(k=>[k.number,k])):null
  stylePlayer(rosterMap?.get(num)||standard)
 },hand:limbs[1].elbow,dress(kit,weather=0){
 tiles.forEach((tile,i)=>tile.material.color.set((kit.flag?[0xff3333,0xffeb45]:[0xff7022,0xfff900])[+(i===1||i===2)]))
 if(!outfit)return
 pinstripes.forEach(o=>o.visible=kit.pattern===1);hoops.forEach(o=>o.visible=kit.pattern===2)
 iris.color.set(eyes[kit.eyes]||eyes[0]);accent.color.set(accents[kit.accent]||accents[0])
 const stampId=(kit.crest||0)+'/'+(kit.rank||0)
 if(stampId!==stampKey){
 stampKey=stampId;stamp(patch.material.map.image,kit.crest,kit.rank);patch.material.map.needsUpdate=true
 }
 skin.color.set([0xda946c,0xb9714c,0x82462d,0x603528,0xf4c298][kit.skin]??0xda946c)
 // Scale above the ground pivot so changing stature never lifts the studs.
 body.scale.y=(kit.height||181)/181
 root.scale.x=[1,.92,1.1][kit.body]||1
 root.scale.z=[1,.94,1.045][kit.body]||1
 nose.scale.x=[.016,.013,.021][kit.face]||.016
 for(let i=0;i<2;i++){
 const o=brows[i]
 o.rotation.z=(i?1:-1)*([.11,.29,0][kit.brow]??.11)
 o.scale.y=kit.brow===2?.009:.006
 }
 jaw.forEach(o=>o.visible=kit.beard===1||kit.beard===2)
 stache.forEach(o=>o.visible=kit.beard===2||kit.beard===3)
 sweep.forEach(o=>o.visible=kit.cut===3)

 head.scale.set([1,.92,1.09][kit.face]||1,kit.face===1?1.07:1,1)
 crown.scale.y=kit.cut===1?.74:1
 tuft.forEach(o=>o.visible=kit.cut===2)
 const tone=[0x101625,0x193968,0x414958]
 pants.color.set(tone[kit.shorts]||tone[0]);sock.color.set(tone[kit.socks]||tone[0])
 boots.color.set([0x101625,0xf6f8f9,0x1cc8b3,0xdbab42,0xf8474c][kit.boots]||tone[0])
 watch.color.set([0x101625,0x8eafc7,0xdf9736,0x24dccc][kit.watch]||tone[0])
 metal.color.set([0x101625,0xc6d6dd,0xcb3826,0xfdc13f][kit.whistle]||tone[0])
 headset.color.set(kit.audio?0x799ab4:0x101625)
 badge.color.set([0x0f4978,0x99bada,0xeab953][Math.min(2,kit.rank||0)])
 ribbon.userData.stripe=kit.cards===1
 sleeves.forEach(o=>o.visible=kit.layer===2||!kit.layer&&[2,3,6,7].includes(weather))
 outfit.color.set([0xffca09,0x24dfca,0xfa713d,0xc497ff,0xff487f][kit.color]||0xffca09)
 hairMat.color.set([0x271810,0x100f0d,0x855330][kit.hair]||0x271810)
 if(number!==kit.number){number=kit.number;redraw()}
 },pose(dt,p){
 if(!ref&&p.n&&p.n!==number){
 const profile=rosterMap?.get(p.n)
 if(profile)stylePlayer(profile)
 else{number=p.n;redraw()}
 }
 animate(dt,p,number)
 }}
}
// A continuous panel map projected from the twelve icosahedral directions.
const panels=paint(512,256,(ctx,w,h)=>{
 const phi=(1+Math.sqrt(5))/2,norm=Math.hypot(1,phi),dirs=[]
 for(let i of [-1,1])for(let j of [-1,1])dirs.push([0,i,j*phi],[i,j*phi,0],[j*phi,0,i])
 const image=ctx.createImageData(w,h)
 for(let j=0;j<h;j++){
 const a=j*Math.PI/h,y=Math.cos(a),r=Math.sin(a)
 for(let i=0;i<w;i++){
 const u=i*Math.PI*2/w,x=r*Math.cos(u),z=r*Math.sin(u)
 let hi=-2,mid=-2,lo=-2
 for(let k=0;k<12;k++){
 const v=dirs[k],q=(x*v[0]+y*v[1]+z*v[2])/norm
 if(q>hi){lo=mid;mid=hi;hi=q}else if(q>mid){lo=mid;mid=q}else if(q>lo)lo=q
 }
 const edge=hi-mid,ink=edge>.352,gap=Math.abs(edge-.352)<.012||!ink&&mid-lo<.009
 const pos=(j*w+i)*4
 const c=gap?120:ink?17:edge>.29?224:250
 image.data[pos]=c;image.data[pos+1]=ink?31:c;image.data[pos+2]=ink?53:c;image.data[pos+3]=255
 }
 }
 ctx.putImageData(image,0,0)
})
export let football=mesh(new T.SphereGeometry(.126,28,18),new T.MeshStandardMaterial({map:panels,roughness:.51}))
export let ballShade=shadow(scene,.74,.74)

// Share geometry submissions across visible skeletons; keep labels and flags separate.
export function actorBatches(models){
 const cloth=new T.MeshStandardMaterial({roughness:.84,metalness:0,normalMap:clothNormal,normalScale:new T.Vector2(.32,.32)})
 const natural=new T.MeshStandardMaterial({roughness:.74,metalness:0})
 const sets=new Map(),cube=new T.BoxGeometry(),lit=new T.MeshLambertMaterial({color:0xffffff})
 for(const {body} of models){
 body.traverse(o=>{
 if(!o.isMesh||o.material!==shade&&(!o.material.isMeshLambertMaterial||o.material.map))return
 let g=o.geometry
 if(g.type==='BoxGeometry'){
 let {width,height,depth}=g.parameters
 g=cube;o.scale.set(width,height,depth)
 }
 if(!g.boundingSphere)g.computeBoundingSphere()
 const radius=g.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)
 let group=sets.get(g)
 if(!group){group=[];sets.set(g,group)}
 group.push({o,body,radius});o.layers.set(1)
 })
 body.matrixWorldAutoUpdate=false
 }
 // Only upload the populated prefix of each dynamic instance buffer.
 function upload(attribute,count){
  attribute.clearUpdateRanges()
  if(count<attribute.count)attribute.addUpdateRange(0,count*attribute.itemSize)
  attribute.needsUpdate=true
 }
 const shadowRanges=[0,12,28,200],draws=[]
 sets.forEach((pieces,g)=>{
 let batch=new T.InstancedMesh(g,g===geo.shadow?shade:g.userData.cloth?cloth:g.userData.lod?natural:lit,pieces.length)
 batch.frustumCulled=false;batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(batch)
 let far
 if(g.userData.lod||g===geo.ball||g.type==='LatheGeometry'){
 const small=g.userData.lod|| (g===geo.ball?new T.SphereGeometry(1,6,4):new T.LatheGeometry(g.parameters.points,7))
 far=new T.InstancedMesh(small,lit,pieces.length)
 far.frustumCulled=false;far.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(far)
 }
 draws.push({pieces,batch,far})
 })
 return quality=>{
 for(let {body,skeleton,selectDetail} of models)if(body.visible){
 selectDetail?.(quality)
 body.matrixWorldAutoUpdate=true;body.updateMatrixWorld(true);body.matrixWorldAutoUpdate=false
 if(body.userData.range<5)skeleton.update()
 }
 const limit=quality===1?11:quality===2?17:26
 for(let {pieces,batch,far} of draws){
 let j=0,k=0
 const flat=batch.material===shade,shadowLimit=shadowRanges[scene.userData.shadows65||3]
 for(const part of pieces){
 const {o,body,radius}=part
 if(!body.visible||!o.visible||flat&&body.userData.range>shadowLimit)continue
 const r=body.userData.range
 if(o.userData.near&&r>o.userData.near*(.73+.15*quality)||radius<.06&&r>limit)continue
 if(far&&r>limit){
 far.setMatrixAt(k,o.matrixWorld);far.setColorAt(k++,o.material.color)
 }else{
 batch.setMatrixAt(j,o.matrixWorld);if(!flat)batch.setColorAt(j,o.material.color);j++
 }
 }
 batch.count=j
 if(j){upload(batch.instanceMatrix,j);if(!flat)upload(batch.instanceColor,j)}
 if(far){far.count=k;if(k){upload(far.instanceMatrix,k);upload(far.instanceColor,k)}}
 }
 }
}
