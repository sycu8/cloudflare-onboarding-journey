// Each exercise receives a closed set of synthetic inputs. A run is a complete,
// repeatable experiment. No token, tenant identifier or customer input is used.
export const experiments = {
 '01':['Daily Gazette','Load stylesheet','Record|Proxied|DNS only','Object|Cold|Warm','Resolver|Fresh lookup|Cached answer'],
 '02':['Harbor Bank','Open checkout','Origin|Primary|Secondary','Secondary SAN|shop.lab.example|api.lab.example','Secondary chain|Complete|Missing issuer','Edge certificate|Valid|Expired'],
 '03':['Twelve Tickets','Send request','Resource|Poster|Receipt|Marked form','Buyer|Alpha|Beta','Form rule|Log|Block'],
 '04':['Parcel Dispatch','Request build','Release|17 active|18 saved|18 deployed|Rollback to 17','Endpoint|Production|Preview|Unrelated host'],
 '05':['Depot Reservations','Reserve parcel','Sequence|Create P1|Retry P1 after create|Create P2 after P1','DB binding|Present|Missing','Read|Reservation|Catalogue|Parcel photo'],
 '06':['City Pass','Ask the desk','Office|Central|Unlisted','Budget|One call|Zero calls','Source|Approved|Withdrawn'],
 '07':['Campus Directory','Check employee access','Provider|Entra ID|Google Workspace','Member|Staff|Visitor','Posture|Current pass|Stale|Fail','Client|Windows|macOS'],
 '08':['Factory Maintenance','Open portal','Requester|Staff|Contractor','Local service|8080|8081','Operation|Maintenance|Restricted upload'],
 '09':['Claim Intake','Submit sample','Body|Clean|OCDEMO123456','Destination|Upload|Help','Inspection|Approved|Excluded'],
 '10':['Market Analytics','Compute block rate','Window|Last Friday|This Friday','Volume|Reported|Double traffic','Clock|UTC 02:00|UTC+07 09:00|UTC 09:00'],
 '11':['Change Desk','Review plan','Ownership|New record|Different owner|Managed record','Zone|Assigned|Neighbor','Change|Add TXT|Delete record'],
 '12':['Warehouse Dispatch','Trace pair','Checkout|Blocked at edge|Denied by application|Healthy','Portal target|Wrong port|Correct port'],
 E13:['Market Street','Check permission','Actor|Visitor|Publisher|Branch staff','Action|Read product|Publish image|Update stock|Manage identity','Target|Own branch|Other branch'],
 E14:['Stock Room','Commit stock update','Operator|A|B','Target|A|B','New quantity|18|55'],
 E15:['Store Transfer','Check release','Storefront|Verified|Unverified','Guest denial|Observed|Missing','Recovery|Verified|Untested','Receiver|Reproduced|Pending'],
 P13:['Order Gateway','Submit order','Order|Valid|Malformed|Wrong owner','Listener|Primary|Secondary','Secondary client trust|Current|Retired'],
 P14:['Finance Reports','Connect','Service|Vendor|Private report','Path|Primary|Backup','Vendor list|Primary only|Both exits','Private route|Included|Excluded'],
 P15:['Policy Library','Retrieve excerpt','Principal|Tenant B|Tenant A','Document|B policy|A policy','Delivery|First|Duplicate','Revision|9|10'],
 P16:['Operations Inbox','Ingest delivery','Batch|Single event|Same event twice|Two actions on one request','Last delivery|On time|Ten minutes late'],
 P17:['Branch Inventory','Read inventory','Primary circuit|Online|Down','Backup circuit|Online|Down','Directory|Reachable|Unavailable','Login|New|Existing session'],
 P18:['Appointment Book','Book and read back','Build|Faulty|Restored','Route|Retired|Current','Read-back|Available|Unavailable'],
 P19:['Pilot Review','Evaluate release','Group mapping|Frozen|Revised','Identity tests|Original|Repeated after revision','Log delay|45 seconds|360 seconds','Backup entitlement|Confirmed|Pending'],
 P20:['Branch Handover','Open dashboard','Path|Primary|Alternate','Actor|Staff|Contractor','Alternate policy|All members|Staff only'],
 ADM:['Scheduled Inventory','Run export','Service token|Created|Missing','Job reference|Old user|Service','Old identity|Active|Disabled'],
 ARC:['Trial Bench','Evaluate 1,000 attempts','Successful p95|600 ms|300 ms|390 ms','Timeouts|0|10|11|110'],
 TTT:['Observer Desk','Score observation','Staff|Observed|Planned','Guest|Documented|Denial observed','Support|Independent|Hint given'],
 'EXAM-A':['North Pier Orders','Inspect transaction','Route|Primary|Standby','Request|GET health|POST order|Read receipt','Stage|Initial|Change authorized|Recovery check','Revision|A|B'],
 'EXAM-Z':['North Pier Finance','Inspect transaction','Route|Primary|Standby','Actor|Employee|Contractor','Stage|Initial|Change authorized|Recovery check','Revision|A|B']
}
export function run(id,[a,b,c,d]=[]) {
 const yes=(ok,y='Pass',n='Hold')=>ok?y:n
 const [service,action,...options]=experiments[id]
 const read=(i,j)=>options[i].split('|')[j+1]
 switch(id){
 case '01':return {'DNS answer':a?'192.0.2.14 · origin':'198.51.100.18 · proxy','DNS time':c?'0 ms':'9 ms','HTTP served by':a?'Origin direct':b?'Edge · HIT':'Origin via edge · MISS','First byte after send':!a&&b?'47 ms':'380 ms'}
 case '02':return {'Browser → edge':d?'Certificate expired':'shop.lab.example · trusted','Origin SAN':d?'No connection':a&&b?'api.lab.example':'shop.lab.example','Origin chain':d?'No connection':a&&c?'Leaf only':'Leaf + intermediate','Checkout':d?'Browser stopped':a&&(b||c)?'526 · certificate validation failed':'200 · payment page'}
 case '03':return {'Action':a===2?c?'Block':'Log':'No form match','HTTP status':a===2&&c?403:200,'Cache':a?'No shared storage':'Eligible · public','Body':a===0?'Poster 27':a===1?'Private order · '+read(1,b):c?'Denied':'Sample accepted'}
 case '04':return {'Latest saved':a?18:17,'Live assignment':a===2?'18 at 100%':'17 at 100%','Response':b===2?'No matching service':'Build '+(b===1?(a?18:17):a===2?18:17)}
 case '05':return {'Operation':c?'Independent object read':'Create '+(a===2?'P2':'P1'),'Result':c===1?'KV · label Express':c===2?'R2 · 4 bytes':b?'500 · DB missing':a===1?'409 · already reserved':'201 · reserved','Rows after sequence':b?'Unverified':c?'No change':a===2?2:1}
 case '06':return {'Approved context':a||c?'Empty':'Central · desk-04','Model calls':a||b||c?0:1,'Reply':a||c?'No approved opening time':b?'Paused · budget reached':'The Central desk opens at 09:00. Source desk-04.'}
 case '07':return {'Login':read(0,a)+' · authenticated','Group':b?'Visitors':a?'staff@campus.example':'Staff object E82','Device':read(3,d)+' · '+read(2,c),'Payroll':b?'Denied · group':c?'Denied · device':'Allowed'}
 case '08':return {'Gateway':c?'Upload blocked':'Passed','Access':c?'No request':a?'Deny':'Allow','Connector':c||a?'No attempt':b?'8081 · connection refused':'8080 · reached','Result':c||a?'403 · policy':b?'502 · unreachable':'200 · maintenance board'}
 case '09':return {'Path':b?'/help':'/upload','Scan':c?'Excluded from inspection':b?'Outside upload rule':a?'Marker found':'No match','Delivery':a&&!b&&!c?'Blocked · no receipt':'Accepted by demo sink'}
 case '10':{const hits=(a?40000:10000)*(b?2:1),bad=(a?40:20)*(c===2?2:1);return {'UTC hour':c===2?'09:00':'02:00','Requests':hits,'Blocks':bad,'Block rate':(100*bad/hits).toFixed(3)+'%'}}
 case '11':return {'Target':read(1,b),'Action':c?'Delete TXT':a===1?'Replace existing TXT':a===2?'Update managed TXT':'Add one TXT','Review':yes(!a&&!b&&!c,'Within create-only ticket','Stop · new approval required')}
 case '12':return {'Checkout • edge':a===2?200:403,'Checkout • origin':a===0?'No HTTP request':a===1?'403 · permission':'200 · order','Portal • Access':'Allow','Portal • connector':b?'200 · inventory online':'502 · connection refused'}
 case 'E13':return {'Requested':read(1,b),'Actor':read(0,a),'Permission':yes(!b||(b===1&&a===1)||(b===2&&a===2&&!c),'Granted','Refused'),'Owner':b===3?'Account admin':b===1?'Release reviewer':b===2?'Inventory service':'Web service'}
 case 'E14':{const qty=[17,54];if(a===b)qty[b]=c?55:18;return {'Starting A / B':'17 / 54','Update':a===b?'200 · committed':'403 · refused','Read back A':qty[0],'Read back B':qty[1]}}
 case 'E15':return {'Public check':read(0,a),'Isolation':read(1,b),'Rollback':read(2,c),'Sign-off':yes(!(a||b||c||d),'Ready for owner review','Hold · incomplete evidence')}
 case 'P13':return {'Health listener':'200 · ready','Schema':a===1?'Rejected':'Valid','Business TLS':a===1?'Not reached':b&&c?'Client certificate rejected':'Verified','Order':a===1?'400 · malformed':b&&c?'Handshake stopped':a===2?'403 · owner':'201 · accepted'}
 case 'P14':return {'Path':a?d?'Outside pilot tunnel':'Private connector':b?'192.0.2.11':'192.0.2.10','Service':a?'10.40.8.19':'Vendor SaaS','Outcome':a?d?'Private route missing':'Report available':b&&!c?'Denied by vendor':'Vendor accepted'}
 case 'P15':return {'Source':a===b?read(1,b)+' · revision '+read(3,d):'Outside permitted tenant','Inference on this delivery':a!==b||c?0:1,'Business effects for this job':a!==b?0:1,'Reply':a!==b?'Abstain':c?'Reuse completed job at this revision':'Approved source at revision '+read(3,d)}
 case 'P16':return {'Received rows':a?2:1,'Unique requests':1,'Distinct actions':a===2?2:1,'Event minute':'08:05 UTC','Last receipt':b?'08:15 UTC':'08:05 UTC'}
 case 'P17':return {'Circuit':a?b?'Offline':'Backup':'Primary','Identity':d?'Session still valid':c?'Directory timeout':'Fresh login','Inventory':yes(!(a&&b)&&(!c||d),'Stock available','Unavailable')}
 case 'P18':return {'Health':'200 · cached 420 s','New booking':!a||!b?'Not committed':'BK-471 committed','Read-back':!a||!b?'No record':c?'Unavailable':'BK-471 confirmed','Incident':a&&b&&!c?'Recovery demonstrated':'Open'}
 case 'P19':return {'Identity evidence':a&&!b?'Stale':'Current','SOC receipt':c?'Late':'Within 5 min','Entitlement':d?'Pending':'Confirmed','Pilot':yes(!(a&&!b||c||d),'Ready for review','Hold')}
 case 'P20':return {'Effective policy':a&&!c?'All members':'Staff only','HTTP':!b||a&&!c?'200 · orders':'403 · denied','Matches access matrix':b&&a&&!c?'No · stop handover':'Yes for this actor'}
 case 'ADM':return {'Actor':b?'Service':'Departing user','Export':b?a?'Credential missing':'Completed':c?'Denied':'Completed','Transition':yes(!a&&b&&c,'New actor verified','Pending')}
 case 'ARC':return {'Attempts':1000,'Completed':1000-[0,10,11,110][b],'Success rate':(100-[0,10,11,110][b]/10).toFixed(1)+'%','p95':read(0,a),'Target · ≥99% and <400 ms':yes(a&&b<=1)}
 case 'TTT':return {'Observed elements':1-a+b,'Evidence mark':(1-a+b)*5+' / 10','Mandatory denial':b?'Verified':'Pending','Independent':yes(!c&&!a&&b,'Demonstrated','Retest')}
 case 'EXAM-A':{
  const tls=a&&!d&&c!==2,mix=d&&b===2&&c!==2
  return {'Health monitor':'200 · dedicated listener','Business listener':b===0?'No business request':tls?'SAN api.lab.example':'SAN orders.lab.example','HTTP status':b===0?200:tls?526:b===1?201:200,'Receipt · requested B':b!==2||tls?'No read':mix?'A · HIT':'B · private','Origin control':b===2?'B':'No receipt query'}
 }
 case 'EXAM-Z':{
  const bad=a&&c!==2
  return {'Fresh login':'Authenticated','Access':b&&!(bad&&d)?'Deny':'Allow','Exit':b&&!(bad&&d)?'No transaction':a?'192.0.2.11':'192.0.2.10','Vendor':b&&!(bad&&d)?'No request':bad&&!d?'403 · source IP':'200 · synthetic report'}
 }
 default: throw new Error('Unknown station')
 }
}
