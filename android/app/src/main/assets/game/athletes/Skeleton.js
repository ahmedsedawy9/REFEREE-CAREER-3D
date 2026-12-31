import * as T from '../vendor/three.module.min.js'
// Bind pose in millimetres, Y up, forward -Z. The contact solver uses the
// same 432/429 mm hip-knee-ankle distances as the posing code.
export function rig(body){
 const bones=[],origins=[]
 function bone(parent,name,x,y,z=0){
  const b=new T.Bone(),origin=origins[parent.indexRig]||[0,0,0]
  b.name=name;b.position.set(x*.001,y*.001,z*.001);b.indexRig=bones.length
  origins.push([x+origin[0],y+origin[1],z+origin[2]])
  bones.push(b);parent.add(b);return b
 }
 const root=bone(body,'Pelvis',0,940),torso=bone(root,'Spine',0,0),neck=bone(torso,'Neck',0,574),head=bone(neck,'Head',0,161,-25)
 const limbs=[-1,1].map(s=>{
  const side=s<0?'_L':'_R'
  const thigh=bone(root,'thigh'+side,s*93,0),knee=bone(thigh,'knee'+side,0,-432),ankle=bone(knee,'ankle'+side,0,-429)
  const arm=bone(torso,'arm'+side,s*218,472),elbow=bone(arm,'elbow'+side,0,-282),hand=bone(elbow,'hand'+side,0,-248)
  return {s,thigh,knee,ankle,arm,elbow,hand}
 })
 body.updateMatrixWorld(true)
 return {root,torso,neck,head,limbs,origins,skeleton:new T.Skeleton(bones)}
}
// Indexed garment and anatomical panels. Closed seams share normals. The
// contour function returns a point in the local coordinates of its pivot.
export function tailor(rig,close){
 const p=[],uv=[],indices=[],weights=[],joints=[],colors=[],palette=new Map()
 function sheet(b,m,n,rows,point,blend,cloth=false,closed=true){
  n=close?n:Math.max(6,Math.floor(n*.45))
  const [X,Y,Z]=rig.origins[b.indexRig],first=p.length/3,width=closed?n:n+1
  for(let j=0;j<rows.length;j++)for(let i=0;i<width;i++){
   const a=i/n*Math.PI*2,s=Math.sin(a),c=Math.cos(a)
   const [x,y,z,shade=1,tone=m]=point(rows[j],s,c,j,i/n)
   p.push((X+x)/1000,(Y+y)/1000,(Z+z)/1000)
   const other=blend?.(rows[j],j,s,c)
   const w=other?Math.max(0,Math.min(1,other[1])):0
   joints.push(b.indexRig,other?.[0].indexRig??0,0,0);weights.push(1-w,w,0,0)
   if(!palette.has(tone))palette.set(tone,new T.Color(tone))
   const color=palette.get(tone)
   colors.push(color.r*shade,color.g*shade,color.b*shade)
   if(cloth)uv.push(x/130+z/350,y/190);else uv.push(.01,.01)
   if(j&&(closed||i<n)){
    const l=first+j*width+i,r=i===width-1?l-i:l+1
    indices.push(l-width,l,r,r,r-width,l-width)
   }
  }
 }
 function form(b,m,n,rows,shape,blend,cloth){
  sheet(b,m,n,rows,([y,w,front=w,back=front,dx=0,dz=0],s,c,j,u)=>{
   const x=dx+s*w,z=dz+(back-front)*.5-(back+front)*.5*c
   return shape?shape(x,y,z,s,c,j,u):[x,y,z]
  },blend,cloth)
 }
 function finish(){
  const g=new T.BufferGeometry()
  for(const [key,data,size] of [['position',p,3],['color',colors,3],['uv',uv,2],['skinWeight',weights,4]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));g.setIndex(indices)
  g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
 return {sheet,form,finish,close}
}
