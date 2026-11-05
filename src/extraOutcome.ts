import type {CasinoGame} from './casino';
import type {Seka} from './seka';
import {settlement,type TrickGame} from './tricks';
import {isCasino,type ExtraKind} from './extraGames';
export type ExtraState=CasinoGame|Seka|TrickGame;
export function extraOutcome(kind:ExtraKind,g:ExtraState){
 if(isCasino(kind)){const c=g as CasinoGame;return{net:c.bank-c.start,win:!!c.winners,absoluteBank:c.bank};}
 if(kind==='seka'){const s=g as Seka;return{net:s.stacks[0]-s.start[0],win:s.stacks[0]>s.start[0],absoluteBank:s.stacks[0]};}
 const t=g as TrickGame;let net=0,win=false;
 if(t.kind==='bura'){win=t.scores[0]>t.before[0];net=win?10:t.scores[1]>t.before[1]?-10:0;}
 else if(t.kind==='preferans'){net=settlement(t)[0]-t.before[0];win=net>0;}
 else if(t.matchDone){win=t.kind==='kozel'?t.scores[0]>=12||t.message.startsWith('Your team'):t.scores[0]>=1000;net=win?(t.kind==='kozel'?10:20):-10;}
 else win=t.kind==='thousand'?t.bidder===0&&t.points[0]+t.bonus[0]>=t.contract:t.points[0]+t.points[2]>60;
 return{net,win,absoluteBank:undefined};
}
