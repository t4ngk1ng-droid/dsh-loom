import {createHash} from 'node:crypto'

export const KEY = 'dshLoomB'
export const hash = value => createHash('sha256').update(value).digest('hex')
export const textOnly = blocks => (blocks??[]).filter(b=>b.type==='text').map(b=>b.text).join('\n').trim()
export const isChild = a => a.session.header?.origin === 'subagent' || a.session.header?.delegationDepth>0

export {projection} from './board.js'

// Capture only tool facts, never raw command lines, files, environment values or stdout in the ledger.
export function receipt(exec,result,seq){
  const v=result.value, shell=['bash','pwsh','powershell'].includes(exec.name)
  let state=result.isError?'失败':'已返回',testSignal=false
  if(shell&&!result.isError){
    const output=String(v?.stdout?.text??'')+'\n'+String(v?.stderr?.text??'')
    testSignal=/(?:\b[1-9]\d* (?:tests? )?passed\b|\bpass(?:ed)?\s*[:=]?\s*[1-9]\d*\b|\bRan [1-9]\d* tests?\b|[1-9]\d*\s*项测试通过)/i.test(output)
    if(v?.timedOut || v?.aborted || v?.stopped || v?.signal)state='未完成'
    else if(v?.kind!=='foreground'||!Number.isInteger(v.exitCode))state='无终态'
    else if(v.exitCode!==0)state='退出码 '+v.exitCode
    else if(/(?:\bno tests (?:ran|found)|collected 0 items|\btests?\s*[:=]?\s*0\b|0 tests? (?:passed|run)|\b[1-9]\d* failed\b|\bfail\s+[1-9]\d*\b|未发现测试|无测试用例|\bFAIL(?:ED)?\s*[:=]?\s*[1-9]\d*\b|\bFAILED\s*\(|\b[1-9]\d* failures?\b)/i.test(output))
      state='结果需核查'
    else state='退出码 0'
  }
  return {seq,name:exec.name,shell,state,testSignal,ref:hash(JSON.stringify([exec.callId??'',exec.name,exec.arguments??{},v?.exitCode??null])).slice(0,10)}
}

export function shellIssue(job,draft){
  const saysPassed=/(?:测试|用例|构建|编译|命令|校验).{0,13}(?:已通过|成功|均通过|全部通过|全通过|全绿|无失败|通过了)|(?:全部|所有).{0,8}(?:测试|用例).{0,5}通过|\b(?:tests?|build)\s+(?:all\s+)?passed\b|(?:\d+\s+passed\b|测试通过)/i
  if(!saysPassed.test(draft))return ''
  const last=job.records.findLast(r=>r.shell)
  if(!last || last.state!=='退出码 0')return '未取得本轮前台命令正常完成的有效记录。请核实测试情况，无法核实就撤回通过声明。'
  if(/测试|用例|\btests?\b|\d+\s+passed\b/i.test(draft)&&!last.testSignal)
    return '命令已正常退出，但没有识别到有效测试通过的数量，无法确认测试通过。'
  if(job.records.some(r=>r.seq>last.seq && !/^(read|read_file|glob|grep|ls|read_image|list_directory)$/.test(r.name)))
    return '测试后发生了可能改变成果的工具调用。旧记录不能证明当前版本。'
  return ''
}

// "分别计算...复核" is an instruction to calculate, not a ban on delegating.
// Require an imperative boundary before 别, never split a lexical compound.
export function solo(goal){
  if(/(?:不要|不用|不必|别|不需要|无需|禁止)(?:再|另外|单独|帮我|请|让人|找人|额外){0,3}(?:检查|把关|把把关|挑错|挑毛病)/.test(goal))return true
  if(/只(?:用|让|使用|允许)主(?:模型|会话|助手|agent)|\bno (?:sub[ -]?agents?|delegation|review)\b/iu.test(goal))return true
  return /(?:不要|禁止|无需|不必|不用|不允许|不需要|(?:^|[\s，。；、！？：,:;.!?]|请|先|千万|切|暂时|这次|本轮|本次|务必|你|也|就|再|都)别)(?!忘|漏|省|跳过|拒绝|取消|关闭)[^\n，。；！？,:;!?]{0,9}?(?:分工|复核|另找人检查|叫其他人检查|审查|评审|协作|派工|agents?|子任务|子模型|子助手|子[\s-]*agents?)/iu.test(goal)
}
export function asksForOriginal(goal){
  return /^(?:请|麻烦)?(?:把|给我|发我|给我发|发一下|给我看|重新发|我想看|我要|展示|显示)?(?:一下|上次的|刚才的|完整的?)?(?:原文|原稿|全文|完整正文)(?:呢|在哪|在哪里|给我|发我|再发一遍|给我看一下)?[？?！!。]*$/u.test(goal.trim())
}
export function route(job,draft=''){
  if(job.source)return '精确核对'
  if(job.solo||job.recall)return '直接处理'
  if(job.presented || job.workers || job.forced || job.records.some(r=>r.shell || /write|edit|patch|replace/.test(r.name)) ||
     /(?:复核|核验|(?:并|交叉|再|帮我|请|另外|找人|顺便)检查|把把关|挑挑错|挑毛病|查漏补缺|看看.{0,10}(?:有没有问题|哪里不对|对不对|有没有错|有没有漏)|多角度|交叉验证|分工|协作|并行|审查|审计|验收|纠错|评审|复查|开发|重构|调试|排查|审稿|修复|review|implement|debug|audit)/iu.test(job.goal) ||
     job.goal.length>900 || draft.length>1200)return '独立复核'
  return '直接处理'
}

// JSON.parse normally discards one of two identical keys. Detect the ambiguity before trusting a value.
function strictJson(body){
  const value=JSON.parse(body)
  const stack=[]
  for(const [token] of body.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)){
    if(token==='{')stack.push(new Set())
    else if(token==='}')stack.pop()
    else if(token.endsWith(':')){
      const key=JSON.parse(token.slice(0,-1))
      if(stack.at(-1).has(key))throw Error('JSON 有重复字段')
      stack.at(-1).add(key)
    }
  }
  return value
}

