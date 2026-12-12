import {createRequire} from 'node:module'
import path from 'node:path'
import {hash,textOnly} from './logic.js'
import {addUsage,usageView} from './usage.js'
import {DISPLAY} from './audit.js'
import {changedExample} from './changes.js'
import {impact,trail,reviewInfo,stats,validRating} from './trace.js'

// Use only the hosting DSH Session instance. Without plugin-record support the
// normal session events still provide switching, phase and history, never a guessed verdict.
const RECORD='plugin:dsh-loom/progress'
// A desktop can contain BOTH app/ and app.asar/. The two Session classes
// are distinct. Match by the owning constructor; never pick the first copy.
const anchors=[]
if(process.argv[1]&&path.isAbsolute(process.argv[1])&&/[\\/]@deepseek-ai[\\/]dsh-[^\\/]+[\\/]lib[\\/]/.test(process.argv[1]))anchors.push(process.argv[1])
if(process.resourcesPath){
  for(const folder of ['app.asar','app'])anchors.push(path.join(process.resourcesPath,folder,'dsh','package.json'))
}
anchors.push(import.meta.url)
const writers=new WeakMap()
function sessionWriter(session){
  if(writers.has(session.constructor))return writers.get(session.constructor)
  let writer
  for(const base of anchors){
    try{
      const sdk=createRequire(base)('@deepseek-ai/dsh-session')
      if(typeof sdk.Session==='function'&&session instanceof sdk.Session&&typeof sdk.appendPluginRecord==='function'){
        writer=sdk.appendPluginRecord
        break
      }
    }catch{}
  }
  writers.set(session.constructor,writer)
  return writer
}

export const stages={work:'分工执行',review:'独立复核',challenge:'核实异议',revise:'拟定修订',compare:'比较两稿'}
const short=(s,n=140)=>typeof s==='string'?s.length>n?s.slice(0,n)+'…':s:''
const stamp=s=>hash(s).slice(0,12)
const known=['直接处理','暂不修改','程序核对一致','程序给出修订','评审未发现实质问题','保留原稿','建议采用修订稿']
const stageName=job=>stages[job.calls.find(x=>x.status==='执行中')?.role]||'统筹汇总'
export function watch(session,job,id){
  job.id=id
  job.publish=(phase=stageName(job),withDecision=false)=>{
    if(job.ended||job.controller.signal.aborted)return
    const write=sessionWriter(session)
    if(!write){job.recordLimited=true;return}
    const d=job.decisions.at(-1)
    const record={turn:job.turn,id,phase,
      calls:job.calls.map(c=>({name:short(c.title,40)||stages[c.role]||'成员',role:c.role,
        status:c.status,ms:c.ms??null,tokens:c.tokens??null,usage:c.usage??null})),partial:!!(job.partial||job.cleanupFailed)}
    if(withDecision){
      if(d){
        record.trace=trail(job,d)
        record.impact=impact(job)??null
      }
      record.checks=job.records.slice(-10).map(({name,state,ref})=>({name:short(name,50),state,ref}))
      record.notice=short(job.notice,250)
      record.warning=short(job.warning,350)
      record.delivery=job.delivery?{...job.delivery,version:stamp(job.final)}:null
      if(d)record.decision={
        quarantined:!!d.quarantined,window:!!d.window,model:!!d.model,presented:!!d.presented,snippet:short(d.risk?.snippet,220),risk:short(d.risk?.note,320),
        level:short(d.level),note:short(d.note,1400),issue:short(d.finding?.quote,400),
        rule:short(d.finding?.rule,400),reason:short(d.finding?.reason,500),contract:d.contract||'',
        seq:d.seq,expected:stamp(d.answer??d.draft),draft:stamp(d.draft),changed:job.seq!==d.seq,
        attention:!known.includes(d.level),scope:short(job.choice,110)
      }
    }
    try{write(session,RECORD,record)}
    catch{job.recordLimited=true}
  }
}

