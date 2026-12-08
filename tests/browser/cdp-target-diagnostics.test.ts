import { test } from 'node:test';
import { strict as assert } from 'node:assert';

// TASK-008 / ISSUE-480: label ONLY the fixed frame-receipt category.
// A redacted diagnostic may narrow an intermittent Chrome failure but must
// never attest navigation, run JavaScript, or echo a page URL.
const moduleUnderTest = require('../../src/browser/cdp-target') as {
  classifyMainFrameUrl?: (actual:unknown, expected:string)=>string;
  classifyMainFrameResponse?: (raw:string,expected:string)=>string|null;
  classifyMainFramePendingPhase?: (phase:unknown)=>string;
  readCreatedTargetReceipt?: (raw:unknown)=>string|null|undefined;
  classifyCreatedTargetFailure?: (raw:unknown)=>string;
  readClosedTargetReceipt?: (raw:unknown)=>boolean|undefined;
  isClosedTargetAbsentFromValidList?: (payload:unknown,targetId:unknown)=>boolean
};

test('TEST-013/026: main-frame evidence distinguishes provisional, mismatched and confirmed URLs',()=>{
  const classify=moduleUnderTest.classifyMainFrameUrl;
  assert.equal(typeof classify,'function',
    'TASK-008 needs a real content-blind main-frame receipt classifier');
  if(!classify)return;
  const approved='https://example.com/fixture?mode=one';
  for(const [actual,expected] of [
    ['about:blank','MAIN_FRAME_ABOUT_BLANK'],
    [undefined,'MAIN_FRAME_MISSING_URL'],
    ['not a url','MAIN_FRAME_INVALID_URL'],
    ['chrome-error://chromewebdata/','MAIN_FRAME_INVALID_URL'],
    ['https://elsewhere.example/fixture?token=PRIVATE','MAIN_FRAME_URL_MISMATCH'],
    ['https://example.com/other','MAIN_FRAME_URL_MISMATCH'],
    ['https://example.com/fixture?mode=two','MAIN_FRAME_URL_MISMATCH'],
    ['https://EXAMPLE.COM:443/fixture?mode=one','MAIN_FRAME_CONFIRMED']
  ] as const){
    const stage=classify(actual,approved);
    assert.equal(stage,expected);
    assert.match(stage,/^MAIN_FRAME_[A-Z_]+$/);
    assert.equal(stage.includes('PRIVATE'),false);
    assert.equal(stage.includes('example'),false);
  }
});

test('TEST-013/026: malformed frame receipt cannot be counted as verified',()=>{
  const classify=moduleUnderTest.classifyMainFrameUrl;
  assert.equal(typeof classify,'function');
  if(!classify)return;
  for(const actual of [null,0,{},[], 'https://user:private@example.com/']){
    assert.notEqual(classify(actual,'https://example.com/'),'MAIN_FRAME_CONFIRMED');
  }
});

test('TASK-008/TEST-013/026: CDP rejection and malformed receipts have distinct URL-blind stages',()=>{
  const inspect=moduleUnderTest.classifyMainFrameResponse;
  assert.equal(typeof inspect,'function',
    'the actual frame socket must classify command errors separately from navigation pending');
  if(!inspect)return;
  const approved='https://example.com/fixture?mode=one';
  const frameId='0123456789abcdef0123456789abcdef';
  const good=JSON.stringify({id:1,result:{frameTree:{frame:{id:frameId,url:approved}}}});
  const cases:[string,string|null][]=[
    [good,'MAIN_FRAME_CONFIRMED'],
    [JSON.stringify({id:1,result:{frameTree:{frame:{id:frameId,url:'about:blank'}}}}),'MAIN_FRAME_ABOUT_BLANK'],
    [JSON.stringify({id:1,error:{code:-32000,message:'PRIVATE-CDP-ERROR'}}),'MAIN_FRAME_CDP_REJECTED'],
    [JSON.stringify({id:1,error:{message:'PRIVATE'},result:{frameTree:{frame:{url:approved}}}}),'MAIN_FRAME_CDP_REJECTED'],
    [JSON.stringify({id:1,result:{}}),'MAIN_FRAME_RESPONSE_INVALID'],
    [JSON.stringify({id:1,result:{frameTree:{frame:{id:frameId}}}}),'MAIN_FRAME_MISSING_URL'],
    ['PRIVATE-not-json','MAIN_FRAME_RESPONSE_INVALID'],
    [JSON.stringify({id:1,result:{frameTree:{frame:{url:approved}}},padding:'PRIVATE'.repeat(6000)}),'MAIN_FRAME_RESPONSE_INVALID'],
    [JSON.stringify({id:2,result:{frameTree:{frame:{url:approved}}}}),null]
  ];
  for(const [raw,expected] of cases){
    const stage=inspect(raw,approved);
    assert.equal(stage,expected);
    if(stage!==null){
      assert.match(stage,/^MAIN_FRAME_[A-Z_]+$/);
      assert.equal(stage.includes('PRIVATE'),false);
      assert.equal(stage.includes('example.com'),false);
    }
  }
});

