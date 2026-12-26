import {chromium} from 'playwright';
import serverChromium from '@sparticuz/chromium';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
const uri=process.env.TEST_MONGODB_URI;
if(!uri||!uri.startsWith('mongodb://127.0.0.1:'))throw new Error('Use a disposable local MongoDB test instance.');
const base=process.env.TEST_URL||'http://127.0.0.1:3000';
const dbName=process.env.TEST_MONGODB_DB||'supportlab_e2e';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||await serverChromium.executablePath(),args:serverChromium.args.filter(a=>a!=='--disable-web-security')});
const context=await browser.newContext(),page=await context.newPage();
page.on('response',r=>{if(r.url().includes('/api/auth/'))console.log('Auth API',new URL(r.url()).pathname,r.status())});
const unique=Date.now(),emailA='learner-a-'+unique+'@example.test',emailB='learner-b-'+unique+'@example.test',password='Test-password-123!';
async function signup(name,email){await page.goto(base+'/signup');await page.getByLabel('Full name').fill(name);await page.getByLabel('Email address').fill(email);await page.getByLabel('Password',{exact:true}).fill(password);await page.getByRole('button',{name:'Create account',exact:true}).click();await page.getByRole('heading',{name:'Build your support skills.'}).waitFor({timeout:25000});await page.getByText('Welcome, '+name+'. Your account workspace is ready.',{exact:true}).waitFor()}
async function signin(email){await page.goto(base+'/signin');await page.getByLabel('Email address').fill(email);await page.getByLabel('Password',{exact:true}).fill(password);await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.getByRole('heading',{name:'Build your support skills.'}).waitFor({timeout:25000})}
async function signout(){await page.getByRole('button',{name:'Sign out',exact:true}).click();await page.getByRole('heading',{name:'Build your support skills.'}).waitFor();await page.getByRole('link',{name:'Create account',exact:true}).waitFor()}
try{
 await signup('Learner A',emailA);
 const cookie=(await context.cookies()).find(c=>c.name==='supportlab_session');assert.ok(cookie?.httpOnly);assert.ok(cookie?.secure);assert.equal(cookie.sameSite,'Lax');
 await page.goto(base+'/learn/dns-dhcp');await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByRole('button',{name:'Saved',exact:true}).waitFor();
 await page.getByRole('button',{name:'Mark topic complete'}).click();await page.getByRole('button',{name:'Completed · Undo'}).waitFor();
 await page.goto(base+'/progress');await page.getByRole('heading',{name:'1 of 10 starter topics'}).waitFor();
 await signout();assert.equal((await context.cookies()).some(c=>c.name==='supportlab_session'),false);
 await signup('Learner B',emailB);await page.goto(base+'/progress');await page.getByRole('heading',{name:'0 of 10 starter topics'}).waitFor();await signout();
 await signin(emailA);await page.goto(base+'/learn/dns-dhcp');await page.getByRole('button',{name:'Saved',exact:true}).waitFor();await page.getByRole('button',{name:'Completed · Undo'}).waitFor();
 const denied=await context.request.post(base+'/api/progress',{headers:{Origin:'https://not-supportlab.example'},data:{type:'reset'}});assert.equal(denied.status(),403);
 await mongoose.connect(uri,{dbName});
 const user=await mongoose.connection.db.collection('users').findOne({email:emailA});assert.ok(user.passwordHash.startsWith('$2'));assert.notEqual(user.passwordHash,password);assert.deepEqual(user.progress.completed,['dns-dhcp']);
 const storedSession=await mongoose.connection.db.collection('sessions').findOne({userId:user._id});assert.ok(storedSession.tokenHash.length===64);assert.notEqual(storedSession.tokenHash,cookie.value);
 await signout();assert.equal(await mongoose.connection.db.collection('sessions').countDocuments({userId:user._id}),0);
 const invalid=await context.request.post(base+'/api/auth/signin',{headers:{Origin:base},data:{email:emailA,password:'not-the-password'}});assert.equal(invalid.status(),401);
 console.log('PASS: real MongoDB signup/signin, hashed passwords, secure cookies, stored token hashes, revocation, per-user progress isolation, persistence, invalid password and CSRF protection.');
}catch(e){console.error('Account test page:',await page.url(),(await page.locator('main').innerText()).slice(0,700));throw e}finally{await browser.close();await mongoose.disconnect()}
