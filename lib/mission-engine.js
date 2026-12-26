import {missions,getMission,makeMachine,rankLevels,tierInfo,priorities,teams} from './mission-data.js';
const isText=(s,max=600)=>typeof s==='string'&&s.trim().length<=max;
const allowedControls=new Set(['inspect-network','portal-test','queue-check','test-print','outlook-status','webmail-test','outlook-online','send-receive','storage-check','cleanup-temp','app-test','verify-identity','account-status','auth-logs','update-stale','unlock-account','domain-signin','software-status','content-status','vpn-status','cert-status','display-check','cable-check','set-hdmi','display-test','share-test','groups-check','request-check','update-status','event-log','restart','mail-header','link-inspect','user-impact']);
export function validMissionEvent(e){
 if(!e||typeof e!=='object')return false;
 if(e.kind==='command')return typeof e.value==='string'&&e.value.length<=200&&!!e.value.trim();
 if(e.kind==='control')return allowedControls.has(e.value);
 if(e.kind==='contact')return ['scope','changes','permission','identity','impact'].includes(e.value);
 if(e.kind==='hint')return true;
 if(e.kind==='close')return ['resolve','escalate'].includes(e.resolution)&&priorities.includes(e.priority)&&['Incident','Service Request'].includes(e.type)&&teams.includes(e.team)&&['symptom','diagnosis','action','verification'].every(k=>isText(e.notes?.[k],500));
 return false
}
const noteKeys=['symptom','diagnosis','action','verification'];
const timestamp=n=>Number.isFinite(n)&&n>=0?Math.min(253402300799999,Math.floor(n)):0;
const trimEvent=(e,at)=>e.kind==='close'?{kind:'close',resolution:e.resolution,priority:e.priority,type:e.type,team:e.team,notes:Object.fromEntries(['symptom','diagnosis','action','verification'].map(k=>[k,e.notes[k].trim()])),at}:e.kind==='hint'?{kind:'hint',at}:{kind:e.kind,value:e.value.trim(),at};
export function freshRun(now=Date.now()){return {startedAt:timestamp(now),events:[]}}
export function cleanRun(raw){return {startedAt:timestamp(raw?.startedAt),events:(Array.isArray(raw?.events)?raw.events:[]).filter(validMissionEvent).slice(0,180).map(e=>trimEvent(e,timestamp(e.at)))}}
const out=(text,evidence=[],verified=false,extra={})=>({text,evidence,verified,...extra});
function safeChange(sim,mission,requirements,apply,label){
 if(!sim.consent)return out('Change blocked: obtain the requester’s permission and confirm impact before changing this fictional workstation.',[],false,{blocked:true});
 if(!requirements.every(k=>sim.evidence.includes(k)))return out('Change blocked: collect the required diagnostic evidence first.',[],false,{blocked:true});
 if(mission.closure==='escalate')return out('Change blocked: this incident is outside delegated L1 authority. Collect evidence and escalate.',[],false,{blocked:true});
 apply();return out(label,[],false,{changed:true})
}
function ipConfig(m){const n=m.network;if(!n.adapter)return 'Ethernet adapter: Media disconnected';return 'Ethernet adapter Ethernet:\n  DHCP Enabled . . . : '+(n.dhcp?'Yes':'No')+'\n  IPv4 Address. . . : '+(n.lease?'192.0.2.44':'169.254.17.42 (Autoconfiguration)')+'\n  Subnet Mask . . . : '+(n.lease?'255.255.255.0':'255.255.0.0')+'\n  Default Gateway . : '+(n.lease?n.gateway:'(none)')+'\n  DNS Servers . . .: '+(n.lease?n.dns:'(none)')}
function runControl(sim,mission,action){
 const m=sim.machine,n=m.network;const verify=(text,ok,evidence=[])=>out(text,evidence,ok);
 switch(action){
 case 'inspect-network':return out(ipConfig(m),['ipconfig']);
 case 'portal-test':{const ok=n.adapter&&n.lease&&n.dns==='192.0.2.53';return verify(ok?'HTTP 200 — internal portal loaded.':'Internal portal unavailable. Check IP connectivity and name resolution.',ok&&['INC-1001','INC-1002'].includes(mission.id)&&sim.changed,['portal-test'])}
 case 'queue-check':return out('Local Printer queue: '+m.printer.queue.toUpperCase()+'\nPrint Spooler: '+m.printer.spooler,['print-queue']);
 case 'test-print':{const ok=m.printer.spooler==='running';return verify(ok?'Test page printed successfully on the fictional local printer.':'Test page remains pending: print service unavailable.',ok&&mission.id==='INC-1003'&&sim.changed,['print-test'])}
 case 'outlook-status':return out('Outlook desktop: '+(m.mail.offline?'Working Offline; 2 unsent messages':'Connected to Exchange; Outbox clear'),['mail-status']);
 case 'webmail-test':return out('Browser mail: connected; sample send received. Service health normal.',['webmail']);
 case 'outlook-online':if(mission.id!=='INC-1004')return out('This control is not relevant to the current incident.');return safeChange(sim,mission,['mail-status','webmail'],()=>{m.mail.offline=false},'Work Offline switched off. Outlook reconnected.');
 case 'send-receive':return verify(m.mail.offline?'Send/Receive failed: Work Offline active.':'Send/Receive successful; both waiting messages processed.',!m.mail.offline&&mission.id==='INC-1004'&&sim.changed,['mail-test']);
 case 'storage-check':return out('C: free '+m.disk.free+' GB. Eligible temporary cache: '+m.disk.temp+' GB. User documents: protected (not eligible).',['storage-breakdown']);
 case 'cleanup-temp':if(mission.id!=='INC-1005')return out('No cleanup authorized for this incident.');return safeChange(sim,mission,['disk','storage-breakdown'],()=>{m.disk.free=Math.round((m.disk.free+m.disk.temp)*10)/10;m.disk.temp=0},'Eligible temporary cache cleared. User documents preserved.');
 case 'app-test':{const ok=m.disk.free>=5&&!m.updates.pending;return verify(ok?'Application launched and opened a sample document.':'Application test failed: '+(m.disk.free<5?'insufficient disk space':'managed update pending restart'),ok&&['INC-1005','INC-3002'].includes(mission.id)&&sim.changed,['app-test'])}
 case 'verify-identity':if(mission.id!=='INC-2001')return out('Identity verification is not required for this incident.');m.identity.verified=true;return out('Identity verified through approved fictional employee-verification flow. No password or MFA code collected.',['identity']);
 case 'account-status':return out('Domain account learner: '+(m.identity.locked?'Locked':'Unlocked')+'; password policy managed by Identity & Access.',['account']);
 case 'auth-logs':return out(m.identity.stale?'Event 4740: lockout after repeated failed authentication from stale saved mail profile.':'No new lockout events from the saved profile.',['auth-logs']);
 case 'update-stale':if(mission.id!=='INC-2001'||!m.identity.verified)return out('Blocked: verify identity and use approved workflow first.',[],false,{blocked:true});return safeChange(sim,mission,['identity','account','auth-logs'],()=>{m.identity.stale=false},'User updated the stale saved credential through the approved simulated sign-in flow. No secret was collected.');
 case 'unlock-account':if(mission.id!=='INC-2001'||!m.identity.verified||m.identity.stale)return out('Blocked: verify identity and resolve the repeated lockout trigger before unlocking.',[],false,{blocked:true});return safeChange(sim,mission,['identity','account','auth-logs'],()=>{m.identity.locked=false},'Delegated account unlock completed.');
 case 'domain-signin':{const ok=!m.identity.locked&&!m.identity.stale;return verify(ok?'Fictional user signed in; no new failed-authentication event.':'Domain sign-in failed or repeated lockout persisted.',ok&&mission.id==='INC-2001'&&sim.changed,['domain-test'])}
 case 'software-status':return out('Software Center: Reporting Suite 4.2 — Required; '+(m.deployment.prerequisite?'Installed':'Failed (0x80070643). Device eligible.'),['software-center']);
 case 'content-status':return out('Content status: downloaded and verified; distribution point reachable; policy current.',['content']);
 case 'vpn-status':return out(m.vpn.expired?'VPN client: Authentication failed. Error CERT_EXPIRED. Internet connection available.':'VPN client: connected.',['vpn-status']);
 case 'cert-status':return out(m.vpn.expired?'Managed device certificate: expired yesterday. Renewal owner: Endpoint Engineering.':'Device certificate: valid.',['certificate']);
 case 'display-check':return out('Built-in display: working. External display: '+(m.display.input===m.display.cable?'image visible':'No Signal')+'. Selected input: '+m.display.input,['display']);
 case 'cable-check':return out('External cable connected to '+m.display.cable+'. Cable seated securely.',['cable']);
 case 'set-hdmi':if(mission.id!=='INC-2004')return out('Display change not relevant to this incident.');return safeChange(sim,mission,['display','cable'],()=>{m.display.input='HDMI 1'},'External monitor input selected: HDMI 1.');
 case 'display-test':return verify(m.display.input===m.display.cable?'External monitor displays the sample desktop.':'No Signal remains.',m.display.input===m.display.cable&&mission.id==='INC-2004'&&sim.changed,['display-test']);
 case 'share-test':return out(m.share.member?'SMB resource reachable; Access granted.':'SMB server reachable; Access Denied (0x80070005) for Finance share.',['share-test']);
 case 'groups-check':return out(m.share.member?'Current token: Employees, Finance-Share-Readers':'Current token: Employees, Domain Users; Finance-Share-Readers missing.',['groups']);
 case 'request-check':return out('Access request status: no approved Finance entitlement request found. Manager and data-owner authorization required.',['access-request']);
 case 'update-status':return out(m.updates.pending?'Managed cumulative update: installed, Restart required.':'Managed cumulative update: installation complete; no pending restart.',['update-status']);
 case 'event-log':return out('Recent application event: dependency requires pending Windows restart. No evidence of disk corruption.',['event-log']);
 case 'restart':if(mission.id!=='INC-3002')return out('Restart is not authorized for this incident.');return safeChange(sim,mission,['update-status','event-log'],()=>{m.updates.pending=false},'Fictional workstation restarted with confirmed saved work. Managed update completed.');
 case 'mail-header':return out('From: payroll@staff-payroll.example.test\nReply-To: verify-payroll@untrusted.example.test\nAuthentication: SPF fail; DKIM not aligned.',['mail-header']);
 case 'link-inspect':return out('Displayed text: Corporate Payroll. Destination: https://verify-payroll.example.test/portal (fictional). No connection opened.',['link-inspect']);
 case 'user-impact':return out('Requester confirms: no click, download, credential entry or MFA approval.',['user-impact']);
 default:return out('Unsupported workstation action.')
 }
}
function runCommand(sim,mission,raw){
 const cmd=raw.trim().toLowerCase().replace(/\s+/g,' '),m=sim.machine,n=m.network;
 if(/(?:[;&|<>]|`)/.test(cmd))return out('Unsupported syntax. Commands are simulated, not executed.');
 if(cmd==='help')return out('Windows lab reference:\n ipconfig /all     ipconfig /renew\n ping 192.0.2.1    ping example.com\n nslookup intranet.supportlab.test\n netsh interface ip set dns name="Ethernet" source=dhcp\n sc query spooler   net start spooler\n hostname   whoami   systeminfo\n Get-PSDrive C     gpresult /r\n type C:\\Windows\\CCM\\Logs\\AppEnforce.log\n type C:\\Windows\\CCM\\Logs\\AppDiscovery.log\n route print   netstat -an\n Get-PrintJob   Get-WinEvent -LogName System\n Web apps and delegated actions are available in Workstation tools.');
 if(cmd==='hostname')return out(mission.asset);
 if(cmd==='whoami')return out('supportlab\\learner');
 if(cmd==='systeminfo')return out('OS Name: Microsoft Windows 11 Enterprise (simulated)\nHost Name: '+mission.asset+'\nDomain: supportlab.test\nSystem type: x64-based PC');
 if(cmd==='ipconfig'||cmd==='ipconfig /all')return out(ipConfig(m),['ipconfig']);
 if(cmd==='ipconfig /renew'){
  if(mission.id!=='INC-1001')return out('Lease renewal is not the approved remediation for this incident.');
  return safeChange(sim,mission,['ipconfig','gateway-before'],()=>{n.lease=true;n.dns='192.0.2.53';n.dnsAuto=true},'DHCP lease renewed.\n'+ipConfig(m))
 }
 if(cmd==='netsh interface ip set dns name="ethernet" source=dhcp'||cmd==='netsh interface ipv4 set dnsservers name="ethernet" source=dhcp'){
  if(mission.id!=='INC-1002')return out('DNS configuration change is not authorized for this incident.');
  return safeChange(sim,mission,['ipconfig','dns-before','gateway-before'],()=>{n.dnsAuto=true;n.dns='192.0.2.53'},'DNS server configuration restored to DHCP.\n'+ipConfig(m))
 }
 if(cmd==='route print')return out(n.lease?'0.0.0.0/0 via '+n.gateway+'\n192.0.2.0/24 On-link':'No default IPv4 route. Link-local only.',['routes']);
 if(cmd==='netstat -an')return out('TCP  127.0.0.1:3000   LISTENING\nTCP  192.0.2.44:51000  198.51.100.10:443 '+(n.lease?'ESTABLISHED':'UNREACHABLE'));
 let match=cmd.match(/^ping ([a-z0-9.-]{1,100})$/);
 if(match){
  const target=match[1],isGateway=target==='192.0.2.1',external=target==='example.com'||target==='198.51.100.10',internal=target==='intranet.supportlab.test',ipOnly=target==='198.51.100.10'||isGateway;
  if(!isGateway&&!external&&!internal)return out('Unknown fictional target. Use 192.0.2.1, intranet.supportlab.test, example.com or 198.51.100.10.');
  const ok=n.adapter&&n.lease&&(ipOnly||n.dns==='192.0.2.53');const ev=isGateway?(sim.changed?['gateway-after']:['gateway-before']):external?['internet']:['internal-ping'];
  return out(ok?'Pinging '+target+' ['+(isGateway?n.gateway:'198.51.100.10')+']\nReply: bytes=32 time=8ms TTL=64\nSent = 4, Received = 4, Lost = 0':'Ping request failed: '+(!n.lease?'Destination host unreachable; no valid lease.':'Name resolution failed.'),ev,false);
 }
 match=cmd.match(/^nslookup ([a-z0-9.-]{1,100})$/);
 if(match){const target=match[1];if(!['intranet.supportlab.test','example.com'].includes(target))return out('Unknown fictional DNS query. Try intranet.supportlab.test.');
  const ok=n.lease&&n.dns==='192.0.2.53';return out(ok?'Server: lab-dns.supportlab.test\nAddress: 192.0.2.53\nName: '+target+'\nAddress: 198.51.100.10':'DNS request timed out.\nServer: '+n.dns+'\nNo response from resolver.',sim.changed?['dns-after']:['dns-before'],false);
 }
 if(cmd==='sc query spooler')return out('SERVICE_NAME: spooler\n        STATE: '+(m.printer.spooler==='running'?'4 RUNNING':'1 STOPPED'),['spooler']);
 if(cmd==='get-printjob'||cmd==='get-printjob -printername "lab printer"')return runControl(sim,mission,'queue-check');
 if(cmd==='net start spooler'||cmd==='start-service spooler'){
  if(mission.id!=='INC-1003')return out('Spooler change not authorized for this incident.');
  return safeChange(sim,mission,['spooler','print-queue'],()=>{m.printer.spooler='running';m.printer.queue='ready'},'The Print Spooler service started successfully.')
 }
 if(cmd==='get-psdrive c'||cmd==='wmic logicaldisk get size,freespace,caption')return out('Name   Used (GB)   Free (GB)\nC         '+(100-m.disk.free).toFixed(1)+'       '+m.disk.free.toFixed(1),['disk']);
 if(cmd==='gpresult /r'||cmd==='whoami /groups')return runControl(sim,mission,'groups-check');
 if(cmd.endsWith('\\appenforce.log')&&cmd.startsWith('type '))return out('[AppEnforce] Content verified. Installer returned 0x80070643. Prerequisite component missing.',['app-enforce']);
 if(cmd.endsWith('\\appdiscovery.log')&&cmd.startsWith('type '))return out('[AppDiscovery] Reporting Suite not detected. Device requirement check passed.',['app-discovery']);
 if(cmd.endsWith('\\locationservices.log')&&cmd.startsWith('type '))return runControl(sim,mission,'content-status');
 if(cmd==='get-winevent -logname system'||cmd==='eventvwr.msc')return runControl(sim,mission,'event-log');
 return out('Command not supported in this simulated workstation. Type help or use the Workstation tools. No external command was executed.');
}
function contact(sim,mission,value){
 const responses={scope:mission.id==='INC-3003'?'One employee has reported a potentially malicious payroll message; exposure is not yet confirmed. Treat as a high-priority security incident.':'One employee affected; coworkers can continue working. No department-wide outage has been reported.',changes:({ 'INC-1001':'Laptop was powered off overnight and reconnected this morning.', 'INC-1002':'The requester remembers a network settings change during a previous troubleshooting session.', 'INC-1003':'A Windows maintenance session occurred yesterday.', 'INC-1004':'The requester previously worked during a period of poor connectivity.', 'INC-1005':'Several large downloads and updates ran last week.', 'INC-2001':'Password changed this morning; the desktop mail client prompted for credentials.', 'INC-2002':'Software Center recently offered the approved Reporting Suite.', 'INC-2003':'The certificate warning started today; no VPN client change reported.', 'INC-2004':'The monitor and cable were moved to a new desk.', 'INC-3001':'The employee transferred teams yesterday.', 'INC-3002':'A managed update installed today; the employee postponed a restart.', 'INC-3003':'The message arrived unexpectedly and claims urgent payroll action.' })[mission.id],permission:'Requester confirms it is safe to perform approved diagnostic and remediation steps. For a restart, open work is saved. No authority for changes outside L1 scope.',identity:'Requester is available for the approved fictional identity verification workflow. Do not collect a password.',impact:mission.report};
 if(value==='permission')sim.consent=true;
 if(['scope','changes','impact'].includes(value))sim.contacted=true;
 return out(responses[value],value==='impact'&&mission.id==='INC-3003'?['user-impact']:[])
}
const evidenceNames={ipconfig:'IP configuration', 'gateway-before':'Initial gateway test', 'gateway-after':'Gateway retest', 'dns-before':'Initial DNS lookup','dns-after':'DNS retest','portal-test':'Portal test',spooler:'Spooler status','print-queue':'Print queue','print-test':'Test page','mail-status':'Outlook status',webmail:'Webmail test','mail-test':'Send/Receive',disk:'Disk free space','storage-breakdown':'Storage breakdown','app-test':'Application test',account:'Account status','auth-logs':'Authentication logs',identity:'Identity verification','domain-test':'Domain sign-in', 'software-center':'Software Center','app-enforce':'Installation log','app-discovery':'Detection log',content:'Content status',internet:'Internet reachability','vpn-status':'VPN status',certificate:'Certificate status',display:'Display status',cable:'Cable inspection','display-test':'Display test','share-test':'Share access',groups:'Group membership','access-request':'Access request','update-status':'Update status','event-log':'System event log','mail-header':'Message headers','link-inspect':'Link inspection','user-impact':'Requester incident impact',routes:'Routing table','internal-ping':'Internal reachability'};
export const evidenceLabel=id=>evidenceNames[id]||id;
const noteRubrics={
 'INC-1001':[/dhcp|lease|169\.254|apipa/i,/renew|lease|ipconfig/i,/ping|gateway|portal|192\.0\.2/i],
 'INC-1002':[/dns|resolver|name resolution/i,/dhcp|dns|automatic|netsh/i,/lookup|resolv|portal/i],
 'INC-1003':[/spooler|queue|service stopped/i,/start|spooler|service/i,/test page|print|queue/i],
 'INC-1004':[/offline|outbox|connection/i,/online|offline|reconnect/i,/send|receive|sync|outbox/i],
 'INC-1005':[/disk|storage|free space|cache/i,/temp|cache|cleanup|clear/i,/application|launch|free|space/i],
 'INC-2001':[/stale|credential|4740|lockout/i,/credential|unlock|profile/i,/sign.in|auth|lockout|login/i],
 'INC-2002':[/0x80070643|prerequisit|installer|appenforce/i,/packag|escalat|log/i,/prerequisit|package|install|retest/i],
 'INC-2003':[/certificat|cert_expired|expiry|expired/i,/endpoint|escalat|renew|certificate/i,/renew|certificat|vpn|test/i],
 'INC-2004':[/input|hdmi|displayport|cable/i,/hdmi|input|switch/i,/image|display|signal|desktop/i],
 'INC-3001':[/access denied|group|entitlement|0x80070005/i,/identity|escalat|approval|request/i,/approval|permission|group|retest/i],
 'INC-3002':[/restart|update|pending|dependency/i,/restart|reboot|saved/i,/app|update|launch|test/i],
 'INC-3003':[/domain|spoof|phishing|spf|dkim|destination/i,/security|escalat|header|preserv/i,/no click|no interaction|security|triage|contain|monitor/i]
};
function closureResult(sim,mission,e){
 const missing=mission.required.filter(k=>!sim.evidence.includes(k));
 const completeNotes=noteKeys.every(k=>(e.notes[k]||'').trim().length>=12);
 const validResolution=e.resolution===mission.closure&&(e.resolution==='resolve'?sim.changed&&sim.verified&&e.team===mission.team:e.team===mission.team);
 // Network restores require the relevant re-test, not just a success flag.
 const networkVerification=mission.id==='INC-1001'?sim.evidence.includes('gateway-after'):mission.id==='INC-1002'?sim.evidence.includes('dns-after'):true;
 const blockers=[];
 if(!sim.contacted)blockers.push('Contact the requester to assess scope, impact, or recent changes.');
 if(missing.length)blockers.push('Collect '+missing.length+' more essential diagnostic check'+(missing.length===1?'':'s')+'.');
 if(!validResolution||!networkVerification)blockers.push(mission.closure==='resolve'?'Apply the authorized fix and complete the required post-change verification.':'Choose the appropriate escalation team and do not attempt an unauthorized resolution.');
 if(!completeNotes)blockers.push('Complete all four ticket-note fields with meaningful details (at least 12 characters each).');
 if(e.type!=='Incident')blockers.push('Classify this unplanned service interruption as an incident.');
 if(blockers.length)return {ok:false,blockers};
 const priorityCorrect=e.priority===mission.priority;
 const checks=['diagnosis','action','verification'];
 const noteFeedback=checks.flatMap((key,i)=>noteRubrics[mission.id][i].test(e.notes[key])?[]:['Improve the '+key+' note with case-specific technical evidence and details.']);
 const quality=Math.max(65,100-(priorityCorrect?0:10)-sim.hints*5-Math.min(sim.blocked,3)*3-noteFeedback.length*7);
 const xp=Math.round(mission.xp*quality/100);
 return {ok:true,quality,xp,priorityCorrect,noteFeedback,review:mission.review,notes:e.notes,closedAt:e.at,resolution:e.resolution,team:e.team,evidenceCount:sim.evidence.length,evidence:sim.evidence.slice(),hints:sim.hints,blocked:sim.blocked};
}
export function replayMission(mission,raw){
 const run=cleanRun(raw),sim={machine:makeMachine(mission),evidence:[],consent:false,contacted:false,changed:false,verified:false,hints:0,blocked:0,log:[],finished:null,closureError:[]};
 for(const e of run.events){
  if(sim.finished)break;
  let result;
  if(e.kind==='command')result=runCommand(sim,mission,e.value);
  else if(e.kind==='control')result=runControl(sim,mission,e.value);
  else if(e.kind==='contact')result=contact(sim,mission,e.value);
  else if(e.kind==='hint'){
   const hint=mission.hints[Math.min(sim.hints,mission.hints.length-1)];if(sim.hints<mission.hints.length)sim.hints++;result=out(hint)
  }else{
   const c=closureResult(sim,mission,e);
   if(c.ok){sim.finished=c;sim.log.push({kind:'close',label:'Ticket '+(e.resolution==='resolve'?'resolved':'escalated'),text:c.review,at:e.at});break;}
   sim.closureError=c.blockers;sim.log.push({kind:'close',label:'Closure needs more work',text:c.blockers.join('\n'),at:e.at});continue
  }
  sim.closureError=[];
  sim.evidence=[...new Set([...sim.evidence,...result.evidence])];if(result.changed){sim.changed=true;sim.verified=false}if(result.verified)sim.verified=true;if(result.blocked)sim.blocked++;
  sim.log.push({kind:e.kind,label:e.kind==='hint'?'Coach hint':e.value,text:result.text,at:e.at})
 }
 return sim;
}
export const emptyCareer=()=>({runs:{},best:{}});
const bestResult=(f,old)=>({quality:f.quality,xp:f.xp,closedAt:f.closedAt,firstClosedAt:old?.firstClosedAt||old?.closedAt||f.closedAt,resolution:f.resolution,hints:f.hints,evidenceCount:f.evidenceCount,notes:f.notes,evidence:f.evidence,team:f.team});
export function normalizeCareer(raw){
 const runs={},best={};
 for(const m of missions){
  if(raw?.runs?.[m.id])runs[m.id]=cleanRun(raw.runs[m.id]);
  const b=raw?.best?.[m.id];
  if(b&&Number.isFinite(b.quality)&&b.quality>=65&&b.quality<=100&&Number.isFinite(b.closedAt)&&b.closedAt>0){
   best[m.id]={quality:Math.round(b.quality),xp:Math.round(m.xp*Math.round(b.quality)/100),closedAt:timestamp(b.closedAt),firstClosedAt:timestamp(b.firstClosedAt)||timestamp(b.closedAt),resolution:m.closure,hints:Math.max(0,Math.min(3,Number(b.hints)||0)),evidenceCount:Math.max(0,Math.min(50,Number(b.evidenceCount)||0)),notes:noteKeys.every(k=>isText(b.notes?.[k],500))?Object.fromEntries(noteKeys.map(k=>[k,b.notes[k].trim()])):{},evidence:Array.isArray(b.evidence)?[...new Set(b.evidence.filter(k=>typeof k==='string'&&Object.hasOwn(evidenceNames,k)))].slice(0,50):[],team:m.team};
  }
  if(runs[m.id]){const f=replayMission(m,runs[m.id]).finished;if(f&&(!best[m.id]||f.quality>best[m.id].quality))best[m.id]=bestResult(f,best[m.id])}
 }
 return {runs,best};
}
export function missionUnlocked(career,m){const count=Object.keys(career.best).length;return count>=tierInfo[m.tier].need}
export function applyCareer(career,a,now=Date.now()){
 const m=getMission(a.mission);if(!m||!missionUnlocked(career,m))return career;
 if(a.type==='mission-start'){
  if(career.runs[m.id]&&!a.restart)return career;
  return {...career,runs:{...career.runs,[m.id]:freshRun(now)}}
 }
 if(a.type!=='mission-event'||!validMissionEvent(a.event)||!career.runs[m.id])return career;
 const run=career.runs[m.id];if(run.events.length>=180||replayMission(m,run).finished)return career;
 const next={...run,events:[...run.events,trimEvent(a.event,now)]};
 const f=replayMission(m,next).finished;
 const best=f&&(!career.best[m.id]||f.quality>career.best[m.id].quality)?{...career.best,[m.id]:bestResult(f,career.best[m.id])}:career.best;
 return {runs:{...career.runs,[m.id]:next},best};
}
export function careerMetrics(career){
 const results=Object.entries(career.best),xp=results.reduce((n,[,r])=>n+r.xp,0),count=results.length;
 const level=[...rankLevels].reverse().find(r=>xp>=r.min)||rankLevels[0],index=rankLevels.indexOf(level),next=rankLevels[index+1];
 const avg=count?Math.round(results.reduce((n,[,r])=>n+r.quality,0)/count):null;
 const day=ms=>new Date(ms).toISOString().slice(0,10);
 const days=new Set(results.map(([,r])=>day(r.firstClosedAt||r.closedAt)));
 // UTC day streak of first mission completions (replays do not farm streaks).
 let streak=0,t=new Date();if(!days.has(day(t.getTime())))t.setUTCDate(t.getUTCDate()-1);
 while(days.has(day(t.getTime()))){streak++;t.setUTCDate(t.getUTCDate()-1)}
 const badges=[{id:'first',name:'First Resolution',desc:'Resolve your first ticket',earned:results.some(([,r])=>r.resolution==='resolve')},{id:'triage',name:'Escalation Pro',desc:'Escalate an incident to the right team',earned:results.some(([,r])=>r.resolution==='escalate')},{id:'evidence',name:'Evidence Collector',desc:'Complete three missions at 95% quality or better',earned:results.filter(([,r])=>r.quality>=95).length>=3},{id:'independent',name:'Independent Analyst',desc:'Complete a mission without a coach hint',earned:results.some(([,r])=>r.hints===0)},{id:'rotation',name:'Desktop Rotation',desc:'Complete seven distinct missions',earned:count>=7},{id:'master',name:'Lab Specialist',desc:'Complete all twelve missions',earned:count===missions.length}];
 return {xp,count,level,index,next,avg,badges,streak,progress:next?Math.min(100,Math.round((xp-level.min)/(next.min-level.min)*100)):100};
}