function roll(s,j){
  const last=s.history[0]
  const prior=last?.trace?.paused||last?.trace?.recall||last?.trace?.intent==='pending'?s.resumeText:last?.answer
  const resumeText=!j.interrupted&&(j.trace?.paused||j.trace?.recall||j.trace?.intent==='pending')?prior:''
  const delta=!j.stale&&!j.interrupted?changedExample(j.trace,prior,j.answer):undefined
  return {...s,current:null,resumeText,history:[{...j,delta},...s.history.map(old=>({...old,delta:undefined,draft:'',answer:''}))].slice(0,8)}
}
const empty={phase:'统筹处理',calls:[],checks:[],partial:false,notice:'',draft:'',answer:'',reviewed:null}
const valid=j=>Number.isSafeInteger(j?.turn)&&typeof j.id==='string'&&Array.isArray(j.calls)
const clipText=s=>s?.length<=DISPLAY?s:''
function commit(s,data,time){
  const j=s.current
  if(!j)return {...s,busy:false}
  const d=j.reviewed
  const calls=j.calls.map(x=>['已派出','执行中'].includes(x.status)?{...x,status:'没有完成回执'}:x)
  const interrupted=data.reason?.kind!=='completed'||!!j.closed
  const stale=!!d&&(d.changed||d.expected!==j.version)
  const elapsed=Number.isSafeInteger(time)&&Number.isSafeInteger(j.started)&&time>=j.started?time-j.started:null
  const impact=!interrupted&&j.version&&j.impact?.version===j.version?j.impact:null
  const delivery=!interrupted&&j.version&&j.delivery?.version===j.version?j.delivery:null
  const simple=!delivery&&!j.warning&&!interrupted&&!j.calls.length&&!j.checks.length&&d?.level==='直接处理'&&!stale&&!j.trace?.recall&&!j.trace?.flags?.length
  const phase=interrupted?'已中止':j.warning?'终稿待核实':stale?'正文或依据已变化':j.partial?'分工未完成':
    delivery&&['直接处理','评审未发现实质问题'].includes(d?.level)?'正文需要整理':(d?.level||'未取得核对结论')
  return roll({...s,busy:false},{...j,calls,phase,interrupted,stale,simple,elapsed,impact,delivery,
    attention:!!(delivery||interrupted||j.warning||stale||j.partial||!d||d.attention),
    accepted:false})
}

