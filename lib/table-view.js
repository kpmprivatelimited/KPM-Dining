import {current,findTable,openHotel,statusOf} from './model.js'

// A new scan sees the open ticket only. A tab that submitted an order can
// follow its own bill into the paid state without exposing past bills in the QR.
export function tableView(db,url,receiptKey){
 const hid=url.searchParams.get('hotel'),tid=url.searchParams.get('table')
 if(!url.searchParams.has('table')){
   return {...db,hotels:db.hotels.map(h=>({...h,orders:h.orders.map(({receiptKey,...order})=>order)}))}
 }
 const h=db.hotels.find(h=>h.id===hid)
 const table=h&&findTable(h,tid)
 if(!table||!table.enabled||!openHotel(h)||!h.qr)return {error:'This table link is not active. Please contact the hotel.'}
 const open=current(h,tid)
 const order=open||(receiptKey&&h.orders.find(o=>o.table===tid&&o.receiptKey===receiptKey&&o.paid))
 const orders=[]
 if(order){
   const {id,created,origin,label,mode,status,table,tax,discount,paid,method,total}=order
   const lines=order.lines.map(({id,name,nameTa,price,qty})=>({id,name,nameTa,price,qty}))
   orders.push({id,created,origin,label,mode,status,table,tax,discount,paid,method,total,lines})
 }
 const {id,name,nameTa,type,city,cityTa,address,addressTa,footer,footerTa,theme,background,accent,service,tax}=h
 return {hotels:[{id,name,nameTa,type,city,cityTa,address,addressTa,footer,footerTa,theme,background,accent,service,tax,
   menu:h.menu.map(({cost,...d})=>d),tables:[table],bookings:[],blocked:statusOf(h,tid)==='Reserved',orders}]}
}
export function issueReceiptKey(db,hid,tid,orderId){
 const o=db.hotels.find(h=>h.id===hid)?.orders.find(x=>x.id===orderId&&x.table===tid)
 if(o&&tid)return o.receiptKey??=crypto.randomUUID()
}
