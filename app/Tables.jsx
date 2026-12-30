"use client"
import {useLanguage} from './Language'
import React,{useState} from 'react'
import {Plus,CalendarPlus,CalendarDays,Settings2,QrCode,Printer,Copy,Download,Utensils,Armchair,Pencil,Check,ExternalLink} from 'lucide-react'
import {useDining,useRights,Btn,Go,Panel,TableGrid,TableSelect,Legend,Empty,Editor,Checkbox,Sel,Opts,Title,Grid,Badge,Detail,Tabs,Field,Modal,Note,OrderRow} from './ui'
import {clock,fmt,day,label,money,amount,due,nextStatus,active,current,reservation,statusOf,findTable,seats,themes,startOf} from '../lib/model'
import {codeSVG} from '../lib/qr'
export function Tables(){
 const loc=useLanguage(),tr=loc.t,{live,allows,sees}=useRights();

 let {h,show,nav,save}=useDining()
 let [zone,setZone]=useState('All areas'),[view,set]=useState('Floor plan')
 const list=h.tables.filter(t=>zone==='All areas'||t.zone===zone),bookings=h.bookings.filter(b=>list.find(t=>t.id===b.table)).filter(b=>view==='Booking history'?!['Booked','Seated'].includes(b.state):['Booked','Seated'].includes(b.state)).sort((a,b)=>startOf(a)-startOf(b))
 return <><Title name="Tables & bookings" desc="Manage seating, upcoming reservations and walk-ins.">{allows('table')&&<Btn icon={Plus} onClick={()=>show('editTable')}>Add table</Btn>}<Btn kind="primary" icon={CalendarPlus} onClick={()=>show('book')}>Book table</Btn></Title>
 <div className="toolbar"><Tabs items={['Floor plan','Reservations','Booking history']} value={view} set={set}/><Sel value={zone} onChange={e=>setZone(e.target.value)} aria-label={tr("Dining area")}><Opts zones={h.tables} items={['All areas',...new Set(h.tables.map(t=>t.zone))]}/></Sel></div>
 {view==='Floor plan'&&<Panel title={zone==='All areas'?tr(zone):loc.place(list[0]||{zone},'zone')} act={<Legend/>}><TableGrid full items={list}/></Panel>}
 <Panel title={view==='Booking history'?'Past bookings':'Current & upcoming bookings'} act={<span className="count">{bookings.length}</span>}>
 <Grid cols={['Guest','Table','Reservation','Guests','Status','Actions']} empty="No reservations in this view." rows={bookings.map(b=>[<><b>{loc.guestName(b.guest)}</b><small>{b.phone}</small></>,findTable(h,b.table)?.name,<>{loc.date(b.date)} · {loc.time(b.time)}<small>{tr('{n} minutes',{n:b.duration})}</small></>,b.party,<Badge>{b.state}</Badge>,<div className="actions">{b.state==='Booked'?<><Btn onClick={()=>show('book',b.id)}>Edit</Btn><Btn onClick={()=>show('cancelBook',b.id)}>{tr('Cancel reservation')}</Btn><Btn kind="tint" disabled={startOf(b)>Date.now()+3600000||startOf(b)+b.duration*60000<Date.now()} onClick={()=>save('booking',{id:b.id,state:'Seated'},'Guests seated')}>Seat</Btn></>:b.state==='Seated'?<Go action={()=>show('table',b.table)}>View table</Go>:'—'}</div>])}/></Panel></>
}
export function TableDialog({mode,k}){
 const loc=useLanguage(),tr=loc.t,{live,allows,sees}=useRights();

 const {h,save,show,nav}=useDining()
 const t=findTable(h,k),b=h.bookings.find(x=>x.id===k),o=current(h,k),r=reservation(h,k),s=seats(h,k)
 const [tid,choose]=useState(b?.table||t?.id||h.tables.find(t=>t.enabled&&statusOf(h,t.id)==='Available')?.id||h.tables.find(t=>t.enabled)?.id||'')
 if(mode==='book'){
 const time=Date.now()+15*60000
 return <Editor title={b?'Edit reservation':'Book a table'} action="book" notice="Reservation saved" extra={{id:b?.id}} submit={b?'Update booking':'Confirm booking'} desc={tr('Reservations hold a table from one hour before arrival.')+(live?'':' '+tr('Use fictional details only.'))}>
 <Field label="Guest name" name="guest" required defaultValue={b?.guest} maxLength={42} placeholder="Guest or group name"/><Field name="phone" type="tel" label="Phone (optional)" defaultValue={b?.phone} maxLength={20}/>
 <Field label="Table" wide><TableSelect value={tid} onChange={choose}/></Field>
 <Field name="date" type="date" label="Date" defaultValue={b?.date||day(time)} min={day()} required/><Field name="time" type="time" label="Arrival time" defaultValue={b?.time||clock(time)} required/>
 <Field name="party" type="number" label="Guests" min={1} max={findTable(h,tid)?.capacity||100} defaultValue={b?.party||2} required/>
 <Field label="Duration"><Sel name="duration" defaultValue={b?.duration||90}>{[30,45,60,90,120,150,180,240].map(m=><option key={m} value={m}>{tr('{n} minutes',{n:m})}</option>)}</Sel></Field>
 </Editor>}
 if(mode==='cancelBook')return <Editor title="Cancel reservation?" action="booking" extra={{id:k,state:'Cancelled'}} submit="Cancel booking" notice="Booking cancelled"><p className="wide">{loc.guestName(b.guest)} · {loc.date(b.date)} · {loc.time(b.time)}</p></Editor>
 if(mode==='editTable')return <Editor title={t?'Edit table':'Add table'} action="table" extra={{id:k}} notice="Table saved">
 <Field name="name" label="Table name" defaultValue={t?.name} placeholder="T13" maxLength="12" required/><Field name="capacity" type="number" min={1} max={100} defaultValue={t?.capacity||4} label="Seats" required/><Field wide name="zone" label="Dining area" defaultValue={t?.zone||'Main hall'} required maxLength={22}/><Field wide lang="ta" name="zoneTa" label="Tamil dining area (optional)" defaultValue={t?.zoneTa} maxLength={50}/>
 <Checkbox name="enabled" label="Open for service" defaultChecked={t?.enabled??true}/></Editor>
 if(mode==='qr')return <QRCard table={t} dialog/>
 return <Modal title={tr('Table {name}',{name:t.name})} desc={loc.place(t,'zone')+' · '+tr('{n} seats',{n:t.capacity})}>
 <div className="stack"><Detail value={<Badge>{t.enabled?statusOf(h,k):'Closed'}</Badge>}>Table status</Detail>
 {o&&<OrderRow o={o}/>}
 {(s||r)&&<div className="softbox"><b>{loc.guestName((s||r).guest)} · {tr('{n} guests',{n:(s||r).party})}</b><small>{loc.date((s||r).date)} · {loc.time((s||r).time)}</small></div>}
 {r&&!o&&!s&&<><Btn kind="primary" onClick={()=>save('booking',{id:r.id,state:'Seated'},'Guests seated')}>Seat guests</Btn><Btn onClick={()=>show('book',r.id)}>Edit reservation</Btn></>}
 {s&&!o&&<Btn onClick={()=>save('booking',{id:s.id,state:'Completed'},'Table released')}>Release table</Btn>}
 {t.enabled&&<>{(!r||s||o)&&<Btn icon={Plus} kind="primary" onClick={()=>nav('new',{table:t.id,order:o?.id})}>{o?'Add to order':'New order'}</Btn>}{o&&allows('pay')&&<Btn onClick={()=>show('pay',o.id)}>{tr('Settle bill')} · {money(due(o))}</Btn>}
 <div className="actions"><Btn icon={CalendarPlus} onClick={()=>show('book',t.id)}>Book table</Btn>{sees('qr')&&<Btn icon={QrCode} onClick={()=>show('qr',t.id)}>Table QR</Btn>}</div></>}
 {allows('table')&&<Go action={()=>show('editTable',t.id)}>Edit table</Go>}</div></Modal>
}
export const guestURL=(hid,tid)=>window.location.origin+(window.location.pathname||'/')+'?demo=1&hotel='+encodeURIComponent(hid)+'&table='+encodeURIComponent(tid)
function QRCard({table,dialog}){
 const loc=useLanguage(),tr=loc.t,{live,allows,sees}=useRights();

 const {h,show,toast,save,busy}=useDining()
 const url=guestURL(h.id,table.id)+(loc.ta?'&menuLang=ta':'')+(live?'&work=1#access='+encodeURIComponent(table.qrKey):''),svg=React.useMemo(()=>codeSVG(url),[url])
 const copy=async()=>{try{await navigator.clipboard.writeText(url);toast('Table link copied')}catch{window.prompt(tr('Copy the table link'),url)}}
 const inside=<div className="ticketQR"><div className="qrHeading"><b>{loc.place(h)}</b><h2>{tr('Table {name}',{name:table.name})}</h2></div><div className="qrCode" aria-label={tr('Order at {table}',{table:table.name})} dangerouslySetInnerHTML={{__html:svg}}/><strong>{tr("Scan to order")}</strong><small>{loc.place(table,'zone')} · {tr('{n} seats',{n:table.capacity})}</small>
 <div className="actions noPrint"><a className="btn primary" target="_blank" rel="noreferrer" href={url}>{tr("Open menu")} <ExternalLink size={15}/></a><Btn aria-label={tr("Copy table link")} title={tr("Copy table link")} icon={Copy} onClick={copy}/>{dialog?<><Btn icon={Printer} aria-label={tr("Print table code")} onClick={()=>window.print()}/><a className="btn" download={'KPM-'+table.name+'.svg'} href={'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}><Download size={16}/> {tr("Save SVG")}</a></>:<Btn icon={QrCode} title={tr("Show QR card")} aria-label={tr('Show QR card {table}',{table:table.name})} onClick={()=>show('qr',table.id)}/>}</div>
 </div>
 return dialog?<Modal title="Table QR code" clsName="printable">{inside}<div className="noPrint"><Note>{live?'Anyone with this code can order at this table. Replacing it disables the old QR.':'This QR opens the table menu in the browser demo. No payment is requested.'}</Note>
 {live&&allows('rotate')&&<Btn disabled={busy} onClick={()=>{if(window.confirm(tr('Replace this QR code? Print the new code before the next order.')))save('rotate',{id:table.id},'QR code replaced')}}>Replace QR code</Btn>}</div></Modal>:<div className="panel">{inside}</div>
}
export function QRPage(){
 const loc=useLanguage(),tr=loc.t,{live,allows,sees}=useRights();
let {h,nav}=useDining();let [zone,set]=useState('All areas')
 return <><Title name="Table QR codes" desc="Each code opens the ordering screen for one table."><Btn icon={Printer} onClick={()=>window.print()}>Print codes</Btn></Title>
 <div className="toolbar"><Note>{h.qr&&h.service?live?'Print a code for each table. Guests can switch languages and order without signing in.':'Scan a table code to try ordering. Use fictional details only. Anyone with the link can add to an open bill.':'Table ordering is paused. Enable ordering and QR access in Hotel settings.'}</Note><Sel value={zone} onChange={e=>set(e.target.value)} aria-label={tr("Dining area")}><Opts zones={h.tables} items={['All areas',...new Set(h.tables.map(t=>t.zone))]}/></Sel></div>
 <div className="qrGrid">{h.tables.filter(t=>t.enabled&&(zone==='All areas'||t.zone===zone)).map(t=><QRCard key={t.id} table={t}/>)}</div></>
}
