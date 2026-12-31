// Parametric portrait. Jaw, cranial breadth, midface, eye spacing, nose,
// hairline and brow arc vary independently of the complexion palette.
export function portrait({form,sheet,close},{head:H},k,{skin,hair,iris,seed}){
 const wave=Math.sin(seed*17.2),jaw=[1,.89,1.12][k.face]||1
 const width=1+.048*wave,eye=36+3*Math.cos(seed*5),depth=1+wave*.055
 const lips=0x8c463e,shadow=0x44251f
 const sq=x=>x*x,gauss=x=>Math.exp(-x*x)
 const shape=[[-121,5,84,-69],[-117,27,94,-39],[-109,44,99,6],[-97,59,100,33],[-86,67,98,54],[-74,72,100,72],[-66,76,101,82],[-55,78,99,94],[-44,80,99,103],[-35,83,99,108],[-24,86,101,112],[-14,87,101,115],[-5,86,99,117],[4,84,99,118],[12,84,101,119],[21,85,105,119],[31,86,104,118],[54,87,100,114],[73,83,96,105],[92,74,86,94],[108,60,70,80],[121,40,42,57],[126,2,2,4]]
 form(H,skin,52,shape,(x,y,z,s,c)=>{
  const v=Math.abs(x)
  x*=width*(1+(jaw-1)*gauss((y+88)/37))
  let shade=.97
  if(c>0){
   const socket=gauss((v-eye)/22)*gauss((y-1)/12)
   z-=c*(6*gauss((v-48)/27)*gauss((y+24)/15)+7*gauss((v-31)/27)*gauss((y-15)/8)+4*gauss((y+68)/21)-5*socket+11*gauss(v/12)*gauss((y+15)/32))
   z-=c*s*s*13
   shade+=.084*gauss((v-41)/18)*gauss((y+19)/9)-.085*gauss((v-65)/11)*gauss((y+54)/24)
   shade-=.29*socket+.24*gauss((y+49)/6)*gauss(v/19)+.18*gauss((y+86)/6)*gauss(v/25)
  }
  // Pigment sits on the cheek itself so the stubble cannot pierce the jaw.
  const beard=(k.beard===1||k.beard===2)&&y<(-85+43*(1-Math.max(0,c)**4)+20*gauss((v-82)/8))&&c>-.32
  return [x,y,z,shade*(beard?.8+.17*Math.sin(x*2+y):1),beard?hair:skin]
 })
 // Nasal ridge and wings
 form(H,skin,18,[[-48,4,108,-96],[-45,14,120,-95],[-40,16,125,-93],[-35,14,129,-96],[-30,12,130,-96],[-20,10,121,-93],[0,9,110,-90],[17,5,107,-95]],(x,y,z,s,c)=>[x*depth,y,z-(depth-1)*18,c>.1&&y<-40?.62:1])
 for(const side of [-1,1]){
  const ear=(x,y,z)=>[side*85+x*width,y-13,z-3+x*side*.33,.87]
  form(H,skin,14,[[-31,4,6],[-25,9,9],[-12,12,11],[5,15,14],[22,14,13],[30,10,8],[32,2,3]],ear)
  if(close)form(H,skin,10,[[-16,1,3],[-6,5,8],[11,7,10],[20,2,6]],(x,y,z)=>[side*94+x,y-12,z-10,.49])
  if(close)form(H,shadow,8,[[-46,1,1],[-44,4,3],[-42,2,1]],(x,y,z)=>[side*10+x,y,z-118])
  // Taper the eyelids around an almond-shaped visible sclera.
  function stroke(mat,span,at,fn,n=16){
   sheet(H,mat,n,[-1,0,1],(row,s,c,j,u)=>{
    const t=u*2-1,r=Math.sqrt(Math.max(0,1-t*t))
    const [y,z,h]=fn(t,r)
    return [at+t*span,y+row*h*r,z+(j===1?0:1.1)]
   },null,false,false)
  }
  const orbit=(t,r)=>-97+side*t*8+sq(t)*3-3*r
  stroke(skin,21,side*eye,(t,r)=>[t*side*1.6-1,orbit(t,r)+.65,10])
  stroke(0x40271f,17,side*eye,(t,r)=>[t*side*1.4,orbit(t,r),5.9])
  stroke(0xddd3c7,15.5,side*eye,(t,r)=>[-.8+t*side*1.4,orbit(t,r)-.9,4.2])
  for(const [mat,size,d] of [[iris,5.3,1.8],[0x171319,3.1,2.6],[0xffffff,1.25,3.6]]){
   if(!close&&d>2)continue
   stroke(mat,size,side*eye-(d>3?1.4:0),(t,r)=>[d>3?1.4:0,-100-d+t*side*size*.39,size*.82],10)
  }
  if(close){
   stroke(0x44231e,15,side*eye,(t,r)=>[1.5+3.7*r+t*side,orbit(t,r)-1.3,1.05])
   stroke(skin,17,side*eye,(t,r)=>[-3-4*r+side*t,orbit(t,r)-.45,1.25])
  }
  stroke(hair,23,side*eye,(t,r)=>[15+(k.brow===1?6:3)*r+side*t*(k.brow===2?-3:2),-106+side*t*11+t*t*3,k.brow===2?5:3.9])
 }
 function mouth(mat,h,w,y0,z0){
  sheet(H,mat,20,[-1,0,1],(r,s,c,j,u)=>{
   const t=u*2-1,a=1-t*t
   return [w*t,y0+(1.3+wave)*t*t+a*(r*h+1.2*gauss((Math.abs(t)-.23)/.18)),z0+6*t*t+Math.abs(r)]
  },null,false,false)
 }
 mouth(lips,4,25,-66,-106);mouth(0xa75b51,4,23,-72,-106);mouth(shadow,1.1,26,-69,-107.5)
 if(k.beard>=2)mouth(hair,4.2,26,-59,-107)
 if(close&&k.cut!==1){
  // Directional locks following the crown surface, swept across the part.
  for(let i=-9;i<=9;i++){
   const a=i/9,h=k.cut===3?23:k.cut===2?18:7
   const lift=h*(1-a*a)
   form(H,hair,9,[[0,1,2],[15,8,7],[34,10,9],[54,10,12],[72,10,11],[90,8,10],[112,1,2]],(x,y,z,s,c,j)=>{
    const sweep=k.cut===3?-28:4*a
    return [x+width*a*(74-23*y/112)+sweep*y/112,50+Math.sin(y*.015)*74+lift*y/112-19*a*a,z-96*(1-(y/118)**1.7)*(1-.39*a*a)-lift*.34,.87+.36*s+.17*Math.cos(i*1.8)]
   })
  }
 }
 const cut=k.cut||0,amount=[6,0,18,13][cut]
 // Hairline rises at temples and follows the occiput down to the nape.
 form(H,hair,close?100:42,[[0,87,102,121],[12,90,105,124],[32,91,107,124],[54,86,101,117],[75,72,86,98],[88,53,63,73],[98,32,40,47],[102,1,1,2]],(x,y,z,s,c,j,u)=>{
  const t=y/102,q=2*Math.PI*u,crest=cut===3?1-s:.7
  const hairline=-14+62*c+14*gauss((Math.abs(s)-.65)/.22)-14*gauss((c-.27)/.13)+2*Math.sin(q*15)+4*s
  const ridge=Math.sin(q*17+t*6)*Math.sin(3.14*t)
  const strand=Math.cos(q*39+t*9)
  const fade=cut===1?.47:1
  const tuft=Math.sin(q*11+t*3)*Math.sin(t*3.14)*3*fade
  const curls=cut===2?Math.sin(q*13+t*5)*Math.cos(q*5-t*9)*5:0
  return [x*width*(1+amount*.003)+t*(cut===3?-22:wave*4)+s*(curls+tuft),hairline*(1-t)+t*(131+amount*crest)+Math.sin(t*3.14)*(24-16*c)+ridge*2+curls+tuft+strand,z-c*(curls+amount*.44+tuft+strand),.75+.22*ridge+.18*strand]
 })
}
