// This is the GitHub Pages edition. All sample actions stay in the browser.
// Staff and guests use the live cloud service for registered hotels.
import {seed,apply,day} from './model.js'
import {issueReceiptKey,tableView} from './table-view.js'
const key='kpm-dining:preview:1'
let memory
function read(){
 try{const old=localStorage.getItem(key);if(old)return JSON.parse(old)}catch{}
 if(!memory)write({revision:1,db:seed()})
 return memory
}
function write(state){
 memory=state
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
export async function preview(url,options={}){
 const {db,revision}=read()
 const u=new URL(url)
 if(u.pathname!=='/api/state')return Response.json({error:'Preview only.'},{status:400})
 let version=revision,receiptKey=options.headers?.['X-Dining-Receipt'],result
 if(options.method==='POST'){
  const input=JSON.parse(options.body)
  if(input.revision!==revision)return Response.json({error:'Another device made a change. Review and try again.'},{status:409})
  try{
   const changed=structuredClone(db)
   result=apply(changed,input.hid,input.action,input.p)
   if(u.searchParams.has('table'))receiptKey=issueReceiptKey(changed,input.hid,input.p.table,result)
   Object.assign(db,changed)
   version++
   write({revision:version,db})
  }catch(e){return Response.json({error:e.message},{status:422})}
 }else if(+u.searchParams.get('rev')===revision)return Response.json({same:true,day:day()})
 return Response.json({revision:version,day:day(),result,receiptKey,...tableView(db,u,receiptKey)})
}
