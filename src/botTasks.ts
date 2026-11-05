import {decideBot} from './bots.ts';
import {trickBot,type TrickGame} from './tricks.ts';
import {sekaBot,type Seka} from './seka.ts';
import type {Game,Card} from './engine.ts';
export type BotTask={kind:'poker',state:Game}|{kind:'trick',state:TrickGame}|{kind:'seka',state:Seka};
/** Send only the acting player's holdings and public information to the calculator. */
export function publicTask(task:BotTask):BotTask{
 const state=JSON.parse(JSON.stringify(task.state)) as BotTask['state'],blank:Card={rank:0,suit:'♠'};
 if(task.kind==='poker'){
  const g=state as Game;g.deck=[];g.discards=[];g.players=g.players.map(p=>({...p,cards:p.id===g.turn?p.cards:p.cards.map((c,i)=>p.exposed.includes(i)?c:{...blank})}));
 }else{
  const g=state as TrickGame|Seka;g.deck=[];g.hands=g.hands.map((h,i)=>i===g.turn?h:h.map(()=>({...blank})));
 }
 return{...task,state} as BotTask;
}
export function calculateBot(task:BotTask,rng:()=>number=Math.random){
 if(task.kind==='poker')return decideBot(task.state,rng);
 if(task.kind==='seka')return sekaBot(task.state,rng);
 return trickBot(task.state);
}
