import {createRequire} from 'node:module'
import {writeFileSync,readFileSync,cpSync,rmSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const req=createRequire(import.meta.url)
const esbuild=req(req.resolve('esbuild',{paths:['.','./node_modules/wrangler']}))
const write=(name,str)=>writeFileSync('docs/'+name,str)
const hash=str=>createHash('sha256').update(str).digest('hex').slice(0,12)
rmSync('docs',{recursive:true,force:true})
mkdirSync('docs')
write('.nojekyll','')
cpSync('public','docs',{recursive:true})
const common={format:'esm',bundle:true,minify:true,charset:'utf8',target:'es2022',legalComments:'inline'}
const js=(await esbuild.build({...common,entryPoints:['main.jsx'],jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},write:false})).outputFiles[0].contents
const css=esbuild.transformSync(readFileSync('app/globals.css','utf8'),{loader:'css',minify:true,charset:'utf8'}).code
const app='dining-'+hash(js)+'.js',style='dining-'+hash(css)+'.css'
write(app,js)
write(style,css)
write('index.html','<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#174c3e"><meta name="referrer" content="no-referrer"><title>KPM Dining · Hotel & Restaurant</title><link rel="icon" href="./favicon.svg"><link rel="stylesheet" href="./'+style+'"></head><body><div id="root"></div><script type="module" src="./'+app+'"></script></body></html>')
