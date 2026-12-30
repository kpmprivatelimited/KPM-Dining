"use client"
import React,{useState} from 'react'
import {LogIn,LogOut,Building2,Copy,Check,ShieldCheck} from 'lucide-react'
import {useLanguage,LanguageSwitch} from './Language'
import {formatCode} from '../lib/permissions'
import {useDining,Modal,Panel,Btn,Detail,Note,Field,Editor,colors} from './ui'

export function StaffCode({code}){
 const {t}=useLanguage(),[copied,set]=useState(false)
 const copy=async()=>{try{await navigator.clipboard.writeText(formatCode(code));set(true)}catch{window.prompt(t('Staff code'),formatCode(code))}}
 return <section className="codeBox"><small>{t('Staff code')}</small><button onClick={copy}>{formatCode(code)}{copied?<Check size={17}/>:<Copy size={17}/>}</button></section>
}
const liveHome='https://dinning.kpmprivatelimited.workers.dev/'
export function Entry({db,refresh}){
 const {t,lang}=useLanguage()
 return <div className="app entry" style={colors({theme:0,background:true})}>
 <div className="guestTools"><span><img src="./favicon.svg" width="32" height="32" alt=""/> KPM Dining</span><LanguageSwitch/></div>
 <div className="entryCenter"><Panel cl="entryCard">
 <header className="hero scene"><div className="heroText"><div className="heroMeta"><Building2 size={18}/>KPM Dining</div><h1>{t('Hotel & Restaurant')}</h1></div></header>
 <div className="stack">
<p>{t('Use your assigned account to manage your hotel. Guests can scan the QR code on their table.')}</p>
 <a className="btn" href={liveHome+'?lang='+lang}><LogIn size={18}/>{t('Staff sign-in')}</a>
 <a className="btn primary large" href={'./'+'?demo=1&lang='+lang}>{t('Explore the demo')}</a>
 <small className="center">{t('Demo records are separate from hotel records.')}</small>
 </div></Panel></div></div>
}
export function AccountDialog(){return null}
export function Guide(){return null}
