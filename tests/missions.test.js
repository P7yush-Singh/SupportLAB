import test from 'node:test';
import assert from 'node:assert/strict';
import {missions,getMission} from '../lib/mission-data.js';
import {applyCareer,emptyCareer,replayMission,careerMetrics,missionUnlocked,validMissionEvent} from '../lib/mission-engine.js';
import {reduceProgress,initialState,normalizeState,validAction} from '../lib/progress.js';
const command=value=>({kind:'command',value}),control=value=>({kind:'control',value}),contact=value=>({kind:'contact',value});
const scripts={
 'INC-1001':[command('ipconfig /all'),command('ping 192.0.2.1'),command('ipconfig /renew'),command('ping 192.0.2.1'),control('portal-test')],
 'INC-1002':[command('ipconfig /all'),command('ping 192.0.2.1'),command('nslookup intranet.supportlab.test'),command('netsh interface ip set dns name="Ethernet" source=dhcp'),command('nslookup intranet.supportlab.test'),control('portal-test')],
 'INC-1003':[command('sc query spooler'),control('queue-check'),command('net start spooler'),control('test-print')],
 'INC-1004':[control('outlook-status'),control('webmail-test'),control('outlook-online'),control('send-receive')],
 'INC-1005':[command('Get-PSDrive C'),control('storage-check'),control('cleanup-temp'),control('app-test')],
 'INC-2001':[control('verify-identity'),control('account-status'),control('auth-logs'),control('update-stale'),control('unlock-account'),control('domain-signin')],
 'INC-2002':[control('software-status'),control('content-status'),command('type C:\\Windows\\CCM\\Logs\\AppEnforce.log'),command('type C:\\Windows\\CCM\\Logs\\AppDiscovery.log')],
 'INC-2003':[command('ping example.com'),control('vpn-status'),control('cert-status')],
 'INC-2004':[control('display-check'),control('cable-check'),control('set-hdmi'),control('display-test')],
 'INC-3001':[control('share-test'),control('groups-check'),control('request-check')],
 'INC-3002':[control('update-status'),control('event-log'),control('restart'),control('app-test')],
 'INC-3003':[control('mail-header'),control('link-inspect'),control('user-impact')]
};
const notes={
 'INC-1001':['DHCP expired IP lease; APIPA detected.','Renewed DHCP lease with user permission.','Gateway ping and internal portal succeeded.'],
 'INC-1002':['Configured DNS resolver timed out.','Restored DNS from DHCP with consent.','Hostname lookup and portal loaded.'],
 'INC-1003':['Local Print Spooler service stopped.','Started local spooler service with consent.','Test page printed successfully.'],
 'INC-1004':['Desktop Outlook was in offline mode.','Turned off Work Offline and reconnected.','Send/Receive completed, outbox clear.'],
 'INC-1005':['Free disk space too low due to cache.','Cleared eligible temporary cache files.','Application launch and free space verified.'],
 'INC-2001':['Stale saved credential caused account lockout.','Updated saved mail profile, unlocked account.','Domain sign-in succeeded, no new lockout.'],
 'INC-2002':['Installer failed 0x80070643, missing prerequisite.','Escalated installation and detection log to packaging.','Packaging team to review prerequisite and retest.'],
 'INC-2003':['Managed device certificate expired.','Escalated certificate expiry to Endpoint Engineering.','Renew managed certificate and test VPN.'],
 'INC-2004':['Monitor input mismatched connected HDMI cable.','Switched monitor input to HDMI with permission.','External display now shows desktop image.'],
 'INC-3001':['Finance share reachable; group entitlement missing.','Sent authorization and approval evidence to Identity.','Obtain approval and retest share permission.'],
 'INC-3002':['Pending Windows update restart blocked app.','Confirmed saved work; performed approved restart.','Windows Update complete and app launched.'],
 'INC-3003':['SPF fail, spoofed domain and suspicious destination.','Preserved header and escalated to Security Operations.','No click or interaction; security team triage next.']
};
const close=(m,changes={})=>({kind:'close',type:'Incident',priority:m.priority,resolution:m.closure,team:m.team,notes:{symptom:m.report,diagnosis:notes[m.id][0],action:notes[m.id][1],verification:notes[m.id][2]},...changes});
const begin=(career,m,restart=false)=>applyCareer(career,{type:'mission-start',mission:m.id,restart});
const event=(career,m,e)=>applyCareer(career,{type:'mission-event',mission:m.id,event:e});
const solve=(career,m,{hint=false,restart=false}={})=>{career=begin(career,m,restart);for(const e of [contact('scope'),contact('permission'),...(hint?[{kind:'hint'}]:[]),...scripts[m.id],close(m)])career=event(career,m,e);return career};
test('every one of the twelve tickets is solvable through its correct practical workflow',()=>{
 let career=emptyCareer();for(const m of missions){assert.ok(missionUnlocked(career,m),m.id+' should unlock');career=solve(career,m);const sim=replayMission(m,career.runs[m.id]);assert.ok(sim.finished,m.id+': '+JSON.stringify(sim.closureError));assert.equal(sim.finished.quality,100,m.id);assert.equal(sim.finished.xp,m.xp);if(m.closure==='resolve'){assert.ok(sim.changed);assert.ok(sim.verified)}else{assert.equal(sim.changed,false);assert.equal(sim.finished.team,m.team)}}
 const metrics=careerMetrics(career);assert.equal(metrics.count,12);assert.equal(metrics.xp,1750);assert.equal(metrics.level.name,'SupportLAB Specialist');assert.ok(metrics.badges.every(b=>b.earned));
});
test('unsafe changes blocked before permission and diagnosis; successful verification requires changed state',()=>{
 const m=getMission('INC-1001');let career=begin(emptyCareer(),m);
 career=event(career,m,command('ipconfig /renew'));let sim=replayMission(m,career.runs[m.id]);assert.equal(sim.machine.network.lease,false);assert.equal(sim.blocked,1);
 career=event(career,m,contact('permission'));career=event(career,m,command('ipconfig /renew'));sim=replayMission(m,career.runs[m.id]);assert.equal(sim.machine.network.lease,false);assert.equal(sim.blocked,2);
 career=event(career,m,close(m));sim=replayMission(m,career.runs[m.id]);assert.equal(sim.finished,null);assert.ok(sim.closureError.length>=2);assert.equal(careerMetrics(career).xp,0);
 for(const e of [contact('scope'),command('ipconfig /all'),command('ping 192.0.2.1'),command('ipconfig /renew'),control('portal-test'),close(m)])career=event(career,m,e);
 assert.equal(replayMission(m,career.runs[m.id]).finished,null,'gateway retest is mandatory');
 career=event(career,m,command('ping 192.0.2.1'));career=event(career,m,close(m));assert.equal(career.best[m.id].quality,94);
});
test('wrong escalation and fictional shell injection cannot grant XP',()=>{
 let career=emptyCareer();for(const m of missions.slice(0,3))career=solve(career,m);
 const m=getMission('INC-2002');career=begin(career,m);for(const e of [contact('scope'),...scripts[m.id],command('whoami && ipconfig /renew'),close(m,{team:'Network Operations'})])career=event(career,m,e);
 const sim=replayMission(m,career.runs[m.id]);assert.equal(sim.finished,null);assert.ok(sim.log.some(l=>l.text.includes('Unsupported syntax')));assert.equal(career.best[m.id],undefined);
 career=event(career,m,close(m));assert.ok(career.best[m.id]);assert.equal(career.best[m.id].xp,160);
});
test('rank gates, best-only rewards, invalid actions, persistence, and coach penalties',()=>{
 let career=emptyCareer();const m=missions[0],later=getMission('INC-2001');assert.equal(missionUnlocked(career,later),false);assert.deepEqual(begin(career,later),career);
 career=solve(career,m,{hint:true});assert.equal(career.best[m.id].quality,95);assert.equal(careerMetrics(career).xp,95);
 career=solve(career,m,{restart:true});assert.equal(careerMetrics(career).xp,100);career=solve(career,m,{restart:true,hint:true});assert.equal(careerMetrics(career).xp,100);
 let state={...initialState,career};assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(state))),state);
 assert.equal(validAction({type:'mission-event',mission:'INC-1001',event:{kind:'award',xp:9999}}),false);
 assert.equal(validMissionEvent({kind:'command',value:'x'.repeat(201)}),false);
 state=reduceProgress(state,{type:'reset'});assert.equal(careerMetrics(state.career).xp,0);
});
test('generic notes are penalized, priority influences quality; notes are required',()=>{
 const m=missions[0];let career=begin(emptyCareer(),m);
 for(const e of [contact('scope'),contact('permission'),...scripts[m.id],close(m,{notes:{symptom:'short',diagnosis:'short',action:'short',verification:'short'}})])career=event(career,m,e);
 assert.equal(replayMission(m,career.runs[m.id]).finished,null);
 career=event(career,m,close(m,{priority:'P1 - Critical',notes:{symptom:'Issue reported by employee',diagnosis:'Generic note without evidence',action:'Generic note without evidence',verification:'Generic note without evidence'}}));
 const f=replayMission(m,career.runs[m.id]).finished;assert.equal(f.noteFeedback.length,3);assert.equal(f.quality,69);
});
