// Local evaluation only. Never expose this launcher publicly.
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const host='127.0.0.1',studio=3000,gateway=18789;
const children=[];
let stopping=false;
function stop(code=0){if(stopping)return;stopping=true;for(const c of children)c.kill('SIGTERM');process.exitCode=code}
process.once('SIGINT',()=>stop());process.once('SIGTERM',()=>stop());
function free(port){return new Promise((resolve,reject)=>{const s=createServer();s.once('error',reject);s.listen(port,host,()=>s.close(resolve))})}
async function ready(port,match,child,timeout=30000){const end=Date.now()+timeout;while(!stopping&&child.exitCode===null&&Date.now()<end){try{const r=await fetch('http://'+host+':'+port,{signal:AbortSignal.timeout(1000),redirect:'error'});if(r.ok&&match(await r.text()))return}catch{}await delay(250)}throw Error('Service failed readiness check on '+port)}
function start(file,env){const c=spawn(process.execPath,[file],{cwd:root,env,stdio:'inherit'});children.push(c);c.once('error',e=>{console.error(e.message);stop(1)});c.once('exit',code=>{if(!stopping){console.error('Unexpected child exit: '+file);stop(code||1)}});return c}
try{
await free(studio);await free(gateway);
const state=mkdtempSync(join(tmpdir(),'claw3d-local-demo-'));mkdirSync(join(state,'claw3d'),{mode:0o700});
const url='ws://'+host+':'+gateway;
writeFileSync(join(state,'claw3d','settings.json'),JSON.stringify({gateway:{url,token:'',adapterType:'demo'}}),{mode:0o600});
const env={};for(const k of ['PATH','SystemRoot','WINDIR','TEMP','TMP','TMPDIR','LANG','LC_ALL'])if(process.env[k])env[k]=process.env[k];
Object.assign(env,{HOME:state,USERPROFILE:state,OPENCLAW_STATE_DIR:state,OPENCLAW_CONFIG_PATH:join(state,'openclaw.json'),HOST:host,PORT:String(studio),NODE_ENV:'production',NEXT_TELEMETRY_DISABLED:'1',DEMO_ADAPTER_PORT:String(gateway),CLAW3D_GATEWAY_URL:url,CLAW3D_GATEWAY_ADAPTER_TYPE:'demo',UPSTREAM_ALLOWLIST:host,CUSTOM_RUNTIME_ALLOWLIST:host});
const mock=start('server/demo-gateway-adapter.js',env);
await ready(gateway,s=>s.includes('Claw3D Demo Gateway Adapter'),mock);
const app=start('server/index.js',env);
await ready(studio,s=>s.includes('Claw3D')||s.includes('__next'),app,60000);
console.log('Local demo: http://127.0.0.1:3000/office');console.log('Demo state: '+state+' (temporary directory retained for inspection). No real gateway credentials passed.');
}catch(e){console.error(e.message);stop(1)}
