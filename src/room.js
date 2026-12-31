import * as T from './vendor/three.module.min.js'
import {mesh,box,paint,scene,camera} from './stadium.js'
const group=new T.Group();scene.add(group);group.position.x=200;group.visible=false
const stage=new T.Group();scene.add(stage);stage.visible=false
const tunnel=new T.Group();scene.add(tunnel);tunnel.visible=false
const forecourt=new T.Group();scene.add(forecourt);forecourt.visible=false;forecourt.position.x=340
let bag,built=false,booth
function portraitBay(){
 if(booth)return
 booth=new T.Group();group.add(booth)
 const fabric=paint(512,512,c=>{
 const g=c.createRadialGradient(256,250,16,256,250,311)
 g.addColorStop(0,'#385982');g.addColorStop(.58,'#162f51');g.addColorStop(1,'#061224')
 c.fillStyle=g;c.fillRect(0,0,512,512)
 c.fillStyle='#02091c30'
 for(let i=-512;i<512;i+=12){
 c.beginPath();c.moveTo(i,0);c.lineTo(i+2,0);c.lineTo(i+514,512);c.lineTo(i+512,512);c.fill()
 }
 })
 rect(2.65,3.52,.06,fabric,0,1.76,-1.23,booth)
 for(const s of [-1,1]){
 rect(.08,3.4,.07,0x07111e,s*1.23,1.7,-1.16,booth)
 rect(.012,3.36,.02,0x42c6ff,s*1.2,1.68,-1.115,booth)
 rect(.027,2.45,.025,0xb7e6ff,s*1.265,1.47,-1.115,booth)
 for(let k=0;k<4;k++)rect(.18,.033,.025,k===0?0x63e6ff:0x45668c,s*1.02,.84+.08*k,-1.186,booth).rotation.z=-s*.48
 }
 for(const [a,b,col] of [[0,.91,0x13243a],[.9,.924,0x36afff],[.83,.836,0x7298bc]]){
 const ring=mesh(new T.RingGeometry(a,b,80),col,0,a?.009:.004,-.15,booth)
 ring.rotation.x=-Math.PI/2
 }
 const lamp=new T.PointLight(0xe9f5ff,2.15,5,2);lamp.position.set(-1.2,2.2,1.6);booth.add(lamp)
}
function arrival(){
 if(forecourt.children.length)return
 const r=(...a)=>rect(...a,forecourt)
 r(55,.1,44,0x353e4c,0,-.05,0)
 r(48,12,.7,0x122439,0,6,-7)
 for(let i=-10;i<=10;i++){
 r(1.86,4,.1,0x335273,2*i,5.8,-6.58)
 r(.11,9,.23,0xbbc2b9,2*i-1,4.5,-6.43)
 r(.13,.012,1.4,0xb5ae90,i*2,.009,6)
 }
 r(8,3.6,.2,0x030914,0,1.8,-6.38)
 r(12,.14,2,0x77ccff,0,3.65,-5.6)
 sign('مدخل الفرق والحكام',7,1.45,0,4.57,-6.1,forecourt)
 for(const s of [-1,1]){
 const x=s*5.8,tone=s>0?0xb12337:0x174795
 r(3,2.96,11,tone,x,1.98,2)
 r(2.96,1.35,10.98,0x152139,x,2.53,2.12)
 r(3.03,1.28,9.7,0x071324,x,2.53,2)
 r(3.04,.12,10.9,0x218fff,x,1.63,2)
 r(2.93,.17,10.9,0xc7d6de,x,3.5,2)
 for(let j=-2;j<=2;j++)r(3.06,1.3,.07,cloth,x,2.5,j*1.7+2)
 for(const z of [-1,5.6]){
 for(const [rad,col] of [[.57,0x080e18],[.32,0xaabac4],[.16,cloth]])mesh(new T.CylinderGeometry(rad,rad,.16,20),col,x-s*(1.51-rad*.08),.57,z,forecourt).rotation.z=Math.PI/2
 }
 r(.9,.19,.1,0xfbf9c3,x-s*.8,1,7.5)
 r(.06,.08,8,0xb9c8ce,s*3.62,1,0)
 for(let j=0;j<10;j++){
 r(.05,1,.05,0xc9d0dc,s*3.62,.5,4-j*.83)
 const xx=3.97*s,z=3.9-.79*j
 r(.36,.8,.26,cloth,xx,.4,z)
 r(.4,.66,.36,j%3?tone:0xf2bf40,xx,1.1,z)
 mesh(new T.SphereGeometry(.16,9,8),0xc38b60,xx,1.57,z,forecourt)
 }
 }
}

