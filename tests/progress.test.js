import test from 'node:test';
import assert from 'node:assert/strict';
import {categories,topics,getTopic,searchTopics} from '../lib/topics.js';
import {initialState,normalizeState,reduceProgress} from '../lib/progress.js';
test('each required category has a unique structured lesson',()=>{
 assert.equal(categories.length,10);assert.equal(new Set(topics.map(t=>t.slug)).size,topics.length);
 for(const c of categories)assert.ok(topics.some(t=>t.category===c.id));
 for(const t of topics)for(const key of ['concept','relevance','how','example','symptoms','steps','tools','questions','practice','revision'])assert.ok(t[key]?.length);
});
test('search is case insensitive and matches technical commands',()=>{
 assert.ok(searchTopics({query:'NSLOOKUP'}).some(t=>t.slug==='dns-dhcp'));
 assert.equal(searchTopics({query:'nothing-like-this'}).length,0);
 assert.equal(searchTopics({category:'identity'}).length,1);
 assert.ok(searchTopics({difficulty:'Intermediate'}).every(t=>t.difficulty==='Intermediate'));
});
test('local state bookmarks, completion, history and theme survive JSON round trip',()=>{
 let state=initialState;
 for(const type of ['bookmark','complete','visit'])state=reduceProgress(state,{type,slug:'dns-dhcp'});
 state=reduceProgress(state,{type:'theme',value:'dark'});
 assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(state))),state);
 assert.equal(searchTopics({status:'saved',bookmarks:state.bookmarks})[0].slug,'dns-dhcp');
 assert.equal(searchTopics({status:'completed',completed:state.completed})[0].slug,'dns-dhcp');
 state=reduceProgress(state,{type:'complete',slug:'dns-dhcp'}); assert.deepEqual(state.completed,[]);
 assert.deepEqual(reduceProgress(state,{type:'reset'}),{...initialState,theme:'dark'});
});
test('unknown and malformed local values are sanitized',()=>{
 assert.deepEqual(normalizeState({completed:['dns-dhcp','dns-dhcp','unknown'],bookmarks:123,recent:['windows-diagnostics'],theme:'bad'}),{completed:['dns-dhcp'],bookmarks:[],recent:['windows-diagnostics'],theme:'light',attempts:[],commands:[],career:{runs:{},best:{}}});
 assert.equal(reduceProgress(initialState,{type:'visit',slug:'unknown'}),initialState);
 assert.equal(getTopic('bad'),undefined);
});
