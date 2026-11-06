import {deck} from './clubCards.ts';
import type {Difficulty} from './engine.ts';
import type {BotStyle} from './botPersonality.ts';
import {sideSeats,sideTeams,type SideKind,type SideGame,type SideAction} from './chiplessTypes.ts';
import {initSocialTricks,socialAct,socialLegal,socialBot} from './socialTricks.ts';
import {initRummy,rummyAct,rummyLegal,rummyBot} from './rummyGames.ts';
import {initDurak,durakAct,durakLegal,durakBot} from './durakGame.ts';
import {initCribbage,cribAct,cribLegal,cribBot} from './cribbageGame.ts';
export * from './chiplessTypes.ts';
export function sideDeal(kind:SideKind,previous?:SideGame,difficulty:Difficulty='medium',botStyle:BotStyle='mixed'):SideGame{
 if(previous&&!previous.done)throw new Error('Finish this deal first.');const continuing=previous&&!previous.matchDone,n=sideSeats(kind),round=previous?previous.round+1:1;
 const pack=kind==='canasta'?[...deck(2,2),{rank:15,suit:'♠' as const},{rank:15,suit:'♥' as const},{rank:15,suit:'♦' as const},{rank:15,suit:'♣' as const}]:deck(kind==='durak'?6:kind==='euchre'?9:2);
 if(kind==='canasta')for(let i=pack.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pack[i],pack[j]]=[pack[j],pack[i]];}
 const scores=continuing?[...previous.scores]:Array(sideTeams(kind)?2:n).fill(0),g:SideGame={kind,hands:Array.from({length:n},()=>[]),stock:pack,discard:[],board:[],lastTrick:[],played:[],scores,before:[...scores],round,dealer:(round-1)%n,turn:round%n,stage:'play',done:false,matchDone:false,winners:[],message:'',log:[],lastActions:Array(n).fill(''),difficulty,botStyle,trickNumber:0,details:{}};
 if(['bridge','spades','hearts','euchre'].includes(kind))initSocialTricks(g,continuing?previous:undefined);else if(kind==='durak')initDurak(g);else if(kind==='cribbage')initCribbage(g);else initRummy(g);
 return g;
}
export const sideActor=(g:SideGame)=>g.kind==='bridge'&&g.stage==='play'&&g.turn===g.details.dummy?g.details.declarer as number:g.turn;
export function sideLegal(g:SideGame):number[]{if(g.done)return[];if(['bridge','spades','hearts','euchre'].includes(g.kind))return socialLegal(g);if(g.kind==='durak')return durakLegal(g);if(g.kind==='cribbage')return cribLegal(g);return rummyLegal(g);}
export function sideAct(original:SideGame,action:SideAction):SideGame{
 if(original.done)throw new Error('Deal the next hand.');const g=JSON.parse(JSON.stringify(original)) as SideGame;
 if(['bridge','spades','hearts','euchre'].includes(g.kind))socialAct(g,action);else if(g.kind==='durak')durakAct(g,action);else if(g.kind==='cribbage')cribAct(g,action);else rummyAct(g,action);
 return g;
}
export function sideBot(g:SideGame):SideAction{
 if(['bridge','spades','hearts','euchre'].includes(g.kind))return socialBot(g);if(g.kind==='durak')return durakBot(g);if(g.kind==='cribbage')return cribBot(g);return rummyBot(g);
}
