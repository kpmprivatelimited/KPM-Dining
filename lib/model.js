export const day = (time=Date.now()) => new Date(+time+19800000).toISOString().slice(0,10)
export const clock = (time=Date.now()) => new Date(+time+19800000).toISOString().slice(11,16)
export const money = n => '₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:2})
export const fmt = (d,year=false)=> new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:year?'numeric':undefined,timeZone:'UTC'})
export const addDays=(d,n)=>day(Date.parse(d+'T00:00:00+05:30')+n*86400000)
export const id = ()=>crypto.randomUUID().slice(0,12)
export const round=n=>Math.round(n*100)/100
export const amount = o=>round(o.lines.reduce((a,l)=>a+l.price*l.qty,0))
export const taxes = (o,off=0)=>round((amount(o)-off)*(o.tax||0)/100)
export const due=(o,off=0)=>round(amount(o)-off+taxes(o,off))
export const active=o=>!['Paid','Cancelled'].includes(o.status)
export const current = (h,t)=>h.orders.find(o=>o.table===t&&active(o))
export const findTable=(h,t)=>h.tables.find(x=>x.id===t)
export const openHotel=h=>h.enabled && h.until>=day()
export const nextStatus={'New':'Preparing','Preparing':'Ready','Ready':'Served'}
export const roles=['Hotel admin','Manager','Cashier','Waiter','Kitchen']
export const methods=['Cash','UPI','Card']
export const categories=['Breakfast','Rice & meals','Breads','Mains','Snacks','Drinks','Desserts']
export const plans=['Trial','Essential','Professional','Enterprise']
export const themes=['Spice garden','Mango grove','Coastal blue','Coffee house']
export const defaultWidgets=['Summary','Table view','Live orders','Revenue','Top dishes']
export const startOf=b=>Date.parse(b.date+'T'+b.time+':00+05:30')
export const reservation=(h,t)=>h.bookings.filter(b=>b.table===t&&b.state==='Booked'&&startOf(b)<Date.now()+60*60000&&startOf(b)+b.duration*60000>Date.now()).sort((a,b)=>startOf(a)-startOf(b))[0]
export const seats=(h,t)=>h.bookings.find(b=>b.table===t&&b.state==='Seated')
export const statusOf=(h,t)=>current(h,t)||seats(h,t)?'Occupied':reservation(h,t)?'Reserved':'Available'
export const label=(h,o)=>o.table?(findTable(h,o.table)?.name||o.label):o.label
export const net = s=>round(s.base+s.bonus-s.deductions)
export const payroll=(h,month)=>h.users.map(u=>h.salaries.find(s=>s.uid===u.id&&s.month===month)||{uid:u.id,month,base:u.salary,bonus:0,deductions:0}).filter(s=>s.paid||h.users.find(u=>u.id===s.uid)?.active)
const catalogue=[
['Masala dosa',0,95,32,40],['Ghee podi idli',0,80,24,28],['Medu vada',4,60,18,36],['Chicken biryani',1,245,102,24,1],['Veg meals',1,160,60,32],['Paneer butter masala',3,220,92,20],['Butter naan',2,55,16,48],['Mushroom biryani',1,180,68,16],['Filter coffee',5,45,14,55],['Fresh lime soda',5,65,18,46],['Rose milk',5,75,25,18],['Gulab jamun',6,70,24,14],['Chettinad chicken',3,260,110,8,1],['Kothu parotta',2,140,53,12,1],['Onion pakoda',4,85,30,0],['Curd rice',1,95,27,4],['Pongal',0,90,27,16],['Rava kesari',6,60,17,6]]
const staff=[['Arun Kumar',0,48000],['Meera Devi',1,32000],['Kavya S',2,22000],['Ravi P',3,18500],['Selvi R',4,28500],['Bala M',3,18000]]
const table=(i)=>({name:'T'+String(i+1).padStart(2,'0'),id:'t'+(i+1),zone:i<8?'Main hall':'Terrace',capacity:[4,2,4,6][i%4],enabled:true})
const line=(d,q)=>({id:d.id,name:d.name,...(d.nameTa?{nameTa:d.nameTa}:{}),price:d.price,cost:d.cost,qty:q})
export function newHotel(name,type,city,owner,plan,until,count=8){
return {id:id(),name,type,city,owner,plan,until,enabled:true,theme:0,background:true,accent:'',widgets:[...defaultWidgets],tax:0,service:true,qr:true,methods:[...methods],menu:[],orders:[],bookings:[],salaries:[],users:[{id:id(),name:owner,role:roles[0],salary:0,active:true}],tables:Array.from({length:count},(_,i)=>table(i)),next:1001,footer:'Thank you for dining with us!',address:city}
}
export function seed(){
 const nu=Date.now(),today=day()
 const hs=['Annapoorna','Marina Hotel','Lotus Hostel'].map((n,i)=>{
 let h=newHotel(n,['Restaurant','Hotel','Hostel'][i],['Uthangarai','Chennai','Hosur'][i],['Arun Kumar','Vishal S','Anita K'][i],['Professional','Essential','Trial'][i],addDays(today,[84,33,6][i]),i?8:12)
 h.id=['garden','marina','lotus'][i];h.theme=i?i+1:0
 h.menu=catalogue.map(([name,c,price,cost,qty,nv],j)=>({name,id:'d'+j,category:categories[c],price,cost,qty,veg:!nv,available:true}))
 h.users=staff.slice(0,i?4:6).map(([name,r,salary],j)=>({id:'u'+j,name:j===0?h.owner:name,role:roles[r],salary,active:true}))
 h.salaries=h.users.slice(1,3).map(u=>({uid:u.id,month:today.slice(0,7),base:u.salary,bonus:500,deductions:0,method:'UPI',paid:nu}))
 let no=1134
 for(let k=13;k>=0;k--){
 const count=[24,35,31,45,38,53,50,36,49,41,51,47,65,58][13-k]-(i?15:0)
 for(let j=0;j<count;j++){
 const tm=Date.parse(addDays(today,-k)+'T08:00:00+05:30')+j*720000
 const pt=k?tm:nu-Math.floor((count-j)*Math.min(740000,(nu-Date.parse(today+'T00:00:00+05:30'))/(count+1)))
 const t=table(j%8)
 h.orders.unshift({id:++no,created:pt-300000,paid:pt,status:'Paid',table:t.id,label:t.name,origin:'Counter',lines:[line(h.menu[(j*3+k)%8],1+j%3),line(h.menu[8+(j+k)%4],1+j%2)],tax:0,discount:0,method:methods[(j+k)%3]})
 }}
 const live=[[1,3,2,9,'Served'],[6,0,2,8,'Ready'],[2,5,1,6,'Preparing'],[8,7,2,10,'Preparing'],[4,4,2,9,'New']]
 live.slice(0,i?3:5).forEach(([tn,d,q,m,status],j)=>{let t=table(tn-1);h.orders.unshift({id:++no,created:nu-(35-j*8)*60000,table:t.id,label:t.name,lines:[line(h.menu[d],q),line(h.menu[m],m===6?3:2)],status,tax:0,origin:j%2?'Table QR':'Counter',notes:j===2?'Less spicy, please.':''})})
 h.next=no+1
 h.bookings=[['Priya',3,30],['Aravind',7,45],['Manoj',5,180],['Nila',2,1440]].map(([guest,t,min],ix)=>({id:'b'+ix,guest,table:'t'+t,date:day(nu+min*60000),time:clock(nu+min*60000),duration:90,party:2,phone:'',state:'Booked'}))
 return h})
 return {hotels:hs}
}
function assert(v,msg){if(!v)throw Error(msg)}
function str(s,len=80,required=true){assert(typeof s==='string'&&s.trim().length<=len&&(!required||s.trim()),'Check the text fields and try again.');return s.trim()}
function num(v,min=0,max=10000000,integer=false){assert(v!==''&&v!=null&&Number.isFinite(+v)&&+v>=min&&+v<=max&&(!integer||Number.isInteger(+v)),'Enter a valid number from '+min+' to '+max+'.');return round(+v)}
function date(s){assert(/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(Date.parse(s)),'Choose a valid date.');return s}
function item(arr,k){const x=arr.find(e=>e.id===k);assert(x,'That record is no longer available.');return x}
function choice(x,a){assert(a.includes(x),'Choose a listed option.');return x}
function unique(arr,k,field,name){assert(!arr.some(x=>x.id!==k&&x[field]?.toLowerCase()===name.toLowerCase()),'That name is already in use.')}
export function apply(db,hid,a,p={}){
 const h=a==='hotel'?null:item(db.hotels,hid),now=Date.now()
 if(a==='hotel'){
 const name=str(p.name,44),nameTa=str(p.nameTa||'',72,false),cityTa=str(p.cityTa||'',64,false),type=choice(p.type,['Restaurant','Hotel','Hostel']),owner=str(p.owner,45),city=str(p.city,40),plan=choice(p.plan,plans),until=date(p.until)
 unique(db.hotels,p.id,'name',name)
 if(!p.id){const x=newHotel(name,type,city,owner,plan,until,num(p.count,1,100,true));Object.assign(x,{nameTa,cityTa});db.hotels.push(x);return x.id}
 const x=item(db.hotels,p.id);let manager=x.users.find(u=>u.active&&u.name===x.owner&&u.role===roles[0]);if(manager)manager.name=owner;Object.assign(x,{name,nameTa,type,owner,city,cityTa,plan,until,enabled:!!p.enabled});return x.id
 }
 assert(openHotel(h),'This subscription is paused or expired. Review it in Super Admin.')
 const k=p.id
 switch(a){
 case 'profile':{let name=str(p.name,44);unique(db.hotels,h.id,'name',name);Object.assign(h,{name,nameTa:str(p.nameTa||'',72,false),cityTa:str(p.cityTa||'',64,false),addressTa:str(p.addressTa||'',240,false),footerTa:str(p.footerTa||'',220,false),type:choice(p.type,['Hotel','Restaurant','Hostel']),city:str(p.city,40),address:str(p.address,140),footer:str(p.footer,120,false),tax:num(p.tax,0,100),service:!!p.service,qr:!!p.qr});break}
 case 'theme':assert(!p.accent||/^#[a-f0-9]{6}$/i.test(p.accent),'Check the colour.');Object.assign(h,{theme:num(p.theme,0,3,true),background:!!p.background,accent:p.accent||''});break
 case 'widgets':assert(p.widgets.length,'Keep at least one section.');h.widgets=[...new Set(p.widgets.map(w=>choice(w,defaultWidgets)))];break
 case 'methods':assert(p.methods.length,'Keep at least one payment method.');h.methods=[...new Set(p.methods.map(m=>choice(m,methods)))];break
 case 'dish':{
 let name=str(p.name,48);unique(h.menu,k,'name',name)
 let val={name,nameTa:str(p.nameTa||'',72,false),category:choice(p.category,categories),price:num(p.price,0.01),cost:num(p.cost),veg:!!p.veg,qty:num(p.qty,0,99999,true),available:!!p.available}
 if(k)Object.assign(item(h.menu,k),val);else h.menu.push({id:id(),...val});break}
 case 'remove':item(h.menu,k);h.menu=h.menu.filter(x=>x.id!==k);break
 case 'stock':{let x=item(h.menu,k);if(p.qty!=null)x.qty=num(p.qty,0,99999,true);if(p.available!=null)x.available=!!p.available;break}
 case 'table':{
 let name=str(p.name,12);unique(h.tables,k,'name',name)
 let capacity=num(p.capacity,1,100,true)
 const guests=h.bookings.filter(b=>b.table===k&&['Booked','Seated'].includes(b.state)&&startOf(b)+b.duration*60000>now)
 assert(p.enabled||(!current(h,k)&&!seats(h,k)&&!guests.length),'Finish service and clear reservations first.')
 assert(!guests.some(b=>b.party>capacity),'A reservation needs more seats.')
 let val={name,zone:str(p.zone,22),zoneTa:str(p.zoneTa||'',50,false),capacity,enabled:!!p.enabled}
 if(k)Object.assign(item(h.tables,k),val);else h.tables.push({id:id(),...val});break}
 case 'book':{
 let t=item(h.tables,p.table);assert(t.enabled,'This table is out of service.')
 let b={guest:str(p.guest,42),phone:str(p.phone||'',20,false),table:t.id,date:date(p.date),time:str(p.time,5),party:num(p.party,1,t.capacity,true),duration:num(p.duration,15,360,true),state:'Booked'}
 let start=startOf(b),end=start+b.duration*60000;assert(start>=now-60000,'Choose a current or future time.')
 assert(!h.bookings.some(x=>x.id!==k&&x.table===t.id&&['Booked','Seated'].includes(x.state)&&start<startOf(x)+x.duration*60000&&end>startOf(x)),'This table is already booked for that time.')
 assert(start>=now+60*60000||(!current(h,t.id)&&!seats(h,t.id)),'This table is occupied. Choose a later time or another table.')
 if(k){let old=item(h.bookings,k);assert(old.state==='Booked','Only open bookings can be changed.');Object.assign(old,b)}else h.bookings.push({id:id(),...b});break}
 case 'booking':{
 let b=item(h.bookings,k)
 if(p.state==='Seated'){assert(b.state==='Booked'&&statusOf(h,b.table)!=='Occupied','Check the booking and table status.');assert(startOf(b)<now+3600000&&startOf(b)+b.duration*60000>now,'Seat guests within their reservation window.')}
 else if(p.state==='Completed')assert(b.state==='Seated'&&!current(h,b.table),'Close the current bill first.')
 else assert(p.state==='Cancelled'&&b.state==='Booked','This booking is already closed.')
 b.state=p.state;break}
 case 'order':{
 assert(h.service,'Ordering is paused by the hotel.')
 const origin=choice(p.origin,['Counter','Table QR'])
 const mode=choice(p.mode,['Dine-in','Takeaway','Room delivery'])
 if(origin==='Table QR')assert(h.qr&&mode==='Dine-in','Table ordering is paused.')
 let t=mode==='Dine-in'?item(h.tables,p.table):null
 if(t)assert(t.enabled&&statusOf(h,t.id)!=='Reserved','This table is reserved or closed. Seat the booking first.')
 let o=t?current(h,t.id):p.order?item(h.orders,p.order):null
 assert(!o||active(o),'This order was closed.');if(!t&&o)assert(!o.table&&o.mode===mode,'Choose the original service type.')
 assert(!p.order||o?.id===p.order,'Reopen this order before adding items.');if(p.order&&t)assert(o?.table===t.id,'Check the table on this bill.')
 const lines=Object.entries(p.cart||{}).map(([did,q])=>{
 let d=item(h.menu,did);const qty=num(q,1,9999,true);assert(d.available&&d.qty>=qty,d.name+' is unavailable in that quantity.');d.qty-=qty;return line(d,qty)})
 assert(lines.length,'Add at least one dish.')
 const notes=str(p.notes||'',180,false)
 if(o){if(o.status==="Served")o.previouslySent=o.lines.length;o.lines.push(...lines);o.status='New';o.notes=[o.notes,notes].filter(Boolean).join(' · ');o.updated=now;o.origin=origin;return o.id}
 const l=t?t.name:mode==='Room delivery'?'Room '+str(p.room,12):'Takeaway'
 o={id:h.next++,created:now,origin,table:t?.id||'',label:l,mode,notes,lines,status:'New',tax:h.tax}
 h.orders.unshift(o);return o.id}
 case 'progress':{const o=item(h.orders,k);assert(nextStatus[o.status],'Order already served or closed.');o.started=true;o.status=nextStatus[o.status];break}
 case 'cancel':{const o=item(h.orders,k);assert(o.status==='New'&&!o.previouslySent&&!o.started,'Preparation has begun. This ticket cannot be cancelled.');o.status='Cancelled';o.lines.forEach(l=>{let d=h.menu.find(x=>x.id===l.id);if(d)d.qty+=l.qty});break}
 case 'pay':{
 const o=item(h.orders,k);assert(active(o),'This bill is already closed.')
 const discount=num(p.discount,0,amount(o)),total=due(o,discount),method=choice(p.method,h.methods)
 const cash=method==='Cash'?num(p.cash,total):total
 Object.assign(o,{discount,method,paid:now,status:'Paid',total,cash,ref:str(p.ref||'',40,false)})
 const b=seats(h,o.table);if(b)b.state='Completed'
 return o.id}
 case 'user':{
 const role=choice(p.role,roles),name=str(p.name,44)
 assert((role===roles[0]&&p.active)||h.users.some(u=>u.id!==k&&u.role===roles[0]&&u.active),'Keep one active hotel admin.')
 const val={role,name,active:!!p.active,salary:num(p.salary),phone:str(p.phone||'',20,false)}
 if(k){const u=item(h.users,k);if(h.owner===u.name)h.owner=role===roles[0]&&val.active?name:h.users.find(x=>x.id!==k&&x.role===roles[0]&&x.active).name;Object.assign(u,val)}else h.users.push({...val,id:id()});break}
 case 'salary':{
 let u=item(h.users,k);date(p.month+'-01');assert(u.active,'This staff member is inactive.')
 let old=h.salaries.find(s=>s.uid===k&&s.month===p.month);assert(!old?.paid,'This month is already paid.')
 let s={uid:k,month:p.month,bonus:num(p.bonus),base:num(p.base),deductions:num(p.deductions)}
 assert(net(s)>=0,'Net salary cannot be negative.')
 if(p.paid){s.method=choice(p.method,['Cash','UPI','Bank transfer']);s.paid=now}
 if(old)Object.assign(old,s);else h.salaries.push(s);break}
 default:throw Error('Unrecognised change.')
 }
}

