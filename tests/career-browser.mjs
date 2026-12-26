import {chromium} from 'playwright';
import serverChromium from '@sparticuz/chromium';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||await serverChromium.executablePath(),args:serverChromium.args.filter(a=>a!=='--disable-web-security')});
const base=process.env.TEST_URL||'http://127.0.0.1:3000',page=await browser.newPage({viewport:{width:1440,height:960}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));await mkdir('test-results',{recursive:true});
const tab=name=>page.getByRole('tab',{name,exact:true}).click();
async function cmd(value,output){await page.getByRole('textbox',{name:'Windows command'}).fill(value);await page.getByRole('button',{name:'Run command'}).click();await page.getByText(output,{exact:false}).last().waitFor();}
async function notes(){
 await tab('Ticket notes');
 for(const [label,value] of [['Classification','Incident'],['Priority','P3 - Medium'],['Outcome','resolve'],['Assignment group','Service Desk']])await page.getByLabel(label,{exact:true}).selectOption(value);
 for(const [label,value] of [['Symptoms & impact','One employee unable to access internal sites.'],['Diagnosis & evidence','APIPA address indicated DHCP lease failed.'],['Action taken or escalation','Renewed DHCP lease after obtaining permission.'],['Verification & next steps','Gateway ping succeeded and the internal portal loaded.']])await page.getByLabel(label,{exact:true}).fill(value);
 await page.getByRole('button',{name:'Submit case for review'}).click();
}
try{
 await page.goto(base);await page.getByRole('heading',{name:'Build your support skills.'}).waitFor();await page.getByText('5 unlocked incidents ready for your investigation.').waitFor();await page.screenshot({path:'test-results/career-dashboard.png',fullPage:true});
 await page.getByRole('link',{name:'Service Desk Queue',exact:true}).click();await page.getByRole('heading',{name:'Service desk queue'}).waitFor();await page.waitForFunction(()=>document.querySelectorAll('.mission-card').length===12);
 await page.getByRole('button',{name:'Locked',exact:true}).click();assert.equal(await page.locator('.mission-card').count(),7);
 await page.locator('.mission-card').filter({hasText:'Account repeatedly locks'}).click();await page.getByRole('heading',{name:'Rotation is locked'}).waitFor();
 await page.goto(base+'/missions/INC-1001');await page.getByRole('button',{name:'Accept ticket',exact:true}).click();
 await page.getByRole('button',{name:/Who is affected/}).click();await page.getByText('One employee affected',{exact:false}).waitFor();
 await page.getByRole('button',{name:/Request permission to make changes/}).click();await page.getByText('Requester confirms it is safe',{exact:false}).waitFor();
 await tab('Terminal');await cmd('ipconfig /all','169.254.17.42');await cmd('ping 192.0.2.1','Destination host unreachable');
 await page.screenshot({path:'test-results/workbench-terminal.png',fullPage:true});
 await notes();await page.getByRole('alert').filter({hasText:'Case is not ready to close'}).waitFor();assert.equal(await page.locator('.outcome-hero').count(),0);
 await tab('Terminal');await cmd('ipconfig /renew','DHCP lease renewed');await cmd('ping 192.0.2.1','Received = 4');
 await tab('Workstation');await page.getByRole('button',{name:/Test internal portal/}).click();await page.getByText('HTTP 200 — internal portal loaded.',{exact:true}).waitFor();
 await page.reload();await page.getByText('Post-change test passed',{exact:true}).waitFor();assert.ok(await page.locator('.checklist .checked').count()>=4);
 await notes();await page.getByRole('heading',{name:'Incident successfully resolved.'}).waitFor();await page.getByText('100%',{exact:true}).waitFor();await page.screenshot({path:'test-results/workbench-result.png',fullPage:true});
 await page.getByRole('link',{name:'Career Record',exact:true}).click();await page.getByRole('heading',{name:'Career record'}).waitFor();await page.getByText('First Resolution',{exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('supportlab.v1')).career.best['INC-1001'].xp),100);
 await page.locator('.portfolio-details summary').click();await page.getByText('APIPA address indicated DHCP lease failed.',{exact:true}).waitFor();
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export case notes'}).click();assert.equal((await download).suggestedFilename(),'supportlab-case-portfolio.txt');
 await page.goto(base+'/missions/INC-1001');await page.getByRole('button',{name:'Retry case'}).click();await page.getByRole('button',{name:'Restart case',exact:true}).click();await page.getByRole('heading',{name:'Contact requester'}).waitFor();
 await tab('Terminal');await cmd('ipconfig /all','169.254.17.42');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('supportlab.v1')).career.best['INC-1001'].xp),100);
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0)});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'workbench mobile overflow');
 await page.screenshot({path:'test-results/career-mobile.png',fullPage:true});
 await tab('Ticket notes');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'notes mobile overflow');
 await page.goto(base);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'dashboard mobile overflow');
 assert.deepEqual(errors,[]);
 console.log('PASS: career queue and locks, valid stateful commands and output, premature closure prevention, recorded evidence, reload, closure/XP, retry restoration and best-score persistence, mobile layout, no page errors.');
}catch(e){console.error('Career test page:',page.url(),(await page.locator('main').innerText()).slice(0,1400));throw e}finally{await browser.close()}