test('TASK-005/TEST-008/026: created-tab CDP replies are bounded and fail closed',()=>{
  const inspect=moduleUnderTest.readCreatedTargetReceipt;
  assert.equal(typeof inspect,'function',
    'Target.createTarget must use a bounded native string-only receipt parser');
  if(!inspect)return;
  const id='0123456789abcdef0123456789abcdef';
  const safe=JSON.stringify({id:2,result:{targetId:id}});
  assert.equal(inspect(safe),id);
  assert.equal(inspect(JSON.stringify({id:17,result:{targetId:id}})),undefined,
    'unrelated CDP events do not terminate a valid in-flight command');
  for(const raw of [
    '{"id":2,"result":{"targetId":"BAD"}}',
    JSON.stringify({id:2,error:{message:'PRIVATE_SECRET'},result:{targetId:id}}),
    JSON.stringify({id:2,result:{targetId:id},padding:'PRIVATE'.repeat(6000)}),
    '{"id":2,"result":{"targetId":',
    null,[],{toString(){throw Error('PRIVATE_EXECUTED');}}
  ]){
    const result=inspect(raw);
    assert.equal(result,null,'invalid, oversized or non-string replies must fail closed');
    assert.equal(String(result).includes('PRIVATE'),false);
  }
});

test('TASK-005/TEST-008/026: target-creation failure labels expose no remote error text',()=>{
  const classify=moduleUnderTest.classifyCreatedTargetFailure;
  assert.equal(typeof classify,'function',
    'failed target creation needs fixed content-blind diagnostic categories');
  if(!classify)return;
  const rejected=JSON.stringify({id:2,error:{code:-32000,message:'PRIVATE endpoint text'}});
  const malformed=JSON.stringify({id:2,result:{targetId:'BAD'}});
  const summary=[classify(rejected),classify(malformed),classify(Buffer.from('binary'))];
  assert.deepEqual(summary,[
    'TAB_CREATE_REMOTE_REJECTED','TAB_CREATE_INVALID_RESPONSE','TAB_CREATE_INVALID_RESPONSE'
  ]);
  assert.equal(JSON.stringify(summary).includes('PRIVATE'),false);
  assert.ok(summary.every(stage=>/^TAB_CREATE_[A-Z_]+$/.test(stage)));
});

// ISSUE-480 / TASK-008 / TEST-013/026: a matching close-target CDP reply
// carrying ANY error field must not be reported as acknowledged cleanup.
// In particular, falsy but present JSON errors are still errors.
test('TASK-008/TEST-013/026: close-target acknowledgement rejects falsy errors and forged binary receipts',()=>{
  const inspect=moduleUnderTest.readClosedTargetReceipt;
  assert.equal(typeof inspect,'function',
    'actual cleanup must use a bounded native-text close-target receipt parser');
  if(!inspect)return;
  assert.equal(inspect(JSON.stringify({id:3,result:{success:true}})),true);
  assert.equal(inspect(JSON.stringify({id:17,result:{success:true}})),undefined,
    'unrelated CDP message IDs must not prematurely terminate cleanup');
  for(const error of [false,0,'',null]){
    assert.equal(inspect(JSON.stringify({id:3,error,result:{success:true}})),false,
      'an explicit error field cannot be mistaken for an acknowledged tab closure');
  }
  for(const raw of [
    JSON.stringify({id:3,result:{success:false}}),
    JSON.stringify({id:3,result:{success:'true'}}),
    JSON.stringify({id:3,result:{success:true},padding:'PRIVATE'.repeat(6000)}),
    '{not-json',
    Buffer.from(JSON.stringify({id:3,result:{success:true}})),
    {toString(){throw Error('PRIVATE_EXFILTRATION');}}
  ]){
    assert.equal(inspect(raw),false,
      'invalid, oversized or non-text close receipts may never confirm cleanup');
  }
});


