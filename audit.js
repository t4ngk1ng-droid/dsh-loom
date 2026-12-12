// Treat every review as a claim. No reviewer prose is used as a new primary source.
export const ENVELOPE=65536
export const DISPLAY=32000
const normalize=s=>s.normalize('NFKC').replace(/[−﹣]/gu,'-').replace(/[\u200b-\u200f\ufeff]/g,'')
const quantity=/(?<![a-zA-Z0-9_])[+-]?(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?(?:[ \t]*(?:%|‰|倍|万|亿|元|日元|人|天|日|行|年|个|次|笔|分钟|小时|秒|毫秒|pips?\b|ms\b|kg\b|GB\b|MB\b))?|[零一二三四五六七八九十百千万亿两]{2,16}(?:点[零一二三四五六七八九]+)?(?:倍|元|日元|人|天|日|行|年|个|次|笔|分钟|小时|秒)|百分之[零一二三四五六七八九十百千万亿两点]+/giu
const numbers=s=>new Set([...normalize(s).matchAll(quantity)].map(x=>x[0].replace(/[ \t,]/g,'').toLowerCase()))
export function novel(value,...materials){
  const found=numbers(value)
  if(!found.size)return false
  for(const source of materials)for(const n of numbers(source))found.delete(n)
  return !!found.size
}
export const isolated='复核时提到了一些原文里找不到的数字。它们可能是算出来的，先弄清怎么算的，再决定要不要改。'

// Scope is intentionally small. Only one user-provided column of measured,
// nonnegative values and an unambiguous same-unit upper bound are compared.
// Do not trust a "counterexample" or a table embedded in a model draft.
function observations(goal){
  if(goal.split('\x60\x60\x60').length!==3)return
  const fences=[...goal.matchAll(/^\x60\x60\x60(csv|tsv)[ \t]*\r?\n([\s\S]*?)\r?\n\x60\x60\x60[ \t]*\r?$/gim)]
  if(fences.length!==1)return
  const [header,...rows]=normalize(fences[0][2]).split(/\r?\n/)
  const field=/^实测([\p{L}]{1,16})\(([a-zA-Z\p{Script=Han}%]{1,8})\)$/u.exec(header.trim())
  if(!field||!rows.length||rows.length>2000||!rows.every(v=>decimal(v)!=null))return
  return {field:field[1],unit:field[2],rows}
}
function decimal(s){
  if(!/^(?:0|[1-9]\d{0,15})(?:\.\d{1,10})?$/.test(s))return
  const [a,b='']=s.split('.')
  return BigInt(a+b.padEnd(10,'0'))
}
function directBound(goal,draft){
  if(!goal.includes('实测')||!goal.includes('\x60\x60\x60'))return
  const data=observations(goal)
  if(!data)return
  const {field,unit,rows}=data
  const expr=new RegExp('^'+field+'(?:均|全部|一律)?(?:不超过|上限为|≤|<=)[ \\t]*([0-9,.]+)[ \\t]*'+unit+'[。.!！]?$','u')
  let sample
  // Precompute the largest observation once. Do not rescan the table per line.
  const ix=rows.reduce((max,x,i)=>decimal(x)>decimal(rows[max])?i:max,0)
  for(const line of normalize(draft).split('\n')){
    const m=expr.exec(line.trim())
    if(!m)continue
    const amount=/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(m[1])?m[1].replaceAll(',',''):m[1]
    const bound=decimal(amount)
    if(bound==null)continue
    if(decimal(rows[ix])>bound)return {kind:'conflict',snippet:line.trim().slice(0,200),level:'原件存在反例',note:'实测'+field+'第 '+(ix+1)+' 条为 '+rows[ix]+' '+unit+'，超过所述上限 '+m[1]+' '+unit+'。请核对口径或修订结论。'}
    sample={kind:'sample',note:'程序只核对了原件中的 '+rows.length+' 条实测'+field+'，样本内未见超限，不能据此保证未来结果。'}
  }
  return sample
}
// These are prompts to falsify a claim, never an assertion that it is false.
const strong=/(?:(?:单笔|损失|亏损|延迟|耗时)(?:实际)?上限(?:为|是|只有)?\s*\d|最多(?:只会|只)?(?:损失|亏损|亏)|绝不(?:会|可能)|永远不会|不可能(?:出现|发生|超过|亏|失败)|(?:保证|确保|钉死|锁死|封顶|上限为|最多亏损|不会超过|必定|一定(?:会|能|不))[^。！\n]{0,25}(?:\d|成功|亏|失败|正确|完成|不超)|(?:单笔|最大|实际)(?:实际|单笔|最大|损失|亏损|风险|耗时|延迟|误差|损耗|用时|损失率|赔付){1,4}(?:上限|不超过|至多|被限制|≤|<=|为? ?\d)|\b(?:guaranteed|cannot exceed|will never|always succeeds?|never fails?|maximum (?:loss|latency) (?:is|of))\b)/i
const conditional=/(?:不能|无法|并不|不作|不做|并非|不代表|不能据此|不构成|不可|难以|没有|不应|不再)(?:.{0,5})(?:确保|锁死|承诺|代表|当作|视为|保证|证明|断言|推断|声称|认定)|(?:不保证|未必|不可保证|仅为|非硬|只是|计划|设计目标|目标值|预期|不等于|可能超出|可能超过|不作为|no guarantee|not guaranteed|not a guarantee)/i
const lossLimit=/(?:最多(?:只会|只)?(?:损失|亏损|亏)|单笔上限)|(?:单笔|最大|实际).{0,12}(?:损失|风险|亏损|上限)|(?:损失|亏损).{0,10}(?:上限|钉死|固定|封顶)|maximum loss/i
const delayed=/(?:T\s*\+\s*1|次日|下一交易日|次一交易日|next[- ]day).{0,22}(?:执行|平仓|成交|收盘|成交价|exit|fill)|(?:执行|成交|平仓).{0,14}(?:T\s*\+\s*1|次日|下一交易日)/i
export function inspect(goal,draft){
  if(draft.length>ENVELOPE||goal.length>ENVELOPE)return {kind:'oversize',level:'超出复核范围',note:'保留完整正文，材料超出单次复核范围。不要为送审压缩或重复提交。'}
  const measured=directBound(goal,draft)
  if(measured?.kind==='conflict')return measured
  const text=normalize(draft).replace(/[*_]/g,'')
  // A rebutted quotation cannot be read as the author's own promise.
  // Limit scope to a quoted headline followed immediately by a rebuttal,
  // or a quoted word explicitly called false in the same clause.
  const prose=text.replace(/^[ \t]*#{1,6}[ \t]+[^“"\r\n]{0,50}[“"][^”"\r\n]{1,240}[”"][ \t]*(?=\r?\n(?:[ \t]*\r?\n)?[ \t]*[^\n。]{0,56}(?:[“"]保证[”"](?:不成立|错误|错)|该说法不成立|这个说法错误|该观点错误))/gm,'')
    .replace(/[“"]保证[”"](?:不成立|错误|错|不可证)/g,'')
  const clauses=prose.split(/[\r\n。！？；;!?]+/)
  let claim=''
  const hasDelay=delayed.test(text+'\n'+goal)
  for(const s of clauses){
    if(!strong.test(s)||conditional.test(s))continue
    if(hasDelay&&lossLimit.test(s))
      return {kind:'delay',snippet:s.trim().slice(0,200),level:'上限尚未证实',note:'触发与成交之间，价格还会变。这里说的是打算最多亏多少，还是实际亏损一定不会超过这个数？'}
    claim||=s
  }
  if(claim)return {kind:'bound',snippet:claim.trim().slice(0,200),level:'保证条件待核实',note:'这句话说得太绝对了。什么情况下它才成立？如果有例外，建议也写清楚。'}
  // A static mismatch is a request for a time-basis check, not proof of a
  // bug. The input series may already contain complete daily observations.
  if(/日历日|自然日|calendar days?/i.test(goal)&&/融资|费用|计费|计息|carry|interest/i.test(goal+draft)){
    const line=draft.split('\n').find(row=>/(?:carry|interest|cash|cost|fee|融资|计息|扣费).{0,110}(?:\/\s*365|÷\s*365)/i.test(row))
    if(line&&!/(?:\.days\b|timedelta|day_?count|delta_?days|elapsed_?days|calendar_?days|(?:\*|×)\s*(?:days|天数|日历日)|按日历补齐|每日一行)/i.test(draft))
      return {kind:'calendar',snippet:line.trim().slice(0,200),level:'计费天数待核实',note:'你要求按日历天数计费。比如周五到周一，中间两天的费用算进去了吗？'}
  }
  return measured
}

// Keep unchanged sections out of a local recheck only. The original user
// requirements and deterministic checks always apply to the complete text.
export function windowFor(before,after){
  if(!before||Math.min(before.length,after.length)<3500||before===after)return
  let left=0,right=0
  const size=Math.min(before.length,after.length)
  while(left<size&&before[left]===after[left])left++
  while(right<size-left&&before[before.length-1-right]===after[after.length-1-right])right++
  const clip=s=>{
    const a=Math.max(0,left-480),b=Math.min(s.length,s.length-right+480)
    const first=a>0?s.lastIndexOf('\n',a-1)+1:0, end=s.indexOf('\n',b)
    return {first,last:end<0?s.length:end,excerpt:s.slice(first,end<0?s.length:end)}
  }
  const a=clip(before),b=clip(after)
  if(a.excerpt.length+b.excerpt.length>=after.length*.65)return
  return {before:a,after:b}
}
export function scoped(job,draft){
  const prev=job.decisions.at(-1)
  if(!prev||prev.seq!==job.seq||prev.quarantined||!prev.fullReview)return
  const diff=windowFor(prev.draft,draft)
  if(!diff)return
  const rule=prev.finding?.rule
  return {goal:job.goal,priorExcerpt:diff.before.excerpt,draft:diff.after.excerpt,
    local:'仅核对修改段与原始要求。前后节选可能不含所有依赖，无法判定则返回 unknown。不得给出整稿结论。',rule}
}
