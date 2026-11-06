import {cardText,type Card} from './engine.ts';
import {personality} from './botPersonality.ts';
import {chosen,removeCards,finishSide,noteSide,teamSeats,type SideGame,type SideAction} from './chiplessTypes.ts';
const suits:Card['suit'][]=['♣','♦','♥','♠'];
const red=(s:Card['suit'])=>s==='♥'||s==='♦';
export function trickSuit(g:SideGame,c:Card){return g.kind==='euchre'&&c.rank===11&&red(c.suit)===red(g.details.trump)?g.details.trump as Card['suit']:c.suit;}
export function trickRank(g:SideGame,c:Card){return g.kind==='euchre'&&c.rank===11&&trickSuit(g,c)===g.details.trump?(c.suit===g.details.trump?100:99):c.rank;}
const active=(g:SideGame)=>g.hands.map((_,i)=>i).filter(i=>i!==g.details.sittingOut);
const next=(g:SideGame,p:number)=>{do{p=(p+1)%4}while(p===g.details.sittingOut);return p;};
function winning(g:SideGame){return g.board.reduce((a,b)=>{const x=trickSuit(g,a.card),y=trickSuit(g,b.card);return x===y?trickRank(g,b.card)>trickRank(g,a.card)?b:a:y===g.details.trump?b:a;});}
export const bridgeContract=(bid:number)=>`${Math.floor(bid/5)+1}${[...suits,'NT'][bid%5]}`;
export function bridgeScore(level:number,denom:number,factor:number,vulnerable:boolean,tricks:number){
 const target=level+6,extra=tricks-target;
 if(extra<0){const down=-extra;if(factor===1)return-(vulnerable?100:50)*down;const penalty=vulnerable?200+300*(down-1):down===1?100:down===2?300:down===3?500:500+300*(down-3);return-penalty*(factor===4?2:1);}
 const base=(denom<2?20*level:denom===4?40+30*(level-1):30*level)*factor;
 const bonus=base>=100?(vulnerable?500:300):50,slam=level===6?(vulnerable?750:500):level===7?(vulnerable?1500:1000):0;
 const over=factor===1?(denom<2?20:30)*extra:extra*(vulnerable?200:100)*(factor===4?2:1);
 return base+bonus+slam+over+(factor===2?50:factor===4?100:0);
}
export function initSocialTricks(g:SideGame,previous?:SideGame){
 const n=g.kind==='euchre'?5:13;for(let k=0;k<n;k++)for(let j=1;j<=4;j++)g.hands[(g.dealer+j)%4].push(g.stock.pop()!);
 g.details={tricks:[0,0,0,0],roundPoints:[0,0,0,0],trump:g.kind==='spades'?'♠':null,broken:false,bids:[null,null,null,null],bags:previous?.details.bags??[0,0]};g.turn=(g.dealer+1)%4;
 if(g.kind==='bridge'){g.turn=g.dealer;g.stage='bid';Object.assign(g.details,{bid:-1,bidder:-1,factor:1,passes:0,firstDenom:[Array(5).fill(null),Array(5).fill(null)],calls:[],dummyOpen:false});}
 if(g.kind==='spades')g.stage='bid';
 if(g.kind==='hearts'){g.details.passOffset=[1,3,2,0][(g.round-1)%4];g.details.passBuffer=Array(4).fill(null);if(g.details.passOffset){g.stage='pass';g.turn=0;}else startHearts(g);}
 if(g.kind==='euchre'){g.details.upcard=g.stock.pop()!;g.details.bidRound=1;g.details.passes=0;g.stage='bid';}
 noteSide(g,g.stage==='bid'?'Choose your bid.':g.stage==='pass'?'Choose three cards to pass.':'Follow the led suit.');
}
function startHearts(g:SideGame){g.stage='play';g.turn=g.hands.findIndex(h=>h.some(c=>c.rank===2&&c.suit==='♣'));}
export function socialLegal(g:SideGame){const h=g.hands[g.turn]??[],all=h.map((_,i)=>i);if(g.stage!=='play')return all;
 if(!g.board.length){if(g.kind==='hearts'&&g.trickNumber===0)return all.filter(i=>h[i].rank===2&&h[i].suit==='♣');if((g.kind==='hearts'||g.kind==='spades')&&!g.details.broken){const forbidden=g.kind==='hearts'?'♥':'♠',other=all.filter(i=>h[i].suit!==forbidden);if(other.length)return other;}return all;}
 const led=trickSuit(g,g.board[0].card),follow=all.filter(i=>trickSuit(g,h[i])===led);if(follow.length)return follow;
 if(g.kind==='hearts'&&g.trickNumber===0){const safe=all.filter(i=>h[i].suit!=='♥'&&!(h[i].suit==='♠'&&h[i].rank===12));if(safe.length)return safe;}return all;
}
function euchreTrump(g:SideGame,p:number,suit:Card['suit'],alone:boolean){g.details.maker=p;g.details.trump=suit;g.details.sittingOut=alone?(p+2)%4:undefined;g.lastActions[p]=`${suit}${alone?' alone':''}`;g.details.alone=alone;
 if(g.details.bidRound===1){g.hands[g.dealer].push(g.details.upcard);g.stage='euchreDiscard';g.turn=g.dealer;}else{g.stage='play';g.turn=next(g,g.dealer);}}
