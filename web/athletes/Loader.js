import {official} from './Official.js'
import * as T from '../vendor/three.module.min.js'
import {mesh,scene,paint} from '../stadium.js'
import {playerLook,strips} from '../competitions.js'
import {stamp,eyes,accents} from '../insignia61.js'
import {rig} from './Skeleton.js'
import {footballer} from './Footballer.js'
import {controller} from './Motion.js'

let cloth
const dark=0x101625,light=0xf7f8ff
const styles=[dark,0x193968,0x414958]
function colors(k,ref,wet){
 const jersey=ref?[0xffde12,0x24dfca,0xfa713d,0xc497ff,0xff487f][k.color]||0xffde12:strips[k.jersey]
 return {
  ref,jersey,keeper:!ref&&k.slot===1,long:ref&&(k.layer===2||!k.layer&&wet),
  trim:ref?accents[k.accent]||dark:[6,7].includes(k.jersey)?dark:light,
  shorts:ref?styles[k.shorts]||dark:strips[k.trunks],sock:ref?styles[k.socks]||dark:strips[k.stockings],
  boots:[dark,light,0x1cc8b3,0xdbab42,0xf8474c][k.boots]||dark,
  skin:[0xda946c,0xb9714c,0x82462d,0x603528,0xf4c298][k.skin]||0xda946c,
  hair:[0x271810,0x100f0d,0x855330][k.hair]||0x271810,iris:eyes[k.eyes]||eyes[0],
  seed:ref?301:(k.i*4+k.club)*19+k.slot
 }
}
export function dressedHuman(team,n,shadow,normal){
 const ref=team===2,build=ref?official:footballer,body=new T.Group();scene.add(body)
 body.name=ref?'match-referee':'footballer-'+team+'-'+n
 const R=rig(body),{root,torso,limbs,skeleton}=R
 const cast=shadow(body,2.65,1.24),ground=shadow(body,1.27,.82)
 cast.position.set(.23,.018,-.14)
 // Keep full resolution for the official in close-ups. The smaller printed
 // squad labels retain the same UV area and avoid 22 full-size canvas pairs.
 const res=ref?256:128
 const tag=paint(res,res,()=>{}),shield=paint(res/2,res/2,()=>{})
 function decal(image,w,h,x,y,z,parent){
  const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:image,transparent:true,depthWrite:false}),x,y,z,parent)
  if(z<0)o.rotation.y=Math.PI
  return o
 }
 const nameplate=decal(tag,.296,.287,0,.363,.139,torso)
 nameplate.name='Back print'
 const crest=decal(shield,ref?.084:.073,ref?.093:.079,-.092,.428,-.145,torso)
 crest.rotation.y=Math.PI+.27
 crest.name=ref?'referee-patch':'ClubShield'
 const card=ref?mesh(new T.PlaneGeometry(.12,.183),new T.MeshStandardMaterial({color:0xffc700,side:T.DoubleSide}),0,-.412,-.016,limbs[1].elbow):null
 const ribbon=ref?mesh(new T.PlaneGeometry(.12,.015),new T.MeshBasicMaterial({color:dark,side:T.DoubleSide}),0,-.46,-.018,limbs[1].elbow):null
 if(card)card.visible=ribbon.visible=false
 const animate=controller({...R,ref,chief:ref,n,body,cast,ground,card,ribbon})
 const base=ref?{number:1}:playerLook({},0,team,n)
 let number,roster,appearance,palette,signature,low,high,avatar
 function print(){
  const c=tag.image.getContext('2d')
  c.setTransform(res/256,0,0,res/256,0,0)
  c.clearRect(0,0,256,256);c.textAlign='center'
  c.fillStyle=ref||palette.trim===dark?'#091531':'white'
  if(ref){
   c.font='900 52px Arial';c.fillText(MableI18n.t('referee'),128,80,244)
   c.fillRect(40,98,176,7)
  }
  c.font=ref?'bold 85px Arial':'900 184px Arial';c.fillText(number,128,ref?203:199,242)
  tag.needsUpdate=true
 }
 function apply(k,weather){
  const wet=[2,3,6,7].includes(weather)
  const key=JSON.stringify([k,wet])
  if(signature===key&&number===k.number)return
  signature=key;appearance=k;palette=colors(k,ref,wet)
  number=k.number||n;body.userData.shirt=number
  const id=ref?0:k.i*4+k.club
  stamp(shield.image,ref?k.crest||0:id%3,ref?k.rank||0:Math.min(7,Math.floor(id/8)));shield.needsUpdate=true
  if(ribbon)ribbon.userData.stripe=k.cards===1
  print()
  const next=build(R,k,palette,false)
  if(!avatar){
   cloth??=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,metalness:0,normalMap:normal,normalScale:new T.Vector2(.18,.18)})
   avatar=new T.SkinnedMesh(next,cloth)
   avatar.name=ref?'RC3D • Official':'RC3D • Athlete '+team+'-'+n
   avatar.frustumCulled=false
   body.add(avatar);avatar.bind(skeleton)
  }else{
   avatar.geometry=next;low.dispose();high?.dispose();high=null
  }
  low=next
  body.userData.model=avatar.name
  body.scale.y=(k.height||181)/181
  root.scale.x=[1,.925,1.105][k.body]||1
  root.scale.z=[1,.94,1.067][k.body]||1
 }
 apply(base,0)
 if(ref)MableI18n.onChange(print)
 return {body,skeleton,hand:limbs[1].elbow,
  stylePlayer(k){if(!ref&&k)apply(k,0)},
  register(list,num){
   if(ref)return
   roster=list?new Map(list.map(k=>[k.number,k])):null
   apply(roster?.get(num)||base,0)
  },
  dress(k,weather){if(ref)apply(k,weather)},
  selectDetail(q){
   const distance=body.userData.range||0
   const close=distance<([0,6,11,17][q]||11)+(avatar.geometry===high?1:0)
   if(close&&!high)high=build(R,appearance,palette,true)
   avatar.geometry=close?high:low
   crest.visible=distance<20
  },
  pose(dt,p){
   if(!ref&&p.n&&number!==p.n){
    const style=roster?.get(p.n)
    if(style)apply(style,0)
    else{number=p.n;print()}
   }
   animate(dt,p,number)
  }
 }
}
