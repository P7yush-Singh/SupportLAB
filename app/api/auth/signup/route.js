import {connectDB,User} from '../../../../lib/db.js';
import {signupSchema,json,sameOrigin,readJSON,rateLimit,requestNetworkKey,hashPassword,establishSession,setSessionCookie,publicUser} from '../../../../lib/auth.js';
import {initialState,normalizeState} from '../../../../lib/progress.js';
export const runtime='nodejs';
export async function POST(req){
 if(!sameOrigin(req))return json({error:'Invalid request origin.'},403);
 let parsed;try{parsed=signupSchema.safeParse(await readJSON(req,4096))}catch{return json({error:'Invalid request.'},400)}
 if(!parsed.success)return json({error:'Enter a valid name, email and password (8–72 bytes).'},400);
 const {name,email,password}=parsed.data;
 try{
  await connectDB(); await User.init();
  if(!await rateLimit('signup:'+email,5))return json({error:'Too many attempts. Try again later.'},429);
  const network=requestNetworkKey(req);if(network&&!await rateLimit('signup-network:'+network,30,60*60*1000))return json({error:'Too many attempts. Try again later.'},429);
  const passwordHash=await hashPassword(password);
  const user=await User.create({name,email,passwordHash,progress:initialState});
  const token=await establishSession(user);
  return setSessionCookie(json({user:publicUser(user),progress:normalizeState(user.progress)},201),token);
 }catch(e){if(e?.code===11000)return json({error:'Unable to create this account. If registered, sign in.'},409);
  return json({error:'Account service is temporarily unavailable. Try again later.'},503)}
}
