import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, mkdir, rm, writeFile, lstat, readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, win32 } from 'node:path';
import { createIsolatedProfilePath, preflightChrome, preflightExistingChrome, prepareApprovedIsolatedProfile } from '../../src/browser/chrome-launcher';

async function fixture(t:{after:(cb:()=>Promise<void>)=>void}){
  const root=await mkdtemp(join(tmpdir(),'uah-browser-preflight-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const executable=join(root,'chrome.exe');
  const profile=join(root,'owned-profile');
  await writeFile(executable,Buffer.from('fixture-only-not-a-chrome-binary'));
  await mkdir(profile);
  return {root,executable,profile};
}
function config(executablePath:string,userDataDir:string,remoteDebuggingPort=9223){
  return {executablePath,userDataDir,remoteDebuggingPort,bindAddress:'127.0.0.1'};
}
test('TASK-007/TEST-017: new isolated Profile adds only a compact random child to the chosen Windows parent', () => {
  const parent = 'C:\\Chrome 测试配置\\专用 Profile';
  const paths = Array.from({ length: 16 }, () => createIsolatedProfilePath(parent));
  assert.equal(new Set(paths).size, paths.length);
  for (const child of paths) {
    assert.equal(win32.dirname(child), parent);
    assert.match(win32.basename(child), /^uah-[A-Za-z0-9_-]{22}$/);
  }
});

test('TEST-006/007: preflight only verifies paths, never launches a browser',async t=>{
  if(process.platform!=='win32')return;
  const f=await fixture(t);
  const result=await preflightChrome(config(f.executable,f.profile));
  assert.equal(result.ok,true,JSON.stringify(result));
  if(result.ok){
    assert.equal(result.runtimeIdentityVerified,false);
    assert.equal(result.status,'PATH_AND_PORT_CHECKED_ONLY');
  }
});
test('TEST-007: denies unsafe Chrome default profiles and active locks',async t=>{
  if(process.platform!=='win32')return;
  const f=await fixture(t);
  const unsafe=await preflightChrome(config(f.executable,'C:\\Users\\u\\AppData\\Local\\Google\\Chrome\\User Data'));
  assert.equal(unsafe.ok,false);
  await writeFile(join(f.profile,'SingletonLock'),'lock');
  const active=await preflightChrome(config(f.executable,f.profile));
  assert.deepEqual(active,{ok:false,code:'PROFILE_IN_USE'});
});
test('TASK-005/TEST-007/026: case-varied Chrome Profile lock markers fail closed on Windows',async t=>{
  if(process.platform!=='win32'){
    t.skip('Windows-only case-insensitive Profile ownership boundary');return;
  }
  const f=await fixture(t);
  const names=['singletonlock','SINGLETONCOOKIE','SingletonSOCKET','LOCKFILE'];
  for(const name of names){
    const marker=join(f.profile,name);
    await writeFile(marker,'possible active profile owner');
    assert.deepEqual(await preflightChrome(config(f.executable,f.profile)),
      {ok:false,code:'PROFILE_IN_USE'},'reject alternate casing: '+name);
    await rm(marker);
  }
  const available=await preflightChrome(config(f.executable,f.profile));
  assert.equal(available.ok,true,
    'removing all owner markers restores only path/port preflight');
});

test('TASK-005/TEST-007: preflight refuses Chrome Beta/Dev/Canary default profiles before disk lookup',async t=>{
  if(process.platform!=='win32'){t.skip('Windows-only Chrome Profile preflight');return;}
  const f=await fixture(t);
  for(const profile of [
    String.raw`C:\Users\Person\AppData\Local\Google\Chrome Beta\User Data`,
    String.raw`C:\Users\Person\AppData\Local\Google\Chrome Dev\User Data`,
    String.raw`C:\Users\Person\AppData\Local\Google\Chrome SxS\User Data`
  ]) {
    assert.deepEqual(await preflightChrome(config(f.executable,profile)),
      {ok:false,code:'INVALID_CONFIG'}, 'reject unsafe config before a filesystem check: '+profile);
  }
});

test('TEST-006/007: missing selected Chrome/profile fails without creation',async t=>{
  if(process.platform!=='win32')return;
  const f=await fixture(t);
  const missingChrome=await preflightChrome(config(join(f.root,'not-installed','chrome.exe'),f.profile));
  assert.deepEqual(missingChrome,{ok:false,code:'EXECUTABLE_NOT_FOUND'});
  const missingProfile=await preflightChrome(config(f.executable,join(f.root,'new-profile')));
  assert.deepEqual(missingProfile,{ok:false,code:'PROFILE_NOT_FOUND'});
});
test('TEST-008: occupied CDP port is rejected without contacting existing service',async t=>{
  if(process.platform!=='win32')return;
  const f=await fixture(t);
  const occupied=createServer();
  await new Promise<void>((resolve,reject)=>{
    occupied.once('error',reject);
    occupied.listen({host:'127.0.0.1',port:0},resolve);
  });
  t.after(()=>new Promise<void>(resolve=>occupied.close(()=>resolve())));
  const addr=occupied.address();
  if(!addr || typeof addr==='string')throw Error('NO_PORT');
  const result=await preflightChrome(config(f.executable,f.profile,addr.port));
  assert.deepEqual(result,{ok:false,code:'CDP_PORT_IN_USE'});
  assert.equal(occupied.listening,true);
});
test('TASK-005: existing custom Profile path preflight permits reused data and makes no changes',async t=>{
  if(process.platform!=='win32')return;
  const f=await fixture(t);
  await mkdir(join(f.profile,'Default'));
  const lock=join(f.profile,'lockfile');
  await writeFile(lock,'existing browser owns this data');
  const markerBefore=await readFile(lock);
  const entriesBefore=(await readdir(f.profile)).sort();
  const busy=createServer();
  await new Promise<void>((resolve,reject)=>{busy.once('error',reject);busy.listen({host:'127.0.0.1',port:0},resolve);});
  t.after(()=>new Promise<void>(resolve=>busy.close(()=>resolve())));
  const address=busy.address();
  if(!address||typeof address==='string')throw Error('NO_PORT');
  const result=await preflightExistingChrome(config(f.executable,f.profile,address.port));
  assert.equal(result.ok,true,JSON.stringify(result));
  assert.deepEqual(await readFile(lock),markerBefore,'attachment preflight must not remove/alter Chrome lock markers');
  assert.deepEqual((await readdir(f.profile)).sort(),entriesBefore,'attachment preflight must not change profile contents');
  assert.equal(busy.listening,true,'attachment preflight must not contact or claim the existing CDP listener');
  assert.deepEqual(await preflightChrome(config(f.executable,f.profile,address.port)),
    {ok:false,code:'PROFILE_IN_USE'},'owned launch must retain its existing active-profile protection');
});


import { inspectWindowsChromeBinary } from '../../src/browser/chrome-launcher';
import { parseDevToolsActivePort,parseWindowsCommandLine,chromeProcessMatches } from '../../src/browser/existing-chrome';
test('TASK-005: existing Chrome attachment accepts only a strict DevToolsActivePort receipt',()=>{
  assert.deepEqual(parseDevToolsActivePort('9223\n/devtools/browser/01234567-89ab-cdef-0123-456789abcdef\n'),
    {port:9223,path:'/devtools/browser/01234567-89ab-cdef-0123-456789abcdef'});
  for(const invalid of [
    '', '9223', '9223\n/devtools/page/01234567-89ab-cdef-0123-456789abcdef',
    '9223\n/devtools/browser/short', '9223\n/devtools/browser/01234567-89ab-cdef-0123-456789abcdef\nextra',
    '9223\n/devtools/browser/01234567-89ab-cdef-0123-456789abcdef?host=evil',
    '65536\n/devtools/browser/01234567-89ab-cdef-0123-456789abcdef'
  ])assert.equal(parseDevToolsActivePort(invalid),null,JSON.stringify(invalid));
});
test('TASK-005: existing Chrome attachment requires exact executable and user-data-dir command line',()=>{
  const exe=String.raw`E:\【Devin】\【Devin超级笔记】\99【草稿文件夹】\2\【Codex Chrome】\App\Chrome.exe`;
  const profile=String.raw`E:\【Devin】\【Devin超级笔记】\99【草稿文件夹】\2\【Codex Chrome】\Data`;
  const matching={ExecutablePath:exe.toLowerCase(),CommandLine:
    '"'+exe+'" --no-first-run --user-data-dir="'+profile+'" --remote-debugging-port=9223'};
  assert.equal(chromeProcessMatches(matching,exe,profile),true);
  assert.equal(chromeProcessMatches({...matching,CommandLine:
    '"'+exe+'" --user-data-dir="E:\\Other Data"'},exe,profile),false);
  assert.equal(chromeProcessMatches({...matching,ExecutablePath:'C:\\Other\\chrome.exe'},exe,profile),false);
  assert.equal(chromeProcessMatches({...matching,CommandLine:
    '"'+exe+'" --user-data-dir="'+profile+'" --user-data-dir="E:\\Other"'},exe,profile),false);
  assert.equal(chromeProcessMatches({...matching,CommandLine:
    '"'+exe+'" --user-data-dir="'+profile+'" --user-data-dir="'+profile+'"'},exe,profile),false);
  assert.deepEqual(parseWindowsCommandLine('"C:\\Program Files\\Chrome\\chrome.exe" --user-data-dir="E:\\Codex Data"'),
    ['C:\\Program Files\\Chrome\\chrome.exe','--user-data-dir=E:\\Codex Data']);
});
test('TEST-006: a renamed executable fixture cannot pass signed Chrome identity',async t=>{
  if(process.platform!=='win32')return;
  const f=await fixture(t);
  const verdict=await inspectWindowsChromeBinary(config(f.executable,f.profile));
  assert.equal(verdict.ok,false,JSON.stringify(verdict));
  assert.ok(!verdict.ok && ['IDENTITY_UNAVAILABLE','UNTRUSTED_BINARY',
    'VERSION_UNAVAILABLE'].includes(verdict.code));
  assert.deepEqual(await inspectWindowsChromeBinary(config(f.executable,f.profile,0)),
    {ok:false,code:'INVALID_CONFIG'});
});


test('TEST-006: inspect actual official Chrome binary on Windows runner when installed',async t=>{
  if(process.platform!=='win32')return;
  const { access }=await import('node:fs/promises');
  const { win32 }=await import('node:path');
  const bases=[process.env['PROGRAMFILES'],process.env['PROGRAMFILES(X86)'],process.env.LOCALAPPDATA]
    .filter((v):v is string=>typeof v==='string'&&v.length>0);
  let chrome:string|undefined;
  for(const base of bases){
    const path=win32.join(base,'Google','Chrome','Application','chrome.exe');
    try {await access(path);chrome=path;break;}catch { /* another location */ }
  }
  if(!chrome){t.skip('No installed Chrome on this Windows image');return;}
  const decision=await inspectWindowsChromeBinary(config(chrome,
    win32.join(process.env.TEMP??'C:\\Temp','uah-test-isolated-profile')));
  assert.equal(decision.ok,true,JSON.stringify(decision));
  if(decision.ok){
    assert.match(decision.version,/^\d+\.\d+\.\d+\.\d+$/);
    assert.equal(decision.runtimeVerified,false);
  }
});

test('TEST-007: missing Profile is never created without explicit approval',async t=>{
  if(process.platform!=='win32')return;
  const f=await fixture(t);
  const missing=join(f.root,'new-approved-profile');
  const cfg=config(f.executable,missing);
  assert.deepEqual(await prepareApprovedIsolatedProfile(cfg,false),
    {ok:false,code:'NOT_AUTHORIZED'});
  await assert.rejects(lstat(missing),{code:'ENOENT'});
  // An untrusted executable must never trigger a directory creation.
  assert.deepEqual(await prepareApprovedIsolatedProfile(cfg,true),
    {ok:false,code:'BINARY_NOT_VERIFIED'});
  await assert.rejects(lstat(missing),{code:'ENOENT'});
  assert.deepEqual(await prepareApprovedIsolatedProfile(
    config(f.executable,join(f.root,'missing-parent','nested')),true),
    {ok:false,code:'PARENT_UNAVAILABLE'});
});
