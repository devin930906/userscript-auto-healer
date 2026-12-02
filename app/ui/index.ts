interface Imported {
  filename: string;
  byteLength: number;
  sha256: string;
  textEncoding: string;
  analysis: {
    status: 'STATIC_ANALYSIS_ONLY' | 'SKIPPED_TOO_LARGE' | 'INVALID_ENCODING' |
      'INVALID_METADATA' | 'PARSE_ERROR' | 'SKIPPED_BATCH_BUDGET' |
      'SKIPPED_CANCELLED' | 'ISOLATED_ANALYSIS_FAILED';
    totalSites: number;
    literalSites: number;
    runtimeConfirmationSites: number;
    automaticPatchAllowed: false;
  };
}
interface ImportResponse {
  canceled: boolean;
  unprocessed?: number;
  scripts: Imported[];
  errors: { filename: string; code: string }[];
  duplicates: number;
  batchCheckpoint?:'READ_ONLY_BATCH_CHECKPOINTED_UNVERIFIED'|'BLOCKED';
  batchCheckpointReason?:string;
  batchResumed?:boolean;
}
type DroppedBatchFinishResponse=
  |{ok:false;code?:string;recoveryId?:string}
  |({ok:true;recoveryId:string}&ImportResponse);
type DroppedBatchRecoveryResponse=
  |{ok:false;code?:string;recoveryId?:string}
  |{ok:true;recoveryId:string;result:ImportResponse};
interface NativeImportProgress {
  active:boolean;
  phase?:'PICKING'|'SCANNING'|'IMPORTING'|'ANALYZING';
  processed?:number;total?:number;
  accepted?:number;duplicates?:number;failed?:number;
}
interface Window {
  healer: {
    getStatus(): Promise<{ shell: string; automaticRepairAvailable: boolean; aiEnabled: boolean; automaticApplyEnabled: boolean }>;
    requestNativeAiReview(id:string):Promise<{ok:boolean;code?:string;
      status?:'UNTRUSTED_AI_TEXT_ONLY';candidateText?:string;model?:string;
      automaticPatchAllowed:false;automaticRollbackAllowed?:false}>;
    discoverNativeAiModels():Promise<{ok:boolean;code?:string;
      status?:'MODELS_DISCOVERED'|'MANUAL_MODEL_FALLBACK';
      models?:readonly string[];manualModelAvailable?:boolean;
      automaticPatchAllowed:false}>;
    chooseFiles(): Promise<ImportResponse>;
    chooseFolder(): Promise<ImportResponse>;
    cancelNativeImport(): Promise<{ok:boolean;code?:string;status?:string}>;
    getNativeImportProgress(): Promise<NativeImportProgress>;
    cancelDroppedImport(): Promise<{ok:boolean;code?:string;status?:string}>;
    importDropped(name: string, bytes: Uint8Array): Promise<{ ok: boolean; script?: Imported; code?: string }>;
    beginDroppedImportBatch():Promise<{ok:boolean;batchId?:string;code?:string}>;
    addDroppedImportBatch(batchId:string,name:string,bytes:Uint8Array):Promise<{
      ok:boolean;processed?:number;code?:string
    }>;
    finishDroppedImportBatch(batchId:string):Promise<DroppedBatchFinishResponse>;
    recoverDroppedImportBatch():Promise<DroppedBatchRecoveryResponse>;
    acknowledgeDroppedImportRecovery(recoveryId:string):Promise<{ok:boolean;code?:string}>;
    registerScenario(input: {
      id:string;scriptSha256:string;targetUrl:string;selector:string;
      replacementSelector?:string;
      userApproved:boolean;requiresLogin:boolean;loginReady:boolean;
    }): Promise<{ok:boolean;code?:string;status?:string;id?:string;
      state?:string;issues?:readonly string[];readOnlyDomEligible?:boolean;
       automaticPatchAllowed:false;
      tampermonkeyVerified:false;businessVerified:false}>;
    exportManualScenario(id:string):Promise<{ok:boolean;code?:string;status?:string;
      backupFileName?:string;candidateFileName?:string;exportFileName?:string;
      recoveryExportFileName?:string;checkpointFileName?:string;
      candidateSha256?:string;candidateByteLength?:number;
      tampermonkeyVerified:false;businessVerified:false;automaticPatchAllowed:false}>;
    exportImportedDomCandidate(candidateId:string):Promise<{ok:boolean;code?:string;
      candidateConsumed?:boolean;status?:string;backupFileName?:string;
      candidateFileName?:string;exportFileName?:string;recoveryExportFileName?:string;
      checkpointFileName?:string;sourceSha256?:string;candidateSha256?:string;
      candidateByteLength?:number;automaticPatchAllowed:false;
      automaticRollbackAllowed?:false;managerInstalled?:false;
      tampermonkeyVerified:false;gmApiVerified:false;businessVerified:false}>;
    inspectScenario(id:string):Promise<{ok:boolean;code?:string;status?:string;
      checkedAssertions?:number;triageStatus?:string;faultCategory?:string;
      evidenceCount?:number;
      selectorComparisonStatus?:'NOT_REQUESTED'|
        'OLD_SELECTOR_MISSING_ALTERNATIVE_PRESENT'|
        'NO_SELECTOR_MISSING_IN_WINDOW'|'INCONCLUSIVE_OR_OTHER_SIGNAL';
      pageRuntimeStatus?:'PAGE_EXCEPTION_SIGNAL_ONLY'|'NO_EXCEPTION_IN_WINDOW_ONLY';
      pageExceptionCount?:number;
      sessionHealthStatus?:'ELEMENT_FOUND_ONLY'|'INDETERMINATE'|'UNAVAILABLE';
      sessionHealthEventCount?:number;
      localArchiveStatus?:'SAVED_UNVERIFIED'|'UNAVAILABLE';
      tampermonkeyVerified:false;businessVerified:false;
      automaticPatchAllowed:false}>;
    getImportedDomProgress():Promise<{active:boolean;
      phase?:'AWAITING_CONSENT'|'OPENING_TARGET'|'OBSERVING'|'RETIRING_WORKERS';
      processed?:number;total?:number;currentIndex?:number;attempts?:number}>;
    diagnoseImportedBatch(targetUrl:string):Promise<{ok:boolean;code?:string;
      status?:'UNKNOWN';reason?:string;targetMatchedCount?:number;
      truncatedScripts?:boolean;
      items?:readonly {ordinal:number;filename:string;status:'UNKNOWN';
        domStatus:'NOT_OBSERVED'|'LIMITED_DOM_SIGNAL_ONLY';code?:string;
        checkedSelectorCount:number;attempts:number;triageStatus?:string;faultCategory?:string;
        evidenceCount?:number;reason?:string;
        candidateStatus?:'CANDIDATE_ONLY'|'NOT_PROPOSED';candidateReason?:string;
        candidateExportId?:string;
        candidateOriginalSha256?:string;candidateSha256?:string;
        candidateBefore?:string;candidateAfter?:string;
        automaticPatchAllowed:false;tampermonkeyVerified:false;businessVerified:false}[];
      automaticPatchAllowed:false;tampermonkeyVerified:false;businessVerified:false}>;
    readScenarioHistory(id:string):Promise<{ok:boolean;code?:string;status?:string;
      currentStatus?:'UNTESTED'|'ELEMENT_FOUND_ONLY'|'INDETERMINATE';
      archiveRetained?:boolean;
      archiveUnavailable?:true;
      events?:readonly {observedAtMs:number;
        status:'ELEMENT_FOUND_ONLY'|'INDETERMINATE'}[];
      tampermonkeyVerified:false;businessVerified:false;
      automaticPatchAllowed:false;automaticRollbackAllowed:false}>;
    cancelScenarioInspection():Promise<{ok:boolean;status?:string;code?:string}>;
    inspectRestoreIntent():Promise<{ok:boolean;code?:string;status?:string;
      sourceState?:'ORIGINAL_PRESENT'|'DISPLACED_PRESENT';
      automaticPatchAllowed:false;businessVerified:false;tampermonkeyVerified:false}>;
    inspectRestoreInventory():Promise<{ok:boolean;code?:string;status?:string;
      inspected?:number;originalPresent?:number;displacedPresent?:number;rejected?:number;
      automaticPatchAllowed:false;businessVerified:false;tampermonkeyVerified:false}>;
    restoreManualOriginal():Promise<{ok:boolean;code?:string;status?:string;
      journalFileName?:string;displacedBackupFileName?:string;
      automaticPatchAllowed:false;tampermonkeyVerified:false;businessVerified:false}>;
    chooseChrome(): Promise<{ok:boolean;code?:string;filename?:string}>;
    chooseProfile(): Promise<{ok:boolean;code?:string;directoryName?:string}>;
    createProfile(): Promise<{ok:boolean;code?:string;directoryName?:string}>;
    startBrowser(port:number): Promise<{ok:boolean;code?:string;status?:string;chromeVersion?:string}>;
    connectExistingChrome(port:number): Promise<{ok:boolean;code?:string;status?:string;chromeVersion?:string}>;
    disconnectExistingChrome(): Promise<{ok:boolean;code?:string;status?:string}>;
    inspectTampermonkey(): Promise<{ok:boolean;code?:string;status?:string;matchedRuntimeTargets?:number;version?:string;installationSource?:'FROM_STORE'|'UNPACKED'|'THIRD_PARTY'|'UNKNOWN';enabled?:'ENABLED'|'DISABLED'|'UNKNOWN';allowUserScripts?:'ENABLED'|'DISABLED'|'UNKNOWN'|'NOT_APPLICABLE';versionVerified?:boolean;permissionVerified?:boolean;extensionAuthenticityVerified?:false;storeProvenanceVerified?:false}>;
    openTampermonkeyStore(): Promise<{ok:boolean;code?:string;status?:string;
      tampermonkeyVerified:false;gmApiVerified:false;businessVerified:false;
      automaticPatchAllowed:false}>;
    stopBrowser(): Promise<{ok:boolean;code?:string;status?:string}>;
    startGmProbe(runAt?:'document-start'|'document-body'|'document-end'|'document-idle'): Promise<{ok:boolean;code?:string;status?:string;runAt?:string;
      installUrl?:string;brokenUrl?:string;fixedUrl?:string;expiresAt?:number}>;
    saveGmReport(): Promise<{ok:boolean;code?:string;status?:string;fileName?:string;sha256?:string;byteLength?:number}>;
    gmProbeStatus(): Promise<{ok:boolean;code?:string;status?:string;
      observedModes?:number;reportedGmDefaultMatched?:boolean;
      reportedGmStorageRoundtripMatched?:boolean;
      reportedBrokenFailed?:boolean;reportedFixedRecovered?:boolean;
      consistencyStatus?:string;comparedModes?:number;
      brokenDomAction?:number|null;fixedDomAction?:number|null;
      brokenReport?:Readonly<{reportStatus:'NOT_REPORTED'|'SELF_REPORTED_ONLY'|'REJECTED_REPORT';
        reportedGmDefaultMatched:boolean|null;reportedGmStorageRoundtripMatched:boolean|null;
        reportedBusinessAction:boolean|null;tampermonkeyVerified:false;
        gmApiVerified:false;businessVerified:false}>;
      fixedReport?:Readonly<{reportStatus:'NOT_REPORTED'|'SELF_REPORTED_ONLY'|'REJECTED_REPORT';
        reportedGmDefaultMatched:boolean|null;reportedGmStorageRoundtripMatched:boolean|null;
        reportedBusinessAction:boolean|null;tampermonkeyVerified:false;
        gmApiVerified:false;businessVerified:false}>}>;
    visitGmFixture(mode:'broken'|'fixed'): Promise<{ok:boolean;code?:string;status?:string}>;
    observeGmFixture(mode:'broken'|'fixed'): Promise<{ok:boolean;code?:string;
      status?:string;actionCount?:number;fixtureDomMatchesExpected?:boolean}>;
    stopGmProbe(): Promise<{ok:boolean;status?:string}>;
  };
}

const MAX_FILES = 1000;
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_BATCH_BYTES = 128 * 1024 * 1024;
const MAX_DIRECTORY_DEPTH = 8;
const MAX_DIRECTORY_ENTRIES = 10000;

