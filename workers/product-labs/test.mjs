import assert from 'node:assert/strict'
import worker from './worker.mjs'
import a from '../../src/components/academy/product-A.json' with {type:'json'}
import z from '../../src/components/academy/product-Z.json' with {type:'json'}
assert.equal(new Set([...a,...z].map(x=>x.host)).size,50)
for(const o of [...a,...z]){
 const get=(path,init={})=>worker.fetch(new Request('https://'+o.host+path,init))
 assert.equal((await (await get('/health')).json()).lab,o.id)
 assert.equal(new Set(o.hops.map(h=>h[0])).size,5)
 assert.equal((await get('/',{method:'POST'})).status,405)
 assert.equal((await get('/unknown')).status,404)
 assert.equal((await get('/check.js')).status,200)
 assert.match(await (await get('/')).text(),/Check exercise/)
 assert.match(await (await get('/?v=01234'+o.answer)).text(),/100\/100/)
 assert.match(await (await get('/?v=12340'+((o.answer+1)%3))).text(),/>0\/100/)
}
console.log('All 50 products passed')
