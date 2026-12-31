import * as T from './vendor/three.module.min.js'
import {scene,camera} from './stadium.js'
import {contactName} from './contact.js'
import {lang} from './reviewStation.js'
const trail=new T.InstancedMesh(new T.BoxGeometry(.046,.093,.026),new T.MeshBasicMaterial({color:0x9cc54d}),18)
const dot=new T.Mesh(new T.RingGeometry(.143,.164,40),new T.MeshBasicMaterial({color:0xffd452,depthTest:false,transparent:true}))
dot.renderOrder=99;trail.frustumCulled=false
dot.visible=trail.visible=false;scene.add(dot,trail)
const part=new T.Object3D(),eye=new T.Vector3(),aim=new T.Vector3(),base=new T.Vector3(),quat=new T.Quaternion()
let mix=0,focus
export function describe(h){
 const kind=contactName(h.kind)
 return kind+' • '+({shirt:lang('القميص','Shirt'),shin:lang('الساق','Shin'),body:lang('الكتف','Shoulder'),ball:lang('الكرة','Ball')})[h.first]
}
export function contactView(m,film,shot,dt,cinema,quality){
 const h=shot?film.hit:m.lastDuel,time=shot?shot.time:m.time
 const age=h?time-h.time:10
 trail.visible=!!h&&age>=0&&age<.58&&['slide','poke'].includes(h.kind)&&(!!shot||m.mode==='live')
 dot.visible=false
 if(trail.visible){
 trail.count=quality===1?6:18
 for(let i=0;i<trail.count;i++){
 const u=age*(.67+i%5*.13)
 part.position.set(h.point.x+Math.sin(i*31)*u*1.47,.055+Math.max(0,u*(1.1+i%6*.39-5.3*u)),h.point.z+Math.cos(i*11)*u*1.4)
 part.rotation.set(i+age*11,i,age*17);part.scale.setScalar((1-age/.58)*(h.kind==='slide'?1:.55));part.updateMatrix();trail.setMatrixAt(i,part.matrix)
 }
 trail.instanceMatrix.needsUpdate=true
 }
 if(shot&&h){
 mix=0
 const a=shot.all[h.i],p=shot.all[h.j],key=film.clip[film.mark].all
 const f=key[h.i],o=key[h.j],rad=Math.atan2(o.x-f.x,o.z-f.z)+[.43,0,1.57,3.58][film.angle]
 const x=(a.x+p.x)*.5,z=(a.z+p.z)*.5,d=Math.min(9,3.05+.46*Math.hypot(a.x-p.x,a.z-p.z))
 const top=film.angle===1
 camera.position.set(x+(top?.1:Math.sin(rad)*d),top?d+1.8:1.55,z+(top?.25:Math.cos(rad)*d))
 camera.lookAt(x,h.kind==='header'?1.28:.84,z)
 document.getElementById('angle').textContent=[lang('أمامية','Front'),lang('علوية','Overhead'),lang('جانبية','Side'),lang('خلفية','Rear')][film.angle]
 if(Math.abs(age)<.095){
 dot.visible=true;dot.position.copy(h.point);dot.quaternion.copy(camera.quaternion)
 }
 return
 }
 if(!cinema||m.mode!=='live'){mix=0;focus=null;return}
 const q=m.press
 const air=m.flight?.air&&m.flight.span-m.flight.age<.56
 const group=q?[q.a,q.p]:air?[m.flight.air,m.flight.target]:age<.92?[m.players[h.i],m.players[h.j]]:null
 if(group){
 const [a,p]=group
 const x=(a.x+p.x)/2,z=(a.z+p.z)/2
 if(!focus||focus.a!==a){
 const dx=a.x-p.x,dz=a.z-p.z,r=Math.hypot(dx,dz)||1
 let ux=dz/r,uz=-dx/r
 if(ux*(m.ref.x-x)+uz*(m.ref.z-z)<0){ux=-ux;uz=-uz}
 focus={a,ux,uz}
 }
 const {ux,uz}=focus
 const d=camera.aspect<1?6:4.6
 eye.set(x+ux*d,1.83,z+uz*d);aim.set(x,air||h?.kind==='header'&&age<.6?1.16:.78,z)
 }
 mix+=((group?1:0)-mix)*(1-Math.exp(-dt*(group?11:6)))
 if(mix<.005||!focus)return
 base.copy(camera.position);quat.copy(camera.quaternion)
 camera.position.copy(eye);camera.lookAt(aim)
 camera.position.lerp(base,1-mix);camera.quaternion.slerp(quat,1-mix)
 if(m.shake65!==false&&age>=0&&age<.18&&h.speed>4)camera.position.y+=.019*Math.sin(age*84)*(1-age/.18)
}