const statusElement = document.getElementById('status');
const intentInspectButton=document.getElementById('restore-inspect-intent') as HTMLButtonElement|null;
const intentInspectResult=document.getElementById('restore-inspect-result');
const intentInventoryButton=document.getElementById('restore-inspect-inventory') as HTMLButtonElement|null;
const intentInventoryResult=document.getElementById('restore-inventory-result');
const manualRestoreButton=document.getElementById('restore-manual-original') as HTMLButtonElement|null;
const manualRestoreResult=document.getElementById('restore-manual-result');
let manualRestoreBusy=false;
const output = document.getElementById('import-list');
const importSummary = document.getElementById('import-summary');
const cancelImport = document.getElementById('cancel-import') as HTMLButtonElement | null;
const chooseFile = document.getElementById('choose-files') as HTMLButtonElement | null;
const chooseFolder = document.getElementById('choose-folder') as HTMLButtonElement | null;
const chooser = document.getElementById('select-files') as HTMLInputElement | null;
const dropZone = document.getElementById('drop-area');
const seenScripts = new Set<string>();
const scenarioScript = document.getElementById('scenario-script') as HTMLSelectElement | null;
const scenarioId = document.getElementById('scenario-id') as HTMLInputElement | null;
const scenarioUrl = document.getElementById('scenario-url') as HTMLInputElement | null;
const scenarioSelector = document.getElementById('scenario-selector') as HTMLInputElement | null;
const scenarioReplacement = document.getElementById('scenario-replacement') as HTMLInputElement | null;
const scenarioNeedsLogin = document.getElementById('scenario-needs-login') as HTMLInputElement | null;
const scenarioLoginReady = document.getElementById('scenario-login-ready') as HTMLInputElement | null;
const scenarioApprove = document.getElementById('scenario-approve') as HTMLInputElement | null;
const scenarioRegister = document.getElementById('scenario-register') as HTMLButtonElement | null;
const scenarioStatus = document.getElementById('scenario-status');
const scenarioInspectId = document.getElementById('scenario-inspect-id') as HTMLSelectElement | null;
const aiReviewButton=document.getElementById('ai-reviewed-suggest') as HTMLButtonElement|null;
const aiReviewResult=document.getElementById('ai-reviewed-result');
let aiReviewPending=false;
// A previously authorized AI response cannot be attributed to a later
// scenario selection, even if the selector returns to the old value.
let aiReviewGeneration=0;
// A renderer hint only: the native gateway separately checks its own
// authorized observation receipt and still asks for consent before network.
const observedScenarioIds=new Set<string>();
scenarioInspectId?.addEventListener('change',()=>browserControls());
const scenarioInspectButton = document.getElementById('scenario-inspect') as HTMLButtonElement | null;
const scenarioRecheckStartButton = document.getElementById('scenario-recheck-start') as HTMLButtonElement | null;
const scenarioRecheckStopButton = document.getElementById('scenario-recheck-stop') as HTMLButtonElement | null;
const scenarioRecheckStatus = document.getElementById('scenario-recheck-status');
let recheckRunning=false;
let recheckCancelled=false;
let recheckNativeActive=false;
let recheckTimer:ReturnType<typeof setTimeout>|null=null;
let recheckWake:(()=>void)|null=null;
const RECHECK_INTERVAL_MS=60_000;
const RECHECK_MAX_ROUNDS=3;
function revokeBoundedRechecks():void{
 recheckCancelled=true;
 if(recheckTimer!==null){clearTimeout(recheckTimer);recheckTimer=null;}
 const wake=recheckWake;
 recheckWake=null;
 wake?.();
}
function waitRecheckInterval():Promise<void>{
 return new Promise(resolve=>{
  recheckWake=resolve;
  recheckTimer=setTimeout(()=>{
   recheckTimer=null;
   recheckWake=null;
   resolve();
  },RECHECK_INTERVAL_MS);
 });
}
const scenarioHistoryButton = document.getElementById('scenario-history') as HTMLButtonElement | null;
const scenarioHistorySummary = document.getElementById('scenario-history-summary');
const scenarioHistoryEntries = document.getElementById('scenario-history-entries');
let scenarioHistoryBusy=false;
// A superseded read-only history request cannot repaint another scenario.
let scenarioHistoryGeneration=0;
const scenarioExportButton = document.getElementById('scenario-export-manual') as HTMLButtonElement | null;
const scenarioCancelButton = document.getElementById('scenario-cancel') as HTMLButtonElement | null;
const scenarioList = document.getElementById('scenario-list');
const importedDomTarget=document.getElementById('imported-dom-target') as HTMLInputElement|null;
const importedDomRunButton=document.getElementById('imported-dom-run') as HTMLButtonElement|null;
const importedDomCancelButton=document.getElementById('imported-dom-cancel') as HTMLButtonElement|null;
const importedDomResult=document.getElementById('imported-dom-result');
const importedDomItems=document.getElementById('imported-dom-items');
let scenarioBusy=false;
let importedDomCancelRequested=false;
function updateScenarioControls():void{
 if(scenarioScript)scenarioScript.disabled=seenScripts.size===0;
 if(scenarioRegister)scenarioRegister.disabled=seenScripts.size===0||scenarioBusy||
  scenarioApprove?.checked!==true;
}
// Consent is scoped to this registration attempt. Revoking it immediately
// disables the renderer action; the native service verifies consent again.
scenarioApprove?.addEventListener('change', updateScenarioControls);
let busy = false;
// On reload, the native process may still own an abandoned batch receipt.
// Lock all new renderer imports until recovery or acknowledgement settles.
let startupRecoveryPending = true;
let activeImport = false;
let nativeImportMode = false;
let liveNativeImportProgress:NativeImportProgress|null=null;
// Independent renderer-side lifetime marker: an old IPC progress receipt
// must never overwrite a newer native picker batch's visible state.
let nativeImportGeneration=0;
const phaseRank:Record<NonNullable<NativeImportProgress['phase']>,number>={
 PICKING:0,SCANNING:1,IMPORTING:2,ANALYZING:3
};
/** The native producer starts analysis counters at zero after import.
 * Preserve phase ordering while accepting only forward counts inside a phase.
 * This affects UI presentation only, not IPC authority or imported bytes.
 */
function shouldAcceptNativeImportProgress(
 current:NativeImportProgress|null,next:NativeImportProgress
):boolean{
 if(!current?.active)return true;
 const incomingRank=phaseRank[next.phase!];
 const currentRank=phaseRank[current.phase!];
 if(incomingRank<currentRank)return false;
 if(incomingRank===currentRank&&(
   next.total!<current.total!||
   next.processed!<current.processed!||
   next.accepted!<current.accepted!||
   next.duplicates!<current.duplicates!||
   next.failed!<current.failed!
 ))return false;
 return true;
}
let cancelRequested = false;
let dropScanController: AbortController | null = null;
// Session-only counters: no script bytes, paths or account data enter history.
let acceptedCount = 0;
let duplicateCount = 0;
let failedCount = 0;
let unprocessedCount = 0;
let droppedImportProgress:{processed:number;total:number}|null=null;

function updateImportSummary(): void {
  if (importSummary) importSummary.textContent =
    '本次会话：成功 ' + acceptedCount + '，重复 ' + duplicateCount +
    '，失败 ' + failedCount + '，未处理 ' + unprocessedCount +
    '。' + (startupRecoveryPending
      ? ' 正在核对上次批量导入的恢复回执，暂不能开始新导入。'
      : activeImport
        ? cancelRequested ? ' 正在取消，当前文件读取完成后停止。' : ' 正在导入，只读分析。'
        : ' 不代表真实 Tampermonkey 或业务修复验证。')+
    (nativeImportMode&&liveNativeImportProgress?.active===true
      ? ' 原生进度：'+({
          PICKING:'等待选择文件',SCANNING:'扫描授权文件夹',
          IMPORTING:'读取文件',ANALYZING:'隔离 AST 分析'
        }[liveNativeImportProgress.phase??'PICKING'])+
        ' '+(liveNativeImportProgress.processed??0)+'/'+
        (liveNativeImportProgress.total??0)+
        '（成功 '+(liveNativeImportProgress.accepted??0)+
        '、重复 '+(liveNativeImportProgress.duplicates??0)+
        '、失败 '+(liveNativeImportProgress.failed??0)+'）'
      : droppedImportProgress
        ? ' 文件选择进度：'+droppedImportProgress.processed+'/'+droppedImportProgress.total
        : '');
}

function logLine(message: string): void {
  const item = document.createElement('li');
  item.textContent = message;
  output?.append(item);
}
function show(result: ImportResponse): void {
  // A canceled native batch may still contain earlier successfully read files.
  let duplicates = result.duplicates;
  for (const item of result.scripts) {
    // Exact byte identity works across renamed files, native pickers,
    // drag/drop and file-input batches. Same name with changed bytes stays
    // separately reviewable; nothing is executed or overwritten.
    const key = item.sha256;
    if (seenScripts.has(key)) { duplicates++; continue; }
    seenScripts.add(key);
    if(scenarioScript){
      const option=document.createElement('option');
      option.value=key;
      option.textContent=item.filename+' / '+key.slice(0,12);
      scenarioScript.append(option);
      if(scenarioScript.value==='')scenarioScript.value=key;
    }
    updateScenarioControls();
    acceptedCount++;
    const a = item.analysis;
    const preview = a?.status === 'STATIC_ANALYSIS_ONLY'
      ? '静态定位器 ' + a.totalSites + '（字面值 ' + a.literalSites +
        ' / 需运行确认 ' + a.runtimeConfirmationSites + '；未验证真实网页）'
      : '静态分析：' + (a?.status ?? 'NOT_AVAILABLE');
    logLine(item.filename + ': ' + item.byteLength + ' bytes / ' +
      item.textEncoding + ' / SHA-256 ' + item.sha256 + ' / ' + preview);
  }
  for (const error of result.errors) { failedCount++; logLine(error.filename + ': ' + error.code); }
  duplicateCount += duplicates;
  if (duplicates) logLine('忽略重复脚本：' + duplicates);
  if(result.batchCheckpoint==='BLOCKED')
    logLine('持久只读 AST 检查点受阻：'+(result.batchCheckpointReason??'UNKNOWN')+
      '；原始脚本未被修改，本次未完成静态预览。');
  else if(result.batchCheckpoint==='READ_ONLY_BATCH_CHECKPOINTED_UNVERIFIED')
    logLine(result.batchResumed
      ?'已匹配同批只读调度记录；本次仍重新分析新导入字节。'
      :'只读 AST 批处理检查点已保存；仅记录有限调度状态。');
  if(result.batchCheckpoint)
    logLine('检查点仅支持重新导入后恢复调度，不保存源码，也不代表网页、GM API、业务验证或修复已完成。');
  if(typeof importedDomRunButton!=='undefined')updateImportedDomControls();
  updateImportSummary();
}

async function acknowledgeDroppedImportRecovery(recoveryId:string):Promise<void>{
  for(let attempt=0;attempt<3;attempt++){
    try{
      const acknowledged=await window.healer.acknowledgeDroppedImportRecovery(recoveryId);
      if(acknowledged.ok||acknowledged.code==='STALE_RECOVERY')return;
    }catch{
      // A lost IPC receipt is safe to retry: the main-issued ID is idempotent.
    }
    if(attempt<2)await new Promise(resolve=>window.setTimeout(resolve,50));
  }
  logLine('批量导入恢复回执未确认。');
}

async function recoverDroppedImportBatch():Promise<void>{
  let recovered:DroppedBatchRecoveryResponse|null=null;
  const deadline=Date.now()+5000;
  do{
    try{recovered=await window.healer.recoverDroppedImportBatch();}
    catch{return;}
    if(recovered.ok||recovered.code!=='RECOVERY_NOT_READY')break;
    await new Promise(resolve=>window.setTimeout(resolve,30));
  }while(Date.now()<deadline);
  if(!recovered)return;
  if(recovered.ok){
    show(recovered.result);
    await acknowledgeDroppedImportRecovery(recovered.recoveryId);
    return;
  }
  if(recovered.code!=='NO_PENDING_RECOVERY'){
    failedCount++;
    logLine('上次批量导入结果未能恢复：'+(recovered.code??'RECOVERY_FAILED'));
    updateImportSummary();
  }
  if(recovered.recoveryId)
    await acknowledgeDroppedImportRecovery(recovered.recoveryId);
}

async function locked(task: () => Promise<void>): Promise<void> {
  if (busy) return;
  busy = true;
  if (chooseFile) chooseFile.disabled = true;
  if (chooseFolder) chooseFolder.disabled = true;
  if (chooser) chooser.disabled = true;
  try { await task(); }
  catch { failedCount++; logLine('导入未成功：文件、目录或权限检查未通过。'); updateImportSummary(); }
  finally {
    busy = false;
    if (chooseFile) chooseFile.disabled = false;
    if (chooseFolder) chooseFolder.disabled = false;
    if (chooser) chooser.disabled = false;
  }
}

async function importNativeSelection(kind: 'files'|'folder'): Promise<void> {
  const generation=++nativeImportGeneration;
  activeImport = true;
  nativeImportMode = true;
  liveNativeImportProgress=null;
  cancelRequested = false;
  if (cancelImport) cancelImport.disabled = false;
  updateImportSummary();
  // Poll only while this exact native request owns the renderer import state.
  // The bridge returns bounded counters, never source hashes/paths or script text.
  const refresh=async()=>{
    try {
      const result=await window.healer.getNativeImportProgress();
      if(!activeImport||!nativeImportMode||generation!==nativeImportGeneration)return;
      if(result.active&&typeof result.phase==='string'&&
         ['PICKING','SCANNING','IMPORTING','ANALYZING'].includes(result.phase)&&
         [result.processed,result.total,result.accepted,result.duplicates,result.failed]
           .every(v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=1000)&&
         result.processed! <= result.total!&&
         shouldAcceptNativeImportProgress(liveNativeImportProgress,result)){
        liveNativeImportProgress=result;
        updateImportSummary();
      }
    }catch{/* progress UI cannot change the authenticated import */}
  };
  const poll=window.setInterval(()=>void refresh(),250);
  void refresh();
  try {
    const result = kind === 'files'
      ? await window.healer.chooseFiles()
      : await window.healer.chooseFolder();
    // The main process revokes previous candidate handles only after a
    // native selection was accepted, never when the OS picker was canceled.
    // A partially canceled import may still have accepted validated scripts.
    // Only an empty OS-picker cancellation (or IMPORT_BUSY rejection) leaves
    // prior candidate actions intact.
    if((!result.canceled||result.scripts.length>0||result.errors.length>0)&&
       !result.errors.some(item=>item.code==='IMPORT_BUSY'))
      retireImportedDomCandidatesAfterImport();
    show(result);
    if (result.canceled) {
      unprocessedCount += result.unprocessed ?? 0;
      logLine('原生选择导入已取消；已经完成的只读结果仍保留。');
    }
  } finally {
    nativeImportGeneration++;
    window.clearInterval(poll);
    liveNativeImportProgress=null;
    nativeImportMode = false;
    activeImport = false;
    cancelRequested = false;
    if (cancelImport) cancelImport.disabled = true;
    updateImportSummary();
  }
}

async function importFiles(files: readonly File[]): Promise<void> {
  activeImport = true;
  cancelRequested = false;
  droppedImportProgress=null;
  let batchId:string|null=null;
  if (cancelImport) cancelImport.disabled = false;
  updateImportSummary();
  try {
    if (files.length > MAX_FILES) {
      failedCount++;
      logLine('单批最多处理 1000 份文件');
      return;
    }
    if(files.length===0)return;
    const started=await window.healer.beginDroppedImportBatch();
    if(!started.ok||typeof started.batchId!=='string'){
      failedCount++;
      logLine('批量导入未能开始：'+(started.code??'BATCH_START_FAILED'));
      return;
    }
    batchId=started.batchId;
    retireImportedDomCandidatesAfterImport();
    droppedImportProgress={processed:0,total:files.length};
    updateImportSummary();
    let readBytes = 0;
    for (let index = 0; index < files.length; index++) {
      if (cancelRequested) {
        unprocessedCount += files.length - index;
        logLine('用户取消导入：其余 ' + (files.length - index) + ' 份文件未读取。');
        break;
      }
      const file = files[index];
      // Only potential userscripts charge the renderer read budget.
      // Main still independently validates the full filename and bytes;
      // an unrelated dropped file must not starve a later valid script.
      if (!/\.user\.js$/i.test(file.name)) {
        failedCount++;
        logLine(file.name + ': NOT_USER_SCRIPT');
        if(droppedImportProgress)droppedImportProgress.processed=index+1;
        updateImportSummary();
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        failedCount++;
        logLine(file.name + ': FILE_TOO_LARGE');
        if(droppedImportProgress)droppedImportProgress.processed=index+1;
        updateImportSummary();
        continue;
      }
      if (readBytes + file.size > MAX_BATCH_BYTES) {
        unprocessedCount += files.length - index;
        logLine('本批次超过 128 MiB 导入限制；后续文件未读取。');
        break;
      }
      readBytes += file.size;
      // A rejected file never discards the rest of the batch.
      // Byte reading may finish first; native IPC can abort the shared AST worker.
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        // A cancellation can arrive while file.arrayBuffer() is pending.
        // Avoid sending already-read bytes after revocation; the native IPC
        // independently rejects a late add that races this local check.
        if(cancelRequested){
          unprocessedCount+=files.length-index;
          logLine('用户取消导入：其余 '+(files.length-index)+' 份文件未加入批次。');
          break;
        }
        const appended=await window.healer.addDroppedImportBatch(batchId,file.name,bytes);
        if(!appended.ok&&appended.code==='CANCELLED'){
          unprocessedCount+=files.length-index;
          logLine('用户取消导入：其余 '+(files.length-index)+' 份文件未加入批次。');
          break;
        }
        if(!appended.ok&&(appended.code==='STALE_BATCH'||appended.code==='BATCH_FINALIZED')){
          failedCount++;
          logLine(file.name+': '+appended.code);
          unprocessedCount+=files.length-index-1;
          break;
        }
      } catch {
        failedCount++;
        logLine(file.name + ': READ_OR_IMPORT_FAILED');
      }
      if(droppedImportProgress)droppedImportProgress.processed=index+1;
      updateImportSummary();
    }
  } finally {
    if(batchId!==null){
      try{
        const result=await window.healer.finishDroppedImportBatch(batchId);
        if(result.ok){
          show(result);
          await acknowledgeDroppedImportRecovery(result.recoveryId);
        }
        else{
          failedCount++;
          logLine('批量导入未能完成：'+(result.code??'BATCH_FINISH_FAILED'));
          if(result.recoveryId)
            await acknowledgeDroppedImportRecovery(result.recoveryId);
        }
      }catch{
        failedCount++;
        logLine('批量导入结果未能确认。');
      }
    }
    activeImport = false;
    cancelRequested = false;
    droppedImportProgress=null;
    if (cancelImport) cancelImport.disabled = true;
    updateImportSummary();
  }
}

