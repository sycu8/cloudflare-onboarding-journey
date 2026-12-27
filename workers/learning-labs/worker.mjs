import foundations from '../../src/components/academy/foundations.json' with {type:'json'}
import {experiments,run} from './cases.mjs'
import {render,style,client} from './web.mjs'
export const stations=Object.keys(experiments)
const map=new Map(stations.map(id=>['lab-'+id.toLowerCase()+'.orangecloud.vn',id]))
const safe={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow, noarchive','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Permissions-Policy':'camera=(),microphone=(),geolocation=()','Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'; img-src 'self' data:"}
const respond=(body,type='text/plain',status=200,h={})=>new Response(body,{status,headers:{...safe,'Content-Type':type+'; charset=utf-8',...h}})
const json=(v,status=200,h={})=>respond(JSON.stringify(v),'application/json',status,h)
const fail=()=>respond('Not found','text/plain',404)
export default {
 async fetch(request){
  const url=new URL(request.url),id=map.get(url.hostname)
  if(!id)return fail()
  const path=url.pathname
  if(url.protocol!=='https:')return Response.redirect('https://'+url.hostname+'/',308)
  if(request.method==='POST'&&path==='/lab/form'&&id==='03'){
    const block=request.headers.get('X-Training-Mode')==='block'
    return json({exercise:'Synthetic form rule',action:block?'Block':'Log'},block?403:200)
  }
  if(!['GET','HEAD'].includes(request.method))return respond('Method not allowed','text/plain',405,{'Allow':'GET, HEAD'})
  const demo=experiments[id],lesson=foundations[id]
  const trace=()=>({utc:new Date().toISOString(),site:id,colo:request.cf?.colo||'local',tls:request.cf?.tlsVersion||'unavailable',protocol:request.cf?.httpProtocol||'unavailable',ray:request.headers.get('cf-ray')||'local'})
  if(path==='/')return respond(render(id,demo,lesson),'text/html')
  if(path==='/robots.txt')return respond('User-agent: *\nDisallow: /\n')
  if(path==='/run.js')return respond(client,'application/javascript')
  if(path==='/style.css')return respond(style,'text/css')
  if(path==='/health')return json({service:demo[0],...trace()})
  if(path==='/public/logo.css'&&['01','03'].includes(id)){
   const cache=globalThis.caches?.default,key=new Request(url.origin+path)
   const stored=cache?await cache.match(key):null
   const resp=stored||respond('.brand { color: #ba3600 }\n','text/css',200,{'Cache-Control':'public, max-age=120'})
   if(!stored&&cache)await cache.put(key,resp.clone())
   const out=new Response(resp.body,resp)
   out.headers.set('X-Lab-Cache',!cache?'LOCAL':stored?'HIT':'MISS')
   return out
  }
  if(id==='03'&&/^\/receipt\/(alpha|beta)$/.test(path))return json({buyer:path.slice(9),order:path.endsWith('alpha')?'R-17':'R-54'})
  if(path.startsWith('/try/')){
    const seq=path.slice(5)
    if(seq.length!==demo.length-2||!/^[0-9]+$/.test(seq))return fail()
    const inputs=Array.from(seq,Number)
    if(inputs.some((v,i)=>v>=demo[i+2].split('|').length-1))return fail()
    return json({inputs,trace:trace(),sample:run(id,inputs)})
  }
  return fail()
 }
}
