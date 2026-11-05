import type {BotStyle} from './botPersonality.ts';
import { decideBot } from './bots.ts';
export type Variant = 'holdem'|'omaha'|'draw'|'stud'|'horse'|'shortdeck';
export type GameType = 'holdem'|'omaha'|'draw'|'stud'|'omaha8'|'razz'|'stud8'|'shortdeck';
export type Difficulty = 'easy'|'medium'|'hard'|'expert'|'master';
export type Card = { rank:number; suit:'♠'|'♥'|'♦'|'♣' };
export type Settings = { variant:Variant; bots:number; difficulty:Difficulty; startingChips:number; carryChips?:boolean; ruleVariant?:string; botStyle?:BotStyle };
export type Player = { id:number; name:string; human:boolean; stack:number; cards:Card[]; folded:boolean; allIn:boolean; bet:number; contributed:number; exposed:number[]; lastAction?:string };
export type Action = {type:'fold'|'check'|'call'|'raise'|'draw';amount?:number;cards?:number[]};
export type Game = { settings:Settings; players:Player[]; board:Card[]; deck:Card[]; discards:Card[]; pot:number; currentBet:number; minRaise:number; turn:number; stage:string; gameType:GameType; handNumber:number; dealer:number; log:string[]; result?:{summary:string;winners:number[];payouts:number[]}; pending:number[]; acted:number[]; raiseCount:number; lastActionBet:number[]; street:number; limit:boolean; bringIn:boolean; };
export const cardText=(c:Card)=>c.rank===15?'Joker':`${({11:'J',12:'Q',13:'K',14:'A'} as Record<number,string>)[c.rank]||c.rank}${c.suit}`;
export const HAND_NAMES=['High card','One pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'];
const choose=<T,>(xs:T[],n:number):T[][]=>n===0?[[]]:xs.flatMap((x,i)=>choose(xs.slice(i+1),n-1).map(rest=>[x,...rest]));
export function evaluateFive(cards:Card[]):number[] {
 const rs=cards.map(c=>c.rank).sort((a,b)=>b-a), groups=Array.from(new Set(rs)).map(r=>({r,n:rs.filter(x=>x===r).length})).sort((a,b)=>b.n-a.n||b.r-a.r);
 const unique=[...new Set(rs)];const straight=unique.length===5&&(unique[0]-unique[4]===4?unique[0]:unique.join(',')==='14,5,4,3,2'?5:0);const flush=cards.every(c=>c.suit===cards[0].suit);
 if(straight&&flush)return[8,straight];if(groups[0].n===4)return[7,groups[0].r,groups[1].r];if(groups[0].n===3&&groups[1]?.n===2)return[6,groups[0].r,groups[1].r];if(flush)return[5,...rs];if(straight)return[4,straight];if(groups[0].n===3)return[3,...groups.map(g=>g.r)];if(groups[0].n===2&&groups[1]?.n===2)return[2,...groups.map(g=>g.r)];if(groups[0].n===2)return[1,...groups.map(g=>g.r)];return[0,...rs];
}
export const compare=(a:number[],b:number[])=>{for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]||0)-(b[i]||0);if(d)return Math.sign(d);}return 0;};
export function evaluateHigh(cards:Card[],board:Card[]=[],omaha=false):number[]{const hands=omaha?choose(cards,2).flatMap(h=>choose(board,3).map(b=>[...h,...b])):choose([...cards,...board],5);return hands.map(evaluateFive).reduce((a,b)=>compare(a,b)>0?a:b,[-1]);}
export function evaluateShort(cards:Card[],board:Card[]=[],tripsOverStraight=false):number[]{return choose([...cards,...board],5).map(h=>{const v=evaluateFive(h),r=h.map(c=>c.rank).sort((a,b)=>b-a);if(r.join(',')==='14,9,8,7,6'){v[0]=h.every(c=>c.suit===h[0].suit)?8:4;v[1]=9;v.length=2;}if(v[0]===5)v[0]=6;else if(v[0]===6)v[0]=5;if(tripsOverStraight){if(v[0]===3)v[0]=4;else if(v[0]===4)v[0]=3;}return v}).reduce((a,b)=>compare(a,b)>0?a:b,[-1])}
export function selectedPokerType(settings:Settings,handNumber:number):GameType{const id=settings.ruleVariant;if(settings.variant==='horse'){const mix:GameType[]=id==='hose'?['holdem','omaha8','stud','stud8']:['holdem','omaha8','razz','stud','stud8'];return mix[Math.floor((handNumber-1)/8)%mix.length];}if(settings.variant==='omaha'&&['omaha8','plo8','bigo'].includes(id??''))return'omaha8';if(settings.variant==='stud'&&(id==='razz'||id==='stud8'))return id;return settings.variant;}
export function evaluateLow(cards:Card[],board:Card[]=[],omaha=false,qualify=true):number[]|null {
 const hands=omaha?choose(cards,2).flatMap(h=>choose(board,3).map(b=>[...h,...b])):choose([...cards,...board],5);
 const ranks=hands.map(h=>h.map(c=>c.rank===14?1:c.rank).sort((a,b)=>b-a)).filter(h=>new Set(h).size===5&&(!qualify||h[0]<=8));return ranks.reduce<number[]|null>((a,b)=>!a||compare(b,a)<0?b:a,null);
}
const shuffled=()=>{const d:Card[]=[];for(const suit of ['♠','♥','♦','♣'] as const)for(let rank=2;rank<=14;rank++)d.push({rank,suit});for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]];}return d;};
const alive=(g:Game)=>g.players.filter(p=>!p.folded&&p.cards.length);
const canAct=(g:Game)=>alive(g).filter(p=>!p.allIn);
const order=(g:Game,start:number)=>Array.from({length:g.players.length},(_,i)=>(start+i)%g.players.length);
const pay=(g:Game,p:Player,n:number)=>{n=Math.min(p.stack,Math.max(0,Math.floor(n)));p.stack-=n;p.bet+=n;p.contributed+=n;g.pot+=n;p.allIn=p.stack===0;};
const note=(g:Game,s:string)=>{g.log.push(s);if(g.log.length>100)g.log.shift();};
export const streetBet=(g:Game)=>g.limit&&g.street>=(['stud','stud8','razz'].includes(g.gameType)?2:2)?40:20;
export function legalActions(g:Game){const p=g.players[g.turn];if(!p||g.result)return {toCall:0,minRaiseTo:0,maxRaiseTo:0,canRaise:false};const toCall=Math.max(0,g.currentBet-p.bet),minRaiseTo=g.gameType==='shortdeck'&&g.currentBet>0?g.currentBet+g.minRaise:g.bringIn||g.currentBet<20?20:g.currentBet+g.minRaise;let maxRaiseTo=p.bet+p.stack;
 if(g.limit)maxRaiseTo=Math.min(maxRaiseTo,g.bringIn?20:g.currentBet+streetBet(g));else if(g.settings.variant==='omaha'||g.settings.variant==='holdem'&&g.settings.ruleVariant==='pot')maxRaiseTo=Math.min(maxRaiseTo,g.currentBet+g.pot+toCall);
 return {toCall,minRaiseTo,maxRaiseTo,canRaise:(!g.acted.includes(p.id)||g.currentBet-(g.lastActionBet[p.id]||0)>=g.minRaise||(g.lastActionBet[p.id]===0&&p.bet===0))&&maxRaiseTo>g.currentBet&&(!g.limit||g.raiseCount<4)&&canAct(g).length>1};}