/** Read only the files of a folder explicitly dropped by the user.
 * The renderer never sends filesystem paths to privileged IPC.
 * Directory traversal is bounded and never executes any script bytes.
 */
/** Legacy directory-entry APIs cannot be interrupted at the browser layer.
 * Settle a pending callback on cancel and ignore all late replies. */
function readDropEntry<T>(
  start:(ok:(value:T)=>void,fail:(error:DOMException)=>void)=>void,
  signal:AbortSignal
):Promise<T|null>{
  return new Promise((resolve,reject)=>{
    if(signal.aborted){resolve(null);return;}
    let settled=false;
    const finish=(value:T|null,error?:unknown)=>{
      if(settled)return;
      settled=true;
      clearTimeout(deadline);
      signal.removeEventListener('abort',onAbort);
      if(error!==undefined)reject(error);
      else resolve(value);
    };
    const onAbort=()=>finish(null);
    const deadline=setTimeout(()=>finish(null,new Error('DROP_ENTRY_TIMEOUT')),10000);
    signal.addEventListener('abort',onAbort,{once:true});
    try{start(value=>finish(value),error=>finish(null,error));}
    catch(error){finish(null,error);}
  });
}
async function filesFromDrop(transfer: DataTransfer,signal:AbortSignal): Promise<File[]> {
  const items = Array.from(transfer.items).filter(item => item.kind === 'file');
  if (!items.length) return Array.from(transfer.files);
  const roots: FileSystemEntry[] = [];
  const fallback: File[] = [];
  for (const item of items) {
    const entry = item.webkitGetAsEntry();
    if (entry) roots.push(entry);
    else {
      const file = item.getAsFile();
      if (file) fallback.push(file);
    }
  }
  if (!roots.length) return fallback.length ? fallback : Array.from(transfer.files);
  const found: File[] = [...fallback];
  let visited = 0;
  let scanLimitReached=false;
  const visit = async (entry: FileSystemEntry, depth: number): Promise<void> => {
    // Cancellation covers asynchronous directory enumeration, not just the
    // later byte-import loop. Unknown/unvisited entries remain uncounted.
    if (cancelRequested || signal.aborted || scanLimitReached) return;
    if (++visited > MAX_DIRECTORY_ENTRIES || found.length >= MAX_FILES) {
      // Preserve already enumerated files instead of discarding the batch.
      // No further entry or directory is read once either bound is reached.
      scanLimitReached=true;
      return;
    }
    if (entry.isFile) {
      // Nested directory entries are filtered, but explicitly dropped root
      // files reach the native validator so invalid filenames are reported.
      if (depth > 0 && !entry.name.toLowerCase().endsWith('.user.js')) return;
      try {
        const file = await readDropEntry<File>(
          (ok,fail)=>(entry as FileSystemFileEntry).file(ok,fail),signal);
        if (file&&!cancelRequested&&!signal.aborted) found.push(file);
      } catch {
        // One denied/unreadable file must not discard valid siblings or roots.
        // Avoid counting an entry again if cancellation ended its callback.
        if(!cancelRequested&&!signal.aborted){
          failedCount++;
          logLine(entry.name + ': READ_OR_IMPORT_FAILED');
          updateImportSummary();
        }
      }
      return;
    }
    if (!entry.isDirectory || cancelRequested) return;
    if (depth >= MAX_DIRECTORY_DEPTH) {
      logLine(entry.name + ': SCAN_LIMIT');
      return;
    }
    let reader:FileSystemDirectoryReader;
    try { reader=(entry as FileSystemDirectoryEntry).createReader(); }
    catch {
      if(!cancelRequested&&!signal.aborted){
        failedCount++;
        logLine(entry.name + ': DIRECTORY_READ_FAILED');
        updateImportSummary();
      }
      return;
    }
    while (!cancelRequested&&!signal.aborted&&!scanLimitReached) {
      let batch:FileSystemEntry[]|null;
      try {
        batch=await readDropEntry<FileSystemEntry[]>(
          (ok,fail)=>reader.readEntries(ok,fail),signal);
      } catch {
        // A directory whose enumeration fails cannot be continued safely;
        // retain all files already found and visit independent siblings.
        if(!cancelRequested&&!signal.aborted){
          failedCount++;
          logLine(entry.name + ': DIRECTORY_READ_FAILED');
          updateImportSummary();
        }
        break;
      }
      if (cancelRequested||signal.aborted||!batch||!batch.length) break;
      for (const child of batch) {
        if (cancelRequested||signal.aborted||scanLimitReached) break;
        await visit(child, depth + 1);
      }
    }
  };
  for (const root of roots) {
    if (cancelRequested||signal.aborted||scanLimitReached) break;
    await visit(root, 0);
  }
  if(scanLimitReached)logLine('拖放扫描达到上限；已发现 '+found.length+
    ' 份文件，其余未扫描文件数量未知。已发现文件仍会进行只读验证。');
  return found;
}

cancelImport?.addEventListener('click', () => {
  if (!activeImport || cancelRequested) return;
  cancelRequested = true;
  cancelImport.disabled = true;
  updateImportSummary();
  if (!nativeImportMode) dropScanController?.abort();
  if (nativeImportMode) {
    // This requests cooperative cancellation; never claim a file read was
    // stopped until the native IPC actually resolves.
    void window.healer.cancelNativeImport().catch(() => {
      logLine('原生导入取消请求未成功，需等待当前操作完成。');
    });
  }else{
    // A drag/drop/file-input import already reading bytes keeps its valid
    // result; only in-flight static analysis is canceled by native IPC.
    // Scanning a dropped directory can be canceled locally before IPC exists.
    void window.healer.cancelDroppedImport().then(result=>{
      if(!result.ok)
        logLine(result.code==='NO_ACTIVE_DROPPED_IMPORT'
          ?'本次静态分析已结束，批次结果正在确认。'
          :'当前静态分析的取消请求未确认；需等待本次导入结束。');
    }).catch(() => {
      logLine('当前静态分析的取消请求未确认；需等待本次导入结束。');
    });
  }
});
updateImportSummary();
// The synchronous locked() entry makes pickers, file input and drag/drop
// mutually exclusive with recovery; the main process still enforces IPC
// ownership independently. Always restore status when recovery settles.
void locked(async () => {
  try { await recoverDroppedImportBatch(); }
  finally {
    startupRecoveryPending = false;
    updateImportSummary();
  }
});

chooseFile?.addEventListener('click', () => { void locked(async () => importNativeSelection('files')); });
chooseFolder?.addEventListener('click', () => { void locked(async () => importNativeSelection('folder')); });
chooser?.addEventListener('change', () => {
  void locked(async () => {
    try { await importFiles(Array.from(chooser.files ?? [])); }
    finally { chooser.value = ''; }
  });
});
dropZone?.addEventListener('dragover', event => { event.preventDefault(); });
dropZone?.addEventListener('drop', event => {
  event.preventDefault();
  if (!(event instanceof DragEvent) || !event.dataTransfer) return;
  if (busy) {
    // The current batch owns the drop target: do not silently imply that
    // the second batch was accepted, and never enumerate its file entries.
    logLine('当前仍在导入；本次拖放未接收，请等待完成后重新拖放。');
    return;
  }
  // A second drop must not traverse entries while an earlier batch owns the lock.
  // Start scanning synchronously inside the lock: drag data is protected
  // after the drop event returns. Keep cancellation enabled through scanning.
  const transfer = event.dataTransfer;
  void locked(async () => {
    activeImport = true;
    cancelRequested = false;
    const scanController=new AbortController();
    dropScanController=scanController;
    if (cancelImport) cancelImport.disabled = false;
    updateImportSummary();
    try {
      const dropped = await filesFromDrop(transfer,scanController.signal);
      if (cancelRequested) {
        // This is a lower bound only: remaining unenumerated files are unknown.
        unprocessedCount += dropped.length;
        logLine('已取消拖放目录扫描；已发现 ' + dropped.length +
          ' 份文件未读取，其他未枚举文件数量未知。');
        return;
      }
      // Enumeration finished; any later cancellation belongs to byte import.
      dropScanController=null;
      await importFiles(dropped);
    } finally {
      scanController.abort();
      if(dropScanController===scanController)dropScanController=null;
      activeImport = false;
      cancelRequested = false;
      if (cancelImport) cancelImport.disabled = true;
      updateImportSummary();
    }
  });
});

void window.healer.getStatus().then(s => {
  if (statusElement) statusElement.textContent = s.shell === 'development-skeleton'
    && !s.automaticRepairAvailable && !s.aiEnabled && !s.automaticApplyEnabled
      ? '安全入口运行中；只读导入可用，独立 Chrome 连接与 Tampermonkey 只读探测需要另外授权。'
      : '安全检查未通过，自动处理仍被禁用。';
}).catch(() => {
  if (statusElement) statusElement.textContent = '应用入口不可用。';
  if (chooseFile) chooseFile.disabled = true;
  if (chooseFolder) chooseFolder.disabled = true;
  if (chooser) chooser.disabled = true;
});


// Staging is read-only, in-memory and keyed to an actual imported SHA-256.
 // The native process checks the digest again; a renderer string cannot claim
 // script import, browser consent or Tampermonkey verification.
scenarioRegister?.addEventListener('click',()=>{
 if(scenarioBusy||!scenarioScript?.value||scenarioApprove?.checked!==true)return;
 const input={
  id:scenarioId?.value.trim()??'',
  scriptSha256:scenarioScript.value,
  targetUrl:scenarioUrl?.value.trim()??'',
  selector:scenarioSelector?.value.trim()??'',
  ...(scenarioReplacement?.value.trim()?{replacementSelector:scenarioReplacement.value.trim()}:{}),
  userApproved:scenarioApprove?.checked===true,
  requiresLogin:scenarioNeedsLogin?.checked===true,
  loginReady:scenarioLoginReady?.checked===true
 };
 // The checkbox grants exactly this captured registration, not a reusable
 // approval for a later click, retry, or a modified scenario. The main
 // process still independently verifies the explicit userApproved input.
 if(scenarioApprove)scenarioApprove.checked=false;
 scenarioBusy=true;updateScenarioControls();
 if(scenarioStatus)scenarioStatus.textContent='正在检查本机会话场景输入；不会访问网站。';
 void window.healer.registerScenario(input).then(result=>{
  if(!result.ok||result.status!=='STAGED_RUNTIME_UNVERIFIED'){
   if(scenarioStatus)scenarioStatus.textContent='场景未登记：'+(result.code??'UNKNOWN');
   return;
  }
  if(scenarioStatus)scenarioStatus.textContent='场景登记成功：'+
   (result.state??'UNKNOWN')+'。'+(result.readOnlyDomEligible===true
     ?'可申请限定只读 DOM 检查；仍未验证任何业务动作。'
     :'仅已登记；当前不符合限定只读 DOM 检查条件，未执行任何业务动作。');
  // Native eligibility is a UI hint only. The privileged main process
  // independently rechecks ownership and requires fresh native consent.
  if(scenarioInspectId&&result.readOnlyDomEligible===true){
   const option=document.createElement('option');
   option.value=result.id??input.id;
   option.textContent=result.id??input.id;
   scenarioInspectId.append(option);
   if(scenarioInspectId.value==='')scenarioInspectId.value=option.value;
  }
  browserControls();
  const item=document.createElement('li');
  item.textContent=(result.id??input.id)+' / '+input.scriptSha256.slice(0,12)+
   ' / '+(result.state??'UNKNOWN')+
   ' / '+(result.issues?.join(',')||'无登记前置问题')+
   '（未执行、未修改脚本）';
  scenarioList?.append(item);
 }).catch(()=>{
  if(scenarioStatus)scenarioStatus.textContent='场景登记受阻；未获得成功结果。';
 }).finally(()=>{scenarioBusy=false;updateScenarioControls();});
});
updateScenarioControls();