export function jsonObject(value){
  const body=value.trim().replace(/^```(?:json)?\s*\n?/i,'').replace(/\s*```$/,'')
  const obj=strictJson(body)
  if(!obj||Array.isArray(obj)||typeof obj!=='object')throw Error('缺少结构化结论')
  return obj
}

// Only accept explicit data supplied by the human. No model-supplied expected values.
export const example = '只统计已确认的报名，按学号原文去重，保留前导零。返回人数和原顺序学号清单。\n```csv\n学号,状态\n001,已确认\n1,已确认\n002,已确认\n001,已确认\n003,待确认\n```'

function readDelimited(body){
  const rows=body.split(/\r?\n/)
  const sep=rows[0].includes('\t')?'\t':','
  if(/["\r]/.test(body.replaceAll('\r\n','\n')))throw Error('复杂 CSV 请改用 JSON 对象数组')
  const keys=rows.shift().split(sep).map(x=>x.trim())
  if(!keys.every(Boolean)||new Set(keys).size!==keys.length)throw Error('表头为空或重复')
  return rows.map(line=>{
    const cells=line.split(sep)
    if(cells.length!==keys.length)throw Error('列数不一致')
    return Object.fromEntries(keys.map((k,i)=>[k,cells[i]]))
  })
}

// A deliberately small exact language. Reject uncertain semantics instead of guessing.
export function sourceFrom(goal){
  if(!/去重/.test(goal))return null
  const blocks=[...goal.matchAll(/```(csv|tsv|json)[ \t]*\r?\n([\s\S]*?)\r?\n```/gi)]
  if(!blocks.length)return null
  const question=goal.replace(blocks[0][0],'').trim()
  const explicit=question.match(/按[「“"]?([\p{L}\d_]{1,40}?)[」”"]?(?:字段)?(?:的)?(?:原文|原值|字符串)?去重/u)
  const natural=/只统计已确认(?:的报名)?[，,。 ]+按学号(?:原文|原值|字符串)?去重/.test(question)
  // Optional explicit general syntax: 核对去重[编号] 筛选[状态=已确认]
  const rule=question.match(/核对去重\[([^\]\r\n]+)\]/)
  if(!rule && !explicit && !natural)return null
  try{
    if(blocks.length!==1||goal.length>50000)throw Error('请一次提供一张小表')
    const key=rule?.[1]??(natural?'学号':explicit[1])
    const predicate=question.match(/筛选\[([^=\]\r\n]+)=([^\]\r\n]+)\]/)
    if(rule&&!/^核对去重\[[^\]\r\n]+\]\s+(?:筛选\[[^=\]\r\n]+=[^\]\r\n]+\]|全部行)[。.]?$/u.test(question))
      throw Error('只支持一个明确筛选条件，不叠加其他要求')
    if(natural&&!rule&&!/^只统计已确认(?:的报名)?[，,。 ]+按学号(?:原文|原值|字符串)?去重(?:[，,。 ]*保留前导零)?(?:[，,。 ]*(?:返回|给我)人数和(?:原顺序)?学号清单)?[。.]?$/u.test(question))
      throw Error('需要核对附加要求，未自动裁定')
    if(!rule&&!natural)throw Error('需明确核对口径，例如 核对去重[编号] 筛选[状态=已确认]')
    if(rule && (!predicate && !question.includes('全部行') || question.split('筛选[').length>2))throw Error('需指定单个筛选条件或写明“全部行”')
    const ambiguous=natural&&!rule&&!/原文|原值|字符串|保留前导零/.test(question)
    if(!rule && /不保留|忽略|其他|或者|同时|仅限|并且|数值|逆序|降序|倒序|升序|排序|排除|除了|取消|当作同一/.test(question))throw Error('附加规则需要人工确认，未自动裁定')
    const [field,wanted]=rule ? (predicate?.slice(1)??[]):['状态','已确认']
    const rows=blocks[0][1].toLowerCase()==='json'?strictJson(blocks[0][2]):readDelimited(blocks[0][2])
    if(!Array.isArray(rows)||!rows.length||rows.length>500)throw Error('有效范围为 1 至 500 行')
    const pairs=rows.map(row=>{
      if(typeof row?.[key]!=='string'||!row[key].trim()||row[key].trim()!==row[key]||
        field!==undefined && (typeof row[field]!=='string'||row[field].trim()!==row[field]))throw Error('字段缺失、非字符串或有边界空格')
      return [row[key],field===undefined||row[field]===wanted]
    })
    const ids=[...new Set(pairs.filter(p=>p[1]).map(p=>p[0]))]
    const check=[]
    for(const [value,keep] of pairs)if(keep && !check.includes(value))check.push(value)
    if(JSON.stringify(check)!==JSON.stringify(ids))throw Error('两种计算结果冲突')
    if(ambiguous){
      const normalized=new Map()
      let conflict
      for(const id of ids){
        const numeric=id.replace(/^0+(?=\d+$)/,'')
        if(normalized.has(numeric)&&!conflict)conflict=[normalized.get(numeric),id]
        normalized.set(numeric,id)
      }
      if(conflict){
        const merged=[...new Set(ids.map(id=>id.replace(/^0+(?=\d+$)/,'')))]
        const choices=[{ids,label:'分别计入，保留前导零'},{ids:merged,label:'合并计入，去除前导零'}].map(v=>({...v,key,condition:field+'='+wanted,rows:rows.length,contract:hash(JSON.stringify([key,field,wanted,pairs,v.label]))}))
        return {choices,issue:'按原文为 '+ids.length+' 人，合并仅前导零不同的学号为 '+normalized.size+' 人。'+
        JSON.stringify(conflict[0])+' 与 '+JSON.stringify(conflict[1])+' 是否视为同一人？'}
      }
      return {issue:'请确认学号是否按原文去重并保留前导零。'}
    }
    return {ids,key,condition:field===undefined?'全部行':field+'='+wanted,rows:rows.length,
      contract:hash(JSON.stringify([key,field,wanted,pairs])),label:'按原文去重，保留首次出现顺序'}
  }catch(e){return {issue:e instanceof SyntaxError?'JSON 无法解析':e.message}}
}

