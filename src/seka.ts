import type {Card,Difficulty} from './engine.ts';
import {deck} from './clubCards.ts';
export type Seka={deck:Card[],hands:Card[][],stacks:number[],start:number[],paid:number[],folded:boolean[],pending:number[],turn:number,pot:number,current:number,round:number,raises:number,done:boolean,message:string,swara:number,cap:number,difficulty:Difficulty};
const value=(c:Card)=>c.rank===14?11:Math.min(c.rank,10);
function plain(cards:Card[]){if(cards.every(c=>c.rank===6))return 34;return Math.max(...['♠','♥','♦','♣'].map(s=>cards.filter(c=>c.suit===s).reduce((n,c)=>n+value(c),0)),cards.every(c=>c.rank===cards[0].rank)?cards.reduce((n,c)=>n+value(c),0):0,cards.filter(c=>c.rank===14).length>=2?22:0)}
export function sekaScore(cards:Card[]){const wild=cards.findIndex(c=>c.rank===7&&c.suit==='♣');if(wild<0)return plain(cards);return Math.max(...deck(6).map(c=>plain(cards.map((old,i)=>i===wild?c:old))))}
export function sekaDeal(stacks:number[],round=1,difficulty:Difficulty='medium'):Seka{if(stacks.some(n=>n<10))throw new Error('Each seat needs at least 10 chips. Refill to start a fresh session.');const d=deck(6);const hands=stacks.map(()=>[d.pop()!,d.pop()!,d.pop()!]);return{deck:d,hands,start:[...stacks],stacks:stacks.map(n=>n-10),paid:stacks.map(()=>10),folded:stacks.map(()=>false),pending:stacks.map((_,i)=>i),turn:0,pot:stacks.length*10,current:10,round,raises:0,done:false,message:'Ante 10 · call, raise, or fold',swara:0,cap:Math.min(...stacks),difficulty}}
export function sekaAct(g:Seka,action:'call'|'raise'|'fold'){if(g.done)throw new Error('Deal the next hand');const p=g.turn;if(action==='fold')g.folded[p]=true;else{const target=action==='raise'?g.current+20:g.current;if(target>g.cap||action==='raise'&&g.raises>=3)throw new Error('Raise unavailable');const cost=target-g.paid[p];g.stacks[p]-=cost;g.paid[p]+=cost;g.pot+=cost;if(action==='raise'){g.current=target;g.raises++;g.pending=Array.from({length:g.stacks.length},(_,j)=>(p+1+j)%g.stacks.length).filter(i=>i!==p&&!g.folded[i]);}}
 g.pending=g.pending.filter(i=>i!==p&&!g.folded[i]);const live=g.stacks.map((_,i)=>i).filter(i=>!g.folded[i]);if(live.length===1||!g.pending.length){const high=Math.max(...live.map(i=>sekaScore(g.hands[i]))),w=live.filter(i=>sekaScore(g.hands[i])===high);if(w.length===1){g.stacks[w[0]]+=g.pot;g.done=true;g.turn=-1;g.message=`${w[0]===0?'You':`Bot ${w[0]}`} win ${g.pot} · ${live.length===1?'everyone folded':high+' points'}`;}else{const d=deck(6);for(const i of w)g.hands[i]=[d.pop()!,d.pop()!,d.pop()!];g.deck=d;g.folded=g.folded.map((_,i)=>!w.includes(i));g.pending=[...w];g.paid=g.paid.map(()=>0);g.current=0;g.cap=Math.min(...w.map(i=>g.stacks[i]));g.raises=0;g.swara++;g.message=`Swara ${g.swara} · tied players redeal, pot retained`;g.turn=w[0];}}else g.turn=g.pending[0];return g;}
export function sekaBot(g:Seka,rng:()=>number=Math.random){
 if(g.difficulty==='expert'||g.difficulty==='master'){
  const p=g.turn,own=g.hands[p],score=sekaScore(own),live=g.folded.filter(f=>!f).length-1;
  const pack:Card[]=[];for(const suit of ['♠','♥','♦','♣'] as const)for(let rank=6;rank<=14;rank++)if(!own.some(c=>c.rank===rank&&c.suit===suit))pack.push({rank,suit});
  const trials=g.difficulty==='master'?240:100;let share=0;
  for(let t=0;t<trials;t++){const d=[...pack];let best=score,ties=1;for(let j=0;j<live;j++){const hand:Card[]=[];for(let k=0;k<3;k++){const i=Math.floor(rng()*d.length);hand.push(d.splice(i,1)[0]);}const other=sekaScore(hand);if(other>best){best=other;ties=1;}else if(other===best)ties++;}if(best===score)share+=1/ties;}
  const equity=share/trials,cost=g.current-g.paid[p],odds=cost/(g.pot+cost||1);
  if(g.raises<3&&g.current+20<=g.cap&&equity>Math.max(.56,1/(live+1)+.23))return'raise';
  return cost>0&&equity<odds+.025?'fold':'call';
 }
const s=sekaScore(g.hands[g.turn]),cost=g.current-g.paid[g.turn];const noise=g.difficulty==='easy'?rng()*12:rng()*4;return s+noise>=25&&g.raises<3&&g.current+20<=g.cap?'raise':cost>0&&s+noise<15?'fold':'call';}
