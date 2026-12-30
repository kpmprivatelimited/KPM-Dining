"use client"
import {preview} from '../lib/preview'
import {useLanguage,LanguageProvider,LanguageSwitch} from './Language'
import React,{useState,useEffect,useRef} from 'react'
import {LayoutDashboard,Armchair,CalendarDays,ShoppingBag,ClipboardList,ChefHat,ReceiptText,QrCode,BookOpen,Salad,Coins,ChartColumn,Users,Wallet,CreditCard,Palette,Settings,Menu as Lines,X,ChevronDown,Store,Check,SlidersHorizontal,ShieldCheck,Plus,Utensils,Bell,Building2,Tablet,RefreshCcw,NotebookPen,CircleHelp,WifiOff,Clock3,ChevronRight,UserRoundCog,PanelsTopLeft} from 'lucide-react'
import {Entry,AccountDialog,Guide} from './Access'
import {canSee,permittedPages} from '../lib/permissions'
import {ctx,useRights,Btn,cls,useDining,Modal,Note,Go,Detail,Empty,Badge,initials,colors} from './ui'
import {day,active,openHotel,fmt} from '../lib/model'
import {Dashboard,Reports,Widgets} from './Home'
import {Tables,TableDialog,QRPage} from './Tables'
import {Orders,Kitchen,Compose,ServiceDialog} from './Service'
import {Menu,UsersPage,Setup,AdminDialog,Platform} from './Admin'
const groups=[
 ['Service',[['home','Dashboard',LayoutDashboard],['tables','Tables & bookings',Armchair],['orders','Food orders',ShoppingBag],['kitchen','Kitchen display',ChefHat],['billing','Billing',ReceiptText],['qr','Table QR codes',QrCode]]],
 ['Menu',[['menu','Food menu',BookOpen],['stock','Availability',Salad],['cost','Food costs',Coins]]],
 ['Management',[['reports','Sales reports',ChartColumn],['users','Staff & users',Users],['salary','Salaries',Wallet],['methods','Payment methods',CreditCard],['themes','Themes',Palette],['settings','Hotel settings',Settings]]]]