// Native browser actions never expose arbitrary executable/Profile paths to
// renderer IPC. Every connect and manager inspection asks through an Electron
// native dialog; status alone never attests an installed or working userscript.
const chooseChromeButton=document.getElementById('choose-chrome') as HTMLButtonElement|null;
const chooseProfileButton=document.getElementById('choose-profile') as HTMLButtonElement|null;
const createProfileButton=document.getElementById('create-profile') as HTMLButtonElement|null;
const launchButton=document.getElementById('launch-chrome') as HTMLButtonElement|null;
const connectExistingButton=document.getElementById('connect-existing-chrome') as HTMLButtonElement|null;
const disconnectExistingButton=document.getElementById('disconnect-existing-chrome') as HTMLButtonElement|null;
const inspectButton=document.getElementById('inspect-tampermonkey') as HTMLButtonElement|null;
const managerStoreButton=document.getElementById('open-tampermonkey-store') as HTMLButtonElement|null;
const stopButton=document.getElementById('stop-chrome') as HTMLButtonElement|null;
const portInput=document.getElementById('chrome-port') as HTMLInputElement|null;
const browserStatus=document.getElementById('browser-status');
let browserBusy=false;
function selectedCdpPort():number|null{
 const value=portInput?.value??'';
 const port=Number(value);
 return /^\d{4,5}$/.test(value)&&Number.isInteger(port)&&port>=1024&&port<=65535?port:null;
}
let scenarioInspectionBusy=false;
let importedDomBusy=false;
let importedDomCandidateExportBusy=false;
let importedDomGeneration=0;
let importedDomRequestId=0;
let importedDomActiveTarget:string|null=null;
let importedDomDisplayedTarget:string|null=null;
// A new accepted import revokes native preview capabilities. Retire their
// matching renderer actions immediately rather than showing clickable stale
// buttons until the next denied export request.
function retireImportedDomCandidatesAfterImport():void{
 importedDomGeneration++;
 importedDomRequestId++;
 importedDomActiveTarget=null;
 importedDomDisplayedTarget=null;
 importedDomItems?.replaceChildren();
 if(importedDomResult)importedDomResult.textContent=
  '已开始新的脚本导入；上一轮只读 DOM 候选操作已撤下。导入结束后请重新进行 DOM 观察。';
}
let manualExportBusy=false;
let stopInProgress=false;
let chromeSelected=false;
let profileSelected=false;
let browserConnected=false;
// A connected user Chrome stays separate from the app-owned diagnostic browser.
// This prevents external sessions from enabling the isolated GM test workflow.
let existingChromeConnected=false;
let existingConnectionBusy=false;
let existingDisconnectBusy=false;
// Renderer-only lifecycle token: a stopped Chrome cannot be resurrected by
// the delayed success reply of a pre-stop native launch handshake.
let browserSessionGeneration=0;
let gmProbeActive=false;
let gmProbeStarting=false;
let gmStopInProgress=false;
// A native stop revokes presentation authority of any earlier GM start reply.
// This renderer token does not grant fixture ownership or bypass native checks.
let gmProbeGeneration=0;
const gmStartButton=document.getElementById('gm-probe-start') as HTMLButtonElement|null;
const gmRunAtSelect=document.getElementById('gm-run-at') as HTMLSelectElement|null;
const gmStatusButton=document.getElementById('gm-probe-status') as HTMLButtonElement|null;
const gmReportButton=document.getElementById('gm-probe-save-report') as HTMLButtonElement|null;
const gmStopButton=document.getElementById('gm-probe-stop') as HTMLButtonElement|null;
const gmVisitButtons={
 broken:document.getElementById('gm-probe-visit-broken') as HTMLButtonElement|null,
 fixed:document.getElementById('gm-probe-visit-fixed') as HTMLButtonElement|null
};
const gmObserveButtons={
 broken:document.getElementById('gm-probe-observe-broken') as HTMLButtonElement|null,
 fixed:document.getElementById('gm-probe-observe-fixed') as HTMLButtonElement|null
};
const gmLinks=document.getElementById('gm-probe-links');
const gmResult=document.getElementById('gm-probe-result');
function updateImportedDomControls():void{
 if(importedDomCancelButton)importedDomCancelButton.disabled=!importedDomBusy||importedDomCancelRequested;
 if(importedDomTarget)importedDomTarget.disabled=importedDomBusy||importedDomCandidateExportBusy;
 if(importedDomRunButton)importedDomRunButton.disabled=importedDomBusy||
  importedDomCandidateExportBusy||scenarioInspectionBusy||!browserConnected||seenScripts.size===0||
  !(importedDomTarget?.value.trim());
}
function clearGmDisplay(message:string):void{
 gmProbeActive=false;
 if(gmLinks)gmLinks.textContent='';
 if(gmResult)gmResult.textContent=message;
}
// An expired or explicitly revoked native fixture is not a usable UI session.
// Keep ordinary consent cancellation and transient failures visible without
// discarding a still-valid fixture; browserAction restores button states.
function retireGmIfNativeSessionGone(code:string|undefined):boolean{
 if(code!=='NO_ACTIVE_FIXTURE'&&code!=='SESSION_REVOKED')return false;
 clearGmDisplay('临时 GM 测试服务已结束或撤销，旧测试链接已失效。'+
  '若曾安装临时脚本，请自行从 Tampermonkey 删除。');
 return true;
}

function setBrowserStatus(value:string):void{
 if(browserStatus)browserStatus.textContent=value;
}
function browserControls():void{
 // Keep new browser actions disabled until native stop IPC has settled.
 const controlsBusy=browserBusy||stopInProgress;
 const externalBusy=(typeof existingConnectionBusy!=='undefined'&&existingConnectionBusy)||
   (typeof existingDisconnectBusy!=='undefined'&&existingDisconnectBusy);
 const allControlsBusy=controlsBusy||externalBusy;
 const externalConnected=typeof existingChromeConnected!=='undefined'&&existingChromeConnected;
 const anyBrowserConnected=browserConnected||externalConnected;
 if(chooseChromeButton)chooseChromeButton.disabled=controlsBusy||allControlsBusy||anyBrowserConnected;
 if(chooseProfileButton)chooseProfileButton.disabled=controlsBusy||allControlsBusy||anyBrowserConnected;
 if(createProfileButton)createProfileButton.disabled=controlsBusy||allControlsBusy||anyBrowserConnected||!chromeSelected;
 if(portInput)portInput.disabled=controlsBusy||allControlsBusy||anyBrowserConnected;
 if(launchButton)launchButton.disabled=controlsBusy||allControlsBusy||anyBrowserConnected||
   !chromeSelected||!profileSelected;
 if(typeof connectExistingButton!=='undefined'&&connectExistingButton)connectExistingButton.disabled=controlsBusy||allControlsBusy||anyBrowserConnected||
   !chromeSelected||!profileSelected;
 if(typeof disconnectExistingButton!=='undefined'&&disconnectExistingButton)disconnectExistingButton.disabled=
   (typeof existingDisconnectBusy!=='undefined'&&existingDisconnectBusy)||
   (!externalConnected&&!(typeof existingConnectionBusy!=='undefined'&&existingConnectionBusy));
 if(inspectButton)inspectButton.disabled=controlsBusy||allControlsBusy||!anyBrowserConnected;
 if(managerStoreButton)managerStoreButton.disabled=allControlsBusy||!browserConnected;
 if(stopButton)stopButton.disabled=stopInProgress||(!browserConnected&&!browserBusy);
 // History is a native read-only view and does not require live Chrome.
 // Keep scenario selection available offline; every live DOM/AI/export action
 // still enforces its own browserConnected and native authorization gates.
 if(scenarioInspectId)scenarioInspectId.disabled=controlsBusy||
   (scenarioInspectId.options.length<=1);
 if(scenarioInspectButton)scenarioInspectButton.disabled=!browserConnected||controlsBusy||
   (scenarioInspectId?.options.length??0)<=1;
 if(scenarioRecheckStartButton)scenarioRecheckStartButton.disabled=
   recheckRunning||!browserConnected||controlsBusy||
   (scenarioInspectId?.options.length??0)<=1;
 if(scenarioRecheckStopButton)scenarioRecheckStopButton.disabled=!recheckRunning;
 if(scenarioCancelButton)scenarioCancelButton.disabled=!(scenarioInspectionBusy||manualExportBusy);
 if(typeof importedDomRunButton!=='undefined')updateImportedDomControls();
 if(scenarioHistoryButton)scenarioHistoryButton.disabled=scenarioHistoryBusy||
   (scenarioInspectId?.options.length??0)<=1;
 if(scenarioExportButton)scenarioExportButton.disabled=!browserConnected||controlsBusy||
   manualExportBusy||(scenarioInspectId?.options.length??0)<=1;
 if(aiReviewButton)aiReviewButton.disabled=aiReviewPending||controlsBusy||
   !browserConnected||scenarioInspectionBusy||
   !observedScenarioIds.has(scenarioInspectId?.value??'');
 if(gmStartButton)gmStartButton.disabled=controlsBusy||!browserConnected||gmProbeActive;
 if(gmRunAtSelect)gmRunAtSelect.disabled=controlsBusy||gmProbeActive;
 if(gmStatusButton)gmStatusButton.disabled=controlsBusy||!gmProbeActive;
 if(gmReportButton)gmReportButton.disabled=controlsBusy||!gmProbeActive;
 for(const button of Object.values(gmVisitButtons))
  if(button)button.disabled=controlsBusy||!gmProbeActive;
 for(const button of Object.values(gmObserveButtons))
  if(button)button.disabled=controlsBusy||!gmProbeActive;
 // Native stop can revoke an in-flight GM start before the fixture exists.
 // Do not gate it behind browserAction's busy flag or an active fixture.
 if(gmStopButton)gmStopButton.disabled=gmStopInProgress||
   (!gmProbeStarting&&!gmProbeActive);
}
async function browserAction(fn:()=>Promise<void>):Promise<void>{
 if(browserBusy||stopInProgress)return;
 browserBusy=true;browserControls();
 try{await fn();}
 catch{setBrowserStatus('浏览器操作受阻；没有获得验证成功的结果。');}
 finally{browserBusy=false;browserControls();}
}
scenarioHistoryButton?.addEventListener('click',()=>{
 if(scenarioHistoryBusy)return;
 const id=scenarioInspectId?.value??'';
 if(!id){if(scenarioHistorySummary)scenarioHistorySummary.textContent='请先登记并选择一个只读场景。';return;}
 const requestGeneration=++scenarioHistoryGeneration;
 const isCurrentHistoryRequest=()=>requestGeneration===scenarioHistoryGeneration&&
   scenarioInspectId?.value===id;
 scenarioHistoryBusy=true;browserControls();
 scenarioHistoryEntries?.replaceChildren();
 if(scenarioHistorySummary)scenarioHistorySummary.textContent='正在读取本窗口及可能存在的本机脱敏历史；不会访问浏览器。';
 void window.healer.readScenarioHistory(id).then(view=>{
  if(!isCurrentHistoryRequest())return;
  if(!view.ok||view.status!=='UNVERIFIED_SESSION_HISTORY_ONLY'||!Array.isArray(view.events)){
   if(scenarioHistorySummary)scenarioHistorySummary.textContent='观察历史不可用：'+(view.code??'UNKNOWN');
   return;
  }
  if(scenarioHistorySummary)scenarioHistorySummary.textContent='当前状态：'+(
   view.currentStatus==='ELEMENT_FOUND_ONLY'?'仅观察到元素存在':
   view.currentStatus==='INDETERMINATE'?'证据不足／已过期':'尚未观察')+
   '；'+(view.archiveUnavailable?
    '本机持久历史暂无法读取，以下仅为当前窗口的观察；旧记录可能存在。':
    view.archiveRetained?'本机持久的未验证历史':'当前窗口的有限历史')+
   '共 '+view.events.length+' 条（最多 32 条）。旧历史不作为当前健康认证，也不证明脚本或业务正常。';
  for(const event of view.events){
   const row=document.createElement('li');
   row.textContent=new Date(event.observedAtMs).toLocaleString()+' — '+(
    event.status==='ELEMENT_FOUND_ONLY'?'只读 DOM 元素存在（未经验证）':
    '证据不足（未经验证）');
   scenarioHistoryEntries?.append(row);
  }
 }).catch(()=>{
  if(!isCurrentHistoryRequest())return;
  if(scenarioHistorySummary)scenarioHistorySummary.textContent='观察历史读取失败；不推断脚本状态。';
 }).finally(()=>{
  if(requestGeneration!==scenarioHistoryGeneration)return;
  scenarioHistoryBusy=false;browserControls();
 });
});
scenarioInspectId?.addEventListener('change',()=>{
 // A native read can finish later; its old scenario no longer owns this UI.
 // Retire the presentation lock without canceling or trusting the old IPC.
 scenarioHistoryGeneration++;
 scenarioHistoryBusy=false;
 scenarioHistoryEntries?.replaceChildren();
 if(scenarioHistorySummary)
  scenarioHistorySummary.textContent='已切换场景；请重新点击查看当前场景的观察历史。';
 browserControls();
});
// Explicitly user-started bounded monitoring, never unattended background
// authority. Each round re-enters the existing main-process native dialog,
// owned-browser check and read-only IPC. A refusal, failure, cancellation,
// browser stop or lost window stops the remainder of the plan.
scenarioRecheckStartButton?.addEventListener('click',()=>{
 if(recheckRunning||browserBusy||stopInProgress||!browserConnected)return;
 const id=scenarioInspectId?.value??'';
 if(!id){
  if(scenarioRecheckStatus)scenarioRecheckStatus.textContent='先选择已登记场景。';
  return;
 }
 recheckRunning=true;
 recheckCancelled=false;
 browserBusy=true;
 browserControls();
 void (async()=>{
  let stoppedByFailure=false;
  let finished=false;
  try{
   for(let round=1;round<=RECHECK_MAX_ROUNDS;round++){
    if(recheckCancelled||!browserConnected)break;
    if(scenarioRecheckStatus)scenarioRecheckStatus.textContent=
     '第 '+round+'/'+RECHECK_MAX_ROUNDS+
     ' 轮：等待本次独立原生授权；未授权不访问页面。';
    recheckNativeActive=true;
    let result:Awaited<ReturnType<typeof window.healer.inspectScenario>>;
    try{result=await window.healer.inspectScenario(id);}
    finally{recheckNativeActive=false;}
    if(recheckCancelled)break;
    if(!result.ok||result.status!=='LIMITED_DOM_SIGNAL_ONLY'){
     stoppedByFailure=true;
     if(scenarioRecheckStatus)scenarioRecheckStatus.textContent=
      '第 '+round+' 轮未通过：'+(result.code??'UNKNOWN')+
      '。后续复检已停止，未取得业务或管理器健康验证。';
     break;
    }
    observedScenarioIds.add(id);
    browserControls();
    if(round===RECHECK_MAX_ROUNDS)finished=true;
    if(scenarioRecheckStatus)scenarioRecheckStatus.textContent=
     '第 '+round+'/'+RECHECK_MAX_ROUNDS+' 轮：仅取得未验证 DOM 信号；'+
     '本机脱敏记录'+(result.localArchiveStatus==='SAVED_UNVERIFIED'?'已保存':'保存未确认')+
     '。不代表 Tampermonkey、GM 或业务恢复。'+
     (round<RECHECK_MAX_ROUNDS?'下轮间隔 60 秒，仍须重新原生授权。':'三轮结束。');
    if(round<RECHECK_MAX_ROUNDS)await waitRecheckInterval();
   }
  }catch{
   stoppedByFailure=true;
   if(!recheckCancelled&&scenarioRecheckStatus)
    scenarioRecheckStatus.textContent='复检请求失败；后续轮次已停止，结果未知。';
  }finally{
   const interrupted=recheckCancelled||!browserConnected;
   revokeBoundedRechecks();
   recheckRunning=false;
   recheckNativeActive=false;
   browserBusy=false;
   if(interrupted&&!stoppedByFailure&&!finished&&scenarioRecheckStatus)
    scenarioRecheckStatus.textContent='复检计划已停止；不再发起后续访问。';
   browserControls();
  }
 })();
});
/** A scheduled recheck is scoped to its originally selected scenario.
 * Switching the selected scenario cancels subsequent native visits to the
 * original target, without pretending an in-flight observation is undone.
 */