// TASK-008 / Issue #480 / TEST-013/026: an explicit CDP error key is
// failure even when its JSON value is falsy. Page.getFrameTree is a
// read-only navigation hint and can never be elevated from an error receipt.
test('TASK-008/TEST-013/026: main-frame receipt refuses all present falsy CDP errors',()=>{
  const classify=moduleUnderTest.classifyMainFrameResponse;
  assert.equal(typeof classify,'function');
  if(!classify)return;
  const url='https://example.com/fixture?mode=one';
  const frameTree={frame:{id:'0123456789abcdef0123456789abcdef',url}};
  assert.equal(classify(JSON.stringify({id:1,result:{frameTree}}),url),
    'MAIN_FRAME_CONFIRMED','ordinary result must remain supported');
  for(const error of [false,0,'',null]){
    const raw=JSON.stringify({id:1,error,result:{frameTree}});
    assert.equal(classify(raw,url),'MAIN_FRAME_CDP_REJECTED',
      'a present CDP error can never confirm the main frame');
  }
  assert.equal(classify(JSON.stringify({id:4,error:null,result:{frameTree}}),url),
    null,'unrelated CDP ids must still be ignored');
});

// TASK-008 / TEST-008/013/026: createTarget cannot mint a verified target
// ID from an error response even when error is a falsy JSON value.
test('TASK-008/TEST-008/013/026: create-target receipt refuses all present falsy CDP errors',()=>{
  const read=moduleUnderTest.readCreatedTargetReceipt;
  assert.equal(typeof read,'function');
  if(!read)return;
  const targetId='0123456789abcdef0123456789abcdef';
  assert.equal(read(JSON.stringify({id:2,result:{targetId}})),targetId);
  for(const error of [false,0,'',null]){
    assert.equal(read(JSON.stringify({id:2,error,result:{targetId}})),null,
      'CDP command errors cannot create approved target identities');
  }
  assert.equal(read(JSON.stringify({id:99,error:null,result:{targetId}})),
    undefined,'unrelated CDP ids are ignored');
});


// TASK-008 / REQ-013 / TEST-013/026: matching a URL is insufficient if
// Page.getFrameTree lacks a real root frame identity, actually describes a
// child frame, or reports a failed navigation through unreachableUrl. The
// owned-browser socket is not permission to treat any frame URL as the main
// approved document. Reject only; never expose frame IDs or private URLs.
test('TASK-008/TEST-013/026: CDP cannot confirm a child or unreachable frame as the main document',()=>{
  const classify=moduleUnderTest.classifyMainFrameResponse;
  assert.equal(typeof classify,'function');
  if(!classify)return;
  const url='https://example.com/fixture?mode=one';
  const frameId='0123456789abcdef0123456789abcdef';
  const response=(frame:Record<string,unknown>)=>JSON.stringify({
    id:1,result:{frameTree:{frame}}
  });
  assert.equal(classify(response({id:frameId,url}),url),'MAIN_FRAME_CONFIRMED',
    'a real root frame with an identity is still a valid read-only signal');
  for(const frame of [
    {url},
    {id:'',url},
    {id:frameId,url,parentId:'different-parent'},
    {id:frameId,url,parentId:null},
    {id:frameId,url,unreachableUrl:'https://example.com/private'},
    {id:frameId,url,unreachableUrl:''}
  ]){
    assert.equal(classify(response(frame),url),'MAIN_FRAME_RESPONSE_INVALID',
      'an absent/child/error frame cannot establish verified main navigation');
  }
  const childOnly=response({id:'child-frame-id-001',parentId:frameId,url});
  assert.notEqual(classify(childOnly,url),'MAIN_FRAME_CONFIRMED');
});


