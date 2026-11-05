import {writeFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import {createGame,act,type Difficulty} from '../src/engine.ts';
import {estimateEquity,decideBot} from '../src/bots.ts';
const rng=(seed:number)=>()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const levels:Difficulty[]=['easy','medium','hard','expert','master'];
const sums=levels.map(()=>({squared:0,ms:0,n:0}));const original=Math.random;
try{for(let i=0;i<24;i++){
 Math.random=rng(4721+i);const g=createGame({variant:'holdem',bots:2,difficulty:'medium',startingChips:1000,botStyle:'balanced'});while(g.street<1&&!g.result)act(g,{type:'call'});
 const player=g.players[g.turn];g.settings.difficulty='medium';const reference=estimateEquity(g,player,rng(9000+i),2000);
 for(let j=0;j<levels.length;j++)for(let repetition=0;repetition<3;repetition++){g.settings.difficulty=levels[j];const before=performance.now(),estimate=estimateEquity(g,player,rng(10000+i*7+repetition));sums[j].squared+=(estimate-reference)**2;sums[j].ms+=performance.now()-before;sums[j].n++;}
 }
}finally{Math.random=original;}
const results=levels.map((difficulty,i)=>({difficulty,rmse:Number(Math.sqrt(sums[i].squared/sums[i].n).toFixed(4)),meanCalculationMs:Number((sums[i].ms/sums[i].n).toFixed(2))}));
const report={fixtures:24,repetitions:3,referenceTrials:2000,scope:'Three-handed Hold’em flop equity estimation against neutral ranges. Measures precision, not guaranteed win rate.',results};
await writeFile('../../work/bot-calibration.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