function stopScheduledRechecks(reason:'user'|'selection'):void{
 if(!recheckRunning)return;
 const cancelNative=recheckNativeActive;
 revokeBoundedRechecks();
 if(scenarioRecheckStatus)
  scenarioRecheckStatus.textContent=
   (reason==='selection'
     ?'已切换场景；原场景的后续复检已取消。'
     :'停止已请求；后续复检不会启动。')+
   (cancelNative?'正在撤销当前原生检查。':'当前没有进行中的网页访问。');
 if(cancelNative)void window.healer.cancelScenarioInspection().catch(()=>{
  if(scenarioRecheckStatus)
   scenarioRecheckStatus.textContent='当前检查的取消状态无法确认；后续轮次已停止。';
 });
}
scenarioRecheckStopButton?.addEventListener('click',()=>stopScheduledRechecks('user'));
scenarioInspectId?.addEventListener('change',()=>stopScheduledRechecks('selection'));
let scenarioInspectionGeneration=0;
// Selection changes retire presentation only; explicit cancellation also
// invalidates the pending observation's optional AI review eligibility.
let activeScenarioObservationGeneration=0;
let cancelledScenarioObservationGeneration=0;
scenarioInspectId?.addEventListener('change',()=>{
 // In-flight native observation belongs to its original scenario, not the
 // newly selected view. Do not revoke native consent or discard its receipt.
 scenarioInspectionGeneration++;
 if(scenarioStatus)scenarioStatus.textContent=
  '已切换场景；当前选择尚未执行新的只读检查。';
});
scenarioInspectButton?.addEventListener('click',()=>void browserAction(async()=>{
 const id=scenarioInspectId?.value??'';
 if(!id){
  if(scenarioStatus)scenarioStatus.textContent='必须先登记并选择一个场景。';
  return;
 }
 const requestGeneration=++scenarioInspectionGeneration;
 activeScenarioObservationGeneration=requestGeneration;
 scenarioInspectionBusy=true;browserControls();
 if(scenarioStatus)scenarioStatus.textContent='等待系统原生授权；限定 DOM 检查和短时页面 JavaScript 异常观察都不是业务验收。';
 try{
  const result=await window.healer.inspectScenario(id);
  // Preserve the native-scoped observation and browser lifecycle signal, but
  // prevent old replies from claiming to describe the current selection.
  if(result.code==='BROWSER_NOT_RUNNING')browserConnected=false;
  // Preserve genuine native observations across selection changes, but a
  // specifically cancelled inspection cannot unlock later optional AI review.
  if(result.ok&&result.status==='LIMITED_DOM_SIGNAL_ONLY'&&
     requestGeneration!==cancelledScenarioObservationGeneration)
   observedScenarioIds.add(id);
  if(requestGeneration!==scenarioInspectionGeneration||scenarioInspectId?.value!==id)
   return;
  if(scenarioStatus)scenarioStatus.textContent=result.ok&&result.status==='LIMITED_DOM_SIGNAL_ONLY'
   ?'场景 '+id+'：只读 DOM 断言 '+(result.checkedAssertions??0)+
      ' 项；故障信号 '+(result.faultCategory??'UNKNOWN')+
      ' / '+(result.triageStatus??'UNKNOWN')+
      '，证据数 '+(result.evidenceCount??0)+
      '；双选择器人工审核提示：'+(
        result.selectorComparisonStatus==='OLD_SELECTOR_MISSING_ALTERNATIVE_PRESENT'
          ?'本次稳定 DOM 观察到旧选择器缺失、替代选择器存在；仅供人工审核，不证明补丁能修复脚本'
          :result.selectorComparisonStatus==='NO_SELECTOR_MISSING_IN_WINDOW'
            ?'本次窗口两项选择器均未观察到缺失；未发现此类故障'
            :result.selectorComparisonStatus==='INCONCLUSIVE_OR_OTHER_SIGNAL'
              ?'无法确认旧缺失而新存在；请人工复核'
              :'未申请双选择器比较')+
      '；页面 JavaScript 异常：'+(result.pageRuntimeStatus==='PAGE_EXCEPTION_SIGNAL_ONLY'
        ?'在 1.2 秒窗口观察到 '+(result.pageExceptionCount??0)+' 次（不能归因油猴脚本）'
        :result.pageRuntimeStatus==='NO_EXCEPTION_IN_WINDOW_ONLY'
          ?'1.2 秒窗口未观察到（不代表没有异常）'
          :'未取得可靠的页面异常观察')+
      '；当前会话有限观察历史：'+(
        result.sessionHealthStatus==='ELEMENT_FOUND_ONLY'?
          '只观察到目标元素存在（不是脚本正常或业务恢复）':
        result.sessionHealthStatus==='INDETERMINATE'?
          '证据不足，不能判断脚本状态':
          '记录不可用')+
      '；记录 '+(result.sessionHealthEventCount??0)+
      ' 条（本次窗口最多 32 条）。本地脱敏历史归档：'+
       (result.localArchiveStatus==='SAVED_UNVERIFIED'?'已保存（仍未经业务验证）':'未确认保存')+'。'+
      '仅为只读页面信号，Tampermonkey、GM 和真实业务未验证。'
   :'场景检查未通过：'+(result.code??'UNKNOWN')+
      '。没有获得 Tampermonkey 或业务验证结果。';
 }finally{scenarioInspectionBusy=false;browserControls();}
}));
manualRestoreButton?.addEventListener('click',()=>{
 if(manualRestoreBusy)return;
 manualRestoreBusy=true;
 manualRestoreButton.disabled=true;
 if(intentInspectButton)intentInspectButton.disabled=true;
  if(intentInventoryButton)intentInventoryButton.disabled=true;
 if(manualRestoreResult)manualRestoreResult.textContent=
   '仅通过系统对话框选择原始文件与可信备份；最终写入前必须再次确认。';
 void window.healer.restoreManualOriginal().then(result=>{
  if(manualRestoreResult)manualRestoreResult.textContent=
   result.ok&&result.status==='RESTORED_NATIVE_ONLY'
    ?'本机原字节手动恢复成功。被替换版本已单独保留为：'+
      (result.displacedBackupFileName??'(名称不可用)')+
      '；恢复意图记录：'+(result.journalFileName??'(名称不可用)')+
      '。仍需手工确认 Tampermonkey 已安装版本及业务结果；没有自动修复或回滚权限。'
    :'手动恢复未完成：'+(result.code??'UNKNOWN')+
      '。如果已经创建部分备份或恢复意图，需在选定目录人工核查；不要盲目重试或覆盖。';
 }).catch(()=>{
  if(manualRestoreResult)manualRestoreResult.textContent=
   '手动恢复请求失败；实际文件状态无法确认，请检查原始文件、备份与恢复意图。';
 }).finally(()=>{
  manualRestoreBusy=false;manualRestoreButton.disabled=false;
  if(intentInspectButton)intentInspectButton.disabled=false;
   if(intentInventoryButton)intentInventoryButton.disabled=false;
 });
});
intentInspectButton?.addEventListener('click',()=>{
 if(manualRestoreBusy)return;
 manualRestoreBusy=true;
 intentInspectButton.disabled=true;
 if(manualRestoreButton)manualRestoreButton.disabled=true;
  if(intentInventoryButton)intentInventoryButton.disabled=true;
 if(intentInspectResult)intentInspectResult.textContent=
   '请通过系统对话框独立选择当前脚本与已有恢复意图文件；仅执行只读字节核对。';
 void window.healer.inspectRestoreIntent().then(result=>{
  if(!intentInspectResult)return;
  if(result.ok&&result.status==='RESTORE_INTENT_OBSERVED_READ_ONLY'){
   intentInspectResult.textContent=result.sourceState==='ORIGINAL_PRESENT'
    ?'只读核对：当前本地文件的原版字节与恢复意图一致，两份独立备份亦核验通过。'
      +' 此结果不证明 Tampermonkey 已安装脚本或业务恢复，也不授权再次写入。'
    :'只读核对：当前本地文件仍为被替换前的版本；两份独立备份核验通过。'
      +' 没有执行任何恢复，请勿在未确认外部编辑状态前反复覆盖。';
  }else{
   intentInspectResult.textContent='只读核对未完成：'+(result.code??'UNKNOWN')+
     '。文件实际状态未获可信确认；请人工检查原文件与备份，不要盲目重复覆盖。';
  }
 }).catch(()=>{
  if(intentInspectResult)intentInspectResult.textContent=
   '只读核对请求失败；没有获得可信文件状态，不应据此执行自动恢复。';
 }).finally(()=>{
  manualRestoreBusy=false;intentInspectButton.disabled=false;
  if(manualRestoreButton)manualRestoreButton.disabled=false;
   if(intentInventoryButton)intentInventoryButton.disabled=false;
 });
});

intentInventoryButton?.addEventListener('click',()=>{
 if(manualRestoreBusy)return;
 manualRestoreBusy=true;
 intentInventoryButton.disabled=true;
 if(intentInspectButton)intentInspectButton.disabled=true;
 if(manualRestoreButton)manualRestoreButton.disabled=true;
 if(intentInventoryResult)intentInventoryResult.textContent=
  '正在请求系统授权，选择当前脚本及现有恢复意图目录；没有文件会被修改。';
 void window.healer.inspectRestoreInventory().then(result=>{
  if(!intentInventoryResult)return;
  intentInventoryResult.textContent=
   result.ok&&result.status==='RESTORE_INTENT_INVENTORY_READ_ONLY'
    ?'只读目录核对：检查 '+result.inspected+' 份恢复意图；原版字节匹配 '+
      result.originalPresent+' 份，被替换版本匹配 '+result.displacedPresent+
      ' 份，拒绝或不相符 '+result.rejected+
      ' 份。该摘要不授权恢复、更新 Tampermonkey 或确认业务成功。'
    :'只读目录核对未完成：'+(result.code??'UNKNOWN')+
      '。扫描受阻时不提供任何部分有效计数，请人工检查文件。';
 }).catch(()=>{
  if(intentInventoryResult)intentInventoryResult.textContent=
   '只读目录核对请求失败；文件状态不可确认，不应自动恢复。';
 }).finally(()=>{
  manualRestoreBusy=false;intentInventoryButton.disabled=false;
  if(intentInspectButton)intentInspectButton.disabled=false;
  if(manualRestoreButton)manualRestoreButton.disabled=false;
 });
});

