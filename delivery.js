// Whole-reply checks only. No inference of a user's decisions, no generated
// text, and no rewrite of the stream. Offsets point into the original answer.
const digits='零一二三四五六七八九'
function number(raw){
  if(/^[1-9]\d{0,4}$/.test(raw))return Number(raw)
  const m=raw.replaceAll('两','二').match(/^(?:([一二三四五六七八九])百零?)?(?:([一二三四五六七八九]?)十)?([一二三四五六七八九])?$/)
  if(!m||m[1]&&m[2]===undefined&&m[3]&&!raw.includes('零'))return
  return digits.indexOf(m[1]||'零')*100+(m[2]===undefined?0:digits.indexOf(m[2]||'一')*10)+digits.indexOf(m[3]||'零')
}
const hard=/(?:不(?:得|要|能)?超过|最多|别超过|至多|不多于|上限(?:是|为)?|≤)([0-9零一二三四五六七八九十百两]{1,6})(?:个)?(?:字符|字(?!节|母|段|体|眼|幕|典))|(?<![\d.一二三四五六七八九十百千零两])([0-9零一二三四五六七八九十百两]{1,6})(?:个)?(?:字符|字)(?:之?内|以[内下])/gu
// Skip quotations, per-item caps, source material and ambiguous scopes.
function parse(raw,old={}){
  if(typeof raw!=='string'||raw.length>3000)return {}
  const s=raw.normalize('NFKC').replace(/“[^”]*”|「[^」]*」|‘[^’]*’|"[^"]*"|\x60[^\x60]*\x60/gu,'·').replace(/\s+/gu,'')
  if(/(?:示例|样例|原始?材料|以下(?:是|为)|参考原文|例句|原文)[:：]|JSON|代码|正则|如何(?:限制|控制)|模板|保留空位|占位符|(?:判断|检查|统计).{0,10}字数/i.test(s))return {}
  let {limit,plain}=old
  const hits=[...s.matchAll(hard)]
  if(/(?:取消|去掉|忽略|放宽|不限|无需|不用|不再|不限制).{0,7}(?:字数|长度|上限|超过)|字数.{0,4}(?:随意|不限|不限制|不管)|(?:每|各)(?:一)?(?:段|条|句|篇|项|个|行|人)[^,。!?]{0,10}字|(?:标题|摘要|正文|简介|引言|开头|结尾).{0,10}(?:字|字符).{0,8}(?:另外|再|另附)|[字](?:左右|上下)|不含标点|不算标点|不计标点|字数要求是|若.{0,10}超过|[“「”」]/u.test(s))limit=undefined
  else if(hits.length){
    const caps=hits.map(m=>number(m[1]||m[2]))
    limit=caps.every(x=>x===caps[0])?caps[0]:undefined
  }else if(/(?:改成|改为|改到|缩到|放宽到|至少|不少于).{0,6}字/.test(s))limit=undefined
  if(/(?:只|仅)(?:要|给我?|输出|写|发我?|留|返回|提供)(?:可以|可|能|直接|发|的|完整|最终|一份|一条|一段|可用){0,8}(?:正文|原文|成稿|文案|消息|通知|终稿)|(?:可|能|可以)直接(?:复制|转发|发|用|粘贴)|(?:别|不用|无需|不要)(?:另写|加|附|带|给我)?(?:解释|说明|分析|前后缀)/.test(s))plain=true
  if(/(?:另附|附带|加上|附上|同时给|再给|再写|再加|再补|还要|并给出|以及|和)(?:一段|一份|个|你的|写作|简短的?)?(?:说明|解释|理由|分析|补充|备注|备选)|(?:多个|两|三|几)(?:个)?(?:版本|方案)|分别写|字数不限.{0,5}展开/.test(s))return {}
  return {limit,plain}
}
export function formatFor(job){
  if(job.incomplete||job.recall||job.paused||job.source||job.follow?.pending||job.follow?.overflow||job.intent==='pending')return {}
  const f=job.follow
  return (f?.base?[f.base,...f.edits]:[job.goal]).reduce((old,raw)=>parse(raw,old),{})
}
// Count punctuation and emoji. Ignore whitespace and paired Markdown emphasis.
// This is a readable size indicator, never an assertion about the target app.
export const size=s=>[...s.replace(/^[ \t]*#{1,6}[ \t]+/gm,'').replace(/\*\*([^\n*]+)\*\*/g,'$1').replace(/\s/gu,'')].length
const holes=/(?:【[^】\n]{0,16}(?:待填|待补|待定|请填|待确认|[X×]{2}|具体|门牌)[^】\n]{0,22}】|【(?:姓名|联系人|书名)】(?=$|\s*$|[，。；、])|(?:＿|_){3,}|[（(](?:待填|请填写|此处填)[^()（）\n]{0,16}[)）])/mu
const preface=/^(?:好的[，,。 ]*)?(?:以下是|下面是|这是)(?:你(?:要的|需要的))?(?:可(?:以)?直接(?:发|用|复制|转发)(?:送)?的?)?(?:通知|短信|文案|消息|正文|成稿)(?:正文)?[：:]$/
function excerpt(s){
  if(/[\x60]|(?:方案|版本|备选|文案)[一二三123]/m.test(s))return
  const lines=[...s.matchAll(/^([^\r\n]+)\r?$/gm)].filter(m=>m[1].trim())
  const quote=lines.filter(m=>/^>\s*\S/.test(m[1]))
  if(quote.length>1)return
  if(lines.length===2&&preface.test(lines[0][1].trim()))return lines[1][1].trim()
  // One clearly labelled recipient block, or a first paragraph followed
  // by an explicit length aside. Never guess at a substring mid-paragraph.
  if(quote.length===1){
    const m=quote[0],i=lines.indexOf(m)
    if(i>0&&(i===lines.length-1||/^[（(]|^如果你/.test(lines[i+1][1]))&&/^(?:#{1,5}\s*)?(?:\*\*)?(?:发给|给|可直接|可复制|消息正文|短信正文|正文)[^。！？\n]{0,45}(?:消息|短信|文案|正文|通知|邮件)[^。！？\n]{0,20}$/.test(lines[i-1][1].trim()))
      return m[1].replace(/^>\s*/,'').trim()
    return
  }
  const headers=lines.filter(m=>/^(?:#{1,5}\s*)?(?:\*\*)?(?:发给|给|可直接|可复制|群通知|正文)[^。！？\n]{0,38}(?:消息|短信|正文|文案|通知|邮件|可直接复制发送)[^。！？\n]{0,22}$/.test(m[1].trim()))
  if(headers.length===1&&lines.at(-2)===headers[0])return lines.at(-1)[1].trim()
  if(lines.length===2&&/^[（(](?:含标点|含空格|全文|全句|共|约)?\s*\d+\s*(?:个)?字/.test(lines[1][1].trim()))return lines[0][1].trim()
  const fenced=s.match(/^(?:\*\*)?(?:群通知|正文|文案|消息|短信)(?:[（(][^()（）\n]{1,18}[)）])?(?:\*\*)?[：:]?\s*\n+([\s\S]+?)\n\s*---\s*\n(?:几点)?说明[：:]/)
  if(fenced&&!fenced[1].includes('---'))return fenced[1].trim()
}
export function checkDelivery(job,s){
  if(!s||s.length>32000||job.presented||job.pendingPresentation)return
  const {limit,plain}=formatFor(job)
  if(!limit&&!plain)return
  const total=size(s),over=limit&&total>limit
  const empty=holes.test(s)
  const body=empty?null:excerpt(s)
  const extra=!!(body||preface.test(s.split('\n',1)[0].trim())||/(?:^|\n)[ \t]*[-#* ]{0,5}(?:几点说明|字数统计|写作说明|修改说明|备选文案|可直接复制发送)[：:]|\n[ \t]*[（(](?:共|全文|含标点)\s*\d+\s*字/.test(s))
  if(!over&&!empty&&!extra)return
  const issues=[]
  if(over)issues.push('整条回复有 '+total+' 字，超过你要的 '+limit+' 字。')
  if(empty)issues.push('还有地方没填，发出去前先看一下。')
  else if(extra)issues.push('正文外可能还带了说明。')
  const note=issues.join('')
  const out={note,total,limit:limit??null,empty,extra}
  if(body&&body!==s&&(!limit||size(body)<=limit)&&!holes.test(body)&&!/[<>]/.test(body)&&s.indexOf(body)===s.lastIndexOf(body)&&s.includes(body)){
    out.start=s.indexOf(body)
    out.end=out.start+body.length
    out.bodySize=size(body)
  }
  return out
}
