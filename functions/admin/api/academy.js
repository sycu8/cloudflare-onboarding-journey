import { createRemoteJWKSet, jwtVerify } from 'jose';
import { parseAdminEmails } from '../../../src/lib/server/adminAuth';
import { academy } from '../../../src/lib/server/academy.js';
const issuer='https://cloudspacevn.cloudflareaccess.com';
const keys=createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs'));
export async function onRequest({request,env}){
 const deny=()=>new Response(null,{status:403,headers:{'cache-control':'private, no-store'}});
 if(new URL(request.url).hostname!=='onboarding.orangecloud.vn')return deny();
 try{
  const {payload}=await jwtVerify(request.headers.get('Cf-Access-Jwt-Assertion')||'',keys,{issuer,audience:'e550515fd0f5064bc42998e8f6236f3da6376d7aaf2d41916e5e37c8d1180c98',algorithms:['RS256'],requiredClaims:['exp','email','sub']});
  if(!parseAdminEmails(env.WORKSHOP_ADMIN_EMAILS).includes(String(payload.email).toLowerCase()))return deny();
 }catch{return deny()}
 return academy(request,env.ACADEMY,true);
}
