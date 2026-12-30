"use client"
import {useLanguage} from './Language'
import React,{useState} from 'react'
import {Plus,Download,Printer,Wallet,IndianRupee,UserPlus,Users,Palette,CalendarDays,Clock,Building2,Settings2,Check,Pencil,Trash2,ChefHat,TriangleAlert,Store,Contact,ScanLine,Salad,Coins,Utensils,CalendarCheck,ShieldCheck,ReceiptText} from 'lucide-react'
import {useDining,useRights,Btn,Go,Panel,Grid,Empty,Sel,Opts,Title,Badge,Detail,Tabs,Field,Modal,Note,SearchBox,Stats,MoneyInput,Footer,Editor,Checkbox,Toggle,colors,cls,initials,vals} from './ui'
import {day,clock,fmt,round,money,methods,roles,themes,categories,net,payroll,plans,openHotel,addDays} from '../lib/model'
import {MethodIcon,DishIcon,Diet,available} from './Service'
import {bothDishNames,matches,dishes,locale} from '../lib/i18n'
const tamil=locale('ta')
export function Menu({page}){
 const loc=useLanguage(),tr=loc.t,{live,allows}=useRights();

 let {h,show,nav,save,busy}=useDining()
 let [query,set]=useState(''),[cat,setCat]=useState('All categories'),[state,choose]=useState('All')
 const isStock=page==='stock',cost=page==='cost'
 const stateOf=d=>!d.available?'Paused':!d.qty?'Sold out':d.qty<6?'Low':'Available'
 const list=h.menu.filter(d=>matches(bothDishNames(d),query)&&(cat==='All categories'||cat===d.category)&&(state==='All'||state===stateOf(d)))
 const av=h.menu.filter(available)
 return <><Title name={isStock?'Availability':cost?'Food costs':'Food menu'} desc={isStock?'Set portions and pause dishes across counter and QR ordering.':cost?'Set a cost and selling price per portion. Margin excludes tax and overheads.':'Edit dishes and prices for this hotel.'}>{allows('dish')&&<><Btn onClick={()=>nav(isStock?'menu':'stock')}>{isStock?'Food menu':'Availability'}</Btn><Btn kind="primary" icon={Plus} onClick={()=>show('dish')}>Add dish</Btn></>}</Title>
 {cost?<Stats items={[['Menu items',h.menu.length,Utensils],['Portions in stock',h.menu.reduce((s,d)=>s+d.qty,0),Salad,null,'orange'],['Stock at cost',money(h.menu.reduce((s,d)=>s+d.qty*d.cost,0)),IndianRupee,null,'purple']]} />:
 <Stats items={[['Available dishes',av.length,ChefHat],['Low portions',av.filter(d=>d.qty<6).length,TriangleAlert,null,'amber'],['Unavailable',h.menu.length-av.length,Utensils,null,'orange']]}/>}
 <div className="toolbar"><SearchBox value={query} update={set} placeholder="Find a dish"/><div className="actions"><Sel value={cat} onChange={e=>setCat(e.target.value)} aria-label={tr("Category")}><Opts items={['All categories',...categories]}/></Sel><Sel value={state} onChange={e=>choose(e.target.value)} aria-label={tr("Availability")}><Opts items={['All','Available','Low','Sold out','Paused']}/></Sel></div></div>
 <Panel><Grid cols={cost?['Dish','Cost','Price','Profit','Margin','Action']:isStock?['Dish','Portions','Status','Offered','Action']:['Dish','Price','Portions','Status','Actions']} empty="No dishes in this view. Add a dish or change the filters." rows={list.map(d=>{
 let dname=<div className="inline"><DishIcon d={d}/><div><b>{loc.food(d)}</b><small><Diet veg={d.veg}/> {tr(d.category)}</small></div></div>
 let edit=<Btn icon={Pencil} onClick={()=>show('dish',d.id)}>Edit</Btn>
 if(cost)return [dname,money(d.cost),money(d.price),money(round(d.price-d.cost)),<Badge color={d.cost>d.price?'red':'mint'}>{round((d.price-d.cost)/d.price*100)}%</Badge>,edit]
 if(isStock)return [dname,d.qty,<Badge>{stateOf(d)}</Badge>,<Toggle label={tr('Offer {dish}',{dish:loc.food(d)})} on={d.available} disabled={busy} onChange={v=>save('stock',{id:d.id,available:v},v?'Dish enabled':'Dish paused')}/>,<Btn onClick={()=>show('portions',d.id)}>Set portions</Btn>]
 return [dname,money(d.price),d.qty,<Badge>{stateOf(d)}</Badge>,<div className="actions">{edit}<Btn icon={Trash2} aria-label={tr('Remove {dish}',{dish:loc.food(d)})} onClick={()=>show('remove',d.id)}/></div>]
 })}/></Panel></>
}
export function UsersPage({salary}){
 const loc=useLanguage(),tr=loc.t,{live,allows}=useRights();

 const {h,show,nav}=useDining()
 const [month,set]=useState(day().slice(0,7)),[query,search]=useState('')
 let arr=payroll(h,month),paid=arr.filter(s=>s.paid),sum=a=>a.reduce((s,x)=>s+net(x),0)
 return <><Title name={salary?'Salary management':'Staff & users'} desc={salary?'Review payroll, allowances and deductions by month.':'Manage staff profiles and their assigned roles.'}>
 {salary?<><input type="month" value={month} aria-label={tr("Salary month")} onChange={e=>set(e.target.value||day().slice(0,7))}/><Btn icon={Printer} onClick={()=>window.print()}>Print payroll</Btn></>:<><Btn onClick={()=>nav('salary')}>Salaries</Btn><Btn icon={UserPlus} kind="primary" onClick={()=>show('user')}>Add user</Btn></>}</Title>
 {salary?<Stats items={[['Monthly payroll',money(sum(arr)),Wallet],['Recorded paid',money(sum(paid)),IndianRupee,null,'blue'],['Balance',money(round(sum(arr)-sum(paid))),Coins,null,'orange']]}/>:<Note>{live?'Enter each employee’s staff code to give them access. A blank code keeps the profile for payroll only.':'These profiles illustrate hotel roles. They do not create sign-in accounts. Use fictional details only.'}</Note>}
 <div className="toolbar"><SearchBox value={query} update={search} placeholder="Find staff"/>{salary&&<small>{tr(live?'Payroll records · No transfers':'Sample payroll · No transfers')}</small>}</div>
 <Panel><Grid cols={salary?['Employee','Base pay','Bonus','Deductions','Net pay','Status','Action']:['Employee','Role','Monthly pay','Status','Action']} rows={h.users.filter(u=>matches(u.name+' '+tamil.person(u.name),query)&&(!salary||arr.some(s=>s.uid===u.id))).map(u=>{
 let x=arr.find(s=>s.uid===u.id)
 let name=<div className="inline"><span className="avatar">{initials(u.name)}</span><div><b>{loc.person(u.name)}</b><small>{salary?tr(u.role):[u.phone,live&&tr(u.code?'Account linked':'No account')].filter(Boolean).join(' · ')}</small></div></div>
 if(salary)return [name,money(x.base),money(x.bonus),money(x.deductions),<b>{money(net(x))}</b>,<Badge>{x.paid?'Paid':'Unpaid'}</Badge>,<Btn onClick={()=>show('payroll',{id:u.id,month})}>{x.paid?'Payslip':'Review'}</Btn>]
 return [name,tr(u.role),money(u.salary),<Badge>{u.active?'Active':'Inactive'}</Badge>,<Btn icon={Pencil} onClick={()=>show('user',u.id)}>Edit</Btn>]
 })}/></Panel></>
}
export function Setup({page}){
 const loc=useLanguage(),tr=loc.t,{live,allows}=useRights();

 const {h,save,busy,show,nav}=useDining()
 const [t,select]=useState(h.theme),[bg,setBg]=useState(h.background),[list,change]=useState(h.methods)
 if(page==='themes')return <><Title name="Dining themes" desc="Apply a food illustration and colour palette to the dashboard and tablet menu."><Btn kind="primary" onClick={()=>save('theme',{theme:t,background:bg},'Theme applied')} disabled={busy}>Apply theme</Btn></Title>
 <div className="scene hero" style={colors(h,t,'',bg)}><div className="heroText"><div className="heroMeta">{tr(themes[t])} · {tr('Preview')}</div><h1>{loc.place(h)}</h1><span>{tr("Table service & digital menu")}</span></div></div>
 <div className="themeGrid">{themes.map((name,i)=><button key={name} className={cls('panel theme',i===t&&'chosen')} style={colors(h,i,'',true)} onClick={()=>select(i)}><div className="scene"/><div className="toolbar"><b>{tr(name)}</b>{i===t&&<Check size={19}/>}</div></button>)}</div>
 <Panel cl="setting"><div><b>{tr("Food background")}</b><small>{tr("Turn off the illustration to use a simple colour background.")}</small></div><Toggle on={bg} label="Food background" onChange={setBg}/></Panel></>
 if(page==='methods')return <><Title name="Payment methods" desc="Choose which payment options appear at this hotel’s counter."><Btn kind="primary" disabled={busy||!list.length} onClick={()=>save('methods',{methods:list},'Payment methods saved')}>Save methods</Btn></Title>
 <Panel title="Available at checkout">{methods.map((m,i)=>{const I=MethodIcon[m];return <div className="setting" key={m}><span className="tile mint"><I size={23}/></span><div className="flexOne"><b>{loc.method(m)}</b><small>{tr(['Cash received and change due','Manual confirmation and optional transaction reference','Terminal confirmation and optional receipt reference'][i])}</small></div><Toggle on={list.includes(m)} label={loc.method(m)} onChange={v=>change(v?[...list,m]:list.filter(x=>x!==m))}/></div>})}</Panel>
 <Note>{list.length?live?'Record payments after collecting them separately.':'The preview records sample settlements only. Payment providers and card readers are not connected.':'Keep at least one payment method enabled.'}</Note></>
 return <><Title name="Hotel settings" desc="Edit this location’s ordering rules and receipt details."><Btn icon={Palette} onClick={()=>nav('themes')}>Themes</Btn></Title>
 <div className="dashGrid"><Panel title="Business details"><form className="panelBody stack" onSubmit={e=>{e.preventDefault();save('profile',vals(e.currentTarget),'Hotel settings saved')}}>
 <div className="fields"><Field name="name" label="Hotel name" required defaultValue={h.name} maxLength={44}/><Field label="Business type"><Sel name="type" defaultValue={h.type}><Opts items={['Restaurant','Hotel','Hostel']}/></Sel></Field>
 <Field name="city" label="City" required defaultValue={h.city} maxLength={40}/><Field name="tax" label={live?'Tax (%)':'Sample tax (%)'} defaultValue={h.tax} required type="number" step=".01" min="0" max="100"/>
 <Field name="address" label="Receipt address" required wide defaultValue={h.address} maxLength={140}/><Field name="footer" label="Receipt message" wide defaultValue={h.footer} maxLength={120}/>
 <details className="wide localeFields"><summary>{tr("Tamil details (optional)")}</summary><small>{tr("Use these on the QR menu and receipts. Blank fields use the main details.")}</small>
 <div className="fields"><Field name="nameTa" lang="ta" label="Tamil name (optional)" maxLength={72} defaultValue={h.nameTa}/><Field name="cityTa" lang="ta" label="Tamil city (optional)" maxLength={64} defaultValue={h.cityTa}/>
 <Field wide name="addressTa" lang="ta" label="Tamil receipt address (optional)" maxLength={240} defaultValue={h.addressTa}/><Field wide name="footerTa" lang="ta" label="Tamil receipt message (optional)" maxLength={220} defaultValue={h.footerTa}/></div></details>
 <Checkbox name="service" label="Accept food orders" defaultChecked={h.service}/><Checkbox name="qr" label="Enable QR menu" defaultChecked={h.qr}/></div>
 <Btn kind="primary" type="submit" disabled={busy}>Save changes</Btn></form></Panel>
 <div className="stack"><Panel title="Subscription"><div className="panelBody"><Detail value={tr(h.plan)}>Plan</Detail><Detail value={loc.date(h.until,true)}>Valid through</Detail><small>{tr("Only Super Admin can update subscriptions.")}</small></div></Panel>
 <Panel title="Setup checklist"><div className="panelBody stack">{[['Dining tables','tables',h.tables.filter(t=>t.enabled).length],['Menu items','menu',h.menu.length],['Staff profiles','users',h.users.length],['Payment options','methods',h.methods.length],['Table QR menu','qr',h.qr?'On':'Off']].map(([n,v,x])=><Detail key={v} value={tr(x||'Set up')}><Go to={v}>{n}</Go></Detail>)}</div></Panel></div></div></>
}
export function AdminDialog({mode,k}){
 const loc=useLanguage(),tr=loc.t,{live,allows}=useRights();

 let {h,save,db}=useDining()
 let d=h.menu.find(d=>d.id===k),u=h.users.find(x=>x.id===(k?.id||k)),hotel=db.hotels.find(x=>x.id===k)
 const [price,pSet]=useState(d?.price||''),[cost,cSet]=useState(d?.cost??'')
 if(mode==='dish')return <Editor title={d?'Edit dish':'Add dish'} action="dish" notice={d?'Dish updated':'Dish added'} extra={{id:k}} submit={d?'Save dish':'Add dish'}>
 <Field wide label="Dish name" name="name" defaultValue={d?.name} required maxLength={48}/><Field wide name="nameTa" lang="ta" label="Tamil dish name (optional)" maxLength={72} defaultValue={d?.nameTa} placeholder={Object.hasOwn(dishes,d?.name)?dishes[d.name]:''}/><Field label="Category"><Sel name="category" defaultValue={d?.category}><Opts items={categories}/></Sel></Field>
 <Field label="Portions available" type="number" name="qty" min={0} max={99999} required defaultValue={d?.qty??20}/>
 <MoneyInput label="Cost per portion" name="cost" value={cost} onChange={e=>cSet(e.target.value)}/><MoneyInput label="Selling price" name="price" min={.01} value={price} onChange={e=>pSet(e.target.value)}/>
 <div className="wide softbox"><Detail value={money(round(price-cost))}>Gross profit per portion</Detail><Detail value={price>0?round((price-cost)*100/price)+'%':'—'}>Margin</Detail></div>
 <Checkbox name="veg" label="Vegetarian" defaultChecked={d?.veg??true}/><Checkbox name="available" label="Offer on menu" defaultChecked={d?.available??true}/></Editor>
 if(mode==='remove')return <Editor title={tr('Remove {dish}?',{dish:loc.food(d)})} action="remove" extra={{id:k}} submit="Remove dish" notice="Dish removed"><p className="wide">{tr("This removes the dish from the menu. Existing tickets and receipts keep their original prices and quantities.")}</p></Editor>
 if(mode==='portions')return <Editor title={loc.food(d)} desc="Use zero to mark a dish as sold out." action="stock" extra={{id:k}} notice="Portions updated"><Field wide label="Available portions" name="qty" type="number" min={0} max={99999} defaultValue={d?.qty} required/></Editor>
 if(mode==='user')return <Editor title={u?'Edit staff profile':'Add staff profile'} action="user" extra={{id:k}} notice="Staff saved">
 <Field name="name" label="Full name" maxLength={44} defaultValue={u?.name} required/><Field name="phone" type="tel" label={live?'Phone (optional)':'Demo phone (optional)'} maxLength={20} defaultValue={u?.phone}/>
 {live&&<Field name="code" label="Staff code" hint="Copy the staff code from the employee’s signed-in screen." defaultValue={u?.code} maxLength={30} autoComplete="off" wide/>}
 <Field label="Role"><Sel name="role"  defaultValue={u?.role||'Waiter'}><Opts items={roles}/></Sel></Field><MoneyInput label="Monthly salary" name="salary" defaultValue={u?.salary??0}/><Checkbox name="active" label="Active profile" defaultChecked={u?.active??true}/></Editor>
 if(mode==='payroll')return <SalaryEdit user={u} month={k.month}/>
 if(mode==='hotel')return <Editor title={hotel?'Manage subscription':'Add hotel'} desc={live?'Super Admin':'Super Admin · Sample licensing'} action="hotel" extra={{id:k}} notice="Hotel saved" submit={hotel?'Save subscription':'Create hotel'}>
 <Field label="Business name" name="name" defaultValue={hotel?.name} required maxLength={44}/><Field label="Type"><Sel name="type" defaultValue={hotel?.type||'Hotel'}><Opts items={['Restaurant','Hotel','Hostel']}/></Sel></Field>
 <Field label="Hotel admin" name="owner" defaultValue={hotel?.owner} required maxLength={45}/><Field label="City" name="city" defaultValue={hotel?.city} required maxLength={40}/>
 <Field name="nameTa" lang="ta" label="Tamil name (optional)" maxLength={72} defaultValue={hotel?.nameTa}/><Field name="cityTa" lang="ta" label="Tamil city (optional)" maxLength={64} defaultValue={hotel?.cityTa}/>
  {live&&<Field wide name="code" label="Hotel admin staff code" maxLength={30} hint="Leave blank to manage the hotel as Super Admin until you assign an account." defaultValue={hotel?.users.find(x=>x.role==='Hotel admin'&&x.active&&x.name===hotel.owner)?.code} autoComplete="off"/>}
 <Field label="Subscription"><Sel name="plan"  defaultValue={hotel?.plan}><Opts items={plans}/></Sel></Field><Field label="Valid through" name="until" type="date" defaultValue={hotel?.until||addDays(day(),30)} required/>
 {hotel?<div className="wide"><Checkbox name="enabled" label="Subscription enabled" help={live?'Pause to block staff access and table orders.':'Pause to block new service and table links in this demo.'} defaultChecked={hotel.enabled}/></div>:<Field name="count" type="number" min={1} max={100} defaultValue={8} label="Initial table count" required/>}
 </Editor>
 return null
}
function SalaryEdit({user:u,month}){
 const loc=useLanguage(),tr=loc.t,{live,allows}=useRights();

 const {h,busy,save}=useDining()
 const s=payroll(h,month).find(s=>s.uid===u.id)
 const [v,set]=useState(s)
 if(!v)return null
 const keys={base:'Base pay',bonus:'Bonus',deductions:'Deductions'}
 if(s?.paid)return <Modal title="Payslip" clsName="printable"><div className="stack"><h2>{loc.place(h)}</h2><b>{loc.person(u.name)} · {loc.month(month)}</b>{Object.keys(keys).map(key=><Detail key={key} value={money(s[key])}>{keys[key]}</Detail>)}<Detail value={money(net(s))}>Net paid</Detail><small>{tr(live?'Payslip':'Demo')} · {loc.method(s.method)} · {loc.date(day(s.paid),true)}</small><Btn icon={Printer} onClick={()=>window.print()}>Print payslip</Btn></div></Modal>
 const total=round(+v.base + +v.bonus - +v.deductions)
 return <Modal title={loc.person(u.name)+' · '+loc.month(month)} desc={live?'Record salary after paying the employee separately.':'Payroll preview. Marking paid does not transfer money.'}><form className="stack" onSubmit={e=>{e.preventDefault();const paid=e.nativeEvent.submitter?.value==='paid';const confirmed=live&&paid?window.confirm(tr('Have you already paid this salary?')):true;if(!confirmed)return;save('salary',{...vals(e.currentTarget),id:u.id,month,paid,confirmed},paid?'Pay recorded':'Payroll updated')}}>
 {Object.keys(keys).map(key=><MoneyInput key={key} label={keys[key]} name={key} value={v[key]} onChange={e=>set({...v,[key]:e.target.value})}/>)}<Detail value={money(total)}>Net salary</Detail><Field label="Payout method"><Sel name="method"><Opts items={['Bank transfer','UPI','Cash']}/></Sel></Field><div className="actions"><Btn type="submit" disabled={busy||total<0}>Save draft</Btn><Btn kind="primary" type="submit" value="paid" disabled={busy||total<0}>Mark paid</Btn></div></form></Modal>
}
export function Platform(){
 const loc=useLanguage(),tr=loc.t,{live,allows}=useRights();

 let {db,show,switchHotel}=useDining()
 const [query,set]=useState('')
 const hs=db.hotels,list=hs.filter(h=>matches([h.name,h.city,h.owner,tamil.place(h),tamil.place(h,'city'),tamil.person(h.owner)].join(' '),query))
 if(live&&!hs.length)return <><header className="hero scene setupIntro"><div className="heroText"><div className="heroMeta"><ShieldCheck size={19}/>{tr('Super Admin')}</div><h1>{tr('Set up your first hotel')}</h1><Btn kind="primary" icon={Plus} onClick={()=>show('hotel')}>Add hotel</Btn></div></header>
 <Panel title="Setup checklist"><div className="panelBody stack">{['Create your hotel and set the subscription dates.','Add dishes, prices, availability and staff codes.','Choose payment methods and print table QR codes.'].map((x,i)=><div className="inline" key={x}><span className="tile mint">{i+1}</span>{tr(x)}</div>)}</div></Panel></>
 return <><Title name="Hotel subscriptions"  desc="Super Admin · Manage the plan, renewal date and access for each location."><Btn icon={Plus} kind="primary" onClick={()=>show('hotel')}>Add hotel</Btn></Title>
 <Stats items={[['Total hotels',hs.length,Building2],['Active',hs.filter(openHotel).length,CalendarCheck,null,'blue'],['Due within 7 days',hs.filter(h=>openHotel(h)&&h.until<=addDays(day(),7)).length,Clock,null,'amber']]}/>
 <div className="toolbar"><SearchBox value={query} update={set} placeholder="Hotel, city or admin"/></div>
 <Panel><Grid cols={['Hotel','Hotel admin','Plan','Valid through','Status','Actions']} rows={list.map(x=>[<><b>{loc.place(x)}</b><small>{tr(x.type)} · {loc.place(x,'city')}</small></>,loc.person(x.owner),tr(x.plan),loc.date(x.until,true),<Badge>{x.enabled?openHotel(x)?'Active':'Expired':'Paused'}</Badge>,<div className="actions"><Btn onClick={()=>show('hotel',x.id)}>Manage</Btn><Btn kind="tint" disabled={!openHotel(x)} onClick={()=>switchHotel(x.id)}>Open hotel</Btn></div>])}/></Panel>
 <Note>{live?'Plans control access. Collect subscription fees separately.':'Plans are design examples. Each hotel has its own menu, team, tables and bills. An expired or paused plan closes QR ordering and the hotel workspace. No subscription fees are charged.'}</Note>
 </>
}
