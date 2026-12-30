import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import ts from 'typescript'
import {seed,apply,roles,categories,methods,plans,themes,defaultWidgets,nextStatus,day,due} from '../lib/model.js'
import {locale,pickLanguage,bothDishNames,matches} from '../lib/i18n.js'
import ta from '../lib/tamil.js'
import {tableView,issueReceiptKey} from '../lib/table-view.js'

const en=locale('en'),tamil=locale('ta'),db=seed(),[h]=db.hotels
assert.equal(pickLanguage('ta','en'),'ta')
assert.equal(pickLanguage(null,'ta'),'ta')
assert.equal(pickLanguage('xx',null),'en')
const slots=s=>(s.match(/\{[a-z]+\}/g)||[]).sort()
for(const [text,translation] of Object.entries(ta)){
 assert.match(translation,/[\u0B80-\u0BFF]/,text)
 assert.deepEqual(slots(translation),slots(text),text)
 assert.equal(en.t(text),text)
}
for(const k of [...roles,...categories,...methods,...plans,...themes,...defaultWidgets,...Object.keys(nextStatus),...Object.values(nextStatus)])assert(ta[k],k)
for(const x of h.menu){
 assert.notEqual(tamil.food(x),x.name)
 assert(matches(bothDishNames(x),tamil.food(x)))
 assert(matches(bothDishNames(x),x.name.toUpperCase()))
}
assert.equal(tamil.food({name:'Custom dish'}),'Custom dish')
assert.equal(tamil.notes('வெங்காயம் வேண்டாம்'),'வெங்காயம் வேண்டாம்')
assert.match(tamil.message('Masala dosa is unavailable in that quantity.',h),/மசாலா தோசை/)
assert.match(tamil.date('2026-12-30',true),/2026/)
assert.match(tamil.time('16:49'),/16:49/)
assert.equal(en.time('16:49'),'4:49 PM')
const doIt=(action,data)=>apply(db,h.id,action,data)
doIt('dish',{name:'Millet pongal',nameTa:'சிறுதானியப் பொங்கல்',category:'Breakfast',veg:true,price:90,cost:25,qty:8,available:true})
const dish=h.menu.at(-1)
const ticket=doIt('order',{mode:'Dine-in',table:'t12',origin:'Table QR',cart:{[dish.id]:2},notes:'சட்னி வேண்டாம்'})
const order=h.orders[0]
const qrURL=new URL('https://example.test/?hotel=garden&table=t12&lang=ta')
const receiptKey=issueReceiptKey(db,h.id,'t12',ticket)
const guestOpen=tableView(db,qrURL).hotels[0]
assert.equal(guestOpen.orders.length,1)
assert.equal(guestOpen.orders[0].id,ticket)
assert(!('receiptKey' in guestOpen.orders[0]))
assert(!('receiptKey' in tableView(db,new URL('https://example.test/')).hotels[0].orders[0]))
assert(!('cost' in guestOpen.menu[0]))
assert(!('notes' in guestOpen.orders[0]))
doIt('dish',{...dish,nameTa:'பொங்கல்',price:130})
doIt('pay',{id:ticket,discount:10,cash:200,method:'Cash'})
doIt('remove',{id:dish.id})
const guestPaid=tableView(db,qrURL,receiptKey).hotels[0]
assert.equal(tableView(db,qrURL).hotels[0].orders.length,0)
assert.equal(tableView(db,qrURL,'unrelated').hotels[0].orders.length,0)
assert.equal(tableView(db,new URL('https://example.test/?hotel=garden&table=t11'),receiptKey).hotels[0].orders.length,0)
assert.equal(guestPaid.orders[0].total,170)
assert(!['cost','ref','cash','notes','receiptKey'].some(x=>x in guestPaid.orders[0]))
assert(!('cost' in guestPaid.orders[0].lines[0]))
assert.equal(order.total,170)
assert.equal(due(order,order.discount),170)
assert.equal(tamil.food(order.lines[0]),'சிறுதானியப் பொங்கல்')
assert.equal(en.food(order.lines[0]),'Millet pongal')
assert.equal(order.notes,'சட்னி வேண்டாம்')
assert.equal(order.cash-order.total,30)
console.log('PASS · '+Object.keys(ta).length+' Tamil labels and parameters, menu search and historical order amounts')

