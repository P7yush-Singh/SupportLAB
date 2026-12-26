import {getSession,json,publicUser} from '../../../../lib/auth.js';
import {normalizeState} from '../../../../lib/progress.js';
export const runtime='nodejs';
export async function GET(){
 try{const result=await getSession();return result?json({user:publicUser(result.user),progress:normalizeState(result.user.progress)}):json({user:null});}
 catch{return json({error:'Could not load your account. Try refreshing.'},503)}
}
