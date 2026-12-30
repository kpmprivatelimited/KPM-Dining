import tamil from './tamil.js'
import {day,label,fmt} from './model.js'

export const dishes={
 'Masala dosa':'மசாலா தோசை','Ghee podi idli':'நெய் பொடி இட்லி','Medu vada':'மெது வடை',
 'Chicken biryani':'சிக்கன் பிரியாணி','Veg meals':'சைவ சாப்பாடு','Paneer butter masala':'பனீர் பட்டர் மசாலா',
 'Butter naan':'பட்டர் நான்','Mushroom biryani':'காளான் பிரியாணி','Filter coffee':'ஃபில்டர் காபி',
 'Fresh lime soda':'எலுமிச்சை சோடா','Rose milk':'ரோஸ் மில்க்','Gulab jamun':'குலாப் ஜாமுன்',
 'Chettinad chicken':'செட்டிநாடு சிக்கன்','Kothu parotta':'கொத்து பரோட்டா','Onion pakoda':'வெங்காய பக்கோடா',
 'Curd rice':'தயிர் சாதம்','Pongal':'பொங்கல்','Rava kesari':'ரவா கேசரி'
}
const places={'Annapoorna':'அன்னபூர்ணா','Marina Hotel':'மெரினா ஹோட்டல்','Lotus Hostel':'லோட்டஸ் விடுதி','Chennai':'சென்னை','Uthangarai':'ஊத்தங்கரை','Hosur':'ஓசூர்','Main hall':'பிரதான அரங்கு','Terrace':'மாடி'}
const guestNames={Priya:'பிரியா',Aravind:'அரவிந்த்',Manoj:'மனோஜ்',Nila:'நிலா'}
const staffNames={'Arun Kumar':'அருண் குமார்','Meera Devi':'மீரா தேவி','Kavya S':'காவ்யா எஸ்','Ravi P':'ரவி பி','Selvi R':'செல்வி ஆர்','Bala M':'பாலா எம்','Vishal S':'விஷால் எஸ்','Anita K':'அனிதா கே'}
const safe=(dictionary,name)=>Object.hasOwn(dictionary,name)?dictionary[name]:name
export const bothDishNames=d=>[d.name,d.nameTa||safe(dishes,d.name)].join(' ')
export const matches=(text,query)=>text.normalize('NFC').toLowerCase().includes(query.trim().normalize('NFC').toLowerCase())
export const languages=['en','ta']
export function pickLanguage(urlValue,saved){
 return [urlValue,saved].find(v=>languages.includes(v))||'en'
}
const monthly=new Intl.DateTimeFormat('ta-IN',{year:'numeric',month:'long',timeZone:'UTC'})
const daily=new Intl.DateTimeFormat('ta-IN',{month:'short',day:'numeric',timeZone:'UTC'})
const dated=new Intl.DateTimeFormat('ta-IN',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
export function locale(language){
 const ta=language==='ta'
 function t(key,params){
   if(typeof key!=='string')return key
   const v=ta?safe(tamil,key):key
   return params?v.replace(/\{([a-z]+)\}/g,(_,k)=>params[k]??''):v
 }
 const place=(h,prop='name')=>ta?h[prop+'Ta']||safe(places,h[prop]):h[prop]
 const food=d=>!d?'':ta?d.nameTa||safe(dishes,d.name):d.name
 const person=name=>ta?safe(staffNames,name):name
 const guestName=name=>ta?safe(guestNames,name):name
 const address=h=>place(h,'address')
 const footer=h=>ta?h.footerTa||t(h.footer):h.footer
 const shortDate=(value,year=false)=>ta?(year?dated:daily).format(new Date(value+'T00:00:00Z')):fmt(value,year)
 const month=value=>ta?monthly.format(new Date(value+'-01T00:00:00Z')):value
 const dateHeading=()=>new Date().toLocaleDateString(ta?'ta-IN':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Kolkata'})
 const time=value=>{
  const [hour,minute]=value.split(':')
  if(ta)return hour+':'+minute
  return ((+hour%12)||12)+':'+minute+' '+(+hour>=12?'PM':'AM')
 }
 const ago=at=>{const n=Math.floor((Date.now()-at)/60000);return n<1?t('Just now'):n<60?t('{n} min ago',{n}):n<1440?t('{n} hr ago',{n:Math.floor(n/60)}):shortDate(day(at))}
 const order=(h,o)=>{
   if(!o)return ''
   const text=label(h,o)
   if(o.table)return o.seller?o.label:text
   return text.startsWith('Room ')?t('Room')+' '+text.slice(5):t(text)
 }
 const method=m=>ta&&m==='UPI'?'யுபிஐ (UPI)':t(m)
 const notes=s=>ta&&s?s.split(' · ').map(v=>v==='Less spicy, please.'?t(v):v).join(' · '):s
 function message(text,h){
   if(!ta||!text)return text
   const quantity=text.match(/^(.+) is unavailable in that quantity\.$/)
   if(quantity)return t('{dish} is unavailable in that quantity.',{dish:food(h?.menu?.find(d=>d.name===quantity[1])||{name:quantity[1]})})
   const number=text.match(/^Enter a valid number from (.+) to (.+)\.$/)
   if(number)return t('Enter a valid number from {min} to {max}.',{min:number[1],max:number[2]})
   const order=text.match(/^Order #(\d+) · (.+)$/)
   if(order)return t('Order #{id}',{id:order[1]})+' · '+t(order[2])
   return t(text)
 }
 return {t,ta,lang:language,food,place,address,footer,person,guestName,date:shortDate,month,dateHeading,time,ago,order,method,notes,message}
}
