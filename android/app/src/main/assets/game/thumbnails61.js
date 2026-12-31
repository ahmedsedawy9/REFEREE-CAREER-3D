import {strips} from './competitions.js'
import {crestSVG,eyes,accents} from './insignia61.js'
// Local vector thumbnails for the controls. The field character stays in WebGL.
const palette={
 skin:['#da946c','#b9714c','#82462d','#603528','#f4c298'],
 hair:['#39261e','#151419','#99583b'],
 color:['#ffca09','#24dfca','#fa713d','#c497ff','#ff487f'],
 shorts:['#121a2b','#214579','#637084'],
 boots:['#161c28','#f6f8f9','#1cc8b3','#dbab42','#f8474c'],
 watch:['#263246','#aec5d9','#efb147','#24dccc'],
 audio:['#162335','#b6cfe6'],whistle:['#24273a','#c6d6dd','#f03f35','#fdc13f']
}
palette.trunks=palette.jersey=palette.stockings=strips
palette.socks=palette.shorts;palette.bag=[...palette.shorts,'#8974de']
export function thumbnail(key,i,k){
 const skin=palette.skin[k.skin||0],hair=palette.hair[k.hair||0],tone=palette[key]?.[i]||palette.color[k.color||0]
 const path=(d,c=tone)=>'<path d="'+d+'" fill="'+c+'" stroke="#c8dbf6" stroke-width=".65"/>'
 const line=(d,c='#e6f2ff',w=2)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>'
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 let art
 if(key==='pattern')return '<svg viewBox="0 0 32 32">'+path('M11 4L2 9L6 16L9 14V29H23V14L26 16L30 9L21 4Q16 10 11 4Z',strips[k.jersey]||tone)+(i?line(i===1?'M13 10V26M19 10V26':'M11 16H21M11 21H21','#ffe49a'):'')+'</svg>'
 if(key==='jersey')key='color'
 if(key==='stockings')key='socks'
 if(key==='trunks')key='shorts'
 if(key==='crest')return crestSVG(i,k.rank)
 if(key==='eyes')art=path('M1 16Q16 -2 31 16Q16 33 1 16Z','#f2eeee')+circle(16,16,8,eyes[i])+circle(16,16,4,'#151828')+circle(13,13,1.9,'white')
 else if(key==='accent')art=path('M10 5L1 10L5 17L9 14V28H23V14L27 17L31 10L22 5Z')+line('M3 12L6 16M29 12L26 16M12 5Q16 12 20 5M12 15H20',accents[i],2.2)
 else if(['cut','face','brow','beard','hair','skin'].includes(key)){
 const h=key==='hair'?tone:hair,f=key==='skin'?tone:skin,b=key==='beard'?i:0
 const cut=key==='cut'?i:0
 const locks=['M6 15V9Q7 2 16 2T26 9V15L22 9L10 10Z','M6 13V10Q10 0 21 4L26 9V13L22 8H11Z','M6 14Q0 5 9 5Q12 -2 17 3Q24 0 24 6Q31 6 26 14L23 9Q20 12 14 9L10 11Z','M6 14Q1 5 9 6L24 1Q28 5 26 14L23 8L9 11Z']
 const brow=key==='brow'?[.5,2,0][i]:.5
 art=path('M6 11Q7 4 16 5Q26 5 26 12L24 23Q16 34 8 23Z',f)+path(locks[cut],h)+circle(12,16,1.15,h)+circle(20,16,1.15,h)+line('M9 13l5 '+brow+' M23 13l-5 '+brow,h,key==='brow'&&i===2?2.5:1.4)+line('M14 22h4','#704034',1)
 if(b===1||b===2)art+=path('M6 15L11 23Q16 26 21 23L26 15L24 25Q16 35 8 25Z',h)
 if(b>=2)art+=line('M11 21Q16 18 21 21',h,2.6)
 if(key==='face')art='<g transform="translate(16 16) scale('+[1,.76,1.19][i]+' '+[1,1.09,.90][i]+') translate(-16 -16)">'+art+'</g>'
 }else if(key==='body')art=circle(16,6,4,skin)+path(['M6 14L13 10H19L26 14L24 29H8Z','M9 13L13 10H19L23 13L21 29H11Z','M3 14L12 10H20L29 14L22 29H10Z'][i])
 else if(key==='color'||key==='layer')art=path(key==='layer'&&i===2?'M10 5L2 9V26H7L9 14V28H23V14L25 26H30V9L22 5Z':'M10 5L1 10L5 17L9 14V28H23V14L27 17L31 10L22 5Z')+line('M12 5Q16 12 20 5M19 14H21','#151d30')+(key==='layer'&&!i?line('M12 19L16 14L20 19M16 16V25','#03182e'): '')
 else if(key==='shorts')art=path('M6 6H26L30 25L18 27L16 17L14 27L2 25Z')+line('M7 9H25','#efb938')
 else if(key==='socks')art=path('M15 3H26V24L11 29Q1 29 5 23L15 19Z')+line('M16 7H25',palette.color[k.color||0])
 else if(key==='boots')art=path('M4 9H10L17 16L28 19L30 24H3Z')+line('M7 25V27M24 25V27M10 18L13 15M14 20L17 17')
 else if(key==='watch')art=path('M11 1H21V31H11Z')+circle(16,16,10,tone)+circle(16,16,7,'#071021')+line('M16 12V16L20 18','#72f2f5')
 else if(key==='whistle')art=path('M10 9H29V15L20 18A9 9 0 1 1 10 9Z')+circle(10,18,4,'#52769c')
 else if(key==='audio')art=line('M5 17V13A11 11 0 0 1 27 13V23L18 28','#adc7df',2)+path('M3 13H9V23H3ZM23 13H29V23H23Z')+circle(17,28,2.5,tone)
 else if(key==='cards')art=path('M3 7H15V27H3Z','#ffce22')+path('M17 4H29V24H17Z','#f2363f')+(i?line('M4 11H14M18 8H28','#101529',3):'')
 else if(key==='flag')art=line('M6 3V30')+path('M7 4H29V20H7Z','#ffda19')+path('M7 4H18V12H7ZM18 12H29V20H18Z',i?'#ff3333':'#ff7022')
 else art=line('M10 9Q16 0 22 9')+path('M4 10H28L31 26H1Z')+line('M3 17H29','#f8c359')
 return '<svg viewBox="0 0 32 32" aria-hidden="true">'+art+'</svg>'
}