scenarioExportButton?.addEventListener('click',()=>void browserAction(async()=>{
 const id=scenarioInspectId?.value??'';
 if(!id){
  if(scenarioStatus)scenarioStatus.textContent='先选择已登记的双选择器场景。';
  return;
 }
 // This native action may finish after selection changes. The separate
 // export remains valid evidence for its original scenario only; do not
 // repaint a newly selected scenario with the old candidate's filenames.
 const requestGeneration=++scenarioInspectionGeneration;
 manualExportBusy=true;browserControls();
 if(scenarioStatus)scenarioStatus.textContent=
   '正在等待原生授权并重新采集真实 DOM；未获授权、证据不足或源文件变化时不会导出。';
 try{
  const answer=await window.healer.exportManualScenario(id);
  if(requestGeneration!==scenarioInspectionGeneration||scenarioInspectId?.value!==id){
   if(answer.code==='BROWSER_NOT_RUNNING'||answer.code==='SESSION_REVOKED')
    browserConnected=false;
   return;
  }
  if(scenarioStatus)scenarioStatus.textContent=
   answer.ok&&answer.status==='MANUAL_EXPORT_READY_RUNTIME_UNVERIFIED'
    ?'已生成本地人工审核候选：'+(answer.exportFileName??'')+
      '（'+(answer.candidateByteLength??0)+' 字节；SHA-256 '+(answer.candidateSha256??'')+
      '）。人工恢复原始版本：'+(answer.recoveryExportFileName??'')+
       '。独立备份：'+(answer.backupFileName??'')+
      '。已保存恢复检查点（未经运行时验证）：'+(answer.checkpointFileName??'')+
      '。检查点只可供后续原生只读复核，不授权自动应用或回滚。'+
      ' 原始脚本未被本程序改写；仍需用户自行在真实 Tampermonkey 中审阅、安装、运行并验证业务。'
    :'人工导出未完成：'+(answer.code??'UNKNOWN')+
      '。未取得可用的候选导出回执；可能存在独立暂存文件，须检查所选文件夹。';
  if(answer.code==='BROWSER_NOT_RUNNING'||answer.code==='SESSION_REVOKED')
   browserConnected=false;
 }finally{manualExportBusy=false;browserControls();}
}));
scenarioCancelButton?.addEventListener('click',()=>{
 if(!scenarioInspectionBusy&&!manualExportBusy)return;
 if(typeof importedDomBusy!=='undefined'&&importedDomBusy){
  importedDomGeneration++;
  if(importedDomResult)importedDomResult.textContent=
   '已请求取消批量 DOM 观察；当前进行中的页面读取正在撤销，未完成项保持 UNKNOWN。';
 }
 // Native cancellation remains scoped to the original request. Retire
 // earlier inspection/export presentation immediately, so late success
 // cannot repaint a cancellation receipt or imply renewed authority.
 if(scenarioInspectionBusy)
  cancelledScenarioObservationGeneration=activeScenarioObservationGeneration;
 const requestGeneration=++scenarioInspectionGeneration;
 const requestScenarioId=scenarioInspectId?.value??'';
 const isCurrentCancel=()=>requestGeneration===scenarioInspectionGeneration&&
  scenarioInspectId?.value===requestScenarioId;
 scenarioCancelButton.disabled=true;
 void window.healer.cancelScenarioInspection().then(result=>{
  if(!isCurrentCancel())return;
  if(scenarioStatus)scenarioStatus.textContent=result.ok
   ?'已请求取消只读检查／人工导出写入前流程；打开过的标签页不用于业务验收。'
   :result.code==='EXPORT_WRITE_ALREADY_STARTED'
     ?'已开始创建备份／人工候选文件，无法通过此按钮撤销。请核对最终结果和输出目录。'
     :'取消请求未完成：'+(result.code??'UNKNOWN');
 }).catch(()=>{
  if(!isCurrentCancel())return;
  if(scenarioStatus)scenarioStatus.textContent='取消检查失败，需核实运行状态。';
 });
});
chooseChromeButton?.addEventListener('click',()=>void browserAction(async()=>{
 const result=await window.healer.chooseChrome();
 if(result.ok){
  chromeSelected=true;
  setBrowserStatus('已通过系统窗口选择 Chrome；尚未启动或验证。');
 }else setBrowserStatus('Chrome 选择未完成：'+(result.code??'UNKNOWN'));
}));
connectExistingButton?.addEventListener('click',()=>void browserAction(async()=>{
 const port=selectedCdpPort();
 if(port===null){
  setBrowserStatus('CDP 端口必须是 1024 至 65535 的整数。');return;
 }
 existingConnectionBusy=true;browserControls();
 setBrowserStatus('正在核对所选 Chrome 与 Data，并等待 Chrome 的原生授权提示。请在 Chrome 中确认本次连接。');
 try{
  const result=await window.healer.connectExistingChrome(port);
  existingChromeConnected=result.ok&&result.status==='AUTHORIZED_EXISTING_CDP_BROWSER_VERIFIED';
  setBrowserStatus(existingChromeConnected
    ?'已获授权连接正在运行的 Chrome（'+(result.chromeVersion??'unknown')+'）。断开本软件不会关闭浏览器；目前只开放 Tampermonkey 只读探测，不代表脚本或业务已恢复。'
    :'连接正在运行的 Chrome 未通过：'+(result.code??'UNKNOWN'));
 }catch{
  existingChromeConnected=false;
  setBrowserStatus('连接请求受阻；请确认 Chrome 正在运行、已启用远程调试并允许本次连接。');
 }finally{existingConnectionBusy=false;browserControls();}
}));
disconnectExistingButton?.addEventListener('click',()=>{
 if(existingDisconnectBusy||(!existingChromeConnected&&!existingConnectionBusy))return;
 existingDisconnectBusy=true;browserControls();
 setBrowserStatus('正在断开本软件与 Chrome 的连接；浏览器会继续运行。');
 void window.healer.disconnectExistingChrome().then(result=>{
  if(result.ok&&result.status==='EXISTING_BROWSER_DISCONNECTED'){
   existingChromeConnected=false;
   setBrowserStatus('已断开本软件与 Chrome 的连接；Chrome 和现有 Data 均保持原状。');
  }else setBrowserStatus('断开连接状态未确认：'+(result.code??'UNKNOWN')+'。Chrome 仍由你控制。');
 }).catch(()=>setBrowserStatus('断开请求受阻；请在 Chrome 中检查浏览器是否仍正常运行。'))
  .finally(()=>{existingDisconnectBusy=false;browserControls();});
});
chooseProfileButton?.addEventListener('click',()=>void browserAction(async()=>{
 const result=await window.healer.chooseProfile();
 if(result.ok){
  profileSelected=true;
  setBrowserStatus('已通过系统窗口选择现有 Data / Profile；尚未连接或验证。');
 }else setBrowserStatus('Profile 选择未完成：'+(result.code??'UNKNOWN'));
}));
createProfileButton?.addEventListener('click',()=>void browserAction(async()=>{
 setBrowserStatus('通过系统窗口选择新 Profile 的父目录并确认授权；绝不覆盖已有目录。');
 const result=await window.healer.createProfile();
 if(result.ok){
  profileSelected=true;
  setBrowserStatus('已创建独立空 Profile；启动 Chrome 仍需要单独确认。');
 }else setBrowserStatus('新 Profile 未创建：'+(result.code??'UNKNOWN'));
}));
launchButton?.addEventListener('click',()=>void browserAction(async()=>{
 const port=selectedCdpPort();
 if(port===null){
  setBrowserStatus('CDP 端口必须是 1024 至 65535 的整数。');return;
 }
 setBrowserStatus('检查独立 Chrome 配置与进程归属中；请在系统确认窗口授权。');
 const requestGeneration=browserSessionGeneration;
 const result=await window.healer.startBrowser(port);
 // A stop requested during native launch invalidates this renderer receipt;
 // the privileged main process remains the authority on actual ownership.
 if(requestGeneration!==browserSessionGeneration)return;
 browserConnected=result.ok&&result.status==='OWNED_CDP_BROWSER_VERIFIED';
 setBrowserStatus(browserConnected
   ? '已确认本程序启动的 Chrome CDP 连接（'+(result.chromeVersion??'unknown')+
     '）；Tampermonkey、脚本注入和业务结果仍未验证。'
   : '独立 Chrome 启动未通过：'+(result.code??'UNKNOWN'));
}));
managerStoreButton?.addEventListener('click',()=>void browserAction(async()=>{
 // A native Chrome stop increments this lifecycle token before awaiting IPC.
 // A late Store result (or rejection) belongs to the revoked session and
 // must not overwrite the newer stop/disconnect status.
 if(!browserConnected)return;
 const requestGeneration=browserSessionGeneration;
 try{
  const result=await window.healer.openTampermonkeyStore();
  if(requestGeneration!==browserSessionGeneration||!browserConnected)return;
  setBrowserStatus(result.ok&&result.status==='OFFICIAL_STORE_TAB_OPENED_UNVERIFIED'
    ?'已在本程序启动的独立 Chrome 中打开官方安装页；请在 Chrome 里自行确认安装与权限。扩展身份、GM 和业务结果仍未验证。'
    :'官方安装页未打开：'+(result.code??'UNKNOWN')+'；未安装或修改扩展。');
 }catch{
  if(requestGeneration!==browserSessionGeneration||!browserConnected)return;
  setBrowserStatus('官方安装页请求受阻；没有证据证明页面已打开或扩展已安装。');
 }
}));
inspectButton?.addEventListener('click',()=>void browserAction(async()=>{
 // Only the browser session that initiated a read-only inspection may display
 // its receipt. Stop can revoke that session while CDP/IPC is still pending.
 if(!browserConnected&&!existingChromeConnected)return;
 const requestGeneration=browserSessionGeneration;
 try{
  const result=await window.healer.inspectTampermonkey();
  if(requestGeneration!==browserSessionGeneration||
     (!browserConnected&&!existingChromeConnected)||stopInProgress)return;
  if(result.ok&&result.status==='INSTALLED_METADATA_HINT_ONLY'){
   const enabled=result.enabled==='ENABLED'?'已启用':
     result.enabled==='DISABLED'?'已停用':'无法确认';
   const userScripts=result.allowUserScripts==='ENABLED'?'已开启':
     result.allowUserScripts==='DISABLED'?'未开启':
     result.allowUserScripts==='NOT_APPLICABLE'?'不适用':'无法确认';
   const installationSource=result.installationSource==='FROM_STORE'?'应用商店':
     result.installationSource==='UNPACKED'?'未打包扩展':
     result.installationSource==='THIRD_PARTY'?'第三方': '无法确认';
   const nextStep=result.enabled==='DISABLED'?'请在 chrome://extensions 手动启用扩展。 ':
     result.allowUserScripts==='DISABLED'?'请在 Tampermonkey 详情页手动开启 Allow User Scripts。 ':'';
   setBrowserStatus('独立 Chrome 已检测到 Tampermonkey，版本 '+(result.version??'未知')+
     '；扩展状态：'+enabled+'；Chrome 报告的安装来源：'+installationSource+
     '；Allow User Scripts：'+userScripts+'。'+nextStep+
     '此检查仅记录 Chrome 管理页面的元数据。安装来源证明、脚本安装和注入、GM API 与业务恢复仍待验证。');
  }
  else if(result.ok&&result.status==='NOT_INSTALLED')
   setBrowserStatus('独立 Chrome 的扩展管理页未找到官方 Tampermonkey ID。可点击「打开官方安装页」，在 Chrome 原生确认后安装，再重新检查；程序没有自动安装或修改权限。');
  else if(result.ok&&result.status==='RUNTIME_TARGET_HINT_ONLY')
   setBrowserStatus('已连接的 Chrome：发现 '+result.matchedRuntimeTargets+
     ' 个疑似 Tampermonkey 运行目标；扩展真实性、版本、脚本安装、GM API 与业务执行均未验证。');
  else if(result.code==='BROWSER_NOT_RUNNING'){
   if(existingChromeConnected){
    existingChromeConnected=false;
    setBrowserStatus('Chrome 连接已失效；浏览器可能已退出或撤销授权。');
   }else{
    clearGmDisplay('独立 Chrome 已退出；本机测试会话无法继续。');
    browserConnected=false;
    setBrowserStatus('独立 Chrome 已退出，无法执行只读探测。');
   }
  }else if(result.code==='RUNTIME_NOT_OBSERVED'){
   // An idle extension background may have no CDP target. Absence is
   // UNKNOWN, never evidence that Tampermonkey is uninstalled or disabled.
   // Only app-owned Chrome may use the existing native-consented Store action.
   setBrowserStatus(browserConnected
     ? '独立 Chrome 未观察到 Tampermonkey 活动后台目标；无法判断是否已安装，后台可能休眠。请先在 Chrome 扩展管理中核对；若尚未安装，可点击「打开官方安装页」，安装与权限须在 Chrome 另行确认，再重新只读探测。此结果不证明 GM 或脚本业务执行。'
     : '已连接的 Chrome 未观察到 Tampermonkey 活动后台目标；无法判断是否已安装，后台可能休眠。请先在该 Chrome 扩展管理中核对；如需本程序的官方安装页，请另行启动由本程序管理的独立 Chrome 并确认。此结果不证明 GM 或脚本业务执行。');
  }else setBrowserStatus('Tampermonkey 只读探测未通过：'+(result.code??'UNKNOWN')+'。安装状态与版本未确认。');
 }catch{
  // A late rejected IPC must not fall into browserAction's generic catch,
  // which would overwrite the newer Chrome stop acknowledgement.
  if(requestGeneration!==browserSessionGeneration||
     (!browserConnected&&!existingChromeConnected)||stopInProgress)return;
  setBrowserStatus('Tampermonkey 只读探测受阻；没有取得有效管理器证据。');
 }
}));
// Stop is intentionally NOT gated by browserAction's busy mutex. It must
// abort a pending 20-second Chrome handshake or native-consent interaction,
// and can stop only the exact child tracked by the privileged main process.
stopButton?.addEventListener('click',()=>{
 if(stopInProgress||(!browserBusy&&!browserConnected&&!(typeof chromeSelected!=='undefined'&&chromeSelected)))return;
 // Browser shutdown must revoke a pending scheduled recheck immediately.
 // A failed native stop never grants permission for another inspection.
 if(recheckRunning){
  revokeBoundedRechecks();
  if(scenarioRecheckStatus)scenarioRecheckStatus.textContent=
   '已请求停止浏览器；复检计划已取消，不再自动启动下一轮。';
 }
 // A pending fixture start cannot repaint links after browser shutdown.
 gmProbeGeneration++;
 // Invalidate any pre-stop launch reply before waiting on native shutdown.
 browserSessionGeneration++;
 // An already authorized optional AI request may finish after native stop.
 // Retire its renderer presentation now; this never revokes native consent.
 aiReviewGeneration++;
 if(aiReviewResult)aiReviewResult.textContent=
  '已请求停止独立 Chrome；先前的 AI 文字建议已隐藏，停止状态仍待系统确认。';
 stopInProgress=true;browserControls();
 void window.healer.stopBrowser().then(result=>{
  if(result.ok||result.code==='BROWSER_NOT_RUNNING'||
     result.code==='GRACEFUL_CLOSE_FAILED'){
   browserConnected=false;
   if(typeof existingChromeConnected!=='undefined')existingChromeConnected=false;
   clearGmDisplay('浏览器控制会话已结束；本机测试会话也已撤销。如曾安装临时脚本，请自行从 Tampermonkey 删除。');
  }
  if(result.ok&&result.status==='OWNED_BROWSER_GRACEFUL_CLOSE_REQUESTED')
   setBrowserStatus('已通过经过身份复核的 Chrome CDP 请求正常关闭本程序启动的独立 Chrome。');
  else if(result.ok&&result.status==='EXISTING_BROWSER_DISCONNECTED')
   setBrowserStatus('已断开本软件与原本正在运行的 Chrome；浏览器与 Data 保持原状。');
  else if(result.ok&&result.status==='PENDING_BROWSER_OPERATION_CANCELLED')
   setBrowserStatus('已取消尚未完成的浏览器启动或连接操作。');
  else if(result.code==='GRACEFUL_CLOSE_FAILED')
   setBrowserStatus('未能确认 Chrome 正常关闭；本软件已撤销控制，不会强制结束进程。请手动关闭该独立 Chrome。');
  else setBrowserStatus(result.ok?'浏览器控制操作已完成。':
    '停止操作：'+(result.code??'UNKNOWN'));
 }).catch(()=>{
  setBrowserStatus('停止操作受阻；仍需确认独立 Chrome 状态。');
 }).finally(()=>{stopInProgress=false;browserControls();});
});

