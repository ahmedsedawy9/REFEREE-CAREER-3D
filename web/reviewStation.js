import * as T from './vendor/three.module.min.js'
import {scene,camera,mesh,box,paint} from './stadium.js'
import {person} from './actors.js'
const $=id=>document.getElementById(id)
export const lang=(a,b)=>MableI18n.locale==='en'?b:a
const wall=-37.35,z0=0
const W=3.28,H=1.845
const gold=0x21baff,ink=0x071425,steel=0x284462
function panel(text,color='#85dfff'){
 return paint(512,96,(c,w,h)=>{
 c.fillStyle='#051022';c.fillRect(0,0,w,h);c.fillStyle=color;c.font='900 62px Arial';c.textAlign='center';c.fillText(text,w/2,71)
 })
}
export function station(){
 const rig=new T.Group()
 rig.rotation.y=Math.PI/2;rig.position.set(wall,0,z0);scene.add(rig)
 const block=(...a)=>box(...a,rig)
 const idle=panel('▶   VAR')
 const front=paint(768,432,(c,w,h)=>{
 c.fillStyle='#07192e';c.fillRect(0,0,w,h)
 c.strokeStyle='#24476d';c.lineWidth=3
 for(let x=0;x<w;x+=48){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}
 c.fillStyle='#42caff';c.textAlign='center';c.font='italic 1000 130px Arial';c.fillText('VAR',384,252)
 c.fillStyle='white';c.font='bold 32px Tahoma, Arial';c.fillText(lang('مراجعة الفيديو','VIDEO REVIEW'),384,334)
 })
 block(W+.15,.13,1,ink,0,.065,0)
 for(let x of [-1.22,1.22])block(.12,2.66,.15,steel,x,1.4,-.15)
 block(W+.2,H+.2,.18,ink,0,1.73,-.097)
 block(W+.2,.045,.21,gold,0,2.75,-.1)
 block(W+.24,.1,.64,ink,0,2.84,.14)
 block(1.35,.24,.07,idle,0,.5,0)
 const display=mesh(new T.PlaneGeometry(W,H),front,0,1.73,.006,rig)
 const pod=new T.Group();rig.add(pod)
 const crew=[]
 // A glass-fronted operations booth just beyond the touchline.
 block(4.7,2.85,.11,ink,4.3,1.43,-2.22)
 block(4.7,.15,2.8,steel,4.3,2.96,-.9)
 block(4.7,.34,.12,panel('VAR    /    AVAR'),4.3,2.74,.46)
 for(let x of [2,6.6])block(.11,2.8,2.84,ink,x,1.4,-.88)
 block(4.55,.95,.5,steel,4.3,.48,-.27)
 block(4.55,.045,.58,gold,4.3,.97,-.27)
 const feeds=[],consoles=[]
 // Backlit acoustic cladding and two independent data displays.
 const cladding=paint(512,256,c=>{
 const g=c.createLinearGradient(0,0,0,256)
 g.addColorStop(0,'#117acc');g.addColorStop(.24,'#062448');g.addColorStop(.8,'#06111f');g.addColorStop(1,'#1275cb')
 c.fillStyle=g;c.fillRect(0,0,512,256)
 for(let x=0;x<512;x+=7){c.fillStyle='#020c1c9a';c.fillRect(x,0,3,256)}
 })
 mesh(new T.PlaneGeometry(4.54,2.82),cladding,4.3,1.44,-2.156,rig)
 for(const x of [2.09,6.51]){
 const panel=mesh(new T.PlaneGeometry(2.78,2.8),cladding,x,1.4,-.87,rig)
 panel.rotation.y=x<4?Math.PI/2:-Math.PI/2
 block(.025,2.76,.025,0x42cbff,x,1.42,-.18)
 }
 let entered=0,updated=-1
 function instruments({shot,idx,mark,seconds}){
 if(!shot||performance.now()-updated<100)return
 updated=performance.now()
 consoles.forEach((map,i)=>{
 const c=map.image.getContext('2d')
 c.fillStyle='#021222';c.fillRect(0,0,320,160)
 c.fillStyle='#58dbff';c.font='bold 24px Arial'
 if(i){
 c.fillText('LINK   /   VAR',16,35)
 c.fillStyle='#37ffb6';c.beginPath();c.arc(282,26,9,0,7);c.fill()
 c.fillStyle='white';c.font='bold 48px monospace'
 c.fillText((seconds||0).toFixed(1)+' s',16,93)
 c.fillStyle='#009bff'
 for(let j=0;j<28;j++)c.fillRect(17+j*10,115,7,15)
 }else{
 c.strokeStyle='#47b3e2';c.lineWidth=2;c.strokeRect(6,5,221,149);c.strokeRect(116,5,1,149)
 c.beginPath();c.arc(116,80,20,0,7);c.stroke()
 function dot(p,color,r){c.fillStyle=color;c.beginPath();c.arc(116+2.08*p.z,80+p.x*2.1,r,0,7);c.fill()}
 shot.all.slice(0,22).forEach((p,j)=>{if(!p.out)dot(p,j===idx?'#ffcc33':j<11?'#4aa5ff':'#ff5275',j===idx?8:5)})
 dot(shot.ball,'white',4)
 c.fillStyle='white';c.fillText('#'+shot.all[idx].n,237,55)
 c.font='bold 18px Arial';c.fillText((shot.time-mark).toFixed(2),237,103)
 }
 map.needsUpdate=true
 })
 }
 block(4.52,.04,2.55,ink,4.3,.021,-.94)
 block(4.46,.036,.05,0x4ccfff,4.3,2.87,-2.11)
 for(let x of [3.25,5.35]){
 const desk=x<4?2.94:5.66
 block(.08,.28,.08,ink,desk,1.1,-.33)
 block(.93,.49,.085,0x010611,desk,1.3,-.35)
 const map=paint(320,160,()=>{})
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;map.anisotropy=1
 consoles.push(map)
 mesh(new T.PlaneGeometry(.87,.435),map,desk,1.3,-.302,rig)
 block(.52,.038,.36,0x081624,x,1.02,-.25)
 for(let k=0;k<4;k++)block(.09,.022,.075,k===1?0x00dfbb:gold,x-.17+.115*k,1.045,-.12)
 block(2.07,1.24,.08,0x010611,x,2.16,-2.11)
 const feed=mesh(new T.PlaneGeometry(2,1.125),front,x,2.16,-2.06,rig)
 feeds.push(feed)
 block(1.98,.023,.03,x<4?gold:0x50dce6,x,1.565,-2.05)
 block(1.12,.18,.045,panel(x<4?'01   /   VAR':'02   /   AVAR'),x,1.42,-2.05)
 block(.59,.024,.2,0x183552,x,1,-.47)
 block(.82,.019,.03,0x56fbd9,desk,1.04,-.299)
 const official=person(2,-7);pod.add(official.body)
 official.body.position.set(x+(x<4?.34:-.34),0,-1.26);official.body.rotation.y=Math.PI
 crew.push(official)
 }
 const path=new T.InstancedMesh(new T.ConeGeometry(.31,.78,3),new T.MeshBasicMaterial({color:gold}),52)
 path.frustumCulled=false;scene.add(path);path.visible=false
 const obj=new T.Object3D()
 const dest={x:wall+1.83,z:1.14}
 const screenCam=new T.PerspectiveCamera(43,16/9,.06,100)
 const side=new T.PerspectiveCamera(46,16/9,.08,180),primary=camera.clone()
 let room=false,aux,rt,home,target,routeYaw=0,speed=0,phase='',elapsed=0,wait=0,clean=false
 const set=v=>{phase=v;elapsed=0;document.body.dataset.visit=v;$('tripVAR').hidden=!['out','return'].includes(v);path.visible=false}
 function start(m,legal){
 clean=legal;home={x:m.ref.x,z:m.ref.z}
 target=dest;speed=0;wait=0
 routeYaw=Math.atan2(m.ref.x-target.x,m.ref.z-target.z)
 set('out');m.ref.listen=true
 m.sound('arRefMonitor')
 }
 function depart(m){
 set('return');target=home;speed=0;m.ref.listen=false
 routeYaw=Math.atan2(m.ref.x-target.x,m.ref.z-target.z)
 }
 function step(m,dt,x,z,run){
 elapsed+=dt
 const r=m.ref,dx=target.x-r.x,dz=target.z-r.z,dist=Math.hypot(dx,dz)
 if(phase==='arrive'){
 r.speed=0;r.yaw=Math.PI/2;r.listen=true
 if(elapsed>1.35){set('view');return 'view'}
 return
 }
 if(dist<.055 || phase==="return"&&dist<.68){
 r.speed=0;speed=0
 if(phase==='return'){set('');return 'resume'}
 set('arrive');return
 }
 const manual=Math.hypot(x,z)>.12
 const ux=manual?Math.cos(routeYaw)*x+Math.sin(routeYaw)*z:dx/dist
 const uz=manual?-Math.sin(routeYaw)*x+Math.cos(routeYaw)*z:dz/dist
 const len=Math.max(1,Math.hypot(ux,uz))
 const limit=Math.min(manual?(run?8.7:4.6):7.6,Math.max(1.25,dist*3.3))
 speed+=(limit-speed)*(1-Math.exp(-dt*10))
 const move=Math.min(speed*dt,manual?1:dist)/len
 let nx=r.x+move*ux,nz=r.z+move*uz
 for(const p of m.players){
 if(p.out||Math.abs(nx-p.x)>.62||Math.abs(nz-p.z)>.62)continue
 let vx=nx-p.x,vz=nz-p.z,L=Math.hypot(vx,vz)||.001
 if(L<.61){
 const slide=Math.sign(ux*vz-uz*vx)||1
 nx=p.x+.61*vx/L+slide*vz/L*move
 nz=p.z+.61*vz/L-slide*vx/L*move
 }
 }
 nx=T.MathUtils.clamp(nx,wall+1.42,33.9);nz=T.MathUtils.clamp(nz,-52,52)
 const moved=Math.hypot(nx-r.x,nz-r.z)
 if(moved>.001)r.yaw=Math.atan2(r.x-nx,r.z-nz)
 r.x=nx;r.z=nz;r.speed=moved/dt
 m.travel+=moved;if(r.speed>5)m.runDist+=moved
 m.energy=Math.max(0,m.energy-moved*.047)
 r.listen=phase==='out'&&elapsed<1.2
 }
 function show(m,dt){
 const r=m.ref
 pod.visible=r.x<-17&&Math.abs(r.z)<24
 if(pod.visible)crew.forEach((o,i)=>o.pose(dt,{listen:i===0||m.transmitting===i+3,point:i===1,speed:0}))
 if(!phase)return
 if(phase==='out'||phase==='return'){
 const dx=target.x-r.x,dz=target.z-r.z,L=Math.hypot(dx,dz)||.01
 const out=phase==='out'
 $('tripVAR').textContent=(out?lang('يرجى مراجعة الحالة عبر شاشة VAR','Please review at the VAR monitor'):lang('العودة إلى الملعب','Returning to the pitch'))+'  •  '+Math.ceil(L)+lang(' م',' m')
 const yaw=Math.atan2(-dx,-dz)
 path.visible=true;path.count=Math.max(0,Math.min(52,Math.floor((L-.4)/1.35)))
 for(let i=0;i<path.count;i++){
 const f=(.6+i*1.35+(elapsed*1.5%1)*.6)/L
 obj.position.set(r.x+dx*f,.065,r.z+dz*f)
 obj.rotation.set(-Math.PI/2,yaw,0,'YXZ');obj.scale.set(1,1,.07);obj.updateMatrix();path.setMatrixAt(i,obj.matrix)
 }
 path.instanceMatrix.needsUpdate=true
 const k=Math.min(1,L/7)
 const angle=routeYaw
 const cx=Math.max(wall+1.12,r.x+Math.sin(angle)*(4.6*k+1.4)+Math.cos(angle)*1.25)
 camera.position.set(cx,2.2+1.35*k,r.z+Math.cos(angle)*(4.6*k+1.4)-Math.sin(angle)*1.25)
 if(!out&&r.x<wall+6)camera.position.set(r.x+1.5,3.25,r.z+5)
 camera.lookAt(r.x+dx/L*Math.min(3,L),1.26,r.z+dz/L*Math.min(3,L))
 }else if(phase==='arrive'||phase==='decide'){
 camera.position.set(wall+5.8,2.28,4.5);camera.lookAt(wall+.5,1.38,-1.55)
 }
 }
 function draw(renderer,quality,focus){
 if(!focus)focus=side.userData.focus
 if(!focus)return
 side.userData.focus=focus
 pod.visible=true
 const w=[0,640,832,1088][quality]||832
 if(!rt||rt.width!==w){rt?.dispose();rt=new T.WebGLRenderTarget(w,w*9/16);rt.texture.colorSpace=T.SRGBColorSpace}
 rig.visible=false
 primary.copy(camera);primary.aspect=16/9;primary.updateProjectionMatrix()
 renderer.setRenderTarget(rt);renderer.render(scene,primary)
 if(room){
 instruments(focus)
 const {x,z,angle}=focus
 if(!aux){aux=new T.WebGLRenderTarget(416,234);aux.texture.colorSpace=T.SRGBColorSpace}
 if(angle===1)side.position.set(x+(x>0?-8:8),3.7,z+6)
 else side.position.set(x,13,z+(z>0?-4:4))
 side.lookAt(x,.65,z)
 renderer.setRenderTarget(aux);renderer.render(scene,side)
 feeds[0].material.map=rt.texture;feeds[1].material.map=aux.texture
 }
 renderer.setRenderTarget(null)
 rig.visible=true;display.material.map=rt.texture
 screenCam.aspect=camera.aspect
 const dist=Math.max(3.68,2.62/camera.aspect)
 screenCam.position.set(wall+dist,1.58,.42)
 screenCam.lookAt(wall,1.73-.28,.15)
 if(room){
 const slide=Math.max(0,1-(performance.now()-entered)/520)**3
 const depth=Math.max(4.25,6.25/camera.aspect)+slide*.6
 screenCam.position.set(wall-2.06+depth,2.16,-4.3+slide*.45)
 screenCam.lookAt(wall-2.06,1.58,-4.3)
 }
 screenCam.updateProjectionMatrix()
 renderer.render(scene,screenCam)
 }
 return {toggle(){entered=matchMedia('(prefers-reduced-motion: reduce)').matches?-1000:performance.now();return room=!room},get room(){return room},start,depart,step,show,draw,get phase(){return phase},get clean(){return clean},
 decide(){set('decide')},view(){set('view')},reset(){delete side.userData.focus;set('');room=false;feeds.forEach(f=>f.material.map=front);aux?.dispose();aux=null;display.material.map=front;rt?.dispose();rt=null}}
}
