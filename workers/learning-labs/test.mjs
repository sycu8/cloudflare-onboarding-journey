import assert from 'node:assert/strict'
import worker,{stations} from './worker.mjs'
import {experiments} from './cases.mjs'
import foundation from '../../src/components/academy/foundations.json' with { type: 'json' }
const get=(id,path,init={})=>worker.fetch(new Request('https://lab-'+id.toLowerCase()+'.orangecloud.vn'+path,init))
const sample=async(k,v)=>(await(await get(k,'/try/'+v)).json()).sample
assert.equal(stations.length,28)
let total=0
for(const id of stations){
 const url='https://lab-'+id.toLowerCase()+'.orangecloud.vn/'
 if(!id.startsWith('EXAM')){
   assert.equal(foundation[id].url,url)
   assert.equal(foundation[id].products.length,3)
 }
 const page=await get(id,'/'),body=await page.text()
 assert.equal(page.status,200)
 assert.match(page.headers.get('Content-Security-Policy'),/frame-ancestors 'none'/)
 assert(body.includes(experiments[id][0]))
 const combos=experiments[id].slice(2).reduce((a,s)=>a.flatMap(prefix=>s.split('|').slice(1).map((_,i)=>prefix+i)),[''])
 const outcomes=new Set()
 for(const t of combos){
  const r=await get(id,'/try/'+t)
  assert.equal(r.status,200);assert.equal(r.headers.get('Cache-Control'),'private, no-store')
  const x=await r.json()
  assert.equal(x.trace.site,id)
  assert.equal(x.inputs.join(''),t)
  assert(!JSON.stringify(x.sample).includes('undefined'))
  outcomes.add(JSON.stringify(x.sample))
  total++
 }
 assert(outcomes.size>=2)
 for(const path of ['/try/123456789','/try/ZZ','/try/999','/admin','/api/academy'])assert.equal((await get(id,path)).status,404)
 assert.equal((await get(id,'/try/00',{method:'POST'})).status,405)
}
assert.equal((await get('unknown','/')).status,404)
assert.equal((await get('03','/lab/form',{method:'POST',headers:{'X-Training-Mode':'block'}})).status,403)
assert.equal((await sample('02','1100')).Checkout.slice(0,3),'526')
assert.equal((await sample('08','010')).Result.slice(0,3),'502')
assert.equal((await sample('E14','010'))['Read back B'],54)
assert.equal((await sample('EXAM-A','1100'))['HTTP status'],526)
assert.equal((await sample('EXAM-A','1120'))['HTTP status'],201)
assert.equal((await sample('EXAM-Z','1101')).Access,'Allow')
assert.equal((await sample('EXAM-Z','1121')).Access,'Deny')
console.log('PASS',stations.length,'sites,',total,'combinations, host allowlist, exam paths and HTTP controls')
