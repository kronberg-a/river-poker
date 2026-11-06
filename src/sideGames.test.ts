import test from 'node:test';
import assert from 'node:assert/strict';
import {sideDeal,sideAct,sideBot,sideLegal,sideActor,SIDE_MODES,type SideGame} from './chipless.ts';
import {bridgeScore,bridgeVulnerable,trickSuit,socialLegal} from './socialTricks.ts';
import {ginBest,ginLayoff,canastaMinimum,canastaPickupPossible} from './rummyGames.ts';
import {cribHand,pegPoints} from './cribbageGame.ts';
import {decodeSession} from './sessionStore.ts';
import {publicTask,calculateBot} from './botTasks.ts';
import type {Card} from './engine.ts';
const c=(rank:number,suit:Card['suit']='♠'):Card=>({rank,suit});
const seeded=(seed:number)=>()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;

test('all nine chipless games complete legal bot deals, preserve finite scores and resume',()=>{
 const original=Math.random;try{for(const mode of SIDE_MODES){Math.random=seeded(371+SIDE_MODES.indexOf(mode));let previous:SideGame|undefined;for(let round=0;round<3;round++){
  let g=sideDeal(mode.id,previous,'master','mixed'),moves=0;while(!g.done&&moves++<1800){const action=sideBot(g);try{g=sideAct(g,action)}catch(e){throw new Error(`${mode.id}: ${g.stage}, hand ${g.hands[g.turn]?.map(c=>c.rank)}, action ${JSON.stringify(action)}: ${e}`)}}assert.ok(g.done,`${mode.id} stuck ${g.stage}`);assert.ok(g.scores.every(Number.isFinite));
  const saved={version:2,sessionId:'side-test',kind:mode.id,config:{startingChips:1000,carry:true,bots:3,difficulty:'master',ruleVariant:'default',botStyle:'mixed'},data:{state:g,bank:0,recorded:[g.round]},savedAt:'2026-11-06'};assert.deepEqual(decodeSession(JSON.stringify(saved))?.data.state,JSON.parse(JSON.stringify(g)));previous=g;
 }}}finally{Math.random=original;}
});
test('Bridge duplicate scoring covers games, slams, doubles and vulnerability',()=>{
 assert.equal(bridgeScore(3,4,1,false,9),400);assert.equal(bridgeScore(4,3,1,true,10),620);assert.equal(bridgeScore(2,2,2,false,8),470);assert.equal(bridgeScore(6,4,1,true,12),1440);assert.equal(bridgeScore(7,4,1,false,13),1520);
 assert.equal(bridgeScore(4,3,2,false,7),-500);assert.equal(bridgeScore(4,3,4,true,8),-1000);assert.equal(bridgeVulnerable(1,0),false);assert.equal(bridgeVulnerable(4,1),true);
});
test('Bridge auction finds first denomination bidder and exposes dummy only after opening lead',()=>{
 let g=sideDeal('bridge');g=sideAct(g,{type:'bid',number:0});g=sideAct(g,{type:'pass'});g=sideAct(g,{type:'bid',number:5});g=sideAct(g,{type:'pass'});g=sideAct(g,{type:'pass'});g=sideAct(g,{type:'pass'});
 assert.equal(g.details.declarer,0);assert.equal(g.details.dummy,2);assert.equal(g.turn,1);assert.equal(g.details.dummyOpen,false);g=sideAct(g,{type:'play',indices:[sideLegal(g)[0]]});assert.equal(g.details.dummyOpen,true);assert.equal(sideActor(g),0);
});
test('Euchre left bower follows trump, not its printed suit',()=>{
 const g=sideDeal('euchre');g.stage='play';g.turn=0;g.details.trump='♥';g.hands[0]=[c(11,'♦'),c(9,'♦'),c(14,'♣')];g.board=[{seat:3,card:c(14,'♥')}];assert.equal(trickSuit(g,c(11,'♦')),'♥');assert.deepEqual(socialLegal(g),[0]);g.board=[{seat:3,card:c(14,'♦')}];assert.deepEqual(socialLegal(g),[1]);
});
test('Hearts opening restrictions and passing use hidden simultaneous choices',()=>{
 let g=sideDeal('hearts');const original=g.hands.map(h=>h.length);g=sideAct(g,{type:'pass',indices:[0,1,2]});assert.deepEqual(g.hands.map(h=>h.length),original);assert.equal(g.stage,'pass');
 g.stage='play';g.turn=0;g.trickNumber=0;g.hands[0]=[c(12,'♠'),c(14,'♥'),c(3,'♦')];g.board=[{seat:3,card:c(2,'♣')}];assert.deepEqual(sideLegal(g),[2]);
});
test('Gin optimizes overlapping melds and legal chained layoffs',()=>{
 const h=[c(3),c(4),c(5),c(5,'♥'),c(5,'♦'),c(5,'♣'),c(6),c(9,'♣'),c(10,'♣'),c(11,'♣')];assert.equal(ginBest(h).deadwood,0);
 assert.equal(ginLayoff([c(7),c(8),c(2,'♥')],[[c(9),c(10),c(11)]]),2);assert.equal(ginBest([c(12),c(13),c(14)]).deadwood,21);
});
test('Cribbage counts29, duplicate runs, crib flushes and pegging suffixes',()=>{
 assert.equal(cribHand([c(5),c(5,'♥'),c(5,'♦'),c(11,'♣')],c(5,'♣')),29);
 assert.equal(cribHand([c(2),c(3),c(4),c(6)],c(13,'♥'),true),7);assert.equal(cribHand([c(2),c(3),c(4),c(6)],c(13,'♥')),11);
 assert.equal(pegPoints([c(8),c(7),c(7),c(6)]),0);assert.equal(pegPoints([c(7),c(7),c(6),c(5)]),3);assert.equal(pegPoints([c(10),c(5)]),2);assert.equal(pegPoints([c(7),c(7),c(7)]),6);
});
test('Canasta opening thresholds and frozen-pile natural pairs are enforced',()=>{
 assert.deepEqual([-1,0,1499,1500,3000].map(canastaMinimum),[15,50,50,90,120]);const g=sideDeal('canasta');g.turn=0;g.stage='draw';g.discard=[c(9)];g.details.frozen=true;g.hands[0]=[c(9,'♥'),c(2),c(8)];assert.equal(canastaPickupPossible(g),false);g.hands[0].push(c(9,'♦'));assert.equal(canastaPickupPossible(g),true);
 assert.throws(()=>sideAct(g,{type:'pickup'}),/50/);assert.equal(g.hands[0].length,4);
});
test('Chipless background calculations receive only own cards and exposed dummy',()=>{
 let g=sideDeal('bridge');g.stage='play';g.turn=2;g.details.declarer=0;g.details.dummy=2;g.details.dummyOpen=true;const task=publicTask({kind:'chipless',state:g});assert.equal(task.kind,'chipless');if(task.kind!=='chipless')return;assert.deepEqual(task.state.hands[0],g.hands[0]);assert.deepEqual(task.state.hands[2],g.hands[2]);assert.ok(task.state.hands[1].every(c=>c.rank===0));assert.doesNotThrow(()=>calculateBot(task));
});


