import * as T from './vendor/three.module.min.js'
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,250)
export function paint(w,h,draw,x=1,y=1){
 let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(x,y);m.anisotropy=8;return m
}
export function mesh(g,m,x=0,y=0,z=0,p=scene){
 const obj=new T.Mesh(g,m.isMaterial?m:new T.MeshBasicMaterial(m.isTexture?{map:m}:{color:m}));obj.position.set(x,y,z);p.add(obj);return obj
}
export function box(w,h,d,m,x,y,z,p){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p)}
export const glow=paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);['#fff','#ffffff85','#ffffff30','#ffffff0a','#fff0'].forEach((v,i)=>g.addColorStop([0,.09,.25,.65,1][i],v));c.fillStyle=g;c.fillRect(0,0,128,128)})
scene.background=new T.Color(0x11265b);scene.fog=new T.FogExp2(0x6687bc,.004)
scene.add(new T.HemisphereLight(0xe8f3ff,0x9fac8a,1.83))
let sun=new T.DirectionalLight(0xfffafa,2.1);sun.position.set(-7,12,4);scene.add(sun)
let rim=new T.DirectionalLight(0xc4e7ff,1.7);rim.position.set(4,5,-7);scene.add(rim)
// Bake the blades and the broader patches independently of the mowing stripes.
let seed=173
function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const grass=paint(1024,1024,(c,w,h)=>{
 const a=c.createImageData(w,h),pixels=a.data
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=(y*w+x)*4,v=noise()*44-22
 pixels[i]=42+v*.88;pixels[i+1]=133+v*1.18;pixels[i+2]=76+v*.7;pixels[i+3]=255
 }
 c.putImageData(a,0,0)
 for(let i=0;i<4;i++){
 c.fillStyle=['#00331638','#b2e15335','#123d2330','#e5fc7138'][i]
 for(let j=0;j<18500;j++)c.fillRect(noise()*w,noise()*h,1,1+noise()*5)
 }
},13,20)
const turf=mesh(new T.PlaneGeometry(90,135),grass),cornerCloth=[];turf.rotation.x=-Math.PI/2
const field=paint(2048,3072,c=>{
 c.translate(1024,1536);c.scale(25,25);for(let j=-4;j<4;j++){c.fillStyle='#001d2318';c.fillRect(j*8.5,-60,4.25,120)}
 const gradient=c.createRadialGradient(0,0,14,0,0,61)
 gradient.addColorStop(0,'#a5dd720e');gradient.addColorStop(1,'#03162550')
 c.fillStyle=gradient;c.fillRect(-42,-62,84,124)
 c.fillStyle='#06282239'
 for(let i=-5;i<5;i++)c.fillRect(-42,i*10.5,84,5.25)
 for(let i=0;i<4600;i++){
 c.fillStyle=i%2?'#0845340b':'#cef47909'
 c.beginPath();c.ellipse(noise()*80-40,noise()*117-58,noise()*1.8,noise()*.85,0,0,6.29);c.fill()
 }
 for(let sign of [-1,1]){
 const wear=c.createRadialGradient(0,51*sign,0,0,51*sign,5)
 wear.addColorStop(0,'#9c8e426e');wear.addColorStop(1,'#9c8e4200')
 c.fillStyle=wear;c.fillRect(-6,51*sign-6,12,12)
 for(let j=0;j<560;j++){
 c.fillStyle=j%2?'#4b4b2522':'#c4a34b26'
 c.fillRect((noise()+noise()-1)*5,sign*(52.4-noise()*noise()*4),.04+noise()*.11,.045)
 }
 }
 c.lineWidth=.126;c.strokeStyle=c.fillStyle='#fffffa';c.lineWidth=.135;c.strokeRect(-34,-52.5,68,105);c.lineWidth=.13;c.fillRect(-34,-.065,68,.13)
 function arc(x,z,r,a=0,b=6.29){c.beginPath();c.arc(x,z,r,a,b);c.stroke()}
 arc(0,0,9.15);arc(0,0,.1)
 for(let s of [-1,1]){c.save();c.scale(1,s);
 for(let x of [-34,34])arc(x,-52.5,1,x<0?0:Math.PI/2,x<0?Math.PI/2:Math.PI)
 c.beginPath();c.moveTo(-.27,-41.5);c.lineTo(.27,-41.5);c.stroke();c.strokeRect(-20.16,-52.5,40.32,16.5);c.strokeRect(-9.16,-52.5,18.32,5.5);arc(0,-41.5,.1);arc(0,-41.5,9.15,.646,2.496);arc(-34,-52.5,1,0,1.57);arc(34,-52.5,1,1.57,3.142);c.restore()}
})
mesh(new T.PlaneGeometry(81.92,122.88),new T.MeshBasicMaterial({map:field,transparent:true,depthWrite:false}),0,.006).rotation.x=-Math.PI/2
const net=paint(64,64,c=>{
 c.lineWidth=4.2;c.strokeStyle='#f7fbffdc';c.strokeRect(0,0,64,64)
 c.fillStyle='#fff';c.fillRect(0,0,3,3)
},56,19)
const frames=new T.MeshStandardMaterial({color:0xffffff,roughness:.36,metalness:.14,emissive:0x282933})
const pipe=new T.CylinderGeometry(.06,.06,1,12)
const backs=[]
for(let s of [-1,1]){
 const sideMap=net.clone();sideMap.repeat.x=14
 const sideMat=new T.MeshBasicMaterial({map:sideMap,side:T.DoubleSide,transparent:true,depthWrite:false})
 for(let x of [-3.66,3.66]){
 const upright=mesh(pipe,frames,x,1.25,s*52.5);upright.scale.y=2.5
 mesh(new T.PlaneGeometry(1.8,2.44),sideMat,x,1.22,s*53.4).rotation.y=Math.PI/2
 const stanchion=mesh(pipe,frames,x,1.22,s*54.3);stanchion.scale.set(.34,2.44,.34)
 box(.045,.04,1.8,frames,x,.02,s*53.4)
 box(.045,.04,1.8,frames,x,2.443,s*53.4)
 }
 const bar=mesh(pipe,frames,0,2.5,s*52.5);bar.rotation.z=Math.PI/2;bar.scale.y=7.44
 box(7.35,.04,.045,frames,0,.02,s*54.3)
 const nm=new T.MeshBasicMaterial({map:net,transparent:true,depthWrite:false,side:T.DoubleSide})
 const back=mesh(new T.PlaneGeometry(7.32,2.44,28,10),nm,0,1.22,s*54.3)
 back.frustumCulled=false
 backs.push({s,attr:back.geometry.attributes.position,age:2})
 mesh(new T.PlaneGeometry(7.32,1.8),nm,0,2.44,s*53.4).rotation.x=Math.PI/2
 for(let x of [-34,34]){box(.04,1.5,.04,0xffffdd,x,.75,s*52.5);cornerCloth.push(box(.55,.34,.03,0xffbd24,x+.2,1.37,s*52.5))}
}
// The net is updated only while the impact wave is visible.
export function netResponse(dt,strike){
 for(const back of backs){
 if(strike&&strike.side===back.s&&strike!==back.hit){
 back.hit=strike;back.age=0
 }
 if(back.age>1.2)continue
 back.age+=dt
 const {attr,age,hit,s}=back
 for(let i=0;i<attr.count;i++){
 const x=attr.getX(i),y=attr.getY(i)+1.22
 const envelope=Math.min(1,3.66-Math.abs(x),y*2,(2.44-y)*2)
 const r=Math.hypot(x-hit.x,y-hit.y),t=age-r*.036
 const amplitude=t<=0||age>=1.2?0:Math.sin(t*19)*Math.exp(-t*5-r*1.15)
 attr.setZ(i,s*amplitude*envelope*hit.strength)
 }
 attr.needsUpdate=true
 }
}
function point(a,r,h){let x=Math.sin(a),z=Math.cos(a),k=(x**8+z**8)**(-1/8);return [x*k*(39+r),h,z*k*(58+r)]}
function ring(r,h,R,H,m){
 let v=[],u=[],idx=[]
 for(let i=0;i<=256;i++){let a=i*Math.PI/128;v.push(...point(a,r,h),...point(a,R,H));u.push(1-i/256,0,1-i/256,1);let j=i*2;if(i<256)idx.push(j,j+1,j+2,j+2,j+1,j+3)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx)
 let o=mesh(g,m);o.material.side=2;return o
}
function ribbon(bg,fg,t,n){return paint(1024,64,c=>{c.fillStyle=bg;c.fillRect(0,0,1024,64);c.fillStyle=fg;c.font='bold 39px Arial';c.textAlign='center';c.fillText(t,512,47);for(let i=0;i<1024;i+=4){c.fillStyle='#00152a25';c.fillRect(i,0,1,64)}},n)}
ring(0,0,0,1.12,ribbon('#0845ba','#ffffff',MableI18n.t('pitchAd'),21))
ring(.2,0,2,2,0x152139)
let crowd=paint(2048,512,c=>{
 const kit=['#214282','#2161b9','#f3f6fb','#bbbcc5','#121d34','#39445b','#ca9b47','#c13b42','#1952ac']
 const faces=['#f4c59a','#824932','#df9d70','#c08a68']
 c.fillStyle='#111932';c.fillRect(0,0,2048,512)
 for(let j=0;j<25;j++){
 c.fillStyle='#293e60';c.fillRect(0,j*21,2048,2)
 for(let i=0;i<128;i++){
 const x=i*16,y=j*21+noise()*5,k=i%32
 if(k<2){
 c.fillStyle='#64738a';c.fillRect(x,j*21,16,7);c.fillStyle='#435878';c.fillRect(x,j*21+11,16,5)
 continue
 }
 if(k<7&&j>=11&&j<=15)continue
 let team=Math.floor(i/32)%2
 c.fillStyle='#193962';c.fillRect(x+1,y+5,14,17)
 if(noise()<.065)continue
 c.fillStyle=noise()<.46?(team?'#bf3041':'#1e5cac'):kit[Math.floor(noise()*kit.length)]
 c.beginPath();c.moveTo(x+1,y+22);c.lineTo(x+1,y+8);c.quadraticCurveTo(x+7,y-2,x+15,y+8);c.lineTo(x+16,y+22);c.fill()
 c.fillStyle=faces[0|noise()*4];c.beginPath();c.arc(x+8,y+1,4.5,0,6.283);c.fill()
 c.fillStyle='#261c22';c.beginPath();c.arc(x+8,y,4.9,Math.PI,6.28);c.fill()
 c.fillStyle='#02113461';c.fillRect(x+1,y+13,15,9)
 if(noise()<.074){c.fillStyle=team?'#ffedc6':'#d9f7ff';c.fillRect(x-4,y-6,23,3)}
 }
 }
 for(let i=0;i<4;i++){
 const x=i*512+32
 c.fillStyle='#071425';c.fillRect(x,231,80,103)
 c.fillStyle='#77819a';c.fillRect(x,231,80,8)
 c.fillStyle='#ffcf75';c.fillRect(x+20,240,40,3)
 c.fillStyle='#eef7ff';c.font='bold 20px Arial';c.fillText(String(101+i),x+23,266)
 }
 let grad=c.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#061128b0');grad.addColorStop(1,'#1119301e');c.fillStyle=grad;c.fillRect(0,0,2048,512)
},7)
ring(2,2,17,11,crowd);ring(17,11,14,11,0x142844)
const fascia66=ring(14,11,14,12.7,ribbon('#091739','#ffce69','★    REFEREE    CAREER     3D    ★',20))
ring(14,12.7,15,13,0x79caff);const upper66=ring(15,13,32,24,crowd)
const roof66=ring(32,24,32,29,0x091125)
ring(1.97,2,1.97,2.17,0x17283e)
ring(13.94,10.87,13.94,10.98,0xaac0d0)
ring(14.85,13,14.85,13.14,0x314865)
ring(32,23.9,32,24.3,0x233657)
// Technical area, open on the pitch side
for(const z of [-4,4])box(3,.018,.09,0xe7f4ff,35.75,.014,z)
box(.09,.018,8,0xe7f4ff,37.25,.014,0)
// Give the first rows real depth with two static instanced draws.
const frontRows=[]
for(let part of [0,1]){
 const count=598,rows=3,model=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshLambertMaterial(),count*rows)
 const color=new T.Color(),dummy=new T.Object3D()
 const ends=[]
 let total=0
 for(let j=0;j<rows;j++){
 for(let i=0;i<count;i++){
 if(i%37<2)continue
 const a=(i+.32*j)*Math.PI*2/count
 const [x,y,z]=point(a,1.87+j*.72,2.22+j*.44)
 dummy.position.set(x,y+(part?.34:0),z)
 dummy.scale.set(part?.118:.212,part?.14:.266,part?.13:.19)
 dummy.updateMatrix();model.setMatrixAt(total,dummy.matrix)
 const palette=part?[0xa86743,0x563426,0xd79b71,0x553e30]:[0x123577,0x285dcd,0xa52232,0xe2e6e4,0x254168,0x242c45,0x7c8395]
 model.setColorAt(total++,color.set(palette[0|noise()*palette.length]))
 }
 ends.push(total)
 }
 model.count=total;model.computeBoundingSphere()
 scene.add(model);frontRows.push({model,ends})
}
let roof=paint(256,256,c=>{c.fillStyle='#1a2642';c.fillRect(0,0,256,256);c.strokeStyle='#506080';c.lineWidth=5;c.strokeRect(0,0,256,256);c.beginPath();c.moveTo(0,0);c.lineTo(256,256);c.moveTo(256,0);c.lineTo(0,256);c.stroke()},80,2)
ring(32,29,3,26,roof);ring(3,26,3,27,0x374769);ring(3,26,3,26.2,0xd2eeff)
let lamps=paint(1024,128,c=>{c.fillStyle='#cceaff';c.fillRect(0,0,1024,128);c.fillStyle='white';for(let i=0;i<32;i++)for(let j=0;j<4;j++)c.fillRect(i*32,j*32,29,29)})
export const extras=new T.Group();scene.add(extras)
for(let i=0;i<24;i++){
 let a=i*Math.PI/12,[x,y,z]=point(a,4,24.7)
 let l=box(10,1.55,.3,lamps,x,y,z);l.lookAt(0,0,0)
 for(let j=-1;j<=1;j++){let b=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity:.76,blending:T.AdditiveBlending,depthWrite:false}));b.position.set(j*3,0,.3);b.scale.set(24,19,1);l.add(b)}
 let beam=box(.38,11,.38,0x48608a,...point(a,31,23),extras)
}

