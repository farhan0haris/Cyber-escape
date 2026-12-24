import {seeded} from './world.js';
export function makeChallenge(sector,index,seed){
 const rng=seeded((seed^Math.imul(index+1,0x9e3779b9))>>>0);
 if(sector===1){
  const ports=[443,22,53],port=ports[index%3],host='10.0.0.'+(20+Math.floor(rng()*60));
  return {title:'FIREWALL / '+(index+1),brief:'Authorize only the requested service for '+host+' (TCP '+port+'). Rules are evaluated top to bottom; first match wins.',kind:'rules',options:['ALLOW '+host+' TCP '+port+'; DENY ALL','ALLOW ANY TCP '+port+'; DENY ALL','DENY ALL; ALLOW '+host+' TCP '+port],answer:0,explain:'A narrow allow rule followed by default deny limits access. A deny-all rule placed first blocks the intended service.'};
 }
 if(sector===2){
  const plain=['NODE','SAFE','LINK'][index%3],shift=1+Math.floor(rng()*5),encode=(s,k)=>[...s].map(c=>String.fromCharCode(65+(c.charCodeAt(0)-65+k+26)%26)).join('');
  return {title:'CRYPTOGRAPHY / KEY '+(index+1),brief:'Training cipher: '+encode(plain,shift)+'. The key is '+shift+'. Shift each letter backward by the key to recover the plaintext.',kind:'cipher',options:[plain,encode(plain,1),encode(plain,26-shift)],answer:0,explain:'A Caesar cipher is reversible with its shift key. It is educational only, not secure modern encryption.'};
 }
 if(sector===3){
  return [
   {title:'INCIDENT RESPONSE / ISOLATION',brief:'Telemetry: workstation W7 is sending repeated suspicious traffic to internal systems. Other hosts are healthy. What action limits spread while preserving evidence?',options:['Isolate W7 from the network; preserve logs','Delete all workstation logs','Disconnect every healthy host permanently'],answer:0,explain:'Targeted isolation contains suspected compromise while preserving evidence for investigation.'},
   {title:'AVAILABILITY / FLOOD CONTROL',brief:'A public service is overloaded by an abnormal surge of requests. Select the mitigation that preserves service for legitimate clients.',options:['Apply rate limiting and upstream traffic filtering','Disable all authentication','Increase logging without mitigating traffic'],answer:0,explain:'Rate limiting and upstream filtering reduce unwanted load; legitimate traffic must still be served.'},
   {title:'RECOVERY / INTEGRITY',brief:'A compromised node must return to service. Which recovery sequence reduces reinfection risk?',options:['Restore a verified clean backup, patch, validate, reconnect','Reconnect before checking integrity','Restore an unverified image and ignore the cause'],answer:0,explain:'Verified recovery, remediation and validation precede reconnection.'}
  ][index%3];
 }
 if(sector===5)return [
 {title:'MALWARE / CONTAINMENT',brief:'A compromised service is spreading malware to adjacent nodes. Choose the first containment action.',options:['Isolate the affected service and preserve evidence','Reconnect every affected host','Delete all audit records'],answer:0,explain:'Network isolation reduces propagation while preserving evidence for analysis.'},
 {title:'VULNERABILITY / REMEDIATION',brief:'Investigation identifies an unpatched dependency as the entry point. Choose a safe remediation.',options:['Apply a verified security update in a controlled environment and validate','Disable update verification','Expose the vulnerable service publicly'],answer:0,explain:'Validated patching removes the known vulnerability without introducing untested changes.'},
 {title:'CREDENTIALS / ERADICATION',brief:'The rogue process used a stolen service credential. Which action removes its continued access?',options:['Revoke the compromised credential, rotate secrets and review permissions','Reuse the same credential indefinitely','Share the secret in the incident report'],answer:0,explain:'Revocation and rotation invalidate stolen credentials; least privilege reduces impact.'}
 ][index%3];
 return [
  {title:'DETECTION / ALERT TRIAGE',brief:'An alert reports repeated failed logins followed by a successful login from an unfamiliar device. Which response is appropriate?',options:['Investigate the session, revoke it if suspicious, preserve logs','Erase authentication logs','Disable detection for the account'],answer:0,explain:'Correlation and session containment help investigate possible account compromise.'},
  {title:'DETECTION / TELEMETRY',brief:'An endpoint stops sending heartbeat events. What should a defender do?',options:['Investigate sensor health and corroborate with other telemetry','Assume no events means no threat','Discard historical telemetry'],answer:0,explain:'Missing telemetry is a visibility gap, not evidence of safety.'},
  {title:'DETECTION / ACCESS REVOCATION',brief:'A simulated access token is confirmed compromised. What action prevents further misuse?',options:['Revoke the token and review associated activity','Extend its expiry','Publish the token in an incident report'],answer:0,explain:'Revocation removes access; reviewing activity helps determine impact.'}
 ][index%3];
}
export function shuffledChallenge(sector,index,seed){
 const c=makeChallenge(sector,index,seed),rng=seeded((seed+index*173+sector*701)>>>0),items=c.options.map((text,i)=>({text,correct:i===c.answer}));
 for(let i=items.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[items[i],items[j]]=[items[j],items[i]];}
 return {...c,options:items.map(x=>x.text),answer:items.findIndex(x=>x.correct)};
}
export function validateAnswer(challenge,choice){return Number.isInteger(choice)&&choice===challenge.answer;}
