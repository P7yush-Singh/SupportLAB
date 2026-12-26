import {connectDB,User} from '../../../../lib/db.js';
import {signinSchema,json,sameOrigin,readJSON,rateLimit,requestNetworkKey,checkPassword,establishSession,setSessionCookie,publicUser} from '../../../../lib/auth.js';
import {normalizeState} from '../../../../lib/progress.js';
export const runtime='nodejs';
export async function POST(req){
 if(!sameOrigin(req))return json({error:'Invalid request origin.'},403);
 let parsed;try{parsed=signinSchema.safeParse(await readJSON(req,4096))}catch{return json({error:'Invalid request.'},400)}
 if(!parsed.success)return json({error:'Invalid email or password.'},401);
 try{
  await connectDB();
  const {email,password}=parsed.data;
  if(!await rateLimit('signin:'+email,8))return json({error:'Too many attempts. Try again later.'},429);
  const network=requestNetworkKey(req);if(network&&!await rateLimit('signin-network:'+network,80,60*60*1000))return json({error:'Too many attempts. Try again later.'},429);
  const user=await User.findOne({email}).select('+passwordHash');
  const valid=await checkPassword(password,user?.passwordHash);
  if(!user||!valid)return json({error:'Invalid email or password.'},401);
  const token=await establishSession(user);
  return setSessionCookie(json({user:publicUser(user),progress:normalizeState(user.progress)}),token)
 }catch{return json({error:'Account service is temporarily unavailable. Try again later.'},503)}
}
