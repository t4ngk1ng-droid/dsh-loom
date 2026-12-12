window.__ModuleLoader__.load({
  id:'@t4ngk1ng/dsh-loom',
  factory(require){
    const React=require('react')
    const {createElement:h,useState,useEffect,useRef}=React
    const css=`.loom-ui{--ink:var(--dsw-alias-label-primary,CanvasText);--dim:var(--dsw-alias-label-secondary,GrayText);--muted:var(--dsw-alias-label-tertiary,var(--dim));--edge:var(--dsw-alias-border-l2,color-mix(in srgb,currentColor 14%,transparent));--accent:var(--dsw-alias-state-business-primary,LinkText);--warn:var(--dsw-alias-state-warn-label,var(--ink));--bad:var(--dsw-alias-state-error-primary,Firebrick);--hover:var(--dsw-alias-interactive-bg-hover,color-mix(in srgb,currentColor 7%,transparent));--sm:var(--dsw-radius-sm,6px);--md:var(--dsw-radius-md,10px);color:var(--ink);font:inherit;font-family:var(--dsw-font-family,inherit);font-size:13px;line-height:20px;letter-spacing:normal;text-align:left;min-width:0;overflow-wrap:anywhere;box-sizing:border-box}
.loom-ui *{box-sizing:border-box}
.loom-ui button,.loom-ui textarea,.loom-ui select{appearance:auto;font:inherit;color:inherit;background:transparent;border:0;border-radius:var(--sm);padding:4px 8px;box-shadow:none;letter-spacing:normal;margin:0}
.loom-ui button,.loom-ui select,.loom-ui summary{cursor:pointer}
.loom-ui button{display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;font-weight:500;min-height:28px;color:var(--dim);font-size:12px;line-height:18px;transition:background-color .12s}
.loom-ui svg{display:block;flex:none}
.loom-ui button:disabled,.loom-ui select:disabled{cursor:default;opacity:.55}
.loom-ui button:hover:not(:disabled),.loom-ui select:hover:not(:disabled),.loom-ui summary:hover{background:var(--hover);color:var(--ink)}
.loom-ui :is(button,summary,textarea,select):focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--accent));outline-offset:1px}
.loom-ui button.lo-primary{background:var(--dsw-alias-button-info-fill,var(--accent));color:var(--dsw-static-neutral-00,#fff);padding-inline:12px}
.loom-ui button.lo-primary:hover:not(:disabled){background:var(--dsw-alias-button-info-hover,var(--accent));color:var(--dsw-static-neutral-00,#fff)}
.loom-ui :is(button.lo-accent,.lo-accent){color:var(--accent)}
.loom-ui button.lo-brand{color:var(--ink);font-size:13px;font-weight:500;padding:4px 7px;gap:6px;line-height:20px;min-height:28px}
.loom-ui button.lo-brand svg{color:var(--accent)}
.loom-ui button.lo-brand .lo-dot{background:var(--dsw-alias-state-warn-primary,var(--warn));margin-left:1px}
.loom-ui button.lo-switch{font-size:13px;line-height:20px;height:28px;max-width:152px;padding-inline:8px}
.loom-ui .lo-muted{color:var(--muted);font-size:12px;line-height:18px;font-variant-numeric:tabular-nums}
.loom-ui .lo-g{color:var(--dim)}
.loom-ui .lo-warn,.loom-ui button.lo-warn{color:var(--warn)}
.loom-ui .lo-bad,.loom-ui button.lo-bad{color:var(--bad)}
.loom-ui .lo-row,.loom-ui.lo-row{display:flex;gap:4px;flex-wrap:wrap;align-items:center}
.loom-ui .lo-grow{flex:1 1 auto;min-width:0}
.loom-ui .lo-dot{display:inline-block;flex:none;width:6px;height:6px;border-radius:50%;background:currentColor}
.loom-ui .lo-run{color:var(--accent);animation:loom-active 1.45s ease-in-out infinite}
@keyframes loom-active{0%,100%{opacity:1}50%{opacity:.35}}
@media(prefers-reduced-motion:reduce){.loom-ui .lo-run{animation:none}.loom-ui button{transition:none}}
.loom-ui.lo-inline{display:inline-flex;align-items:center;gap:4px}
.loom-ui.lo-bar,.loom-ui.lo-card{container-type:inline-size;margin:5px 0;width:100%}
.loom-ui.lo-bar{padding:3px 6px;color:var(--dim)}
.loom-ui.lo-card{padding:4px 0}
.loom-ui.lo-card summary{margin-inline:0;padding-inline:0}
.loom-ui.lo-card .lo-open{margin-inline-start:-4px;padding-inline:5px}
.loom-ui .lo-title{font-weight:500;line-height:20px}
.loom-ui .lo-desc{margin:5px 0;color:var(--dim);font-size:13px;line-height:21px;white-space:pre-wrap;overflow-wrap:anywhere}
.loom-ui .lo-line{padding-left:10px;margin:4px 0;border-inline-start:2px solid var(--dsw-alias-state-warn-primary,var(--edge));font-size:13px;line-height:20px;color:var(--dim)}
.loom-ui .lo-confirm{margin:6px 0 2px;padding:10px;border:.5px solid var(--dsw-alias-border-l3,var(--edge));border-radius:var(--md)}
.loom-ui .lo-controls{gap:2px}
.loom-ui .lo-confirm .lo-controls{margin-top:6px;justify-content:flex-end}
.loom-ui textarea{display:block;background:var(--dsw-alias-bg-layer-1,transparent);width:100%;min-height:76px;resize:vertical;margin:7px 0;padding:8px;border:.5px solid var(--edge)}
.loom-ui.lo-panel{overflow:auto;height:100%;width:100%;padding:0 16px 16px;container-type:inline-size;overscroll-behavior:contain;scrollbar-width:thin}
.loom-ui .lo-section{padding:14px 0;border-bottom:.5px solid var(--edge)}
.loom-ui .lo-head{margin:0 0 6px;font-size:12px;color:var(--muted)}
.loom-ui .lo-goal{font-size:14px;font-weight:500;line-height:22px;margin:12px 0 6px}
.loom-ui .lo-item{gap:8px;padding:5px 0;font-variant-numeric:tabular-nums;line-height:20px}
.loom-ui .lo-item .lo-grow{flex:1 1 75px}
.loom-ui .lo-duration{min-width:58px;text-align:right}
.loom-ui .lo-link:focus-visible{color:var(--ink)}
.loom-ui .lo-summary{padding:6px 0}
.loom-ui .lo-metric{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:3px 0;color:var(--dim);font-size:12px;font-variant-numeric:tabular-nums}
.loom-ui .lo-metric>span:last-child{color:var(--ink)}
.loom-ui details{margin:6px 0}
.loom-ui summary{color:var(--dim);font-size:13px;line-height:22px;padding:4px;margin:0 -4px;border-radius:var(--sm);user-select:none}
.loom-ui .lo-copy{white-space:pre-wrap;background:var(--dsw-alias-bg-layer-1,var(--hover));font-size:13px;line-height:20px;padding:8px 10px;border-radius:var(--sm);max-height:240px;overflow:auto;user-select:text;overflow-wrap:anywhere;margin:4px 0 10px}
.loom-ui .lo-history{width:100%;white-space:normal;justify-content:space-between;text-align:left;gap:8px;margin-top:3px;padding:6px}
.loom-ui .lo-history[aria-current=true]{background:var(--hover);color:var(--ink)}
.loom-ui .lo-limit{min-width:60px;border:.5px solid var(--edge);font-size:12px}
.loom-ui .lo-diff{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}
.loom-ui .lo-diff strong{color:var(--ink);font-size:14px}
.loom-ui .lo-history .lo-muted{flex:none}
.loom-ui .lo-history .lo-grow{flex:1 1 0;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.loom-ui .lo-limit option{background:var(--dsw-alias-bg-base,Canvas);color:var(--ink)}
@container(max-width:355px){.loom-ui .lo-extra{display:none}.loom-ui .lo-row{gap:3px}.loom-ui .lo-controls button{padding:4px 6px}.loom-ui .lo-head{margin-bottom:4px}}
`
    const id='dsh-loom',key='dshLoomB'
    const paths={
      loom:'M6 6.5l3 6.5m5-6.5-3 6.5M7 5h6M7 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 15a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
      open:'M4 3.5h12a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1ZM12 4v12',
      check:'M4 10l4 4 8-9',warn:'M10 6v4m0 3v.1M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
      stop:'M6 6h8v8H6z',arrow:'M7 5l5 5-5 5'
    }
    const icon=(name,size=16)=>h('svg',{width:size,height:size,viewBox:'0 0 20 20',fill:name==='stop'?'currentColor':'none',stroke:'currentColor',strokeWidth:1.6,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:paths[name]}))
    const div=(className,...children)=>h('div',{className},...children)
    const span=(className,...children)=>h('span',{className},...children)
    const muted=t=>span('lo-muted',t)
    const row=(...c)=>div('lo-row',...c)
    const button=(title,onClick,cls='',content=title,opts={})=>h('button',{type:'button',title,'aria-label':title,onClick,className:cls,...opts},...(Array.isArray(content)?content:[content]))
    const mkAlert=msg=>msg?h('div',{className:'lo-bad',role:'alert'},msg):null
    // Keep old session records readable without rewriting them.
    const promiseText=s=>/这句话给出了承诺|这句话说得太绝对了/.test(s||'')
    const plain=s=>promiseText(s)?'什么情况下能做到？如果有例外，最好把条件也写清楚。':s
    const titles={
      '程序给出修订':'已按原件修正','程序核对一致':'数量和清单都对得上','评审未发现实质问题':'复核没发现明显问题',
      '评审依据不足':'有些数字找不到出处','正文或依据已变化':'答复改过了，得再看一遍',
      '保留原稿':'复核后保留原稿','未取得核对结论':'这次没能复核','保证条件待核实':'这句话说得太绝对了',
      '上限尚未证实':'实际亏损可能更多','分流方式待确认':'系统能这样试吗？','数值不符合要求':'这个数不符合要求',
      '计费天数待核实':'可能少算了几天','终稿待核实':'最后这版还得确认一下','原件存在反例':'表里有个数超过了上限',
      '按要求不委派':'只由主模型回答','未验证':'这次没能确认','证据已失效':'之前的检查已经不适用了',
      '指控缺少原文':'没找到复核提到的原句','检查异常':'检查结果对不上','超出复核范围':'内容太长，没能一次看完',
      '执行证据不足':'还看不出测试是否通过','分工未齐':'有成员没交回答案','争议未决':'还有分歧，先保留原稿',
      '修订未验证':'新稿还得再看一遍','待确认':'还需要确认','建议复查实际产物':'还得看看实际交付的文件',
      '仅复核修改段':'只检查了改动的部分','建议人工复查':'这里需要你看一下','直接处理':'主模型直接回答'
    }
    function desc(j){
      if(j.interrupted)return '这次中途停了，已经做过的操作不会自动撤销。'
      if(j.phase==='正文需要整理')return j.delivery?.note||'发出前先看看正文。'
      if(j.trace?.limited&&!j.warning)return '电脑可用内存不够，没能完成这次复核。原稿还在，等电脑空闲后可以再检查。'
      if(j.trace?.recall)return j.warning||'和上次的答复文字一致。这次没有重新复核。'
      if(j.warning)return plain(j.warning)
      if(j.stale)return '复核后，答复或相关文件又有变化。之前的结论只适用于旧版。'
      if(j.partial)return j.notice||'有成员没能完成任务，这一轮还没查完。'
      if(j.phase==='执行证据不足')return /工具调用/.test(j.reviewed?.note)?'测试后又有操作，最好用最新版本再跑一次。':'还没看到足以确认测试通过的运行记录。可以请主模型贴出测试结果。'
      return plain(j.reviewed?.note||j.notice)||'记录不完整，可以输入 /loom status 看看还留下了哪些信息。'
    }
    const tone=j=>j.attention?'lo-warn':'lo-g'
    const resultIcon=j=>icon(j.attention?'warn':j.reviewed?.contract?'check':'loom')
    const resultTitle=j=>j.trace?.limited&&!j.interrupted&&!j.warning?'内存不足，复核没完成':j.trace?.recall&&!j.interrupted?(j.warning?'和上次的文字不完全一样':'这次只取原文'):promiseText(j.warning)?'这句话说得太绝对了':titles[j.phase]||j.phase
    function summary(j){
      if(!j.reviewed?.contract||j.stale||j.interrupted||!j.answer)return ''
      try{
        const curr=JSON.parse(j.answer)
        if(!Number.isSafeInteger(curr.count)||!Array.isArray(curr.ids))return ''
        let note='共 '+curr.count+' 项，数量和清单均与原件一致。'
        if(j.draft&&j.draft!==j.answer){
          const prev=JSON.parse(j.draft)
          if(prev.count!==curr.count&&Number.isSafeInteger(prev.count))
            note='从 '+prev.count+' 项修正为 '+curr.count+' 项，清单已按原件重算。'
          else if(prev.count===curr.count)note='数量相同，已修正清单内容或顺序。'
        }
        return note
      }catch{return ''}
    }
    function Diff({j}){
      if(!j.reviewed?.contract||j.stale||j.interrupted)return null
      try{
        const before=JSON.parse(j.draft),after=JSON.parse(j.answer)
        if(!Array.isArray(before.ids)||!Array.isArray(after.ids)||!Number.isSafeInteger(before.count))return null
        const add=after.ids.filter(x=>!before.ids.includes(x))
        const remove=before.ids.filter(x=>!after.ids.includes(x))
        const labels=arr=>arr.slice(0,5).map(v=>clip(String(v),32)).join('、')+(arr.length>5?' 等 '+arr.length+' 项':'')
        return div('lo-summary',row(muted('数量'),span('',String(before.count)),icon('arrow',14),h('strong',{className:'lo-g'},String(after.count))),
          add.length>0&&div('lo-desc','补入 · '+labels(add)),
          remove.length>0&&div('lo-desc','移除 · '+labels(remove)),
          !add.length&&!remove.length&&before.count===after.count&&div('lo-desc','请对照下方两份清单查看顺序。'))
      }catch{return null}
    }
    const clip=(s,n)=>s.length>n?s.slice(0,n)+'…':s
    const count=j=>'已委派 '+j.calls.length+' / '+j.limit+' 次'
    const running=j=>span('lo-dot lo-run '+(j.phase==='等你决定'?'lo-warn':'lo-g'))
    function useBoard(props){
      const s=props.useProjection(key)
      const child=props.useSession(x=>x.subagent!=null)
      const [pending,setPending]=useState(false), [error,setError]=useState('')
      const seq=useRef(0), lock=useRef(false)
      useEffect(()=>{
        seq.current++;lock.current=false;setPending(false);setError('')
        return ()=>{seq.current++}
      },[props.sessionId])
      async function action(fn){
        if(lock.current)return false
        lock.current=true
        const t=seq.current
        setPending(true);setError('')
        try{await fn();return t===seq.current}
        catch(e){if(t===seq.current)setError(e?.message||'操作失败，请重试。');return false}
        finally{if(t===seq.current){lock.current=false;setPending(false)}}
      }
      return {s,pending,error,visible:!!s&&!child,
        run:op=>action(()=>props.execute(op)),
        open:(job,mode)=>action(()=>props.open(job?.id,mode))}
    }
    function Switch(props){
      const {s,visible,pending,error,run}=useBoard(props)
      if(!visible)return null
      const hint=s.active?'关闭本会话的自主协作，主会话仍可继续':'开启本会话自主协作，使用当前模型额度，每轮最多委派 '+s.limit+' 次'
      return h('span',{className:'loom-ui lo-inline'},
        button(hint,()=>run(s.active?'off':'on'),s.active?'lo-switch lo-accent':'lo-switch',
          [icon('loom',14),pending?'处理中':s.active?'协作已开':'自主协作'],{'aria-pressed':s.active,disabled:pending||(!s.active&&s.busy)}),
        error&&h('span',{role:'alert',title:error,className:'lo-bad'},'操作失败'))
    }
    function Header(props){
      const u=useBoard(props)
      if(!u.visible||!u.s.active)return null
      const attention=!u.s.busy&&u.s.history[0]?.attention&&!u.s.history[0]?.accepted
      const status=attention?'Loom · 有些地方还得确认':'Loom · 查看协作详情与委派上限'
      return div('loom-ui lo-inline',button('查看协作详情与委派上限',()=>u.open(),'lo-brand',
        [icon('loom',16),'Loom',attention&&span('lo-dot')],{title:status}),mkAlert(u.error))
    }
    function Stop({u,j}){
      const [ask,set]=useState(false)
      if(!ask)return button('停止本轮并关闭协作',()=>set(true),'lo-link',[icon('stop',13),'停止'],{disabled:u.pending})
      return h('div',{className:'lo-row',onKeyDown:e=>{if(e.key==='Escape'){e.stopPropagation();set(false)}}},
        muted('同时停止主会话并关闭协作？'),
        button('取消停止',()=>set(false),'lo-link','取消',{autoFocus:true}),
        button('确认停止本轮',()=>u.run('stop '+j.id),'lo-bad','确认停止',{disabled:u.pending}))
    }
    function Dock(props){
      const u=useBoard(props), j=u.s?.current
      if(!u.visible||!u.s.active||!j||j.closed||(!j.calls.length&&(j.phase==='统筹处理'||j.reviewed?.level==='直接处理')))return null
      return div('loom-ui lo-bar',row(running(j),h('span',{role:'status',className:'lo-title'},j.phase),
        span('lo-extra lo-muted',count(j)),span('lo-grow'),button('查看协作详情',()=>u.open(),'lo-link','详情'),
        h(Stop,{u,j,key:j.id})),mkAlert(u.error))
    }
    function Actions({u,j,links}){
      const [mode,setMode]=useState(''), [draft,setDraft]=useState('')
      function revise(){
        const d=j.delivery
        if(d&&!draft)setDraft(['只给一份完整正文，不加开场、说明或备选。',d.limit?'整条不超过'+d.limit+'字。':'',
          '保留已确认的内容，不自行补充新安排。',d.empty?'能省去的空缺就省去，确实缺关键信息时先问我。':''].join(''))
        setMode('revise')
      }
      const target=j.id+'.'+j.version
      const current=u.s.active&&!u.s.busy&&!j.interrupted&&j.version&&j.turn===u.s.turn&&u.s.history[0]?.id===j.id
      if(!current)return links?div('lo-row lo-controls',links,j.accepted&&span('lo-g','已签收')):null
      const action=(op)=>async()=>{
        if(await u.run(op)){setMode('');setDraft('')}
      }
      return h(React.Fragment,null,
        div('lo-row lo-controls',links,span('lo-grow'),
          button('填写修改要求',revise,'',j.delivery?'调整正文':'要求修改',{disabled:u.pending}),
          j.accepted?span('lo-g','已签收'):button('签收此版本',()=>setMode('accept'),'lo-link','签收',{disabled:u.pending})),
        mode==='accept'&&!j.accepted&&div('lo-confirm',
          div('lo-title',j.attention?'还有些地方没确认，仍要签收吗？':'确认签收这份回复？'),
          div('lo-desc','只记录你的决定，保留原有核对结论。'),
          div('lo-row lo-controls',button('取消',()=>setMode(''),'lo-link','取消',{autoFocus:true}),
            button('确认签收',action('accept '+target),'lo-primary','确认签收',{disabled:u.pending}))),
        mode==='revise'&&div('lo-confirm',
          div('lo-title','希望改哪里？'),
          h('textarea',{autoFocus:true,onKeyDown:e=>{if(e.nativeEvent.isComposing)return;e.stopPropagation();if(e.key==='Escape')setMode('');if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&draft.trim()&&!u.pending){e.preventDefault();action('revise '+target+' '+draft.trim())()}},value:draft,maxLength:1600,placeholder:j.attention?'例如，核实标出的结论并补上依据。':'写下要调整的内容，其他要求保持不变。','aria-label':'修改要求',onChange:e=>setDraft(e.target.value)}),
          div('lo-desc','Ctrl + Enter 发送。会启动新一轮并使用模型额度。'),
          div('lo-row lo-controls',button('取消',()=>setMode(''),'lo-link'),
            button('发送修改要求',action('revise '+target+' '+draft.trim()),'lo-primary','发送修改要求',{disabled:u.pending||!draft.trim()}))))
    }
    const token=n=>Number.isSafeInteger(n)?n.toLocaleString('zh-CN'):'未报告'
    const elapsed=n=>!Number.isSafeInteger(n)?'未报告':n<1000?n+' 毫秒':n<60000?(n/1000).toFixed(1)+' 秒':Math.floor(n/60000)+' 分 '+Math.floor(n%60000/1000)+' 秒'
    const disclosure=(name,open,...c)=>h('details',{open:open||undefined},h('summary',null,name),...c)
    const Notice=({j})=>{
      const d=j.reviewed
      const problem=plain(j.warning||d?.risk)
      if(j.stale||j.interrupted||!problem||problem===desc(j))return null
      return div('lo-line',problem)
    }
    function Usage({j}){
      const u=j.usage
      if(!u)return null
      const item=(name,val)=>div('lo-metric',span('',name),span('',val))
      return div('lo-section',row(span('lo-grow lo-title',u.totalTokens==null?'已知用量':'本轮用量'),
        span('lo-title',token(u.totalTokens??u.known)+(u.known==null?'':' tokens'))),
        item('主会话',token(u.main)),
        j.calls.length>0&&item('全部成员',token(u.members)),
        disclosure('用量明细',false,
          item('输入',token(u.inputTokens)),item('输出',token(u.outputTokens)),item('其中推理',token(u.reasoningTokens)),
          item('缓存读取',token(u.cacheReadTokens)),item('缓存写入',token(u.cacheWriteTokens)),
          item('本轮用时',elapsed(u.elapsed)),item('委派累计',elapsed(u.delegatedMs)),
          div('lo-desc','按 DSH 的记录汇总。缺失项不按零估算，缓存和推理不重复累加。费用以实际账单为准。')))
    }
    function BodyPreview({j}){
      const [state,set]=useState('')
      const d=j.delivery
      if(!d||d.version!==j.version||!j.answer||j.interrupted||j.stale||
        !Number.isSafeInteger(d.start)||!Number.isSafeInteger(d.end)||d.start<0||d.end<=d.start||d.end>j.answer.length)return null
      const body=j.answer.slice(d.start,d.end)
      async function copy(){
        try{await navigator.clipboard.writeText(body);set('已复制正文')}
        catch{set('复制失败，请选中上面的文字手动复制。')}
      }
      return disclosure('预览正文 · '+d.bodySize+' 字',false,
        div('lo-copy',body),row(button('只复制这段正文',copy,'lo-accent','复制正文'),
          state&&h('span',{role:'status',className:'lo-muted'},state)),
        div('lo-desc','这段摘自原回答，发出前请核对内容。签收仍针对整条答复。'))
    }
    function Tail(props){
      const u=useBoard(props)
      if(!u.visible||!u.s.active)return null
      const j=u.s.history.find(x=>x.turn===Number(props.turn))
      if(!j||j.simple)return null
      const links=h(React.Fragment,null,
        button('查看核对依据',()=>u.open(j),'lo-open '+tone(j),[resultIcon(j),resultTitle(j),icon('arrow',12)]),
        j.draft&&j.answer&&j.draft!==j.answer&&button('对比原稿与回复',()=>u.open(j,'compare'),'lo-link','对比'),
        j.calls.length>0&&span('lo-extra lo-muted',j.calls.length+' 次委派'+(j.usage?.elapsed==null?'':' · '+elapsed(j.usage.elapsed))))
      return h('section',{className:'loom-ui lo-card','aria-label':'协作结果'},
        j.attention&&div('lo-line',clip(desc(j),112)),
        j.delivery&&j.phase!=='正文需要整理'&&div('lo-line',j.delivery.note),
        j.delivery&&h(BodyPreview,{j,key:j.id+'.'+j.version}),
        h(Actions,{key:j.id,u,j,links}),mkAlert(u.error))
    }
    function FullText({j}){
      const [state,set]=useState('')
      const legacy=j.supplement&&j.draft&&j.answer&&/^#{0,3} *补充说明/.test(j.answer)
      const text=legacy?j.draft+'\n\n'+j.answer:j.answer
      if(!text||text.length<=1200&&!legacy)return null
      async function copy(){
        try{await navigator.clipboard.writeText(text);set('已复制')}
        catch{set('未能复制，可展开正文后手动选择。')}
      }
      return h(React.Fragment,null,row(button('复制完整正文',copy,'lo-accent',legacy?'复制正文和补充':'复制完整正文'),
        state&&h('span',{role:'status',className:'lo-muted'},state)),disclosure('查看完整正文',false,div('lo-copy',text)))
    }
    const options={better:'改对了',worse:'改错了',miss:'漏掉问题',same:'没有影响',unknown:'看不准'}
    function Outcome({u,j}){
      const t=j.trace, v=j.impact
      if(!t||j.interrupted||t.recall||t.paused||!j.version||!(t.source||v||j.info?.n||j.reviewed?.risk))return null
      const current=u.s.active&&!u.s.busy&&u.s.turn===j.turn&&u.s.history[0]?.id===j.id
      const changed=!!(v?.changed||j.draft&&j.answer&&j.draft!==j.answer||j.reviewed?.draft&&j.reviewed.draft!==j.version)
      return disclosure(j.rating?'你的评价 · '+options[j.rating]:v?'原稿和答复比起来怎么样？':'这次复核有用吗？',!!v?.broken,
        v&&div('lo-desc','程序只比较了'+v.basis+'。改对 '+v.fixed+' 项，改错 '+v.broken+' 项，仍不符合 '+v.remaining+' 项，一直符合 '+v.kept+' 项，无法比较 '+v.unknown+' 项。'),
        current&&row(span('lo-grow','你的判断'),h('select',{'aria-label':'评价这次核对',className:'lo-limit',disabled:u.pending,value:j.rating||'clear',
          onChange:e=>u.run('rate '+j.id+'.'+j.version+' '+e.target.value)},
          h('option',{value:'clear'},j.rating?'撤销评价':'先不评价'),
          ...Object.entries(options).filter(([k])=>changed||!['better','worse'].includes(k)).map(([k,name])=>h('option',{key:k,value:k},name)))),
        current&&div('lo-desc','只记在这个会话里，不会替你签收或改动答复。'))
    }
    function Proof({j}){
      const t=j.trace
      if(!t||t.recall||t.paused||t.pending||j.interrupted)return null
      const scope={window:'修改段和前后文',draft:'正文',delivery:'交付时的正文和最后答复'}[t.scope]
      return h(React.Fragment,null,
        j.delta&&div('lo-section',div('lo-head',j.delta.what+'的第一处变化'),
          div('lo-desc','上一版'),div('lo-copy',j.delta.from),div('lo-desc','这次'),div('lo-copy',j.delta.to)),
        t.intent==='fresh'&&div('lo-desc','你选了另一件事，这次没沿用上一版的要求。'),
        t.intent==='custom'?div('lo-desc','你补充了「'+t.follow+'」'):t.intent==='confirmed'?div('lo-desc','你选了「'+t.follow+'」'):t.follow&&!j.delta&&div('lo-desc','这次接着改 · '+t.follow),
        !j.stale&&t.heading==='same'&&div('lo-desc','对照了上一版，标题没变。'),
        !j.stale&&t.title==='same'&&div('lo-desc','对照了上一版，标题以外的正文没变。'),
        !j.stale&&!t.context&&t.numbers==='same'&&div('lo-desc','对照了上一版，阿拉伯数字和顺序没变。'),
        div('lo-desc',j.info?.summary),
        scope&&t.returned&&div('lo-desc','检查范围包括你的要求和'+scope+'（'+token(t.excerptSize)+' 个字符）。'),
        j.info?.n>0&&!t.returned&&div('lo-desc','没有拿到能用于这版答复的明确复核结果。'),
        t.includesDelivery&&div('lo-desc','只检查了聊天里的文字，没打开文件。'),
        t.rule&&!t.flags?.length&&t.rule!==j.reviewed?.rule&&div('lo-line','你的要求 · '+t.rule),
        t.rules?.length>0&&disclosure('从要求里摘出的 '+t.rules.length+' 条限制',false,
          t.rules.map((s,i)=>h('div',{key:i,className:'lo-copy'},s)),
          div('lo-desc',t.more?'还有内容没列出，完整要求请看原消息。':'这是原文摘录，不代表每条都已查过。')),
        !!t.flags?.length&&disclosure('核对过的数字 · '+t.flags.length+' 项',false,
          t.flags.map((f,i)=>h('div',{key:i,className:'lo-desc'},(f.ok?'数值符合':'数值不符')+' · '+f.rule+' / '+f.text)),
          div('lo-desc','只看数字有没有超出要求，没查数字的来源。')))
    }
    function Recent({s}){
      if(!s?.rounds)return null
      const r=s.ratings
      return disclosure('最近 '+s.rounds+' 轮的复核效果',false,
        div('lo-desc','请模型单独检查了 '+s.requested+' 次，收到 '+s.returned+' 份答复。'+s.unreviewed+' 轮没收到独立复核的答复。'),
        !!s.limited&&div('lo-desc','有 '+s.limited+' 轮因内存不足停止了派工。'),
        div('lo-desc',s.compared?'程序比较了 '+s.compared+' 轮。改对 '+s.fixed+' 项，改错 '+s.broken+' 项，仍不符合 '+s.remaining+' 项，一直符合 '+s.kept+' 项，无法比较 '+s.unknown+' 项。':'还没有可由程序对照的两版结果。'),
        div('lo-desc','你的评价按轮计算。改对 '+r.better+'，改错 '+r.worse+'，漏掉问题 '+r.miss+'，没有影响 '+r.same+'，看不准 '+r.unknown+'。'),
        div('lo-desc','全部成员'+(s.missing?'已知':'合计')+' '+token(s.members)+' tokens，累计用时 '+(s.missingTime?'至少 ':'')+elapsed(s.ms)+'。'),
        div('lo-desc','只看最近八轮中记录完整的答复，跳过取原文和中止的轮次。改动可能来自主模型。没评价不等于没漏检。'))
    }
    function Evidence({j,live,compare}){
      const d=j.reviewed
      const show=j.draft&&j.answer&&j.draft!==j.answer
      const section=(title,...c)=>div('lo-section',div('lo-head',title),...c)
      return h(React.Fragment,null,
        !live&&div('lo-summary',
          row(span(tone(j),resultIcon(j)),span('lo-title',resultTitle(j)),span('lo-grow'),
            j.usage?.elapsed!=null&&muted(elapsed(j.usage.elapsed))),
          div('lo-desc',summary(j)||desc(j)),h(Notice,{j}),
          d?.snippet&&!j.stale&&!j.trace?.flags?.some(f=>f.text===d.snippet)&&div('lo-copy',d.snippet),
          d?.scope&&div('lo-desc','你的选择 · '+d.scope)),
        !live&&j.delivery&&section('发出前再看一下',
          div('lo-line',j.delivery.note),div('lo-desc','按整条回复计数，标点算在内，忽略空白和部分排版符号。'),
          h(BodyPreview,{j,key:j.id+'.'+j.version})),
        !live&&h(Proof,{j}),
        !live&&h(FullText,{j,key:j.version}),
        !live&&show&&disclosure('对比原稿与回复',compare,h(Diff,{j}),
          div('lo-head','首次送审'),div('lo-copy',j.draft),div('lo-head','实际答复'),div('lo-copy',j.answer)),
        d?.issue&&disclosure('争议原文',j.attention&&!compare,
          div('lo-head','你的要求'),div('lo-copy',d.rule),div('lo-head','被质疑的原句'),
          div('lo-copy',d.issue),d.reason&&div('lo-desc','模型意见 · '+d.reason)),
        !live&&d&&disclosure('这次查了哪些内容',false,
          !j.trace&&d.presented&&div('lo-desc','已送审随交付发出的正文和最后答复，未直接查看文件。'),
          d.window&&div('lo-desc','仅复核了修改段，未重审整稿。'),
          d.quarantined&&div('lo-desc','原文里找不到的数字没有转给主模型。'),
          j.stale&&div('lo-desc','之前送审的稿件 · '+d.level+'。'+d.note),
          j.notice&&j.notice!==desc(j)&&div('lo-desc',j.notice),
          d.model&&div('lo-desc','模型判断可能出错，不能单独证明外部事实。'),
          d.contract&&div('lo-desc','原件编号 · '+d.contract),
          d.draft&&div('lo-desc','送审版本 · '+d.draft),
          j.version&&div('lo-desc','答复版本 · '+j.version)),
        !!j.calls.length&&section('委派记录 · '+j.calls.length+' / '+j.limit,
          j.calls.map((c,i)=>h('div',{key:i,className:'lo-item lo-row'},
            c.status==='执行中'?running(j):c.status==='已返回'?span('lo-g',icon('check',14)):span('lo-warn',icon('warn',14)),
            span('lo-grow',c.name),c.status!=='已返回'&&muted(c.status),
            Number.isSafeInteger(c.tokens)&&muted(token(c.tokens)+' tokens'),c.ms!=null&&span('lo-muted lo-duration',elapsed(c.ms))))),
        h(Usage,{j}),
        !!j.checks.length&&disclosure('工具记录 · '+j.checks.length+' 条',false,
          j.checks.map((c,i)=>h('div',{key:i,className:'lo-item lo-row'},span('lo-grow',c.name),muted(c.state),muted(c.ref))),
          div('lo-desc','仅列最近十条。命令执行成功不能证明已经覆盖全部要求。')))
    }
    function Panel(props){
      const u=useBoard(props), s=u.s
      const nav=props.useTabInfo().tab.navigation
      const params=nav.params?.loom
      const [pick,setPick]=useState(null)
      const selected=pick?.navigation===nav&&pick?.session===props.sessionId?pick:params
      const requested=selected?.id
      const list=s?[s.current,...s.history].filter(Boolean):[]
      const j=requested?list.find(x=>x.id===requested):list[0]
      const live=j&&j===s.current
      const ref=useRef(null)
      useEffect(()=>{if(ref.current)ref.current.scrollTop=0},[j?.id,selected?.mode])
      if(!u.visible)return null
      if(!s.active)return div('loom-ui lo-panel',div('lo-title','协作已关闭'),div('lo-desc','需要时可从输入框重新开启。'))
      return h('section',{className:'loom-ui lo-panel',ref,'aria-label':'协作详情'},
        requested&&list[0]?.id!==requested&&button('返回最新一轮',()=>setPick({navigation:nav,session:props.sessionId,id:null}),'lo-link','‹ 返回最新一轮'),
        j?h(React.Fragment,null,
          div('lo-goal',j.goal),
          live&&row(running(j),span('lo-title',resultTitle(j)),span('lo-grow'),
            s.active&&h(Stop,{u,j,key:j.id})),
          h(Evidence,{key:j.id+selected?.mode,j,live,compare:selected?.mode==='compare'}),
          !live&&h(Outcome,{u,j}),
          !live&&h(Actions,{key:j.id,u,j})):
          div('lo-section',div('lo-title',requested?'记录已不在最近八轮内':'还没有协作记录'),
            div('lo-desc',requested?'请回到原对话查看答复。':'在会话里直接说出目标。需要分工或核实时，进度会出现在输入框上方。')),
        mkAlert(u.error),
        div('lo-section',
          row(span('lo-grow','每轮委派上限'),
            h('select',{className:'lo-limit','aria-label':'每轮委派上限',value:s.limit,disabled:u.pending||s.busy,
              onChange:e=>u.run('limit '+e.target.value)},Array.from({length:9},(_,n)=>h('option',{value:n,key:n},n+' 次')))),
          div('lo-desc',s.limit?'Token 上限沿用 DSH 设置。':'只做程序核对，主模型仍会消耗额度。')),
        h(Recent,{s:s.stats}),
        list.length>1&&div('lo-section',div('lo-head','最近记录'),
          list.map((item,i)=>h('button',{key:item.id,type:'button',className:'lo-history','aria-current':j===item?'true':undefined,onClick:()=>setPick({navigation:nav,session:props.sessionId,id:i===0?null:item.id})},
            span('lo-grow',clip(item.goal,24)),muted(item.accepted?'已签收':resultTitle(item)),icon('arrow',12)))),
        div('lo-desc','最近一轮可以对比原稿和答复。'))
    }
    function apply(ctx){
      ctx.effect(()=>{
        const style=document.createElement('style')
        style.textContent=css
        document.head.append(style)
        return ()=>style.remove()
      },'Loom UI')
      const kind='dsh-loom'
      ctx.effect(()=>ctx.sidebarRightTabs.register({id,kind,title:()=> '协作详情'}),'Loom details')
      const inject=sessionId=>({
        execute:async op=>{
          const res=await ctx.remote.commands.execute(sessionId,'/loom '+op,[])
          if(!res?.ok||!res.value||res.value.result?.kind==='error')
            throw Error(res?.value?.result?.text??res?.error?.message??'Loom 命令不可用')
        },
        open:(job,mode)=>{
          const current=ctx.sidebarRight.mounted?.getSnapshot()
          if(current!==undefined&&current!==sessionId)throw Error('会话已切换，请在原会话查看。')
          ctx.sidebarRight.openTab(kind,{params:{loom:{id:job||null,mode:mode||'details'}}})
        }
      })
      const slot=(name,options,view)=>ctx.slots.inject(name,()=>ctx.slots.register({name,...options,inject},view))
      slot('conversation.input.left',{id,order:45,label:'自主协作'},Switch)
      slot('conversation.input.dock',{id,order:15},Dock)
      slot('conversation.session.header.utilities',{id,order:44},Header)
      slot('conversation.chat.turnTail',{id,order:50},Tail)
      slot('sidebar.right.pane.tab',{key:id},Panel)
    }
    return {inject:['slots','remote','remote.commands','sidebarRight','sidebarRightTabs'],apply}
  }
})
