import test from 'node:test';
import assert from 'node:assert/strict';
import {GAME_VARIANTS} from './gameVariants.ts';
import {createGame,act,settle,type Variant,type Card} from './engine.ts';
import {casinoDeal,casinoPlay,paiValue,houseWay} from './casino.ts';
import {deal,play,canDouble} from './blackjack.ts';
import {trickDeal,playTrick} from './tricks.ts';
import {sekaDeal,sekaAct} from './seka.ts';
const card=(rank:number,suit:Card['suit']):Card=>({rank,suit});
const rig=(r:number[])=>r.map((rank,i)=>card(rank,(['♠','♥','♦','♣'] as const)[i%4])).reverse();
test('every poker preset reaches a full showdown heads-up and six-handed with unique cards',()=>{
 for(const variant of ['holdem','omaha','draw','stud','horse','shortdeck'] as Variant[])for(const preset of GAME_VARIANTS[variant])for(const bots of [1,5]){
  const g=createGame({variant,bots,difficulty:'easy',startingChips:500,ruleVariant:preset.id});let n=0;
  while(!g.result&&n++<150)act(g,g.stage==='Draw'?{type:'draw',cards:[]}:{type:'call'});
  assert.ok(g.result,`${variant}/${preset.id}/${bots}`);assert.equal(g.result.payouts.reduce((a,b)=>a+b,0),g.pot);assert.equal(g.players.reduce((a,p)=>a+p.stack,0),500*(bots+1));
  const all=[...g.players.flatMap(p=>p.cards),...g.board,...g.deck].map(c=>`${c.rank}${c.suit}`);assert.equal(new Set(all).size,all.length);
 }
});
test('Omaha Hi-Lo unequal contributions split side pots and odd chips exactly',()=>{
 const g=createGame({variant:'omaha',ruleVariant:'omaha8',bots:2,difficulty:'easy',startingChips:500});
 g.board=[card(3,'♠'),card(4,'♥'),card(5,'♦'),card(13,'♣'),card(13,'♦')];
 g.players[0].cards=[card(14,'♠'),card(2,'♥'),card(9,'♣'),card(10,'♦')];g.players[1].cards=[card(13,'♠'),card(13,'♥'),card(12,'♠'),card(12,'♥')];g.players[2].cards=[card(14,'♦'),card(2,'♣'),card(11,'♠'),card(11,'♥')];
 g.players.forEach((p,i)=>{p.folded=false;p.contributed=[67,68,68][i];p.stack=500-p.contributed});g.pot=203;g.dealer=0;settle(g);assert.deepEqual(g.result!.payouts,[50,102,51]);assert.equal(g.players.reduce((n,p)=>n+p.stack,0),1500);
});
test('Pair Plus profit table covers every ranked category',()=>{
 const hands:Card[][]=[
  [card(14,'♠'),card(9,'♥'),card(3,'♦')], [card(9,'♠'),card(9,'♥'),card(2,'♦')],
  [card(2,'♠'),card(6,'♠'),card(10,'♠')], [card(6,'♠'),card(7,'♥'),card(8,'♦')],
  [card(8,'♠'),card(8,'♥'),card(8,'♦')], [card(12,'♠'),card(13,'♠'),card(14,'♠')],
 ];
 hands.forEach((h,i)=>{const cards=h.flatMap((c,j)=>[c,card(3+j,'♣')]).reverse(),g=casinoDeal('threecard',1000,20,1,'player',cards,'pairplus');assert.equal(g.bank,[980,1020,1080,1120,1600,1800][i]);});
});
test('European split hands cannot double and split aces stay even-money hands',()=>{
 let g=deal(1000,20,1,rig([14,6,14,10,9,10,2]),'european');g=play(g,'split');assert.equal(g.hands.length,2);assert.ok(g.hands.every(h=>h.done));assert.ok(g.hands.every(h=>h.outcome!=='Blackjack'));assert.ok(g.hands.every(h=>(h.payout??0)<=h.bet*2));
 let tens=deal(1000,20,1,rig([10,6,13,14,14,10,2]),'european');tens=play(tens,'split');assert.equal(canDouble(tens),false);
});
test('Pai Gow joker five aces and copies retain exact ranking and bank advantage',()=>{
 assert.deepEqual(paiValue([card(14,'♠'),card(14,'♥'),card(14,'♦'),card(14,'♣'),card(15,'♠')]),[9,14]);
 const cards=[card(14,'♠'),card(14,'♥'),card(13,'♠'),card(13,'♥'),card(12,'♠'),card(10,'♥'),card(2,'♦')];
 const g=casinoDeal('paigow',1000,20);g.mine=cards;g.dealer=cards;g.dealerLow=houseWay(cards);assert.equal(casinoPlay(g,'set',g.dealerLow).bank,980);
});
test('Polish locked defenders cannot gain points and have no zero-deal penalty',()=>{
 const g=trickDeal('thousand',1,undefined,'hard','polish');g.stage='play';g.bidder=0;g.contract=100;g.turn=2;g.scores=[500,900,850];g.points=[85,20,0];g.bolts=[0,2,2];g.tricks=[6,1,0];g.hands=[[],[],[card(13,'♠')]];g.trick=[{seat:0,cards:[card(14,'♠')]},{seat:1,cards:[card(9,'♠')]}];playTrick(g,[0]);assert.ok(g.done);assert.deepEqual(g.scores,[600,900,850]);assert.deepEqual(g.bolts,[0,2,2]);
});
test('Seka swara preserves the pot and balances while replacing tied hands',()=>{
 const g=sekaDeal([1000,1000]);g.hands=[[card(14,'♠'),card(14,'♥'),card(6,'♦')],[card(14,'♦'),card(14,'♣'),card(6,'♣')]];sekaAct(g,'call');sekaAct(g,'call');assert.equal(g.swara,1);assert.equal(g.pot,20);assert.deepEqual(g.stacks,[990,990]);const cards=g.hands.flat().map(c=>`${c.rank}${c.suit}`);assert.equal(new Set(cards).size,6);
});