// Render the screens with the actual shared language context and compare all rupee amounts.
const require=createRequire(import.meta.url)
require.extensions['.jsx']=(mod,file)=>{
 const compiled=ts.transpileModule(readFileSync(file,'utf8'),{fileName:file,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}})
 mod._compile(compiled.outputText,file)
}
const {createElement:E}=require('react')
const {renderToStaticMarkup}=require('react-dom/server')
const {LanguageProvider}=require('../app/Language.jsx')
const {ctx}=require('../app/ui.jsx')
const {Dashboard,Widgets,Reports}=require('../app/Home.jsx')
const {Orders,Kitchen,Compose,ServiceDialog}=require('../app/Service.jsx')
const {QRPage,Tables,TableDialog}=require('../app/Tables.jsx')
const {Menu,UsersPage,Setup,Platform,AdminDialog}=require('../app/Admin.jsx')
globalThis.window={location:{origin:'https://example.test'}}
let screens=0
const amounts=s=>s.match(/₹[0-9,.]+/g)||[]
const check=(C,props={},guest=false,hotel=h)=>{
 const render=lang=>renderToStaticMarkup(E(LanguageProvider,{initialLanguage:lang},E(ctx.Provider,{value:{h:hotel,db,guest,params:guest?{table:'t9'}:{}}},E(C,props))))
 const text=s=>s.replace(/<[^>]*>/g,' ').replace(/&[\w#]+;/g,' ').replace(/\s+/g,' ')
 const a=render('ta'),b=render('en')
 const key=C.name+' '+JSON.stringify(props)
 assert.doesNotMatch(a,/\{[a-z]+\}|₹NaN|undefined/,key)
 assert.match(text(a),/[\u0B80-\u0BFF]/,key)
 assert.deepEqual(amounts(text(a)),amounts(text(b)),key)
 const stray=[...new Set((text(a).match(/[A-Za-z]+/g)||[]).filter(s=>!/^(?:[A-Z]{1,3}|English)$/.test(s)))]
 assert.deepEqual(stray,[],key)
 if(C===Compose&&guest){
  assert.doesNotMatch(a,/<\/header>0/)
  assert.doesNotMatch(b,/<\/header>0/)
 }
 if(C===QRPage){assert.match(a,/table=t9&amp;menuLang=ta/);assert.doesNotMatch(b,/menuLang=ta/)}
 if(C===ServiceDialog&&guest){
  assert.doesNotMatch(text(b),/Settle bill|Start preparing|Cancel order|Add items|சட்னி வேண்டாம்/)
  assert.match(text(a),hotel===guestPaid?/ரசீது/:/பில்/)
  assert.match(text(b),hotel===guestPaid?/Print receipt/:/Bill #/)
 }
 if(!guest&&C===ServiceDialog&&props.k===ticket&&props.mode==='ticket'){
  assert.match(a,/சிறுதானியப் பொங்கல்/)
  assert.match(b,/Millet pongal/)
  assert.match(a,/₹170/)
  assert.match(a,/₹30/)
  assert.match(a,/சட்னி வேண்டாம்/)
 }
 screens++
}
for(const C of [Dashboard,Widgets,Reports,Tables,Orders,Kitchen,QRPage,Compose,Platform,UsersPage])check(C)
check(UsersPage,{salary:true})
check(Orders,{billing:true})
check(Compose,{},true)
for(const page of ['menu','cost','stock'])check(Menu,{page})
for(const page of ['themes','settings','methods'])check(Setup,{page})
for(const [mode,k] of [['dish'],['dish','d0'],['remove','d2'],['portions','d4'],['user'],['user','u1'],['hotel'],['hotel',h.id],['payroll',{id:'u1',month:day().slice(0,7)}],['payroll',{id:'u0',month:day().slice(0,7)}]])check(AdminDialog,{mode,k})
for(const [mode,k] of [['book'],['book','b0'],['editTable','t1'],['editTable'],['cancelBook','b0'],['qr','t9'],['table','t1'],['table','t3'],['table','t9']])check(TableDialog,{mode,k})
for(const mode of ['pay','ticket','cancelOrder'])check(ServiceDialog,{mode,k:h.orders[1].id})
for(const k of [ticket,...methods.map(m=>h.orders.find(o=>o.id!==ticket&&o.method===m).id)])check(ServiceDialog,{mode:'ticket',k})
for(const guest of [guestOpen,guestPaid])check(ServiceDialog,{mode:'ticket',k:ticket},true,guest)
doIt('profile',{...h,nameTa:'அன்னம்',addressTa:'முகவரி',footerTa:'நன்றி!',cityTa:'ஊர்'})
assert.equal(tamil.footer(h),'நன்றி!')
assert.equal(tamil.address(h),'முகவரி')
assert.equal(tamil.place(h),'அன்னம்')
assert.equal(en.place(h),'Annapoorna')
console.log('PASS · '+screens+' screen states rendered in both languages with identical rupee values')


