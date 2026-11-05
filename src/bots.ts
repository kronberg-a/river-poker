import {personality} from './botPersonality.ts';
import { evaluateFive, evaluateHigh, evaluateShort, evaluateLow, evaluateRazz, compare, legalActions, type Card, type Game, type Player, type Action, type Difficulty } from './engine.ts';

export const BOT_PROFILES={
 easy:{samples:10,noise:.36,rangeAttempts:0,bluff:.008},
 medium:{samples:32,noise:.12,rangeAttempts:0,bluff:.025},
 hard:{samples:72,noise:.045,rangeAttempts:3,bluff:.055},
 expert:{samples:144,noise:.018,rangeAttempts:5,bluff:.065},
 master:{samples:240,noise:.006,rangeAttempts:7,bluff:.075},
} as const;

/** Choose a draw from this hand alone. Never reads other players' private cards. */
export function chooseDiscards(cards:Card[],difficulty:Difficulty='hard'):number[]{
 const value=evaluateFive(cards),counts=new Map<number,number>();cards.forEach(c=>counts.set(c.rank,(counts.get(c.rank)||0)+1));
 if(value[0]>=4)return[];
 if(difficulty!=='easy'&&value[0]<=1){
  // Four to a flush or open-ended straight beats keeping an unpaired high card.
  for(const suit of ['♠','♥','♦','♣']){const keep=cards.map((c,i)=>c.suit===suit?i:-1).filter(i=>i>=0);if(keep.length===4&&value[0]===0)return cards.map((_,i)=>i).filter(i=>!keep.includes(i));}
  if(value[0]===0){for(let low=2;low<=10;low++){const keep=cards.map((c,i)=>c.rank>=low&&c.rank<=low+3?i:-1).filter(i=>i>=0);if(keep.length===4&&new Set(keep.map(i=>cards[i].rank)).size===4)return cards.map((_,i)=>i).filter(i=>!keep.includes(i));}}
 }
 if(value[0]>=1)return cards.map((_,i)=>i).filter(i=>counts.get(cards[i].rank)===1);
 const highest=cards.map((c,i)=>({rank:c.rank,i})).sort((a,b)=>b.rank-a.rank);
 const keep=highest.filter(c=>c.rank>=12).slice(0,difficulty==='easy'?2:1).map(c=>c.i);
 return cards.map((_,i)=>i).filter(i=>!keep.includes(i));
}

/** Exact fractional share of a simulated multiway showdown, including ties and lows. */
export function showdownShare(type:Game['gameType'],hands:Card[][],board:Card[],tripsOverStraight=false):number{
 if(type==='razz'){const lows=hands.map(h=>evaluateRazz(h));const best=lows.reduce((a,b)=>compare(a,b)<0?a:b);const tied=lows.map((v,i)=>compare(v,best)===0?i:-1).filter(i=>i>=0);return tied.includes(0)?1/tied.length:0;}
 const omaha=type==='omaha'||type==='omaha8';const high=hands.map(h=>type==='shortdeck'?evaluateShort(h,board,tripsOverStraight):evaluateHigh(h,board,omaha));const best=high.reduce((a,b)=>compare(a,b)>0?a:b);const winners=high.map((v,i)=>compare(v,best)===0?i:-1).filter(i=>i>=0);const highShare=winners.includes(0)?1/winners.length:0;
 if(type!=='omaha8'&&type!=='stud8')return highShare;
 const lows=hands.map(h=>evaluateLow(h,board,omaha));const qualified=lows.filter((x):x is number[]=>x!==null);if(!qualified.length)return highShare;
 const bestLow=qualified.reduce((a,b)=>compare(a,b)<0?a:b);const lowWinners=lows.map((v,i)=>v&&compare(v,bestLow)===0?i:-1).filter(i=>i>=0);
 return .5*highShare+(lowWinners.includes(0)?.5/lowWinners.length:0);
}

function rangeWeight(hand:Card[],type:Game['gameType']):number{
 const rs=hand.map(c=>c.rank);const pairs=rs.length-new Set(rs).size;
 if(type==='omaha'||type==='omaha8'){
  const suited=Math.max(...['♠','♥','♦','♣'].map(s=>hand.filter(c=>c.suit===s).length));
  const low=rs.filter(r=>r<=5||r===14).length;
  return Math.min(.95,.22+pairs*.14+(suited===2?.18:0)+rs.filter(r=>r>=12).length*.06+(type==='omaha8'?low*.09:0));
 }
 const high=Math.max(...rs),low=Math.min(...rs),suited=hand[0].suit===hand[1].suit;
 return Math.min(.98,.12+(pairs?.35+high/35:high/38+low/65)+(suited?.1:0)+(high-low<=2?.08:0));
}

/** Monte Carlo equity from own cards, the board, and exposed cards only.
 * rng/trials are injectable so tests can prove hidden-card independence. */
