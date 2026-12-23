import {spawn} from 'node:child_process';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const chrome=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profile=mkdtempSync(join(tmpdir(),'startup-tycoon-smoke-'));
const child=spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--disable-default-apps','--remote-debugging-port=9227',`--user-data-dir=${profile}`,'--window-size=1440,1050','about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
try{
  let targets;for(let i=0;i<60;i++){try{targets=await (await fetch('http://127.0.0.1:9227/json/list')).json();if(targets.length)break;}catch{}await sleep(200);}
  assert.ok(targets?.length,'Chrome did not start');
  ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true});});
  let counter=0;const pending=new Map(),exceptions=[];
  ws.addEventListener('message',({data})=>{const r=JSON.parse(data);if(r.id){const p=pending.get(r.id);pending.delete(r.id);r.error?p.reject(new Error(JSON.stringify(r.error))):p.resolve(r.result);}if(r.method==='Runtime.exceptionThrown')exceptions.push(r.params.exceptionDetails.text);});
  const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++counter;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  const evalJs=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  const wait=async(expression,timeout=7000)=>{for(let i=0;i<timeout/100;i++){if(await evalJs(expression))return;await sleep(100);}throw Error('Timeout: '+expression);};
  const click=async text=>{await wait(`[...document.querySelectorAll('button')].some(b=>b.textContent.includes(${JSON.stringify(text)})&&!b.disabled)`);await evalJs(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes(${JSON.stringify(text)})&&!b.disabled).click()`);};
  const saved=()=>evalJs("JSON.parse(localStorage.getItem('startup_tycoon_10k_save_v1'))");
  await call('Runtime.enable');await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1050,deviceScaleFactor:1,mobile:false});
  await call('Page.navigate',{url:'http://127.0.0.1:5173/'});await wait("document.body.innerText.includes('Startup Tycoon')",15000);
  await click('Start with');await click('Lock in and code the MVP');await wait("document.querySelector('.game-viewport canvas')&&!document.querySelector('[role=dialog]')");
  let s=await saved();assert.equal(s.products[0].progress,56);
  await click('Code sprint');await wait("JSON.parse(localStorage.getItem('startup_tycoon_10k_save_v1')).products[0].progress===72");
  s=await saved();assert.equal(s.founderEnergy,78);
  await click('Gig +');await wait("JSON.parse(localStorage.getItem('startup_tycoon_10k_save_v1')).cash>10000");
  let after=await saved();assert.ok(after.cash>s.cash);assert.equal(after.gigs.length,s.gigs.length-1);
  await click('Manage team');await wait("document.body.innerText.includes('Candidate')&&!document.querySelector('.game-viewport canvas')");
  await click('Playable HQ');await wait("document.querySelector('.game-viewport canvas')");
  await click('Rest / next week');await wait("JSON.parse(localStorage.getItem('startup_tycoon_10k_save_v1')).week===2");
  // Screenshot of actual game before reloading.
  await sleep(600);const shot=await call('Page.captureScreenshot',{format:'png'});const screenshot=join(tmpdir(),'startup-tycoon-2d-smoke.png');writeFileSync(screenshot,Buffer.from(shot.data,'base64'));
  await call('Page.reload');await click('Continue Save');await wait("document.querySelector('.game-viewport canvas')");
  s=await saved();assert.equal(s.week,2);assert.equal(s.speed,0);
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(250);
  const mobile=await evalJs("({viewport: innerWidth, page:document.documentElement.scrollWidth, dpad:getComputedStyle(document.querySelector('.game-dpad')).display})");
  assert.equal(mobile.dpad,'flex');assert.ok(mobile.page<=mobile.viewport+1,JSON.stringify(mobile));
  assert.deepEqual(exceptions,[]);console.log('Browser smoke passed: start, story, coding, gig, navigation, weekly rest, save/resume, mobile layout.');console.log(screenshot);
}finally{ws?.close();child.kill();}