// TASK-008 / TEST-013/026: an acknowledged Target.closeTarget is insufficient
// to report UNVERIFIED_TAB_CLOSED until a well-formed, bounded /json/list
// proves this exact freshly created ID is absent. Previously a JSON array
// with invalid members (or duplicate target IDs) was accepted as 'absent'.
test('TASK-008/TEST-013/026: cleanup refuses malformed or ambiguous CDP target lists',()=>{
  const check=moduleUnderTest.isClosedTargetAbsentFromValidList;
  assert.equal(typeof check,'function',
    'the actual tab-close path needs strict, read-only target-list validation');
  if(!check)return;
  const mine='0123456789abcdef0123456789abcdef';
  const another='fedcba9876543210fedcba9876543210';
  assert.equal(check([],mine),true,'an actually empty target list is unambiguous');
  assert.equal(check([{id:another,type:'page',url:'about:blank'}],mine),true,
    'well-formed unrelated targets must not block acknowledged cleanup');
  assert.equal(check([{id:mine,type:'page',url:'about:blank'}],mine),false,
    'a still-open created tab cannot be reported as closed');
  for(const bad of [
    null,undefined,{},false,
    [null],['not a target'],[{}],[{id:9}],[{id:''}],[{id:'bad'}],
    [{id:another}],
    [{id:another,type:'page',url:'about:blank'},
     {id:another,type:'page',url:'about:blank'}],
    [{id:another},'private string'],
    Array.from({length:1001},()=>({id:another}))
  ]){
    assert.equal(check(bad,mine),false,
      'malformed, duplicate or oversized lists are not proof of cleanup');
  }
  let getterCalls=0;
  const accessor=Object.defineProperty({},'id',{
    get(){getterCalls++;throw Error('PRIVATE_SOURCE_WAS_EVALUATED');}
  });
  assert.equal(check([accessor],mine),false,
    'an accessor cannot be read as remote CDP identity');
  assert.equal(getterCalls,0,'untrusted accessors must not execute');
  let proxyCalls=0;
  const proxy=new Proxy([{id:another}],{
    get(){proxyCalls++;throw Error('PRIVATE_PROXY_WAS_EVALUATED');}
  });
  assert.equal(check(proxy,mine),false);
  assert.equal(proxyCalls,0,'untrusted Proxy traps must not execute');
  assert.equal(check([], 'bad'),false);
});


test('TASK-008/TEST-013/026: pending WebSocket connect and pending Page.getFrameTree receipt are distinct',()=>{
  const classify=moduleUnderTest.classifyMainFramePendingPhase;
  assert.equal(typeof classify,'function',
    'actual CDP main-frame handshake must expose fixed, privacy-safe pending phase diagnostics');
  if(!classify)return;
  assert.equal(classify('CONNECTING'),'MAIN_FRAME_SOCKET_PENDING',
    'a socket that did not open is not a missing frame command receipt');
  assert.equal(classify('AWAITING_RECEIPT'),'MAIN_FRAME_RECEIPT_PENDING',
    'a socket with a sent Page.getFrameTree command is not a connect timeout');
  for(const unknown of [null,undefined,false,0,'PRIVATE_URL',
      {privateUrl:'https://example.com/path?token=SECRET'}]){
    assert.equal(classify(unknown),'MAIN_FRAME_PENDING',
      'unrecognized phases preserve the conservative generic pending category');
  }
  for(const phase of ['CONNECTING','AWAITING_RECEIPT']){
    const label=classify(phase);
    assert.match(label,/^MAIN_FRAME_[A-Z_]+$/);
    assert.equal(label.includes('PRIVATE'),false);
    assert.equal(label.includes('example.com'),false);
  }
});


test('TASK-008/TEST-013/026: main-frame classifier cannot silently canonicalize an unapproved raw URL',()=>{
 const classify=moduleUnderTest.classifyMainFrameUrl;
 assert.equal(typeof classify,'function');
 if(!classify)return;
 for(const malformed of [
   'https://exa\nmple.com/fixture',
   'https://example.com/\tfixture',
   'https://example.com/fixture\r',
   'https://example.com\\fixture',
   ' https://example.com/fixture',
   'https://example.com/fixture '
 ]){
   assert.equal(classify('https://example.com/fixture',malformed),
     'MAIN_FRAME_INVALID_URL',JSON.stringify(malformed));
 }
 assert.equal(classify('https://EXAMPLE.com:443/fixture','https://example.com/fixture'),
   'MAIN_FRAME_CONFIRMED');
});