test('every chipless bot completes a deal with only public information',()=>{
 const original=Math.random;try{for(const [index,mode] of SIDE_MODES.entries()){
  Math.random=seeded(929+index);let g=sideDeal(mode.id),moves=0;
  while(!g.done&&moves++<1800){const move=calculateBot(publicTask({kind:'chipless',state:g}));g=sideAct(g,move);}
  assert.ok(g.done,`${mode.id}: public-information bot stuck in ${g.stage}`);
 }}finally{Math.random=original;}
});
test('Cribbage Go lets the other player continue, and 121 stops counting immediately',()=>{
 let g=sideDeal('cribbage');g.stage='peg';g.turn=0;g.hands=[[c(10)],[c(2),c(3)]];Object.assign(g.details,{count:27,series:[c(10),c(10,'♥'),c(7)],lastPeg:1,go:[false,false]});
 g=sideAct(g,{type:'go'});assert.equal(g.turn,1);assert.equal(g.scores[1],0);
 g=sideAct(g,{type:'play',indices:[0]});assert.equal(g.scores[1],1);assert.equal(g.details.count,0);
 g.turn=1;g.scores=[0,120];g.hands=[[c(10)],[c(5)]];Object.assign(g.details,{count:10,series:[c(10,'♥')],lastPeg:0,go:[false,false]});
 g=sideAct(g,{type:'play',indices:[0]});assert.equal(g.done,true);assert.equal(g.matchDone,true);assert.deepEqual(g.winners,[1]);assert.equal(g.scores[1],122);
});
