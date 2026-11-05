import {calculateBot,type BotTask} from './botTasks';
const scope=globalThis as unknown as {onmessage:(event:{data:{id:number,task:BotTask}})=>void,postMessage:(value:unknown)=>void};
scope.onmessage=({data:{id,task}})=>{try{scope.postMessage({id,result:calculateBot(task)})}catch(error){scope.postMessage({id,error:error instanceof Error?error.message:'Bot calculation failed'})}};
