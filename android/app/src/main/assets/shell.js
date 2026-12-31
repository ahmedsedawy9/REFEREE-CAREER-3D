(()=>{
  if (window.rcShellReady) return
  window.rcShellReady=true
  const id=k=>document.getElementById(k)
  const send=value=>window.prompt('rc-display',value)
  const match=()=>!['ready','end'].includes(document.body.dataset.mode)
  function orient(){
    const pref=id('orientation')?.value||'landscape'
    send(match()?pref:'auto')
    if(id('rotateNote')) id('rotateNote').textContent=''
  }
  let immersive=send('query')==='on'
  function paint(){
    for(const k of ['expandScreen','splashExpand'])if(id(k))id(k).hidden=true
    if(id('full')){
      const en=document.documentElement.lang==='en'
      id('full').textContent=immersive?(en?'Show system bars':'إظهار أشرطة النظام'):(en?'Full screen':'ملء الشاشة')
    }
  }
  document.addEventListener('click',e=>{
    if(!e.target.closest('#full,#expandScreen,#splashExpand'))return
    e.preventDefault();e.stopImmediatePropagation()
    immersive=send(immersive?'show':'hide')==='on'
    paint()
  },true)
  document.addEventListener('change',e=>{
    if(e.target.id==='orientation')orient()
    if(e.target.id==='gameLang'||e.target.id==='locale')setTimeout(paint)
  })
  new MutationObserver(orient).observe(document.body,{attributes:true,attributeFilter:['data-mode']})
  new MutationObserver(paint).observe(id('pause'),{attributes:true,attributeFilter:['hidden']})
  window.addEventListener('pitch-ready',()=>{paint();orient()})
  orient();paint()
})()
