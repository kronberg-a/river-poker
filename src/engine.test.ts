import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseDiscards,showdownShare,estimateEquity,decideBot} from './bots.ts';
import {createGame,act,runBots,legalActions,evaluateFive,evaluateHigh,evaluateLow,evaluateRazz,compare,nextHand,settle,type Card,type Variant} from './engine.ts';
const c=(ranks:number[],suits:string[]=['♠','♥','♦','♣','♠']):Card[]=>ranks.map((rank,i)=>({rank,suit:suits[i%suits.length] as Card['suit']}));
test('high rankings, wheel, kickers, board ties',()=>{assert.equal(evaluateFive(c([14,2,3,4,5]))[0],4);assert.equal(evaluateFive(c([10,11,12,13,14],['♠']))[0],8);assert.equal(evaluateFive(c([14,14,14,13,13]))[0],6);assert.ok(compare(evaluateFive(c([14,14,13,12,10])),evaluateFive(c([14,14,13,12,9])))>0);const board=c([10,11,12,13,14],['♠']);assert.equal(compare(evaluateHigh(c([2,3]),board),evaluateHigh(c([4,5]),board)),0);});
test('Omaha requires exactly two hole cards and three board cards',()=>{const board=c([10,11,12,13,14],['♠']);assert.equal(evaluateHigh(c([2,3,4,5],['♥']),board,true)[0],0);assert.equal(evaluateHigh(c([2,3,4,5],['♥']),board,false)[0],8);});
test('eight-or-better low and razz paired lows',()=>{assert.deepEqual(evaluateLow(c([14,2,3,4,5])),[5,4,3,2,1]);assert.equal(evaluateLow(c([14,2,3,4,9])),null);assert.equal(evaluateLow(c([14,2,3,4,4])),null);assert.ok(compare(evaluateRazz(c([14,2,3,4,8])),evaluateRazz(c([14,14,2,3,4])))<0);assert.ok(compare(evaluateRazz(c([2,2,3,4,5])),evaluateRazz(c([3,3,2,4,5])))<0);});
test('heads-up button small blind first, opponent first postflop',()=>{const g=createGame({variant:'holdem',bots:1,difficulty:'easy',startingChips:1000});assert.equal(g.dealer,0);assert.equal(g.turn,0);act(g,{type:'call'});act(g,{type:'check'});assert.equal(g.stage,'Flop');assert.equal(g.turn,1);});
test('raises do not exceed pot limit and short allin cannot reopen betting',()=>{const g=createGame({variant:'omaha',bots:2,difficulty:'easy',startingChips:1000});assert.equal(legalActions(g).maxRaiseTo,70);assert.throws(()=>act(g,{type:'raise',amount:80}));const h=createGame({variant:'holdem',bots:2,difficulty:'easy',startingChips:1000});act(h,{type:'call'});h.players[h.turn].stack=25;act(h,{type:'raise',amount:35});act(h,{type:'call'});assert.equal(h.turn,0);assert.equal(legalActions(h).canRaise,false);});
test('side pots and ties conserve every chip',()=>{const g=createGame({variant:'holdem',bots:2,difficulty:'easy',startingChips:1000});g.board=c([2,5,7,9,11]);g.players[0].cards=c([14,14]);g.players[1].cards=c([13,13]);g.players[2].cards=c([12,12]);g.players.forEach((p,i)=>{p.stack=1000-[100,200,300][i];p.contributed=[100,200,300][i];p.folded=false;});g.pot=600;settle(g);assert.deepEqual(g.result?.payouts,[300,200,100]);assert.equal(g.players.reduce((a,p)=>a+p.stack,0),3000);});
test('all variants finish simulated hands and conserve chips',()=>{for(const variant of ['holdem','omaha','draw','stud','horse'] as Variant[]){const g=createGame({variant,bots:5,difficulty:'easy',startingChips:1000,carryChips:true});for(let hand=0;hand<(variant==='horse'?40:3);hand++){let count=0;while(!g.result&&count++<200){if(g.turn!==0){runBots(g);continue;}act(g,g.stage==='Draw'?{type:'draw',cards:[0,1,2,3,4]}:{type:'call'});}assert.ok(g.result,variant+' should finish');assert.equal(g.players.reduce((a,p)=>a+p.stack,0),6000,variant+' must conserve');if(hand<(variant==='horse'?39:2))nextHand(g);}}});

test('checked players can complete a short opening all-in; cumulative raises reopen action',()=>{const g=createGame({variant:'holdem',bots:2,difficulty:'easy',startingChips:1000});while(g.stage==='Pre-flop')act(g,{type:'call'});act(g,{type:'check'});g.players[g.turn].stack=5;act(g,{type:'raise',amount:5});act(g,{type:'call'});assert.equal(legalActions(g).canRaise,true);assert.equal(legalActions(g).minRaiseTo,20);act(g,{type:'raise',amount:20});assert.equal(g.minRaise,20);
 const h=createGame({variant:'holdem',bots:3,difficulty:'easy',startingChips:1000});act(h,{type:'call'});h.players[h.turn].stack=30;act(h,{type:'raise',amount:30});h.players[h.turn].stack=30;act(h,{type:'raise',amount:40});act(h,{type:'call'});assert.equal(legalActions(h).canRaise,true);
});

