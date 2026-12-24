import {cpSync,rmSync,mkdirSync,readFileSync,writeFileSync} from "node:fs";
import{spawnSync}from"node:child_process";
import{fileURLToPath}from"node:url";
const root=fileURLToPath(new URL('../',import.meta.url));process.chdir(root);
rmSync('dist',{recursive:true,force:true});mkdirSync('dist');cpSync('public','dist',{recursive:true});cpSync('licenses','dist/licenses',{recursive:true});
const run=spawnSync(process.platform==='win32'?'npx.cmd':'npx',['--no-install','tsc','-p','tsconfig.json'],{stdio:'inherit'});if(run.status!==0)process.exit(run.status??1);
if(process.env.ALLOW_INDEXING==='1'){const p='dist/index.html';writeFileSync(p,readFileSync(p,'utf8').replace('content="noindex, nofollow"','content="index, follow"'));}
console.log("Built static GitHub Pages export in dist/.");
