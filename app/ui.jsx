"use client"
import {can,canSee} from '../lib/permissions'
import {useLanguage,LanguageSwitch} from './Language'
import React,{createContext,useContext,useState,useRef,useEffect} from "react"
import {Search,X,ChevronDown,Check,Plus,Minus,ReceiptText,ChevronRight,CircleAlert,SlidersHorizontal} from "lucide-react"
import {clock,fmt,day,label,money,amount,due,nextStatus,active,current,reservation,statusOf,findTable,seats,themes} from '../lib/model'
export const ctx=createContext({})
export const useDining=()=>useContext(ctx)
export const cls=(...args)=>args.filter(Boolean).join(' ')
export const vals=form=>Object.fromEntries(new FormData(form).entries())
export const initials=s=>s.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()
export const palettes=[['#12493c','#0e332d','#df4d1c'],['#813119','#4f1c11','#c34518'],['#1e5373','#0b324c','#1666a0'],['#5a3428','#331f1a','#a54320']]
export function colors(h,t=h.theme,a=h.accent,bg=h.background){let [light,dark,primary]=palettes[t];return {'--art':bg?'url(./scene'+t+'.svg)':'none','--banner':light,'--dark':dark,'--primary':a||primary}}
export function Btn({children,icon:I,kind='',className='',type='button',...rest}){
 const loc=useLanguage(),tr=loc.t;
return <button type={type} className={cls('btn',kind,className,!children&&'icon')} {...rest}>{I&&<I size={18}/>}{tr(children)}</button>}
export function Go({children,to,action}){
 const loc=useLanguage(),tr=loc.t;
let {nav}=useDining();return <button className="smalllink" onClick={action||(()=>nav(to))}>{tr(children)}</button>}
export function Sel({children,...props}){return <div className="sel"><select {...props}>{children}</select><ChevronDown size={16}/></div>}
export function Opts({items,zones}){
 const loc=useLanguage(),tr=loc.t;
return items.map(o=><option key={o.id??o} value={o.id??o}>{zones&&o!=='All areas'?loc.place(zones.find(z=>z.zone===o)||{zone:o},'zone'):tr(o.name??o)}</option>)}
export function Field({label,children,wide=false,hint,...rest}){
 const loc=useLanguage(),tr=loc.t;
return <label className={cls('field',wide&&'wide')}><span>{tr(label)}</span>{children||<input {...rest} placeholder={tr(rest.placeholder)}/>}{hint&&<small>{tr(hint)}</small>}</label>}
export function Toggle({on,onChange,label,disabled=false}){
 const loc=useLanguage(),tr=loc.t;
return <button className={cls('toggle',on&&'on')} type="button" aria-label={tr(label)} aria-pressed={!!on} disabled={disabled} onClick={()=>onChange(!on)}><span/></button>}
export function Checkbox({label,help,...rest}){
 const loc=useLanguage(),tr=loc.t;
return <label className="check"><input type="checkbox" {...rest}/><div>{tr(label)}{help&&<small>{tr(help)}</small>}</div></label>}
export function SearchBox({value,update,placeholder='Search'}){
 const loc=useLanguage(),tr=loc.t;
return <label className="search"><Search size={17}/><input type="search" placeholder={tr(placeholder)} aria-label={tr(placeholder)} value={value} onChange={e=>update(e.target.value)}/></label>}
export function Title({name,desc,children}){
 const loc=useLanguage(),tr=loc.t;
return <div className="pageTitle"><div><h1>{tr(name)}</h1>{desc&&<p>{tr(desc)}</p>}</div><div className="actions">{children}</div></div>}
export function Panel({title,act,children,cl=''}){
 const loc=useLanguage(),tr=loc.t;
return <section className={cls('panel',cl)}>{title&&<div className="panelHead"><h2>{tr(title)}</h2>{act}</div>}{children}</section>}
export function Stats({items}){
 const loc=useLanguage(),tr=loc.t;
return <div className="stats" style={{'--count':items.length}}>{items.map(([label,value,I,note,color='mint',action])=>{let El=action?'button':'div';return <El className="metric panel" key={label} onClick={action}><div className="metricTop"><span className={'tile '+color}>{I&&<I size={20}/>}</span>{tr(label)}</div><div className="metricBottom"><strong>{value}</strong>{note&&<span>{note}</span>}</div></El>})}</div>}
export function Tabs({value,set,items}){
 const loc=useLanguage(),tr=loc.t;
return <div className="tabs">{items.map(x=><button key={x} className={x===value?'selected':''} onClick={()=>set(x)}>{tr(x)}</button>)}</div>}
export function Badge({children,color}){
 const loc=useLanguage(),tr=loc.t;
return <span className={cls('badge',color||({'New':'orange','Occupied':'orange','Preparing':'amber','Ready':'mint','Served':'blue','Paid':'mint','Available':'mint','Booked':'purple','Reserved':'purple','Active':'mint','Seated':'blue','Paused':'red','Expired':'red','Sold out':'red','Inactive':'red','Low':'amber','Unpaid':'amber','Enabled':'mint'}[children]||'gray'))}>{tr(children)}</span>}
export function Empty({children='No records to display',action}){
 const loc=useLanguage(),tr=loc.t;
return <div className="empty">{tr(children)}{action}</div>}
export function Note({children}){
 const loc=useLanguage(),tr=loc.t;
return <div className="note"><CircleAlert size={17}/><div>{tr(children)}</div></div>}
export function Grid({cols,rows,empty}){
 const loc=useLanguage(),tr=loc.t;
return !rows.length?<Empty>{empty}</Empty>:<div className="scroll"><table><thead><tr>{cols.map(c=><th key={c}>{tr(c)}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j} data-field={cols[j]} data-label={tr(cols[j])}>{cell}</td>)}</tr>)}</tbody></table></div>}
export function Modal({title,desc,children,wide=false,clsName='',onClose}){
 const loc=useLanguage(),tr=loc.t;

const {close,error,h}=useDining()
const ref=useRef()
useEffect(()=>{const d=ref.current;d.showModal();return ()=>d.close()},[])
return <dialog ref={ref} className={cls(wide&&'wideDialog',clsName)} onCancel={e=>{e.preventDefault();(onClose||close)()}} onClick={e=>{if(e.target===ref.current)(onClose||close)()}} aria-label={tr(title)}><div className="inner"><div className="modalHeader"><div className="modalTitle"><h2>{tr(title)}</h2>{desc&&<p>{tr(desc)}</p>}</div><LanguageSwitch compact/><Btn kind="soft" icon={X} aria-label={tr("Close")} onClick={onClose||close}/></div><div className="modalBody">{children}</div>{error&&<div className="error" role="alert">{loc.message(error,h)}</div>}</div></dialog>}
export function Footer({text='Save changes',children,disabled=false}){let {busy,close}=useDining();return <div className="modalFoot noPrint"><Btn onClick={close}>Cancel</Btn>{children}<Btn type="submit" kind="primary" disabled={busy||disabled}>{busy?'Saving…':text}</Btn></div>}
export function Editor({title,children,action,notice,desc,submit,extra={},edit,wide=false,disabled=false}){let {save}=useDining();return <Modal title={title} desc={desc} wide={wide}><form onSubmit={e=>{e.preventDefault();let data=vals(e.currentTarget);save(action,edit?edit(data,e.currentTarget):{...data,...extra},notice)}}><div className="fields">{children}</div><Footer text={submit} disabled={disabled}/></form></Modal>}
export function TableSelect({value,onChange,name='table',empty=false,items}){
 const loc=useLanguage(),tr=loc.t;
let {h}=useDining();return <Sel name={name} value={value} onChange={e=>onChange(e.target.value)} required aria-label={tr("Table")}>{empty&&<option value="">{tr("Choose a table")}</option>}{(items||h.tables.filter(t=>t.enabled)).map(t=><option value={t.id} key={t.id}>{t.name} · {tr('{n} seats',{n:t.capacity})} · {tr(statusOf(h,t.id))}</option>)}</Sel>}
export function Quantity({value,change,max}){
 const loc=useLanguage(),tr=loc.t;
return <div className="quantity"><button type="button" aria-label={tr("Decrease")} onClick={()=>change(value-1)}><Minus size={14}/></button><b>{value}</b><button type="button" aria-label={tr("Increase")} disabled={value>=max} onClick={()=>change(value+1)}><Plus size={14}/></button></div>}
export function OrderRow({o}){
 const loc=useLanguage(),tr=loc.t;
let {h,show}=useDining();return <button className="orderRow" onClick={()=>show('ticket',o.id)}><span className="orderTag">{o.table?label(h,o).slice(0,4):<ReceiptText size={19}/>}</span><span className="flexOne"><b>{o.table?tr('Order #{id}',{id:o.id}):loc.order(h,o)}</b><small>{tr('{n} items',{n:o.lines.reduce((s,d)=>s+d.qty,0)})} · {loc.ago(o.updated||o.created)}</small></span><span className="orderPrice"><b>{money(due(o,o.discount))}</b><Badge>{o.status}</Badge></span></button>}
export function TableGrid({items,full=false}){
 const loc=useLanguage(),tr=loc.t;

 const {h,show}=useDining()
 return <div className={cls('tableGrid',full&&'full')}>{items.map(t=>{
 let s=t.enabled?statusOf(h,t.id):'Closed',o=current(h,t.id),b=seats(h,t.id)||reservation(h,t.id)
 return <button key={t.id} className={'tableTile '+s} aria-label={t.name+' '+tr(s)} onClick={()=>show('table',t.id)}><div className="desk"><i/><i/><i/><i/><strong>{t.name}</strong><span>{o?money(due(o)):b?b.state==='Seated'?loc.guestName(b.guest):loc.time(b.time):t.enabled?tr('{n} seats',{n:t.capacity}):tr('Closed')}</span></div>{full&&<small>{tr(s)} · {loc.place(t,'zone')}</small>}</button>})}</div>
}
export function Legend({items}){
 const loc=useLanguage(),tr=loc.t;
return <div className="legend">{['Available','Occupied','Reserved'].map(s=><span className={s} key={s}><i/>{tr(s)} {items&&items.filter(x=>x===s).length}</span>)}</div>}
export function Detail({value,children}){
 const loc=useLanguage(),tr=loc.t;
return <div className="detail"><span>{tr(children)}</span><strong>{value}</strong></div>}
export function MoneyInput({label,...props}){
 const loc=useLanguage(),tr=loc.t;
return <Field label={tr(label)+' (₹)'} type="number" min="0" max="10000000" step="0.01" required {...props}/>}


export function useRights(){
 const {h,db,guest}=useDining()
 const live=!!db?.live
 const role=guest?'Guest':live?h.role:'Super Admin'
 return {live,role,guest,allows:a=>!guest&&can(role,a),sees:p=>!guest&&canSee(role,p)}
}