const titles=Object.fromEntries([...groups.flatMap(g=>g[1]),['new','New order'],['super','Super Admin']])
function SideBar({open,setOpen}){
 const loc=useLanguage(),tr=loc.t;

 const {h,nav,page,show}=useDining(),{sees,live}=useRights()
 return <>{open&&<div className="dimmer" onClick={()=>setOpen(false)}/>}<aside className={open?'open':''}>
 <button className="brand" onClick={()=>nav('home')}><img width="36" height="36" src="./favicon.svg" alt=""/><b>KPM <em>Dining</em></b></button>
 <nav>{groups.map(([label,items])=><div className="navGroup" key={label}><h3>{tr(label)}</h3>{items.filter(([key])=>sees(key)&&h.id&&openHotel(h)).map(([key,title,I])=><button key={key} className={page===key?'selected':''} onClick={()=>nav(key)}><I size={18}/>{tr(title)}{key==='orders'&&h.orders.some(active)&&<span className="count">{h.orders.filter(active).length}</span>}</button>)}</div>)}
 {sees('super')&&<div className="navGroup"><h3>{tr("Platform")}</h3><button className={page==='super'?'selected':''} onClick={()=>nav('super')}><ShieldCheck size={18}/>{tr("Super Admin")}</button></div>}</nav>
 <button className="sideFoot" onClick={()=>show('about')}><CircleHelp size={18}/> {tr(live?'Hotel guide':'Preview guide')}</button></aside></>
}
function Top({setOpen}){
 const loc=useLanguage(),tr=loc.t;

 const {h,show,page,nav}=useDining(),{live,role,allows}=useRights()
 const sup=page==='super',alerts=h.menu.filter(d=>d.qty<6).length+h.orders.filter(o=>o.status==='New').length
 return <div className="topbar"><button className="mobileNav" aria-label={tr("Menu")} onClick={()=>setOpen(true)}><Lines size={22}/></button>
 <button className="location" onClick={()=>show('switch')}><span className="storeIcon"><Store size={20}/></span>
 <span><b>{sup?'KPM Dining':loc.place(h)}</b><small>{sup?tr('Platform management'):loc.place(h,'city')}</small></span><ChevronDown size={15}/></button>
 <div className="spacer"/><button hidden={live} className="demoTag" title={tr('Use fictional details only.')} onClick={()=>show('about')}>{tr('Browser demo')}</button><LanguageSwitch/>
 {page==='home'&&allows('widgets')&&<Btn icon={SlidersHorizontal} kind="headerBtn" title={tr("Customise dashboard")} aria-label={tr("Customise dashboard")} onClick={()=>show('widgets')}/>}
 {!sup&&<button aria-label={tr("Notifications")} className="bell" onClick={()=>show('alerts')}><Bell size={20}/>{!!alerts&&<i/>}</button>}
 <button className="who" onClick={()=>show('role')}><span className="avatar">{sup?'KP':initials(h.memberName||h.owner)}</span><span><b>{sup?'KPM':loc.person(h.memberName||h.owner)}</b><small>{tr(live?role:sup?'Super Admin':'Hotel admin')}</small></span><ChevronDown size={15}/></button></div>
}
function DialogHost({mode,k}){
 const loc=useLanguage(),tr=loc.t;

 const {h,db,nav,show,switchHotel,page}=useDining(),{allows}=useRights()
 if(db.live&&mode==='role')return <AccountDialog/>
 if(db.live&&mode==='about')return <Guide/>
 if(['table','book','editTable','cancelBook','qr'].includes(mode))return <TableDialog mode={mode} k={k}/>
 if(['ticket','pay','cancelOrder'].includes(mode))return <ServiceDialog mode={mode} k={k}/>
 if(mode==='widgets')return <Widgets/>
 if(mode==='switch')return <Modal title="Switch hotel" desc={db.live?'Select a hotel.':'Preview a separate workspace and menu for each hotel.'}><div className="stack">{db.hotels.map(x=><button className="choice" key={x.id} disabled={!openHotel(x)} onClick={()=>switchHotel(x.id)}><span className="tile mint"><Building2 size={20}/></span><span className="flexOne"><b>{loc.place(x)}</b><small>{tr(x.type)} · {loc.place(x,'city')}</small></span>{!openHotel(x)?<Badge>Paused</Badge>:x.id===h.id&&page!=='super'?<Check/>:<ChevronRight size={18}/>}</button>)}{(!db.live||db.super)&&<Go to="super">Manage subscriptions</Go>}</div></Modal>
 if(mode==='role')return <Modal title="Preview workspace" desc="Switch roles to explore this browser demo."><div className="stack">{[[UserRoundCog,'Hotel admin','Daily service, staff and hotel settings','home'],[ChefHat,'Kitchen display','Receive and prepare orders','kitchen'],[Tablet,'Guest tablet','Choose a table QR and open its menu','qr'],[ShieldCheck,'Super Admin','Manage hotels and subscriptions','super']].map(([I,title,desc,link])=><button key={link} className="choice" onClick={()=>nav(link)}><span className="tile mint"><I size={20}/></span><span className="flexOne"><b>{tr(title)}</b><small>{tr(desc)}</small></span><ChevronRight size={18}/></button>)}<Go action={()=>show('about')}>About this preview</Go></div></Modal>
 if(mode==='about')return <Modal title="Browser demo guide" desc="KPM Dining · Interactive front-end design"><div className="stack">
 <Note>Use fictional details only. Sample data is stored in this browser. Switching roles does not create accounts.</Note>
 <div><b>{tr("Test an order")}</b><p>{tr("Open Table QR codes and select Open menu. Choose a dish, place the order, then check Kitchen display. Record a mock payment in Billing.")}</p></div>
 <div><b>{tr("Set up a hotel")}</b><p>{tr("Use Super Admin to add a hotel, then open it to set up tables, menu items, employees, payment methods and a theme. Figures use Indian rupees and Indian Standard Time.")}</p></div>
 <div><b>{tr("Try a hostel")}</b><p>{tr("Switch to Lotus Hostel. Select Room delivery in New order and enter a room number.")}</p></div>
 <small>{tr("Only demo orders are submitted. Payments, payroll and subscription charges are simulated.")}</small><Btn kind="primary" onClick={()=>nav('qr')}>Table QR codes</Btn></div></Modal>
 if(mode==='alerts')return <Modal title="Service alerts"><div className="stack">{h.orders.filter(o=>o.status==='New').map(o=><button key={o.id} className="choice" onClick={()=>show('ticket',o.id)}><ChefHat size={20}/> {tr('New order #{id}',{id:o.id})} · {loc.order(h,o)}</button>)}{h.menu.filter(d=>d.qty<6).map(d=><button key={d.id} className="choice" onClick={()=>allows('stock')?show('portions',d.id):nav('new')}><Salad size={18}/>{loc.food(d)} · {tr('{n} left',{n:d.qty})}</button>)}{!h.orders.some(o=>o.status==='New')&&!h.menu.some(d=>d.qty<6)&&<Empty>No new alerts</Empty>}</div></Modal>
 return <AdminDialog mode={mode} k={k}/>
}
function Content({page}){
 switch(page){
 case 'home':return <Dashboard/>
 case 'tables':return <Tables/>
 case 'orders':return <Orders/>
 case 'kitchen':return <Kitchen/>
 case 'billing':return <Orders billing/>
 case 'new':return <Compose/>
 case 'qr':return <QRPage/>
 case 'reports':return <Reports/>
 case 'super':return <Platform/>
 case 'menu':case 'cost':case 'stock':return <Menu page={page}/>
 case 'users':case 'salary':return <UsersPage salary={page==='salary'}/>
 default:return <Setup page={page}/>
 }
}
export default function Home(){return <LanguageProvider><Workspace/></LanguageProvider>}
function Workspace(){
 const loc=useLanguage(),tr=loc.t;

 const [db,setDB]=useState(null),[hid,setHotel]=useState(''),[route,setRoute]=useState({page:'home',params:{}}),[modal,dialog]=useState(null),[busy,wait]=useState(false),[error,err]=useState(''),[notice,tell]=useState(''),[offline,disconnect]=useState(false),[open,setOpen]=useState(false),[tick,setTick]=useState(0)
 const state=useRef({rev:0,url:'',ready:false,saving:false}),timer=useRef(null)
 const guest=!!route.params.guest
 const toast=msg=>{clearTimeout(timer.current);tell(msg);timer.current=setTimeout(()=>tell(''),2900)}
 const close=()=>{dialog(null);err('')}
 const show=(mode,k)=>{err('');dialog({mode,k})}
 function enter(page,params={}){
 if(!titles[page])page='home'
 close();setOpen(false);setRoute({page,params});window.scrollTo(0,0)
 }
 function nav(page,params={}){
 const query=new URLSearchParams(params)
 history.pushState(null,'','#'+page+(query.size?'?'+query:''))
 enter(page,params)
 }
 function switchHotel(id){
 const s=state.current
 try{localStorage.setItem(s.live?'dining:work-hotel':'dining:hotel',id)}catch{}
 setHotel(id);nav('home')
 if(s.live){s.selected=id;s.date='';refresh(true)}
 }
 function selectDate(date){
 const s=state.current
 if(!s.live||s.date===date)return
 s.date=date||day();refresh(true)
 }
 function requestURL(){
 const s=state.current,u=new URL(s.url,window.location.origin)
 if(s.selected)u.searchParams.set('selected',s.selected)
 if(s.date)u.searchParams.set('date',s.date)
 return u
 }
 function headers(){
 const s=state.current
 return {...(s.receiptKey?{'X-Dining-Receipt':s.receiptKey}:{}),...(s.key?{'X-Dining-Table':s.key}:{})}
 }
 function accept(data){
 let s=state.current
 if(data.live&&data.reload){window.location.reload();return}
 if(data.live&&data.auth){s.auth=data.auth;s.rev=0;close();setDB(data);return}
 s.auth=null
 if((data.live||data.revision>=s.rev)&&!data.same){
 if(data.live&&data.selected){s.selected=data.selected;setHotel(data.selected)}
 s.rev=data.revision;s.day=data.day
 setDB(data)
 }
 }
 async function refresh(force=false){
 const s=state.current
 if(s.saving||!s.ready)return
 try{
 const query=requestURL(),seq=s.seq=(s.seq||0)+1
 if(!force&&s.rev)query.searchParams.set('rev',s.rev)
 const r=await preview(query,{cache:'no-store',headers:headers()})
 if(!r.ok&&!s.live)throw Error()
 let data=await r.json()
 if(!s.saving&&seq===s.seq){
 if(data.same&&s.day!==data.day)return refresh(true)
 accept(data);disconnect(false);setTick(t=>t+1)
 }
 }catch{disconnect(true)}
 }
 useEffect(()=>{
 const q=new URLSearchParams(location.search),s=state.current
 if(!q.has("table")&&q.get("demo")!=="1"){setDB({live:true,auth:"public"});return}
 function loadLocation(){
 if(q.has('table')){setHotel(q.get('hotel'));enter('new',{table:q.get('table'),guest:true});return}
 const [key,a]=location.hash.slice(1).split('?'),params=Object.fromEntries(new URLSearchParams(a));if(params.order)params.order=+params.order
 delete params.guest
 enter(key||'home',params)
 }
 s.live=false
 s.key=s.live&&q.has('table')?new URLSearchParams(location.hash.slice(1)).get('access'):null
 s.url=(s.live?'/api/operations':'/api/state')+(q.has('table')?location.search:'')
 s.ready=true
 if(!q.has('table'))try{
 const selected=localStorage.getItem(s.live?'dining:work-hotel':'dining:hotel')||''
 if(s.live)s.selected=selected
 setHotel(selected)
 }catch{}
 loadLocation();refresh(true)
 const poll=()=>{if(!document.hidden&&s.auth!=='signin')refresh()}
 const id=setInterval(poll,12000)
 window.addEventListener('hashchange',loadLocation)
 document.addEventListener('visibilitychange',poll)
 return ()=>{clearInterval(id);window.removeEventListener('hashchange',loadLocation);document.removeEventListener('visibilitychange',poll)}
 },[])
 const firstHotel=db?.live&&db.super&&!db.hotels?.length
 const h=db?.hotels?.find(x=>x.id===hid)||db?.hotels?.[0]||(firstHotel?{id:'',role:'Super Admin',memberName:'KPM',theme:0,background:true,menu:[],users:[],tables:[],orders:[],bookings:[]}:null)
 async function save(action,p,notice){
 const s=state.current;if(s.saving)return
 s.saving=true;wait(true);err('')
 let conflict=false
 try{
 s.seq=(s.seq||0)+1
 const target=action==='hotel'?db.hotels.find(x=>x.id===p.id):h
 const res=await preview(requestURL(),{method:'POST',headers:{'Content-Type':'application/json',...headers()},body:JSON.stringify({action,p,revision:db.revision,version:target?.revision,hid:h.id})})
 const data=await res.json()
 if(!res.ok||data.error){conflict=res.status===409;err(data.error||'Unable to save.');return}
 if(data.receiptKey)s.receiptKey=data.receiptKey
 accept(data);disconnect(false);close();toast(notice||'Updated');return data
 }catch{err('Connection interrupted. Check the latest state before trying again.');conflict=true}
 finally{wait(false);s.saving=false;if(conflict)refresh(true)}
 }
 if(db?.auth)return <Entry db={db} refresh={()=>refresh(true)}/>
 if(!h)return <div className="loading app"><img width={50} src="./favicon.svg" alt=""/><h2>KPM Dining</h2><LanguageSwitch/>{offline||db?.error?<><p>{loc.message(db?.error||'The preview is temporarily unavailable.')}</p><Btn onClick={()=>refresh(true)}>Try again</Btn></>:<p>{tr("Opening dining workspace…")}</p>}</div>
 const role=db.live?h.role:'Super Admin'
 const page=!guest&&!openHotel(h)?'super':guest?'new':canSee(role,route.page)?route.page:permittedPages[role][0]
 const value={h,db,selectDate,page,params:route.params,guest,busy,save,nav,show,close,switchHotel,toast,error}
 return <ctx.Provider value={value}><div className={cls('app',guest&&'guest')} style={colors(h)}>
 {!guest&&<><SideBar open={open} setOpen={setOpen}/><Top setOpen={setOpen}/></>}
 {guest&&<div className="guestTools noPrint"><span><img src="./favicon.svg" width="27" height="27" alt=""/> KPM Dining</span><LanguageSwitch/></div>}
 <main key={h.id+page+JSON.stringify(route.params)}>
 {offline&&<Note>Connection lost. Reconnecting to the last saved workspace…</Note>}
 <Content page={page}/>
 {!guest&&<footer>{db.live?'KPM Dining':tr("Browser demo · Use fictional data only")} <span>{tr("INR · India Standard Time")}</span></footer>}
 </main>
 {modal&&<DialogHost key={modal.mode+JSON.stringify(modal.k)} {...modal}/>}
 {!guest&&!firstHotel&&openHotel(h)&&<div className="bottomBar">{[['home','Home',LayoutDashboard],['tables','Tables',Armchair],['new','Order',Plus],['kitchen','Kitchen',ChefHat],['billing','Billing',ReceiptText]].filter(([p])=>canSee(role,p)).map(([p,text,I])=><button key={p} className={cls('mobileLink',page===p&&'selected',p==='new'&&'plus')} onClick={()=>nav(p)}><I size={20}/>{tr(text)}</button>)}</div>}
 {((error&&!modal)||notice)&&<div role="status" onClick={()=>{err('');tell('')}} className={cls('toast',error&&!modal&&'bad')}>{loc.message(!modal&&error||notice,h)}</div>}
 </div></ctx.Provider>
}
