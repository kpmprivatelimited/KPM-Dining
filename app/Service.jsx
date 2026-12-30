"use client"
import {useLanguage} from './Language'
import React,{useState,useEffect} from 'react'
import {Plus,CalendarPlus,Minus,ShoppingBag,Utensils,Phone,ReceiptText,Printer,ChefHat,Wallet,CreditCard,Smartphone,Check,Clock3,ClipboardList,NotebookPen,CheckCircle2,Table2,BellRing,IndianRupee,Trash2,Search,ArrowLeft,Martini,Soup,Coffee,CakeSlice,Croissant,Salad,CookingPot,Beef,Wheat,IceCreamBowl,Bell,Leaf,Drumstick} from 'lucide-react'
import {useDining,useRights,cls,Btn,Go,Panel,Grid,Empty,Sel,Opts,Title,Badge,Detail,Tabs,Field,Modal,Note,TableSelect,SearchBox,Quantity,Stats,MoneyInput,Footer,Editor,Checkbox} from './ui'
import {day,clock,fmt,active,round,current,amount,due,money,taxes,findTable,label,nextStatus,categories,methods,statusOf} from '../lib/model'
import {bothDishNames,matches} from '../lib/i18n'
const art=[Soup,CookingPot,Croissant,Salad,Wheat,Coffee,IceCreamBowl]
export const MethodIcon={Cash:Wallet,UPI:Smartphone,Card:CreditCard}
export function DishIcon({d}){let i=categories.indexOf(d.category);let I=(!d.veg&&i===3)?Drumstick:(art[i]||Utensils);return <span className={'dishIcon '+['orange','amber','purple','mint','amber','blue','red'][i]}><I size={22}/></span>}
export const available=d=>d.available&&d.qty>0
export function Diet({veg}){
 const loc=useLanguage(),tr=loc.t,{live,allows,sees}=useRights();
return <span className={'diet '+(veg?'veg':'non')} title={tr(veg?'Vegetarian':'Non-vegetarian')} aria-label={tr(veg?'Vegetarian':'Non-vegetarian')}><i/></span>}
function Summary({lines,discount=0,tax=0,cart,max,change,existing=0}){
 const loc=useLanguage(),tr=loc.t,{live,allows,sees}=useRights();

 const test={lines,tax}
 return <div className="summary"><div>{lines.map((l,i)=><div key={i} className="line"><div><b>{loc.food(l)}</b><small>{change?tr('{price} each',{price:money(l.price)}):l.qty+' × '+money(l.price)}</small></div>{change&&<Quantity value={l.qty} change={q=>change(l.id,q)} max={l.max}/>}<b>{money(l.qty*l.price)}</b></div>)}</div>
 <div className="totals"><Detail value={money(amount(test))}>Subtotal</Detail>{discount>0&&<Detail value={'−'+money(discount)}>Discount</Detail>}{tax>0&&<Detail value={money(taxes(test,discount))}>{tr('Tax')} ({tax}%)</Detail>}{existing>0&&<Detail value={money(existing)}>Existing bill</Detail>}<div className="total"><span>{tr("Total")}</span><b>{money(due(test,discount)+existing)}</b></div></div></div>
}
export function Compose(){
 const loc=useLanguage(),tr=loc.t,{live,allows,sees}=useRights();

 const {h,params,guest,save,busy,nav,error,show,notify}=useDining()
 const old=h.orders.find(o=>o.id===params.order)
 const [mode,setMode]=useState(old?.mode||'Dine-in'),[room,setRoom]=useState(old?.mode==='Room delivery'?old.label.slice(5):'')
 const [tid,choose]=useState(params.table||old?.table||h.tables.find(t=>t.enabled&&statusOf(h,t.id)==='Available')?.id||'')
 const [cart,setCart]=useState({}),[search,setSearch]=useState(''),[cat,setCat]=useState('All'),[veg,setVeg]=useState(false)
 const [notes,setNotes]=useState(''),[placed,setPlaced]=useState(0)
 const existing=old||(mode==='Dine-in'&&tid?current(h,tid):null)
 const receipt=guest&&!!placed&&h.orders.find(o=>o.id===placed&&o.paid)
 const selected=h.menu.filter(d=>cart[d.id]),lines=selected.map(d=>({...d,max:d.qty,qty:cart[d.id]}))
 const count=Object.values(cart).reduce((a,b)=>a+b,0)
 const change=(did,q)=>setCart(c=>({...c,[did]:Math.max(q,0)}))
 const cats=['All',...categories.filter(c=>h.menu.some(d=>d.category===c))]
 const filtered=h.menu.filter(d=>(cat==='All'||d.category===cat)&&(!veg||d.veg)&&matches(bothDishNames(d),search))
 const blocked=guest?h.blocked:mode==='Dine-in'&&tid&&!existing&&statusOf(h,tid)==='Reserved'
 const invalid=count!==lines.reduce((a,l)=>a+l.qty,0)||lines.some(l=>!available(l)||l.qty>l.max)
 const send=async()=>{
 const res=await save('order',{table:tid,order:existing?.id,cart,notes,room,mode,origin:guest?'Table QR':'Counter'},'Order sent to the kitchen')
 if(!res)return
 setCart({});setNotes('');setCat('All');setSearch('')
 if(guest){setPlaced(res.result);window.scrollTo(0,0)}else{nav('orders');show('ticket',res.result)}
 }
 let tbl=findTable(h,tid)
 return <>
 {guest?<header className="hero scene guestHero"><div className="heroText"><div className="heroMeta"><Utensils size={16}/>{loc.place(h,'city')} · {tr(h.type)}</div><h1>{loc.place(h)}</h1><div className="actions"><span className="tableToken">{tr('Table {name}',{name:tbl?.name})}</span><span>{tr(live?'Guest ordering':'Browser demo menu')}</span></div></div></header>:<Title name={old?tr('Add to #{id}',{id:old.id}):'New order'} desc="Select dishes and send one ticket to the kitchen."><Btn onClick={()=>nav('orders')}>View orders</Btn></Title>}
 {guest&&existing&&<Panel cl="tracking"><div className="toolbar"><div><strong>{tr('Order #{id}',{id:existing.id})}</strong><small>{existing.lines.map(l=>l.qty+' × '+loc.food(l)).join(', ')}</small></div><Badge>{existing.status}</Badge><b>{money(due(existing))}</b><Btn icon={ReceiptText} kind="tint" onClick={()=>show('ticket',existing.id)}>View bill</Btn></div><div className="progress">{['New','Preparing','Ready','Served'].map((x,i)=><div key={x} className={i<=['New','Preparing','Ready','Served'].indexOf(existing.status)?'reached':''}>{tr(x)}</div>)}</div></Panel>}
 {receipt&&<Panel cl="tracking"><div className="toolbar"><strong>{tr('Order #{id}',{id:receipt.id})}</strong><Badge>{receipt.status}</Badge><b>{money(due(receipt,receipt.discount))}</b><Btn icon={ReceiptText} kind="tint" onClick={()=>show('ticket',receipt.id)}>View receipt</Btn></div></Panel>}
 {guest&&!!placed&&!existing&&!receipt&&<Note>This ticket is closed. Please ask your server for the receipt.</Note>}
 {(!h.service||blocked)&&<Note>{blocked?'This table is reserved. Ask the host to seat the booking before ordering.':'The hotel has paused new orders.'}</Note>}
 <div className="compose"><div className="menuList">
 <div className="toolbar"><SearchBox value={search} update={setSearch} placeholder="Search the menu"/><Checkbox label="Veg only" checked={veg} onChange={e=>setVeg(e.target.checked)}/></div>
 <Tabs items={cats} value={cat} set={setCat}/>
 <div className="dishGrid">{filtered.map(d=><article className={cls('dish panel',cart[d.id]&&'chosen',!available(d)&&'sold')} key={d.id}>
 <div className="toolbar"><DishIcon d={d}/><Diet veg={d.veg}/></div>
 <div><b>{loc.food(d)}</b><small>{!available(d)?tr('Unavailable'):d.qty<6?tr('{n} portions left',{n:d.qty}):tr(d.category)}</small></div>
 <div className="toolbar"><strong>{money(d.price)}</strong>{!!cart[d.id]?<Quantity value={cart[d.id]} max={d.qty} change={q=>change(d.id,q)}/>:<Btn kind="tint" icon={Plus} aria-label={tr('Add {dish}',{dish:loc.food(d)})} onClick={()=>change(d.id,1)} disabled={!available(d)||blocked||!h.service}/>}</div>
 </article>)}</div>
 {!filtered.length&&<Empty action={h.menu.length||guest||!allows('dish')?null:<Btn onClick={()=>nav('menu')}>Manage menu</Btn>}>No matching dishes.</Empty>}</div>
 <Panel cl="cart" title={<>{tr("Your order")} <span className="count">{count}</span></>} act={count>0?<Go action={()=>setCart({})}>Clear</Go>:null}>
 <div className="panelBody stack" id="basket">
 {!guest&&!old&&<><Sel aria-label={tr("Service type")} value={mode} onChange={e=>setMode(e.target.value)}><Opts items={['Dine-in','Takeaway','Room delivery']}/></Sel>
 {mode==='Dine-in'&&<TableSelect value={tid} onChange={choose} empty/>}{mode==='Room delivery'&&<Field label="Room or hostel number" value={room} onChange={e=>setRoom(e.target.value)} maxLength={12}/>}</>}
 {(guest||old)&&<b>{tbl&&mode==='Dine-in'?tr('Table {name}',{name:tbl.name}):loc.order(h,existing)}</b>}
 {existing&&<small>{tr('Adding to open order #{id}',{id:existing.id})}</small>}
 {lines.length?<Summary lines={lines} change={change} existing={existing?due(existing):0} tax={existing?.tax??h.tax}/>:<Empty>Use the + beside a dish to add it.</Empty>}
 {invalid&&<Note>Availability has changed. Reduce the quantity or clear and re-add your dishes.</Note>}
 <textarea aria-label={tr("Order notes")} rows={2} maxLength={180} placeholder={tr("Notes for the kitchen")} value={notes} onChange={e=>setNotes(e.target.value)}/>
 <Btn icon={guest?BellRing:ChefHat} kind="primary large" onClick={send} disabled={busy||!count||!h.service||invalid||blocked||(mode==='Dine-in'&&!tid)||(mode==='Room delivery'&&!room.trim())}>{guest?'Place order':'Send to kitchen'}</Btn>
 {guest&&<small>{tr(live?'Pay at the counter. Keep this tab open for your receipt.':'Demo only. Use fictional details. Pay at the counter.')}</small>}</div></Panel>
 {count>0&&<button className="reviewBtn btn primary" onClick={()=>document.querySelector('.cart').scrollIntoView({behavior:'smooth'})}>{tr('Review {n} items',{n:count})} · {money(due({lines,tax:existing?.tax??h.tax}))}</button>}
 </div></>
}
export function Orders({billing=false}){
 const loc=useLanguage(),tr=loc.t,{live,allows,sees}=useRights();

 const {h,show,nav,selectDate}=useDining()
 const [view,set]=useState(billing?'Unpaid':'Active'),[q,search]=useState(''),[d,filter]=useState(day()),[limit,more]=useState(35)
 const rows=h.orders.filter(o=>(view==='Paid'?o.paid&&day(o.paid)===d:view==='Cancelled'?o.status==='Cancelled'&&day(o.created)===d:active(o))&&matches([o.id,label(h,o),loc.order(h,o),...o.lines.map(bothDishNames)].join(' '),q))
 const total=rows.reduce((a,o)=>a+due(o,o.discount),0)
 return <><Title name={billing?'Billing':'Food orders'} desc={billing?'Collect payments and reprint receipts.':'Track dine-in, takeaway, QR and room orders.'}><Btn kind="primary" icon={Plus} onClick={()=>nav('new')}>New order</Btn></Title>
 <div className="toolbar"><Tabs items={billing?['Unpaid','Paid']:allows('pay')?['Active','Paid','Cancelled']:['Active','Cancelled']} value={view} set={set}/><div className="actions">{(view==='Paid'||view==='Cancelled')&&<input type="date" value={d} aria-label={tr("Filter by date")} onChange={e=>{filter(e.target.value);selectDate?.(e.target.value)}}/>}<SearchBox value={q} update={search} placeholder="Order, table or dish"/></div></div>
 <Panel title={tr(billing?'{n} bills':'{n} orders',{n:rows.length})} act={<b>{money(total)}</b>}>
 <Grid cols={['Order','Service','Dishes','Status','Total','Actions']} empty="No matching tickets." rows={rows.slice(0,limit).map(o=>[<><b>#{o.id}</b><small>{loc.time(clock(o.paid||o.created))}</small></>,<>{loc.order(h,o)}<small>{tr(o.origin)}</small></>,<span className="lineNames">{o.lines.map(l=>l.qty+' × '+loc.food(l)).join(', ')}</span>,<Badge>{o.paid?loc.method(o.method):o.status}</Badge>,money(due(o,o.discount)),<div className="actions"><Btn onClick={()=>show('ticket',o.id)}>{o.paid?'Receipt':'View'}</Btn>{allows('pay')&&active(o)&&<Btn kind="tint" onClick={()=>show('pay',o.id)}>Bill</Btn>}</div>])}/>
 {limit<rows.length&&<div className="panelBody"><Btn onClick={()=>more(x=>x+35)}>Show more</Btn></div>}</Panel></>
}
export function Kitchen(){
 const loc=useLanguage(),tr=loc.t,{live,allows,sees}=useRights();

 const {h,save,busy,show,nav}=useDining()
 const list=h.orders.filter(o=>nextStatus[o.status]).sort((a,b)=>(a.updated||a.created)-(b.updated||b.created))
 return <><Title name="Kitchen display" desc="Tickets update automatically while the screen is open.">{allows('order')&&<Btn icon={Plus} kind="primary" onClick={()=>nav('new')}>New order</Btn>}</Title>
 <div className="columns">{Object.keys(nextStatus).map((s,i)=>{let orders=list.filter(o=>o.status===s);return <div key={s} className="lane"><h2><Badge>{s}</Badge> {orders.length}</h2>
 {orders.length?orders.map(o=><Panel cl="kitchenCard" key={o.id}><div className="toolbar"><Go action={()=>show('ticket',o.id)}>#{o.id} · {loc.order(h,o)}</Go><small>{loc.ago(o.updated||o.created)}</small></div>
 <small>{tr(o.origin)}{o.previouslySent?' · '+tr('Added dishes'):''}</small>
 {o.lines.map((l,j)=><div className={cls("foodLine",j<(o.previouslySent||0)&&"prior")} key={j}><strong>{l.qty}×</strong> {loc.food(l)}{j<(o.previouslySent||0)&&<small>{tr("Served")}</small>}</div>)}{o.notes&&<div className="kitchenNote">{loc.notes(o.notes)}</div>}
 <Btn kind={i===0?'primary':'tint'} disabled={busy} onClick={()=>save('progress',{id:o.id},'Order #'+o.id+' · '+nextStatus[s])}>{['Start preparing','Mark ready','Mark served'][i]}</Btn></Panel>):<Empty>No tickets</Empty>}</div>})}</div></>
}
export function ServiceDialog({mode,k}){
 const loc=useLanguage(),tr=loc.t,{live,allows,sees}=useRights();

 const {h,save,show,busy,nav,guest}=useDining()
 const o=h.orders.find(x=>x.id===k)
 const [openingItems]=useState(o?.lines?.length)
 const [method,pick]=useState(h.methods?.[0]),[discount,discountTo]=useState('0'),[cash,tender]=useState('')
 if(!o)return <Modal title="Order"><Empty>No longer available.</Empty></Modal>
 const seller=o.seller||h
 const off=Math.max(0,Math.min(+discount||0,amount(o))),total=due(o,off)
 if(!guest&&mode==='cancelOrder')return <Editor title={tr('Cancel order #{id}?',{id:k})} action="cancel" extra={{id:k}} submit="Confirm cancellation" notice="Order cancelled"><p className="wide">{tr("The dishes will be returned to available portions. The cancelled ticket stays in order history.")}</p></Editor>
 if(live&&allows('pay')&&mode==='pay'&&active(o)&&o.lines.length!==openingItems)return <Modal title="Billing"><div className="stack"><Note>Items were added while this bill was open. Review the new total before collecting payment.</Note><Btn kind="primary" onClick={()=>show('ticket',k)}>View bill</Btn></div></Modal>
 if(allows('pay')&&mode==='pay'&&active(o))return <Modal title={tr('Settle bill #{id}',{id:k})} desc={loc.order(h,o)+' · '+loc.place(h)} clsName="billform">
 <form className="stack" onSubmit={async e=>{e.preventDefault();const ref=new FormData(e.currentTarget).get('ref');const res=await save('pay',{id:k,discount:+discount,method,cash:cash||total,ref:ref||'',confirmed:method==='Cash'||new FormData(e.currentTarget).has('confirmed')},live?'Payment recorded':'Demo payment recorded');if(res)show('ticket',k)}}>
 <Summary lines={o.lines} discount={off} tax={o.tax}/>
 <MoneyInput label="Bill discount" value={discount} max={amount(o)} onChange={e=>discountTo(e.target.value)}/>
 <div className="methods">{h.methods.map(m=><Btn kind={method===m?'tint':''} icon={MethodIcon[m]} key={m} onClick={()=>pick(m)}>{loc.method(m)}</Btn>)}</div>
 {method==='Cash'?<><MoneyInput label="Cash received" min={total} placeholder={''+total} value={cash} required={false} onChange={e=>tender(e.target.value)}/><Detail value={money(Math.max(0,round((+cash||total)-total)))}>Change</Detail></>:<div className="stack" key={method}><Field name="ref" label={method==='UPI'?'UPI reference (optional)':'Terminal reference (optional)'} placeholder={live?'Transaction reference':'Example reference only'} maxLength={40}/><Checkbox name="confirmed" label={tr(live?'I verified the {method} payment':'Confirm simulated {method} payment',{method:loc.method(method)})} required/></div>}
 <small>{tr(live?'Record payments after collecting them separately.':'Demo only. No money moves. Do not enter real payment details.')}</small><Footer text={tr('Record {total}',{total:money(total)})} disabled={!h.methods.includes(method)}/>
 </form></Modal>
 return <Modal title={tr(o.paid?'Receipt #{id}':guest?'Bill #{id}':'Order #{id}',{id:o.id})} clsName="printable">
 <div className="stack">{o.paid&&<div className="center"><h2>{loc.place(seller)}</h2><p>{loc.address(seller)}</p><small>{tr(live?'Receipt #{id}':'Sample receipt · #{id}',{id:o.id})}</small></div>}
 <div className="toolbar"><b>{loc.order(h,o)} · {tr(o.origin)}</b><Badge>{o.status}</Badge></div><small>{loc.date(day(o.paid||o.created),true)} · {loc.time(clock(o.paid||o.created))}</small>
 <Summary lines={o.lines} tax={o.tax} discount={o.discount}/>{o.notes&&<div className="softbox">{loc.notes(o.notes)}</div>}
 {o.paid&&<><Detail value={loc.method(o.method)}>Recorded via</Detail>{o.ref&&<Detail value={o.ref}>Reference</Detail>}{o.method==='Cash'&&Number.isFinite(o.cash)&&<><Detail value={money(o.cash)}>Cash received</Detail><Detail value={money(round(o.cash-(o.total??due(o,o.discount))))}>Change</Detail></>}<small className="center">{loc.footer(seller)}</small><Btn icon={Printer} onClick={()=>window.print()}>Print receipt</Btn></>}
 {guest&&active(o)&&<><small>{tr(live?'Pay at the counter. Keep this tab open for your receipt.':'Demo only. Use fictional details. Pay at the counter.')}</small><Btn icon={Printer} onClick={()=>window.print()}>Print</Btn></>}
 {!guest&&active(o)&&<>{allows('progress')&&nextStatus[o.status]&&<Btn kind="primary" disabled={busy} icon={ChefHat} onClick={()=>save('progress',{id:o.id},'Status updated')}>{o.status==='New'?'Start preparing':'Mark '+nextStatus[o.status].toLowerCase()}</Btn>}
 <div className="actions">{allows('order')&&<Btn onClick={()=>nav('new',{order:k,table:o.table})}>Add items</Btn>}<Btn icon={Printer} onClick={()=>window.print()}>Print</Btn>{allows('pay')&&<Btn kind="tint" onClick={()=>show('pay',k)}>Settle bill</Btn>}</div>
 {allows('cancel')&&o.status==='New'&&!o.previouslySent&&!o.started&&<Go action={()=>show('cancelOrder',k)}>Cancel order</Go>}</>}</div></Modal>
}
