import type {ClubKind} from './extraGames';
import type {Difficulty} from './engine';
import type {BotStyle} from './botPersonality';
export type SessionConfig={startingChips:number,carry:boolean,bots:number,difficulty:Difficulty,ruleVariant:string,botStyle:BotStyle};
export type TableSave={state:any,bank?:number,recorded?:number[],bet?:string,choice?:string,selected?:number[],discards?:number[]};
export type SessionSnapshot={version:2,sessionId:string,kind:ClubKind,config:SessionConfig,data:TableSave,savedAt:string};
const kinds=['holdem','omaha','draw','stud','horse','shortdeck','blackjack','seka','preferans','ochko','bura','kozel','thousand','stoss','baccarat','threecard','caribbean','paigow','bridge','spades','hearts','gin','durak','canasta','cribbage','euchre','eights'];
function finiteTree(value:any,depth=0):boolean{
 if(depth>35)return false;if(typeof value==='number')return Number.isFinite(value);
 if(!value||typeof value!=='object')return true;
 if('rank'in value&&'suit'in value&&(!Number.isInteger(value.rank)||value.rank<2||value.rank>15||!['♠','♥','♦','♣'].includes(value.suit)))return false;
 return Object.values(value).every(v=>finiteTree(v,depth+1));
}
export function decodeSession(raw:string|null):SessionSnapshot|null{
 if(!raw||raw.length>2000000)return null;
 try{const s=JSON.parse(raw),g=s.data?.state,c=s.config;
  if(s.version!==2||!kinds.includes(s.kind)||typeof s.sessionId!=='string'||!s.sessionId||!c||!Number.isFinite(c.startingChips)||c.startingChips<100||typeof c.carry!=='boolean'||!Number.isInteger(c.bots)||c.bots<1||c.bots>5||!['easy','medium','hard','expert','master'].includes(c.difficulty)||!['mixed','balanced','cautious','aggressive'].includes(c.botStyle)||typeof c.ruleVariant!=='string'||!finiteTree(s))return null;
  if(g===null&&!['holdem','omaha','draw','stud','horse','shortdeck'].includes(s.kind)&&Number.isFinite(s.data.bank))return s;
  if(!g||typeof g!=='object')return null;
  if(['holdem','omaha','draw','stud','horse','shortdeck'].includes(s.kind)){
   if(!g.settings||g.settings.variant!==s.kind||!Array.isArray(g.players)||g.players.length<2||!g.players.every((p:any)=>Array.isArray(p.cards)&&Array.isArray(p.exposed)&&Number.isFinite(p.stack))||!Array.isArray(g.board)||!Array.isArray(g.deck)||!Array.isArray(g.pending)||!Array.isArray(g.acted)||!Array.isArray(g.lastActionBet)||!Number.isInteger(g.turn)||!Number.isInteger(g.handNumber)||g.handNumber<1||typeof g.stage!=='string')return null;
  }else if(s.kind==='blackjack'){
   if(!Array.isArray(g.shoe)||!Array.isArray(g.dealer)||!Array.isArray(g.hands)||!g.hands.length||!g.hands.every((h:any)=>Array.isArray(h.cards)&&Number.isFinite(h.bet))||!Number.isFinite(g.bank)||typeof g.finished!=='boolean'||!Number.isInteger(g.active))return null;
  }else if(['bridge','spades','hearts','gin','durak','canasta','cribbage','euchre','eights'].includes(s.kind)){if(g.kind!==s.kind||!Array.isArray(g.stock)||!Array.isArray(g.hands)||!Array.isArray(g.scores)||typeof g.done!=='boolean'||!g.details)return null;}else if(!Array.isArray(g.deck)||typeof g.done!=='boolean'||(!Array.isArray(g.hands)&&!Array.isArray(g.mine)))return null;
  return s;
 }catch{return null;}
}
/** Serialize writes so an older in-flight save can never overwrite a later move or clear. */
export function createSessionRepository(storage:{getItem:(key:string)=>Promise<string|null>,setItem:(key:string,value:string)=>Promise<unknown>,removeItem:(key:string)=>Promise<unknown>}){
 let queue=Promise.resolve();const key='river-session-v2';
 const write=(operation:()=>Promise<unknown>)=>{const next=queue.catch(()=>{}).then(operation);queue=next.then(()=>{},()=>{});return next;};
 return{read:async()=>{await queue;return decodeSession(await storage.getItem(key))},save:(s:SessionSnapshot)=>{const raw=JSON.stringify(s);return write(()=>storage.setItem(key,raw))},clear:()=>write(()=>storage.removeItem(key))};
}
