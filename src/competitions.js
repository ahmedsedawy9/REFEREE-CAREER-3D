// id, appointment tier, knockout, four editable simulation names, pressure
export const competitions=[
 ['egy3',0,false,['Nile','Delta','Sahel','Wadi'],1],
 ['localCup',0,true,['Suez','Giza','Fayoum','Minya'],1],
 ['egy2',1,false,['Tanta','Mansoura','Aswan','Qena'],2],
 ['egy1',2,false,['Cairo','Alexandria','Ismailia','Port Said'],3],
 ['egyCup',2,true,['Cairo','Suez','Giza','Aswan'],3],
 ['eng',2,false,['London','Manchester','Liverpool','Leeds'],3],
 ['esp',2,false,['Madrid','Barcelona','Sevilla','Valencia'],3],
 ['ita',2,false,['Roma','Milano','Napoli','Torino'],3],
 ['ger',2,false,['Berlin','Munich','Bremen','Dortmund'],3],
 ['fra',2,false,['Paris','Lyon','Nice','Lille'],3],
 ['cafCup',3,true,['Accra','Cairo','Rabat','Lagos'],3],
 ['caf',3,true,['Tunis','Cairo','Casablanca','Dakar'],4],
 ['europa',3,true,['Lisbon','Lyon','Rome','London'],4],
 ['ucl',3,true,['Madrid','Munich','Paris','Milano'],5],
 ['afcon',4,true,['Egypt','Nigeria','Morocco','Senegal'],4],
 ['nations',4,true,['Spain','Italy','Germany','France'],4],
 ['world',4,true,['Egypt','Argentina','Brazil','France'],5]
]
export const officials=['عمر سالم','علي حمد','طارق فوزي','رامي سعد','جمال حسن','يحيى سمير','وليد يوسف','عمرو محمود']
export function season(){
 return {year:1,round:0,results:[],bracket:[[[0,1],[2,3]],[[0,2],[3,1]],[[3,0],[1,2]]]}
}
export function roundResult(state,c,score){
 const pair=state.bracket[state.round],winners=[]
 pair.forEach(([h,a],i)=>{
 let [x,y]=i?[Math.floor(Math.random()*4),Math.floor(Math.random()*4)]:score
 let shoot=c[2]&&x===y?(Math.random()<.5?1:2):0
 state.results.push({h,a,x,y,shoot})
 winners.push(x>y||shoot===1?h:a)
 })
 if(c[2]&&!state.round)state.bracket=[pair,[winners]]
 state.round++
 if(c[2]&&state.round===2)state.champion=winners[0]
}
export function table(state){
 const rows=[0,1,2,3].map(i=>({i,n:0,f:0,a:0,p:0,w:0}))
 for(const {h,a,x,y} of state.results)for(const [i,j,k] of [[h,x,y],[a,y,x]]){
 const r=rows[i];r.n++;r.f+=j;r.a+=k;r.p+=j>k?3:j===k?1:0;r.w+=Number(j>k)
 }
 return rows.sort((a,b)=>b.p-a.p||(b.f-b.a)-(a.f-a.a)||b.f-a.f)
}

// The roster slot is permanent. A shirt number is a match attribute, never a role.
export const silhouettes=[
 {face:0,body:0,cut:0,beard:0,brow:0,height:180},
 {face:1,body:1,cut:3,beard:0,brow:1,height:176},
 {face:2,body:2,cut:1,beard:2,brow:2,height:188},
 {face:0,body:2,cut:2,beard:1,brow:1,height:183},
 {face:2,body:0,cut:3,beard:3,brow:0,height:174},
 {face:1,body:0,cut:1,beard:1,brow:2,height:191}
]
export const strips=['#165bea','#db2141','#148563','#792db7','#ef7825','#13305a','#e4bf25','#efeff6','#151e29','#269da9']
export function squadKey(i,club){return competitions[i][0]+'-'+club}
export function playerLook(d,i,club,slot,defaults=false){
 const id=squadKey(i,club),seed=(i*4+club)*19+slot
 const archetype=(seed*5+Math.floor(seed/7))%silhouettes.length
 const base=silhouettes[archetype],keeper=slot===1
 const color=(club+i*3)%6
 const uniform=keeper?{jersey:[9,3,6,8][club],trunks:8,stockings:8,pattern:1}:
 {jersey:color,trunks:club%2?7:8,stockings:color,pattern:(i+club)%3}
 const profile=defaults?null:d.squads?.[id]
 return {...base,skin:(seed*3+club)%5,eyes:seed%4,hair:(seed+club)%3,boots:seed%5,number:slot,
 height:keeper?187+seed%7:base.height+seed%5-2,...uniform,
 ...profile?.[keeper?'keeper':'kit'],...profile?.players?.[slot],slot,club,i}
}
export function dressSquads(d,offer){
 offer.squads=offer.pair.map(club=>Array.from({length:17},(_,j)=>playerLook(d,offer.i,club,j+1)))
}
export function assignSquads(m,models,fresh){
 const offer=m.prep?.offer
 for(let i=0;i<22;i++){
  const p=m.players[i],list=offer?.squads?.[p.team]
  if(fresh&&list)p.n=list[p.role-1].number
  models[i].register(list,p.n)
 }
 if(fresh&&offer?.squads)m.bench=offer.squads.map(list=>list.slice(11).map(p=>p.number))
}
