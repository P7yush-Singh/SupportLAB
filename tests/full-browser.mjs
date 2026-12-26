import { chromium } from 'playwright';
import serverChromium from '@sparticuz/chromium';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||await serverChromium.executablePath(),args:serverChromium.args.filter(a=>a!=='--disable-web-security')});
const base=process.env.TEST_URL||'http://127.0.0.1:3000',page=await browser.newPage({viewport:{width:1440,height:960}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));await mkdir('test-results',{recursive:true});
try{
 await page.goto(base+'/terminal');
 await page.getByRole('heading',{name:'Command Terminal'}).waitFor();
 await page.getByRole('textbox',{name:'C:\\Users\\learner>'}).fill('ipconfig /all');
 await page.getByRole('button',{name:'Run command'}).click();
 await page.getByText('DNS Servers: 192.0.2.53',{exact:false}).waitFor();
 await page.getByRole('textbox',{name:'C:\\Users\\learner>'}).fill('ping example.com && whoami');
 await page.getByRole('button',{name:'Run command'}).click();
 await page.getByText('Command is not supported',{exact:false}).waitFor();
 await page.screenshot({path:'test-results/terminal.png',fullPage:true});
 await page.goto(base+'/practice'); await page.getByRole('button',{name:'Start practice'}).click();
 await page.getByRole('radio').first().check();await page.getByRole('button',{name:'Submit answer'}).click();
 await page.getByRole('button',{name:'Next question'}).waitFor();await page.getByRole('button',{name:'End session'}).click();await page.getByRole('heading',{name:'Practice summary'}).waitFor();
 await page.goto(base+'/troubleshoot');await page.getByRole('button',{name:'Start lab'}).first().click();
 for(const label of ['Check scope','Inspect IP configuration','Run simulated nslookup','Check another application'])await page.getByRole('button',{name:label}).click();
 await page.getByRole('radio').nth(0).check();await page.getByRole('radio').nth(3).check();
 await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Submit resolution'}).click();await page.getByRole('heading',{name:'Result: 4/4'}).waitFor();
 await page.goto(base+'/tickets');await page.getByRole('button',{name:'Handle ticket'}).first().click();
 await page.getByLabel('Ticket classification').selectOption('Incident');await page.getByLabel('Priority',{exact:true}).selectOption('High');
 await page.getByLabel('Investigation approach').selectOption('Check service health and scope, gather affected users and exact error');
 await page.getByLabel('Next action').selectOption('Escalate');await page.getByLabel('Work notes').fill('Department wide outage, gather scope and service evidence.');await page.getByLabel('Closure or escalation summary').fill('Escalate with verified business impact.');await page.getByRole('button',{name:'Review and submit ticket'}).click();await page.getByRole('heading',{name:'Decision score: 4/4'}).waitFor();
 await page.goto(base+'/interview');await page.getByRole('button',{name:'Start interview'}).click();await page.getByLabel('Your answer').fill('A sample explanation for the mock interview.');await page.getByRole('button',{name:'Review model answer'}).click();await page.getByLabel('How closely did your answer match?').selectOption('1');await page.getByRole('button',{name:'Next question'}).click();await page.getByText('Question 2 of 5',{exact:true}).waitFor();
 await page.goto(base+'/knowledge');await page.getByRole('textbox',{name:'Search knowledge articles'}).fill('DNS');await page.getByRole('button',{name:/DNS, DHCP and IP connectivity/}).click();await page.getByText('Diagnostic workflow',{exact:true}).waitFor();
 await page.goto(base+'/tutor');await page.getByRole('textbox',{name:'What would you like to understand?'}).fill('DNS troubleshooting');await page.getByRole('button',{name:'Ask tutor'}).click();await page.getByRole('heading',{name:'DNS, DHCP and IP connectivity'}).waitFor();
 await page.goto(base+'/progress');await page.getByRole('heading',{name:'Recent practice activity'}).waitFor();
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('supportlab.v1')).attempts.length===4);
 assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('supportlab.v1')).commands.includes('ipconfig /all')));
 await page.goto(base+'/signup');await page.getByRole('heading',{name:'Create your account'}).waitFor();
 await page.getByLabel('Full name').fill('Test learner');await page.getByLabel('Email address').fill('test@example.test');await page.getByLabel('Password',{exact:true}).fill('correct-horse-123');await page.getByRole('button',{name:'Create account',exact:true}).click();await page.getByRole('alert').filter({hasText:'Account service is temporarily unavailable'}).waitFor({timeout:20000});
 const denied=await page.evaluate(async()=>{const r=await fetch('/api/progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'theme',value:'dark'})});return r.status});assert.equal(denied,401);
 await page.setViewportSize({width:390,height:844});
 for(const path of ['/','/learn','/practice','/troubleshoot','/tickets','/terminal','/interview','/knowledge','/tutor','/progress','/signin','/signup']){
  await page.goto(base+path);await page.locator('main h1').waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),path+' overflows mobile');
 }
 assert.deepEqual(errors,[]); console.log('PASS: terminal, quiz, simulator, ticket lab, mock interview, knowledge base, offline tutor, analytics, persisted progress, account outage handling, protected progress API and mobile routes.');
}finally{await browser.close()}
