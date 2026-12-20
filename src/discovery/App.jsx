import React,{useState as state,useEffect as effect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Scene,Icon} from './Scene'
import {cases} from './cases'
import './theme.css'
const saveKey='reality-test.discovery.alpha1',votes=['It holds up','Unsure','I doubt it'],steps=['First impression','Wording','Intent','Evidence','Outcome','Unknowns','Debate','Collect your card']
const two=n=>String(n).padStart(2,'0')
const valid=a=>Array.isArray(a)&&a.every(k=>cases.some(c=>c.key===k))
function read(){try{const a=JSON.parse(localStorage.getItem(saveKey)||'[]');return valid(a)?[...new Set(a)]:[]}catch{return []}}
function Button({children,icon='arrow',...props}){return <button className="primary" {...props}>{children}<Icon name={icon}/></button>}
function SetOf({values,choose,value}){return <div className="choices">{values.map((x,i)=><button key={x} onClick={()=>choose(i)} aria-pressed={value===i}><span>{two(i+1)}</span>{x}</button>)}</div>}
function SideBySide({c}){return <div className="both"><div><b>Strongest case for</b><p>{c.for}</p></div><div><b>Strongest challenge</b><p>{c.against}</p></div></div>}
function Medal({c,won,index}){return <div className={'medal '+(won?'earned':'sealed')} style={{'--h':(index*29)+'deg'}}><div className="between"><small>R/T · FIELD SERIES</small><Icon name={won?'star':'lock'}/></div><div className="picture"><Scene kind={c.kind} lit={won?[0,1,2]:[]}/></div><b>{c.reward}</b><small>NO. {two(index+1)} / 08</small></div>}
function LightBoard({c,lit,turn}){
return <><p>{c.hint}</p><div className="mini"><Scene kind={c.kind} lit={lit}/></div><div className="tiles" aria-live="polite">{c.names.map((label,i)=><button key={label} onClick={()=>turn(i)} aria-pressed={lit.includes(i)}><Icon name={c.kind==='house'?'home':'look'}/><span>{label}</span><strong>{lit.includes(i)?c.unit+c.values[i]:'Reveal'}</strong></button>)}</div>
<small>F1 · Invented figures for this exercise</small></>}
function Reading({c}){
return <article className="reading"><small>FIELD NOTES · FICTIONAL EXERCISE</small><h2>{c.claim}</h2><p>{c.meaning}</p><h3>What the record says</h3>
{c.names.map((x,i)=><div className="between fact" key={x}>{x}<strong>{c.unit+c.values[i]}</strong></div>)}<p>{c.hint}</p><SideBySide c={c}/><h3>Purpose and evidence</h3><p>{c.intent}</p><p>{c.outcome} {c.unknown}</p>{c.revision&&<><h3>A narrower version</h3><p>{c.revision}</p></>}<small>F1 · All figures and quotations are fictional. Curated by FifeCIC for this interactive test.</small></article>}
function Debate({fair,setFair,c,onNext,posts,update,v,setV,position,setPosition}){
 const [parent,setParent]=state(null),[kind,setKind]=state('Question'),[anchor,setAnchor]=state('Wording'),[draft,setDraft]=state(''),[source,setSource]=state(''),[expanded,expand]=state(false)
 function add(e){e.preventDefault();if(!draft.trim())return;update([...posts,{body:draft,anchor:parent?.anchor||anchor,parent:parent?.id,v:parent?.v||v,kind,source,id:posts.length+1}]);setDraft('');setSource('');setParent(null);expand(false)}
 return <><h3>{c.debate}</h3><small>Simulated discussion · Nothing is posted</small><div className="both"><div>{c.benefit}</div><div>{c.cost}</div></div>
 <SetOf values={['Yes','Undecided','No']} choose={setPosition} value={position}/>
 {posts.map(t=><div key={t.id} className="post"><small>#{t.id} · {t.id===1?'Example':'Your draft'} · {t.anchor} v{t.v} {t.parent?'· reply to #'+t.parent:''}</small><p>{t.kind} — {t.body}</p>{t.source&&<p>Unreviewed reference · {t.source}</p>}<button onClick={()=>{setParent(t);expand(true)}}>Reply</button></div>)}
 <details open={expanded} onToggle={e=>expand(e.currentTarget.open)}><summary>{parent?'Reply to #'+parent.id:'Add a private contribution'}</summary><form onSubmit={add}>
 {!parent&&<label>Target<select value={anchor} onChange={e=>setAnchor(e.target.value)}>{['Wording','F1','Intent','Outcome','Question fairness'].map(x=><option key={x}>{x}</option>)}</select></label>}
 <label>Type<select value={kind} onChange={e=>setKind(e.target.value)}>{['Question','Interpretation','Evidence','Counterexample','Correction'].map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Your reasoning<textarea required maxLength={600} value={draft} onChange={e=>setDraft(e.target.value)}/></label>
 {['Evidence','Counterexample','Correction'].includes(kind)&&<label>Source or row<input required pattern=".*[^ ].*" value={source} onChange={e=>setSource(e.target.value)}/></label>}
 <button>Save to this round</button>{parent&&<button type="button" onClick={()=>setParent(null)}>Cancel reply</button>}</form></details>
 <details open={v===2||undefined} onToggle={e=>{if(e.currentTarget.open)setV(2)}}><summary>Simulate an editorial correction</summary><p>v2 · {c.revision} Replies to v1 keep their original wording reference.</p></details>
 <details><summary>Was the question fair?</summary><SetOf values={['Fair','Leading','Unsure']} value={fair} choose={setFair}/></details><p className="fine">Drafts expire when you leave this test. You can finish without voting.</p><Button onClick={onNext}>Finish the discussion</Button></>
}
function Game({c,index,design,award,earned,open,choose}){
 const route=c.long?[0,1,2,3,4,5,6,7]:[0,3,4,5,7]
 const [at,setAt]=state(0),[seen,setSeen]=state(0),[answers,set]=state({}),[lit,setLit]=state([]),[posts,update]=state([{id:1,body:'Which part of the original sentence would you change first?',kind:'Question',anchor:'Wording',v:1}])
 const stage=route[at],finished=answers.done,active=useRef(null)
 const answer=(k,v)=>set(a=>({...a,[k]:v}))
 function go(i){if(i>seen+1)return;setAt(i);setSeen(Math.max(seen,i))}
 function next(){go(at+1)}
 effect(()=>{if(at||seen){const n=active.current;n?.focus({preventScroll:true});if(n&&(n.getBoundingClientRect().top<0||n.getBoundingClientRect().bottom>innerHeight))n.scrollIntoView({block:'start'})}},[at])
 const opt=(k,values)=><SetOf values={values} choose={v=>answer(k,v)} value={answers[k]}/>
 const advance=(ok,label='Continue')=>ok?<Button onClick={next}>{label}</Button>:null
 const part=()=>{
 switch(stage){
 case 0:return <><h3>What’s your first impression?</h3><p>Go with your instinct. You can reconsider later.</p><div className="choices feelings">{votes.map((v,i)=><button aria-pressed={answers.first===i} key={v} onClick={()=>{if(answers.first==null)answer('first',i);next()}} disabled={answers.first!=null&&answers.first!==i}><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="10"/><path d={'M8 9h2m4 0h2M8 15q4 '+[5,0,-5][i]+' 8 0'}/></svg>{v}</button>)}</div>
 <button className="textbtn" onClick={()=>{if(answers.first==null)answer('first',-1);next()}}>{answers.first==null?'Skip this question':'Continue'} <Icon name="arrow" size={15}/></button></>
 case 1:return <><h3>{c.question}</h3><p>“{c.claim}”</p>{opt('word',c.words)}{answers.word!=null&&<><p className="feedback">{c.meaning}</p>{advance(true)}</>}</>
 case 2:return <><h3>What purpose is actually stated?</h3><blockquote>“{c.quote}”</blockquote>{opt('purpose',c.choices)}{answers.purpose!=null&&<><p className="feedback">{c.intent}</p>{advance(true,'Investigate')}</>}</>
 case 3:return <><h3>{c.reveal}</h3><LightBoard c={c} lit={lit} turn={i=>{if(!lit.includes(i))setLit([...lit,i])}}/>{lit.length===3&&<><SideBySide c={c}/>{advance(true,'See the finding')}</>}</>
 case 4:return <><h3>What can we conclude?</h3><p>{c.outcome}</p><b>How do you read it now?</b>{opt('last',votes)}{answers.last!=null?<><p className="feedback">{answers.first<0?'First answer skipped':votes[answers.first]} → {votes[answers.last]}</p>{advance(true)}</>:<button className="textbtn" onClick={next}>Continue without answering →</button>}</>
 case 5:return <><h3>{c.ask}</h3>{opt('gap',c.answers)}{answers.gap!=null&&<><p className="feedback">{answers.gap===c.correct?'Yes. ':''}{c.unknown}</p>{advance(true,c.long?'Enter the debate':'Reveal card')}</>}</>
 case 6:return <Debate fair={answers.fair} setFair={x=>answer('fair',x)} v={answers.v||1} setV={v=>answer('v',v)} position={answers.position??-1} setPosition={v=>answer('position',v)} c={c} onNext={next} posts={posts} update={update}/>
 case 7:return <div className="finish"><Medal c={c} won index={index}/><div><small>CASE COMPLETE</small><h3>{c.reward}</h3><p>{earned?'This card is in your collection.':'A card for completing the investigation, whatever your view.'}</p>{!finished&&!earned?<Button icon="star" onClick={()=>{award(c.key);answer('done',true)}}>Collect card</Button>:<Button onClick={()=>open('Collection')}>View collection</Button>}<p><button className="textbtn" onClick={()=>choose((index+1)%cases.length)}>Next test →</button></p></div></div>
 }}
 return <><section className="hero"><div className="copy"><div className="kicker"><i/> Put one sentence to the test</div><h1>“{c.claim}”</h1><div className="meta">Fictional case {two(index+1)} <span>·</span> {c.long?'Full investigation':'Quick test'} <span>·</span> {route.length} steps</div></div><div className="vista"><Scene kind={c.kind} lit={lit}/></div></section>
 <div className="workspace"><section><div className="between heading"><h2>Your investigation</h2><small>Step {at+1} of {route.length}</small></div>
 <div className="path">{route.map((n,i)=><div key={n} ref={i===at?active:null} tabIndex={i===at?-1:undefined} className={'step '+(i===at?'current':i<=seen?'past':'future')}><span className="number">{i<seen||finished?<Icon name="check"/>:two(i+1)}</span>
 {i===at?<><div className="stepLabel">{steps[n]}</div>{[2,3,4,5].includes(n)&&<p className="reminder">“{c.claim}”</p>}{part()}</>:<button className="between stepBtn" disabled={i>seen} onClick={()=>go(i)}>{steps[n]}<Icon name={i>seen?'lock':'arrow'} size={16}/></button>}</div>)}</div>
 </section><aside><div className="between heading"><h2>Case reward</h2><Icon name="cards"/></div><div className="panel"><Medal c={c} index={index} won={earned||stage===7}/><p>{earned?'Collected on this device.':'Finish this test to earn the card. No right answer required.'}</p><div className="track"><i style={{width:100*(earned?1:seen/route.length)+'%'}}/></div></div>
 <button className="read" onClick={()=>open('Field notes')}><Icon name="book"/> Read the full case <Icon name="arrow" size={16}/></button><p className="fine">Includes the evidence and the conclusion.</p></aside></div></>
}
function App(){
const [index,setIndex]=state(0),[round,restart]=state(0),[open,setOpen]=state(''),[won,setWon]=state(read),[design,style]=state(0),[paused,pause]=state(false),[message,msg]=state('')
const c=cases[index],ref=useRef(null)
effect(()=>{if(open&&!ref.current.open)ref.current.showModal();if(!open&&ref.current.open)ref.current.close()},[open])
function choose(i){setIndex(i);restart(x=>x+1);setOpen('');window.scrollTo(0,0)}
function persist(a){setWon(a);try{localStorage.setItem(saveKey,JSON.stringify(a))}catch{msg('Storage unavailable. Export your cards before leaving.')}}
function backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({series:'RT-01',cards:won})],{type:'application/json'}));a.download='Reality-Test-Collection.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
async function restore(e){const file=e.target.files[0];if(!file)return;try{const v=JSON.parse(await file.text());if(v.series!=='RT-01'||!valid(v.cards))throw Error();persist([...new Set([...won,...v.cards])]);msg('Collection merged.')}catch{msg('Select a Reality Test collection backup.')}e.target.value=''}
return <div className={'theme mode'+design+(paused?' paused':'')}><header><div className="wrap between"><div className="brand"><span><Icon name="check" size={25}/></span>Reality Test</div><nav><button aria-label="Tests" onClick={()=>setOpen('Tests')}><Icon name="grid"/> <span>Tests</span></button><button aria-label="Collection" onClick={()=>setOpen('Collection')}><Icon name="cards"/> <span>Collection</span> <b>{won.length}/8</b></button><button aria-label="Design options" title="Design options" onClick={()=>setOpen('Design lab')}><Icon name="gear"/></button></nav></div></header>
 <main className="wrap">{message&&<p role="status">{message}</p>}<Game key={round} {...{c,index,design,earned:won.includes(c.key),choose,open:setOpen,award:k=>persist([...new Set([...won,k])])}}/>
 <footer className="between"><small>FifeCIC · Discovery Alpha · Private preview</small><a className="feedbackLink" href={"mailto:queries@fifecic.scot?subject="+encodeURIComponent("Reality Test feedback - "+c.title)}>Give feedback</a><button onClick={()=>pause(!paused)}><Icon name={paused?'play':'pause'}/>{paused?'Resume':'Pause'} motion</button></footer></main>
 <dialog ref={ref} onCancel={()=>setOpen('')}><div className="between heading"><h2>{open}</h2><button aria-label="Close" onClick={()=>setOpen('')}><Icon name="close"/></button></div>
 {open==='Field notes'?<Reading c={c}/>:open==='Design lab'?<><p>Try the same case in three layouts. Your progress stays put.</p>{['Trail · Guided panels','Stage · Scene first','Binder · Card first'].map((d,i)=><button className="testRow between" key={i} aria-pressed={design===i} onClick={()=>{style(i);setOpen('');window.scrollTo(0,0)}}>{d}<Icon name={design===i?'check':'arrow'}/></button>)}<p>New buttons and links use straight edges with small corner radii. Grouped pills are excluded.</p><button onClick={()=>pause(!paused)}>{paused?'Resume':'Pause'} motion</button></>:open==='Tests'?<><p>Starting a test clears the current round and its drafts. Collected cards stay.</p>{cases.map((t,i)=><button key={i} className="testRow between" onClick={()=>choose(i)}><b>{two(i+1)}　{t.title}</b><small>{t.long?'Full':'Quick'} {won.includes(t.key)?'✓':'→'}</small></button>)}</>:open==='Collection'?<><p>{won.length} of 8 cards · Saved in this browser. Playing another case clears the current round.</p><div className="collection">{cases.map((t,i)=><button key={t.key} onClick={()=>choose(i)}><Medal c={t} index={i} won={won.includes(t.key)}/>{t.title}</button>)}</div><div className="between"><button onClick={backup}>Export cards</button><label>Import cards<input type="file" accept=".json" onChange={restore}/></label></div><p role="status">{message}</p></>:null}</dialog>
</div>}
createRoot(document.getElementById('root')).render(<App/>)

