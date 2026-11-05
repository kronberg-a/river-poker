import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,act,legalActions} from './engine.ts';
import {decideBot} from './bots.ts';
import {publicTask,calculateBot} from './botTasks.ts';
import {trickDeal,applyTrickBot} from './tricks.ts';
import {sekaDeal,sekaBot} from './seka.ts';
import {personality} from './botPersonality.ts';
const seeded=()=>{let n=317;return()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296};
test('background calculator receives no opponents private cards or shuffled stock',()=>{
 const g=createGame({variant:'omaha',ruleVariant:'bigo',bots:3,difficulty:'master',startingChips:1000});
 const task=publicTask({kind:'poker',state:g});assert.equal(task.kind,'poker');if(task.kind!=='poker')return;
 assert.deepEqual(task.state.deck,[]);assert.deepEqual(task.state.players[g.turn].cards,g.players[g.turn].cards);
 for(const p of task.state.players.filter(p=>p.id!==g.turn))assert.ok(p.cards.every(c=>c.rank===0));
 assert.deepEqual(calculateBot(task,seeded()),decideBot(g,seeded()));
 const s=sekaDeal([1000,1000,1000],1,'master'),safe=publicTask({kind:'seka',state:s});assert.deepEqual(calculateBot(safe,seeded()),sekaBot(s,seeded()));
 const t=trickDeal('thousand',1,undefined,'master');const safeTrick=publicTask({kind:'trick',state:t});assert.doesNotThrow(()=>calculateBot(safeTrick));assert.deepEqual(safeTrick.state.deck,[]);
});
test('personalities change pressure and value sizing while respecting legal wagers',()=>{
 const g=createGame({variant:'holdem',bots:1,difficulty:'hard',startingChips:1000,botStyle:'balanced'});
 assert.equal(decideBot(g,()=>.5,.75).type,'call');g.settings.botStyle='aggressive';assert.equal(decideBot(g,()=>.5,.75).type,'raise');
 g.pot=200;const sizes=[];for(const style of ['cautious','balanced','aggressive'] as const){g.settings.botStyle=style;const a=decideBot(g,()=>.5,.95);assert.equal(a.type,'raise');assert.ok(a.amount!>=legalActions(g).minRaiseTo&&a.amount!<=legalActions(g).maxRaiseTo);sizes.push(a.amount!);}
 assert.ok(sizes[0]<sizes[1]&&sizes[1]<sizes[2]);assert.equal(personality(1).name,'Cautious');assert.equal(personality(3).name,'Aggressive');
});
test('action feedback records the actual paid amount and regional plays',()=>{
 const g=createGame({variant:'holdem',bots:2,difficulty:'easy',startingChips:1000});const p=g.turn;act(g,{type:'call'});assert.equal(g.players[p].lastAction,'Call 20');
 const t=trickDeal('kozel');const seat=t.turn;applyTrickBot(t);assert.ok(t.lastActions?.[seat]);
});