// Staff walkway, sheltered technical benches, aisle borders and spectators' camera flashes.
for(let s of [-1,1]){
 for(let j=0;j<6;j++){
 let z=s*(6.2+j*.91)
 box(.63,.16,.73,0x1b4584,37.65,.48,z);box(.15,.73,.73,0x193663,37.98,.81,z)
 }
 for(let z of [5.6,11.5])box(.09,2.45,.09,0xb9cae3,38.15,1.22,z*s)
 box(1.7,.16,6.14,0x1c3352,37.4,2.42,s*8.55)
 box(.06,.012,10,0xffffff,35.25,.014,s*9)
 for(let z of [4,14])box(3,.012,.06,0xffffff,36.75,.014,z*s)
}
let flares=[]
for(let i=0;i<112;i++){
 let r=Math.random()*12+3,b=new T.Sprite(new T.SpriteMaterial({map:glow,depthWrite:false,blending:T.AdditiveBlending,transparent:true}))
 b.position.set(...point(i*.571,r,2+(r-2)*.6+.5));b.scale.setScalar(2.5);scene.add(b);flares.push(b)
}
export function atmosphere(clock,energy,quality){
 const phase=Math.floor(clock*9)
 for(const {model,ends} of frontRows)model.count=ends[quality-1]
 for(let i=0;i<flares.length;i++){
 const light=flares[i]
 light.visible=i<quality*36&&((phase*137+i*49)%127)<energy*11
 if(light.visible)light.material.opacity=.88
 }
 rim.intensity=1.52+energy*.32
 crowd.offset.y=Math.sin(clock*7)*energy*.002
}
const rain=new T.BufferGeometry(),drops=new Float32Array(2100*3)
for(let i=0;i<drops.length;i++)drops[i]=Math.random()*30-15
rain.setAttribute('position',new T.BufferAttribute(drops,3))
const particles=new T.Points(rain,new T.PointsMaterial({color:0xe4f6ff,size:.045,opacity:.72,transparent:true,depthWrite:false}))
particles.frustumCulled=false;scene.add(particles)
let puddles=[]
for(let i=0;i<22;i++){
 const a=mesh(new T.CircleGeometry(1,16),new T.MeshBasicMaterial({color:0xaed2ff,transparent:true,depthWrite:false}),Math.sin(i*72)*29,.016,Math.cos(i*47)*46)
 a.rotation.x=-1.57;a.scale.set(1+i%3,.55,1);puddles.push(a)
}
const sky=new T.Color()
export function weather(m,dt,q,time){
 const w=m.weather,snow=w===7
 const energy=snow?.65:w===2||w===3?m.wet:0
 particles.visible=energy>0
 if(particles.visible){
 const count=Math.floor(energy*q*640)
 particles.position.copy(camera.position);particles.material.size=snow?.088:.047
 rain.setDrawRange(0,count)
 for(let i=0;i<count*3;i+=3){
 drops[i]+=m.wind*dt*2;if(Math.abs(drops[i])>15)drops[i]*=-.99
 drops[i+1]-=dt*(snow?2:14);if(drops[i+1]<-15)drops[i+1]+=30
 }
 const positions=rain.attributes.position
 positions.clearUpdateRanges()
 if(count>0){positions.addUpdateRange(0,count*3);positions.needsUpdate=true}
 }
 for(const o of puddles){o.visible=w===3||w===2;o.material.opacity=m.wet*(.06+.13*Math.min(1,Math.abs(camera.position.z-o.position.z)/14))}
 scene.fog.density=.0038+.022*m.fog+.003*m.wet
 const hour=m.prep?.hour||20
 sky.set(w===4?0xb4c4c6:hour>=20?0x11265b:hour>=17?0xf59a6d:w===0?0x68b4ee:0x879ebc)
 scene.background.lerp(sky,1-Math.exp(-dt*2))
 sun.intensity=w===0?2.8:1.95-m.wet*.8;sun.color.set(hour===18?0xffc592:0xfffafa)
 turf.material.color.set(snow?0xb7d3ef:0xffffff).multiplyScalar(1-m.wet*.21)
 for(const [i,o] of cornerCloth.entries()){
 o.rotation.y=Math.sin(time*6+i)*(.21+Math.abs(m.wind)*.25);o.rotation.z=.12*Math.cos(time*4+i)
 }
 turf.material.color.multiplyScalar(hour>=20?.94:1.04)
}

