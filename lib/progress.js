import { getTopic } from './topics.js';
export const KEY='supportlab.v1';
export const initialState={completed:[], bookmarks:[], recent:[], theme:'light'};
const validIds = ids => Array.isArray(ids) ? [...new Set(ids.filter(id=>typeof id==='string'&&getTopic(id)))] : [];
export function normalizeState(raw) {
 if(!raw || typeof raw!=='object') return initialState;
 return {completed:validIds(raw.completed),bookmarks:validIds(raw.bookmarks),recent:validIds(raw.recent).slice(0,10),theme:raw.theme==='dark'?'dark':'light'};
}
export function reduceProgress(state, action) {
 if(action.type==='theme') return {...state,theme:action.value==='dark'?'dark':'light'};
 if(action.type==='reset') return {...initialState,theme:state.theme};
 if(!getTopic(action.slug)) return state;
 const toggle=items=>items.includes(action.slug)?items.filter(id=>id!==action.slug):[...items,action.slug];
 if(action.type==='bookmark') return {...state,bookmarks:toggle(state.bookmarks)};
 if(action.type==='complete') return {...state,completed:toggle(state.completed)};
 if(action.type==='visit') return {...state,recent:[action.slug,...state.recent.filter(id=>id!==action.slug)].slice(0,10)};
 return state;
}
