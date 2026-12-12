// Count only DSH assistant/message usage. Subtotals are dimensions of total,
// never added to it. Missing values propagate per field, including old logs.
const fields=['totalTokens','inputTokens','outputTokens','cacheReadTokens','cacheWriteTokens','reasoningTokens']
const valid=n=>Number.isSafeInteger(n)&&n>=0
export function addUsage(old,u){
  const next={messages:(old?.messages??0)+1}
  for(const k of fields){
    const value=k==='reasoningTokens'?u?.[k]??u?.outputTokensDetails?.reasoningTokens:u?.[k]
    if(valid(value)&&(!old||valid(old[k]))&&valid((old?.[k]??0)+value))next[k]=(old?.[k]??0)+value
    else next[k]=null
  }
  next.reported=(old?.reported??0)+(valid(u?.totalTokens)?u.totalTokens:0)
  next.seen=(old?.seen??0)+(valid(u?.totalTokens)?1:0)
  return next
}
export function usageView(job){
  const calls=job.calls??[]
  const parts=[job.mainUsage??{totalTokens:job.mainTokens},...calls.map(c=>c.usage??{totalTokens:c.tokens})]
  const sum=(rows,k)=>{
    const xs=rows.map(x=>x[k]),n=xs.reduce((a,b)=>a+(b??0),0)
    return xs.every(valid)&&valid(n)?n:null
  }
  const values=Object.fromEntries(fields.map(k=>[k,sum(parts,k)]))
  const segments=parts.map(p=>p.seen?p.reported:p.totalTokens).filter(valid)
  const known=segments.reduce((a,b)=>a+b,0)
  return {...values,known:segments.length&&valid(known)?known:null,main:parts[0].totalTokens??null,
    members:sum(parts.slice(1),'totalTokens'),delegatedMs:sum(calls,'ms'),
    elapsed:valid(job.elapsed)?job.elapsed:null}
}
const num=n=>valid(n)?n.toLocaleString('zh-CN'):'未报告'
export function usageLine(j){
  const u=usageView(j)
  return ['本轮 '+(u.totalTokens==null?'已知 ':'合计 ')+num(u.totalTokens??u.known)+' tokens',
    '主会话 '+num(u.main)+' · 成员 '+num(u.members),
    '缓存读取 '+num(u.cacheReadTokens)+' · 输出 '+num(u.outputTokens)+' · 推理 '+num(u.reasoningTokens),
    '本轮用时 '+num(u.elapsed)+' ms · 委派累计 '+num(u.delegatedMs)+' ms'].join('\n')
}