let lastVenue=-1,textureDetail
export function venue66(id,lighting,blades,hero=false){
 if(lastVenue!==id){
 lastVenue=id
 upper66.material.color.set([0xb7d0f5,0xffdfa9,0xffffff][id])
 roof66.material.color.set([0x0b4ba1,0x7c3525,0x18143c][id])
 fascia66.material.color.set([0x52cbff,0xffbf80,0xffffff][id])
 upper66.scale.y=[.79,.9,1][id];upper66.position.y=13*(1-upper66.scale.y)
 roof66.position.y=11*(upper66.scale.y-1)
 }
 sun.intensity*=[.84,1,1.08][lighting-1]
 rim.visible=lighting>1;rim.intensity=lighting===3?1.95:1.45
 rim.color.set(hero?0x57bcff:lighting===3?0xb6e1ff:0xc4e7ff)
 if(hero){
  // Reuse the stadium key and rim without extra draw calls or shadow maps.
  sun.color.set(0xfffaf2);sun.intensity=2.7
  rim.intensity=3.2
 }
 if(textureDetail!==blades){
 textureDetail=blades;grass.anisotropy=[1,4,8][blades-1]
 grass.minFilter=blades===1?T.LinearMipmapNearestFilter:T.LinearMipmapLinearFilter;grass.needsUpdate=true
 }
}
