import test from 'node:test';
import assert from 'node:assert/strict';
import {questions,scenarios,tickets,interviewQuestions,runTerminal} from '../lib/lab-data.js';
import {initialState,reduceProgress,normalizeState,evaluateAttempt,validAction} from '../lib/progress.js';
test('all learning modules have substantive starter exercises',()=>{
 assert.equal(questions.length,20);assert.equal(scenarios.length,6);assert.equal(tickets.length,4);assert.equal(interviewQuestions.length,20);
 for(const q of questions)assert.ok(q.options[q.answer]&&q.explanation);
});
test('terminal supports sample commands, rejects arbitrary execution and preserves fictional output',()=>{
 assert.ok(runTerminal('ipconfig /all').output.includes('192.0.2.24'));
 assert.ok(runTerminal('PING support.example').recognized);
 assert.ok(runTerminal('sfc /scannow').output.includes('simulated'));
 assert.ok(runTerminal('cls').clear);
 for(const cmd of ['rm -rf /','ping example.com && id','curl https://example.com','powershell -command foo','constructor'])assert.equal(runTerminal(cmd).recognized,false);
});
test('quiz scoring is calculated from canonical answers, not submitted score',()=>{
 const q=questions[0],action={type:'record',attempt:{id:'attempt-1234',type:'quiz',target:q.id,choice:(q.answer+1)%q.options.length,score:100,total:100}};
 const state=reduceProgress(initialState,action);
 assert.equal(state.attempts[0].score,0);assert.equal(state.attempts[0].total,1);
 assert.equal(reduceProgress(state,action).attempts.length,1);
 assert.equal(validAction({type:'record',attempt:{id:'attempt-1234',type:'quiz',target:'missing',choice:0}}),false);
});
test('simulator grades evidence, diagnosis, resolution and verification',()=>{
 const s=scenarios[0],attempt={id:'scenario-1234',type:'scenario',target:s.id,cause:s.correct,fix:s.fix,evidence:s.actions.map(a=>a[0]),verified:true};
 assert.equal(evaluateAttempt(attempt).score,4);
 assert.equal(evaluateAttempt({...attempt,evidence:[],verified:false}).score,2);
});
test('ticket decisions and self-review persist as distinct measurements',()=>{
 const t=tickets[0];let state=reduceProgress(initialState,{type:'record',attempt:{id:'ticket-1234',type:'ticket',target:t.id,kind:t.kind,priority:t.priority,route:t.route,check:t.check}});
 state=reduceProgress(state,{type:'record',attempt:{id:'interview-1234',type:'interview',target:interviewQuestions[0].id,review:1}});
 assert.deepEqual(state.attempts.map(a=>[a.type,a.score,a.total]),[['ticket',4,4],['interview',1,2]]);
 assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(state))),state);
});
