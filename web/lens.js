import * as T from './vendor/three.module.min.js'
import {camera} from './stadium.js'
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export class Lens{
 constructor(){this.mode='follow';this.age=0;this.aim=new T.Vector3();this.pos=new T.Vector3();this.frozen=false}
 switch(mode){this.age=0;this.mode=mode;this.first=true}
 show(m,dt){
 this.age+=dt
 const b=m.ball,r=m.ref,focus=m.target||m.event?.offender||m.owner
 let mode=this.mode,k=camera.aspect<.85?1.5:1
 if(mode==='follow')return
 if(['wide','net','top','ball','close'].includes(mode)){
 const d=m.dir,side=this.side??=d,x=b.x,z=b.z
 let v
 if(mode==='wide')v=[38,24*k,clamp(z*.65,-38,38),x*.62,0,z]
 if(mode==='top')v=[x*.65,37*k,z*.7+3,x*.65,0,z*.7]
 if(mode==='net')v=[clamp(x*.24,-7,7),9*k,side*60,x*.68,1,z]
 if(mode==='ball')v=[x+5*k,5.4*k,z-d*8,x,b.y,z]
 if(mode==='close'){
 const a=Math.atan2(b.x-r.x,r.z-b.z)
 v=[r.x-3.45*Math.sin(a),1.78,r.z+3.45*Math.cos(a),r.x+.8*Math.sin(a),1,r.z-.8*Math.cos(a)]
 }
 const a=this.first?1:1-Math.exp(-dt*(mode==='ball'?10:6))
 this.pos.lerp({x:v[0],y:v[1],z:v[2]},a);this.aim.lerp({x:v[3],y:v[4],z:v[5]},a)
 camera.position.copy(this.pos);camera.lookAt(this.aim);this.first=false;return
 }
 let x=focus.x,z=focus.z
 if(mode==='tv'){
 x=b.x*.77+r.x*.23;z=b.z*.77+r.z*.23
 const tx=clamp(x+23*k,-9,36.8),h=Math.max(11,Math.min(21,(tx-x)*.7))
 const a=this.first?1:1-Math.exp(-4.2*dt)
 this.pos.lerp(new T.Vector3(tx,h,z+5),a);this.aim.lerp(new T.Vector3(x,0,z),a)
 camera.position.copy(this.pos);camera.lookAt(this.aim)
 }else if(mode==='crewCam'){
 let who=m.all[23+this.member]
 if(!who)return
 let side=Math.sign(who.x)
 camera.position.set(who.x-side*5*k,2.1,who.z+1.9*k);camera.lookAt(who.x,1.1,who.z)
 }else if(mode==='cardCam'){
 let a=r.yaw+.47
 camera.position.set(r.x-3.5*k*Math.sin(a),1.55,r.z-3.5*k*Math.cos(a));camera.lookAt(r.x,1.21,r.z)
 }else if(mode==='goalCam'){
 let side=Math.sign(b.z)
 camera.position.set(8*k,3.5,side*48);camera.lookAt(b.x,.94,side*52)
 }else{
 let side=x>0?-1:1
 camera.position.set(x+side*4.6*k,2.34,z+3.3*k);camera.lookAt(x,.86,z)
 }
 this.first=false
 }
}
