import {json,sameOrigin,invalidateSession,clearCookie} from '../../../../lib/auth.js';
export const runtime='nodejs';
export async function POST(req){
 if(!sameOrigin(req))return json({error:'Invalid request origin.'},403);
 try{await invalidateSession();return clearCookie(json({ok:true}))}
 catch{return json({error:'Could not sign out securely. Try again.'},503)}
}