export function socialAct(g:SideGame,a:SideAction){const p=g.turn,d=g.details;
 if(g.stage==='pass'){const ids=chosen(g,a,3);if(a.type!=='pass')throw new Error('Pass three cards.');d.passBuffer[p]=ids.map(i=>g.hands[p][i]);g.lastActions[p]='Pass 3';if(d.passBuffer.every(Boolean)){for(let i=0;i<4;i++)g.hands[i]=g.hands[i].filter(c=>!d.passBuffer[i].some((x:Card)=>x.rank===c.rank&&x.suit===c.suit));for(let i=0;i<4;i++)g.hands[(i+d.passOffset)%4].push(...d.passBuffer[i]);d.passBuffer=Array(4).fill(null);startHearts(g);}else g.turn=(p+1)%4;return;}
 if(g.stage==='euchreDiscard'){if(a.type!=='discard')throw new Error('Discard one card.');removeCards(g,p,chosen(g,a,1));g.stage='play';g.turn=next(g,g.dealer);return;}
 if(g.stage==='bid'){
  if(g.kind==='spades'){if(a.type!=='bid'||!Number.isInteger(a.number)||a.number!<0||a.number!>13)throw new Error('Bid Nil or 1–13 tricks.');d.bids[p]=a.number;g.lastActions[p]=a.number===0?'Nil':`Bid ${a.number}`;g.turn=(p+1)%4;if(d.bids.every((x:any)=>x!==null)){g.stage='play';g.turn=(g.dealer+1)%4;}return;}
  if(g.kind==='euchre'){if(a.type==='pass'){if(d.bidRound===2&&p===g.dealer)throw new Error('Dealer must name trump on the second round.');g.lastActions[p]='Pass';d.passes++;g.turn=(p+1)%4;if(d.passes===4){d.bidRound=2;d.passes=0;g.turn=(g.dealer+1)%4;}return;}
   if(a.type!=='bid'||!suits.includes(a.suit as any)||d.bidRound===1&&a.suit!==d.upcard.suit||d.bidRound===2&&a.suit===d.upcard.suit)throw new Error('Choose an available trump suit.');euchreTrump(g,p,a.suit as Card['suit'],!!a.alone);return;}
  if(a.type==='pass'){d.passes++;g.lastActions[p]='Pass';d.calls.push({seat:p,text:'Pass'});}
  else if(a.type==='bid'){if(!Number.isInteger(a.number)||a.number!<0||a.number!>34||a.number!<=d.bid)throw new Error('Bid above the current contract.');d.bid=a.number;d.bidder=p;d.factor=1;d.passes=0;if(d.firstDenom[p%2][a.number!%5]===null)d.firstDenom[p%2][a.number!%5]=p;g.lastActions[p]=bridgeContract(a.number!);d.calls.push({seat:p,text:g.lastActions[p]});}
  else if(a.type==='double'&&d.bid>=0&&d.bidder%2!==p%2&&d.factor===1){d.factor=2;d.passes=0;g.lastActions[p]='Double';d.calls.push({seat:p,text:'Double'});}
  else if(a.type==='redouble'&&d.bid>=0&&d.bidder%2===p%2&&d.factor===2){d.factor=4;d.passes=0;g.lastActions[p]='Redouble';d.calls.push({seat:p,text:'Redouble'});}else throw new Error('That call is unavailable.');
  g.turn=(p+1)%4;if(d.bid<0&&d.passes===4){finishSide(g,'Passed out · no score');g.matchDone=g.round%16===0;return;}if(d.bid>=0&&d.passes===3){d.declarer=d.firstDenom[d.bidder%2][d.bid%5];d.dummy=(d.declarer+2)%4;d.trump=d.bid%5===4?null:suits[d.bid%5];g.turn=(d.declarer+1)%4;g.stage='play';noteSide(g,`${bridgeContract(d.bid)}${d.factor===2?' doubled':d.factor===4?' redoubled':''} · opening lead`);}return;
 }
 if(g.stage!=='play'||a.type!=='play')throw new Error('Choose a legal card.');const ids=chosen(g,a,1);if(!socialLegal(g).includes(ids[0]))throw new Error('Follow suit or the opening-lead rule.');const c=removeCards(g,p,ids)[0];g.board.push({seat:p,card:c});g.played.push(c);g.lastActions[p]=cardText(c);if(g.kind==='bridge')d.dummyOpen=true;if(c.suit===(g.kind==='spades'?'♠':'♥'))d.broken=true;g.turn=next(g,p);
 if(g.board.length===active(g).length){const w=winning(g);d.tricks[w.seat]++;d.roundPoints[w.seat]+=g.board.reduce((n,t)=>n+(t.card.suit==='♥'?1:t.card.suit==='♠'&&t.card.rank===12?13:0),0);g.lastTrick=g.board;g.board=[];g.trickNumber++;g.turn=w.seat;if(active(g).every(i=>!g.hands[i].length))finishSocial(g);}
}
export function bridgeVulnerable(round:number,team:number){const cycle=[-1,0,1,2,0,1,2,-1,1,2,-1,0,2,-1,0,1],v=cycle[(round-1)%16];return v===2||v===team;}
function finishSocial(g:SideGame){const d=g.details;
 if(g.kind==='bridge'){const team=d.declarer%2,tricks=d.tricks[team]+d.tricks[team+2],points=bridgeScore(Math.floor(d.bid/5)+1,d.bid%5,d.factor,bridgeVulnerable(g.round,team),tricks),winner=points>=0?team:1-team;g.scores[winner]+=Math.abs(points);g.matchDone=g.round%16===0;finishSide(g,`${bridgeContract(d.bid)} · ${tricks} tricks · ${Math.abs(points)} to ${winner===0?'your team':'opponents'}`,teamSeats(winner));return;}
 if(g.kind==='euchre'){const team=d.maker%2,tricks=d.tricks[team]+d.tricks[team+2],winner=tricks>=3?team:1-team,points=tricks<3?2:tricks===5?(d.alone?4:2):1;g.scores[winner]+=points;g.matchDone=g.scores.some(n=>n>=10);finishSide(g,`${winner===0?'Your team':'Opponents'} +${points} · ${tricks} maker tricks`,teamSeats(winner));return;}
 if(g.kind==='spades'){for(let team=0;team<2;team++){const seats=teamSeats(team),bid=seats.reduce((n,i)=>n+d.bids[i],0),made=seats.filter(i=>d.bids[i]!==0).reduce((n,i)=>n+d.tricks[i],0),total=seats.reduce((n,i)=>n+d.tricks[i],0);g.scores[team]+=made>=bid?10*bid+Math.max(0,total-bid):-10*bid;const bags=made>=bid?Math.max(0,total-bid):seats.filter(i=>d.bids[i]===0).reduce((n,i)=>n+d.tricks[i],0);d.bags[team]+=bags;while(d.bags[team]>=10){g.scores[team]-=100;d.bags[team]-=10;}for(const i of seats)if(d.bids[i]===0)g.scores[team]+=d.tricks[i]===0?100:-100;}
  g.matchDone=Math.max(...g.scores)>=500&&g.scores[0]!==g.scores[1];const delta=g.scores.map((s,i)=>s-g.before[i]),best=g.matchDone?g.scores:delta;finishSide(g,`Team score ${g.scores.join(' : ')} · bags ${d.bags.join(' : ')}`,best[0]===best[1]?[]:teamSeats(best[0]>best[1]?0:1));return;}
 const moon=d.roundPoints.indexOf(26);for(let i=0;i<4;i++)g.scores[i]+=moon>=0?(i===moon?0:26):d.roundPoints[i];g.matchDone=Math.max(...g.scores)>=100;const best=g.matchDone?g.scores:d.roundPoints,low=Math.min(...best);finishSide(g,moon>=0?`Seat ${moon+1} shoots the moon · others +26`:`Penalty points ${d.roundPoints.join(' / ')}`,g.matchDone?best.map((n:number,i:number)=>n===low?i:-1).filter((i:number)=>i>=0):moon>=0?[moon]:best.map((n:number,i:number)=>n===low?i:-1).filter((i:number)=>i>=0));
}
export function socialBot(g:SideGame):SideAction{const p=g.turn,h=g.hands[p],d=g.details,easy=g.difficulty==='easy',traits=personality(p,g.botStyle),hcp=h.reduce((n,c)=>n+Math.max(0,c.rank-10),0);
 if(g.stage==='pass')return{type:'pass',indices:h.map((c,i)=>({i,v:(c.suit==='♠'&&c.rank===12?100:0)+c.rank+(c.suit==='♥'?5:0)})).sort((a,b)=>b.v-a.v).slice(0,3).map(x=>x.i)};
 if(g.stage==='euchreDiscard')return{type:'discard',indices:[socialLegal(g).sort((a,b)=>(trickSuit(g,h[a])===d.trump?40:0)+trickRank(g,h[a])-(trickSuit(g,h[b])===d.trump?40:0)-trickRank(g,h[b]))[0]]};
 if(g.stage==='bid'){
  if(g.kind==='spades'){const value=h.reduce((n,c)=>n+(c.rank===14?1:c.rank===13?.55:c.rank===12?.2:0),0)+Math.max(0,h.filter(c=>c.suit==='♠').length-3)*.4;return{type:'bid',number:Math.max(1,Math.min(13,Math.round(value+traits.bidShift/15)))};}
  if(g.kind==='euchre'){const allowed=d.bidRound===1?[d.upcard.suit]:suits.filter(s=>s!==d.upcard.suit),best=allowed.map((s:Card['suit'])=>({s,v:h.reduce((n,c)=>n+(c.suit===s?2:0)+(c.rank===11&&red(c.suit)===red(s)?3:0)+(c.rank===14?1:0),0)})).sort((a:any,b:any)=>b.v-a.v)[0];return best.v>=7+traits.valueShift*15||d.bidRound===2&&p===g.dealer?{type:'bid',suit:best.s,alone:best.v>=15}:{type:'pass'};}
  const partner=(p+2)%4,partnerCall=d.calls.some((x:any)=>x.seat===partner&&!['Pass','Double','Redouble'].includes(x.text)),cap=Math.min(7,Math.max(1,Math.floor((hcp+(partnerCall?12:0)-13)/3))),counts=suits.map(s=>h.filter(c=>c.suit===s).length);let denomination=counts.indexOf(Math.max(...counts));if(hcp>=15&&Math.max(...counts)<=4&&Math.min(...counts)>=2)denomination=4;
  if(hcp<12&&!partnerCall||partnerCall&&hcp<6)return{type:'pass'};for(let level=1;level<=cap;level++){const number=(level-1)*5+denomination;if(number>d.bid)return{type:'bid',number};}return{type:'pass'};
 }
 const legal=socialLegal(g);if(easy)return{type:'play',indices:[legal[Math.floor(Math.random()*legal.length)]]};const current=g.board.length?winning(g):null;
 if(g.kind==='hearts'){if(!current)return{type:'play',indices:[[...legal].sort((a,b)=>h[a].rank-h[b].rank)[0]]};const losing=legal.filter(i=>trickSuit(g,h[i])!==trickSuit(g,current.card)||trickRank(g,h[i])<trickRank(g,current.card));return{type:'play',indices:[[...(losing.length?losing:legal)].sort((a,b)=>(h[b].suit==='♠'&&h[b].rank===12?100:0)+(h[b].suit==='♥'?30:0)+h[b].rank-((h[a].suit==='♠'&&h[a].rank===12?100:0)+(h[a].suit==='♥'?30:0)+h[a].rank))[0]]};}
 const partnerAhead=current&&current.seat%2===p%2,win=legal.filter(i=>!current||trickSuit(g,h[i])===trickSuit(g,current.card)&&trickRank(g,h[i])>trickRank(g,current.card)||trickSuit(g,h[i])===d.trump&&trickSuit(g,current!.card)!==d.trump),pool=partnerAhead?legal:win.length?win:legal;
 return{type:'play',indices:[[...pool].sort((a,b)=>(trickSuit(g,h[a])===d.trump?25:0)+trickRank(g,h[a])-(trickSuit(g,h[b])===d.trump?25:0)-trickRank(g,h[b]))[0]]};
}