const rect=(w,h,d,m,x,y,z,p=group)=>box(w,h,d,m,x,y,z,p)
const lamp=0xe6f4ff,edge=0x4c9ad5,cloth=0x121c31
const finish=(c1,c2)=>new T.MeshLambertMaterial({map:paint(256,256,c=>{
 c.fillStyle=c1;c.fillRect(0,0,256,256)
 for(let j=0;j<1700;j++){c.fillStyle=c2;c.fillRect(Math.random()*256,Math.random()*256,1,Math.random()*96)}
})})
function sign(text,w,h,x,y,z,p=group){
 const map=paint(512,128,c=>{c.fillStyle='#091428';c.fillRect(0,0,512,128);c.fillStyle='#f8d787';c.textAlign='center';c.font='bold 60px Arial';c.fillText(text,256,85,470)})
 return mesh(new T.PlaneGeometry(w,h),map,x,y,z,p)
}
function build(){
 if(built)return
 built=true
 bag=rect(.6,.31,.34,cloth,.63,.16,.02)
 rect(.24,.07,.12,cloth,.63,.345,.02);rect(.61,.038,.35,edge,.63,.234,.02)
 const oak=finish('#89583a','#c5966c33'),wall=finish('#273448','#58728b13'),dark=finish('#111729','#59778815')
 const tiles=paint(512,512,c=>{c.fillStyle='#454e61';c.fillRect(0,0,512,512);c.strokeStyle='#303949';c.lineWidth=4;c.strokeRect(0,0,512,512);for(let i=0;i<15000;i++){c.fillStyle='#9aafc622';c.fillRect(Math.random()*512,Math.random()*512,2,2)}},10,9)
 rect(12,.1,10,tiles,0,-.05,0);rect(12,.1,10,dark,0,3.7,0)
 rect(12,4,.2,wall,0,1.8,-4.2)
 for(let s of [-1,1]){
 rect(.2,4,10,wall,s*5.5,1.8,0)
 rect(11,.05,.14,lamp,0,3.62,s*1.65)
 for(let j=0;j<3;j++){
 const x=s*(2+j*1.26)
 rect(1.25,2.87,.76,oak,x,1.44,-3.68)
 rect(1.12,2.13,.05,dark,x,1.52,-3.275)
 rect(1.15,.034,.045,lamp,x,2.52,-3.22)
 rect(1.19,.12,.82,oak,x,.46,-2.96)
 rect(1.05,.08,.53,cloth,x,.55,-2.9)
 rect(.82,.025,.03,edge,x,2.35,-3.09)
 const shirt=new T.MeshLambertMaterial({color:[0xffc20b,0x26ceae,0xe67439][j]})
 rect(.51,.72,.075,shirt,x,1.74,-3.08)
 for(let k of [-1,1]){
 let sleeve=rect(.19,.3,.074,shirt,x+k*.304,1.946,-3.08);sleeve.rotation.z=k*.51
 rect(.15,.105,.32,cloth,x+k*.105,.72,-2.95);rect(.15,.03,.33,0xe8e7e4,x+k*.105,.66,-2.95)
 }
 rect(.192,.06,.09,cloth,x,2.1,-3.06)
 sign('0'+(j+(s===1?4:1)),.43,.17,x,2.726,-3.28)
 }
 }
 rect(10.8,.085,.1,edge,0,3.1,-4)
 const mirror=paint(512,256,c=>{
 let g=c.createLinearGradient(0,0,512,256);g.addColorStop(0,'#20354b');g.addColorStop(.55,'#9cb3c8');g.addColorStop(1,'#28324a');c.fillStyle=g;c.fillRect(0,0,512,256);c.fillStyle='#ffffff30';c.transform(1,0,-.55,1,0,0);c.fillRect(260,0,42,256);c.fillRect(315,0,10,256)})
 for(let s of [-1,1]){
 rect(.09,2.1,2,edge,s*5.33,1.58,-.7);rect(.11,2.01,1.93,mirror,s*5.3,1.58,-.7)
 rect(1.1,.12,3.5,oak,s*4.5,.47,1)
 for(let z of [-.35,2.35])rect(.89,.44,.1,dark,s*4.5,.22,z)
 }
 const tactics=paint(512,320,c=>{c.fillStyle='#08394c';c.fillRect(0,0,512,320);c.strokeStyle='#8bbfc6';c.lineWidth=3;c.strokeRect(15,15,482,290);c.strokeRect(15,15,241,290);c.beginPath();c.arc(256,160,48,0,7);c.stroke();for(let j=0;j<22;j++){c.fillStyle=j%2?'#e14a4c':'#ffcf53';c.beginPath();c.arc(41+(j%6)*84,45+(j%4)*74,9,0,7);c.fill()}})
 rect(2.58,1.55,.2,dark,0,1.88,-3.89);rect(2.46,1.44,.21,tactics,0,1.88,-3.87)
 sign('REFEREE   /   3D',2.4,.42,0,2.82,-3.92)
 rect(2.55,.1,1.05,oak,0,.84,-1.9)
 for(let s of [-1,1])rect(.095,.81,.81,dark,s*.95,.41,-1.9)
 for(let i=0;i<2;i++)rect(.215,.025,.32,i?0xfa3b25:0xffda09,-.76+i*.24,.91,-1.76)
 rect(.18,.036,.43,cloth,.16,.91,-1.79)
 mesh(new T.CylinderGeometry(.113,.113,.058,24),edge,.16,.96,-1.79,group)
 mesh(new T.CylinderGeometry(.09,.09,.058,24),cloth,.16,.968,-1.79,group)
 mesh(new T.CylinderGeometry(.092,.092,.114,18),0xc2cdd1,.64,.945,-1.76,group)
 rect(.18,.074,.11,0xc2cdd1,.78,.945,-1.76)
 rect(.13,.38,.14,cloth,.95,1.1,-2.14);rect(.022,.24,.022,cloth,.98,1.36,-2.14)
 for(let s of [-1,1]){
 rect(12,3.8,.15,wall,38,1.9,s*3.35,tunnel);rect(12,.1,.12,edge,38,1.2,s*3.24,tunnel)
 }
 rect(12,.15,6.8,dark,38,3.8,0,tunnel);rect(12,.05,6.5,dark,38,.026,0,tunnel)
 for(let j=0;j<5;j++)rect(.12,.07,6,lamp,33+j*2.4,3.68,0,tunnel)
 stage.position.x=250
 rect(10,5,.2,wall,0,1.8,-1.2,stage)
 for(let i=-3;i<=3;i++)for(let j=0;j<5;j++)sign((i+j)%2?'NOVA':'RAY',1.18,.46,1.27*i,.65+j*.53,-1.08,stage)
 rect(6,1,.92,dark,0,.5,.68,stage);rect(6,.07,.93,edge,0,1,.68,stage)
 for(let s of [-1,1]){
 rect(.038,.35,.038,cloth,.38*s,1.21,.48,stage)
 mesh(new T.SphereGeometry(.09,12,10),0x283748,.38*s,1.41,.48,stage)
 }
}
export function hideRoom(){if(booth)booth.visible=false;forecourt.visible=group.visible=stage.visible=tunnel.visible=false}
export function roomView(mode,m,models,dt,walk,batch){
 build();hideRoom()
 models.forEach(o=>o.body.visible=false)
 function place(i,x,z,yaw,speed=0,y=0){
 const o=models[i];o.body.visible=true;o.body.position.set(x,y,z);o.body.rotation.y=yaw;o.body.userData.range=5;o.pose(dt,{speed,n:mode==='studio'&&walk.subject!=null?walk.number:m.all[i].n,listen:i===24||mode==='studio'&&walk.demo===4,card:mode==='studio'&&walk.demo<=2?walk.demo:0,signal:mode==='studio'&&i===23?3:0})
 }
 if(mode==='studio'){
 group.visible=true;bag.material.color.set([cloth,0x284b88,0x687386,0x8974de][walk.bag]||cloth)
 portraitBay();booth.visible=true
 const assistant=walk.demo===5,index=walk.subject??(assistant?23:22),scale=models[index].body.scale.y
 place(index,200,-.15,Math.PI+walk.turn,walk.demo===3?4:0)
 const span=walk.span,focus=walk.focus*scale
 const distance=span/(2*Math.tan(camera.fov*Math.PI/360))
 camera.position.set(200,focus+.09,distance-.15)
 camera.lookAt(200,focus,-.15)
 }else if(mode==='arrival'){
 arrival();forecourt.visible=true
 const z=3-8*walk.u
 for(let i=0;i<4;i++)place(22+i,340+(i-1.5)*.85,z,0,1.7)
 for(let i=0;i<22;i++)place(i,340+(i<11?-1:1)*1.65,z+1.6+i%11,0,1.7)
 camera.position.set(342-2*walk.u,2.7,z+6.6);camera.lookAt(340,1.65,z-1.6)
 }else if(mode==='toss'){
 place(22,0,0,Math.PI);place(6,-1.23,.15,-1.35);place(17,1.23,.15,1.35)
 place(23,-.64,-1.2,Math.PI);place(24,.64,-1.2,Math.PI);place(25,1.6,-1.2,Math.PI)
 for(let i=0;i<22;i++)if(i%11!==6)place(i,(i<11?-1:1)*(2+i%11),-3,Math.PI)
 camera.position.set(0,1.5,4.65);camera.lookAt(0,1,0)
 }else if(mode==='press'){
 stage.visible=true;place(22,250,0,Math.PI);place(25,251.5,0,Math.PI)
 camera.position.set(250,1.46,2.54);camera.lookAt(250,1.22,0)
 }else if(mode==='entrance'||mode==='exit'){
 tunnel.visible=true
 const out=mode==='exit',x=out?26+11*walk.u:34.8-9*walk.u,angle=out?-Math.PI/2:Math.PI/2
 for(let i=0;i<4;i++)place(22+i,x+(i?1.5:0),[0,-1.25,1.25,0][i],angle,2.65)
 for(let i=0;i<22;i++)place(i,x+(out?-1:1)*(3.1+(i%11)*1.12),i<11?-1:1,angle,2.7)
 camera.position.set(x+(out?-3:3.35),2.10,.12);camera.lookAt(x+(out?3:-3),1.03,0)
 }else{
 group.visible=true;bag.material.color.set([cloth,0x284b88,0x687386,0x8974de][m.prep?.kit?.bag]||cloth)
 place(22,200,-.15,Math.PI+walk.turn)
 place(23,197.7,-1.3,-1.21);place(24,202.3,-1.35,1.35);place(25,201.44,-.35,2.19)
 place(26,197.2,.24,-2.2)
 camera.position.set(200+walk.x,1.54+walk.h,walk.z)
 camera.lookAt(200+walk.x*.45,1.32,-1.8)
 }
 batch(2)
}