test('uncalled excess is a refund, not a pot win',()=>{const g=createGame({variant:'holdem',bots:2,difficulty:'easy',startingChips:1000});g.board=c([2,5,7,9,11]);g.players[0].cards=c([14,14]);g.players[1].cards=c([13,13]);g.players[2].cards=c([12,12]);g.players.forEach((p,i)=>{p.stack=1000-[100,200,300][i];p.contributed=[100,200,300][i];p.folded=false;});g.pot=600;settle(g);assert.deepEqual(g.result?.winners,[0,1]);assert.equal(g.result?.payouts[2],100);});

test('six players exchanging five cards recycles only prior discards',()=>{const g=createGame({variant:'draw',bots:5,difficulty:'easy',startingChips:1000});while(g.stage==='Before draw')act(g,{type:'call'});while(g.stage==='Draw')act(g,{type:'draw',cards:[0,1,2,3,4]});const cards=g.players.flatMap(p=>p.cards.map(x=>`${x.rank}${x.suit}`));assert.equal(new Set(cards).size,30);while(!g.result)act(g,{type:'check'});assert.equal(g.players.reduce((a,p)=>a+p.stack,0),6000);});
test('Omaha eight-or-better splits high and qualifying low',()=>{const g=createGame({variant:'horse',bots:1,difficulty:'easy',startingChips:1000});g.gameType='omaha8';g.board=[{rank:2,suit:'♠'},{rank:3,suit:'♥'},{rank:4,suit:'♦'},{rank:13,suit:'♣'},{rank:13,suit:'♠'}];g.players[0].cards=c([14,5,9,10]);g.players[1].cards=c([13,13,11,12]);g.players.forEach(p=>{p.stack=900;p.contributed=100;p.folded=false;});g.pot=200;settle(g);assert.deepEqual(g.result?.payouts,[100,100]);});

test('bot equity gives exact shares for multiway board ties',()=>{
 const g=createGame({variant:'holdem',bots:5,difficulty:'hard',startingChips:1000});g.board=c([10,11,12,13,14],['♠']);
 g.players[0].cards=[{rank:2,suit:'♥'},{rank:3,suit:'♥'}];
 assert.ok(Math.abs(estimateEquity(g,g.players[0],()=>.42,8)-1/6)<1e-10);
});
test('bot split-pot equity correctly counts quartered lows',()=>{
 const board:Card[]=[{rank:2,suit:'♠'},{rank:3,suit:'♥'},{rank:4,suit:'♦'},{rank:13,suit:'♣'},{rank:13,suit:'♠'}];
 const hands:Card[][]=[c([14,5,9,10],['♠','♠','♥','♥']),c([14,5,9,10],['♥','♥','♦','♦']),c([13,13,11,12],['♦','♥','♣','♣'])];
 assert.equal(showdownShare('omaha8',hands,board),.25);
});
test('bot equity is independent of hidden opponent cards and actual deck',()=>{
 const g=createGame({variant:'holdem',bots:2,difficulty:'hard',startingChips:1000});
 const rng=()=>{let seed=739;return()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}};
 const before=estimateEquity(g,g.players[0],rng(),12);
 g.players[1].cards=c([14,14]);g.players[2].cards=c([2,7]);g.deck.reverse();
 assert.equal(estimateEquity(g,g.players[0],rng(),12),before);
});
test('draw bots keep made hands and pursue strong one-card draws',()=>{
 assert.deepEqual(chooseDiscards(c([14,14,13,13,2])),[4]);
 assert.deepEqual(chooseDiscards(c([14,14,14,2,3])),[3,4]);
 assert.deepEqual(chooseDiscards(c([14,14,14,13,13])),[]);
 assert.deepEqual(chooseDiscards(c([2,5,8,11,13],['♠','♠','♠','♠','♥'])),[4]);
 assert.deepEqual(chooseDiscards(c([6,7,8,9,14])),[4]);
});
test('improved bots produce legal actions across all difficulties',()=>{
 for(const difficulty of ['easy','medium','hard','expert','master'] as const){const g=createGame({variant:'omaha',bots:2,difficulty,startingChips:500});for(let i=0;i<8&&!g.result;i++){const action=decideBot(g);assert.doesNotThrow(()=>act(g,action));}}
});

 test('expert and master decisions use public information and conserve chips',()=>{
  const seeded=()=>{let n=137;return()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296};
  for(const difficulty of ['expert','master'] as const){
   const g=createGame({variant:'holdem',bots:2,difficulty,startingChips:500});
   const a=decideBot(g,seeded()),copy=structuredClone(g);copy.players.filter(p=>p.id!==copy.turn).forEach(p=>p.cards=p.cards.map((c,i)=>({rank:i?2:14,suit:i?'♣':'♦'})));copy.deck.reverse();
   assert.deepEqual(decideBot(copy,seeded()),a);
   for(let i=0;i<120&&!g.result;i++)act(g,decideBot(g,seeded()));
   assert.ok(g.result);assert.equal(g.players.reduce((n,p)=>n+p.stack,0),1500);
  }
 });
