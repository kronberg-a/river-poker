import {Platform} from 'react-native';
import {publicTask,calculateBot,type BotTask} from './botTasks';
import {BOT_PROFILES,estimateEquity,decideBot} from './bots';
let worker:Worker|null=null,sequence=0;
const waiting=new Map<number,{resolve:(result:any)=>void,reject:(e:Error)=>void,timer:ReturnType<typeof setTimeout>}>();
const fail=()=>{worker?.terminate();worker=null;for(const p of waiting.values()){clearTimeout(p.timer);p.reject(new Error('Bot calculation interrupted. Retry the turn.'))}waiting.clear()};
const yieldFrame=()=>new Promise<void>(resolve=>setTimeout(resolve,0));
async function cooperative(task:BotTask){
 if(task.kind!=='poker'||task.state.stage==='Draw'){await yieldFrame();return calculateBot(task);}
 const g=task.state,samples=BOT_PROFILES[g.settings.difficulty].samples;let sum=0;
 for(let i=0;i<samples;i+=4){const n=Math.min(4,samples-i);sum+=estimateEquity(g,g.players[g.turn],Math.random,n)*n;await yieldFrame();}
 return decideBot(g,Math.random,sum/samples);
}
export async function requestBot(task:BotTask):Promise<any>{
 const safe=publicTask(task);
 if(Platform.OS!=='web'||typeof Worker==='undefined')return cooperative(safe);
 if(!worker){
  try{worker=new Worker('/bot-worker.js',{type:'module'});worker.onmessage=({data})=>{const p=waiting.get(data.id);if(!p)return;waiting.delete(data.id);clearTimeout(p.timer);data.error?p.reject(new Error(data.error)):p.resolve(data.result)};worker.onerror=fail;}
  catch{return cooperative(safe);}
 }
 return new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(fail,15000);waiting.set(id,{resolve,reject,timer});worker!.postMessage({id,task:safe})});
}
