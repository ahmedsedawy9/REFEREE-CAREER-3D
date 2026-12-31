// One event-driven pose controller for the weighted athletes and supporting cast.
export function controller({ref,chief,n,body,root,torso,head,limbs,cast,ground,card,ribbon,board,boardMap,fabric,neck}){
 let last=''
 let crouch=0,holding=0,whistling=0,stopLean=0
 let mood=n*.95,fall=0,raise=0,flag=0,appeal=0,joy=0,point=0,listen=0,kick=0,reach=0,carry=0,oldYaw=0,bank=0,cardType=0
 let phase=n,weight=0,pace=0,ax,az,ex
 const gesture=(f,x,z,e)=>{ax+=(x-ax)*f;az+=(z-az)*f;ex+=(e-ex)*f}
 return function animate(dt,p,number){
 mood+=dt
 if(board){
 board.visible=!!p.board
 if(p.board&&p.sign&&last!==p.sign){
 last=p.sign
 let ctx=boardMap.image.getContext('2d')
 ctx.fillStyle='#060913';ctx.fillRect(0,0,256,112);ctx.font='bold 86px monospace';ctx.textAlign='center'
 let pair=last.split('/')
 ctx.fillStyle='#4afe64';ctx.fillText(pair.at(-1),pair.length===2?191:128,83)
 if(pair.length===2){ctx.fillStyle='#ff3434';ctx.fillText(pair[0],62,83)}
 ctx.fillStyle='#0008'
 for(let x=0;x<256;x+=5)ctx.fillRect(x,0,1,112)
 for(let y=0;y<112;y+=5)ctx.fillRect(0,y,256,1)
 boardMap.needsUpdate=true
 }
 }
 const rate=p.speed||0
 const follow=1-Math.exp(-dt*(rate>pace?11:18))
 stopLean+=((p.recorded?0:Math.min(1,Math.max(0,(pace-rate)/4)))-stopLean)*(1-Math.exp(-dt*13))
 if(chief&&!p.recorded&&p.whistle)p.whistle=Math.max(0,p.whistle-dt)
 whistling+=((p.whistle>0&&!p.card?1:0)-whistling)*(1-Math.exp(-dt*15))
 if(p.recorded){
 phase=p.phase;weight=p.weight;pace=weight*5
 }else{
 pace+=(Math.min(10,p.speed||0)-pace)*follow
 weight+=(Math.min(1,pace/3.8)-weight)*follow
 phase=(phase+dt*(4+Math.min(12,pace*1.68))/(.55+.45*body.scale.y)*Math.min(1,pace*2))%(2*Math.PI)
 p.phase=phase;p.weight=weight
 }
 const yaw=body.rotation.y
 const turn=Math.atan2(Math.sin(yaw-oldYaw),Math.cos(yaw-oldYaw))
 oldYaw=yaw
 bank+=((p.recorded?0:Math.max(-.16,Math.min(.16,turn*.032/Math.max(.009,dt)))*weight)-bank)*follow
 const blend=p.recorded?1:1-Math.exp(-dt*11)
 fall+=(Number(!!p.fall)-fall)*(p.recorded?1:1-Math.exp(-dt*(p.fall?7:4.6)))
 raise+=(Number(!!p.card)-raise)*blend
 flag+=(Number(!!p.signal)-flag)*blend
 appeal+=(Number(!!p.protest)-appeal)*blend
 joy+=(Number(!!p.celebrate)-joy)*blend
 point+=(Number(!!p.point)-point)*blend
 listen+=(Number(!!(p.listen||p.comms))-listen)*blend
 reach+=(Number(!!p.reach)-reach)*blend
 carry+=(Number(!!p.board)-carry)*blend
 const extension=p.kick?Math.sin(Math.min(1,p.kick/.29)*Math.PI)*(p.strike||.82):0
 kick+=(extension-kick)*(p.recorded?1:1-Math.exp(-dt*32))
 const h=p.duel,val=h?.value||0,dir=h?.sign||1
 const amount=name=>h?.type===name?val:0
 const slide=amount('slide'),poke=amount('poke'),lean=amount('shoulder')+amount('shield')
 const armPlay=amount('pull')+amount('push'),stagger=amount('stumble')+amount('evade')
 const stretch=amount('stretch'),header=amount('header')
 if(p.down!=null)fall=p.down
 const stride=weight*(1-fall)*(1-.91*slide-.7*poke-.46*stagger),v=Math.sin(phase)*stride,run=Math.min(1,Math.max(0,(pace-2.8)*.23))
 const leap=p.jump?Math.max(0,Math.sin(Math.PI*p.jump/.38)):0
 const bounce=Math.max(0,Math.sin(mood*(6+n%3)+n))*joy
 crouch+=(Number(!!p.kneel)-crouch)*(1-Math.exp(-dt*10))
 holding+=(Number(!!p.holding)-holding)*blend
 const lift=leap*(.31+.055*header)+bounce*.19
 root.position.y=.937-stride*(.036+.027*Math.cos(phase*2))+lift-.692*fall-.467*crouch
 root.rotation.x=fall*1.39+.083*stopLean
 root.rotation.z=bank+.032*v+fall*(number%2?.18:-.18)
 torso.rotation.y=.171*v+.04*Math.sin(mood*2)*joy+appeal*.19*Math.sin(mood*3)+.19*raise
 torso.rotation.x=-.045-weight*(.08+.12*run)+.017*Math.sin(mood*2.7)-.22*fall+.09*raise-.83*crouch
 head.rotation.y=.07*Math.sin(mood*1.8)+appeal*.19*Math.sin(mood*5)-.35*bank
 head.rotation.x=.06*weight+.15*fall+.115*whistling+.12*listen-.08*joy
 head.rotation.y+=.16*listen-.14*point+bank*.4
 torso.rotation.y+=.21*kick+.085*bank-.1*point
 torso.rotation.z=.085*bank-.075*kick+.065*raise
 if(fabric)fabric.scale.z=1*(1+weight*.018*Math.sin(phase*2+.45)+.008*Math.cos(mood*3.2))
 if(fabric)fabric.scale.x=1+.008*weight*Math.sin(phase+.3)
 // The boot target is shared with the swept collision test.
 const tackle=slide+poke,reachZ=h?.len||0
 root.position.y-=.755*slide+.155*poke+.07*lean+.115*stagger
 root.rotation.x+=.17*slide-.18*stagger
 root.rotation.z+=dir*(.18*slide-.12*lean+.21*stagger+.13*stretch)
 torso.rotation.x+=.66*slide-.33*poke-.23*armPlay+.26*stretch-.16*header
 torso.rotation.y+=dir*(.25*lean-.33*armPlay+.24*stretch)
 torso.scale.z=1+.14*stretch-.034*lean
 torso.scale.y=1+.036*stretch-.035*stagger
 head.rotation.x-=.22*header+.15*slide
 head.rotation.y+=dir*(.22*lean-.3*stagger)
 cast.scale.x=2.65+fall*.7-.38*lift;cast.scale.y=1.24+.13*lift
 cast.rotation.z=-body.rotation.y+.4
 ground.scale.x=1.27-lift;ground.scale.y=.82+fall*.74-lift
 if(card){
 if(p.card)cardType=p.card
 card.visible=raise>.22;if(ribbon)ribbon.visible=card.visible&&ribbon.userData.stripe;card.material.color.set(cardType===2?0xff1710:0xffd300)
 }
 for(let {s,thigh,knee,arm,elbow,ankle} of limbs){
 const cycle=Math.cos(phase)*s
 const swing=Math.max(0,cycle)*stride
 const strike=s===1?kick:0
 const bend=2.04*crouch+.12+.17*stride+(.69+.55*run)*swing+leap*(s>0?.64:1.02)+.24*stopLean
 thigh.rotation.x=bend*.52+v*s*(.49+.15*run)+strike*.83+fall*(s>0?.18:-.32)
 thigh.rotation.z=s*(.075+.14*fall)
 knee.rotation.x=-bend*(1-strike*.81)-fall*.37
 ankle.rotation.y=s*.05+strike*.23
 ankle.rotation.x=-(thigh.rotation.x+knee.rotation.x)*.7-.37*swing+.24*strike
 ax=-.12-v*s*(.5+.22*run)-.16*stopLean,az=.15+weight*.09+.29*kick+.19*stopLean,ex=.21+stride*.76+run*.42
 if(appeal>.005)gesture(appeal,.51+.12*Math.cos(mood*3),.98+.25*Math.sin(mood*4+s),.68+.37*Math.sin(mood*5))
 if(reach>.005)gesture(reach,0,1.5,0)
 if(joy>.005)gesture(joy,.16,(n%3===0?1.55:2.58)+.21*Math.sin(mood*5+s),.22)
 if(leap)gesture(leap,.27,1.1,.72)
 if(fall>.005)gesture(fall,.81+.28*s,1.19,.56+.21*s)
 if(s===1){
 gesture(holding,.45,.34,1.15)
 gesture(point,p.penSignal?1.16:1.61,.32,.08)
 gesture(whistling,1.14,-.47,2.19)
 gesture(flag,0,p.signal===2?1.86:p.signal===3?2.65+.42*Math.sin(mood*11):3.05,0)
 gesture(raise,0,2.98,.04)
 }else gesture(listen*(1-whistling),1.94,.29,2.13)
 gesture(crouch,.69,.15,.2)
 gesture(carry,0,2.84,0)
 if(tackle){
 const k=Math.min(1,tackle*1.6)
 const front=s===dir
 const x=front?Math.max(.02,reachZ-.108):.11+.25*slide
 const drop=Math.max(.08,root.position.y-.09)
 const flex=Math.acos(Math.min(1,Math.hypot(x,drop)/.861))
 const hip=Math.atan2(x,drop)+flex-root.rotation.x
 thigh.rotation.x+=(hip-thigh.rotation.x)*k
 thigh.rotation.z+=(s*(front?.035:.15+.39*slide)-thigh.rotation.z)*k
 knee.rotation.x+=(-2*flex-knee.rotation.x)*k
 ankle.rotation.x+=(-hip+2*flex-root.rotation.x+.72*slide-ankle.rotation.x)*k
 gesture(tackle,-.55,.95,.4)
 }
 if(stagger){thigh.rotation.x+=stagger*(s===dir?.67:-.29);knee.rotation.x-=.59*stagger;gesture(stagger,.54+s*.65,1.16,.28)}
 if(lean)gesture(lean,.1,s===dir?.07:.88,1.04)
 if(armPlay&&s===dir)gesture(armPlay,1.19,-.24,.32)
 if(stretch)gesture(stretch,.54,.82,.56)
 if(header)gesture(header,-.16,1.05,.63)
 if(ref&&s===-1)arm.rotation.order='ZXY';arm.rotation.x=ax;arm.rotation.z=s*az;elbow.rotation.x=ex
 }
 if(neck){
  neck.rotation.y=head.rotation.y*.29;head.rotation.y*=.71
  neck.rotation.x=head.rotation.x*.26;head.rotation.x*=.74
  torso.scale.z*=1+weight*.012*Math.sin(phase*2+.45)+.007*Math.cos(mood*3.2)
  for(const {hand,s} of limbs){
   hand.rotation.x=-.09-.11*stride+.16*appeal
   hand.rotation.z=s*(.07+.05*stride)
  }
 }
 }
}
