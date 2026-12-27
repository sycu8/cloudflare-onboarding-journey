import assert from 'node:assert/strict'
import course from '../../src/components/academy/developer-labs.json' with {type:'json'}
import lab from './worker.mjs'
const {units,exams}=course
assert.equal(new Set(units.map(x=>x.host)).size,23)
assert.equal(units.filter(x=>x.track!=='Advanced').length,15)
assert.equal(units.filter(x=>x.track!=='Essentials').length,20)
assert.equal(units.filter(x=>x.case).length,6)
const get=(h,path='/',method='GET')=>lab.fetch(new Request('https://'+h+path,{method}))
for(const [i,x] of units.entries()){
 assert.equal(x.id,'D'+String(i+1).padStart(2,'0'))
 assert.equal(x.host,'lab-'+x.id.toLowerCase()+'.orangecloud.vn')
 assert.ok(x.doc.startsWith('https://developers.cloudflare.com/'))
 assert.equal(x.flow.length,5);assert.equal(x.steps.length,4);assert.equal(x.demo.length,3)
 assert.equal(x.choices.length,3);assert.ok(x.choices[x.goal]);assert.equal(x.issue.length,4)
 if(x.case)assert.equal(x.case.length,7)
 const res=await get(x.host)
 assert.equal(res.status,200);assert.ok(res.headers.get('content-security-policy').includes("form-action 'none'"))
 const body=await res.text()
 assert.ok(body.includes(x.id));assert.equal((body.match(/data-fit="1"/g)||[]).length,1)
 assert.equal((await (await get(x.host,'/health')).json()).lab,x.id)
 assert.equal((await get(x.host,'/absent')).status,404)
 assert.equal((await get(x.host,'/','POST')).status,405)
 assert.equal((await (await get(x.host,'/','HEAD')).text()),'')
}
assert.equal((await get('example.org')).status,404)
assert.equal(new Set(exams.map(x=>x.q)).size,30)
for (const x of exams)assert.ok(x.options[x.key]&&x.why)
for(const path of ['/','/advanced']){
 const body=await (await get('lab-exam-d.orangecloud.vn',path)).text()
 assert.equal((body.match(/<fieldset>/g)||[]).length,15)
}
console.log('PASS Developer Platform · 23 labs, 6 cases, 30 exam questions, isolated hosts and controls')