gmStartButton?.addEventListener('click',()=>void browserAction(async()=>{
 const runAt=gmRunAtSelect?.value;
 if(runAt!=='document-start'&&runAt!=='document-body'&&
    runAt!=='document-end'&&runAt!=='document-idle'){
  if(gmResult)gmResult.textContent='注入时机无效；本机测试未启动。';
  return;
 }
 const requestGeneration=++gmProbeGeneration;
 gmProbeStarting=true;browserControls();
 let result:Awaited<ReturnType<typeof window.healer.startGmProbe>>;
 try{result=await window.healer.startGmProbe(runAt);}
 finally{gmProbeStarting=false;browserControls();}
 // Stop may settle before the original native start reply is delivered.
 // Never resurrect a revoked fixture or display temporary URLs in that case.
 if(requestGeneration!==gmProbeGeneration)return;
 if(!result.ok||result.status!=='MANUAL_FIXTURE_READY_ONLY'||
    !result.installUrl||!result.brokenUrl||!result.fixedUrl||
    !result.expiresAt){
  if(gmResult)gmResult.textContent='临时 GM 测试未启动：'+(result.code??'UNKNOWN');
  return;
 }
 gmProbeActive=true;
 // Only visible in the trusted local renderer, never written to logs.
 if(gmLinks)gmLinks.textContent='在独立 Tampermonkey 中手动从 URL 导入：'+
   result.installUrl+' ｜ 失败测试页：'+result.brokenUrl+
   ' ｜ 预设修正测试页：'+result.fixedUrl;
 if(gmResult)gmResult.textContent='测试服务已开启（'+(result.runAt??runAt)+
   '），至 '+new Date(result.expiresAt).toLocaleTimeString()+
   ' 到期；先安装临时脚本，再分别通过按钮打开并只读检查 broken / fixed。'+
   '扩展运行目标仅是提示，测试结果不是 GM 或业务恢复证明。';
}));
gmStatusButton?.addEventListener('click',()=>void browserAction(async()=>{
 // A user may stop the fixture while this status request is pending.
 // Its earlier unverified report must not repaint the stopped session.
 const requestGeneration=gmProbeGeneration;
 const result=await window.healer.gmProbeStatus();
 if(requestGeneration!==gmProbeGeneration||!gmProbeActive)return;
 if(!result.ok){
  // A failed status lookup is not proof that a native fixture ended. Keep
  // the active session and its stop/cleanup control unless native explicitly
  // reports expiration or revocation. Never promote an error to GM evidence.
  if(retireGmIfNativeSessionGone(result.code))return;
  if(gmResult)gmResult.textContent='读取本机测试回执受阻：'+(result.code??'UNKNOWN')+
    '。原有测试服务可能仍在运行；可重试查看或主动关闭。未取得新的 GM 或业务验证。';
  return;
 }
 // Preserve three states: a missing self-report is not a negative receipt.
 const selfReported=(value:boolean|null|undefined)=>
  value===true?'是':value===false?'否':'未报告';
 const renderModeReport=(mode:'broken'|'fixed')=>{
   const report=mode==='broken'?result.brokenReport:result.fixedReport;
   if(!report)return mode+'：状态无法确认';
   if(report.reportStatus==='NOT_REPORTED')return mode+'：尚无自报回执';
   if(report.reportStatus==='REJECTED_REPORT')return mode+'：自报回执无效，已拒绝';
   const flag=(v:boolean|null)=>v===true?'自报匹配':v===false?'自报未匹配':'未报告';
   return mode+'：默认值 '+flag(report.reportedGmDefaultMatched)+
     '、存储读回 '+flag(report.reportedGmStorageRoundtripMatched)+
     '、页面动作 '+flag(report.reportedBusinessAction);
  };
  if(gmResult)gmResult.textContent=renderModeReport('broken')+'；'+
    renderModeReport('fixed')+'。报告模式数：'+(result.observedModes??0)+
   '；自报 GM 默认值匹配：'+selfReported(result.reportedGmDefaultMatched)+
   '；自报 GM 存储写入读回：'+selfReported(result.reportedGmStorageRoundtripMatched)+
   '；自报 broken 失败：'+selfReported(result.reportedBrokenFailed)+
   '；自报 fixed 动作：'+selfReported(result.reportedFixedRecovered)+
   '；独立 DOM 对照：'+(result.consistencyStatus??'UNKNOWN')+
   '（已比较 '+(result.comparedModes??0)+' 组；broken 动作 '+
   (result.brokenDomAction??'未观察')+'、fixed 动作 '+
   (result.fixedDomAction??'未观察')+'）。仅限未经认证的夹具对照，不证明真实 GM 或业务恢复。';
}));
gmReportButton?.addEventListener('click',()=>void browserAction(async()=>{
 const requestGeneration=gmProbeGeneration;
 const result=await window.healer.saveGmReport();
 if(requestGeneration!==gmProbeGeneration||!gmProbeActive)return;
 if(!result.ok&&retireGmIfNativeSessionGone(result.code))return;
 if(gmResult)gmResult.textContent=result.ok&&result.status==='UNVERIFIED_REPORT_SAVED_ONLY'
  ?'已另存未经认证的本机诊断摘要：'+result.fileName+
   '（SHA-256 '+result.sha256+'，'+result.byteLength+' bytes）。'+
   '仍须真实 Tampermonkey/GM/业务专项验收。'
  :'本机报告未保存：'+(result.code??'UNKNOWN')+'。已有文件不会被覆盖。';
}));
for(const mode of ['broken','fixed'] as const){
 gmVisitButtons[mode]?.addEventListener('click',()=>void browserAction(async()=>{
  const requestGeneration=gmProbeGeneration;
  const result=await window.healer.visitGmFixture(mode);
  if(requestGeneration!==gmProbeGeneration||!gmProbeActive)return;
  if(!result.ok&&retireGmIfNativeSessionGone(result.code))return;
  if(gmResult)gmResult.textContent=result.ok
   ?mode+' 专用测试页已在本程序拥有的 Chrome 打开；脚本执行未验证。'
   :'测试页未打开：'+(result.code??'UNKNOWN');
 }));
 gmObserveButtons[mode]?.addEventListener('click',()=>void browserAction(async()=>{
  const requestGeneration=gmProbeGeneration;
  const result=await window.healer.observeGmFixture(mode);
  if(requestGeneration!==gmProbeGeneration||!gmProbeActive)return;
  if(!result.ok&&retireGmIfNativeSessionGone(result.code))return;
  if(gmResult)gmResult.textContent=result.ok
   ?mode+' 只读 DOM 动作数：'+result.actionCount+
      '；符合人工预设：'+Boolean(result.fixtureDomMatchesExpected)+
      '。这不是管理器或 GM API 验证。'
   :'只读 DOM 对照失败：'+(result.code??'UNKNOWN');
 }));
}
// Do not hold browserAction's busy lock when stopping; native stop cancels
// pending visit/DOM checks and the short-lived loopback fixture.
gmStopButton?.addEventListener('click',()=>{
 if(gmStopInProgress||(!gmProbeActive&&!gmProbeStarting))return;
 gmProbeGeneration++;
 gmStopInProgress=true;browserControls();
 void window.healer.stopGmProbe().then(result=>{
  if(result.ok||result.status==='NO_ACTIVE_FIXTURE'){
   clearGmDisplay(result.ok
    ?'本机测试服务已请求关闭；请自行删除独立 Tampermonkey 中的临时脚本。'
    :'没有活动的本机测试服务。');
  }else if(gmResult)gmResult.textContent=
   '关闭请求未获确认；本机测试状态无法确认，请重新检查。';
 }).catch(()=>{
  if(gmResult)gmResult.textContent='关闭请求受阻；本机测试状态无法确认。';
 }).finally(()=>{gmStopInProgress=false;browserControls();});
});
browserControls();

const aiDiscoveryButton=document.getElementById('ai-model-discover') as HTMLButtonElement|null;
const aiDiscoveryResult=document.getElementById('ai-model-discovery-result');
let aiDiscoveryPending=false;
aiDiscoveryButton?.addEventListener('click',()=>{
  if(aiDiscoveryPending)return;
  aiDiscoveryPending=true;
  aiDiscoveryButton.disabled=true;
  if(aiDiscoveryResult)aiDiscoveryResult.textContent='正在等待本机文件选择与系统权限确认；未授权不会发起请求。';
  void window.healer.discoverNativeAiModels().then(result=>{
    if(!aiDiscoveryResult)return;
    if(!result.ok){
      aiDiscoveryResult.textContent='未完成模型列表查询：'+(result.code??'UNKNOWN')+
        '。未授权时不联网；不会安装或修改任何用户脚本。';
      return;
    }
    const models=(result.models??[]).slice(0,15).join('、');
    aiDiscoveryResult.textContent=result.status==='MANUAL_MODEL_FALLBACK'
      ?'该服务不提供 /models 列表，允许已配置模型名称作人工后续选择；尚未请求建议或安装脚本。'
      :'已获取模型标识 '+(result.models?.length??0)+' 项：'+(models||'（空列表）')+
        ((result.models?.length??0)>15?'……':'')+
        '。这只是未经验证的服务模型列表，不代表脚本修复或安全授权。';
  }).catch(()=>{
    if(aiDiscoveryResult)aiDiscoveryResult.textContent='模型发现受阻：DISCOVERY_FAILED。无脚本修改。';
  }).finally(()=>{
    aiDiscoveryPending=false;
    aiDiscoveryButton.disabled=false;
  });
});


aiReviewButton?.addEventListener('click',()=>{
  if(aiReviewPending||browserBusy||stopInProgress||scenarioInspectionBusy)return;
  // Read-only observations from a past Chrome session are not a live action.
  // Native still independently checks manager/session authority before any call.
  if(!browserConnected){
    if(aiReviewResult)aiReviewResult.textContent=
      '独立 Chrome 尚未连接；请先启动浏览器并完成当前场景的只读检查。';
    return;
  }
  // Native still independently checks the selected scenario's observation.
  const id=scenarioInspectId?.value??'';
  if(!id||!observedScenarioIds.has(id)){
    if(aiReviewResult)aiReviewResult.textContent='尚未选择已登记的只读场景。先完成本机只读场景检查。';
    return;
  }
  const requestGeneration=++aiReviewGeneration;
  const isCurrentAiReview=()=>requestGeneration===aiReviewGeneration&&
    scenarioInspectId?.value===id;
  aiReviewPending=true;
  aiReviewButton.disabled=true;
  if(aiReviewResult)aiReviewResult.textContent='请选择本地 AI 配置并在原生窗口确认具体外发字段；未同意不联网。';
  void window.healer.requestNativeAiReview(id).then(result=>{
    if(!isCurrentAiReview()||!aiReviewResult)return;
    if(!result.ok){
      aiReviewResult.textContent='本次 AI 文字建议未取得：'+(result.code??'UNKNOWN')+
        '。不会修改或安装任何脚本。';
      return;
    }
    // Never use innerHTML: returned provider strings are untrusted.
    aiReviewResult.textContent='未经验证的 AI 文字建议（'+(result.model??'未指定模型')+'）：'+
      (result.candidateText??'')+
      '。仅供人工复核，未验证 Tampermonkey 或业务功能；不具备脚本写入权限。';
  }).catch(()=>{
    if(isCurrentAiReview()&&aiReviewResult)
      aiReviewResult.textContent='本次 AI 请求受阻，未产生任何可信修复结果。';
  }).finally(()=>{aiReviewPending=false;browserControls();});
});
// Selection changes retire only renderer presentation, not the native call.
// Already authorized work may finish; its delayed text must not cross views.
scenarioInspectId?.addEventListener('change',()=>{
  aiReviewGeneration++;
  if(aiReviewResult)aiReviewResult.textContent='已切换场景；先前的 AI 文字建议已隐藏。'+
    (aiReviewPending
      ?'原请求可能仍在执行，完成后请为当前场景单独授权。'
      :'如需本场景建议，请单独授权。');
});

/** Keep each workspace mounted so pending operations and form values survive tab changes.
 * Navigation stays in the document because IPC verifies the exact file URL.
 */
const workspaceTabs = Array.from(
  document.querySelectorAll<HTMLButtonElement>('.workspace-tabs [role="tab"]')
).flatMap(button => {
  const panel = document.getElementById(button.dataset.workspaceTarget ?? '');
  return panel ? [{ button, panel }] : [];
});
const workspaceTablist = document.querySelector<HTMLElement>('.workspace-tabs');
const workspaceContent = document.querySelector<HTMLElement>('.workspace-content');
const skipWorkspaces = document.getElementById('skip-workspaces');
const scenarioContext = document.getElementById('scenario-context');
let selectedWorkspace = 0;

