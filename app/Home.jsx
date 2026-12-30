"use client"
import {useLanguage} from './Language'
import React,{useState} from 'react'
import {Plus,CalendarPlus,Utensils,IndianRupee,Armchair,ReceiptText,CalendarDays,SlidersHorizontal,ChefHat,ChartNoAxesCombined,CheckCircle,Timer,TrendingUp,TrendingDown,QrCode} from 'lucide-react'
import {useDining,Btn,Stats,Go,Panel,TableGrid,OrderRow,Legend,Empty,Editor,Checkbox,Sel,Opts,Title,Grid,Badge,Detail} from './ui'
import {day,clock,addDays,fmt,money,active,statusOf,due,amount,defaultWidgets,round} from '../lib/model'
const total=orders=>round(orders.reduce((a,o)=>a+due(o,o.discount),0))
function Growth({a,b}){
 const loc=useLanguage(),tr=loc.t;
const v=b?Math.round((a-b)*100/b):null;if(v==null)return tr('Today');return <span title={tr("Change from yesterday")} className={v>=0?'up':'down'}>{v>=0?<TrendingUp size={15}/>:<TrendingDown size={15}/>}{Math.abs(v)}%</span>}
function Analysis({all,widgets}){
 const loc=useLanguage(),tr=loc.t;

 const [range,set]=useState(7)
 const today=day()
 const days=Array.from({length:range},(_,i)=>addDays(today,1-range+i))
 const groups=days.map(d=>all.filter(o=>day(o.paid)===d)),data=groups.map(total)
 const max=Math.max(...data,1)
 const ranks=Object.create(null)
 groups.flat().forEach(o=>o.lines.forEach(l=>{const id=l.id||l.name;ranks[id]??={line:l,count:0};ranks[id].count+=l.qty}))
 const best=Object.entries(ranks).sort((a,b)=>b[1].count-a[1].count).slice(0,5)
 return <div className="dashGrid">
 {widgets.includes('Revenue')&&<Panel title="Revenue" act={<Sel value={range} aria-label={tr("Revenue period")} onChange={e=>set(+e.target.value)}><option value="7">{tr("Last 7 days")}</option><option value="14">{tr("Last 14 days")}</option></Sel>}>
 <div className="panelBody"><strong className="big">{money(total(groups.flat()))}</strong><div className="bars">{days.map((d,i)=><div key={d} className="bar" title={loc.date(d)+' · '+money(data[i])}><div style={{height:(data[i]/max*100)+'%'}}><span>{data[i]>999?'₹'+(data[i]/1000).toFixed(1)+(loc.ta?' ஆ.':'k'):money(data[i])}</span></div><small>{range===7?loc.date(d):d.slice(-2)}</small></div>)}</div></div>
 </Panel>}
 {widgets.includes('Top dishes')&&<Panel title="Top dishes" act={<Go to="cost">Food costs</Go>}>{best.length?<div className="ranks">{best.map(([id,{line,count:q}],i)=><div key={id}><span>{i+1}</span><b>{loc.food(line)}</b><small>{tr('{n} sold',{n:q})}</small></div>)}<small>{tr('Last {n} days · paid orders',{n:range})}</small></div>:<Empty>No paid orders in this period.</Empty>}</Panel>}
 </div>
}
export function Dashboard(){
 const loc=useLanguage(),tr=loc.t;

 const {h,show,nav}=useDining(),today=day(),widgets=h.widgets
 const paid=h.orders.filter(o=>o.paid),sales=paid.filter(o=>day(o.paid)===today),yesterday=addDays(today,-1)
 const open=h.orders.filter(active),tables=h.tables.filter(t=>t.enabled),tableStates=tables.map(t=>statusOf(h,t.id))
 const orderCount=d=>h.orders.filter(o=>day(o.created)===d&&o.status!=='Cancelled').length
 let time=+clock().slice(0,2)
 const [zone,setZone]=useState('All areas')
 let zones=['All areas',...new Set(tables.map(t=>t.zone))]
 const filtered=tables.filter(t=>zone==='All areas'||t.zone===zone)
 return <>
 <header className="hero scene"><div className="heroText"><div className="heroMeta"><CalendarDays size={16}/>{loc.dateHeading()}</div>
 <h1>{tr(time<12?'Good morning, {name}':time<17?'Good afternoon, {name}':'Good evening, {name}',{name:loc.person(h.memberName||h.owner).split(' ')[0]})}</h1>
 <div className="actions"><Btn kind="primary" icon={Plus} onClick={()=>nav('new')}>New order</Btn><Btn icon={CalendarPlus} kind="glass" onClick={()=>show('book')}>Book table</Btn></div></div></header>
 {widgets.includes('Summary')&&<Stats items={[
 ["Today's sales",money(total(sales)),IndianRupee,<Growth a={total(sales)} b={total(paid.filter(o=>day(o.paid)===yesterday))}/>,'mint',()=>nav('reports')],
 ["Today's orders",orderCount(today),Utensils,<Growth a={orderCount(today)} b={orderCount(yesterday)}/>,'orange',()=>nav('orders')],
 ['Available tables',tableStates.filter(s=>s==='Available').length,Armchair,tr('of {n} tables',{n:tables.length}),'blue',()=>nav('tables')],
 ['Open bills',money(total(open)),ReceiptText,tr('{n} unpaid',{n:open.length}),'purple',()=>nav('billing')]]}/>}
 <div className="dashGrid">{widgets.includes('Table view')&&<Panel title="Table overview" act={<Go to="tables">View all tables</Go>}><div className="legendLine"><Legend items={filtered.map(t=>statusOf(h,t.id))}/>{zones.length>2&&<Sel aria-label={tr("Dining area")} value={zone} onChange={e=>setZone(e.target.value)}><Opts items={zones} zones={h.tables}/></Sel>}</div>{filtered.length?<TableGrid items={filtered.slice(0,12)}/>:<Empty action={<Btn onClick={()=>show('editTable')}>Add table</Btn>}>No active tables</Empty>}</Panel>}
 {widgets.includes('Live orders')&&<Panel title={<>{tr("Live orders")} <span className="count">{open.length}</span></>} act={<Go to="orders">View all orders</Go>}>{open.length?<div className="openList">{open.slice(0,5).map(o=><OrderRow o={o} key={o.id}/>)}</div>:<Empty>All tickets are closed.</Empty>}</Panel>}</div>
 <Analysis all={paid} widgets={widgets}/>
 </>
}
export function Widgets(){let {h}=useDining();return <Editor action="widgets" title="Customise dashboard" desc="Choose which sections your hotel sees during service." notice="Dashboard saved" edit={(_,form)=>({widgets:new FormData(form).getAll('widgets')})}><div className="stack wide">{defaultWidgets.map(x=><Checkbox name="widgets" key={x} value={x} label={x} defaultChecked={h.widgets.includes(x)}/>)}</div></Editor>}
export function Reports(){
 const loc=useLanguage(),tr=loc.t;

 const {h,selectDate}=useDining()
 const [date,set]=useState(day()),paid=h.orders.filter(o=>o.paid),sales=paid.filter(o=>day(o.paid)===date)
 const volume=total(sales),cost=sales.reduce((a,o)=>a+o.lines.reduce((sum,l)=>sum+l.cost*l.qty,0),0)
 const discounts=sales.reduce((a,o)=>a+o.discount,0)
 const before=sales.reduce((a,o)=>a+amount(o),0),food=before-discounts
 return <><Title name="Sales reports" desc="Daily collections and estimated margins from closed bills."><input type="date" value={date} max={day()} aria-label={tr("Sales date")} onChange={e=>{set(e.target.value);selectDate?.(e.target.value)}}/><Btn onClick={()=>window.print()}>Print report</Btn></Title>
 <Stats items={[['Collected',money(volume),IndianRupee],['Paid bills',sales.length,ReceiptText,null,'orange'],['Food cost',money(cost),ChefHat,null,'blue'],['Gross profit',money(round(food-cost)),ChartNoAxesCombined,null,'purple']]}/>
 <div className="dashGrid"><Panel title="Collections by method"><Grid cols={['Method','Bills','Amount']} rows={['Cash','UPI','Card'].map(m=>{const z=sales.filter(o=>o.method===m);return [loc.method(m),z.length,money(total(z))]})}/></Panel><Panel title="Reconciliation"><div className="panelBody"><Detail value={money(before)}>Subtotal</Detail><Detail value={money(discounts)}>Discounts</Detail><Detail value={money(round(volume-food))}>Tax</Detail><Detail value={money(volume)}>Total</Detail></div></Panel></div>
 <Analysis all={paid} widgets={defaultWidgets}/></>
}
