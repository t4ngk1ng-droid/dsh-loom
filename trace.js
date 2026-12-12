import {compare,hash} from './logic.js'
import {localCheck} from './verify.js'
import {usageView} from './usage.js'

// Use the first actual draft and the reply the user received. Never count a
// proposal as adopted, or a changed file as a text-only improvement.
const labels={better:'改对了',worse:'改错了',miss:'漏掉问题',same:'没有影响',unknown:'看不准'}
export const validRating=value=>Object.hasOwn(labels,value)
export const stamp=s=>hash(s).slice(0,12)
export function impact(job){
  const d=job.decisions[0]
  if(!d||job.lowMemory||job.paused||job.follow?.pending||job.recall||job.incomplete||job.interrupted||job.presented||job.partial||
    job.cleanupFailed||job.controller.signal.aborted||d.seq!==job.seq||!job.final)return
  const changed=d.draft!==job.final
  const result={changed,fixed:0,broken:0,remaining:0,kept:0,unknown:0}
  function pair(a,b){
    result[a==null||b==null?'unknown':a?(b?'kept':'broken'):(b?'fixed':'remaining')]++
  }
  if(d.contract&&job.source?.ids&&job.source.contract.slice(0,12)===d.contract){
    const a=compare(job.source,d.draft),b=compare(job.source,job.final)
    for(const k of ['count','list'])pair(a?.[k],b?.[k])
    result.basis='数量和清单'
  }else if(!job.source&&job.plan?.limits.length){
    const a=localCheck(job.plan,d.draft).facts,b=localCheck(job.plan,job.final).facts
    for(const {rule} of job.plan.limits)pair(a.find(x=>x.rule===rule)?.ok,b.find(x=>x.rule===rule)?.ok)
    result.basis='明确的数值限制'
  }else return
  return {...result,version:stamp(job.final),original:stamp(d.draft)}
}
export function trail(job,d){
  const current=job.decisions.at(-1)
  const shown=job.plan?.rules??[]
  const material=job.presented&&job.presented!==d?.draft?job.presented+'\n\n'+d?.draft:d?.draft
  const local=d&&!job.follow?.pending&&!job.source&&!job.incomplete&&!job.recall?localCheck(job.plan,material):null
  return {
    intent:job.intent||'',paused:!!job.paused,limited:!!job.lowMemory,
    context:local?.protectedText?.context||'',
    prior:job.plan?.preserve?.prior||'',heading:local?.protectedText?.heading||'',title:local?.protectedText?.title||'',numbers:local?.protectedText?.numbers||'',
    follow:job.follow?.detail?.slice(0,100)||'',pending:!!job.follow?.pending,
    recall:!!job.recall,source:!!job.source,solo:!!job.solo,
    rules:job.recall||job.incomplete||job.source?[]:shown,more:!!job.plan?.more,
    flags:local?.facts??[],rule:d?.risk?.rule||'',
    includesDelivery:!!job.presented,scope:current?.reviewScope??'',
    excerptSize:current?.reviewSize??null,returned:!!current?.reviewReturned
  }
}
export function reviewInfo(j){
  const calls=j.calls??[]
  const reviews=calls.filter(c=>c.role==='review')
  const returned=reviews.filter(c=>c.status==='已返回').length
  const t=j.trace
  const n=reviews.length
  const summary=t?.paused?'这轮没有动上一版':t?.recall?'只取原文，没有重新复核':n===0?(
    t?.source||j.reviewed?.contract?'程序核对 · 没有请模型复核':
    t?.intent==='custom'?'按你写的要求做本机对照，没有另外请模型。':t?.solo?'按你的要求，没有请模型复核':t?'这轮没有请模型复核':'没有独立复核记录'
  ):'请模型单独检查了 '+n+' 次，收到 '+returned+' 份答复。'
  return {summary,returned,n}
}
export function stats(history){
  const result={rounds:0,requested:0,returned:0,unreviewed:0,limited:0,compared:0,fixed:0,broken:0,remaining:0,kept:0,unknown:0,
    ratings:{better:0,worse:0,same:0,miss:0,unknown:0},members:0,ms:0,missing:0,missingTime:0}
  for(const j of history.slice(0,8)){
    if(!j.trace||j.interrupted||j.trace.paused||j.trace.pending||j.trace.recall||!j.version)continue
    const {n,returned}=reviewInfo(j)
    result.rounds++
    if(j.trace.limited)result.limited++
    result.requested+=n
    result.returned+=returned
    if(!returned)result.unreviewed++
    const u=usageView(j)
    if(u.members!=null)result.members+=u.members
    else result.missing++
    if(u.delegatedMs!=null)result.ms+=u.delegatedMs
    else result.missingTime++
    if(validRating(j.rating))result.ratings[j.rating]++
    if(j.impact?.version!==j.version)continue
    result.compared++
    for(const k of ['fixed','broken','remaining','kept','unknown'])result[k]+=j.impact[k]
  }
  return result
}
export function statsText(s){
  return ['最近记录中有 '+s.rounds+' 轮可统计，独立复核返回 '+s.returned+' / '+s.requested+' 次，'+s.unreviewed+' 轮没有收到独立复核答复。',
    '因内存不足停止派工 '+s.limited+' 轮。',
    '程序对照 '+s.compared+' 轮，按检查项计。改对 '+s.fixed+'，改错 '+s.broken+'，仍不符合 '+s.remaining+'，一直符合 '+s.kept+'，无法比较 '+s.unknown+'。',
    '你的判断按轮计。'+Object.entries(s.ratings).map(([k,v])=>labels[k]+' '+v).join('，')+'。',
    '全部协作成员合计 '+(s.missing?'已知 ':'')+s.members+' tokens，累计 '+(s.missingTime?'已知 ':'')+s.ms+' 毫秒。仅看有记录的部分。',
    '原稿与答复的变化不一定由复核造成。签收不算改对，未标记不算没有漏检。'].join('\n')
}