// TASK-008 / TEST-013: CDP main-frame confirmation must not silently
// turn a user-supplied path with dot segments into a different approved URL.
// Query data can legitimately contain /../ and must remain unaffected.
test('TASK-008/TEST-013: main-frame confirmation rejects raw dot-segment aliases',()=>{
 const classify=moduleUnderTest.classifyMainFrameUrl;
 assert.equal(typeof classify,'function');
 if(!classify)return;
 const canonical='https://example.com/private';
 for(const alias of [
  'https://example.com/public/../private',
  'https://example.com/public/%2e%2e/private',
  'https://example.com/public/.%2e/private',
  'https://example.com/public/%2e./private',
  'https://example.com/./private'
 ]){
  assert.equal(classify(canonical,alias),'MAIN_FRAME_INVALID_URL',
   'an approved raw spelling may not be normalized into a different path');
  assert.equal(classify(alias,canonical),'MAIN_FRAME_INVALID_URL',
   'a reported raw frame URL may not be normalized into false confirmation');
 }
 const query='https://example.com/private?return=/../allowed';
 assert.equal(classify(query,query),'MAIN_FRAME_CONFIRMED',
  'literal query values must not be mistaken for path navigation');
});

 // TASK-008 / REQ-013 / TEST-013: WHATWG URL() normalizes IPv4 integer,
 // hexadecimal and abbreviated host spellings. A raw consented or observed
 // authority must not be silently rewritten into a different host identity.
 test('TASK-008/TEST-013: main-frame evidence rejects normalized raw host aliases',()=>{
  const classify=moduleUnderTest.classifyMainFrameUrl;
  assert.equal(typeof classify,'function');
  if(!classify)return;
  const canonical='http://127.0.0.1/fixture';
  for(const alias of [
   'http://2130706433/fixture',
   'http://0x7f000001/fixture',
   'http://127.1/fixture',
   'http://0177.0.0.1/fixture',
   'http://%31%32%37.0.0.1/fixture'
  ]){
   assert.equal(classify(canonical,alias),'MAIN_FRAME_INVALID_URL',
    'the approved raw authority may not be rewritten to canonical loopback');
   assert.equal(classify(alias,canonical),'MAIN_FRAME_INVALID_URL',
    'a raw CDP frame alias may not be rewritten to canonical loopback');
  }
  assert.equal(classify(canonical,canonical),'MAIN_FRAME_CONFIRMED',
   'the literal canonical loopback URL remains eligible');
  assert.equal(classify('https://EXAMPLE.com:443/fixture',
    'https://example.com/fixture'),'MAIN_FRAME_CONFIRMED',
   'case and explicitly specified default ports remain supported');
 });

// TASK-008 / REQ-013 / TEST-013/026: Page.getFrameTree has the same
// authority-sensitive success-envelope boundary as create/close target.
 // Additional top-level or result fields are ambiguous; the real frameTree
// may still include normal CDP childFrames and frame metadata.
test('TASK-008/TEST-013/026: main-frame receipt rejects extra success envelopes without rejecting legitimate tree metadata',()=>{
 const classify=moduleUnderTest.classifyMainFrameResponse;
 assert.equal(typeof classify,'function');
 if(!classify)return;
 const url='http://127.0.0.1:9191/fixture';
 const frame={id:'0123456789abcdef0123456789abcdef',url,
   securityOrigin:'http://127.0.0.1:9191',mimeType:'text/html'};
 const tree={frame,childFrames:[{frame:{
   id:'fedcba9876543210fedcba9876543210',
   parentId:frame.id,url:'about:blank'}}]};
 assert.equal(classify(JSON.stringify({id:1,result:{frameTree:tree}}),url),
   'MAIN_FRAME_CONFIRMED','legitimate frame metadata and nested child frames stay supported');
 for(const extra of [null,false,0,'',{},[]]){
   assert.equal(classify(JSON.stringify({
     id:1,result:{frameTree:tree,unexpected:extra}}),url),
     'MAIN_FRAME_RESPONSE_INVALID','unexpected result attributes may not confirm frame');
   assert.equal(classify(JSON.stringify({
     id:1,result:{frameTree:tree},unexpected:extra}),url),
     'MAIN_FRAME_RESPONSE_INVALID','unexpected top-level fields may not confirm frame');
 }
 assert.equal(classify(JSON.stringify({
   id:47,result:{frameTree:tree},unexpected:'PRIVATE'}),url),null,
   'different CDP message ids remain unrelated and ignored');
});

