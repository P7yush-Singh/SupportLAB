import {randomBytes,createHash} from 'node:crypto';
import {cookies} from 'next/headers';
import {NextResponse} from 'next/server';
import bcrypt from 'bcryptjs';
import {z} from 'zod';
import {connectDB,User,Session,RateLimit} from './db.js';

export const COOKIE='supportlab_session';
const SESSION_SECONDS=60*60*24*14;
const hash=s=>createHash('sha256').update(s).digest('hex');
const email=z.string().trim().toLowerCase().email().max(254);
const password=z.string().min(8).max(72).refine(s=>Buffer.byteLength(s,'utf8')<=72,'Password must be at most 72 bytes');
export const signupSchema=z.object({name:z.string().trim().min(2).max(60),email,password}).strict();
export const signinSchema=z.object({email,password:z.string().min(1).max(72).refine(s=>Buffer.byteLength(s,'utf8')<=72)}).strict();
export const publicUser=user=>({id:String(user._id),name:user.name,email:user.email});
export function json(data,status=200){return NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}})}
export function sameOrigin(req){
 const origin=req.headers.get('origin');
 if(!origin||req.headers.get('sec-fetch-site')==='cross-site')return false;
 try{
  const actual=new URL(origin);
  if(process.env.APP_URL)return actual.origin===new URL(process.env.APP_URL).origin;
  const requestURL=new URL(req.url);
  if(actual.origin===requestURL.origin)return true;
  // Next may use an internal localhost URL when serving a public Host header.
  const host=req.headers.get('host');
  const proto=(req.headers.get('x-forwarded-proto')||requestURL.protocol.replace(':','')).split(',')[0].trim()+':';
  return !!host && actual.host===host && actual.protocol===proto && ['http:','https:'].includes(proto);
 }catch{return false}
}
export async function readJSON(req,max=32768){
 const type=req.headers.get('content-type')||'';
 if(!type.includes('application/json'))throw new Error('Invalid JSON content type');
 const declared=Number(req.headers.get('content-length')||0);
 if(declared>max)throw new Error('Request too large');
 const text=await req.text();if(Buffer.byteLength(text)>max)throw new Error('Request too large');
 return JSON.parse(text);
}
export async function rateLimit(key,limit=8,windowMs=15*60*1000){
 const bucket=Math.floor(Date.now()/windowMs);
 const id=hash(key)+':'+bucket;
 const row=await RateLimit.findOneAndUpdate({_id:id},{$inc:{count:1},$setOnInsert:{expiresAt:new Date((bucket+2)*windowMs)}},{upsert:true,returnDocument:'after'});
 return row.count<=limit;
}
export function requestNetworkKey(req){return (req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||'').split(',')[0].trim().slice(0,100)}
export async function hashPassword(password){return bcrypt.hash(password,12)}
// A fixed dummy hash reduces account-existence timing differences.
const DUMMY_HASH='$2b$12$C6UzMDM.H6dfI/f/IKcEe.5sLnrTfqgdpX9VdQRap8s8ehv0uFq8G';
export async function checkPassword(password,passwordHash){return bcrypt.compare(password,passwordHash||DUMMY_HASH)}
export async function establishSession(user){
 await Session.init();
 const token=randomBytes(32).toString('base64url');
 await Session.create({tokenHash:hash(token),userId:user._id,expiresAt:new Date(Date.now()+SESSION_SECONDS*1000)});
 return token
}
export function setSessionCookie(res,token){
 res.cookies.set(COOKIE,token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:SESSION_SECONDS});
 return res;
}
export async function getToken(){return (await cookies()).get(COOKIE)?.value||''}
export async function getSession(){
 const token=await getToken();
 if(!/^[A-Za-z0-9_-]{43}$/.test(token))return null;
 await connectDB();
 const session=await Session.findOne({tokenHash:hash(token),expiresAt:{$gt:new Date()}}).lean();
 if(!session)return null;
 const user=await User.findById(session.userId).lean();
 return user?{user,session}:null;
}
export async function invalidateSession(){const token=await getToken();if(token){await connectDB();await Session.deleteOne({tokenHash:hash(token)})}}
export function clearCookie(res){res.cookies.set(COOKIE,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:0});return res}