export function createGame(settings:Settings):Game {
 const safe={...settings,bots:Math.max(1,Math.min(5,Math.floor(settings.bots))),startingChips:Math.max(100,Math.floor(settings.startingChips))};
 const g:Game={settings:safe,players:Array.from({length:safe.bots+1},(_,id)=>({id,name:id===0?'You':['Milo','Cleo','Atlas','Juno','Remy'][id-1],human:id===0,stack:safe.startingChips,cards:[],folded:false,allIn:false,bet:0,contributed:0,exposed:[]})),board:[],deck:[],discards:[],pot:0,currentBet:0,minRaise:20,turn:0,stage:'',gameType:'holdem',handNumber:0,dealer:-1,log:[],pending:[],acted:[],raiseCount:0,lastActionBet:[],street:0,limit:false,bringIn:false};return nextHand(g);
}
function openingStud(g:Game){const low=g.gameType==='razz';const rank=(p:Player)=>{const rs=p.exposed.map(i=>p.cards[i].rank).map(r=>low&&r===14?1:r).sort((a,b)=>b-a);const gr=[...new Set(rs)].map(r=>({r,n:rs.filter(x=>x===r).length})).sort((a,b)=>b.n-a.n||b.r-a.r);const category=gr[0].n===4?7:gr[0].n===3?3:gr[0].n===2&&gr[1]?.n===2?2:gr[0].n===2?1:0;return[category,...gr.map(v=>v.r)];};
 return order(g,(g.dealer+1)%g.players.length).filter(i=>!g.players[i].folded&&!g.players[i].allIn).sort((a,b)=>(low?1:-1)*compare(rank(g.players[a]),rank(g.players[b])))[0];}
