'use client'
import {useState,useEffect,useRef} from 'react'
import {Search,Heart,ShoppingBag,LayoutDashboard,Menu,X,RotateCcw,Minus,MessageCircle,Globe,Package,Shirt,RefreshCcw,Headphones,SendHorizontal,ChevronRight,Sparkles,Trash2,Truck,Settings,MessagesSquare} from 'lucide-react'
import {products,money,guide,shipping,policy,welcome,type Chat,type Order} from '../lib/store'
import {request} from '../lib/offline'
import type {Bag} from '../lib/engine'
const nav=['New In','Women','Men','Dresses']
const actions=['Find an outfit','Track my order','Returns & exchanges','Talk to a stylist']
const icons=[Shirt,Package,RefreshCcw,Headphones]
const channels=['Website','WhatsApp demo']
const uid=()=>crypto.randomUUID()
const photo=(i:number)=>'/'+i+'.webp'
const save=(key:string,v:unknown)=>{try{localStorage.setItem('av-'+key,JSON.stringify(v))}catch{}}
function read(k:string,d:any){try{return JSON.parse(localStorage.getItem('av-'+k)||'null')??d}catch{return d}}
function Star(){return <svg width="29" height="29" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M14 3Q15.5 15 27 17Q15.5 18 14 31Q12 18 1 17Q12 15 14 3M26 0Q26 6 32 7Q26 8 26 14Q25 8 20 7Q25 6 26 0"/></svg>}
function Assistant({close,detail,ask}:{close:()=>void,detail:(n:number)=>void,ask:string}){
 const [channel,setChannel]=useState(0),[chat,setChat]=useState<Chat>(),[text,setText]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[id,setId]=useState('')
 const scroll=useRef<HTMLDivElement>(null)
 const used=useRef(false)
 useEffect(()=>{const key='chat'+channel;const sid=read(key,uid());save(key,sid);setBusy(true);setChat(undefined);setId(sid);setError('');setText('')
 request({op:'read',id:sid}).then(v=>setChat(v||undefined)).catch(()=>setError('Unable to load this chat. Try again.')).finally(()=>setBusy(false))
 },[channel])
 function reset(){const sid=uid();setId(sid);save('chat'+channel,sid);setChat(undefined);setText('');setError('')}
 async function send(s:string){if(!s.trim()||busy||!id)return
 setBusy(true);setError('');setText('')
 try{setChat(await request({op:'send',id,channel:channels[channel],text:s.trim()}))}
 catch{setError('Message could not be confirmed. Please retry.');setText(s)}
 finally{setBusy(false)}}
 useEffect(()=>{if(ask&&!used.current&&id&&!busy){used.current=true;void send(ask)}},[ask,id,busy])
 useEffect(()=>{if(scroll.current)scroll.current.scrollTop=scroll.current.scrollHeight},[chat,busy,channel])
 const msgs=chat?.messages||[],last=msgs[msgs.length-1]
 return <aside className={'assistant '+(channel?'wa':'')} aria-label="Ava assistant">
 <div className="bar"><span className="avatar"><Star/></span><div><b>Ava</b><div className="online"><i/>AI shopping assistant</div></div><button disabled={busy} onClick={reset} title="New conversation" aria-label="New conversation"><RotateCcw size={18}/></button><button onClick={close} aria-label="Minimise chat"><Minus/></button></div>
 <div className="channels">{channels.map((ch,i)=><button key={ch} disabled={busy} aria-pressed={i===channel} onClick={()=>setChannel(i)}>{i?<MessageCircle size={16}/>:<Globe size={16}/>}{ch}</button>)}</div>
 <div className="conversation" ref={scroll} aria-live="polite">
 {!msgs.length&&<><div className="bubble">{welcome}</div><div className="quick">{actions.map((a,i)=>{const I=icons[i];return <button disabled={busy} key={a} onClick={()=>send(a)}><I size={18}/>{a}<ChevronRight size={16}/></button>})}</div></>}
 {msgs.map((m,i)=><div key={i} className={m.user?'sent':'received'}><div className="bubble">{m.text}</div>{m.ids?.map(k=><button className="mini" key={k} onClick={()=>detail(k)}><img src={photo(k)} alt=""/><span>{products[k].name}<strong>{money(products[k].price)}</strong></span><ChevronRight size={17}/></button>)}</div>)}
 {busy?<p className="meta">Connecting…</p>:<div className="choices">{last?.actions?.map(a=><button key={a} onClick={()=>send(a)}>{a}</button>)}</div>}{error&&<p role="alert">{error}</p>}
 </div>
 <form className="composer" onSubmit={e=>{e.preventDefault();send(text)}}><input aria-label="Message Ava" maxLength={500} value={text} onChange={e=>setText(e.target.value)} placeholder={channel?'Type a demo message…':'Ask Ava anything…'}/><button disabled={busy||!text.trim()} aria-label="Send message"><SendHorizontal size={18}/></button></form>
 <div className="note">{channel?'Simulation only · No WhatsApp messages sent':'Demo · Use sample details only'}</div></aside>
}
function Admin({close}:{close:()=>void}){
 const [all,set]=useState<Chat[]>([]),[id,select]=useState(''),[q,search]=useState(''),[filter,change]=useState('All chats'),[status,state]=useState('Loading…'),[settings,show]=useState(false)
 function refresh(){state('Loading…');request({op:'list'}).then(x=>{set(x);state('')}).catch(()=>state('Unable to load chats. Please refresh.'))}
 useEffect(()=>{refresh()},[])
 const filters=['All chats','Leads','Needs review','Website','WhatsApp demo','WhatsApp']
 const list=all.filter(c=>(filter==='All chats'||(filter==='Leads'?c.lead:filter==='Needs review'?c.review:c.channel===filter))&&JSON.stringify([c.messages,c.lead]).toLowerCase().includes(q.toLowerCase()))
 const current=list.find(c=>c.id===id)||list[0]
 return <div className="admin"><div className="adminbar"><h2>Demo inbox</h2><button onClick={refresh} aria-label="Refresh inbox"><RefreshCcw size={19}/></button><button onClick={()=>{show(!settings)}} aria-label="Integration details"><Settings size={20}/></button><button onClick={close} aria-label="Close inbox"><X/></button></div>
 {settings&&<div className="setup"><b>Personal demo inbox</b><p>Only conversations from this browser appear here. Use sample contact details. The WhatsApp tab simulates a conversation without sending messages.</p></div>}
 <div className="filters">{filters.map(f=><button key={f} aria-pressed={filter===f} onClick={()=>change(f)}>{f} <b>{all.filter(c=>f==='All chats'||(f==='Leads'?c.lead:f==='Needs review'?c.review:c.channel===f)).length}</b></button>)}</div>
 <div className="inbox"><div><input type="search" value={q} onChange={e=>search(e.target.value)} placeholder="Search conversations or leads" aria-label="Search conversations or leads"/>{status||(!list.length?'No matching chats.':list.map(c=><button key={c.id} aria-pressed={current?.id===c.id} onClick={()=>select(c.id)}><strong>{c.lead?.name||'Visitor'} · {c.channel}</strong><span>{c.messages[0]?.text}</span><small>{new Date(c.updated).toLocaleString()}</small></button>))}</div>
 <section>{current?<>{current.lead&&<div className="setup"><b>Stylist lead · {current.lead.name}</b><p>{current.lead.contact}</p>{current.lead.interest}</div>}{current.messages.map((m,i)=><div key={i} className={m.user?'sent':'received'}><div className="bubble">{m.text}{m.ids?.map(k=><div key={k}>{products[k].name} · {money(products[k].price)}</div>)}</div></div>)}</>:<div className="empty"><MessagesSquare/>Conversations will appear here after your first message.</div>}</section></div></div>
}
export default function Home(){
 const [open,toggle]=useState(true),[panel,setPanel]=useState(''),[cat,setCat]=useState('New In'),[idx,choose]=useState(0),[size,pick]=useState(''),[q,search]=useState(''),[wish,like]=useState<number[]>([]),[bag,update]=useState<Bag>([]),[ask,setAsk]=useState(''),[email,enter]=useState('maya@example.com'),[order,confirm]=useState<Order>(),[busy,wait]=useState(false),[error,warn]=useState('')
 const p=products[idx],sum=bag.reduce((s,k)=>s+products[k.id].price,0)
 const collection=useRef<HTMLElement>(null)
 function close(){setPanel('');warn('')}
 useEffect(()=>{like(read('likes',[]));update(read('bag',[]));if(window.innerWidth<900)toggle(false)
 function quit(e:KeyboardEvent){if(e.key==='Escape'){if(document.querySelector('.overlay'))close();else toggle(false)}}
 window.addEventListener('keydown',quit);return ()=>window.removeEventListener('keydown',quit)},[])
 useEffect(()=>{document.body.style.overflow=panel?'hidden':'';return ()=>{document.body.style.overflow=''}},[panel])
 function likes(i:number){const v=wish.includes(i)?wish.filter(k=>k!==i):[...wish,i];save('likes',v);like(v)}
 function setBag(b:Bag){save('bag',b);update(b)}
 function browse(c:string){setCat(c);close();toggle(false);setTimeout(()=>collection.current?.scrollIntoView({behavior:'smooth'}),20)}
 function detail(i:number){choose(i);pick('');setPanel('Product')}
 function chat(query=''){close();setAsk(query);toggle(true)}
 async function place(){wait(true);warn('');try{const r=await request({op:'checkout',bag,email});confirm(r);setBag([]);setPanel('Order confirmed')}catch{warn('Unable to place this demo order. Check the email and try again.')}finally{wait(false)}}
 function heart(i:number){return <button className="heart" onClick={()=>likes(i)} aria-label={wish.includes(i)?'Remove from wishlist':'Add to wishlist'}><Heart size={20} fill={wish.includes(i)?'currentColor':'none'}/></button>}
 const items=products.filter(x=>cat==='New In'||(cat==='Dresses'?x.kind==='Dress':cat===x.gender))
 const list=products.filter(x=>panel==='Wishlist'?wish.includes(x.id):[x.name,x.gender,x.tags,x.kind].join(' ').toLowerCase().includes(q.trim().toLowerCase().replace('t-shirt','tee').replace(/es$/,'').replace(/s$/,'')))
 return <>
 <div className="promo"><Truck size={16}/>Free shipping on orders of ₹1,499 and above</div>
 <header><button className="hamb" aria-label="Menu" onClick={()=>setPanel('Menu')}><Menu/></button><button className="logo" onClick={()=>{setCat('New In');window.scrollTo({top:0,behavior:'smooth'})}}>AVÉLIN</button>
 <nav>{nav.map(n=><button key={n} onClick={()=>browse(n)}>{n}</button>)}</nav>
 <div className="tools"><button aria-label="Search" onClick={()=>{search('');setPanel('Search')}}><Search/></button><button aria-label="Wishlist" onClick={()=>setPanel('Wishlist')}><Heart/>{wish.length>0&&<em>{wish.length}</em>}</button><button aria-label="Shopping bag" onClick={()=>setPanel('Shopping bag')}><ShoppingBag/>{bag.length>0&&<em>{bag.length}</em>}</button><button className="dash" onClick={()=>setPanel('Admin')}><LayoutDashboard size={17}/>Admin</button></div></header>
 <main><section className="hero"><div className="copy"><div className="eyebrow">THE NEW COLLECTION</div><h1>Occasion<br/><i>Wear</i></h1><button className="primary" onClick={()=>browse('Dresses')}>Shop the edit</button></div></section>
 <section ref={collection} className="collection"><div className="heading"><h2>{cat==='New In'?'New arrivals':cat}</h2><div className="cats">{nav.map(n=><button key={n} aria-pressed={cat===n} onClick={()=>browse(n)}>{n==='New In'?'All':n}</button>)}</div></div>
 <div className="grid">{items.map(x=><article key={x.id}><button onClick={()=>detail(x.id)}><div className="pic"><img src={photo(x.id)} alt={x.color+' '+x.name}/></div><span>{x.name}</span><b>{money(x.price)}</b></button>{heart(x.id)}</article>)}</div></section>
 </main>
 <footer><span>AVÉLIN · Demo store</span><button onClick={()=>chat('Shipping policy')}>Shipping</button><button onClick={()=>chat('Returns & exchanges')}>Returns & exchanges</button><button onClick={()=>chat('Track my order')}>Track order</button><button onClick={()=>setPanel('Admin')}>Admin inbox</button></footer>
 {open?<Assistant key={ask} ask={ask} detail={detail} close={()=>{toggle(false);setAsk('')}}/>:<button className="launcher" onClick={()=>chat()}><Star/>Ask Ava</button>}
 {panel&&<div className="overlay" onMouseDown={e=>{if(e.currentTarget===e.target)close()}}><div className={'modal '+(panel==='Product'?'product':panel==='Admin'?'wide':'')} role="dialog" aria-modal="true" aria-label={panel}>
 {panel==='Admin'?<Admin close={close}/>:<><div className="modalhead"><h2>{panel==='Product'?'Details':panel}</h2><button onClick={close} aria-label="Close"><X/></button></div>
 {panel==='Menu'&&[...nav,'Wishlist','Admin'].map(n=><button className="menurow" key={n} onClick={()=>nav.includes(n)?browse(n):setPanel(n)}>{n}<ChevronRight/></button>)}
 {panel==='Product'&&<div className="details"><img src={photo(idx)} alt={p.name}/><div><h2>{p.name}</h2><p>{money(p.price)}</p><p>{p.color} · {p.fabric}</p><div className="sizes">{p.sizes.map(s=><button key={s} aria-pressed={size===s} onClick={()=>pick(s)}>{s}</button>)}</div>
 <details><summary>Size guide</summary>{guide}</details><details><summary>Shipping & returns</summary>{shipping} {policy}</details>
 <button className="primary" disabled={!size||bag.length>=50} onClick={()=>{setBag([...bag,{id:idx,size}]);setPanel('Shopping bag')}}>{bag.length>=50?'Bag full':size?'Add to bag':'Select a size'}</button>
 <button className="textbtn" onClick={()=>chat('Tell me about '+p.name)}><Sparkles size={17}/>Ask Ava about this piece</button></div></div>}
 {(panel==='Wishlist'||panel==='Search')&&<>{panel==='Search'&&<input autoFocus placeholder="Search by style, colour or fabric" value={q} onChange={e=>search(e.target.value)}/>}
 {!list.length&&<p>{panel==='Wishlist'?'Tap the heart on a piece to save it here.':'No matching pieces.'}</p>}
 {list.map(x=><div className="row" key={x.id}><button className="mini" onClick={()=>detail(x.id)}><img src={photo(x.id)} alt=""/><span>{x.name}<strong>{money(x.price)}</strong></span></button>{heart(x.id)}</div>)}</>}
 {panel==='Shopping bag'&&(bag.length?<>{bag.map((k,i)=><div className="row" key={i}><button className="mini" onClick={()=>detail(k.id)}><img src={photo(k.id)} alt=""/><span>{products[k.id].name} · {k.size}<strong>{money(products[k.id].price)}</strong></span></button><button aria-label="Remove item" onClick={()=>setBag(bag.filter((_,j)=>i!==j))}><Trash2 size={19}/></button></div>)}
 <p>Shipping · {sum<1499?'₹79':'Free'}</p><h3>Total {money(sum+(sum<1499?79:0))}</h3>
 <form onSubmit={e=>{e.preventDefault();place()}}><label>Sample checkout email<input required type="email" maxLength={179} value={email} onChange={e=>enter(e.target.value)}/></label><button className="primary" disabled={busy}>Place demo order</button></form><p className="meta">No payment, shipment or email will be sent.</p></>:<><p>Your bag is empty.</p><button className="primary" onClick={()=>browse('New In')}>Explore new arrivals</button></>)}
 {panel==='Order confirmed'&&order&&<><p>Demo order <b>{order.code}</b> · {money(order.total)}</p><p>{order.items}</p><p>Use {order.email} to look up this order.</p><button className="primary" onClick={()=>chat('Track '+order.code)}>Track with Ava</button></>}
 {error&&<p role="alert">{error}</p>}</>}
 </div></div>}
 </>
}
