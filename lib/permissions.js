export const adminPages=['home','tables','orders','new','kitchen','billing','qr','menu','stock','cost','reports','users','salary','methods','themes','settings']
const lead=['home','tables','orders','new','kitchen','billing','qr','menu','stock','cost','reports']
const counter=['tables','orders','new','billing']
export const permittedPages={
 'Super Admin':[...adminPages,'super'],
 'Hotel admin':adminPages,
 Manager:lead, Cashier:counter, Waiter:['tables','orders','new','kitchen'], Kitchen:['kitchen','stock']
}
const manage=['order','progress','cancel','pay','book','booking','table','dish','remove','stock','rotate']
const admin=[...manage,'profile','methods','salary','theme','widgets','user']
export const allowedActions={
 'Super Admin':[...admin,'hotel'],
 'Hotel admin':admin,
 Manager:manage,
 Cashier:['order','cancel','pay','book','booking'],
 Waiter:['order','progress','cancel','book','booking'],
 Kitchen:['progress','stock']
}
export const validCode=code=>typeof code==='string'&&/^[A-F0-9]{24}$/.test(code)
export const cleanCode=s=>String(s||'').toUpperCase().replace(/[\s-]/g,'')
export const formatCode=s=>s?.match(/.{1,6}/g)?.join('-')||''
export const can=(role,action)=>allowedActions[role]?.includes(action)===true
export const canSee=(role,page)=>permittedPages[role]?.includes(page)===true
