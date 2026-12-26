import {getTopic} from './topics.js';
import {getQuestion,getScenario,getTicket,getInterview,terminalCommands} from './lab-data.js';
import {getMission} from './mission-data.js';
import {emptyCareer,normalizeCareer,validMissionEvent,applyCareer} from './mission-engine.js';
export const KEY='supportlab.v1';
export const initialState={completed:[],bookmarks:[],recent:[],theme:'light',attempts:[],commands:[],career:emptyCareer()};
const validIds=ids=>Array.isArray(ids)?[...new Set(ids.filter(id=>typeof id==='string'&&getTopic(id)))]:[];
const validCommandIds=new Set(terminalCommands.map(([cmd])=>cmd.toLowerCase()));
const validAttemptId=id=>typeof id==='string'&&/^[a-z0-9-]{8,80}$/i.test(id);
const findTarget=(type,id)=>type==='quiz'?getQuestion(id):type==='scenario'?getScenario(id):type==='ticket'?getTicket(id):type==='interview'?getInterview(id):null;
function sanitizeAttempt(a){
 if(!a||!validAttemptId(a.id)||!findTarget(a.type,a.target))return null;
 if(!Number.isFinite(a.score)||!Number.isFinite(a.total)||a.score<0||a.total<1||a.total>10||a.score>a.total)return null;
 const ts=Number(a.ts);if(!Number.isFinite(ts)||ts<0)return null;
 return {id:a.id,type:a.type,target:a.target,topic:findTarget(a.type,a.target).topic,score:a.score,total:a.total,ts};
}
export function normalizeState(raw){
 if(!raw||typeof raw!=='object')return initialState;
 const attempts=Array.isArray(raw.attempts)?raw.attempts.map(sanitizeAttempt).filter(Boolean):[];
 return {career:normalizeCareer(raw.career),completed:validIds(raw.completed),bookmarks:validIds(raw.bookmarks),recent:validIds(raw.recent).slice(0,10),theme:raw.theme==='dark'?'dark':'light',attempts:[...new Map(attempts.map(a=>[a.id,a])).values()].slice(-500),commands:Array.isArray(raw.commands)?[...new Set(raw.commands.filter(x=>validCommandIds.has(x)))]:[]};
}
export function evaluateAttempt(action){
 const {id,type,target}=action;
 if(!validAttemptId(id))return null;
 let score=0,total=1,t;
 if(type==='quiz'){t=getQuestion(target);if(!t||!Number.isInteger(action.choice)||action.choice<0||action.choice>=t.options.length)return null;score=Number(action.choice===t.answer)}
 else if(type==='scenario'){
  t=getScenario(target);if(!t||!Number.isInteger(action.cause)||!Number.isInteger(action.fix)||!t.causes[action.cause]||!t.fixes[action.fix])return null;
  total=4;score=Number(action.cause===t.correct)+Number(action.fix===t.fix)+Number(Array.isArray(action.evidence)&&t.actions.every(a=>action.evidence.includes(a[0])))+Number(action.verified===true);
 }else if(type==='ticket'){
  t=getTicket(target);if(!t)return null;total=4;
  score=Number(action.kind===t.kind)+Number(action.priority===t.priority)+Number(action.route===t.route)+Number(action.check===t.check);
 }else if(type==='interview'){t=getInterview(target);if(!t||![0,1,2].includes(action.review))return null;total=2;score=action.review}
 else return null;
 return {id,type,target,topic:t.topic,score,total,ts:Date.now()};
}
export function validAction(a){
 if(!a||typeof a!=='object')return false;
 if(['bookmark','complete','visit'].includes(a.type))return !!getTopic(a.slug);
 if(a.type==='mission-start')return !!getMission(a.mission)&&(a.restart===undefined||typeof a.restart==='boolean');
 if(a.type==='mission-event')return !!getMission(a.mission)&&validMissionEvent(a.event);
 if(a.type==='theme')return ['light','dark'].includes(a.value);
 if(a.type==='reset')return true;
 if(a.type==='command')return validCommandIds.has(a.command);
 if(a.type==='record')return !!evaluateAttempt(a.attempt);
 return false;
}
export function reduceProgress(state,action){
 if(!validAction(action))return state;
 if(action.type==='mission-start'||action.type==='mission-event')return {...state,career:applyCareer(state.career||emptyCareer(),action)};
 if(action.type==='theme')return {...state,theme:action.value};
 if(action.type==='reset')return {...initialState,theme:state.theme};
 if(action.type==='command')return {...state,commands:[...new Set([...state.commands,action.command])]};
 if(action.type==='record'){
  const attempt=evaluateAttempt(action.attempt);if(state.attempts.some(a=>a.id===attempt.id))return state;
  return {...state,attempts:[...state.attempts,attempt].slice(-500)};
 }
 const toggle=items=>items.includes(action.slug)?items.filter(id=>id!==action.slug):[...items,action.slug];
 if(action.type==='bookmark')return {...state,bookmarks:toggle(state.bookmarks)};
 if(action.type==='complete')return {...state,completed:toggle(state.completed)};
 if(action.type==='visit')return {...state,recent:[action.slug,...state.recent.filter(id=>id!==action.slug)].slice(0,10)};
 return state;
}
