import {getSession,json,sameOrigin,readJSON} from '../../../lib/auth.js';
import {User} from '../../../lib/db.js';
import {normalizeState,reduceProgress,validAction} from '../../../lib/progress.js';
export const runtime='nodejs';
export async function POST(req){
 if(!sameOrigin(req))return json({error:'Invalid request origin.'},403);
 let action;try{action=await readJSON(req,8192)}catch{return json({error:'Invalid request.'},400)}
 if(!validAction(action))return json({error:'Invalid progress action.'},400);
 try{
  const session=await getSession();if(!session)return json({error:'Sign in again to sync your progress.'},401);
  for(let i=0;i<4;i++){
   const user=await User.findById(session.user._id).lean();if(!user)return json({error:'Account no longer exists.'},401);
   const state=reduceProgress(normalizeState(user.progress),action);
   const result=await User.updateOne({_id:user._id,revision:user.revision},{$set:{progress:state},$inc:{revision:1}});
   if(result.matchedCount===1)return json({progress:state})
  }
  return json({error:'Progress changed on another device. Refresh and try again.'},409)
 }catch{return json({error:'Could not sync progress. Retry when connected.'},503)}
}
