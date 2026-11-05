import type {Card} from './engine';
export type {Card};
export const suits:Card['suit'][]=['♠','♣','♦','♥'];
export function shuffle<T>(cards:T[]):T[]{const d=[...cards];for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}return d;}
export function deck(min=2,copies=1,joker=false):Card[]{const d:Card[]=[];for(let i=0;i<copies;i++)for(const suit of suits)for(let rank=min;rank<=14;rank++)d.push({rank,suit});if(joker)d.push({rank:15,suit:'♠'});return shuffle(d)}
export const points=(c:Card)=>c.rank===14?11:c.rank===10?10:c.rank===13?4:c.rank===12?3:c.rank===11?2:0;
export const strength=(c:Card)=>[9,11,12,13,10,14].indexOf(c.rank);
export const combinations=(n:number,k:number,start=0):number[][]=>k===0?[[]]:Array.from({length:n-start},(_,j)=>start+j).flatMap(i=>combinations(n,k-1,i+1).map(rest=>[i,...rest]));
export const roundMoney=(n:number)=>Math.round(n*100)/100;
