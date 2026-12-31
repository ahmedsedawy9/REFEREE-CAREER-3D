let preferred='ar'
try{preferred=localStorage.getItem('rc-menu-lang')||'ar'}catch{}
if(MableI18n.locales.includes(preferred))MableI18n.setLocale(preferred)
MableI18n.onChange(()=>{try{localStorage.setItem('rc-menu-lang',MableI18n.locale)}catch{}})

import {label} from './bilingual.js'
const extraLabels=[]
for(const element of document.querySelectorAll('#studio,#edit35,#begin,#toss,#orders33,#density,#density option,#link33')){
 const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){
 const node=walker.currentNode
 if(/[؀-ۿ]/.test(node.data)&&!node.parentElement.closest('[data-i18n]'))extraLabels.push([node,node.data])
 }
}
const density=document.querySelector('#density').parentElement.firstChild
extraLabels.push([density,density.textContent])
function localize(){
 document.querySelector('#studio').dir=MableI18n.locale==='ar'?'rtl':'ltr'
 for(const [node,source] of extraLabels)node.data=label(source)
}
localize();MableI18n.onChange(localize)