function beginRound(g:Game,start:number){g.pending=order(g,start).filter(i=>!g.players[i].folded&&!g.players[i].allIn&&g.players[i].cards.length);g.acted=[];g.lastActionBet=[];g.turn=g.pending[0]??-1;}
export function nextHand(g:Game):Game {
 if(g.handNumber&&!g.result)throw new Error('Finish the current hand first.');
 if(!g.settings.carryChips||g.players.filter(p=>p.stack>0).length<2||g.players[0].stack===0)g.players.forEach(p=>p.stack=g.settings.startingChips);
 g.handNumber++;const upcoming=selectedPokerType(g.settings,g.handNumber);if(!(g.settings.variant==='horse'&&['razz','stud','stud8'].includes(upcoming)))g.dealer=(g.dealer+1)%g.players.length;while(g.players[g.dealer].stack===0)g.dealer=(g.dealer+1)%g.players.length;
 g.gameType=upcoming;g.limit=g.settings.variant==='horse'||['stud','stud8','razz'].includes(g.gameType)||g.settings.ruleVariant==='limit'||g.settings.variant==='omaha'&&g.settings.ruleVariant==='omaha8';g.board=[];g.deck=shuffled().filter(c=>g.gameType!=='shortdeck'||c.rank>=6);g.discards=[];g.pot=0;g.currentBet=0;g.minRaise=20;g.street=0;g.raiseCount=0;g.result=undefined;g.bringIn=false;g.log=[];
 g.players.forEach(p=>{p.cards=[];p.bet=0;p.contributed=0;p.folded=p.stack===0;p.allIn=false;p.exposed=[];p.lastAction=undefined;});
 const stud=['stud','stud8','razz'].includes(g.gameType);const seats=g.players.filter(p=>!p.folded);
 if(stud){for(const p of seats){pay(g,p,2);p.bet=0;p.cards=[g.deck.pop()!,g.deck.pop()!,g.deck.pop()!];p.exposed=[2];}g.stage='Third street';const low=g.gameType==='razz';const suitOrder={'♣':0,'♦':1,'♥':2,'♠':3};const sorted=[...seats].sort((a,b)=>{const ca=a.cards[2],cb=b.cards[2];const ra=low&&ca.rank===14?1:ca.rank,rb=low&&cb.rank===14?1:cb.rank;return (low?-1:1)*(ra-rb||suitOrder[ca.suit]-suitOrder[cb.suit]);});const bring=sorted[0].allIn?order(g,(sorted[0].id+1)%g.players.length).map(i=>g.players[i]).find(p=>!p.folded&&!p.allIn):sorted[0];if(bring){pay(g,bring,5);g.currentBet=bring.bet;g.bringIn=true;note(g,`${bring.name} posts the bring-in (${bring.bet}).`);beginRound(g,(bring.id+1)%g.players.length);}else beginRound(g,0);
 }else{const count=g.gameType==='draw'?5:['omaha','omaha8'].includes(g.gameType)?(['five','bigo'].includes(g.settings.ruleVariant??'')?5:4):2;for(let c=0;c<count;c++)for(const i of order(g,(g.dealer+1)%g.players.length))if(!g.players[i].folded)g.players[i].cards.push(g.deck.pop()!);
 if(g.gameType==='shortdeck'){for(const p of seats){pay(g,p,10);p.bet=0;}pay(g,g.players[g.dealer],10);g.currentBet=10;g.stage='Pre-flop';note(g,'Everyone antes 10; button posts a 10 blind.');beginRound(g,(g.dealer+1)%g.players.length);}else{
 const ids=order(g,(g.dealer+1)%g.players.length).filter(i=>!g.players[i].folded);const sb=seats.length===2?g.dealer:ids[0],bb=seats.length===2?ids[0]:ids[1];pay(g,g.players[sb],10);pay(g,g.players[bb],20);g.currentBet=20;g.raiseCount=1;g.stage=g.gameType==='draw'?'Before draw':'Pre-flop';note(g,`${g.players[sb].name} posts 10 · ${g.players[bb].name} posts 20.`);beginRound(g,(bb+1)%g.players.length);}}
 autoAdvance(g);return g;
}
function autoAdvance(g:Game){if(g.result)return;if(alive(g).length===1){settle(g);return;}g.pending=g.pending.filter(i=>!g.players[i].folded&&!g.players[i].allIn);if(canAct(g).length<=1){const p=canAct(g)[0];if(p&&p.bet<g.currentBet&&g.pending.includes(p.id)){g.turn=p.id;return;}g.pending=[];}if(!g.pending.length)advance(g);else g.turn=g.pending[0];}
function advance(g:Game){if(g.result)return;g.street++;g.players.forEach(p=>p.bet=0);g.currentBet=0;g.minRaise=streetBet(g);g.raiseCount=0;g.bringIn=false;
 if(g.gameType==='draw'){if(g.street===1){g.stage='Draw';g.pending=order(g,(g.dealer+1)%g.players.length).filter(i=>!g.players[i].folded);g.turn=g.pending[0];return;}if(g.street>=3){settle(g);return;}g.stage='After draw';}
 else if(['stud','stud8','razz'].includes(g.gameType)){if(g.street>4){settle(g);return;}for(const p of alive(g)){p.cards.push(g.deck.pop()!);if(g.street<4)p.exposed.push(p.cards.length-1);}g.stage=['Third street','Fourth street','Fifth street','Sixth street','Seventh street'][g.street];}
 else{if(g.street>3){settle(g);return;}g.deck.pop();g.board.push(...Array.from({length:g.street===1?3:1},()=>g.deck.pop()!));g.stage=['Pre-flop','Flop','Turn','River'][g.street];}
 beginRound(g,['stud','stud8','razz'].includes(g.gameType)?openingStud(g)??0:(g.dealer+1)%g.players.length);autoAdvance(g);
}
export function act(g:Game,action:Action):Game {
 if(g.result)throw new Error('This hand is finished.');const p=g.players[g.turn];if(!p)throw new Error('No player to act.');
 if(g.stage==='Draw'){if(action.type!=='draw')throw new Error('Choose cards to exchange, or stand pat.');const inds=[...new Set(action.cards||[])];if(inds.some(i=>i<0||i>=5||!Number.isInteger(i)))throw new Error('Invalid card selection.');const removed=inds.map(i=>p.cards[i]);for(const i of inds){if(!g.deck.length){g.deck=g.discards;g.discards=[];for(let j=g.deck.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[g.deck[j],g.deck[k]]=[g.deck[k],g.deck[j]];}}if(!g.deck.length)throw new Error('Deck exhausted.');p.cards[i]=g.deck.pop()!;}g.discards.push(...removed);p.lastAction=inds.length?`Draw ${inds.length}`:'Stand pat';note(g,`${p.name} ${inds.length?`draws ${inds.length}`:'stands pat'}.`);g.pending=g.pending.filter(i=>i!==p.id);if(!g.pending.length)advance(g);else g.turn=g.pending[0];return g;}
 const legal=legalActions(g);if(action.type==='draw')throw new Error('Not a draw round.');
 if(action.type==='fold'){p.folded=true;p.lastAction='Fold';note(g,`${p.name} folds.`);}else if(action.type==='check'){if(legal.toCall)throw new Error('You must call, raise, or fold.');p.lastAction='Check';note(g,`${p.name} checks.`);}else if(action.type==='call'){const n=Math.min(p.stack,legal.toCall);pay(g,p,n);p.lastAction=n?`Call ${n}${p.allIn?' · all-in':''}`:'Check';note(g,`${p.name} ${n?`calls ${n}`:'checks'}${p.allIn?' · all-in':''}.`);}else if(action.type==='raise'){const target=Math.floor(action.amount??legal.minRaiseTo);if(!legal.canRaise||target<=g.currentBet||target>legal.maxRaiseTo)throw new Error('That raise is not available.');const allIn=target===p.bet+p.stack;if(target<legal.minRaiseTo&&!allIn)throw new Error(`Minimum raise is to ${legal.minRaiseTo}.`);if(g.limit&&target!==legal.maxRaiseTo)throw new Error(`Fixed-limit raise must be to ${legal.maxRaiseTo}.`);const full=target>=legal.minRaiseTo;const previous=g.currentBet;pay(g,p,target-p.bet);g.currentBet=target;if(full){g.minRaise=g.limit?streetBet(g):previous<20&&g.gameType!=='shortdeck'?target:target-previous;g.acted=[];g.raiseCount++;}g.bringIn=g.bringIn&&target<20;g.pending=order(g,(p.id+1)%g.players.length).filter(i=>i!==p.id&&!g.players[i].folded&&!g.players[i].allIn&&g.players[i].bet<g.currentBet);p.lastAction=`${previous?'Raise':'Bet'} ${target}${p.allIn?' · all-in':''}`;note(g,`${p.name} ${previous?'raises':'bets'} to ${target}${p.allIn?' · all-in':''}.`);}
 g.acted.push(p.id);g.lastActionBet[p.id]=g.currentBet;g.pending=g.pending.filter(i=>i!==p.id);autoAdvance(g);return g;
}
export function settle(g:Game){const payouts=g.players.map(()=>0);const levels=[...new Set(g.players.map(p=>p.contributed).filter(n=>n>0))].sort((a,b)=>a-b);let last=0;const winners=new Set<number>();let detail='';for(const level of levels){const contributors=g.players.filter(p=>p.contributed>=level);let amount=(level-last)*contributors.length;last=level;if(contributors.length===1){payouts[contributors[0].id]+=amount;continue;}const eligible=contributors.filter(p=>!p.folded);if(!eligible.length)continue;
 const award=(ids:number[],n:number)=>{const sorted=order(g,(g.dealer+1)%g.players.length).filter(i=>ids.includes(i));const share=Math.floor(n/ids.length);let remainder=n%ids.length;for(const id of sorted){payouts[id]+=share+(remainder-->0?1:0);winners.add(id);}};
 if(eligible.length===1){award([eligible[0].id],amount);continue;}const omaha=['omaha','omaha8'].includes(g.gameType);const scores=eligible.map(p=>({p,high:g.gameType==='shortdeck'?evaluateShort(p.cards,g.board,g.settings.ruleVariant==='trips'):evaluateHigh(p.cards,g.board,omaha),low:evaluateLow(p.cards,g.board,omaha,g.gameType!=='razz')}));
 if(g.gameType==='razz'){const lows=eligible.map(p=>({p,score:evaluateRazz(p.cards)}));const best=lows.reduce((a,b)=>compare(a.score,b.score)<0?a:b);award(lows.filter(s=>compare(s.score,best.score)===0).map(s=>s.p.id),amount);detail='Ace-to-five low';continue;}
 const high=scores.reduce((a,b)=>compare(a.high,b.high)>0?a:b);const highIds=scores.filter(s=>compare(s.high,high.high)===0).map(s=>s.p.id);detail=g.gameType==='shortdeck'&&g.settings.ruleVariant==='trips'&&high.high[0]===4?'Three of a kind':g.gameType==='shortdeck'&&g.settings.ruleVariant==='trips'&&high.high[0]===3?'Straight':g.gameType==='shortdeck'&&high.high[0]===6?'Flush':g.gameType==='shortdeck'&&high.high[0]===5?'Full house':HAND_NAMES[high.high[0]];const lows=scores.filter(s=>s.low);if(['omaha8','stud8'].includes(g.gameType)&&lows.length){const low=lows.reduce((a,b)=>compare(a.low!,b.low!)<0?a:b);award(highIds,Math.ceil(amount/2));award(lows.filter(s=>compare(s.low!,low.low!)===0).map(s=>s.p.id),Math.floor(amount/2));detail+=' · high/low split';}else award(highIds,amount);
 }
 g.players.forEach((p,i)=>p.stack+=payouts[i]);const ids=[...winners];const summary=alive(g).length===1?`${alive(g)[0].name} wins ${g.pot} uncontested.`:ids.map(i=>`${g.players[i].name} +${payouts[i]}`).join(' · ')+(detail?` — ${detail}`:'');g.result={summary,winners:ids,payouts};g.stage='Showdown';g.turn=-1;g.pending=[];note(g,summary);
}
export { decideBot as botAction } from './bots.ts';
export function runBots(g:Game):Game {let safety=0;while(!g.result&&g.turn!==0&&safety++<250)act(g,decideBot(g));if(safety>=250)throw new Error('Action limit reached.');return g;}

/** Ace-to-five lowball including paired lows; straights and flushes do not count. Smaller is better. */
export function evaluateRazz(cards:Card[]):number[]{return choose(cards,5).map(hand=>{const rs=hand.map(c=>c.rank===14?1:c.rank).sort((a,b)=>b-a);const gr=[...new Set(rs)].map(r=>({r,n:rs.filter(v=>v===r).length})).sort((a,b)=>b.n-a.n||b.r-a.r);const ns=gr.map(v=>v.n);const category=ns[0]===4?5:ns[0]===3&&ns[1]===2?4:ns[0]===3?3:ns[0]===2&&ns[1]===2?2:ns[0]===2?1:0;return[category,...gr.map(v=>v.r)];}).reduce((a,b)=>compare(a,b)<0?a:b,[99]);}






