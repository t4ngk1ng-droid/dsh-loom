import {compareProtected} from './changes.js'
// Read the user's text once, before a draft exists. Keep verbatim fragments,
// not invented requirements. The full request always remains authoritative.
const whole=/(?:只能|仅能|只允许|仅支持|只支持|必须).{0,30}(?:整类|整体|整组|全开.{0,6}全关|全部开启.{0,8}全部关闭)|(?:不支持|不允许|无法|禁止|不得).{0,15}(?:随机抽取部分|按比例分流|按流量比例|类内分流|按比例灰度)/
const mandatory=/必须|禁止|不得|不允许|只允许|不支持|只能|不可|不可以|不能|严禁|仅限|务必|上限|至少|最多|不超过|不少于|不低于|低于|高于|小于|大于|晚于|[≥≤<>]=?|\b(?:must|shall|never|only|at least|at most)\b/i
function* clauses(text){
  let block=''
  for(const raw of text.split(/\r?\n/)){
    const line=raw.trim()
    const fence=line.match(/^(\x60{3,}|~{3,})/)?.[1]
    if(fence){if(!block)block=fence;else if(line.startsWith(block))block='';continue}
    if(block||line.startsWith('>'))continue
    for(const part of line.split(/[。；！？;!?\n]/)){
      const s=part.trim()
      if(s&&s.length<=220)yield s
    }
  }
}
export function planFor(goal){
  const rules=[],limits=[]
  if(goal.length>65536)return {rules,limits,more:true}
  let grain='',more=false
  for(const s of clauses(goal)){
    if((!mandatory.test(s)&&!whole.test(s))||/[：:]$/.test(s)||/^(?:只要|假设|有人|据说|举例|比如|例如|[“「"])/.test(s))continue
    if(whole.test(s))grain||=s
    if(rules.length<8){if(!rules.includes(s))rules.push(s)}
    else more=true
    // Exact whole-clause metric, direction, decimal and unit. Reject prose
    // involving a time window, a hypothetical, a second unit or an exception.
    const m=/^([\p{L}][\p{L}0-9]{0,18}?)\s*(不得超过|不超过|不能超过|≤|<=|至少为|至少|不得低于|不得少于|不少于|不低于|≥|>=|小于|低于|大于|高于|<|>)\s*(\d{1,16}(?:\.\d{1,10})?)\s*(%|％|ms|秒|分钟|小时|天|元|日元|人|笔|条|个|次|行|件|台|MB|GB|tokens?)$/u.exec(s)
    if(m&&limits.length<8&&!/如果|假设|比如|或|建议|除非|希望|可能|虽然/.test(m[1]))
      limits.push({rule:s,field:m[1],op:m[2],value:m[3],unit:m[4].replace('％','%')})
  }
  if(grain&&!rules.includes(grain)){rules.pop();rules.unshift(grain)}
  return {rules,limits,grain,more}
}
const fractionTraffic=/(?:灰度|分流|试运行|抽取|抽样(?!误差)|试点|放量|抽出|切出|抽查)(?:测试|验证|上线|开放|发布|给|至|到|先按|按|选择|覆盖|[:：\s]){0,6}(\d+(?:\.\d+)?)\s*[%％]|(?<![\d.])(\d+(?:\.\d+)?)\s*[%％]\s*(?:的\s*)?(?:用户|流量|请求|订单|客户|样本)?\s*(?:进行|做|先|跑|永久走模式\s*[AB]\s*做)?\s*(?:灰度|分流|试运行|试点|试跑|永久对照组|对照组)/
const conditional=/无法|做不到|不可|不宜|没法|不能|不建议|不支持|不可行|禁止|切勿|不要|避免|不应|不具备|不允许|不做|不采用|无需|不适用|未执行|不满足|不符合|不能用|前提|除非|若|如果|假如|待支持|支持后|改造后|需要先|需先|离线(?:回放|模拟|测试|验证|试验|抽样|抽取|灰度|评估)|影子|例如|反例|误区|错误|有人建议|有人提出|不再|取消|否决|驳回|尚未|[“”「」"]/
export function rollout(plan,draft){
  if(!plan?.grain||draft.length>65536)return
  for(const s of clauses(draft)){
    const clean=s.replace(/[*_]/g,'')
    const portion=fractionTraffic.exec(clean)
    if(!portion||conditional.test(clean))continue
    if(/^(?:.*?[,，：:])?\s*(?:仅|只)?(?:在)?离线/.test(clean))continue
    const percent=Number(portion[1]??portion[2])
    if(!(percent>0&&percent<100))continue
    return {kind:'rollout',level:'分流方式待确认',rule:plan.grain,snippet:s,
      note:'系统只能整类开关。这里建议只试一部分流量，可能做不到。可以先挑一整类试试。'}
  }
}

// Two separate representations. Fixed-point integers handle decimal amounts;
// the control path compares decimal digit strings with no numeric conversion.
const fixed=x=>{const [a,b='']=x.split('.');return BigInt(a+b.padEnd(10,'0'))}
const sign=(a,b)=>a===b?0:a<b?-1:1
function digits(a,b){
  const [i,x='']=a.split('.'),[j,y='']=b.split('.')
  const p=i.replace(/^0+/,''),q=j.replace(/^0+/,'')
  return sign(p.length,q.length)||sign(p,q)||sign(x.padEnd(10,'0'),y.padEnd(10,'0'))
}
const exact=(a,b)=>sign(fixed(a),fixed(b))
function fits(op,a,b,compare){
  const c=compare(a,b)
  if(['<','低于','小于'].includes(op))return c<0
  if(['>','高于','大于'].includes(op))return c>0
  if(['不得超过','不超过','不能超过','≤','<='].includes(op))return c<=0
  return c>=0
}
function probes(compare){
  return compare('9.0','09.000')===0&&compare('0.0000000001','0')===1&&
    compare('9007199254740992','9007199254740993')===-1&&compare('1.02','1.1')===-1
}
const broken=()=>({facts:[],risk:{kind:'checker',level:'检查异常',note:'两种算法没对上。请保留原文，先别按这次的检查结果修改。'}})
export function measure(plan,draft,compare=exact){
  const facts=[]
  if(!plan?.limits.length||draft.length>65536)return {facts}
  if(!probes(compare)||!probes(digits))return broken()
  const rows=[...clauses(draft)]
  let risk
  for(const l of plan.limits){
    // The metric and unit must be unique and unchanged. A quoted, qualified,
    // contextual or alternative number cannot become a factual verdict.
    if(plan.limits.filter(x=>x.field===l.field).length!==1)continue
    const same=rows.filter(s=>s.includes(l.field))
    if(same.length!==1)continue
    const text=same[0]
    const m=/^([\p{L}][\p{L}0-9]{0,18}?)\s*(?:为|是|=|：|:|\s)\s*(\d{1,16}(?:\.\d{1,10})?)\s*(%|％|ms|秒|分钟|小时|天|元|日元|人|笔|条|个|次|行|件|台|MB|GB|tokens?)$/u.exec(text.replace(/\*\*/g,''))
    if(!m||m[1]!==l.field||m[3].replace('％','%')!==l.unit)continue
    const ok=fits(l.op,m[2],l.value,compare)
    if(ok!==fits(l.op,m[2],l.value,digits))return broken()
    facts.push({rule:l.rule,text,ok})
    if(!ok)risk??={kind:'limit',level:'数值不符合要求',rule:l.rule,snippet:text,
      note:'你要求“'+l.rule+'”，这里写的是 '+m[2]+(l.unit==='%'?'':' ')+l.unit+'。如果要求没变，这个数就得改。'}
  }
  return {facts,risk}
}
export function localCheck(plan,draft){
  const result=measure(plan,draft)
  const protectedText=compareProtected(plan?.preserve,draft)
  if(protectedText)result.protectedText=protectedText
  result.risk??=protectedText?.risk??rollout(plan,draft)
  return result
}
