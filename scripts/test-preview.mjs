import assert from 'node:assert/strict'
import {preview} from '../lib/preview.js'
const u='https://example.test/api/state'
const initial=await (await preview(u)).json()
assert.equal(initial.hotels.length,3)
const guest=u+'?demo=1&hotel=garden&table=t12'
const sample=await (await preview(guest)).json()
assert.equal(sample.hotels.length,1)
assert(!sample.hotels[0].users)
const data=await (await preview(guest,{method:'POST',body:JSON.stringify({revision:sample.revision,hid:'garden',action:'order',p:{mode:'Dine-in',table:'t12',cart:{d0:1},origin:'Table QR'}})})).json()
assert.equal(data.hotels[0].orders[0].lines[0].price,95)
assert.equal((await (await preview(u)).json()).revision,initial.revision+1)
assert.equal((await preview('https://example.test/api/operations')).status,400)
console.log('PASS · Local-only guest and counter interactions, no live operations access')