// Persist up to eight compact summaries. Draft text is derived from existing
// messages and tool calls, never appended a second time to the conversation log.
export const projection={
  key:'dshLoomB',stateVersion:4,
  stateSchema:{parse(s){
    if(!s||typeof s.active!=='boolean'||typeof s.busy!=='boolean'||!Number.isSafeInteger(s.skip)||
      !Number.isInteger(s.limit)||s.limit<0||s.limit>8||!s.pending||typeof s.pending!=='object'||
      !Array.isArray(s.history)||s.history.length>8||!s.history.every(valid)||s.current&&!valid(s.current))throw Error('Invalid Loom state')
    return s
  }},
  init(header,skip=0){return {active:false,busy:false,limit:7,skip,pending:{},turn:0,current:null,history:[]}},
  apply(s,e){
    const {type,data,seq}=e
    if(seq<s.skip)return s
    if(type==='command/run'&&data.name==='loom'){
      const arg=(data.args??'').trim()
      if(/^rate [a-f0-9]{12}\.[a-f0-9]{12} (?:better|worse|miss|same|unknown|clear)$/.test(arg))
        return {...s,pending:{...s.pending,[data.commandId]:arg}}
      if(!/^(on|off|stop(?: [0-9a-f]{12})?|limit [0-8]|go .+|accept(?: \S+)?)$/s.test(arg))return s
      const choice=arg.startsWith('go ')?'on':arg.startsWith('accept')?'accept '+(s.history[0]?.id??''):arg
      return {...s,pending:{...s.pending,[data.commandId]:choice}}
    }
    if(type==='command/done'&&Object.hasOwn(s.pending,data.commandId)){
      const pending={...s.pending}, op=pending[data.commandId]
      delete pending[data.commandId]
      if(data.kind!=='success')return {...s,pending}
      if(op.startsWith('rate ')){
        const [,ref,value]=op.split(' ')
        return {...s,pending,history:s.history.map(j=>j.id+'.'+j.version===ref&&j.trace&&!j.interrupted?
          {...j,rating:validRating(value)?value:null}:j)}
      }
      if(op.startsWith('limit '))return {...s,pending,limit:Number(op.slice(-1))}
      if(op.startsWith('accept '))return {...s,pending,history:s.history.map(j=>j.id===op.slice(7)?{...j,accepted:true}:j)}
      return {...s,pending,active:op==='on',resumeText:op==='on'?s.resumeText:'',current:s.current&&op!=='on'?{...s.current,closed:true,phase:'正在停止'}:s.current}
    }
    if(type==='turn/start')return {...s,busy:true,turn:data.turn,started:e.time,current:null}
    if(type==='turn/end')return commit(s,data,e.time)
    if(!s.active||!s.busy)return s
    if(type==='user/message'&&data.source?.kind==='user'){
      const goal=textOnly(data.content)
      return {...s,current:goal?{...empty,started:s.started??e.time,id:stamp(data.id),turn:s.turn,goal:short(goal.replace(/^请修改上一轮答复，保留仍适用的原始要求，完成后重新复核。我的修改要求如下。\n/,'修改 · ').split('\n')[0],86),
        limit:s.limit,version:'',accepted:false}:null}
    }
    const j=s.current
    if(!j||j.closed)return s
    const set=patch=>({...s,current:{...j,...patch}})
    if(type===RECORD&&data&&e.ignorable===true&&data.turn===j.turn&&data.id===j.id&&Array.isArray(data.calls)&&data.calls.length<=8){
      const patch={phase:data.phase,calls:data.calls,partial:data.partial}
      if(data.checks)Object.assign(patch,{checks:data.checks,notice:data.notice})
      if(data.decision)patch.reviewed=data.decision
      if(data.trace)Object.assign(patch,{trace:data.trace,impact:data.impact})
      if(typeof data.warning==='string')patch.warning=data.warning
      if(Object.hasOwn(data,'delivery'))patch.delivery=data.delivery
      return set(patch)
    }
    if(type==='subagent/catalog'&&data.label?.startsWith('Loom · ')){
      const role=data.label.slice(7)
      if(Object.hasOwn(stages,role))return set({phase:stages[role],calls:[...j.calls,{role,name:stages[role],status:'已派出',ms:null}].slice(0,8)})
    }
    if(type==='tool/call'&&data.name==='loom_check'){
      let draft=''
      try{draft=JSON.parse(data.arguments).draft}catch{}
      return set({phase:'核对稿件',draft:j.draft||clipText(typeof draft==='string'?draft.trim():'')})
    }
    if(type==='tool/call'&&data.name==='ask_user_question')return set({phase:'等你决定',questionId:data.callId})
    if(type==='tool/result'&&j.questionId&&data.message.toolCallId===j.questionId)return set({phase:'统筹处理',questionId:''})
    if(type==='assistant/message'){
      const answer=textOnly(data.message.content)
      const used=data.usage?.totalTokens
      const mainTokens=Number.isSafeInteger(used)&&used>=0?(j.mainTokens??0)+used:j.mainTokens??null
      return set({answer:clipText(answer),version:answer?stamp(answer):'',mainTokens,mainUsage:addUsage(j.mainUsage,data.usage)})
    }
    if(type==='user/message'&&data.source?.kind==='loom'&&data.source.form!=='revision')return set({phase:'补充答复',supplement:!!(j.answer&&!j.draft&&j.reviewed?.draft===j.version),draft:j.draft||j.answer})
    return s
  },
  wire:{
    viewSchema:{parse(v){
      if(typeof v?.active!=='boolean'||typeof v.busy!=='boolean'||!Number.isInteger(v.limit)||!Array.isArray(v.history))throw Error('Invalid Loom view')
      return v
    }},
    view({active,busy,limit,current,history,turn}){
      const summarize=j=>({...j,usage:usageView(j),info:reviewInfo(j)})
      return {active,busy,limit,current:current?summarize(current):null,history:history.map(summarize),turn,stats:stats(history)}
    }
  }
}
