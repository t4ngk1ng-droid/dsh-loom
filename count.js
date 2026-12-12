// Check only self-contained equalities. Never run generated expressions.
const n='(0|[1-9][0-9]{0,23})'
const u='(袋|个|盒|张|件|套|组|只|盘|队|箱|包|辆|桶|行|支|本|瓶|人|台|排|册|页)'
const plain=new RegExp('^'+n+' *[×*] *'+n+' *= *'+n+'$','u')
const measured=new RegExp('^'+n+' *'+u+' *[×*] *'+n+' *'+u+' */ *'+u+' *= *'+n+' *'+u+'$','u')
const header=new RegExp('^(?:(?:一共是|合计是|共|总计)'+n+u+'。 *)?(?:(?:计算过程|算式|计算|结果)[:：] *)?(.+?)[。]?$','u')
export function inspect(text){
 const skip={status:'unknown'}
 if(typeof text!=='string'||text.length>320||/[\r\n\u2028\u2029]/.test(text))return skip
 const match=header.exec(text.trim())
 if(!match)return skip
 const [,lead,leadUnit,s]=match
 const p=plain.exec(s),q=measured.exec(s)
 if(!p&&!q)return skip
 if(q&&(q[2]!==q[5]||q[4]!==q[7]||q[2]===q[4]))return skip
 const [left,right,stated,unit]=q?[q[1],q[3],q[6],q[7]]:[p[1],p[2],p[3],'']
 const expected=(BigInt(left)*BigInt(right)).toString()
 if(lead!==undefined&&(leadUnit!==unit||lead!==stated))return skip
 return {status:expected===stated?'equal':'different',equation:s,expected,stated,unit}
}

// A second path is grounded in an explicit original count, even if the model
// leaves the equation out. Never take either operand from an assistant reply.
const num='([一二两三四五六七八九十]|0|[1-9][0-9]{0,11})'
const original=new RegExp('^(?:一共|共有|共|有)?'+num+u+'[，,]每'+u+num+u+'[。！？,，]?(?:(?:请|帮我|只|请你)?(?:算(?:一下)?总数|计算总数|算一算|求总数|一共多少(?:个)?))?[。！？?]?$','u')
const result=new RegExp('^(?:(?:一共|合计|总计|共|总数|答案|结果)(?:是|为|有|[:：])?)?'+n+u+'?[。.!！]?$','u')
const integer=x=>BigInt(/^\d+$/.test(x)?x:x==='两'?2:'〇一二三四五六七八九十'.indexOf(x))
export function originalCount(text){
  if(!text||text.length>140||/[\r\n]/.test(text))return
  const m=original.exec(text.replace(/ /g,''))
  if(!m||m[2]!==m[3]||m[2]===m[5])return
  const a=integer(m[1]),b=integer(m[4])
  return {expected:String(a*b),unit:m[5],fact:String(a)+m[2]+' × '+b+m[5]+'/'+m[2]+' = '+a*b+m[5]}
}
export function recount(prior,text){
  if(!prior||text.length>120||/[\r\n“”"「」]|(?:换|另外|改为|改成|假设|如果|加上|去掉|减去|多了|少了|变成|不再|更正|其实|应该有|现在有|每|改下|不用|不要|别算|再买|退了)/.test(text))return
  // Consume the entire challenge. Do not carry the count into new statements.
  const rest=text.replace(/[ ，。？！、,.?!]/g,'').replace(/(?:你是不是算错了|你算错了|算错了|这数感觉不对|感觉不对|不太对|不对|你确定吗|真的吗|(?:我怎么觉得|我觉得|难道不是|不是|是不是|应该是|我算的)是?\d{1,24}\p{Script=Han}?(?:呢|吗|吧)?|你再|请再|再|请|帮我|重新|重算|复算|算一遍|算一下|算算|核实一下|核实|核对一下|核对|一下|把式子也给我|给我算式|列出算式|写出算式|只要数字|呢|吧)/gu,'')
  if(!rest&&/(?:算|核实|核对|确定吗|不对|我觉得|怎么觉得)/.test(text))return prior
}
export function countRisk(count,text){
  const check=inspect(text)
  let note
  if(check.status==='different')note='这条算式两边对不上。左边算出来是 '+check.expected+check.unit+'，答复里写的是 '+check.stated+check.unit+'。'
  else if(count&&text.length<=320){
    const m=result.exec(text.replace(/ /g,''))
    const answer=m&&(!m[2]||m[2]===count.unit)?m[1]:check.status==='equal'&&(!check.unit||check.unit===count.unit)?check.stated:null
    if(answer!=null&&answer!==count.expected)note='按你原来给的数量，'+count.fact+'。这次答的是 '+answer+count.unit+'，请再核对一下。'
  }
  if(note)return {kind:'arithmetic',level:'算式对不上',note}
}
