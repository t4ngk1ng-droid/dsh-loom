import {names} from './units.js'
// Local, conservative evidence for a "keep numbers" edit. No unit conversion
// and no attempt to prove semantic equivalence. Decode old examples only in
// the projection, from the two already visible messages.
import {createHash} from 'node:crypto'
const stamp=v=>v?createHash('sha256').update(v).digest('hex').slice(0,24):''
const normalized=s=>s.normalize('NFKC').replace(/[−﹣]/gu,'-')
const figure=/[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:[eE][+-]?\d+)?(?:%|‰)?/g
export const numericTokens=s=>normalized(s).match(figure)??[]
const alias=new Map()
for(const row of [
  '万元','亿元','元 人民币元 人民币 CNY RMB ¥','美元 USD $','欧元 EUR €','日元 JPY','港元 港币 HKD',
  '千克 公斤 kg','克 g','毫克 mg','吨 t','千米 公里 km','米 m','厘米 cm','毫米 mm',
  '平方米 平米 m2','立方米 m3','升 L l','毫升 mL ml','小时 h','分钟 min','毫秒 ms','秒 s',
  '天 日','周 星期','个月 月','年','人次','人','场','班','份','名额','次','台','件','单','笔','个',
  '摄氏度 °C','华氏度 °F','MB','GB','TB','MB/s','GB/s','Mbps','%','‰'
]){
  const values=row.split(' ')
  for(const unit of values)alias.set(unit,values[0])
}
// Reject a whole bucket if its aliases already mean different things locally.
for(const group of names){
  const known=new Set(group.map(x=>alias.get(x)).filter(Boolean))
  if(known.size>1)continue
  const value=[...known][0]??group[0]
  for(const token of group)if(!alias.has(token))alias.set(token,value)
}
const byFirst=new Map()
for(const token of [...alias.keys()].sort((a,b)=>b.length-a.length)){
  const group=byFirst.get(token[0])??[]
  group.push(token)
  byFirst.set(token[0],group)
}
function unitAt(s){
  const token=byFirst.get(s[0])?.find(k=>s.startsWith(k)&&!(/[a-zA-Z0-9]$/.test(k)&&/[a-zA-Z0-9]/.test(s[k.length]??'')))
  if(!token)return ''
  // Avoid treating fragments of common compound words as standalone units.
  const tail=s.slice(token.length)
  if(/^[\p{Script=Han}]/u.test(tail)&&! /^(?:每|以内|以上|以下|左右|起|到|至|不|以外|封顶|为限|整|即可|集合|参加|入场|报名|到场|一共|共|各|的)/.test(tail))return ''
  return alias.get(token)
}
const period=/每(?:个)?(场|次|人|班|份|单|笔|台|天|日|周|月|年|小时|分钟|秒)/g
function rate(s){
  const items=Array.from(s.matchAll(period))
  if(!items.length)return ''
  // Retain a chain such as “每台每小时”. Reject separated competing
  // interpretations rather than matching a single convenient prefix.
  if(items.length>3||items.some((v,i)=>i&&items[i-1].index+items[i-1][0].length!==v.index))return ''
  return items.map(v=>v[1]==='日'?'天':v[1]).sort().join('/')
}
const boundary=/[，,。！？!?\n;；|、]/
function facts(text){
  const s=normalized(text)
  const rows=[]
  for(const m of s.matchAll(figure)){
    if(rows.length===128)return null
    const value=m[0],end=m.index+value.length
    const left=s.slice(Math.max(0,m.index-48),m.index).split(boundary).at(-1).trim()
    const right=s.slice(end,end+36).split(boundary)[0].trim()
    const prefix=left.match(/([¥$€]|人民币|美元|欧元|日元|港币|CNY|USD|EUR|JPY)$/)?.[1]
    const unit=/%|‰/.test(value)?value.at(-1):unitAt(right.replace(/\/\s*(人|天|日|周|月|年|场|次|小时|分钟|秒|件|单|台)$/, '').trim())||alias.get(prefix)||''
    const suffix=right.match(/^[^/]{1,8}\/\s*(人|天|日|周|月|年|场|次|小时|分钟|秒|件|单|台)(?![\p{L}\d])/u)
    const per=rate(left)||(suffix?rate('每'+suffix[1]):'')||rate(right.slice(0,10))
    const label=left.replace(/(?:为|是|有|:|=|共|合计)\s*$/,'').trim()
    const owner=/^[\p{L}]{1,14}$/u.test(label)?label:''
    // A single changed subject is useful only with a tightly bounded identifier.
    const group=/^([甲乙丙丁戊己庚辛壬癸一二三四五六七八九十东西南北A-Za-z])([组班队区店厂站])$/.exec(owner)?.[2]??''
    rows.push({unit:stamp(unit),per:stamp(per),owner:stamp(owner),group:stamp(group),
      value:stamp(value),snippet:(left.slice(-22)+value.slice(0,28)+right.slice(0,20)).slice(0,70)})
  }
  return rows
}
export function contextOf(s){
  return facts(s)?.map(({snippet,...x})=>x)??null
}
const messages={
  unit:['单位','数字没变，单位变了','两版用了不同的单位。请对照一下，看看是不是只想改说法。'],
  per:['计算范围','同一个数，计算范围变了','两版对这个数的计算范围不同。请确认应该按哪一种算。'],
  owner:['对应对象','这个数对应的对象变了','数字和顺序没变，但它们对应的对象可能换了。请对照上一版看看。']
}
export function contextChange(a,b){
  if(!a||!b||a.length!==b.length||!a.length)return
  const match=(x,y)=>x&&y&&x!==y
  for(const key of ['unit','per','owner']){
    const i=a.findIndex((x,i)=>{
      const y=b[i]
      if(!match(x[key],y[key]))return false
      if(key!=='owner')return true
      if(x.group&&x.group===y.group){
        // With identical values, reordering whole labelled rows is harmless.
        return !a.some((v,k)=>k!==i&&v.owner===y.owner&&b[k].owner===x.owner&&
          v.value===x.value&&v.unit===x.unit&&v.per===x.per)
      }
      // Exchanging stable labels attached to different values is stronger
      // evidence than a label edited in isolation.
      return a.some((v,k)=>v.owner===y.owner&&b[k].owner===x.owner&&v.value!==x.value)
    })
    if(i>=0)return {key,i}
  }
}
export function contextRisk(change){
  const [,level,note]=messages[change.key]
  return {kind:'context',level,note}
}
export function contextExample(key,old,text){
  if(old.length>65536||text.length>65536)return
  const a=facts(old),b=facts(text),d=contextChange(a,b)
  if(d?.key!==key||!messages[key])return
  return {what:messages[key][0],from:a[d.i].snippet,to:b[d.i].snippet}
}
