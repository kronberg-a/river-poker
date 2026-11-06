import type {Card,Difficulty} from './engine.ts';
import type {BotStyle} from './botPersonality.ts';
export type SideKind='bridge'|'spades'|'hearts'|'gin'|'durak'|'canasta'|'cribbage'|'euchre'|'eights';
export type SideAction={type:'play'|'bid'|'pass'|'double'|'redouble'|'draw'|'take'|'end'|'discard'|'knock'|'meld'|'pickup'|'go'|'suit',indices?:number[],number?:number,suit?:Card['suit']|'NT',alone?:boolean};
export type SidePlay={seat:number,card:Card};
export type SideGame={kind:SideKind,hands:Card[][],stock:Card[],discard:Card[],board:SidePlay[],lastTrick:SidePlay[],played:Card[],scores:number[],before:number[],round:number,dealer:number,turn:number,stage:string,done:boolean,matchDone:boolean,winners:number[],message:string,log:string[],lastActions:string[],difficulty:Difficulty,botStyle:BotStyle,trickNumber:number,details:Record<string,any>};
export const SIDE_MODES:{id:SideKind,title:string,tag:string,desc:string,suit:string}[]=[
 {id:'bridge',title:'Contract Bridge',tag:'PARTNERSHIP',desc:'Bid a contract. Play declarer and dummy.',suit:'♠'},
 {id:'spades',title:'Spades',tag:'BID & TAKE TRICKS',desc:'Partnership bids, nil and bags.',suit:'♠'},
 {id:'hearts',title:'Hearts',tag:'AVOID POINTS',desc:'Pass three. Avoid hearts and the queen.',suit:'♥'},
 {id:'gin',title:'Gin Rummy',tag:'SETS & RUNS',desc:'Draw, discard, knock or go gin.',suit:'♦'},
 {id:'durak',title:'Durak',tag:'CLASSIC · NO BETTING',desc:'Attack, defend, and shed your cards.',suit:'♣'},
 {id:'canasta',title:'Canasta',tag:'TWO-PLAYER CLASSIC',desc:'Build melds and complete canastas.',suit:'♦'},
 {id:'cribbage',title:'Cribbage',tag:'RACE TO 121',desc:'Discard to the crib, peg and count.',suit:'61'},
 {id:'euchre',title:'Euchre',tag:'PARTNERSHIP',desc:'Name trump. Take three of five.',suit:'J'},
 {id:'eights',title:'Crazy Eights',tag:'SHED YOUR HAND',desc:'Match rank or suit. Eights are wild.',suit:'8'},
];
export const isSide=(kind:string):kind is SideKind=>SIDE_MODES.some(m=>m.id===kind);
export const sideSeats=(kind:SideKind)=>['gin','durak','canasta','cribbage'].includes(kind)?2:4;
export const sideTitle=(kind:SideKind)=>SIDE_MODES.find(m=>m.id===kind)!.title;
export const sideTeams=(kind:SideKind)=>['bridge','spades','euchre'].includes(kind);
export const lowRank=(c:Card)=>c.rank===14?1:c.rank;
export const pip=(c:Card)=>Math.min(lowRank(c),10);
export const same=(a:Card,b:Card)=>a.rank===b.rank&&a.suit===b.suit;
export function chosen(g:SideGame,a:SideAction,n?:number){const ids=a.indices??[];if((n!==undefined&&ids.length!==n)||!ids.length||new Set(ids).size!==ids.length||ids.some(i=>!Number.isInteger(i)||i<0||i>=g.hands[g.turn].length))throw new Error(n?`Choose ${n} cards.`:'Choose valid cards.');return ids;}
export const removeCards=(g:SideGame,seat:number,ids:number[])=>{const cards=ids.map(i=>g.hands[seat][i]);g.hands[seat]=g.hands[seat].filter((_,i)=>!ids.includes(i));return cards;};
export const teamSeats=(team:number)=>[team,team+2];
export function finishSide(g:SideGame,message:string,winners:number[]=[]){g.done=true;g.turn=-1;g.message=message;g.winners=winners;g.log.push(message);}
export function noteSide(g:SideGame,text:string){g.message=text;g.log.push(text);if(g.log.length>60)g.log.shift();}
