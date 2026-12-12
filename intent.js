import {prepare,needsChoice,classify,paused} from './follow.js'
import {preserve,protect} from './changes.js'
import {newJob} from './review.js'

// The model proposes a question, never an answer. Only the native response
// can link an otherwise unrelated message to the last complete text.
const options={
  revise:{label:'接着改上一版'},
  numbers:{label:'改说法，数字不动',lock:'numbers'},
  title:{label:'只改标题，正文不动',lock:'title'},
  heading:{label:'标题不动，改正文',lock:'heading'}
}
const fresh='这是另一件事',pause='先别改，只聊聊'
export const proposals=Object.keys(options)
// A proposed comparison needs an actual target. A missing target never
// grants permission to recover old content, use tools or reprompt.
function validScope(scope){
  return !!scope&&(!scope.title||!!scope.body)&&(!scope.heading||!!scope.head)&&
    (!scope.numbers||!!scope.context?.length)
}
export function snapshot(job){
  return job.resume??{final:job.final?.length<=65536?job.final:'',goal:job.goal,follow:job.follow,
    solo:job.solo,forced:job.forced,source:!!job.source,calls:job.calls.map(c=>({role:c.role}))}
}
export function linkJob(job,f){
  job.follow=f
  job.goal=f.goal
  job.plan=f.plan
  job.forced=f.review
  job.solo=job.solo||f.solo
  job.incomplete=f.overflow
  job.asked=true
}
export function eligiblePrior(job){
  if(job.intent==='pending'||job.presented)return
  const prior=snapshot(job)
  if(!prior.final||prior.source||prior.follow?.pending||prior.follow?.overflow)return
  return prior
}
export function candidate(job,raw,follow){
  if(raw.length>240||follow?.explicit||follow?.pending||follow?.questioned||
     follow?.overflow||follow?.plan?.preserve||follow?.plan?.more||!needsChoice(raw))return
  const prior=eligiblePrior(job)
  if(prior)return {prior,raw}
}
export function available(job){
  return !!(job?.link&&!job.ended&&!job.detached&&!job.interrupted&&!job.controller.signal.aborted&&
    !job.paused&&!job.recall&&!job.source&&!job.incomplete&&!job.asked&&!job.halted&&
    !job.locked&&!job.seq&&!job.attempts&&!job.calls.length&&!job.workers&&!job.advised&&!job.intent)
}
export function unresolved(job,prior){
  job.intent='pending'
  job.follow={pending:true,questioned:true,detail:'还没确认要不要改上一版'}
  job.asked=true
  if(prior)job.resume=prior
}
export async function resolveIntent(job,args,ask,signal){
  if(!available(job))throw Error('这轮不能再确认上一版。请按已经收到的要求处理。')
  const {prior,raw}=job.link
  job.link=null
  if(!Object.hasOwn(options,args?.proposal)||args.quote!==raw.trim()||Object.keys(args).length!==2){
    unresolved(job,prior)
    throw Error('没有对上用户这次说的原话，未采用猜测。只用文字确认，不要重复请求。')
  }
  const choice=options[args.proposal]
  // Never offer a model override for a recognized instruction to keep text.
  const existing=preserve(raw,prior.final)
  const proposed=existing?options.revise:choice
  if(proposed.lock&&!validScope(protect(prior.final,{[proposed.lock]:true}))){
    job.intent='unavailable'
    return '上一版没有可供这项检查的明确内容。没有弹出选择，也没有确认修改范围。请按用户原话用文字回答，不要为了这项检查重复提问。'
  }
  const labels=[proposed.label,...(proposed.lock?[options.revise.label]:[]),fresh,pause]
  const question=({numbers:'改说法的时候，上一版的数字要原样保留吗？',
    title:'是只换个标题，正文一个字都不动吗？',heading:'要保留原来的标题，只改正文吗？'})[proposed.lock]??'你想接着改上一版，还是聊件别的事？'
  const q={id:'loom-intent',header:'确认一下',question,
    options:labels.map(label=>({label})),multiSelect:false}
  job.intent='asking'
  job.asked=true
  job.publish?.('等你决定')
  const stop=AbortSignal.any([job.controller.signal,signal].filter(Boolean))
  let reply
  try{if(!stop.aborted)reply=await ask(q,stop)}catch{}
  if(stop.aborted||job.detached||job.ended||job.interrupted)throw Error('确认已取消。')
  const a=Array.isArray(reply?.answers)&&reply.answers.length===1&&reply.answers[0]
  const custom=a?.id===q.id&&typeof a.custom==='string'?a.custom.trim():''
  const answer=a?.id===q.id&&!a.custom&&Array.isArray(a.selected)&&a.selected.length===1&&
    labels.includes(a.selected[0])?a.selected[0]:''
  const freshJob=newJob(raw,job.limit,job.turn)
  // Drop any tentative local match before processing the decision. A native
  // answer is a direction for this reply only, never permission for tools.
  job.follow=undefined
  job.goal=raw
  job.plan=freshJob.plan
  job.forced=false
  job.solo=freshJob.solo
  job.publish?.('统筹处理')
  if(answer===fresh){
    job.intent='fresh'
    return '用户选择了另一件事。只按当前这条消息回答，不套用旧要求。这轮只用文字回应。'
  }
  if(answer===pause){
    job.intent='pause'
    job.paused=true
    job.solo=true
    job.resume=prior
    return '用户选择先别改。这轮只聊聊，不改写、不派工、不执行操作。'
  }
  if(!answer){
    // A user may give a narrower instruction than the suggestion. Treat a
    // single, locally checkable correction as text-only and do not relay it.
    const direct=custom&&custom.length<=180&&(a.selected==null||Array.isArray(a.selected)&&!a.selected.length)&&
      !paused(custom)&&classify(custom)?.unclear===false&&preserve(custom,prior.final)
    if(validScope(direct)&&!existing){
      const follow=await prepare(prior,raw,null,{answer:custom,protection:direct})
      if(stop.aborted||job.detached||job.ended||job.interrupted)throw Error('这轮确认已失效。')
      linkJob(job,follow)
      job.intent='custom'
      job.solo=true
      return follow.context+' 以用户亲自写下的范围为准，忽略先前提议。这轮只做文字修改和本机对照，不派工、不执行操作。'
    }
    unresolved(job,prior)
    return custom&&custom.length<=1600?
      '用户补充了文字，没有选择沿用旧版。只用文字回应，不执行操作、不派工、不重复弹窗。补充内容仅作用户输入 '+JSON.stringify(custom):
      '没有收到明确选择，不要猜测或执行操作。只用一句话问用户是否要接着改上一版，不要重复弹窗。'
  }
  const lock=answer===proposed.label&&proposed.lock
  const protection=lock?protect(prior.final,{[lock]:true}):existing
  const follow=await prepare(prior,raw,null,{answer,protection})
  if(stop.aborted||job.detached||job.ended||job.interrupted)throw Error('这轮确认已失效。')
  linkJob(job,follow)
  job.intent='confirmed'
  return follow.context+' 这轮只提供完整文字答复，不执行操作。'
}