test('TASK-008/TEST-013/026: create and close receipts reject ambiguous success envelopes',()=>{
 const created=moduleUnderTest.readCreatedTargetReceipt;
 const closed=moduleUnderTest.readClosedTargetReceipt;
 assert.equal(typeof created,'function');
 assert.equal(typeof closed,'function');
 if(!created||!closed)return;
 const targetId='0123456789abcdef0123456789abcdef';
 assert.equal(created(JSON.stringify({id:2,result:{targetId}})),targetId);
 assert.equal(closed(JSON.stringify({id:3,result:{success:true}})),true);
 for(const extra of [null,false,0,'',{},[]]){
  assert.equal(created(JSON.stringify({id:2,result:{targetId,unexpected:extra}})),null,
   'extra result fields cannot mint an authorized target ID');
  assert.equal(created(JSON.stringify({id:2,result:{targetId},unexpected:extra})),null,
   'extra envelope fields cannot mint an authorized target ID');
  assert.equal(closed(JSON.stringify({id:3,result:{success:true,unexpected:extra}})),false,
   'extra result fields cannot acknowledge tab cleanup');
  assert.equal(closed(JSON.stringify({id:3,result:{success:true},unexpected:extra})),false,
   'extra envelope fields cannot acknowledge tab cleanup');
 }
 assert.equal(created(JSON.stringify({id:19,result:{targetId,unexpected:true}})),
  undefined,'unrelated command IDs are ignored');
 assert.equal(closed(JSON.stringify({id:19,result:{success:true,unexpected:true}})),
  undefined,'unrelated command IDs are ignored');
});

test('TASK-008/TEST-013/026: main-frame CDP response budget uses UTF-8 bytes, not UTF-16 characters',()=>{
 const classify=moduleUnderTest.classifyMainFrameResponse;
 assert.equal(typeof classify,'function');
 if(!classify)return;
 const url='https://example.com/fixture';
 const frameId='0123456789abcdef0123456789abcdef';
 const receipt=(name:string)=>JSON.stringify({
  id:1,result:{frameTree:{frame:{id:frameId,url,name}}}
 });
 const allowed=receipt('界'.repeat(2000));
 assert.ok(Buffer.byteLength(allowed,'utf8')<16384);
 assert.equal(classify(allowed,url),'MAIN_FRAME_CONFIRMED',
  'ordinary bounded multilingual frame metadata remains supported');
 const oversized=receipt('界'.repeat(6000));
 assert.ok(oversized.length<16384,'oversized multibyte receipt bypasses the old string-length check');
 assert.ok(Buffer.byteLength(oversized,'utf8')>16384,
  'the actual CDP message exceeds the native 16 KiB budget');
 assert.equal(classify(oversized,url),'MAIN_FRAME_RESPONSE_INVALID',
  'oversized UTF-8 main-frame metadata must never mint a navigation confirmation');
});


test('TASK-008/TEST-013/026: isClosedTargetAbsentFromValidList supports large lists beyond 16 KiB', ()=>{
  const check=moduleUnderTest.isClosedTargetAbsentFromValidList;
  assert.equal(typeof check,'function');
  if(!check)return;
  const mine='0123456789abcdef0123456789abcdef';
  const rows=Array.from({length:50},(_,i)=>({
    id:`target_${i}_`+'b'.repeat(32),type:'page',url:`http://127.0.0.1:9222/page_${i}`
  }));
  assert.equal(check(rows,mine),true,'absent from a large list of 50 valid targets');
  rows.push({id:mine,type:'page',url:'http://127.0.0.1:9222/mine'});
  assert.equal(check(rows,mine),false,'present in large list cannot report absent');
});
