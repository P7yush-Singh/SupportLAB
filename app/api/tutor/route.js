import {json,sameOrigin,readJSON,getSession,rateLimit} from '../../../lib/auth.js';
import {searchTopics} from '../../../lib/topics.js';
export const runtime='nodejs';
export async function GET(){return json({configured:!!(process.env.GEMINI_API_KEY&&process.env.GEMINI_MODEL)})}
export async function POST(req){
 if(!sameOrigin(req))return json({error:'Invalid request origin.'},403);
 if(!process.env.GEMINI_API_KEY||!process.env.GEMINI_MODEL)return json({error:'AI tutor is not configured; use the built-in guide.'},503);
 let input;try{input=await readJSON(req,8192)}catch{return json({error:'Invalid request.'},400)}
 const question=typeof input.question==='string'?input.question.trim():'';
 if(question.length<5||question.length>1200)return json({error:'Enter a question of 5–1200 characters.'},400);
 try{
  const session=await getSession();if(!session)return json({error:'Sign in to use the optional AI tutor.'},401);
  if(!await rateLimit('tutor:'+session.user._id,15,60*60*1000))return json({error:'Hourly tutor limit reached. Try again later.'},429);
  const model=process.env.GEMINI_MODEL.replace(/^models\//,'');
  if(!/^[A-Za-z0-9._-]+$/.test(model))return json({error:'AI model configuration is invalid.'},503);
  const matches=searchTopics({query:question}).slice(0,3);
  const body={systemInstruction:{parts:[{text:'You are an IT support training tutor. Teach safe diagnostics and authorized troubleshooting. Never request credentials or real corporate information. Explain assumptions, likely causes, verification and escalation. Do not execute commands. Use concise plain text and label uncertainty.'}]},contents:[{role:'user',parts:[{text:question+(matches.length?'\nRelevant course context: '+matches.map(t=>t.title+': '+t.concept).join('\n'):'')}]}],generationConfig:{maxOutputTokens:800,temperature:0.4}};
  const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
  if(!response.ok)return json({error:'AI provider is currently unavailable. Use the built-in guide.'},502);
  const data=await response.json();const answer=data.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('\n').trim();
  return answer?json({answer}):json({error:'No answer was returned. Try a different question.'},502)
 }catch{return json({error:'AI tutor is temporarily unavailable.'},503)}
}