// Only a single, explicitly requested order change may reuse the preceding successful calculation.
export function reorder(previous,goal){
  const order=goal.match(/^仅将上次清单(按字符串升序排列|按字符串降序排列|恢复首次出现顺序)[。.]?$/u)?.[1]
  if(!order)return null
  const s=previous?.source
  if(!previous?.ended||previous.interrupted||previous.stale||!s?.ids||!previous.decisions.at(-1)?.contract)
    return {issue:'没有可复用的上一轮已核对清单，请重新粘贴原表。'}
  const first=s.first??s.ids
  const ids=first.slice()
  if(order.startsWith('按')){
    ids.sort()
    if(order.includes('降'))ids.reverse()
  }
  const origin=s.origin??s.contract
  return {...s,ids,first,origin,contract:hash(JSON.stringify([origin,order])),
    label:'沿用上一轮原件和计数，仅复查清单与顺序 · '+order}
}
function equalList(a,b){return a.length===b.length && a.every((x,i)=>x===b[i])}
export function compare(source,draft){
  try{
    const obj=jsonObject(draft)
    if(Object.keys(obj).sort().join(',')!=='count,ids' || !Number.isSafeInteger(obj.count) ||
       !Array.isArray(obj.ids)||!obj.ids.every(x=>typeof x==='string'))return null
    return {count:obj.count===source.ids.length,list:equalList(obj.ids,source.ids)}
  }catch{return null}
}
export function checked(source,draft,checker=compare){
  if(source.issue)return {level:'待确认',note:source.issue}
  const control={ids:['001','1']}
  const probe=(count,ids)=>checker(control,JSON.stringify({count,ids}))
  const yes=probe(2,control.ids),badCount=probe(1,control.ids),badList=probe(2,['1','001'])
  if(yes?.count!==true||yes?.list!==true||badCount?.count!==false||badCount?.list!==true||badList?.list!==false||badList?.count!==true||probe(2,['1','1'])?.list!==false)return {level:'检查异常',note:'检查器未能辨别已知正反样例，保留原稿。'}
  const answer=JSON.stringify({count:source.ids.length,ids:source.ids})
  const verified=checker(source,answer)
  if(verified?.count!==true||verified.list!==true)return {level:'检查异常',note:'原件重算与检查器冲突。'}
  const match=checker(source,draft)
  const ok=match?.count===true && match.list===true
  const note=[source.condition,source.rows+' 行 · 字段「'+source.key+'」'+source.label,
    ok?'人数与清单均一致':!match?'草稿未按核对格式提供，附程序重算值':!match.list&&!match.count?'总数和清单都不一致':!match.list?'总数相同，清单不一致':'总数不一致',
    '已检查正例、错误数量、错序和前导零反例。'].join(' · ')
  return {level:ok?'程序核对一致':'程序给出修订',note,answer,checks:match,contract:source.contract.slice(0,12)}
}