export function estimateEquity(g:Game,p:Player,rng:()=>number=Math.random,trials?:number):number{
 const visible=g.players.filter(q=>q.id!==p.id).flatMap(q=>q.exposed.map(i=>q.cards[i]));
 const known=[...p.cards,...g.board,...visible];const available:Card[]=[];
 for(const suit of ['♠','♥','♦','♣'] as const)for(let rank=g.gameType==='shortdeck'?6:2;rank<=14;rank++)if(!known.some(k=>k.rank===rank&&k.suit===suit))available.push({rank,suit});
 const stud=['stud','stud8','razz'].includes(g.gameType),omaha=['omaha','omaha8'].includes(g.gameType),opponents=g.players.filter(q=>q.id!==p.id&&!q.folded&&q.cards.length);
 const profile=BOT_PROFILES[g.settings.difficulty],samples=trials??profile.samples;let equity=0;
 for(let t=0;t<samples;t++){
  const deck=[...available];for(let i=deck.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
  const take=()=>deck.pop()!;const mine=[...p.cards];while(stud&&mine.length<7)mine.push(take());
  const hands=[mine];
  for(const q of opponents){
   const count=stud?7:omaha?p.cards.length:g.gameType==='draw'?5:2;let cards=q.exposed.map(i=>q.cards[i]);
   // Continued-action ranges on hard: resample complete hidden holdings, without
   // consulting what this opponent was actually dealt. Rejected cards return.
   for(let attempt=0;attempt<=profile.rangeAttempts;attempt++){
    const drawn=Array.from({length:count-cards.length},take);const candidate=[...cards,...drawn];
    const pressure=q.contributed>20||q.bet>=40;
    const weight=rangeWeight(candidate,g.gameType),commitment=q.contributed/Math.max(1,q.stack+q.contributed);
    const acceptance=g.settings.difficulty==='master'?Math.pow(weight,1+Math.min(1.5,commitment*3)):weight;
    if(stud||g.gameType==='draw'||!pressure||rng()<acceptance||attempt===profile.rangeAttempts){cards=candidate;break;}
    deck.push(...drawn);for(let i=deck.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
   }
   hands.push(cards);
  }
  const board=[...g.board];if(!stud&&g.gameType!=='draw')while(board.length<5)board.push(take());
  if(g.gameType==='draw'&&g.stage==='Before draw'){const recycled:Card[]=[];for(const h of hands){const indexes=chooseDiscards(h,'hard'),removed=indexes.map(i=>h[i]);for(const i of indexes){if(!deck.length)deck.push(...recycled.splice(0));h[i]=take();}recycled.push(...removed);}}
  equity+=showdownShare(g.gameType,hands,board,g.settings.ruleVariant==='trips');
 }
 return equity/samples;
}

export function decideBot(g:Game,rng:()=>number=Math.random,equityOverride?:number):Action{
 const p=g.players[g.turn],difficulty=g.settings.difficulty;
 if(g.stage==='Draw')return{type:'draw',cards:chooseDiscards(p.cards,difficulty)};
 const traits=personality(p.id,g.settings.botStyle);
 const profile=BOT_PROFILES[difficulty],advanced=difficulty==='expert'||difficulty==='master';
 const l=legalActions(g),equity=equityOverride??estimateEquity(g,p,rng),active=g.players.filter(q=>!q.folded&&q.cards.length),opponents=active.length-1;
 const cost=Math.min(l.toCall,p.stack),odds=cost/(g.pot+cost||1);
 const noise=(rng()-.5)*profile.noise;
 const strength=Math.max(0,Math.min(1,equity+noise));
 const late=g.board.length>=4||g.stage==='After draw'||g.street>=3;
 const position=active.filter(q=>!q.allIn).length>1&&g.pending[g.pending.length-1]===p.id;
 const smallCost=cost<=20&&cost<=p.stack*.04;
 const fair=1/active.length;
 const valueThreshold=Math.max(advanced&&position?.43:.48,fair+.23)+(l.toCall? .04:0)+traits.valueShift;
 // Bluffs shrink in multiway pots and against big commitments, and stop when
 // there is no stack left to exert pressure. Easy plays more passively.
 const bluffChance=profile.bluff*traits.bluffScale;
 const contested=active.some(q=>q.id!==p.id&&(q.allIn||q.stack<=g.pot*.25));
 const bluff=opponents<=2&&position&&!l.toCall&&p.stack>g.pot&&(!advanced||!contested&&(late||equity>fair*.65))&&rng()<bluffChance;
 const value=strength>valueThreshold;
 if(l.canRaise&&(value||bluff)){
  const fraction=bluff?.48:strength>.82?.8:advanced&&position&&opponents===1?.38:opponents>2?.65:.5;
  let amount=g.limit?l.maxRaiseTo:Math.max(l.minRaiseTo,g.currentBet+Math.round((g.pot+cost)*fraction*traits.betScale/10)*10);
  // Avoid an incidental tiny remaining stack when making a strong value bet.
  if(!g.limit&&strength>.82&&l.maxRaiseTo-amount<g.pot*.2)amount=l.maxRaiseTo;
  amount=Math.min(amount,l.maxRaiseTo);
  if(amount>=l.minRaiseTo||amount===p.bet+p.stack)return{type:'raise',amount};
 }
 if(!cost)return{type:'check'};
 const margin=difficulty==='easy'?-.04:difficulty==='medium'?.015:advanced?(late?0:position?.012:.035)+(opponents>2?.018:0):late?.015:.035;
 const implied=!late&&smallCost?.025:0;
 if(strength+implied>=odds+margin+traits.callMargin)return{type:'call'};
 return{type:'fold'};
}

