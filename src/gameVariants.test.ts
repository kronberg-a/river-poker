import test from 'node:test';
import assert from 'node:assert/strict';
import {GAME_VARIANTS} from './gameVariants.ts';
import {createGame,act,botAction,legalActions,evaluateShort,compare,selectedPokerType,type Card,type Variant} from './engine.ts';
import {deal,play,canDouble,canSplit} from './blackjack.ts';
import {casinoDeal,casinoPlay,houseWay} from './casino.ts';
import {trickDeal,applyTrickBot,playTrick,bidOptions,setContract,settlement} from './tricks.ts';
import {sekaDeal,sekaScore,sekaBot,sekaAct} from './seka.ts';
const c=(ranks:number[],s?:Card['suit']):Card[]=>ranks.map((rank,i)=>({rank,suit:s??(['♠','♥','♦','♣'] as const)[i%4]}));
const rig=(r:number[])=>c(r).reverse();

test('every poker preset deals legal hands and conserves chips through showdown',()=>{
 for(const kind of ['holdem','omaha','draw','stud','horse','shortdeck'] as Variant[])for(const v of GAME_VARIANTS[kind]){
  const g=createGame({variant:kind,ruleVariant:v.id,bots:2,difficulty:'easy',startingChips:500});
  assert.equal(g.players[0].cards.length,kind==='omaha'?['five','bigo'].includes(v.id)?5:4:kind==='draw'?5:kind==='stud'?3:2);
  let actions=0;while(!g.result&&actions++<250)assert.doesNotThrow(()=>act(g,botAction(g)),`${kind}/${v.id}`);
  assert.ok(g.result,`${kind}/${v.id} stuck`);assert.equal(g.players.reduce((n,p)=>n+p.stack,0),1500);
 }
});
test('betting presets enforce pot limits and fixed-limit street sizes',()=>{
 const s={variant:'holdem' as const,bots:2,difficulty:'easy' as const,startingChips:1000};
 assert.equal(legalActions(createGame({...s,ruleVariant:'default'})).maxRaiseTo,1000);
 assert.equal(legalActions(createGame({...s,ruleVariant:'pot'})).maxRaiseTo,70);
 const limit=createGame({...s,ruleVariant:'limit'});assert.equal(legalActions(limit).maxRaiseTo,40);
 while(limit.street<2&&!limit.result)act(limit,{type:'call'});assert.equal(legalActions(limit).maxRaiseTo,40);
 assert.throws(()=>act(limit,{type:'raise',amount:20}));
 assert.equal(selectedPokerType({...s,variant:'horse',ruleVariant:'hose'},17),'stud');
 assert.equal(selectedPokerType({...s,variant:'horse'},17),'razz');
});
test('Short Deck preset changes straight versus trips, including the low straight',()=>{
 const trips=[...c([14,14,14]),...c([13,10],'♥')],straight=c([6,7,8,9,10]),wheel=c([14,6,7,8,9]);
 assert.ok(compare(evaluateShort(trips),evaluateShort(straight))<0);
 assert.ok(compare(evaluateShort(trips,[],true),evaluateShort(straight,[],true))>0);
 assert.ok(compare(evaluateShort(trips,[],true),evaluateShort(wheel,[],true))>0);
});
test('H17 draws on soft17 and European blackjack has no opening hole card',()=>{
 const s17=play(deal(1000,20,1,rig([10,14,7,6,2])),'stand');assert.equal(s17.bank,1000);assert.equal(s17.dealer.length,2);
 const h17=play(deal(1000,20,1,rig([10,14,7,6,2]),'h17'),'stand');assert.equal(h17.bank,980);assert.equal(h17.dealer.length,3);
 const euro=deal(1000,20,1,rig([5,14,6,10,10]),'european');assert.equal(euro.dealer.length,1);assert.ok(canDouble(euro));
 const doubled=play(euro,'double');assert.equal(doubled.bank,960);assert.equal(doubled.hands[0].outcome,'Dealer blackjack');
 assert.equal(canDouble(deal(1000,20,1,rig([10,6,7]),'european')),false);
 assert.equal(canSplit(deal(1000,20,1,rig([8,6,8]),'european')),false);
 assert.equal(canSplit(deal(1000,20,1,rig([10,6,13]),'european')),true);
 assert.equal(deal(1000,20,1,rig([14,14,13,13]),'european').bank,1000);
});
test('Baccarat commission, Super6 and EZ settlement use distinct payouts',()=>{
 const six=rig([2,3,2,3,10]);
 assert.equal(casinoDeal('baccarat',1000,20,1,'banker',six).bank,1019);
 assert.equal(casinoDeal('baccarat',1000,20,1,'banker',six,'super6').bank,1010);
 assert.equal(casinoDeal('baccarat',1000,20,1,'banker',six,'ez').bank,1020);
 const seven=rig([14,2,14,3,4,2]);
 const ez=casinoDeal('baccarat',1000,20,1,'banker',seven,'ez');assert.equal(ez.dealer.length,3);assert.equal(ez.bank,1000);
 assert.equal(casinoDeal('baccarat',1000,20,1,'player',seven,'ez').bank,980);
});
test('Pair Plus is independent of dealer qualification and pays the stated table',()=>{
 const pair=rig([9,14,9,13,2,12]);const p=casinoDeal('threecard',1000,20,1,'player',pair,'pairplus');assert.ok(p.done);assert.equal(p.bank,1020);
 const flush=[{rank:5,suit:'♠'},{rank:14,suit:'♥'},{rank:8,suit:'♠'},{rank:13,suit:'♦'},{rank:12,suit:'♠'},{rank:10,suit:'♣'}].reverse() as Card[];
 assert.equal(casinoDeal('threecard',1000,20,1,'player',flush,'pairplus').bank,1080);
});
test('Face Up Pai Gow pushes dealer ace-high and removes win commission',()=>{
 const dealer:Card[]=[{rank:14,suit:'♠'},{rank:13,suit:'♥'},{rank:11,suit:'♦'},{rank:9,suit:'♣'},{rank:7,suit:'♠'},{rank:5,suit:'♥'},{rank:3,suit:'♦'}];
 const mine:Card[]=[{rank:14,suit:'♥'},{rank:14,suit:'♦'},{rank:13,suit:'♠'},{rank:13,suit:'♣'},{rank:12,suit:'♠'},{rank:12,suit:'♥'},{rank:10,suit:'♦'}];
 const cards=mine.flatMap((x,i)=>[x,dealer[i]]).reverse();assert.equal(casinoDeal('paigow',1000,20,1,'player',cards,'faceup').bank,1000);
 const g=casinoDeal('paigow',1000,20,1,'player',cards);g.ruleVariant='faceup';g.dealer=[{rank:11,suit:'♣'},{rank:11,suit:'♦'},{rank:10,suit:'♠'},{rank:9,suit:'♥'},{rank:8,suit:'♦'},{rank:7,suit:'♣'},{rank:3,suit:'♠'}];g.dealerLow=houseWay(g.dealer);
 const resolved=casinoPlay(g,'set',houseWay(g.mine));assert.equal(resolved.bank,1020);g.ruleVariant='default';assert.equal(casinoPlay(g,'set',houseWay(g.mine)).bank,1019);
});
test('regional presets change deck, wild card, bids and first-trick marriages',()=>{
 const b=trickDeal('bura',1,undefined,'master','32');assert.equal(b.deck.length+b.hands.flat().length,32);assert.ok([...b.deck,...b.hands.flat()].every(c=>c.rank>=7));
 const wild:Card[]=[{rank:7,suit:'♣'},{rank:14,suit:'♠'},{rank:10,suit:'♠'}];assert.equal(sekaScore(wild),32);assert.equal(sekaScore(wild,'natural'),21);
 const t=trickDeal('thousand',1,undefined,'expert','polish');assert.equal(bidOptions(t)[0],110);t.stage='play';t.turn=0;t.hands[0]=c([13,12,9],'♠');playTrick(t,[0]);assert.equal(t.bonus[0],40);assert.equal(t.trump,'♠');
 t.stage='contract';t.bidder=0;t.bid=110;assert.throws(()=>setContract(t,115));
});
test('regional presets complete sessions with legal moves and zero-sum Preferans scores',()=>{
 for(const [kind,id] of [['thousand','polish'],['preferans','leningrad'],['bura','32']] as const){let previous;for(let round=1;round<=4;round++){
  const g=trickDeal(kind,round,previous,'master',id);let moves=0;while(!g.done&&moves++<500)assert.doesNotThrow(()=>applyTrickBot(g));assert.ok(g.done);if(kind==='preferans')assert.ok(Math.abs(settlement(g).reduce((a,b)=>a+b,0))<1e-8);previous=g.matchDone?undefined:g;
 }}const s=sekaDeal([1000,1000,1000],1,'master','natural');let moves=0;while(!s.done&&moves++<200)sekaAct(s,sekaBot(s));assert.ok(s.done);assert.equal(s.stacks.reduce((a,b)=>a+b,0),3000);
});

test('Leningrad doubles pool settlement weight and declarer mountain cost',()=>{
 const g=trickDeal('preferans',1,undefined,'medium','leningrad');g.pool=[4,0,0];g.mountain=[2,0,0];g.whists[1][0]=8;assert.deepEqual(settlement(g),[32,-12,-20]);
 g.pool=[0,0,0];g.mountain=[0,0,0];g.whists=Array.from({length:3},()=>[0,0,0]);g.stage='play';g.contract=30;g.bidder=0;g.trump='♠';g.turn=2;g.tricks=[5,2,2];g.whisters=[1];g.hands=[[],[],c([7],'♥')];g.trick=[{seat:0,cards:c([8],'♥')},{seat:1,cards:c([14],'♥')}];playTrick(g,[0]);assert.ok(g.done);assert.equal(g.mountain[0],4);assert.equal(g.whists[1][0],14);assert.equal(g.whists[2][0],14);
});
