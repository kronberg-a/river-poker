import {cardText,type Card} from './engine.ts';
import {chosen,removeCards,finishSide,noteSide,pip,lowRank,type SideGame,type SideAction} from './chiplessTypes.ts';
export function cribHand(cards:Card[],starter:Card,crib=false){const all=[...cards,starter];let score=0;const runs:number[]=[];
 for(let mask=1;mask<32;mask++){const subset=all.filter((_,i)=>mask>>i&1);if(subset.reduce((n,c)=>n+pip(c),0)===15)score+=2;if(subset.length===2&&subset[0].rank===subset[1].rank)score+=2;const ranks=subset.map(lowRank).sort((a,b)=>a-b);if(ranks.length>=3&&new Set(ranks).size===ranks.length&&ranks[ranks.length-1]-ranks[0]===ranks.length-1)runs.push(ranks.length);}
 const longest=Math.max(0,...runs);score+=runs.filter(n=>n===longest).length*longest;
 if(cards.length===4&&cards.every(c=>c.suit===cards[0].suit)){if(starter.suit===cards[0].suit)score+=5;else if(!crib)score+=4;}
 if(cards.some(c=>c.rank===11&&c.suit===starter.suit))score++;return score;
}
export function pegPoints(series:Card[]){const count=series.reduce((n,c)=>n+pip(c),0);let score=count===15||count===31?2:0,n=1;for(let i=series.length-2;i>=0&&series[i].rank===series[series.length-1].rank;i--)n++;score+=n===2?2:n===3?6:n===4?12:0;
 for(let length=Math.min(7,series.length);length>=3;length--){const ranks=series.slice(-length).map(lowRank);if(new Set(ranks).size===length&&Math.max(...ranks)-Math.min(...ranks)===length-1){score+=length;break;}}return score;
}
export function initCribbage(g:SideGame){for(let j=0;j<6;j++)for(let i=0;i<2;i++)g.hands[i].push(g.stock.pop()!);g.details={crib:[],savedHands:[],series:[],count:0,go:[false,false],lastPeg:-1,counts:[]};g.stage='crib';g.turn=1-g.dealer;noteSide(g,'Choose two cards for the dealer’s crib.');}
function add(g:SideGame,p:number,n:number,label:string){g.scores[p]+=n;if(n)g.details.counts.push(`${p===0?'You':'Milo'} ${label} +${n}`);if(g.scores[p]>=121){g.matchDone=true;finishSide(g,`${p===0?'You win':'Milo wins'} · ${g.scores[p]} points`,[p]);return true;}return false;}
function show(g:SideGame){const d=g.details;for(const p of [1-g.dealer,g.dealer])if(add(g,p,cribHand(d.savedHands[p],d.starter),'hand'))return;if(add(g,g.dealer,cribHand(d.crib,d.starter,true),'crib'))return;finishSide(g,d.counts.join(' · '),g.scores[0]-g.before[0]===g.scores[1]-g.before[1]?[]:[g.scores[0]-g.before[0]>g.scores[1]-g.before[1]?0:1]);}
function reset(g:SideGame){const d=g.details;d.series=[];d.count=0;d.go=[false,false];g.board=[];g.turn=1-d.lastPeg;if(!g.hands[g.turn].length)g.turn=1-g.turn;}
export function cribLegal(g:SideGame){const h=g.hands[g.turn]??[];return h.map((_,i)=>i).filter(i=>g.stage!=='peg'||pip(h[i])+g.details.count<=31);}
export function cribAct(g:SideGame,a:SideAction){const p=g.turn,d=g.details;
 if(g.stage==='crib'){if(a.type!=='discard')throw new Error('Choose two crib cards.');d.crib.push(...removeCards(g,p,chosen(g,a,2)));g.lastActions[p]='Crib 2';g.turn=1-p;if(d.crib.length===4){d.savedHands=g.hands.map(h=>[...h]);d.starter=g.stock.pop()!;g.stage='peg';g.turn=1-g.dealer;if(d.starter.rank===11&&add(g,g.dealer,2,'heels'))return;noteSide(g,'Pegging · do not exceed 31.');}return;}
 if(g.stage!=='peg')throw new Error('The deal has finished.');
 if(a.type==='go'){if(cribLegal(g).length)throw new Error('A card can still be played.');d.go[p]=true;g.lastActions[p]='Go';const other=1-p;if(g.hands[other].some(c=>pip(c)+d.count<=31)&&!d.go[other])g.turn=other;else{if(d.lastPeg>=0&&add(g,d.lastPeg,1,'go'))return;reset(g);}return;}
 if(a.type!=='play')throw new Error('Play a card or say Go.');const ids=chosen(g,a,1);if(!cribLegal(g).includes(ids[0]))throw new Error('That card would exceed 31.');const c=removeCards(g,p,ids)[0];d.series.push(c);d.count+=pip(c);d.lastPeg=p;g.board.push({seat:p,card:c});g.played.push(c);g.lastActions[p]=`${cardText(c)} · ${d.count}`;
 if(add(g,p,pegPoints(d.series),'pegging'))return;
 if(g.hands.every(h=>!h.length)){if(d.count!==31&&add(g,p,1,'last card'))return;show(g);return;}
 if(d.count===31){reset(g);return;}const other=1-p;g.turn=g.hands[other].length&&!d.go[other]?other:p;
 if(d.go[other]&&!cribLegal(g).length){if(add(g,p,1,'go'))return;reset(g);}
}
export function cribBot(g:SideGame):SideAction{const h=g.hands[g.turn],d=g.details;if(g.stage==='crib'){
 let best=-Infinity,indices=[0,1];for(let a=0;a<h.length;a++)for(let b=a+1;b<h.length;b++){const keep=h.filter((_,i)=>i!==a&&i!==b);let expected=0,count=0;for(const suit of ['♠','♥','♦','♣'] as const)for(let rank=2;rank<=14;rank++){if(h.some(c=>c.rank===rank&&c.suit===suit))continue;expected+=cribHand(keep,{rank,suit});count++;}const cribValue=(h[a].rank===h[b].rank?2:0)+(pip(h[a])+pip(h[b])===15?2:0)+(h[a].rank===5||h[b].rank===5?1:0),value=expected/count+(g.turn===g.dealer?1:-1)*cribValue*.7;if(value>best){best=value;indices=[a,b];}}return{type:'discard',indices};}
 const legal=cribLegal(g);if(!legal.length)return{type:'go'};return{type:'play',indices:[[...legal].sort((a,b)=>{const score=(i:number)=>pegPoints([...d.series,h[i]])*10-([5,21].includes(d.count+pip(h[i]))?4:0)-pip(h[i])*.05;return score(b)-score(a);})[0]]};
}
