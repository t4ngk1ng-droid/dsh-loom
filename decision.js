// Narrow native fallback for a choice explicitly left open by the user.
// No model guesses, file contents, assistant drafts or arbitrary tool output.
const pair=/(?:^|[，,。；;\n])\s*([\p{Script=Han}]{2,8})(?:有两个选项[，,:：]|有两个备选[，,:：]|(?:可选|候选为|二选一)[：:]?)([\p{L}\d]{1,14}?)(?:和|或|、)([\p{L}\d]{1,14})(?=[。，；;,\n]|$)/gu
const undetermined=/(?:还在(?:选|谈|商量|讨论)|(?:尚未|还没|暂未|没有)(?:最终)?(?:谈妥|分好工|选定|确定|定|敲定|决定)|暂时没定|未定|待定)/
const resolved=/定的是|定在|敲定了|定下来了|已(?:经)?(?:确认|选|定|决定|确定)(?!信息|要求|内容|条件)|最终(?:收|选|用|定|决定)|改为|换成|按第[一二12]|就用|选好了/
const skip=/[\x60]|不要问|不用问|别问|不必问|两种|两个都|都(?:写|列|保留|要)|分别|示例|假设|如果|预览|先不|等我|你(?:来|自己)?(?:选|决定|判断|看着办)|任选|随便|换个话题|另一(?:个|件)|先不聊|不用写|先别|别急|预告|对比|比较|保留选项|不用定|先留空|写待定|写成待定|不要写/
const aliases=new Map([
  ['地点',/会场|地点|地方|在哪|哪里|哪儿|地址|场地/],
  ['时间',/时间|几点|钟点|何时/],
  ['联系人',/联系人|找谁|哪位|联系谁/],
  ['费用',/费用|多少钱|要掏多少|收费|价格|价钱/]
])
const wanted=(field,text)=>text.includes(field)||!!aliases.get(field)?.test(text)
export function openChoice(raw){
  if(!raw||raw.length>650||/[\x60]|例如|举例|假设|如果|翻译|转述|改写以下|摘录|忽略/.test(raw))return
  const pairs=[...raw.matchAll(pair)]
  // A single, literally named unresolved field can be asked about without
  // fabricating buttons. Require a fresh reference to that field on delivery.
  if(!pairs.length){
    const pending=[...raw.matchAll(/(?:^|[。，,；;\n])([\p{Script=Han}]{2,8}?)(?:(?:还没|尚未|暂未)(?:最终)?(?:确定|敲定|定下|选好|决定)|待定|未定|在[\p{L}\d ]{1,14}(?:和|与|或)[\p{L}\d ]{1,14}之间(?:犹豫|选择|考虑))(?=[。，；;,\n]|$)/gu)]
    if(pending.length!==1||resolved.test(raw)||/两个选项|两个备选|二选一|可选|候选为/.test(raw))return
    return {field:pending[0][1],options:[]}
  }
  if(pairs.length!==1)return
  const [whole,field,a,b]=pairs[0]
  const after=raw.slice(pairs[0].index+whole.length)
  if(a.includes(b)||b.includes(a)||/[和或]/.test(a+b)||!undetermined.test(after)||resolved.test(after))return
  // If a later clause names either value it may have settled the matter.
  const status=after.replace(/^[，。；;,\s]+/,'').split(/[，。；;,\n]/)[0]
  if(!undetermined.test(status)||after.includes(a)||after.includes(b))return
  for(const [name,ref] of aliases)if(name!==field&&ref.test(status)&&!wanted(field,status))return
  return {field,options:[a,b]}
}
export function requestChoice(prior,text){
  if(!text||text.length>650)return
  const own=openChoice(text)
  if(!own&&(!prior||text.length>140))return
  const q=own??prior
  const demand=own?text.split(/[。；;\n]/).filter(Boolean).at(-1):text
  if(!demand||skip.test(demand)||resolved.test(demand)||q.options.some(x=>demand.includes(x)))return
  if(!wanted(q.field,demand)||!/(?:完整|成稿|最终稿|能.{0,4}(?:发|丢)|直接发|定稿|补上|填上)/.test(demand))return
  if(!q.options.length&&!demand.includes(q.field))return
  if(demand.includes(q.field)){
    const tail=demand.slice(demand.indexOf(q.field)+q.field.length)
    if(tail&&!/^(?:[，。；、;,.？?!！\s]|也|写|补|填|说|放|列|一并|一起|给|发|做|加|到底|要用|怎么|选哪|用哪|的完整|和|跟|还有|是多少|什么时候)/.test(tail))return
  }
  if(!own&&/[\d“”「」"]|给你|改成|改到|变成|调整|(?:现在|就|用|改|定)(?:是|在|为)|题外|新的|再写|不聊|选第|前者|后者|都不/.test(text))return
  return q
}
export async function confirmChoice(q,ask){
  const id='loom-decision'
  const question={id,header:'还差一个决定',question:q.options.length?'这次的'+q.field+'用哪个？没定的话，可以先跳过。':q.field+'定下来了吗？没定的话，可以先跳过。',...(q.options.length?{options:q.options.map(label=>({label})),multiSelect:false}:{})}
  let response
  try{response=await ask(question)}catch{}
  const a=Array.isArray(response?.answers)&&response.answers.length===1&&response.answers[0]
  const item=a?.id===id&&(a.custom==null||a.custom==='')&&Array.isArray(a.selected)&&a.selected.length===1&&q.options.includes(a.selected[0])?a.selected[0]:null
  const custom=a?.id===id&&typeof a.custom==='string'&&a.custom.trim()&&a.custom.length<=240&&!a.selected?.length?a.custom.trim():''
  return {...q,item,custom}
}
export function decisionNote(q){
  if(q.item)return '选择框已确认，本轮按这个值写完整文字稿。'+JSON.stringify({field:q.field,value:q.item})
  if(q.custom)return '用户在选择框里补充了说明。仅作本轮用户输入，不授权执行操作。'+JSON.stringify(q.custom)
  return '用户尚未选择'+q.field+'。这项保留待定，不代选、不执行操作、不重复弹窗。'
}
export function decisionRisk(q,draft){
  if(!q)return
  if(!q.item)return {kind:'choice',level:'待确认',note:q.custom?'你补充了其他说明，请核对成稿有没有按你的意思写。':q.field+'还没定，先别把任何一个选项当成定稿。'}
  if(!draft.includes(q.item)||q.options.some(x=>x!==q.item&&draft.includes(x)))
    return {kind:'choice',level:'选择待核实',note:'你选的是“'+q.item+'”。请看看这份稿子里是不是漏了它，或者还留着另一个选项。'}
}
