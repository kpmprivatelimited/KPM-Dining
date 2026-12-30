"use client"
import React,{createContext,useMemo,useContext,useState,useEffect} from 'react'
import {Languages} from 'lucide-react'
import {locale,pickLanguage} from '../lib/i18n'
const Lang=createContext(locale('en'))
export const useLanguage=()=>useContext(Lang)

function storageKey(){
 return new URLSearchParams(location.search).has('table')?'dining:guest-language':'dining:staff-language'
}
function readLanguage(){
 let saved
 try{saved=localStorage.getItem(storageKey())}catch{}
 const query=new URLSearchParams(location.search)
 return pickLanguage(query.get('lang'),saved||query.get('menuLang'))
}
export function LanguageProvider({children,initialLanguage='en'}){
 const [lang,set]=useState(initialLanguage)
 useEffect(()=>{set(readLanguage())},[])
 const loc=useMemo(()=>({...locale(lang),select(next){
   set(next)
   try{localStorage.setItem(storageKey(),next)}catch{}
   const u=new URL(location.href)
   if(u.searchParams.has('lang')){
    u.searchParams.set('lang',next)
    history.replaceState(history.state,'',u)
   }
 }}),[lang])
 useEffect(()=>{
  document.documentElement.lang=lang==='ta'?'ta-IN':'en-IN'
  document.title=loc.t('KPM Dining · Hotel & Restaurant')
  const validate=e=>{
   let x=e.target
   if(!x.validity)return
   x.setCustomValidity('')
   const v=x.validity
   if(v.valueMissing)x.setCustomValidity(loc.t(x.type==='checkbox'?'Please tick this box.':x.tagName==='SELECT'?'Please select an option.':'Please fill in this field.'))
   else if(v.rangeOverflow)x.setCustomValidity(loc.t('Maximum {max}',{max:x.max}))
   else if(v.rangeUnderflow)x.setCustomValidity(loc.t('Minimum {min}',{min:x.min}))
   else if(!v.valid)x.setCustomValidity(loc.t('Please enter a valid value.'))
  }
  const clear=e=>e.target.setCustomValidity?.('')
  document.addEventListener('invalid',validate,true)
  document.addEventListener('input',clear,true)
  document.addEventListener('change',clear,true)
  return ()=>{
   document.removeEventListener('invalid',validate,true)
   document.removeEventListener('input',clear,true)
   document.removeEventListener('change',clear,true)
   document.querySelectorAll('input,select,textarea').forEach(x=>x.setCustomValidity(''))
  }
 },[loc,lang])
 return <Lang.Provider value={loc}>{children}</Lang.Provider>
}

export function LanguageSwitch({compact=false}){
 const {ta,lang,t,select}=useLanguage()
 return <div className={'language noPrint'+(compact?' compactLang':'')} role="group" aria-label={t('Language')}>
 <div className="langPair">{[['en','English'],['ta','தமிழ்']].map(([code,name])=>
 <button key={code} type="button" lang={code} onClick={()=>select(code)} aria-pressed={lang===code}>{name}</button>)}</div>
 <button className="quickLang" type="button" lang={ta?'en':'ta'} title={t('Switch language')} onClick={()=>select(ta?'en':'ta')}><Languages size={16}/>{ta?'English':'தமிழ்'}</button>
 </div>
}
