// Badge paths are shared by the cloth patch, ID and selectors.
const shield='M16 1L29 6V15Q29 25 16 31Q3 25 3 15V6Z'
const motifs=[
 'M7 10H25V13H7ZM16 15L22 20L16 25L10 20Z',
 'M16 5L18.7 12L26 12L20 16.8L22.3 24L16 19.6L9.7 24L12 16.8L6 12L13.3 12Z',
 'M17 5L7 17H14L12 26L25 12H18L21 5Z'
]
export const eyes=['#452817','#95612d','#416e60','#406b90']
export const accents=['#101625','#f8fbff','#f7bd41','#95243f']
function drawing(index,rank){
 return [[shield,'#07142b'],['M16 3L27 7V15Q27 24 16 29Q5 24 5 15V7Z',['#f2f7ff','#abc7e1','#ffcb59'][Math.min(2,rank||0)]],['M16 5L25 8V15Q25 22 16 27Q7 22 7 15V8Z','#133769'],[motifs[index]||motifs[0],index===1?'#ffcf52':'#ffffff']]
}
export function crestSVG(index,rank){
 return '<svg viewBox="0 0 32 32" aria-hidden="true">'+drawing(index,rank).map(([d,c])=>'<path fill="'+c+'" d="'+d+'"/>').join('')+'</svg>'
}
export function stamp(canvas,index,rank){
 const ctx=canvas.getContext('2d')
 ctx.save();ctx.clearRect(0,0,canvas.width,canvas.height);ctx.scale(canvas.width/32,canvas.height/32)
 for(const [path,color] of drawing(index,rank)){ctx.fillStyle=color;ctx.fill(new Path2D(path))}
 ctx.restore()
}
