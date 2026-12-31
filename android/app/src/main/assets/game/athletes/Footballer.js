import {tailor} from './Skeleton.js'
import {portrait} from './Portrait.js'

const clamp=v=>Math.min(1,Math.max(0,v))
const fade=(x,c,r)=>Math.exp(-(((x-c)/r)**2))
const pale=0xf2f6fb,night=0x111827
export function footballer(R,k,P,close,equipment){
 const kit=tailor(R,close),{form,sheet}=kit
 const {root,torso,neck,head}=R
 const {skin,jersey,shorts,sock,trim,boots,ref,seed}=P
 const build=.045*Math.sin(seed*7),power=1+build
 const drape=(x,y,z,s,c,j,u)=>{
  const fold=Math.sin(u*55+y*.014)+.6*Math.sin(u*95-y*.012)
  const h=fold*4*(.24+.76*fade(y,100,70))
  const chest=fade(y,418,50)*fade(Math.abs(x),87,60)
  const shoulder=fade(y,478,92)
  return [x*(1+build*shoulder)+s*h,y+h-21*fade(y,585,35)*Math.max(c,0)**6,z-c*(h+chest*5),.955+.038*fold-.11*fade(y,350,16)-.14*fade(y,54,16)]
 }
 // Shoulder girdle, collarbones and tapered waist. The waistband follows the pelvis.
 form(torso,jersey,36,[[27,149,100,98],[42,179,113,112],[55,188,117,116],[70,181,112,113],[85,186,116,118],[113,177,109,116],[142,171,105,106],[177,165,101,101],[220,168,102,108],[272,180,111,114],[316,193,116,118],[355,201,120,120],[385,209,133,126],[418,218,138,128],[454,231,138,127],[484,240,131,127],[505,239,120,123],[526,227,109,111],[543,203,98,100],[557,151,87,91],[580,98,77,82],[584,66,64,62]],
 (x,y,z,s,c,j,u)=>{
   const v=drape(x,y,z,s,c,j,u)
   const stripe=k.pattern===1&&Math.abs(s)>.32&&Math.abs(s)<.54&&c>0
   const band=k.pattern===2&&y>=272&&y<=316&&c>0
   if(stripe||band||y>=526&&Math.abs(s)>.66||Math.abs(s)>.98&&y<355)v[4]=trim
   return v
 },([y])=>[root,clamp((150-y)/115)],true)
 form(neck,skin,22,[[-34,92,72,77],[-6,79,72,68],[18,68,60,65],[51,59,57,58],[93,64,61,64],[119,68,63,67]],(x,y,z,s,c)=>[x,y,z-12*c*fade(Math.abs(x),29,11),.71+.24*clamp((60-y)/50)],([y])=>[head,clamp((y-43)/75)])
 form(torso,trim,32,[[563,109,90,90],[566,110,91,92],[581,98,84,85],[590,78,75,76],[589,57,55,56]],(x,y,z,s,c)=>[x,y-18*Math.max(c,0)**6,z-6*c,.9],null,true)
 if(close){
  // Fine, raised shoulder topstitching.
  for(const side of [-1,1])form(torso,trim,8,[[0,3],[21,4],[42,4],[63,4],[84,4],[105,3]],(x,y,z)=>[x+side*(94+y),574-y*.34,z-58+y*.06])
 }
 form(root,shorts,28,[[-108,29,55,56],[-81,157,95,105],[-42,186,117,129],[6,184,112,120],[42,179,107,108],[49,158,102,103]],(x,y,z,s,c)=>[x,y,z,.87+.065*Math.cos(x*.13)],null,true)
 portrait(kit,R,k,P)
 for(const {s,thigh,knee,ankle,arm,elbow,hand} of R.limbs){
  // Continuous skin over the knee. Weight shifts progressively along the joint.
  form(thigh,skin,20,[[-550,52,50,62],[-502,58,56,61],[-469,57,59,57],[-440,61,64,54],[-428,62,71,52],[-410,63,72,58],[-382,66,68,69],[-346,75,79,80],[-307,81,86,90],[-233,88,98,98],[-175,91,96,109]],(x,y,z,a,c)=>[x*power-s*6*fade(y,-376,42),y,z-c*5*fade(y,-358,50)*fade(a,s*.43,.35),.88+.1*fade(y,-397,60)],([y])=>[knee,(-y-389)/82])
  form(thigh,shorts,24,[[-265,86,94,101],[-261,98,107,113],[-248,99,110,115],[-231,98,111,112],[-168,99,115,119],[-122,102,117,127],[-84,105,122,133],[-44,102,118,129],[0,93,117,123],[31,82,109,107]],(x,y,z,a,c,j,u)=>{
   const f=Math.sin(u*51+y*.015)*3.3
   return [x+a*f,y+5*a*s,z-f*c,.92+.026*f,y<-248||a*s>.92?trim:shorts]
  },([y])=>[root,clamp((y+114)/145)],true)
  form(knee,sock,20,[[-451,31,40,42],[-411,36,46,49],[-386,38,47,47],[-363,36,46,50],[-333,39,48,51],[-292,44,49,58],[-248,54,52,79],[-202,63,56,92],[-170,67,60,97],[-144,67,61,90],[-112,64,62,78],[-92,63,63,70],[-78,65,64,70],[-65,66,64,67],[-63,59,56,59]],(x,y,z,a,c,j)=>[x*power+s*4*fade(y,-182,41),y,z,.96+.035*Math.cos(y*.5),j===11||j===12?trim:sock],([y])=>[ankle,(-y-393)/60],true)
  // Football last from heel through instep to an asymmetric toe box.
  const last=[[-69,3,5,3],[-62,37,39,51],[-44,50,49,56],[-18,53,48,56],[15,51,41,58],[45,50,28,57],[77,52,16,55],[109,59,8,54],[138,63,3,51],[165,56,0,47],[186,39,-8,40],[198,15,-16,33],[199,1,-24,25]]
  form(ankle,boots,20,last,(x,y,z,a,c)=>[x-s*9*fade(y,166,41),Math.max(-55,-z),-y,.9+.1*c,a*s>.8&&Math.abs(z-.22*y+12)<10?pale:boots])
  form(ankle,night,16,last,(x,y,z,a,c)=>[x*1.02-s*9*fade(y,166,41),-54-7*c+16*clamp((y-132)/66),-y,.86,c<0?trim:night])
  if(close){
   for(const dx of [-1,1])for(const f of [-28,73,117])form(ankle,night,7,[[-76,6],[-60,9],[-53,10]],(x,y,z)=>[x+dx*30,y,z-f])
   for(let j=0;j<4;j++)form(ankle,pale,8,[[-3,17,3],[0,23,4],[3,18,3]],(x,y,z)=>[x,y+34-5*j,z-39-13*j])
  }
  // Biceps, elbow crease, forearm extensors and wrist share a continuous surface.
  const layer=P.long
  form(arm,layer?jersey:skin,20,[[-551,28,27,26],[-522,32,32,32],[-490,33,37,36],[-446,37,43,42],[-408,39,46,49],[-378,46,52,55],[-336,50,54,56],[-309,47,49,51],[-285,43,44,51],[-269,45,45,50],[-237,52,56,58],[-212,56,63,61],[-173,59,65,68],[-124,61,62,70]],(x,y,z,a,c)=>[x*power+s*4*fade(y,-380,44),y,z+c*6*fade(y,-282,16),.97-.17*fade(y,-179,20)],([y])=>[elbow,(-y-240)/82],layer)
  form(arm,jersey,22,[[-185,63,66,68],[-180,70,73,74],[-171,71,74,75],[-158,71,75,77],[-109,74,83,82],[-63,79,86,85],[-25,80,90,90],[9,75,87,88],[34,65,73,72],[56,48,56,58],[66,29,38,35],[68,3,4,4]],(x,y,z,a,c,j)=>[x*power-s*26*clamp((y-8)/51),y-8*a*s,z,.96+.05*Math.sin(13*a),j<3||y>34?trim:jersey],([y],j,a)=>[torso,.43*clamp((y+35)/98)*clamp(.55-a*s)],true)
  const palm=P.keeper?pale:skin
  form(hand,palm,16,[[-88,12,29,30],[-72,21,40,38],[-47,25,39,37],[-19,27,34,34],[0,29,30,30],[17,29,33,31]],(x,y,z)=>[x,y,z,.94],([y])=>[elbow,(y+27)/47])
  if(close){
   for(let i=0;i<4;i++){
    const len=[65,73,68,52][i],dz=17*(i-1.5)
    form(hand,palm,8,[[-len,1],[-len+5,7],[-len*.62,8],[-len*.44,9],[-len*.17,9],[4,10]],(x,y,z)=>[x+s*(3-17*(y/len)**2),y-68+Math.abs(dz)*.11,z+dz,.97-.12*fade(y,-33,4)])
   }
   form(hand,palm,10,[[-79,3],[-72,9],[-45,12],[-29,14],[-13,8]],(x,y,z)=>[x-s*13,y,z-16+y*.39])
  }else form(hand,palm,10,[[-137,4,10],[-120,13,26],[-92,17,33],[-65,17,34]],(x,y,z)=>[x-s*7,y,z])
 }
 if(equipment)equipment(kit,R,k,P)
 const g=kit.finish()
 g.name=(ref?'Official':'Footballer')+'-'+seed+(close?'-detail':'-field')
 return g
}