function selectWorkspace(index: number, focus: 'tab' | 'panel' | 'none'): void {
  const selected = workspaceTabs[index];
  if (!selected) return;
  const changed = index !== selectedWorkspace;
  selectedWorkspace = index;
  const contextSlot = selected.panel.querySelector('[data-scenario-context-slot]');
  const statusSlot = selected.panel.querySelector('[data-scenario-status-slot]');
  if (scenarioContext && contextSlot && scenarioContext.parentElement !== contextSlot) {
    contextSlot.append(scenarioContext);
  }
  if (scenarioStatus && statusSlot && scenarioStatus.parentElement !== statusSlot) {
    statusSlot.append(scenarioStatus);
  }
  workspaceTabs.forEach(({ button, panel }, position) => {
    const active = position === index;
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
    panel.hidden = !active;
  });
  skipWorkspaces?.setAttribute('aria-controls', selected.panel.id);
  if (changed && workspaceContent) workspaceContent.scrollTop = 0;
  if (focus === 'tab') selected.button.focus({ preventScroll: true });
  if (focus === 'panel') selected.panel.focus({ preventScroll: true });
  if (focus !== 'none' && workspaceTablist?.getAttribute('aria-orientation') === 'horizontal') {
    selected.button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}

function updateWorkspaceOrientation(): void {
  workspaceTablist?.setAttribute('aria-orientation', window.innerWidth > 760 ? 'vertical' : 'horizontal');
}

workspaceTabs.forEach(({ button }, index) => {
  button.addEventListener('click', () => selectWorkspace(index, 'tab'));
  button.addEventListener('keydown', event => {
    const horizontal = workspaceTablist?.getAttribute('aria-orientation') === 'horizontal';
    const previous = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const next = horizontal ? 'ArrowRight' : 'ArrowDown';
    const count = workspaceTabs.length;
    let target: number;
    switch (event.key) {
      case previous: target = (index + count - 1) % count; break;
      case next: target = (index + 1) % count; break;
      case 'Home': target = 0; break;
      case 'End': target = count - 1; break;
      default: return;
    }
    event.preventDefault();
    selectWorkspace(target, 'tab');
  });
});
skipWorkspaces?.addEventListener('click', () => selectWorkspace(selectedWorkspace, 'panel'));
document.querySelectorAll<HTMLButtonElement>('[data-open-workspace]').forEach(button => {
  button.addEventListener('click', () => {
    const index = workspaceTabs.findIndex(({ panel }) => panel.id === button.dataset.openWorkspace);
    selectWorkspace(index, 'panel');
  });
});
if (workspaceTablist) {
  window.addEventListener('resize', updateWorkspaceOrientation);
  updateWorkspaceOrientation();
  selectWorkspace(0, 'none');
}

function importedDomBlockReason(code:string|undefined):string{
 const reasons:Record<string,string>={
  INVALID_TARGET_URL:'目标网址格式不安全或无法确认',
  NO_LITERAL_SELECTORS:'没有可用的字面 querySelector AST 证据',
  UNSUPPORTED_MATCH_RULES:'脚本含暂不支持的 @include、@exclude 或未知元数据',
  NO_MATCH_METADATA:'脚本没有可核对的 @match',
  TARGET_NOT_MATCHED:'该脚本的精确来源规则不覆盖目标网址',
  SELECTOR_LIMIT_EXCEEDED:'选择器数量超过本轮只读观测上限',
  BUSINESS_AND_MANAGER_ACCEPTANCE_REQUIRED:'业务、登录状态和管理器运行仍未知',
  BROWSER_NOT_RUNNING:'请先启动本程序管理的独立 Chrome',
  OBSERVATION_BUSY:'另一个诊断任务正在运行，本批尚未开始',
  NOT_AUTHORIZED:'未获系统授权，本批没有访问目标网页',
  CDP_FAILED:'CDP 通信失败；本项最多尝试两次后仍未取得可靠证据',
  TIME_BUDGET_EXHAUSTED:'本轮达到 120 秒上限，未观测项目保持未知',
  CANCELLED:'本次观测已取消',
  OBSERVATION_FAILED:'只读 DOM 观测失败，没有生成验证结论'
 };
 return code?reasons[code]??'状态未知：'+code:'状态未知';
}
function importedDomCandidateReason(code:string|undefined):string{
 const reasons:Record<string,string>={
  SOURCE_UNAVAILABLE:'主进程没有可用的严格 UTF-8 源码',
  BATCH_PREVIEW_LIMIT:'本批候选预览达到 16 项上限',
  PREVIEW_NOT_ATTEMPTED:'本项未尝试生成候选预览',
  PREVIEW_FAILED:'候选生成失败；已完成的只读 DOM 观察结果仍保留，原始脚本未修改',
  BATCH_CANCELLED:'本批已取消，候选导出权限已撤销；请重新导入并观测',
  INVALID_INPUT:'候选输入无效',NOT_AUTHORIZED:'缺少原生授权',
  SOURCE_IDENTITY_MISMATCH:'源码身份与导入哈希不一致',
  SOURCE_TOO_LARGE:'源码超过 256 KiB 限制',
  INVALID_UTF8_SOURCE:'源码不是无 BOM 的严格 UTF-8',
  UNSUPPORTED_AST:'AST 结构不受支持',
  AMBIGUOUS_SELECTOR_SET:'选择器数量或关系不明确',
  NO_UNIQUE_SELECTOR_FAILURE:'没有唯一失效选择器',
  DOM_EVIDENCE_UNSTABLE:'重复 DOM 观测不稳定',
  DOM_COVERAGE_INCOMPLETE:'iframe 或 Shadow DOM 覆盖不完整',
  CANDIDATE_RULES_REJECTED:'现有候选规则拒绝该修复',
  SUMMARY_LIMIT_EXCEEDED:'候选差异摘要超过显示上限'
 };
 return code?reasons[code]??'未生成候选：'+code:'未生成候选';
}
function importedDomCandidateExportReason(code:string|undefined):string{
 const reasons:Record<string,string>={
  CANCELLED:'已取消；尚未收到文件导出回执。',
  EXPORT_BUSY:'另一个系统原生操作仍在进行，请稍后再试。',
  CANDIDATE_UNAVAILABLE:'候选预览已失效或已使用，不能继续导出。',
  CANDIDATE_EXPIRED:'候选预览已过期，不能继续导出。',
  SOURCE_IDENTITY_MISMATCH:'重新选择的文件名或 SHA-256 与预览不符；没有开始导出。',
  INVALID_IMPORT:'所选脚本未通过重新读取验证；没有生成成功回执。',
  UNSUPPORTED_ENCODING:'所选脚本编码不符合此候选导出路径。',
  INVALID_NATIVE_OPTIONS:'备份或导出目录无法使用。',
  BACKUP_DIRECTORY_INVALID:'备份目录无法安全核验。',
  CANDIDATE_IDENTITY_MISMATCH:'重新计算的候选与预览不一致。',
  DOM_CANDIDATE_BLOCKED:'候选复核条件已不再满足。',
  EXPORT_FAILED:'文件导出未完成。'
 };
 return code?reasons[code]??'文件导出未完成。':'文件导出未完成。';
}
importedDomTarget?.addEventListener('input',()=>{
 const currentTarget=importedDomTarget?.value.trim()??'';
 const previousTarget=importedDomActiveTarget??importedDomDisplayedTarget;
 if(previousTarget!==null&&currentTarget!==previousTarget){
  importedDomGeneration++;
  importedDomActiveTarget=null;
  importedDomDisplayedTarget=null;
  importedDomItems?.replaceChildren();
  if(importedDomResult)importedDomResult.textContent=
   '目标网址已更改；上一轮只读结果和候选操作已撤下，请重新运行。';
 }
 updateImportedDomControls();
});
importedDomCancelButton?.addEventListener('click',()=>{
 if(!importedDomBusy||importedDomCancelRequested)return;
 importedDomCancelRequested=true;
 browserControls();
 if(importedDomResult)importedDomResult.textContent=
  '已请求取消本轮只读 DOM 观察；正在等待主进程确认，尚不能视为已经取消。';
 void window.healer.cancelScenarioInspection().then(result=>{
  if(!importedDomBusy)return;
  if(!result.ok){
   if(importedDomResult)importedDomResult.textContent=
    '本轮 DOM 观察取消请求未确认：'+(result.code??'UNKNOWN')+
    '。请等待原生检查结束；不会因此自动修复脚本。';
  }
 }).catch(()=>{
  if(importedDomBusy&&importedDomResult)importedDomResult.textContent=
   '没有可靠取消回执；请等待本轮检查完成，原始脚本不会被覆盖。';
 });
});
importedDomRunButton?.addEventListener('click',()=>{
 if(importedDomBusy||scenarioInspectionBusy||importedDomCandidateExportBusy)return;
 importedDomCancelRequested=false;
 const targetUrl=importedDomTarget?.value.trim()??'';
 const requestId=++importedDomRequestId;
 const generation=++importedDomGeneration;
 importedDomActiveTarget=targetUrl;
 importedDomDisplayedTarget=null;
 importedDomBusy=true;
 scenarioInspectionBusy=true;
 browserControls();
 importedDomItems?.replaceChildren();
 if(importedDomResult)importedDomResult.textContent=
  '等待系统原生确认；脚本不会执行，本次只读取声明的页面选择器数量。';
 // Poll advisory, main-owned counters only while this generation is current.
 let importedDomFinalDelivered=false;
 let progressRequestInFlight=false;
 const importedDomProgressTimer=setInterval(()=>{
  if(progressRequestInFlight||generation!==importedDomGeneration||
     !importedDomBusy||importedDomCancelRequested)return;
  progressRequestInFlight=true;
  void window.healer.getImportedDomProgress().then(progress=>{
   if(importedDomFinalDelivered||generation!==importedDomGeneration||!importedDomBusy||
      importedDomCancelRequested||!progress.active||!importedDomResult)return;
   if(progress.phase==='AWAITING_CONSENT'){
    importedDomResult.textContent='等待系统原生确认；尚未访问网页或执行脚本。';
   }else if(progress.phase==='OPENING_TARGET'){
    importedDomResult.textContent='正在打开已授权目标网页；仅准备只读 DOM 观测。';
   }else if(progress.phase==='RETIRING_WORKERS'){
    importedDomResult.textContent='正在等待上一次只读浏览器检查完全结束；暂不能开始另一批诊断。';
   }else if(progress.phase==='OBSERVING'&&
     typeof progress.processed==='number'&&typeof progress.total==='number'&&
     typeof progress.currentIndex==='number'&&typeof progress.attempts==='number'&&
     Number.isSafeInteger(progress.processed)&&Number.isSafeInteger(progress.total)&&
     Number.isSafeInteger(progress.currentIndex)&&Number.isSafeInteger(progress.attempts)&&
     progress.total>0&&progress.processed>=0&&progress.processed<=progress.total&&
     progress.currentIndex>=0&&progress.currentIndex<=progress.total&&
     progress.attempts>=0&&progress.attempts<=2){
    importedDomResult.textContent='逐脚本只读 DOM 检查：已结束 '+
     progress.processed+' / '+progress.total+' 项'+
     (progress.currentIndex>0?'；当前第 '+progress.currentIndex+
       ' 项（第 '+progress.attempts+' 次尝试）':'')+
     '。结果仍是未验证信号，不会自动修改原脚本。';
   }
  }).catch(()=>{/* Polling cannot affect the final diagnosis. */})
   .finally(()=>{progressRequestInFlight=false;});
 },600);
 void window.healer.diagnoseImportedBatch(targetUrl).then(result=>{
  importedDomFinalDelivered=true;
  if(generation!==importedDomGeneration)return;
  importedDomActiveTarget=null;
  importedDomDisplayedTarget=targetUrl;
  if(!result.ok){
   if(result.code==='BROWSER_NOT_RUNNING')browserConnected=false;
   // A stopped batch can still contain completed read-only observations.
   // Preserve each attempt and signal without implying a valid final
   // batch, verified script, business acceptance, or export permission.
   const blockedItems=Array.isArray(result.items)?result.items.slice(0,1000):[];
   const observedBeforeStop=blockedItems.filter(item=>item.domStatus==='LIMITED_DOM_SIGNAL_ONLY').length;
   if(importedDomResult)importedDomResult.textContent=
    '批量 DOM 观察未完成：'+importedDomBlockReason(result.code)+
    '；没有报告脚本或业务验证成功。'+
    (observedBeforeStop>0
      ?' 批次中止前保留了 '+observedBeforeStop+' 项有限 DOM 信号，仅供排查；不代表运行时验收。'
      :'')+
    (result.code==='BROWSER_NOT_RUNNING'
     ?'短时源码缓存已清除；请启动本程序受控 Chrome，并重新导入原始脚本后再次观测，以便生成新的候选预览。'
     :'');
   for(const item of blockedItems){
    if(!item||typeof item.filename!=='string'||typeof item.ordinal!=='number')continue;
    const row=document.createElement('li');
    row.textContent=item.filename+': '+
     (item.domStatus==='LIMITED_DOM_SIGNAL_ONLY'
      ?'中止前取得 '+item.checkedSelectorCount+
       ' 个选择器的有限 DOM 信号；脚本及业务未验证；批次已中止，候选导出不可用'
      :importedDomBlockReason(item.code))+
     (item.attempts>0?'（尝试 '+item.attempts+' 次）':'（未开始）');
    importedDomItems?.append(row);
   }
   return;
  }
  const items=Array.isArray(result.items)?result.items.slice(0,1000):[];
  const observed=items.filter(item=>item.domStatus==='LIMITED_DOM_SIGNAL_ONLY').length;
  const blocked=items.length-observed;
  const previews=items.filter(item=>item.candidateStatus==='CANDIDATE_ONLY').length;
  if(importedDomResult)importedDomResult.textContent=
   items.length===0
    ?'没有已导入脚本具备本次目标网址的静态观测条件；整体状态为 UNKNOWN。'
    :'本轮完成：有限 DOM 观测 '+observed+' 项，其中仅内存候选预览 '+previews+' 项；未知／受阻 '+blocked+
     ' 项。整体仍为 UNKNOWN；这不证明脚本注入、登录、Tampermonkey、GM API 或业务恢复。'+
     (result.truncatedScripts?' 已达会话脚本索引上限，未收录项未处理。':'');
  const candidateExportButtons:HTMLButtonElement[]=[];
  for(const item of items){
   if(!item||typeof item.filename!=='string'||typeof item.ordinal!=='number')continue;
   const row=document.createElement('li');
   const attemptsLabel=item.attempts>0?'（尝试 '+item.attempts+' 次）':'（未开始）';
   row.textContent=item.filename+': '+(item.domStatus==='LIMITED_DOM_SIGNAL_ONLY'
    ?'只读观察 '+item.checkedSelectorCount+' 个 AST 选择器；'+
     (item.triageStatus??'UNKNOWN')+' / '+(item.faultCategory??'UNKNOWN')+
     '。'+importedDomBlockReason(item.reason)+
     (item.candidateStatus==='CANDIDATE_ONLY'
       ?'；候选预览（仅内存，尚未保存、应用或验证）：'+
        (item.candidateBefore??'')+' → '+(item.candidateAfter??'')
       :item.candidateStatus==='NOT_PROPOSED'
        ?'；'+importedDomCandidateReason(item.candidateReason):'')
    :importedDomBlockReason(item.code))+attemptsLabel;
   if(item.domStatus==='LIMITED_DOM_SIGNAL_ONLY'&&
      item.candidateStatus==='CANDIDATE_ONLY'){
    if(typeof item.candidateExportId==='string'&&item.candidateExportId.length>0){
     const candidateExportId=item.candidateExportId;
     const action=document.createElement('button');
     action.type='button';
     action.className='secondary';
     action.textContent='另存候选与原始恢复版';
     const receipt=document.createElement('p');
     receipt.id='imported-dom-candidate-export-status-'+item.ordinal;
     receipt.setAttribute('role','status');
     receipt.setAttribute('aria-live','polite');
     action.setAttribute('aria-describedby',
      'imported-dom-export-risk '+receipt.id);
     let terminal=false;
     action.addEventListener('click',()=>{
      if(importedDomCandidateExportBusy||terminal||
         generation!==importedDomGeneration||requestId!==importedDomRequestId)return;
      importedDomCandidateExportBusy=true;
      for(const candidateButton of candidateExportButtons)candidateButton.disabled=true;
      action.textContent='等待系统原生选择…';
      receipt.textContent='请重新选择原脚本、备份目录和导出目录，再核对最终确认中的文件名与 SHA-256。';
      browserControls();
      void window.healer.exportImportedDomCandidate(candidateExportId).then(answer=>{
       if(generation!==importedDomGeneration||requestId!==importedDomRequestId)return;
       if(answer.ok&&answer.status==='MANUAL_EXPORT_READY_RUNTIME_UNVERIFIED'){
        terminal=true;
        action.dataset.exportTerminal='true';
        action.textContent='已另存（未经运行时验证）';
        receipt.textContent='候选：'+(answer.exportFileName??'未提供')+
         '；原始恢复版：'+(answer.recoveryExportFileName??'未提供')+
         '；独立备份：'+(answer.backupFileName??'未提供')+
         '；检查点：'+(answer.checkpointFileName??'未提供')+
         '。原始脚本未被本程序改写；候选尚未在 Tampermonkey 中安装、运行或完成业务验证。';
        return;
       }
       const consumed=answer.candidateConsumed===true;
       const candidateExpiredOrUnavailable=answer.code==='CANDIDATE_EXPIRED'||
        answer.code==='CANDIDATE_UNAVAILABLE';
       if(consumed||candidateExpiredOrUnavailable){
        terminal=true;
        action.dataset.exportTerminal='true';
        action.textContent='需重新导入并观测';
       }else action.textContent='重新选择并导出';
       receipt.textContent=importedDomCandidateExportReason(answer.code)+
        (consumed
         ?'最终确认后此候选已结束；文件暂存可能已开始。请先检查所选备份与导出目录中的文件。请重新导入原始脚本，再重新进行 DOM 观察。'
         :candidateExpiredOrUnavailable
          ?'本次请求未开始文件写入；请重新导入原始脚本，再重新进行 DOM 观察以生成新候选。'
          :'若最终确认尚未完成，可重新发起；原始脚本不会由此操作覆盖。');
      }).catch(()=>{
       if(generation!==importedDomGeneration||requestId!==importedDomRequestId)return;
       terminal=true;
       action.dataset.exportTerminal='true';
       action.textContent='导出状态不明';
       receipt.textContent='未收到可靠文件回执。请检查所选备份与导出目录，不要重复使用此候选。请重新导入原始脚本，再重新进行 DOM 观察；原始脚本未被本程序改写。';
      }).finally(()=>{
       importedDomCandidateExportBusy=false;
       if(generation===importedDomGeneration&&requestId===importedDomRequestId){
        for(const candidateButton of candidateExportButtons)
         candidateButton.disabled=candidateButton.dataset.exportTerminal==='true';
       }
       browserControls();
      });
     });
     candidateExportButtons.push(action);
     row.append(document.createElement('br'),action,receipt);
    }else{
     const unavailable=document.createElement('p');
     unavailable.textContent='此预览没有可用的短时导出句柄；请重新观测后再试。';
     row.append(unavailable);
    }
   }
   importedDomItems?.append(row);
  }
 }).catch(()=>{
  importedDomFinalDelivered=true;
  if(generation!==importedDomGeneration)return;
  importedDomActiveTarget=null;
  importedDomDisplayedTarget=targetUrl;
  if(importedDomResult)importedDomResult.textContent=
   '批量 DOM 观察失败；没有验证结论。请确认受控 Chrome 状态后再试。';
 }).finally(()=>{
  clearInterval(importedDomProgressTimer);
  if(requestId!==importedDomRequestId)return;
  importedDomActiveTarget=null;
  importedDomBusy=false;
  importedDomCancelRequested=false;
  scenarioInspectionBusy=false;
  browserControls();
 });
});

