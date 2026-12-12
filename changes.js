// This is a local comparison against the last delivered text. Never add that
// text to a child prompt or duplicate the protected body in a plugin record.
import {createHash} from 'node:crypto'
import {numericTokens,contextOf,contextChange,contextRisk,contextExample} from './quantity.js'
const digest=s=>createHash('sha256').update(s).digest('hex')
function heading(s){
  const first=s.trim().split(/\r?\n/,1)[0]
  if(/^(?:#{1,3}\s+|(?:\*\*)?标题[：:]).+/.test(first))return digest(first)
}
function body(s){
  if(!heading(s))return
  const rest=s.trim().replaceAll('\r\n','\n').split('\n').slice(1)
  const value=rest.join('\n').trim()
  if(value)return digest(value)
}
function figures(s){return digest(JSON.stringify(numericTokens(s)))}
export function preserve(request,previous){
  const q=request.replace(/\s/g,'')
  const keepHeading=/(?:别|不要|不能|不用|不)(?:动|删|删除|改|修改|改动)(?:主)?标题|标题(?:不变|别动|不动|保持不变|别改|保留原样)/.test(q)
  const title=!keepHeading&&!/(?:不要|不能|不|别)(?:光|只|仅)(?:改|换|动)标题/.test(q)&&/(?:只|仅)(?:要|允许|需要|能)?(?:改|换|动|调整|修改|改动|优化)(?:一下|个|下|一改)?(?:主)?标题|标题.{0,32}(?:其余|其他|剩下|正文|别的).{0,5}(?:不变|别动|不动|不要改|别改|照旧|保留原样)|正文.{0,5}(?:别动|不变|别改|保留原样).{0,24}标题/.test(q)
  const numbers=/(?:数字|数值|数字和日期)(?:都|全部|一个|一律|千万|也|请|务必){0,3}(?:别动|别改|别碰|不变|不动|不能改|保持不变|保留原样|不要改|不能变|照旧)|(?:别|不要|不得|不许|不能|不准)(?:动|改|修改|改动|更改)(?:任何|原来的|里面的|这些|其中的)?(?:数字|数值)/.test(q)
  if(!title&&!numbers&&!keepHeading)return
  return protect(previous,{title,numbers,heading:keepHeading})
}
// A checked option in the host chooses the comparison directly. Never parse the
// model's guess or depend on the Chinese UI label for the comparator.
export function protect(previous,{title=false,numbers=false,heading:keepHeading=false}){
  const ref=previous&&previous.length<=65536?previous:''
  return {prior:ref?digest(ref).slice(0,12):'',title,numbers,heading:keepHeading,head:keepHeading&&ref?heading(ref):null,body:title&&ref?body(ref):null,figures:numbers&&ref?figures(ref):null,
    context:numbers&&ref?contextOf(ref):null}
}
export function compareProtected(scope,draft){
  if(!scope)return
  const result={title:'',numbers:''}
  if(scope.title){
    const next=draft.length<=65536?body(draft):null
    result.title=!scope.body||!next?'unknown':scope.body===next?'same':'changed'
  }
  if(scope.heading){
    const next=draft.length<=65536?heading(draft):null
    result.heading=!scope.head||!next?'unknown':scope.head===next?'same':'changed'
  }
  if(scope.numbers){
    result.numbers=!scope.figures||draft.length>65536?'unknown':scope.figures===figures(draft)?'same':'changed'
  }
  const change=result.numbers==='same'&&scope.context&&contextChange(scope.context,contextOf(draft))
  if(change)result.context=change.key
  if(result.title==='changed')result.risk={kind:'body',level:'正文也改了',note:'你只想改标题，但正文也变了。请对照上一版，看看哪些话要保留。'}
  else if(result.heading==='changed')result.risk={kind:'heading',level:'标题也改了',note:'你说保留标题，但这版的标题和上一版不一样。'}
  else if(result.numbers==='changed')result.risk={kind:'figures',level:'数字有变化',note:'你说数字别动。和上一版相比，有数字被改了、少了或换了顺序。建议先对照原文。'}
  else if(change)result.risk=contextRisk(change)
  else if(result.title==='unknown'||result.heading==='unknown'||result.numbers==='unknown')
    result.risk={kind:'uncertain',level:'没法逐项对照',note:'这次没拿到能直接对照的两份完整文字，暂时没法确认其余内容有没有改。'}
  return result
}

// Display one local example. Construct it from replies already projected by
// DSH. It is never included in the model request or the plugin progress event.
export function changedExample(trace,old,text){
  if(!trace?.prior||!old||!text||trace.includesDelivery||digest(old).slice(0,12)!==trace.prior)return
  let a,b,what
  if(trace.title==='changed'){
    const bodyLines=s=>s.trim().replaceAll('\r\n','\n').split('\n').slice(1).join('\n').trim().split('\n')
    a=bodyLines(old);b=bodyLines(text);what='正文'
  }else if(trace.heading==='changed'){
    a=[old.split(/\r?\n/,1)[0]];b=[text.split(/\r?\n/,1)[0]];what='标题'
  }else if(trace.numbers==='changed'){
    a=numericTokens(old);b=numericTokens(text);what='数字'
  }else if(trace.context)return contextExample(trace.context,old,text)
  else return
  let i=0
  while(i<a.length&&a[i]===b[i])i++
  if(i>=Math.max(a.length,b.length))return
  const x=a[i]??'',y=b[i]??''
  let k=0
  while(k<Math.min(x.length,y.length)&&x[k]===y[k])k++
  const start=Math.max(0,k-25),end=k+55
  const clip=v=>!v?'（空）':(start?'…':'')+v.slice(start,end)+(end<v.length?'…':'')
  return {what,from:clip(x),to:clip(y)}
}
