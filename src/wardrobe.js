// The worn kit remains flat for match reports and older saves.
const fields=['pattern','number','color','shorts','layer','socks','boots','crest','accent']
export function otherKit(k){
 const reserve=Object.fromEntries(fields.map(key=>[key,k[key]??(key==='number'?1:0)]))
 return {...k,...reserve,...(k.reserve||{color:k.color===1?0:1}),alternate:!k.alternate,reserve}
}
