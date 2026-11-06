import {cardText} from './engine.ts';
import {chosen,removeCards,finishSide,noteSide,type SideGame,type SideAction} from './chiplessTypes.ts';
export function initDurak(g:SideGame){for(let j=0;j<6;j++)for(let i=0;i<2;i++)g.hands[i].push(g.stock.pop()!);const trump=g.stock[0].suit;g.details={trump,trumpCard:g.stock[0],attacker:0,defender:1,pairs:[],limit:6,pickingUp:false};const lows=g.hands.map(h=>Math.min(...h.filter(c=>c.suit===trump).map(c=>c.rank)));g.turn=lows[1]<lows[0]?1:0;g.details.attacker=g.turn;g.details.defender=1-g.turn;g.stage='attack';noteSide(g,`Trump ${trump} · lead a card.`);}
export function durakLegal(g:SideGame){const h=g.hands[g.turn],d=g.details,all=h.map((_,i)=>i);
 if(g.stage==='defend'){const c=d.pairs.find((x:any)=>!x.defense)?.attack;if(!c)return[];return all.filter(i=>h[i].suit===c.suit&&h[i].rank>c.rank||h[i].suit===d.trump&&c.suit!==d.trump);}
 if(d.pairs.length>=d.limit)return[];if(!d.pairs.length)return all;const ranks=d.pairs.flatMap((x:any)=>[x.attack.rank,...(x.defense?[x.defense.rank]:[])]);return all.filter(i=>ranks.includes(h[i].rank));
}
function endAttack(g:SideGame){const d=g.details,cards=d.pairs.flatMap((x:any)=>[x.attack,...(x.defense?[x.defense]:[])]);if(d.pickingUp)g.hands[d.defender].push(...cards);else g.discard.push(...cards);g.lastTrick=g.board;g.board=[];g.trickNumber++;
 for(const p of [d.attacker,d.defender])while(g.hands[p].length<6&&g.stock.length)g.hands[p].push(g.stock.pop()!);
 if(!g.stock.length&&g.hands.some(h=>!h.length)){const empty=g.hands.map((h,i)=>!h.length?i:-1).filter(i=>i>=0);if(empty.length===1)g.scores[empty[0]]++;finishSide(g,empty.length===2?'Both hands empty · draw':`${empty[0]===0?'Milo':'You'} is the Durak`,empty.length===1?empty:[]);return;}
 const attacker=d.pickingUp?d.attacker:d.defender;Object.assign(d,{attacker,defender:1-attacker,pairs:[],limit:Math.min(6,g.hands[1-attacker].length),pickingUp:false});g.turn=attacker;g.stage='attack';noteSide(g,'Next attack.');
}
export function durakAct(g:SideGame,a:SideAction){const d=g.details,p=g.turn;
 if(g.stage==='defend'&&a.type==='take'){d.pickingUp=true;g.turn=d.attacker;g.stage='throw';g.lastActions[p]='Take';noteSide(g,'Defender takes · attacker may throw matching ranks.');return;}
 if(a.type==='end'&&(g.stage==='throw'||g.stage==='attack'&&d.pairs.length&&d.pairs.every((x:any)=>x.defense))){endAttack(g);return;}
 if(a.type!=='play')throw new Error('Play a card, take, or end the attack.');const ids=chosen(g,a,1);if(!durakLegal(g).includes(ids[0]))throw new Error(g.stage==='defend'?'Beat the attack with a higher suit card or trump.':'Match a rank on the table and respect the attack limit.');
 const c=removeCards(g,p,ids)[0];g.board.push({seat:p,card:c});g.played.push(c);g.lastActions[p]=cardText(c);
 if(g.stage==='defend'){d.pairs.find((x:any)=>!x.defense).defense=c;g.turn=d.attacker;g.stage='attack';}
 else{if(!d.pairs.length)d.limit=Math.min(6,g.hands[d.defender].length);d.pairs.push({attack:c});if(g.stage!=='throw'){g.stage='defend';g.turn=d.defender;}}
}
export function durakBot(g:SideGame):SideAction{const ids=durakLegal(g),d=g.details,h=g.hands[g.turn];if(g.stage==='defend'&&!ids.length)return{type:'take'};if((g.stage==='attack'&&d.pairs.length||g.stage==='throw')&&(!ids.length||g.stage!=='throw'&&ids.every(i=>h[i].suit===d.trump)))return{type:'end'};if(!ids.length)return{type:'end'};const i=[...ids].sort((a,b)=>(h[a].suit===d.trump?30:0)+h[a].rank-(h[b].suit===d.trump?30:0)-h[b].rank)[0];return{type:'play',indices:[i]};}
