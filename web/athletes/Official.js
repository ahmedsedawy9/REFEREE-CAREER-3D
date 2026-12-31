import {footballer} from './Footballer.js'
// The official shares the athlete's joint layout and has a tailored match shirt.
export function official(rig,kit,colors,close){
 return footballer(rig,kit,colors,close,officialGear)
}
// Uniform details follow the same skinned surface as the match official.
export function officialGear({form},R,k,P){
 const {torso,head,limbs}=R,ink=0x101624
 const casing=k.audio?0x7191ac:ink
 const metal=[ink,0xc6d6dd,0xcb3826,0xfdc13f][k.whistle||0]
 const watch=[ink,0x8eafc7,0xdf9736,0x24dccc][k.watch||0]
 const wrist=limbs[0].elbow
 // Earpiece caps, contrast shoulder tape and moulded heel detail.
 for(const side of [-1,1]){
  form(head,0x3e77a2,14,[[-10,4],[-7,9],[7,9],[10,4]],(x,y,z)=>[side*(121+x*.43),y-11,z])
  form(torso,P.trim,12,[[445,33,2],[448,39,3],[452,39,3],[454,33,2]],(x,y,z)=>[x+side*92,y,z-130+side*x*.29])
  const foot=limbs[side<0?0:1].ankle
  form(foot,0x789bc4,12,[[-37,12,3],[-29,26,4],[-24,19,4],[-20,6,2]],(x,y,z)=>[x,y,z+64-x*x*.007])
 }
 for(const x0 of [-9,0,9])form(wrist,0x8deeff,8,[[-2,2],[2,2]],(x,y,z)=>[-49+x*.4,y-224+x0,z*5])
 form(wrist,watch,20,[[-246,34,39],[-240,40,43],[-211,41,44],[-205,35,38]])
 form(wrist,ink,24,[[-10,20],[-6,27],[0,28],[4,24],[5,22],[6,1]],(x,y,z,s,c,i)=>[-42-y,x-224,z,1,i===4?0x74d6fc:i>4?0x092238:i===3?0x9db2ce:ink])
 for(const side of [-1,1]){
  form(head,casing,16,[[-42,6,14],[-34,16,23],[-14,17,30],[6,14,24],[19,7,15],[21,1,2]],(x,y,z)=>[x+side*105,y,z])
  form(torso,ink,14,[[404,35,4],[411,42,6],[415,41,6]],(x,y,z)=>[x+side*92,y,z-125])
 }
 form(head,ink,10,[[-68,4,5],[-66,4,5],[-60,4,5],[-56,4,5],[-42,4,6],[-23,4,6],[-9,3,4]],(x,y,z,s,c,i)=>[x+[34,61,92,106,112,110,108][i],y,z-[125,119,96,76,52,25,10][i]])
 form(head,ink,12,[[-78,5],[-74,15],[-64,15],[-58,5]],(x,y,z)=>[x+34,y,z-125])
 // Recessed placket, pocket panels and trim are part of the mesh.
 for(const side of [-1,1]){
  form(torso,P.jersey,16,[[336,21,2],[346,38,4],[392,41,5],[405,40,4]],(x,y,z)=>[x+side*92,y,z-113-(y-336)*.23,.83])
 }
 form(torso,ink,10,[[406,4],[474,4],[530,4],[547,6]],(x,y,z)=>[x,y,z-149+Math.max(0,y-474)*.36])
 form(torso,metal,12,[[366,3],[371,14],[383,16],[392,9],[412,7],[415,2]],(x,y,z)=>[x+92,y,z-139])
}
