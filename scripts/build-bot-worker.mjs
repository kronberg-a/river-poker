import {mkdir,copyFile} from 'node:fs/promises';
import {build} from 'esbuild';
await mkdir('dist',{recursive:true});
await build({entryPoints:['src/botWorker.ts'],bundle:true,platform:'browser',format:'esm',target:'es2022',outfile:'dist/bot-worker.js',minify:true});

await mkdir('public',{recursive:true});
await copyFile('dist/bot-worker.js','public/bot-worker.js');
