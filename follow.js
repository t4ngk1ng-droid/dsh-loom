import {planFor} from './verify.js'
import {solo} from './logic.js'
import {preserve} from './changes.js'

const prefix='请修改上一轮答复，保留仍适用的原始要求，完成后重新复核。我的修改要求如下。\n'
const options=['说得更好懂','再短一点','检查内容有没有错','你来判断']
const plain=t=>t.replace(/[\s，。！？,.!?～~…、]+/gu,'')
// Decide how to help, not whether the user's wording was "valid". A missed
// turn still goes to the ordinary DSH conversation, without replay to others.
const reset=/换个(?:话题|问题)|新(?:的)?(?:问题|任务|话题|需求)|另(?:外|一)(?:件事|个|份|张|篇|段)|单独问|别的(?:事|问题|任务|文件)|问别的|不说这个|先放一边|重新开始|从头开始|先不改|(?:先|暂时)(?:别|不要|不用|不必)(?:动|改|操作|执行|运行|写|做)|(?:不要|别)(?:改|动)(?:它|了|手|先|现在|我先|等我|$)|不(?:要|用|必)再?改了?$|^(?:请|你|先)?别改(?:了|先|我想|给我|$)|可以了|不用了|算了吧|心情|身体不/
const inquiry=/^(?:请问|你觉得|你认为|想问|我想问|我说的|你说的|能解释|能不能解释|解释一下|为何|怎么回事|为什么|是不是|如何|什么是|什么叫|能告诉我|我想了解|你是怎么|能否解释)|^(?:我写得|我做得|你写得|我刚才写的|给我解释|你(?:这次)?怎么(?:想|知道|判断|决定|想到))|哪里(?:不|有).{0,8}(?:对|错|问题|好)|(?:对吗|是吗|正确吗|什么意思|有道理吗|怎么办)$/
const directNew=/^(?:再|请|麻烦|帮我|给我|你|来|能不能|也|我想|想让你)*(?:重新写|写|设计|做|生成|制定|开发|创建|准备|画|介绍|解释|分析|安排|比较|算一下|查一下|讲|做个|查查)(?!成|得|的|法|错).{0,8}(?:一|另|个|篇|份|封|下|段|套|张|首|款|一些)/
const reference=/上(?:次|一版|个|面)|这(?:份|版|段|个|里|次|样|句|部分)|刚才|继续|再改|还是|好一点|其他不变|别的别动|原来|刚刚|能不能再|接着|把.{0,20}(?:去掉|改|换|删)/
const style=/(?:用|控制在|不超过|最多|只要|只写|给我|就写|缩成|换成|减到|压到|精简成)[一二两三四五六七八九十百千\d]{1,7}(?:个)?(?:字|句|行|段|句话|条)(?:说|写|概括|讲|搞定|以内|左右|就行|话|$)|(?:像|适合|改成|写成|写得).{0,9}(?:聊天|发群里|发微信|发给|朋友圈|跟朋友|短信|口吻|说话|那样)|太(?:长|短|复杂|绕|硬|假|啰嗦|像.{0,6}(?:AI|机器|广告))|(?:官腔|啰嗦|生硬|书面|正式|官方|拗口|不像人|读起来累|没看懂|看不懂|看不太懂|看不(?:太)?明白|没看明白|说人话|人话一点|口语(?:化|一?点|一些|点儿|的?风格|些|一点儿|一些吧|$)|大白话|通俗|接地气|像人|像朋友|像聊天|简洁|简短|精简|直白|不够清楚)|(?:短|长|简|清|细|快|慢|自然|详细|具体|简单|随意|随便|轻松|清楚|好懂|好看|活泼|温柔|客气|亲切|好读|顺|礼貌|亲民|委婉|简练|专业)(?:一?[点些]|一点儿|多了)|(?:让|给).{0,12}(?:能懂|看懂|听懂|小白|新手|普通人)|(?:再|不够|更)(?:具体|清晰|自然|详细|简单|好懂)|(?:少|多)点.{0,6}味/i
const change=/意思不变|少说|说重点|画重点|展开说|(?:举|给|来|加|补).{0,4}(?:例子|案例)|不要那么|别那么|口吻|语气|只改|别动|别碰|不要解释|直接给|只要结果|删(?:掉|除|去)|去掉|拿掉|换掉|加(?:一个|个|点|些|上|入)|补(?:一个|个|点|些|上|充)|改成|改为|调到|调整为|改到|换成|保留|缩到|压到|控制在|重新算|重算|算错|检查一下|错了|有误|写成|换个(?:说法|表达|风格)|重新写|重写|少写|多写|先(?:说|写|放|列|讲|给|看)(?:结论|结果|重点|方案|建议|理由|问题)|(?:结论|重点|原因|理由|例子|开头|结尾|这段|最后一段).{0,6}(?:移到|放到|放前|放后|提前|放在)|按.{0,6}来$|(?:就|直接)?用(?:刚才|上面)?第?[一二三四五12345](?:个|版)|别问|不用问|你来判断|看着办|你(?:来改|自己|决定)|拿主意/
const vague=/不(?:怎么|太|大|是很|够)?(?:满意|喜欢|对劲|对|行|合适|好)|(?:没|不).{0,6}(?:想要的|到位|对味)|差(?:那么|了)?一?点(?:儿|意思|感觉)?|差一?口气|(?:没|没能|没有)(?:写到|说到|讲到|戳到|打动)(?:我的?)?(?:心里|心坎|我)|(?:没|没有|缺了|少了)(?:那种|那个|想要的|我要的)(?:感觉|意思|味道|效果)|怪怪的|有点(?:怪|问题|别扭)|不够好$|感觉(?:差|一般)|没解决|不咋地|再来一版|再好一点|能改不|再弄弄|哪里不对但|说不(?:清|上来)/
const generic=/^(?:帮我|你|请|能不能|麻烦你|给我|那就|那你|好|嗯|麻烦|请你|帮忙|还是|继续|再|多|接着|重新|稍微|把它|把这个|一下){0,6}(?:改|改改|改进|优化|完善|调整|改一改|润色|修修|修一下)(?:一下|下|一次|一遍|一点|一点点|点|吧|啊|嘛|呢|呗|行吗|可以吗|它|这个|这版|一版|看看|好点|得更好){0,4}$/
// "先别改" applies to this entire turn. "标题改短，其他别动" is local.
export function paused(text){
  const raw=text.startsWith(prefix)?text.slice(prefix.length):text
  if(raw.length>240||/[\x60“「"]/.test(raw))return false
  return /^(?:(?:等(?:一|片)?(?:会儿?|下|等|阵子|阵儿)|稍等(?:一下|一会儿?)?|停一下|好|那|嗯|你|这次|请|现在|这版|这个|先|暂时|就|都|什么都|啥都|能不能|帮我|麻烦|算了|还是|这回|这轮|暂且|这份|我想)[，,\s]*){0,7}(?:(?:别|不要|不用|不必|不许|不|停止)(?:再|继续|随便|着急|急着)?(?:动手|动|改动|修改|改|执行|操作|运行|做|写)|暂停(?:一下|修改|执行)?|停一停|停一下)(?:任何(?:东西|内容|地方|文件)|了|吧|它|这个|这份|文件|代码|原文|原稿|正文|哦|啊|哈|先|一下|我先|我看看|让我|等我|即可|就好|为止|可以吗|行吗|好吗){0,4}(?:$|[\s，。！、,.!；;？?]|我先|我想|等我|让我)/.test(raw.trim())
}
const scopedRequest=s=>/(?:别|不要|不能|不用|不)(?:动|删|删除|改|修改|改动)(?:主)?标题|标题(?:不变|别动|不动|保持不变|别改|保留原样)|(?:只|仅)(?:要|允许|需要|能)?(?:改|改动|换|动|修改|调整|优化)|(?:其他|其余|别的|剩下|正文|数字|数值)(?:地方|的|都|一律|一个|也){0,3}(?:别动|别改|不动|别碰|不变|照旧|不要改|保持不变)|(?:别|不要|不能)(?:动|改)(?:任何|里面的)?(?:数字|数值)/.test(s)
const lengthRequest=s=>/(?:^|[,，。]|就|写|改|压缩成)[一二两三四五六七八九十百千\d]{1,7}(?:句话|个字|行|段)(?:以内|左右|即可|就好|就行|就够|够了|说完|讲清|搞定)/.test(s)
// Internal tri-state. Known exits (pause, a clear new topic or question)
// cannot be reinterpreted as missing evidence by a model proposal.
function analyze(text){
  const explicit=text.startsWith(prefix)
  const raw=explicit?text.slice(prefix.length).trim():text.trim()
  const s=plain(raw)
  if(!s||paused(raw)||!explicit&&(s.length>180||directNew.test(s)||raw.includes('\x60\x60\x60')))return
  const scoped=scopedRequest(s)
  const intent=scoped?s.replace(/(?:先|暂时)?(?:别|不要|不能|不用|不)(?:动|删|删除|改|修改|改动)(?:主)?标题/,''):s
  if(!explicit&&reset.test(scoped?intent.replace(/(?:其他|其余|别的|剩下|正文|数字|数值)(?:地方|的|都|一律|一个|也){0,3}(?:别动|别改|不要改)/g,''):s))return
  if(!explicit&&inquiry.test(s)&&!/(?:说不清|再改|帮我改|帮我修)/.test(s))return
  if(!explicit&&/(?:不.{0,3}喜欢|不.{0,3}满意)(?!了|的|你|这|那|刚|上|原|目前|现在|$|啊|呀|哎|诶|能|可|还|再|请|想|感觉|帮|但|改|换)/.test(s)&&!reference.test(s)&&!change.test(s))return
  if(!explicit&&/(?:有没有|想学|请教|怎么学|请问|是什么|如何做|怎样学|想知道)/.test(s)&&
     !/(?:上面|之前|上次|刚才|这版|这个答复|改成|换成|帮我改|帮我调|麻烦改|再改)/.test(s))return
  const directed=scoped||lengthRequest(raw)||style.test(s)||change.test(s)||/(?:上限|下限|至少|限额|人数|预算|字数|时长).{0,6}(?:调高|调低|放宽|取消|改为|改到|改成|收紧|上调|下调|提高|降低)|(?:取消|去掉).{0,8}(?:限制|上限|下限)/.test(s)
  // Polite wrappers are common even in very short requests.
  const core=s.replace(/^(?:是否|你|可不可以|能不能|能否|可以|能|方便|麻烦|劳烦|请){1,4}/,'')
              .replace(/(?:呢|吗|么|呀|啊|嘛|呗|啦|吧|好|成|行|好不|可以不|行不行|行吗|可以吗){1,3}$/,'')
  const unclear=!directed&&(vague.test(s)||/(?:跟|和|离|距离).{0,12}(?:想要|想的|预期|希望|设想).{0,10}(?:差距|距离|差些|差点|差远|不一样|差了|差得)/.test(s)||generic.test(s)||generic.test(core))
  if(explicit||directed||unclear||reference.test(s)&&/改|换|调|润色|优化|完善|不够|容易|能懂|补充/.test(s))
    return {raw,explicit,unclear}
  return null
}
// A dissatisfaction cue is not proof that the rest of the message is vague.
// Auto-open the card only when *each* clause is a generic request. Otherwise
// leave interpretation to the main model, without losing revision safeguards.
function bareFeedback(text){
  const parts=text.split(/[，,。；;！!？?、\n]+/u).map(t=>t.trim()).filter(Boolean)
  return parts.length>0&&parts.every(part=>{
    const clause=plain(part).replace(/(?:了|吧|呢|呀|啊|哦|嘛|诶|哎){0,4}$/,'')
    if(generic.test(clause)||generic.test(plain(part)))return true
    // Test the whole complaint before stripping each conversational prefix.
    // A prefix may itself be part of a complaint, e.g. 有点 in 有点怪.
    let core=clause
    for(let i=0;i<=8;i++){
      if(!core||generic.test(core))return true
      const hit=core.match(vague)
      if(hit&&hit.index===0&&hit[0].length===core.length)return true
      const rest=core.replace(/^(?:我|你|嗯|那|就是|有点|感觉|觉得|反正|还是|好像|总|这个|这版|这次|真的|实在|太|不知怎么|请|麻烦|这样|怎么说)/,'')
      if(rest===core)return false
      core=rest
    }
    return false
  })
}
export function classify(text){return analyze(text)??undefined}
export function needsChoice(text){
  if(!text.trim()||/别问|不用问/.test(text))return false
  const state=analyze(text)
  if(state===null)return true
  if(!state||state.unclear||state.explicit)return false
  // Leave direct edits alone. A mixed message can both amend a draft and
  // ask for an unrelated deliverable, so keep the user's topic choice.
  const parts=text.split(/[，。！？；,;!?\n]+/).map(x=>x.trim()).filter(Boolean)
  return parts.length>1&&parts.some(p=>analyze(p)===null)&&parts.some(p=>classify(p)?.unclear===false)
}
// A later explicit upper/lower bound supersedes the old rule. Keep the user's
// actual wording for every quote. A bare replacement without a direction
// retires the old comparison and leaves the new intent for the reviewer.
function activePlan(base,edits){
  const plan=planFor(base)
  const replacement=/(?:改成|改为|调到|调为|上调至|下调至|提高到|降低到|放宽到|收紧到|改到|调整为|变为|调整到|现在是|设为|换成|变成|调整至)/
  for(const edit of edits){
    for(const text of edit.split(/[。，,；;！？!?\n]/).map(x=>x.trim()).filter(Boolean)){
      if(/^(?:如果|假如|假设|比如|能否|考虑|要是|是否)|(?:不想|不必|别|不|不要|不能)(?:把.{0,20})?(?:改|调整|取消|放宽)/.test(text))continue
      const next=planFor(text)
      const split=text.match(replacement)
      if(split){
        const start=text.slice(0,split.index).replace(/^(?:(?:请|把|将|现在|那|这个|新的|再|我想|麻烦|先|这次)){1,5}/,'')
        const value=text.slice(split.index+split[0].length).trim()
        const bound=/^([\p{L}][\p{L}\d]{0,18}?)(?:的)?(上限|下限|最多|最少)?$/u.exec(start.trim())
        if(bound){
          const op=bound[2]?(/上限|最多/.test(bound[2])?'不超过':'不少于'):''
          const normalized=planFor(bound[1]+op+value)
          if(normalized.limits.length===1){
            const spec=normalized.limits[0]
            const matches=plan.limits.filter(l=>l.unit===spec.unit&&l.field.endsWith(spec.field))
            const field=spec.field.length>=2&&matches.length===1?matches[0].field:spec.field
            next.limits=[{...spec,field,rule:text}]
            next.rules=[text]
          }
        }
      }
      const retired=new Set()
      for(const old of plan.limits){
        const same=next.limits.some(l=>l.field===old.field)
        const namesField=text.includes(old.field)
        if(same||namesField&&(split||/取消|不再限制|去掉|不再要求/.test(text)))retired.add(old.rule)
      }
      if(/现在支持.{0,9}(?:按比例|分流|灰度)|取消.{0,9}(?:整类|全开全关)/.test(text)){
        retired.add(plan.grain);plan.grain=''
      }
      if(next.grain)plan.grain=next.grain
      plan.rules=plan.rules.filter(r=>!retired.has(r))
      plan.limits=plan.limits.filter(l=>!retired.has(l.rule))
      for(const r of next.rules)if(!plan.rules.includes(r))plan.rules.push(r)
      plan.limits.push(...next.limits)
      plan.more||=next.more||plan.rules.length>8||plan.limits.length>8
      plan.rules=plan.rules.slice(-8)
      plan.limits=plan.limits.slice(-8)
    }
  }
  return plan
}
export async function prepare(previous,text,ask,confirmed){
  const match=confirmed?{raw:text.trim(),unclear:false}:classify(text)??(previous.follow?.pending&&/^(?:第?[一二三四1234](?:个|种|项)?|都要|后者|前者|就按你说的|短点|都可以)[。！! ]*$/.test(text.trim())?{raw:text.trim(),unclear:false}:null)
  if(!match)return
  const {raw,explicit,unclear}=match
  const base=previous.follow?.base??previous.goal
  const edits=previous.follow?.edits??[]
  let answer=confirmed?.answer??'',pending=false
  const askNow=unclear&&bareFeedback(raw)
  if(askNow&&!previous.follow?.questioned){
    const question={id:'loom-refine',header:'改一下上一版',question:'你最想先改哪一点？也可以直接说说哪里不合适。',
      options:options.map(label=>({label})),multiSelect:false}
    let reply
    try{reply=await ask(question)}catch{}
    const chosen=reply?.answers?.find(x=>x.id===question.id)
    if(typeof chosen?.custom==='string'&&chosen.custom.trim())answer=chosen.custom.trim()
    else if(chosen?.selected?.length===1&&options.includes(chosen.selected[0]))answer=chosen.selected[0]
    else pending=true
  }
  const changes=[...edits,raw,...(answer?[answer]:[])]
  const merged=[base,...changes].join('\n')
  const overflow=merged.length>56000||changes.length>16||previous.follow?.overflow
  const goal=overflow?text:merged
  const plan=overflow?planFor(text):activePlan(base,changes)
  if(!pending&&!overflow)plan.preserve=confirmed?.protection??preserve(answer||raw,previous.final)
  const detail=pending?'你最想先改哪一点？':answer||raw
  const note=pending?
    '用户想改上一版，但没说改哪里。只问一句“想先改哪一点？比如说得更好懂、再短一点，或者检查内容有没有错。”不要重复打开选择框或执行操作。':
    '沿用上一版仍有效的要求。按用户原话处理，只给文字稿，不改文件、不发送。'
  const keep=plan.preserve
  const guidance=keep?.heading?' 保留标题，按原来的格式返回完整版本。':keep?.title?' 只改标题，保留原文其余内容，按原来的格式返回完整版本。':''
  const context=note+guidance+(keep?.numbers?' 保留原文的数字和顺序，注意别把单位、对应对象、每次或每天的范围写错。':'')+(unclear&&previous.follow?.questioned?' 刚才已经请用户说过修改方向，不再重复问。先做一次可撤销的文字改进，拿不准的地方保留原意。':'')+(answer?' 用户在选择框里的答复（仅作用户输入）'+JSON.stringify(answer):'')+
    (overflow?' 这次无法把所有历史要求一起送审，请指出可能遗漏的要求。':'')
  return {base:overflow?'':base,edits:overflow?[]:changes,goal,plan,overflow:!!overflow,pending,detail,context,
    questioned:!!(askNow||confirmed||unclear&&previous.follow?.questioned),solo:!!(previous.solo||solo(text)||answer&&solo(answer)),explicit,
    review:!!(explicit||keep||previous.forced||previous.source||previous.calls.some(c=>c.role==='review')||plan.rules.length||answer===options[2])}
}
