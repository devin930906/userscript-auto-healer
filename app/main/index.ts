import { app, BrowserWindow, dialog, ipcMain, session } from 'electron';
import { DroppedImportBatch, importApprovedPaths, importDroppedBytes, scanApprovedDirectory, type ImportOutcome, type ImportedScript, type ReadOnlyImportProgress } from '../../src/import/import-service';
import {MAX_ANALYSIS_BYTES,previewImportedScriptAnalysis,type ImportAnalysisPreview} from '../../src/analyze/import-preview';
import {readMainOnlyDiagnosticHints} from '../../src/analyze/isolated-batch-preview';
import {ImportedDomDiagnosticIndex,recordImportedDomForCurrentOwner}
  from '../../src/diagnostics/imported-dom-diagnostic-index';
import {ImportedDomCandidateExportStore}
  from '../../src/diagnostics/imported-dom-diagnostic-index';
import {analyzeImportedOutcomeWithCheckpoint} from '../../src/jobs/native-checkpointed-import';
import {ReadOnlyBatchCoordinator} from '../../src/jobs/batch-coordinator';
import { basename, dirname, join, win32 } from 'node:path';
import { mkdtempSync, mkdirSync, readdirSync, rmSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';


interface RememberedPaths {
  chrome?: string;
  profile?: string;
  createProfileParent?: string;
  scripts?: string;
  scriptFolder?: string;
  backup?: string;
  export?: string;
  restore?: string;
  ai?: string;
  lastGeneral?: string;
}

let rememberedPaths: RememberedPaths = {};

function getPathMemoryFile(): string | null {
  try {
    return join(app.getPath('userData'), 'remembered-paths.json');
  } catch {
    return null;
  }
}

function loadRememberedPaths(): void {
  try {
    const file = getPathMemoryFile();
    if (file && existsSync(file)) {
      const data = JSON.parse(readFileSync(file, 'utf8'));
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        rememberedPaths = { ...data };
      }
    }
  } catch {
    // 忽略读取错误
  }
}

function saveRememberedPath(key: keyof RememberedPaths, targetPath: string): void {
  try {
    if (!targetPath || typeof targetPath !== 'string') return;
    const normalized = win32.normalize(targetPath);
    let dir = normalized;
    if (existsSync(normalized)) {
      try {
        const stat = statSync(normalized);
        if (!stat.isDirectory()) {
          dir = win32.dirname(normalized);
        }
      } catch {
        dir = win32.dirname(normalized);
      }
    }
    rememberedPaths[key] = dir;
    rememberedPaths.lastGeneral = dir;
    const file = getPathMemoryFile();
    if (file) {
      writeFileSync(file, JSON.stringify(rememberedPaths, null, 2), 'utf8');
    }
  } catch {
    // 忽略保存失败
  }
}

function getInitialDialogPath(key: keyof RememberedPaths, fallback?: string): string | undefined {
  const candidate = rememberedPaths[key] || rememberedPaths.lastGeneral || fallback;
  if (candidate && typeof candidate === 'string') {
    try {
      const normalized = win32.normalize(candidate);
      if (existsSync(normalized)) {
        try {
          const stat = statSync(normalized);
          return stat.isDirectory() ? normalized : win32.dirname(normalized);
        } catch {
          return win32.dirname(normalized);
        }
      }
    } catch {
      // 容错回退
    }
  }
  return undefined;
}

import { randomUUID, createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { validateBrowserConfig } from '../../src/security/browser-config';
import { DESKTOP_WEB_PREFERENCES, SHELL_STATUS, trustedMainFrame } from '../../src/security/desktop-policy';
import { launchApprovedIsolatedChrome, isLiveApprovedChromeSession, type ManagedLaunchResult } from '../../src/browser/owned-chrome';
import { connectApprovedExistingChrome, isLiveApprovedExistingChromeSession, type ExistingChromeResult } from '../../src/browser/existing-chrome';
import { createIsolatedProfilePath, prepareApprovedIsolatedProfile } from '../../src/browser/chrome-launcher';
import { inspectTampermonkeyTargetHints } from '../../src/manager/tampermonkey-adapter';
import {inspectApprovedTampermonkeyInstallation} from '../../src/manager/tampermonkey-installation';
import { startApprovedTampermonkeyDiagnostic, isCurrentManualDiagnosticSession, type ManualTampermonkeyDiagnosticSession } from '../../src/manager/tampermonkey-diagnostic';
import {isSupportedGmProbeRunAt} from '../../src/manager/tampermonkey-gm-probe';
import {createLimitedGmReport,saveLimitedGmReportOnly} from '../../src/manager/gm-report';
import {DesktopScenarioSession} from '../../src/scenarios/desktop-session';
import {openApprovedTarget} from '../../src/browser/cdp-target';
import {inspectApprovedScenarioDomSeries,summarizeReadOnlyScenarioDomSeries} from '../../src/diagnostics/scenario-dom-diagnostic';
import {observeApprovedDomSeries} from '../../src/observe/dom-observer';
import {proposeImportedDomCandidate,
  type ImportedDomCandidateManualExportContext} from '../../src/repair/imported-dom-candidate';
import {exportReviewedImportedCandidateOnly,exportReviewedImportedSelectorOnly}
  from '../../src/repair/imported-manual-export';
import {inspectApprovedPageExceptions} from '../../src/diagnostics/cdp-page-exceptions';
import {LimitedHealthRegistry} from '../../src/health/health-registry';
import {recordLimitedScenarioInspection} from '../../src/health/scenario-inspection';
import {readLimitedHealthArchive,saveLimitedHealthArchive} from '../../src/health/limited-health-archive';
import {limitedScenarioHistoryKey,readLimitedSessionHistory,mergeLimitedSessionArchive,markLimitedSessionArchiveUnavailable} from '../../src/health/session-history';
import {createExclusiveOwnedDiagnosticGate} from '../../src/browser/diagnostic-operation-gate';
import {prepareManualOriginalRestoreSelection} from '../../src/version/manual-restore-selection';
import {restoreVerifiedOriginalNativeOnly} from '../../src/version/native-restore-transaction';
import {inspectNativeRestoreIntentReadOnly} from '../../src/version/restore-intent-inspection';
import {inspectNativeRestoreIntentInventoryReadOnly} from '../../src/version/restore-intent-inventory';
import {createVerifiedBackupOnly} from '../../src/version/verified-backup';
import {readNativeSelectedAiConfig} from '../../src/ai/native-model-discovery';
import {formatNativeAiReviewDisclosure,NativeAiEvidenceStore}
  from '../../src/ai/native-reviewed-suggestion';
import {discoverNativeAiModelsFromDesktop,
  requestNativeAiSuggestionFromDesktop,
  type NativeAiDesktopReviewAuthorizer,
  type NativeAiDesktopSelection} from '../../src/ai/native-desktop-flow';

let mainWindow: BrowserWindow | null = null;
// No AI credential, endpoint or provider session is stored between requests.
let nativeAiDiscoveryBusy=false;
let nativeAiDiscoveryController:AbortController|null=null;
// Ephemeral HMAC-only review receipts, created exclusively after actual
// consented owned-Chrome DOM inspection. Never persist raw selectors here.
let nativeAiReviewEvidence=new NativeAiEvidenceStore();
// A new window gets a fresh read-only scenario scope; no disk persistence.
let scenarioSession=new DesktopScenarioSession();
// Only bounded Worker-derived AST sites and parsed @match hints are retained;
// original bytes, paths and URLs are never stored in this per-window index.
let importedDomDiagnosticIndex=new ImportedDomDiagnosticIndex();
interface ImportedDomCandidateExportContext{
  readonly filename:string;
  readonly context:ImportedDomCandidateManualExportContext;
}
// Only short-lived review context and a safe display name are retained.
// The source path and candidate source are deliberately never stored here.
const importedDomCandidateExportStore=
  new ImportedDomCandidateExportStore<ImportedDomCandidateExportContext>();
// No disk persistence, no manager or business authority, fresh per window.
let limitedScenarioHistory=new LimitedHealthRegistry();
// Native-picked paths stay strictly in the privileged process. A renderer
// may only refer to an already registered scenario ID, never a source path.
const nativeImportedPaths=new Map<string,string>();
let manualExportInProgress=false;
// New independent files can already exist after final native write consent.
// Never acknowledge cancellation that cannot unwind the write operation.
let manualExportCommitInProgress=false;
// Revoke pending manual restore before its source rename on shutdown.
let nativeRestoreController:AbortController|null=null;
const diagnosticGate=createExclusiveOwnedDiagnosticGate();
let scenarioObserveController:AbortController|null=null;
let scenarioObserveInProgress=false;
type ImportedDomProgress=Readonly<{phase:'AWAITING_CONSENT'|'OPENING_TARGET'|'OBSERVING';
 processed:number;total:number;currentIndex:number;attempts:number}>;
// Main-owned: never disclose script names, SHA, URL, selectors or authority.
let importedDomProgress:ImportedDomProgress|null=null;
let scenarioObserveEpoch=0;
function cancelScenarioObservation():void{
  scenarioObserveEpoch++;
  scenarioObserveController?.abort();
}
const uiFile = join(__dirname, '..', 'ui', 'index.html');
const trustedUrl = pathToFileURL(uiFile).href;

// Paths are issued ONLY by native OS file/directory selectors. Renderer input
// never supplies an executable, profile path, CDP URL or process ID.
let selectedChrome: string | null = null;
let selectedProfile: string | null = null;
let ownedBrowser: Extract<ManagedLaunchResult,{ok:true}> | null = null;
let existingBrowser: Extract<ExistingChromeResult,{ok:true}> | null = null;
let launchInProgress = false;
let existingConnectInProgress = false;
let profilePreparationInProgress = false;
let launchAbort: AbortController | null = null;
let probeInProgress = false;
// One fixed official Store page in the app-owned browser. No renderer URL or install authority.
let managerStoreInProgress = false;
let managerStoreAbort: AbortController | null = null;
// Serialize native Chrome/Profile selection: IPC dialogs must not race each other
// or a consented browser launch. This flag is not proof of user authorization.
let nativeSelectionInProgress = false;
// Only one native picker/import batch can own this cancellation capability.
// It never authorizes a script change, a Chrome launch, or privileged file IPC.
let nativeImportController: AbortController | null = null;
type NativeImportCounters=Readonly<{
  phase:'PICKING'|'SCANNING'|'IMPORTING'|'ANALYZING';
  processed:number;total:number;accepted:number;duplicates:number;failed:number;
}>;
// No paths, source data, digest, browser state or authorization is exposed.
let nativeImportCounters:NativeImportCounters|null=null;
// The renderer can cancel its current read-only dropped-file AST preview.
// Never grant arbitrary-path, manager or script-write authority through this.
let droppedImportController: AbortController | null = null;
interface ActiveDroppedImportBatch{
  readonly id:string;
  readonly owner:BrowserWindow;
  readonly frameEpoch:number;
  readonly batch:DroppedImportBatch;
}
type DroppedBatchSummary=Awaited<ReturnType<typeof summarizeResult>>;
type DroppedImportRecoveryOutcome=
  |{readonly ok:true;readonly result:DroppedBatchSummary}
  |{readonly ok:false;readonly code:'DROPPED_IMPORT_FAILED'};
interface PendingDroppedImportRecovery{
  id:string;
  frameEpoch:number;
  ready:boolean;
  settled:boolean;
  readonly owner:BrowserWindow;
  readonly controller:AbortController;
  result:Promise<DroppedImportRecoveryOutcome>;
}
let droppedImportBatchSession:ActiveDroppedImportBatch|null=null;
let pendingDroppedImportRecovery:PendingDroppedImportRecovery|null=null;
let mainFrameNavigationEpoch=0;
function abortDroppedImportForWindow(win:BrowserWindow):void{
  if(mainWindow!==win)return;
  mainFrameNavigationEpoch++;
  const session=droppedImportBatchSession;
  if(session?.owner===win){
    const result=session.batch.finish();
    droppedImportBatchSession=null;
    if(result){
      const controller=droppedImportController??new AbortController();
      droppedImportController=controller;
      createPendingDroppedImportRecovery(win,result,controller,false);
    }
  }else{
    const previous=pendingDroppedImportRecovery;
    if(previous?.owner===win){
      previous.id=randomUUID();
      previous.frameEpoch=mainFrameNavigationEpoch;
      previous.ready=false;
    }
  }
  const pending=pendingDroppedImportRecovery;
  if(pending?.owner===win)return;
  const controller=droppedImportController;
  if(controller){
    controller.abort();
    if(droppedImportController===controller)droppedImportController=null;
  }
}
function discardDroppedImportForWindow(win:BrowserWindow):void{
  if(mainWindow!==win)return;
  mainFrameNavigationEpoch++;
  const session=droppedImportBatchSession;
  if(session?.owner===win){
    session.batch.finish();
    droppedImportBatchSession=null;
  }
  const pending=pendingDroppedImportRecovery;
  if(pending?.owner===win){
    pendingDroppedImportRecovery=null;
    pending.controller.abort();
  }
  const controller=droppedImportController;
  if(controller){
    controller.abort();
    if(droppedImportController===controller)droppedImportController=null;
  }
}
let gmProbeSession: ManualTampermonkeyDiagnosticSession | null = null;
let gmStartInProgress = false;
let gmStartAbort: AbortController | null = null;
let gmActionInProgress = false;
let gmReportInProgress = false;
let gmProbeEpoch = 0;
/** Revokes the application's short-lived HTTP fixture without touching any
 * extension or installed script. Manual removal remains the tester's duty. */
function stopOnlyGmProbe():void {
  gmProbeEpoch++;
  gmStartAbort?.abort();
  const active=gmProbeSession;
  gmProbeSession=null;
  if(active)void active.stop().catch(()=>undefined);
}
function liveGmProbe():ManualTampermonkeyDiagnosticSession|null {
  // The native server may have irrevocably expired by monotonic elapsed time
  // even if the Windows wall clock is moved backwards. Never offer a stale
  // fixture as active in status, visit, DOM observation or Save Report UI.
  if(gmProbeSession&&!isCurrentManualDiagnosticSession(gmProbeSession))
    stopOnlyGmProbe();
  return gmProbeSession;
}
const unverified = {tampermonkeyVerified:false as const,gmApiVerified:false as const,
  businessVerified:false as const,automaticPatchAllowed:false as const};

async function stopOnlyOwnedBrowser():Promise<boolean> {
  nativeAiReviewEvidence.clear();
  nativeAiDiscoveryController?.abort();
  cancelScenarioObservation();
  stopOnlyGmProbe();
  launchAbort?.abort();
  managerStoreAbort?.abort();
  const current=ownedBrowser;
  ownedBrowser=null;
  if(!current)return false;
  try{
    if(typeof current.closeGracefully==='function')
      return await current.closeGracefully();
    current.stop();
    return false;
  }
  catch{return false;}
}
function stopAllBrowserSessions():void {
  // Window/app shutdown may not stay alive long enough to observe the CDP
  // acknowledgement, but it must never escalate to a process kill.
  void stopOnlyOwnedBrowser();
  if(existingBrowser){existingBrowser.stop();existingBrowser=null;}
}
function readExistingBrowser(){
  if(existingBrowser&&!isLiveApprovedExistingChromeSession(existingBrowser)){
    existingBrowser=null;
  }
  return existingBrowser;
}
function readOwnedBrowser(){
  if(ownedBrowser && !isLiveApprovedChromeSession(ownedBrowser)){
    // Defensive fallback when a child exits before its lifecycle notification.
    ownedBrowser=null;
    cancelScenarioObservation();
    stopOnlyGmProbe();
    nativeAiReviewEvidence.clear();
    nativeAiDiscoveryController?.abort();
  }
  return ownedBrowser;
}


function authorizeSender(event: Electron.IpcMainInvokeEvent): void {
  const win = mainWindow;
  const frame = event.senderFrame;
  if (!win || win.isDestroyed() || !frame ||
      event.sender !== win.webContents ||
      frame !== win.webContents.mainFrame ||
      !trustedMainFrame(frame.url, trustedUrl, true)) {
    throw new Error('UNAUTHORIZED_RENDERER');
  }
}

function summarize(script: ImportedScript, analysis: ImportAnalysisPreview = previewImportedScriptAnalysis(script)) {
  return {filename:script.filename, byteLength:script.byteLength,
    sha256:script.sha256, textEncoding:script.textEncoding,
    analysis};
}
interface ImportedDomImportOwner{
  readonly window:BrowserWindow;
  readonly index:ImportedDomDiagnosticIndex;
  /** Native picker results expire on main-frame navigation. Drop recovery
   * intentionally omits this gate because its accepted batch can be resumed. */
  readonly currentFrame?:()=>boolean;
}
async function summarizeResult(result:ImportOutcome,owner:ImportedDomImportOwner,
  signal?:AbortSignal,onProgress?:(processed:number,total:number)=>void) {
  // Every validated source shares the same durable read-only scheduler. The
  // root is selected here in Electron main; renderer input cannot choose it.
  const analyzed=await analyzeImportedOutcomeWithCheckpoint(
    join(app.getPath('userData'),'readonly-import-journals'),result,signal,onProgress);
  const checkpoint=analyzed.checkpoint;
  const previews=checkpoint?.previews??[];
  const scripts=result.scripts.map((script,i)=>{
    let candidateSource:string|undefined;
    if(script.textEncoding==='utf-8'&&script.byteLength<=MAX_ANALYSIS_BYTES){
      try{candidateSource=new TextDecoder('utf-8',{fatal:true}).decode(script.bytes);}
      catch{candidateSource=undefined;}
    }
    recordImportedDomForCurrentOwner(owner.index,importedDomDiagnosticIndex,
      owner.window,mainWindow,owner.window.isDestroyed(),script.sha256,
      readMainOnlyDiagnosticHints(previews[i]),script.filename,candidateSource,
      owner.currentFrame);
    return summarize(script,previews[i]);
  });
  return {batchCheckpoint:checkpoint?.status,
    batchCheckpointReason:checkpoint?.status==='BLOCKED'?checkpoint.reason:undefined,
    batchResumed:checkpoint?.status==='READ_ONLY_BATCH_CHECKPOINTED_UNVERIFIED'
      ?checkpoint.resumed:false,
    canceled:analyzed.canceled,
    unprocessed:analyzed.unprocessed,
    scripts,
    errors:result.errors, duplicates:result.duplicates};
}

function createPendingDroppedImportRecovery(win:BrowserWindow,result:ImportOutcome,
  controller:AbortController,ready=true):PendingDroppedImportRecovery{
  for(const script of result.scripts)scenarioSession.recordImported(script.sha256);
  const pending:PendingDroppedImportRecovery={
    id:randomUUID(),frameEpoch:mainFrameNavigationEpoch,ready,settled:false,
    owner:win,controller,
    result:Promise.resolve({ok:false as const,code:'DROPPED_IMPORT_FAILED' as const})
  };
  pending.result=summarizeResult(result,{window:win,index:importedDomDiagnosticIndex},
    controller.signal).then(summary=>({ok:true as const,result:summary}))
    .catch(()=>({ok:false as const,code:'DROPPED_IMPORT_FAILED' as const}))
    .finally(()=>{pending.settled=true;});
  pendingDroppedImportRecovery=pending;
  return pending;
}

function createNativeAiDesktopSelection(
  win:BrowserWindow,
  title:string,
  revoked:()=>boolean
):NativeAiDesktopSelection{
  return {
    selectConfigFile:async()=>{
      if(revoked())return null;
      const choice=await dialog.showOpenDialog(win,{
        title,defaultPath:getInitialDialogPath('ai'),
        properties:['openFile'],filters:[{name:'JSON 配置',extensions:['json']}]
      });
      if(revoked()||choice.canceled||choice.filePaths.length!==1)return null;
      return choice.filePaths[0];
    },
    readConfigFile:readNativeSelectedAiConfig,
    rememberSelectedPath:path=>saveRememberedPath('ai',path),
    isRevoked:revoked
  };
}

function registerSafeIpc(): void {
  // No general invoke/channel/payload gateway; no file reading, shell access or script execution.
  ipcMain.handle('app:status', (event) => {
    authorizeSender(event);
    return SHELL_STATUS;
  });
  ipcMain.handle('config:validate', (event, input: unknown) => {
    authorizeSender(event);
    return validateBrowserConfig(input);
  });
  // TASK-014 / TEST-015/016: no renderer-supplied URL, key, path or consent.
  // Native OS file selection is followed by a separate origin-specific OS
  // confirmation. Both dialogs belong to the current trusted main window.
  ipcMain.handle('ai:discover-native',async(event,...args:unknown[])=>{
    authorizeSender(event);
    if(args.length)return {ok:false,code:'INVALID_REQUEST',automaticPatchAllowed:false};
    if(nativeAiDiscoveryBusy)return {ok:false,code:'AI_BUSY',automaticPatchAllowed:false};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',automaticPatchAllowed:false};
    nativeAiDiscoveryBusy=true;
    const controller=new AbortController();
    nativeAiDiscoveryController=controller;
    const revoked=()=>controller.signal.aborted||win!==mainWindow||win.isDestroyed();
    try{
      const selection=createNativeAiDesktopSelection(win,
        '选择本机 AI 服务 JSON 配置（含 API Key，不发送此文件）',revoked);
      return await discoverNativeAiModelsFromDesktop(selection,async origin=>{
        if(revoked())return false;
        const decision=await dialog.showMessageBox(win,{
          type:'question',title:'确认一次性 AI 模型发现',
          message:'是否允许向指定 AI 服务查询一次模型列表？',
          detail:'服务来源：'+origin+'\n仅本次 GET /models；会发送此文件的 Bearer API Key。'+
            '\n不会发送脚本、网页内容或文件路径，不保存配置，也不会安装或修复脚本。',
          buttons:['同意查询一次','取消'],defaultId:1,cancelId:1,noLink:true
        });
        return decision.response===0&&!revoked();
      },controller.signal);
    }catch{return {ok:false,code:'DISCOVERY_FAILED',automaticPatchAllowed:false};
    }finally{
      if(nativeAiDiscoveryController===controller)nativeAiDiscoveryController=null;
      nativeAiDiscoveryBusy=false;
    }
  });
  // TASK-014: only an existing session scenario ID is allowed from renderer.
  // The exact review metadata was generated by a successful native read-only
  // inspection; no raw hashes, prompt, URL, key or consent arrives by IPC.
  ipcMain.handle('ai:review-native',async(event,id:unknown,...args:unknown[])=>{
    authorizeSender(event);
    if(args.length)return {ok:false,code:'INVALID_REQUEST',automaticPatchAllowed:false};
    if(nativeAiDiscoveryBusy)return {ok:false,code:'AI_BUSY',automaticPatchAllowed:false};
    const selected=scenarioSession.resolveReadOnlyDom(id);
    if(!selected.ok)return {ok:false,code:'NO_REVIEW_EVIDENCE',automaticPatchAllowed:false};
    const evidence=nativeAiReviewEvidence.resolve(id);
    if(!evidence)return {ok:false,code:'NO_REVIEW_EVIDENCE',automaticPatchAllowed:false};
    const win=mainWindow;
    const owned=readOwnedBrowser();
    if(!win||win.isDestroyed()||!owned)
      return {ok:false,code:'BROWSER_NOT_RUNNING',automaticPatchAllowed:false};
    if(scenarioObserveInProgress||gmActionInProgress||gmStartInProgress)
      return {ok:false,code:'OBSERVATION_BUSY',automaticPatchAllowed:false};
    nativeAiDiscoveryBusy=true;
    const controller=new AbortController();
    nativeAiDiscoveryController=controller;
    const epoch=scenarioObserveEpoch;
    const revoked=()=>controller.signal.aborted||win!==mainWindow||win.isDestroyed()||
      epoch!==scenarioObserveEpoch||readOwnedBrowser()!==owned||
      nativeAiReviewEvidence.resolve(id)!==evidence;
    try{
      const selection=createNativeAiDesktopSelection(win,
        '选择本机 AI 服务 JSON 配置（仅本次建议使用）',revoked);
      const authorize:NativeAiDesktopReviewAuthorizer=async(origin,review,target)=>{
        if(revoked())return false;
        const decision=await dialog.showMessageBox(win,{
          type:'warning',title:'人工授权：发送三项脱敏诊断摘要',
          message:'是否允许向此 AI 服务请求一次未经验证的文字建议？',
          detail:formatNativeAiReviewDisclosure(origin,review,target),
          buttons:['同意发送这三项摘要','取消'],defaultId:1,cancelId:1,noLink:true
        });
        return decision.response===0&&!revoked();
      };
      return await requestNativeAiSuggestionFromDesktop(
        selection,evidence,authorize,controller.signal);
    }catch{return {ok:false,code:'REVIEW_FAILED',automaticPatchAllowed:false};
    }finally{
      if(nativeAiDiscoveryController===controller)nativeAiDiscoveryController=null;
      nativeAiDiscoveryBusy=false;
    }
  });
  // Chromium selection and lifecycle remain native-only. The renderer can
  // request an action, but cannot pass paths, PIDs, Chromium switches or CDP.
  ipcMain.handle('browser:choose-chrome',async event=>{
    authorizeSender(event);
    if(nativeSelectionInProgress||nativeImportController||droppedImportController||
        manualExportInProgress||launchInProgress||profilePreparationInProgress||readOwnedBrowser()||readExistingBrowser())return {ok:false,code:'BROWSER_BUSY'};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW'};
    nativeSelectionInProgress=true;
    try{
    const choice=await dialog.showOpenDialog(win,{
      title:'选择独立 Chrome 或便携版 chrome.exe',
      defaultPath:getInitialDialogPath('chrome',selectedChrome?win32.dirname(selectedChrome):undefined),
      properties:['openFile'],filters:[{name:'Google Chrome',extensions:['exe']}]
    });
    if(choice.canceled||choice.filePaths.length!==1)return {ok:false,code:'CANCELLED'};
    const path=choice.filePaths[0];
    if(win!==mainWindow||win.isDestroyed())return {ok:false,code:'NO_WINDOW'};
    if(win32.basename(path).toLowerCase()!=='chrome.exe')
      return {ok:false,code:'INVALID_EXECUTABLE'};
    saveRememberedPath('chrome',path);
    selectedChrome=path;
    return {ok:true,status:'NATIVE_PATH_SELECTED_ONLY',filename:'chrome.exe',
      verifiedOnDisk:false};
    }finally{nativeSelectionInProgress=false;}
  });
  ipcMain.handle('browser:choose-profile',async event=>{
    authorizeSender(event);
    if(nativeSelectionInProgress||nativeImportController||droppedImportController||
        manualExportInProgress||launchInProgress||profilePreparationInProgress||readOwnedBrowser()||readExistingBrowser())return {ok:false,code:'BROWSER_BUSY'};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW'};
    nativeSelectionInProgress=true;
    try{
    const choice=await dialog.showOpenDialog(win,{
      title:'选择已有的独立调试 Profile 文件夹（不要选日常 Chrome 用户目录）',
      defaultPath:getInitialDialogPath('profile',selectedProfile??undefined),
      properties:['openDirectory']
    });
    if(choice.canceled||choice.filePaths.length!==1)return {ok:false,code:'CANCELLED'};
    if(win!==mainWindow||win.isDestroyed())return {ok:false,code:'NO_WINDOW'};
    selectedProfile=choice.filePaths[0];
    saveRememberedPath('profile',selectedProfile);
    return {ok:true,status:'NATIVE_PATH_SELECTED_ONLY',
      directoryName:win32.basename(selectedProfile),verifiedOnDisk:false};
    }finally{nativeSelectionInProgress=false;}
  });
  ipcMain.handle('browser:create-profile',async event=>{
    authorizeSender(event);
    if(nativeSelectionInProgress||nativeImportController||droppedImportController||
        manualExportInProgress||launchInProgress||profilePreparationInProgress||readOwnedBrowser()||readExistingBrowser())
      return {ok:false,code:'BROWSER_BUSY'};
    if(!selectedChrome)return {ok:false,code:'CONFIG_NOT_SELECTED'};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW'};
    profilePreparationInProgress=true;
    try{
      // Only a user-selected existing parent is accepted; the child is a
      // new unpredictable application-specific name, never renderer input.
      const picked=await dialog.showOpenDialog(win,{
        title:'选择用于创建全新独立 Chrome Profile 的父文件夹',
        defaultPath:getInitialDialogPath('createProfileParent',selectedProfile?dirname(selectedProfile):undefined),
        properties:['openDirectory']
      });
      if(picked.canceled||picked.filePaths.length!==1)
        return {ok:false,code:'CANCELLED'};
      if(win!==mainWindow||win.isDestroyed())
        return {ok:false,code:'NO_WINDOW'};
      saveRememberedPath('createProfileParent',picked.filePaths[0]);
      const candidate=createIsolatedProfilePath(picked.filePaths[0]);
      const config=validateBrowserConfig({
        executablePath:selectedChrome,userDataDir:candidate,
        remoteDebuggingPort:9896,bindAddress:'127.0.0.1'
      });
      if(!config.ok)return {ok:false,code:config.code};
      const consent=await dialog.showMessageBox(win,{
        type:'question',buttons:['创建全新空目录','取消'],defaultId:1,cancelId:1,
        noLink:true,message:'创建新的独立 Chrome 调试 Profile？',
        detail:'只在所选父目录中新建一个随机命名的空目录。'+
          '\\n不会复制、迁移、覆盖或删除任何现有 Chrome Profile。'+
          '\\n目标目录: '+candidate
      });
      if(consent.response!==0||win!==mainWindow||win.isDestroyed())
        return {ok:false,code:'NOT_AUTHORIZED'};
      const prepared=await prepareApprovedIsolatedProfile(config.config,true);
      if(!prepared.ok)return {ok:false,code:prepared.code};
      if(win!==mainWindow||win.isDestroyed())
        return {ok:false,code:'WINDOW_CLOSED_PROFILE_PRESERVED'};
      selectedProfile=prepared.userDataDir;
      return {ok:true,status:'EMPTY_PROFILE_CREATED',directoryName:win32.basename(selectedProfile),
        verifiedOnDisk:true};
    }catch{
      return {ok:false,code:'PROFILE_CREATE_FAILED'};
    }finally{profilePreparationInProgress=false;}
  });
  ipcMain.handle('browser:start',async (event,port:unknown)=>{
    authorizeSender(event);
    if(nativeSelectionInProgress||nativeImportController||droppedImportController||
        manualExportInProgress||launchInProgress||profilePreparationInProgress||readOwnedBrowser()||readExistingBrowser())return {ok:false,code:'BROWSER_BUSY',...unverified};
    if(!selectedChrome||!selectedProfile)
      return {ok:false,code:'CONFIG_NOT_SELECTED',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    // Validate before asking for permission; never launch on an invalid port
    // or a structurally unsafe Chrome/Profile combination.
    const config=validateBrowserConfig({
      executablePath:selectedChrome,userDataDir:selectedProfile,
      remoteDebuggingPort:port,bindAddress:'127.0.0.1'
    });
    if(!config.ok)return {ok:false,code:config.code,...unverified};
    launchInProgress=true;
    const controller=new AbortController();
    launchAbort=controller;
    try{
      // A renderer-originated IPC invoke is NOT authenticated user consent.
      // Require an explicit, independent native dialog for each launch.
      const decision=await dialog.showMessageBox(win,{
        type:'question',buttons:['允许启动独立 Chrome','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'确认启动隔离的 Chrome 调试实例？',
        detail:'仅使用所选 chrome.exe 与独立 Profile，CDP 绑定 127.0.0.1。'+
          '\\n不会接管日常浏览器、安装脚本或启用自动修复。'+
          '\\nChrome: '+selectedChrome+'\\nProfile: '+selectedProfile+
          '\\nPort: '+port
      });
      if(decision.response!==0||controller.signal.aborted||win.isDestroyed()||
         win!==mainWindow)
        return {ok:false,code:'NOT_AUTHORIZED',...unverified};
      let launched:Extract<ManagedLaunchResult,{ok:true}>|null=null;
      const result=await launchApprovedIsolatedChrome(config.config,{
        userApproved:true,signal:controller.signal,
        onUnexpectedExit:()=>{
          // Never revoke a later replacement session on an older child exit.
          if(ownedBrowser===launched){ownedBrowser=null;cancelScenarioObservation();stopOnlyGmProbe();}
        }
      });
      if(!result.ok)return {ok:false,code:result.code,...unverified};
      launched=result;
      if(controller.signal.aborted||win.isDestroyed()||win!==mainWindow){
        if(typeof result.closeGracefully==='function')await result.closeGracefully();
        else result.stop();
        return {ok:false,code:'ABORTED',...unverified};
      }
      ownedBrowser=result;
      return {ok:true,status:'OWNED_CDP_BROWSER_VERIFIED',
        chromeVersion:result.chromeVersion,
        targetVerified:false,...unverified};
    }catch{
      return {ok:false,code:'LAUNCH_FAILED',...unverified};
    }finally{
      launchInProgress=false;
      if(launchAbort===controller)launchAbort=null;
    }
  });
  // Attaching to a user's running browser is a separate, revocable capability;
  // renderer input cannot select a profile, endpoint or process ID.
  ipcMain.handle('browser:connect-existing',async (event,port:unknown)=>{
    authorizeSender(event);
    if(nativeSelectionInProgress||nativeImportController||droppedImportController||
       manualExportInProgress||launchInProgress||profilePreparationInProgress||
       readOwnedBrowser()||readExistingBrowser())
      return {ok:false,code:'BROWSER_BUSY',...unverified};
    if(!selectedChrome||!selectedProfile)
      return {ok:false,code:'CONFIG_NOT_SELECTED',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    const config=validateBrowserConfig({executablePath:selectedChrome,
      userDataDir:selectedProfile,remoteDebuggingPort:port,bindAddress:'127.0.0.1'});
    if(!config.ok)return {ok:false,code:config.code,...unverified};
    launchInProgress=true;
    existingConnectInProgress=true;
    const controller=new AbortController();
    launchAbort=controller;
    try{
      const decision=await dialog.showMessageBox(win,{
        type:'warning',buttons:['允许连接','取消'],defaultId:1,cancelId:1,noLink:true,
        message:'连接正在运行的 Chrome？',
        detail:'将连接所选 Chrome 和 Data 中已经运行的浏览器。请在 Chrome 的 chrome://inspect/#remote-debugging 开启远程调试，并确认 Chrome 自身的连接提示。'+
          '\n连接可访问该浏览器的页面和扩展信息；断开只关闭本程序的连接，不关闭 Chrome。'+
          '\nChrome: '+selectedChrome+'\nData: '+selectedProfile
      });
      if(decision.response!==0||controller.signal.aborted||win.isDestroyed()||win!==mainWindow)
        return {ok:false,code:'NOT_AUTHORIZED',...unverified};
      const result=await connectApprovedExistingChrome(config.config,
        {userApproved:true,signal:controller.signal});
      if(!result.ok)return {ok:false,code:result.code,...unverified};
      if(controller.signal.aborted||win.isDestroyed()||win!==mainWindow){
        result.stop();return {ok:false,code:'ABORTED',...unverified};
      }
      existingBrowser=result;
      return {ok:true,status:'AUTHORIZED_EXISTING_CDP_BROWSER_VERIFIED',
        chromeVersion:result.chromeVersion,...unverified};
    }catch{return {ok:false,code:'CONNECT_FAILED',...unverified};}
    finally{existingConnectInProgress=false;launchInProgress=false;if(launchAbort===controller)launchAbort=null;}
  });
  ipcMain.handle('browser:disconnect-existing',event=>{
    authorizeSender(event);
    if(existingConnectInProgress){
      launchAbort?.abort();
      return {ok:true,status:'EXISTING_BROWSER_DISCONNECTED'};
    }
    const existing=readExistingBrowser();
    if(!existing)return {ok:false,code:'BROWSER_NOT_RUNNING'};
    existingBrowser=null;existing.stop();
    return {ok:true,status:'EXISTING_BROWSER_DISCONNECTED'};
  });
  ipcMain.handle('browser:tampermonkey-hint',async event=>{
    authorizeSender(event);
    if(probeInProgress)return {ok:false,code:'PROBE_BUSY',...unverified};
    const owned=readOwnedBrowser();
    const attached=readExistingBrowser();
    if(!owned&&!attached)return {ok:false,code:'BROWSER_NOT_RUNNING',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    probeInProgress=true;
    try{
      const decision=await dialog.showMessageBox(win,{
        type:'question',buttons:['允许只读探测','取消'],defaultId:1,cancelId:1,
        noLink:true,message:'检查 Chrome 中的 Tampermonkey 安装状态与运行目标？',
        detail:owned
          ?'只读取本程序启动的独立 Chrome 的 chrome://extensions 管理页面，核对固定官方扩展 ID、名称、版本、Chrome 报告的安装来源、启用状态及 Allow User Scripts 开关；会临时打开并关闭一个后台管理页。'+
            '\\n不会自动安装、启用或修改权限，不会读取或修改用户脚本；扩展来源、脚本安装、注入、GM API 与业务恢复仍未验证。'
          :'只读取已连接 Chrome 的 CDP 活动目标信息，不访问 Profile 或扩展管理页面。'+
            '\\n不会读取或修改任何已安装脚本，也不证明扩展真实性、GM API 或业务恢复。'
      });
      if(decision.response!==0||(!owned&&!attached)||
         (owned&&!isLiveApprovedChromeSession(owned))||
         (attached&&!isLiveApprovedExistingChromeSession(attached))||
         win.isDestroyed()||win!==mainWindow)
        return {ok:false,code:'NOT_AUTHORIZED',...unverified};
      let status;
      if(owned)status=await inspectApprovedTampermonkeyInstallation(owned,true);
      else if(attached){
        const result=await attached.sendCommand('Target.getTargets');
        if(!isLiveApprovedExistingChromeSession(attached)||readExistingBrowser()!==attached||
           win.isDestroyed()||win!==mainWindow)
          return {ok:false,code:'BROWSER_NOT_RUNNING',...unverified};
        const record=result as {targetInfos?:unknown}|null;
        status=inspectTampermonkeyTargetHints(record?.targetInfos);
      }else return {ok:false,code:'BROWSER_NOT_RUNNING',...unverified};
      // A native dialog or CDP query can overlap stop/reconnect. Only the
      // currently selected browser may paint a manager runtime hint; a stale
      // app-owned session cannot authorize a new or detached Chrome display.
      if((owned&&readOwnedBrowser()!==owned)||
         (attached&&readExistingBrowser()!==attached)||
         win.isDestroyed()||win!==mainWindow)
        return {ok:false,code:'BROWSER_NOT_RUNNING',...unverified};
      return {...status,...unverified};
    }catch{
      return {ok:false,code:'PROBE_FAILED',...unverified};
    }finally{probeInProgress=false;}
  });
  // TASK-007 / REQ-017: open the verified official Store listing in the
  // app-owned isolated Chrome only after a fresh native confirmation.
  // This DOES NOT install an extension, grant browser permissions, or verify
  // the manager. Chrome's own Store install dialog remains mandatory.
  ipcMain.handle('browser:open-tampermonkey-store',async(event,...args:unknown[])=>{
    authorizeSender(event);
    if(args.length)return {ok:false,code:'INVALID_REQUEST',...unverified};
    if(managerStoreInProgress||probeInProgress||launchInProgress)
      return {ok:false,code:'BROWSER_BUSY',...unverified};
    const owned=readOwnedBrowser();
    if(!owned)return {ok:false,code:'BROWSER_NOT_RUNNING',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    managerStoreInProgress=true;
    const controller=new AbortController();
    managerStoreAbort=controller;
    try{
      const decision=await dialog.showMessageBox(win,{
        type:'question',buttons:['在独立 Chrome 中打开官方安装页','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'打开 Tampermonkey 官方 Chrome Web Store 页面？',
        detail:'只在本程序已启动的独立 Chrome 中打开固定的官方扩展页面。'+
          '\\n不会自动安装、修改 Profile 或跳过 Chrome 原生扩展权限确认。'
      });
      if(decision.response!==0||controller.signal.aborted||
         win.isDestroyed()||win!==mainWindow||
         readOwnedBrowser()!==owned||!isLiveApprovedChromeSession(owned))
        return {ok:false,code:'NOT_AUTHORIZED',...unverified};
      const page='https://chromewebstore.google.com/detail/tampermonkey/'+
        'dhdgffkkebhmkfjojejmpbldmpobfkfo';
      const opened=await openApprovedTarget(owned,page,true,controller.signal);
      if(controller.signal.aborted||readOwnedBrowser()!==owned||
         win.isDestroyed()||win!==mainWindow)
        return {ok:false,code:'SESSION_REVOKED',...unverified};
      return opened.ok
        ?{ok:true,status:'OFFICIAL_STORE_TAB_OPENED_UNVERIFIED',...unverified}
        :{ok:false,code:opened.code,...unverified};
    }catch{return {ok:false,code:'STORE_NAVIGATION_FAILED',...unverified};}
    finally{
      managerStoreInProgress=false;
      if(managerStoreAbort===controller)managerStoreAbort=null;
    }
  });
  ipcMain.handle('browser:stop',async event=>{
    authorizeSender(event);
    const owned=readOwnedBrowser();
    const attached=readExistingBrowser();
    const pending=launchInProgress||existingConnectInProgress;
    if(pending)launchAbort?.abort();

    // An attached Chrome was already running before this application received
    // authority. "Stop" may revoke only this CDP attachment; the browser,
    // its processes and Profile locks remain untouched.
    if(attached){
      existingBrowser=null;
      attached.stop();
      return {ok:true,status:'EXISTING_BROWSER_DISCONNECTED'};
    }
    if(owned){
      const closed=await stopOnlyOwnedBrowser();
      return closed
        ?{ok:true,status:'OWNED_BROWSER_GRACEFUL_CLOSE_REQUESTED'}
        :{ok:false,code:'GRACEFUL_CLOSE_FAILED'};
    }
    if(pending){
      // launchApprovedIsolatedChrome owns the exact child created during a
      // failed/incomplete bootstrap and performs only that bounded cleanup.
      return {ok:true,status:'PENDING_BROWSER_OPERATION_CANCELLED'};
    }
    return {ok:false,code:'BROWSER_NOT_RUNNING'};
  });

  // The only fixture is a bounded, local, independently consented manual
  // test. No caller-provided URL, extension path, source, token or GM code.
  ipcMain.handle('gm-probe:start',async (event,runAt:unknown)=>{
    authorizeSender(event);
    if(runAt!==undefined&&!isSupportedGmProbeRunAt(runAt))
      return {ok:false,code:'INVALID_OPTIONS',...unverified};
    const selectedRunAt=runAt??'document-idle';
    if(gmStartInProgress||liveGmProbe())return {ok:false,code:'PROBE_BUSY',...unverified};
    const owned=readOwnedBrowser();
    if(!owned)return {ok:false,code:'BROWSER_NOT_RUNNING',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    const lease=diagnosticGate.reserve();
    if(lease===null)return {ok:false,code:'PROBE_BUSY',...unverified};
    gmStartInProgress=true;
    const epoch=gmProbeEpoch;
    const controller=new AbortController();
    gmStartAbort=controller;
    try{
      const decision=await dialog.showMessageBox(win,{
        type:'warning',buttons:['允许临时本机测试','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'允许启动独立 Tampermonkey 手动 GM 测试夹具？',
        detail:'仅开放一个最长五分钟的 127.0.0.1 测试网页和临时脚本地址。'+
          '\\n本次脚本注入时机：'+selectedRunAt+'（仍需实际 Tampermonkey 验证）。'+
          '\\n您需要自行在本程序拥有的独立 Chrome Profile 中安装脚本、访问 broken/fixed 测试页。'+
          '\\n测试结束后必须手动卸载临时脚本；本程序不会读取或修改已有脚本。'+
          '\\n页面回执可能被伪造，不能据此确认真实 Tampermonkey、GM API 或业务恢复。'
      });
      if(decision.response!==0||win!==mainWindow||win.isDestroyed()||
         epoch!==gmProbeEpoch||!isLiveApprovedChromeSession(owned))
        return {ok:false,code:'NOT_AUTHORIZED',...unverified};
      // Verify a runtime target hint inside this exact owned browser BEFORE
      // exposing the disposable fixture. The hint is never manager attestation.
      const created=await startApprovedTampermonkeyDiagnostic(owned,true,{
        ttlMs:300000,signal:controller.signal,
        runAt:selectedRunAt as 'document-start'|'document-body'|'document-end'|'document-idle'
      });
      if(!created.ok)return {ok:false,code:created.code,...unverified};
      if(epoch!==gmProbeEpoch||win!==mainWindow||win.isDestroyed()||
         !isLiveApprovedChromeSession(owned)){
        await created.session.stop();
        return {ok:false,code:'SESSION_REVOKED',...unverified};
      }
      gmProbeSession=created.session;
      // The only capability URL exposed is this one-time local address,
      // after native consent. Never send script source or receipt tokens.
      return {ok:true,status:'MANUAL_FIXTURE_READY_ONLY',
        runAt:created.session.runAt,
        installUrl:created.session.installUrl,
        brokenUrl:created.session.origin+'/?mode=broken',
        fixedUrl:created.session.origin+'/?mode=fixed',
        expiresAt:created.session.expiresAt,...unverified};
    }catch{
      return {ok:false,code:'PROBE_FAILED',...unverified};
    }finally{
      gmStartInProgress=false;
      if(gmStartAbort===controller)gmStartAbort=null;
      diagnosticGate.release(lease);
    }
  });
  ipcMain.handle('gm-probe:status',event=>{
    authorizeSender(event);
    const active=liveGmProbe();
    if(!active||!readOwnedBrowser())
      return {ok:false,code:'NO_ACTIVE_FIXTURE',...unverified};
    // Correlate independent, read-only CDP DOM observations with the
    // self-reported HTTP receipts. Never elevate the result to VERIFIED.
    const summary=active.snapshot();
    const consistency=active.consistencySnapshot();
    const dom=active.domSnapshot();
    const modeReports=active.modeReportSnapshot();
    return {ok:true,status:'UNVERIFIED_FIXTURE_CORRELATION_ONLY',
      brokenReport:modeReports.broken,fixedReport:modeReports.fixed,
      expiresAt:active.expiresAt,
      observedModes:summary.observedModes,
      reportedGmDefaultMatched:summary.reportedGmDefaultMatched,
      reportedGmStorageRoundtripMatched:summary.reportedGmStorageRoundtripMatched,
      reportedBrokenFailed:summary.reportedBrokenFailed,
      reportedFixedRecovered:summary.reportedFixedRecovered,
      consistencyStatus:consistency.status,comparedModes:consistency.comparedModes,
      brokenDomAction:dom.broken?.actionCount??null,
      fixedDomAction:dom.fixed?.actionCount??null,...unverified};
  });
  // Native-only bounded manual QA handoff. No report body, userscript source,
  // token, selected path or arbitrary file-write IPC ever reaches the renderer.
  ipcMain.handle('gm-probe:save-report',async event=>{
    authorizeSender(event);
    if(gmReportInProgress||gmStartInProgress||gmActionInProgress)
      return {ok:false,code:'PROBE_BUSY',...unverified};
    const active=liveGmProbe();
    if(!active||!readOwnedBrowser())
      return {ok:false,code:'NO_ACTIVE_FIXTURE',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())
      return {ok:false,code:'NO_WINDOW',...unverified};
    const epoch=gmProbeEpoch;
    gmReportInProgress=true;
    try{
      const selected=await dialog.showSaveDialog(win,{
        title:'将未经认证的 GM 测试摘要另存为 JSON（不覆盖已有文件）',
        defaultPath:'UAH-GM-Fixture-Unverified.json',
        filters:[{name:'JSON 报告',extensions:['json']}]
      });
      if(selected.canceled||!selected.filePath)
        return {ok:false,code:'CANCELLED',...unverified};
      if(epoch!==gmProbeEpoch||active!==liveGmProbe()||
         win!==mainWindow||win.isDestroyed()||!readOwnedBrowser())
        return {ok:false,code:'SESSION_REVOKED',...unverified};
      const approved=await dialog.showMessageBox(win,{
        type:'question',buttons:['保存未认证报告','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'确认保存此本机测试报告？',
        detail:'只包含预设 broken/fixed 自报状态、有限 DOM 对照、测试时间及本程序已核验 Chrome 版本。'+
          '\\n不会包含脚本源码、测试 URL 令牌、Chrome/Profile 路径或网站私密资料。'+
          '\\n不会覆盖任何现有文件。报告不证明 Tampermonkey、GM API 或业务恢复。'
      });
      if(approved.response!==0||epoch!==gmProbeEpoch||
         active!==liveGmProbe()||win!==mainWindow||win.isDestroyed()||
         !readOwnedBrowser())
        return {ok:false,code:'NOT_AUTHORIZED',...unverified};
      const report=createLimitedGmReport(active);
      if(report.status!=='UNVERIFIED_REPORT_READY')
        return {ok:false,code:'INVALID_EVIDENCE',...unverified};
      const saved=await saveLimitedGmReportOnly(report.report,selected.filePath,true);
      if(saved.status!=='REPORT_SAVED_UNVERIFIED_ONLY')
        return {ok:false,code:saved.code,...unverified};
      return {ok:true,status:'UNVERIFIED_REPORT_SAVED_ONLY',
        fileName:saved.fileName,sha256:saved.sha256,
        byteLength:saved.byteLength,...unverified};
    }catch{
      return {ok:false,code:'REPORT_SAVE_FAILED',...unverified};
    }finally{gmReportInProgress=false;}
  });
  // Renderer can request only an exact fixture mode, never an arbitrary URL,
  // target, selector, browser, script source or path. Native consent is separate.
  ipcMain.handle('gm-probe:visit',async(event,mode:unknown)=>{
    authorizeSender(event);
    if(mode!=='broken'&&mode!=='fixed')
      return {ok:false,code:'INVALID_MODE',...unverified};
    if(gmActionInProgress)return {ok:false,code:'PROBE_BUSY',...unverified};
    const active=liveGmProbe();
    if(!active||!readOwnedBrowser())
      return {ok:false,code:'NO_ACTIVE_FIXTURE',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    const lease=diagnosticGate.reserve();
    if(lease===null)return {ok:false,code:'PROBE_BUSY',...unverified};
    const epoch=gmProbeEpoch;
    gmActionInProgress=true;
    try{
      const decision=await dialog.showMessageBox(win,{
        type:'question',buttons:['允许打开测试页','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'允许在独立 Chrome 打开 '+mode+' 测试页？',
        detail:'只会在本程序已验证归属的 Chrome 中打开本机一次性测试页。'+
          '\\n不会安装脚本或证明 Tampermonkey/GM API 功能。'
      });
      if(decision.response!==0||epoch!==gmProbeEpoch||
         win!==mainWindow||win.isDestroyed()||active!==liveGmProbe())
        return {ok:false,code:'NOT_AUTHORIZED',...unverified};
      const result=await active.visit(mode,true);
      if(epoch!==gmProbeEpoch||active!==liveGmProbe())
        return {ok:false,code:'SESSION_REVOKED',...unverified};
      if(!result.ok)return {ok:false,code:result.code,...unverified};
      return {ok:true,status:result.status,mode:result.mode,...unverified};
    }catch{
      return {ok:false,code:'VISIT_FAILED',...unverified};
    }finally{
      gmActionInProgress=false;
      diagnosticGate.release(lease);
    }
  });
  ipcMain.handle('gm-probe:observe',async(event,mode:unknown)=>{
    authorizeSender(event);
    if(mode!=='broken'&&mode!=='fixed')
      return {ok:false,code:'INVALID_MODE',...unverified};
    if(gmActionInProgress)return {ok:false,code:'PROBE_BUSY',...unverified};
    const active=liveGmProbe();
    if(!active||!readOwnedBrowser())
      return {ok:false,code:'NO_ACTIVE_FIXTURE',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    const lease=diagnosticGate.reserve();
    if(lease===null)return {ok:false,code:'PROBE_BUSY',...unverified};
    const epoch=gmProbeEpoch;
    gmActionInProgress=true;
    try{
      const decision=await dialog.showMessageBox(win,{
        type:'question',buttons:['允许只读对照','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'允许只读检查 '+mode+' 专用测试页的 DOM？',
        detail:'仅检查本次测试页的四个固定选择器与动作标记。'+
          '\\n结果只能证明 DOM 对照状态，不能证明 GM API 或脚本来源。'
      });
      if(decision.response!==0||epoch!==gmProbeEpoch||
         win!==mainWindow||win.isDestroyed()||active!==liveGmProbe())
        return {ok:false,code:'NOT_AUTHORIZED',...unverified};
      const result=await active.observe(mode,true);
      if(epoch!==gmProbeEpoch||active!==liveGmProbe())
        return {ok:false,code:'SESSION_REVOKED',...unverified};
      if(!result.ok)return {ok:false,code:result.code,...unverified};
      return {ok:true,status:'LIMITED_FIXTURE_DOM_ONLY',
        mode:result.evidence.mode,actionCount:result.evidence.actionCount,
        fixtureDomMatchesExpected:result.evidence.fixtureDomMatchesExpected,
        ...unverified};
    }catch{
      return {ok:false,code:'OBSERVATION_FAILED',...unverified};
    }finally{
      gmActionInProgress=false;
      diagnosticGate.release(lease);
    }
  });
  ipcMain.handle('gm-probe:stop',event=>{
    authorizeSender(event);
    const existed=gmStartInProgress||Boolean(gmProbeSession);
    stopOnlyGmProbe();
    return {ok:existed,status:existed?'FIXTURE_STOP_REQUESTED':'NO_ACTIVE_FIXTURE',
      ...unverified};
  });

  // TASK-011: read-only scan of native-selected recovery intent directory.
  // No user path, hash, script bytes, journal filename or write authority IPC.
  ipcMain.handle('restore:inspect-inventory',async(event,...args:unknown[])=>{
    authorizeSender(event);
    if(args.length)return {ok:false,code:'INVALID_REQUEST',...unverified};
    if(nativeSelectionInProgress||nativeImportController||droppedImportController||
       manualExportInProgress||scenarioObserveInProgress||launchInProgress||
       profilePreparationInProgress||gmActionInProgress||gmStartInProgress||
       readOwnedBrowser())
      return {ok:false,code:'RESTORE_BUSY',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    nativeSelectionInProgress=true;
    const revoked=()=>win!==mainWindow||win.isDestroyed();
    try{
      const consent=await dialog.showMessageBox(win,{
        type:'info',buttons:['只读扫描恢复目录','取消'],defaultId:1,cancelId:1,
        noLink:true,message:'只读核对该脚本对应的恢复意图目录？',
        detail:'请独立选择本地 .user.js 原文件及此前保存恢复意图的文件夹。'
          +'\n最多检查 32 份意图、1024 个目录条目；无法验证的记录只统计为拒绝。'
          +'\n不移动、删除、修改文件，不执行脚本，也不自动回滚。'
      });
      if(consent.response!==0||revoked())
        return {ok:false,code:'CANCELLED',...unverified};
      const source=await dialog.showOpenDialog(win,{
        title:'只读批量核对：选择本地 .user.js 原文件',
        defaultPath:getInitialDialogPath('scripts'),
        properties:['openFile'],filters:[{name:'Userscript',extensions:['js']}]
      });
      if(source.canceled||source.filePaths.length!==1||revoked())
        return {ok:false,code:'CANCELLED',...unverified};
      saveRememberedPath('scripts',source.filePaths[0]);
      const backupDirectory=await dialog.showOpenDialog(win,{
        title:'只读批量核对：选择已有的恢复意图和独立备份文件夹',
        defaultPath:getInitialDialogPath('backup'),
        properties:['openDirectory']
      });
      if(backupDirectory.canceled||backupDirectory.filePaths.length!==1||revoked())
        return {ok:false,code:'CANCELLED',...unverified};
      saveRememberedPath('backup',backupDirectory.filePaths[0]);
      const report=await inspectNativeRestoreIntentInventoryReadOnly({
        sourcePath:source.filePaths[0],
        backupDirectory:backupDirectory.filePaths[0],userApproved:true
      });
      if(revoked())return {ok:false,code:'WINDOW_CLOSED',...unverified};
      if(report.status!=='RESTORE_INTENT_INVENTORY_READ_ONLY')
        return {ok:false,code:report.reason,...unverified};
      return {ok:true,status:report.status,
        inspected:report.inspected,originalPresent:report.originalPresent,
        displacedPresent:report.displacedPresent,rejected:report.rejected,
        ...unverified};
    }catch{return {ok:false,code:'INSPECTION_FAILED',...unverified};}
    finally{nativeSelectionInProgress=false;}
  });

  // TASK-011/TEST-020/026: explicit read-only recovery reconciliation.
  // No renderer-supplied paths/bytes, user approval booleans or write operations.
  // Two independent native file selections are bound by the existing journal
  // verifier to the precise source and to BOTH independently verified backups.
  ipcMain.handle('restore:inspect-intent',async(event,...args:unknown[])=>{
    authorizeSender(event);
    if(args.length)return {ok:false,code:'INVALID_REQUEST',...unverified};
    if(nativeSelectionInProgress||nativeImportController||droppedImportController||
       manualExportInProgress||scenarioObserveInProgress||launchInProgress||
       profilePreparationInProgress||gmActionInProgress||gmStartInProgress||
       readOwnedBrowser())
      return {ok:false,code:'RESTORE_BUSY',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    nativeSelectionInProgress=true;
    const revoked=()=>win!==mainWindow||win.isDestroyed();
    try{
      const consent=await dialog.showMessageBox(win,{
        type:'info',buttons:['只读核对','取消'],defaultId:1,cancelId:1,noLink:true,
        message:'只读核对已有的恢复意图（不会写入）',
        detail:'请依次选择当前的 .user.js 脚本，以及本工具先前保存的'
          +' .uah-restore-*.journal.json 恢复意图文件。'
          +'\\n系统会独立验证原版与被替换版本的备份。'
          +'\\n不会复制、覆盖、修改文件、安装脚本或授权自动重试。'
      });
      if(consent.response!==0||revoked())
        return {ok:false,code:'CANCELLED',...unverified};
      const selectedSource=await dialog.showOpenDialog(win,{
        title:'只读核对：选择目前的 .user.js 原文件',
        defaultPath:getInitialDialogPath('scripts'),
        properties:['openFile'],filters:[{name:'Userscript',extensions:['js']}]
      });
      if(selectedSource.canceled||selectedSource.filePaths.length!==1||revoked())
        return {ok:false,code:'CANCELLED',...unverified};
      saveRememberedPath('scripts',selectedSource.filePaths[0]);
      const journalSelection=await dialog.showOpenDialog(win,{
        title:'只读核对：选择先前生成的 .uah-restore-*.journal.json 意图文件',
        defaultPath:getInitialDialogPath('backup'),
        properties:['openFile'],filters:[{name:'Restore intent',extensions:['json']}]
      });
      if(journalSelection.canceled||journalSelection.filePaths.length!==1||revoked())
        return {ok:false,code:'CANCELLED',...unverified};
      saveRememberedPath('backup',dirname(journalSelection.filePaths[0]));
      const observed=await inspectNativeRestoreIntentReadOnly({
        sourcePath:selectedSource.filePaths[0],
        backupDirectory:dirname(journalSelection.filePaths[0]),
        journalFileName:basename(journalSelection.filePaths[0]),
        userApproved:true
      });
      if(revoked())return {ok:false,code:'WINDOW_CLOSED',...unverified};
      if(observed.status!=='RESTORE_INTENT_OBSERVED_READ_ONLY')
        return {ok:false,code:observed.reason,...unverified};
      // Return a fixed classification only, never source paths, journals,
      // recovery digests, contents or the ability to change the source.
      return {ok:true,status:'RESTORE_INTENT_OBSERVED_READ_ONLY',
        sourceState:observed.sourceState,...unverified};
    }catch{return {ok:false,code:'INSPECTION_FAILED',...unverified};}
    finally{nativeSelectionInProgress=false;}
  });

  // TASK-011: explicit manual *original* restore only. The renderer sends no
  // paths, hashes, bytes, backup selection, or approval flags. Every file is
  // independently native-picked; this action never applies repair candidates
  // or changes a Tampermonkey installed extension/script automatically.
  ipcMain.handle('restore:manual-original',async(event,...args:unknown[])=>{
    authorizeSender(event);
    if(args.length)return {ok:false,code:'INVALID_REQUEST',...unverified};
    if(nativeSelectionInProgress||nativeImportController||droppedImportController||
       manualExportInProgress||scenarioObserveInProgress||launchInProgress||
       profilePreparationInProgress||gmActionInProgress||gmStartInProgress||
       readOwnedBrowser())
      return {ok:false,code:'RESTORE_BUSY',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    // Serialized through the existing cross-module native-picking gate, so
    // other privileged pickers and imports cannot overlap this restore.
    nativeSelectionInProgress=true;
    const restoreController=new AbortController();
    nativeRestoreController=restoreController;
    const abortOnWindowClose=()=>restoreController.abort();
    win.once('closed',abortOnWindowClose);
    const revoked=()=>win!==mainWindow||win.isDestroyed()||
      restoreController.signal.aborted;
    try{
      const initial=await dialog.showMessageBox(win,{
        type:'warning',buttons:['选择原文件和独立备份','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'手动恢复原始脚本（会覆盖您选定的文件）',
        detail:'仅在已保存可信独立原版备份、且您明确要求手动恢复时使用。'
          +'\n此功能不会更新 Tampermonkey 内已安装的脚本。'
          +'\n必须先在文件系统中独立保存当前版本；随后仍需再次确认实际覆盖。'
          +'\n请先关闭可能编辑该脚本的外部程序。'
      });
      if(initial.response!==0||revoked())return {ok:false,code:'CANCELLED',...unverified};
      const source=await dialog.showOpenDialog(win,{
        title:'手动恢复：选择要被替换的当前 .user.js 脚本',
        defaultPath:getInitialDialogPath('scripts'),
        properties:['openFile'],filters:[{name:'Userscript',extensions:['js']}]
      });
      if(source.canceled||source.filePaths.length!==1||revoked())
        return {ok:false,code:'CANCELLED',...unverified};
      saveRememberedPath('scripts',source.filePaths[0]);
      const backup=await dialog.showOpenDialog(win,{
        title:'手动恢复：选择本应用生成的原版 .backup.user.js 文件',
        defaultPath:getInitialDialogPath('backup'),
        properties:['openFile'],filters:[{name:'Userscript backup',extensions:['js']}]
      });
      if(backup.canceled||backup.filePaths.length!==1||revoked())
        return {ok:false,code:'CANCELLED',...unverified};
      saveRememberedPath('backup',dirname(backup.filePaths[0]));
      const prepared=await prepareManualOriginalRestoreSelection(
        source.filePaths[0],backup.filePaths[0]);
      if(revoked())return {ok:false,code:'WINDOW_CLOSED',...unverified};
      if(prepared.status!=='AWAITING_NATIVE_RESTORE_CONSENT')
        return {ok:false,code:prepared.reason,...unverified};
      // Final OS dialog is the source of consent. No serialized renderer
      // bool can authorize a write; hashes are rechecked inside transaction.
      const approved=await dialog.showMessageBox(win,{
        type:'warning',buttons:['恢复原始文件并备份当前版本','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'最终确认：这将覆盖选中的原始脚本文件',
        detail:'被替换文件：'+prepared.sourcePath+
          '\n确认原版备份：'+backup.filePaths[0]+
          '\n当前 SHA-256：'+prepared.expectedCurrentSha256+
          '\n待恢复 SHA-256：'+prepared.expectedOriginalSha256+
          '\n程序会先在备份目录独立保存当前字节并写入恢复意图，再尝试原子替换。'
          +'\n这是本机手动恢复，不是自动修复、Tampermonkey GM 或业务验收。'
      });
      if(approved.response!==0||revoked())
        return {ok:false,code:'NOT_AUTHORIZED',...unverified};
      // No extra await between final consent and the transaction. The lock,
      // source/backup content, pathname identity and consent are revalidated
      // again by the native-only implementation immediately before rename.
      const {status:_status,...selection}=prepared;
      const result=await restoreVerifiedOriginalNativeOnly({
        ...selection,userApproved:true,manualRestoreApproved:true
      },restoreController.signal);
      if(result.status!=='RESTORED_NATIVE_ONLY')
        return {ok:false,code:result.reason,...unverified};
      return {ok:true,status:'RESTORED_NATIVE_ONLY',
        journalFileName:result.journalFileName,
        displacedBackupFileName:result.displacedBackupFileName,
        ...unverified};
    }catch{
      return {ok:false,code:'RESTORE_FAILED',...unverified};
    }finally{
      win.removeListener('closed',abortOnWindowClose);
      if(nativeRestoreController===restoreController)nativeRestoreController=null;
      nativeSelectionInProgress=false;
    }
  });

  // Every path MUST come from the native OS picker, not renderer-provided input.
  // The renderer may request a picker, but cannot supply filesystem paths.
  // Keep the native-selected batch cancellable between bounded file reads.
  const runNativeImport = async (event: Electron.IpcMainInvokeEvent, kind: 'files'|'folder') => {
    authorizeSender(event);
    if(scenarioObserveInProgress||nativeImportController||droppedImportController||manualExportInProgress||
        nativeSelectionInProgress||profilePreparationInProgress||launchInProgress)
      return {canceled:false,scripts:[],errors:[{filename:'(selection)',code:'IMPORT_BUSY'}],
        duplicates:0,unprocessed:0};
    const win=mainWindow;
    if(!win||win.isDestroyed()) throw new Error('NO_WINDOW');
    const nativeFrameEpoch=mainFrameNavigationEpoch;
    const controller=new AbortController();
    const currentNativeFrame=()=>win===mainWindow&&!win.isDestroyed()&&
      !controller.signal.aborted&&mainFrameNavigationEpoch===nativeFrameEpoch;
    const importOwner:ImportedDomImportOwner={window:win,
      index:importedDomDiagnosticIndex,currentFrame:currentNativeFrame};
    nativeImportController=controller;
    nativeImportCounters={phase:'PICKING',processed:0,total:0,accepted:0,duplicates:0,failed:0};
    try {
      const choice=await dialog.showOpenDialog(win,kind==='files'
        ? {title:'选择 .user.js 文件',defaultPath:getInitialDialogPath('scripts'),properties:['openFile','multiSelections'],
          filters:[{name:'Userscript',extensions:['js']}]}
        : {title:'选择脚本文件夹',defaultPath:getInitialDialogPath('scriptFolder',rememberedPaths.scripts),properties:['openDirectory']});
      if(choice.canceled||!currentNativeFrame()||
        (kind==='folder'&&choice.filePaths.length!==1))
        return {canceled:true,scripts:[],errors:[],duplicates:0,
          unprocessed:controller.signal.aborted?choice.filePaths.length:0};
      // A fresh native source selection supersedes old reviewed candidate grants.
      // Native picker cancellation above leaves previously reviewed grants intact.
      importedDomCandidateExportStore.clearOwner(win);
      if(kind==='files'&&choice.filePaths.length>0)saveRememberedPath('scripts',choice.filePaths[0]);
      else if(kind==='folder'&&choice.filePaths.length===1)saveRememberedPath('scriptFolder',choice.filePaths[0]);
      nativeImportCounters={phase:kind==='folder'?'SCANNING':'IMPORTING',
        processed:0,total:kind==='files'?choice.filePaths.length:0,
        accepted:0,duplicates:0,failed:0};
      const progress=(snapshot:ReadOnlyImportProgress)=>{
        if(nativeImportController!==controller||controller.signal.aborted)return;
        nativeImportCounters={phase:'IMPORTING',processed:snapshot.processed,
          total:snapshot.total,accepted:snapshot.accepted,
          duplicates:snapshot.duplicates,failed:snapshot.failed};
      };
      const result=kind==='files'
        ? await importApprovedPaths(choice.filePaths,controller.signal,progress)
        : await scanApprovedDirectory(choice.filePaths[0],controller.signal,progress);
      // Only validated content hashes, never source paths or bytes, bind
      // subsequently staged scenarios to this window's import session.
      if(currentNativeFrame())
        for(const script of result.scripts){
          scenarioSession.recordImported(script.sha256);
          // A new native picker is a new explicit source selection. The
          // digest identifies bytes, NOT a forever-authorized old file path.
          // On same-byte reimport, bind later manual export to the most
          // recently selected file, never an older duplicate pathname.
          if(script.sourcePath)
            nativeImportedPaths.set(script.sha256,script.sourcePath);
        }
      // Cancellation during processing retains successful earlier imports.
      if(nativeImportController===controller){
        nativeImportCounters={phase:'ANALYZING',processed:0,total:result.scripts.length,
          accepted:result.scripts.length,duplicates:result.duplicates,failed:result.errors.length};
      }
      const summary=await summarizeResult(result,importOwner,controller.signal,(processed,total)=>{
        if(nativeImportController!==controller||!currentNativeFrame())return;
        nativeImportCounters={phase:'ANALYZING',processed,total,
          accepted:result.scripts.length,duplicates:result.duplicates,
          failed:result.errors.length};
      });
      // An old IPC invocation must not return a valid imported batch to a
      // different renderer document after an awaited checkpoint/AST result.
      if(!currentNativeFrame())return {canceled:true,scripts:[],errors:[],
        duplicates:0,unprocessed:result.scripts.length};
      return summary;
    } finally {
      if(nativeImportController===controller){
        nativeImportController=null;
        nativeImportCounters=null;
      }
    }
  };
  ipcMain.handle('import:get-progress',event=>{
    authorizeSender(event);
    // No user data: only counters associated with the current native picker.
    return nativeImportController&&nativeImportCounters
      ?Object.freeze({active:true as const,...nativeImportCounters})
      :Object.freeze({active:false as const});
  });
  ipcMain.handle('import:files', event=>runNativeImport(event,'files'));
  ipcMain.handle('import:folder', event=>runNativeImport(event,'folder'));
  ipcMain.handle('import:cancel-native', event=>{
    authorizeSender(event);
    if(!nativeImportController)return {ok:false,code:'NO_ACTIVE_IMPORT'};
    nativeImportController.abort();
    return {ok:true,status:'CANCELLATION_REQUESTED'};
  });
  ipcMain.handle('import:dropped-batch:begin',event=>{
    authorizeSender(event);
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW'};
    if(pendingDroppedImportRecovery?.owner===win)
      return {ok:false,code:'IMPORT_RECOVERY_PENDING'};
    if(scenarioObserveInProgress||nativeImportController||droppedImportController||manualExportInProgress||
        nativeSelectionInProgress||profilePreparationInProgress||launchInProgress)
      return {ok:false,code:'IMPORT_BUSY'};
    // New accepted batches must not retain export handles from a previous
    // import/DOM observation. A blocked begin above does not revoke them.
    importedDomCandidateExportStore.clearOwner(win);
    const controller=new AbortController();
    const batchId=randomUUID();
    droppedImportController=controller;
    droppedImportBatchSession={
      id:batchId,owner:win,frameEpoch:mainFrameNavigationEpoch,
      batch:new DroppedImportBatch()
    };
    return {ok:true,batchId};
  });
  ipcMain.handle('import:dropped-batch:add',(event,batchId:unknown,name:unknown,data:unknown)=>{
    authorizeSender(event);
    const session=droppedImportBatchSession;
    const win=mainWindow;
    if(typeof batchId!=='string'||!session||session.id!==batchId||
        session.frameEpoch!==mainFrameNavigationEpoch||
        session.owner!==win||!win||win.isDestroyed())
      return {ok:false,processed:0,code:'STALE_BATCH'};
    // A file.arrayBuffer() can finish after the user cancelled a dropped
    // import. Do not accept late bytes into the native batch; finish/recover
    // still retains all previously validated scripts without re-adding them.
    const controller=droppedImportController;
    if(!controller||controller.signal.aborted)
      return {ok:false,processed:0,code:controller?.signal.aborted?'CANCELLED':'STALE_BATCH'};
    return session.batch.add(name,data);
  });
  ipcMain.handle('import:dropped-batch:finish',async(event,batchId:unknown)=>{
    authorizeSender(event);
    const session=droppedImportBatchSession;
    const win=mainWindow;
    const controller=droppedImportController;
    if(typeof batchId!=='string'||!session||session.id!==batchId||
        session.frameEpoch!==mainFrameNavigationEpoch||
        session.owner!==win||!win||win.isDestroyed()||!controller)
      return {ok:false,code:'STALE_BATCH'};
    const frameEpoch=session.frameEpoch;
    const result=session.batch.finish();
    if(!result)return {ok:false,code:'BATCH_FINALIZED'};
    droppedImportBatchSession=null;
    const pending=createPendingDroppedImportRecovery(win,result,controller);
    const summary=await pending.result;
    if(win!==mainWindow||win.isDestroyed()||frameEpoch!==mainFrameNavigationEpoch||
        pendingDroppedImportRecovery!==pending||pending.frameEpoch!==frameEpoch||!pending.ready)
      return {ok:false,code:'STALE_BATCH'};
    if(!summary.ok)return {ok:false,code:summary.code,recoveryId:pending.id};
    return {ok:true,recoveryId:pending.id,...summary.result};
  });
  ipcMain.handle('import:dropped-batch:recover',async event=>{
    authorizeSender(event);
    const pending=pendingDroppedImportRecovery;
    const win=mainWindow;
    if(!pending)return {ok:false,code:'NO_PENDING_RECOVERY'};
    if(!win||win.isDestroyed()||pending.owner!==win)
      return {ok:false,code:'STALE_RECOVERY'};
    const frameEpoch=mainFrameNavigationEpoch;
    if(!pending.ready||pending.frameEpoch!==frameEpoch)
      return {ok:false,code:'RECOVERY_NOT_READY'};
    const summary=await pending.result;
    if(pendingDroppedImportRecovery!==pending||win!==mainWindow||win.isDestroyed()||
        frameEpoch!==mainFrameNavigationEpoch||pending.frameEpoch!==frameEpoch||!pending.ready)
      return {ok:false,code:'STALE_RECOVERY'};
    if(!summary.ok)return {ok:false,code:summary.code,recoveryId:pending.id};
    return {ok:true,recoveryId:pending.id,result:summary.result};
  });
  ipcMain.handle('import:dropped-batch:acknowledge',(event,recoveryId:unknown)=>{
    authorizeSender(event);
    const pending=pendingDroppedImportRecovery;
    const win=mainWindow;
    if(typeof recoveryId!=='string'||!pending||pending.id!==recoveryId||
        pending.owner!==win||!win||win.isDestroyed()||!pending.ready||
        pending.frameEpoch!==mainFrameNavigationEpoch)
      return {ok:false,code:'STALE_RECOVERY'};
    pendingDroppedImportRecovery=null;
    if(droppedImportController===pending.controller)droppedImportController=null;
    return {ok:true};
  });
  ipcMain.handle('import:dropped', async (event, name:unknown, data:unknown) => {
    authorizeSender(event);
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW'};
    if(scenarioObserveInProgress||nativeImportController||droppedImportController||manualExportInProgress||
        nativeSelectionInProgress||profilePreparationInProgress||launchInProgress)
      return {ok:false,code:'IMPORT_BUSY'};
    const result=importDroppedBytes(name,data);
    if('code' in result)return {ok:false,code:result.code};
    // An accepted single dropped script starts a new source review lifecycle.
    // Invalid input above must not revoke capabilities or write source files.
    importedDomCandidateExportStore.clearOwner(win);
    const droppedFrameEpoch=mainFrameNavigationEpoch;
    const controller=new AbortController();
    droppedImportController=controller;
    try{
      // A dragged .user.js is untrusted even after successful byte import.
      // It shares the main-owned durable, read-only checkpointed AST path;
      // no script is executed, applied or sent to a browser/manager.
      const summary=await summarizeResult({scripts:[result],errors:[],duplicates:0},
        {window:win,index:importedDomDiagnosticIndex,
          currentFrame:()=>win===mainWindow&&!win.isDestroyed()&&
            mainFrameNavigationEpoch===droppedFrameEpoch},controller.signal);
      if(win!==mainWindow||win.isDestroyed()||
         droppedFrameEpoch!==mainFrameNavigationEpoch)
        return {ok:false,code:'WINDOW_CLOSED'};
      // Cancellation only stops optional AST work. Validated imported bytes
      // were already read, so retain the SHA for this window's staged history.
      scenarioSession.recordImported(result.sha256);
      return {ok:true,script:summary.scripts[0],
        batchCheckpoint:summary.batchCheckpoint,
        batchCheckpointReason:summary.batchCheckpointReason,
        batchResumed:summary.batchResumed,
        canceled:summary.canceled,unprocessed:summary.unprocessed};
    }catch{
      return {ok:false,code:'DROPPED_IMPORT_FAILED'};
    }finally{
      if(droppedImportController===controller)droppedImportController=null;
    }
  });
  ipcMain.handle('import:cancel-dropped',event=>{
    authorizeSender(event);
    const controller=droppedImportController;
    const pending=pendingDroppedImportRecovery;
    if(!controller||(pending?.controller===controller&&pending.settled))
      return {ok:false,code:'NO_ACTIVE_DROPPED_IMPORT'};
    if(controller.signal.aborted)
      return {ok:false,code:'CANCELLATION_ALREADY_REQUESTED'};
    controller.abort();
    return {ok:true,status:'CANCELLATION_REQUESTED'};
  });
  // Stage one bounded, read-only scenario only for a script imported by this
  // window. No arbitrary source/path IPC or browser navigation is exposed.
  ipcMain.handle('scenario:register',(event,input:unknown)=>{
    authorizeSender(event);
    return scenarioSession.register(input);
  });

  // Read-only history of a staged/imported scenario. This never visits a site,
  // accepts a file path/hash from renderer, or returns raw evidence/hash data.
  ipcMain.handle('scenario:history',async(event,id:unknown)=>{
    authorizeSender(event);
    const owner=mainWindow;
    const frameEpoch=mainFrameNavigationEpoch;
    const session=scenarioSession;
    const stale=()=>!owner||owner!==mainWindow||owner.isDestroyed()||
      frameEpoch!==mainFrameNavigationEpoch||session!==scenarioSession;
    // An archive read may finish after the document navigates or its native
    // scenario scope is replaced. Never return the old window's history to
    // a superseded renderer request, even on the archive error path.
    const unavailable=()=>Object.freeze({ok:false as const,
      code:'HISTORY_UNAVAILABLE' as const,
      automaticPatchAllowed:false as const,automaticRollbackAllowed:false as const,
      tampermonkeyVerified:false as const,businessVerified:false as const});
    const current=readLimitedSessionHistory(session,limitedScenarioHistory,id);
    if(!current.ok)return current;
    const selected=session.resolveReadOnlyDom(id);
    if(!selected.ok)return current;
    try{
      const key=limitedScenarioHistoryKey(
        selected.scenario.scriptSha256,selected.scenario.id);
      const stored=await readLimitedHealthArchive(app.getPath('userData'),key);
      if(stale())return unavailable();
      if(stored.status==='BLOCKED')return markLimitedSessionArchiveUnavailable(current);
      if(stored.status!=='ARCHIVE_READ_UNVERIFIED')return current;
      return mergeLimitedSessionArchive(current,stored);
    }catch{
      if(stale())return unavailable();
      return markLimitedSessionArchiveUnavailable(current);
    }
  });

  // Read-only aggregate counters, no renderer-provided data or capabilities.
  ipcMain.handle('scenario:imported-batch-progress',(event,...args:unknown[])=>{
    authorizeSender(event);
    if(args.length)return {active:false as const};
    const progress=importedDomProgress;
    if(!scenarioObserveInProgress)return Object.freeze({active:false as const});
    // A timed-out or cancelled DOM worker may outlive the diagnosis receipt.
    // The exclusive diagnostic gate stays held until that worker retires.
    // Never report idle while the main process still blocks new diagnostics.
    if(!progress)return Object.freeze({
      active:true as const,phase:'RETIRING_WORKERS' as const
    });
    return Object.freeze({active:true as const,phase:progress.phase,
      processed:progress.processed,total:progress.total,
      currentIndex:progress.currentIndex,attempts:progress.attempts});
  });
  // Ordinary batch path: selector sites are resolved exclusively from the
  // main-only AST sidecar. The renderer submits only the configured URL; it
  // cannot choose a script hash, selector, source path, endpoint or consent.
  ipcMain.handle('scenario:diagnose-imported-batch',async(event,targetInput:unknown)=>{
    authorizeSender(event);
    if(scenarioObserveInProgress||gmActionInProgress||gmStartInProgress||
       manualExportInProgress||nativeImportController||droppedImportController||
       nativeSelectionInProgress)
      return {ok:false,code:'OBSERVATION_BUSY',...unverified};
    const plan=importedDomDiagnosticIndex.plan(targetInput);
    type ImportedDomResultItem={ordinal:number;filename:string;status:'UNKNOWN';
      domStatus:'NOT_OBSERVED'|'LIMITED_DOM_SIGNAL_ONLY';code?:string;
      checkedSelectorCount:number;attempts:number;triageStatus?:string;faultCategory?:string;
      evidenceCount?:number;reason?:string;automaticPatchAllowed:false;
      candidateStatus?:'CANDIDATE_ONLY'|'NOT_PROPOSED';candidateReason?:string;
      candidateExportId?:string;
      candidateOriginalSha256?:string;candidateSha256?:string;
      candidateBefore?:string;candidateAfter?:string;
      tampermonkeyVerified:false;businessVerified:false};
    const blockedItem=(item:typeof plan.items[number],code?:string,attempts=0)=>({
      ordinal:item.ordinal,filename:item.filename??('脚本 '+(item.ordinal+1)),
      status:'UNKNOWN' as const,domStatus:'NOT_OBSERVED' as const,
      code:code??('code' in item?item.code:undefined),checkedSelectorCount:0,attempts,
      ...unverified
    });
    if(!plan.targetUrl){
      importedDomDiagnosticIndex.clearCandidateSources();
      return {ok:false,code:'INVALID_TARGET_URL',
        items:plan.items.map(item=>blockedItem(item,'INVALID_TARGET_URL')),
        truncatedScripts:plan.truncatedScripts,...unverified};
    }
    const ready=plan.items.filter((item)=>item.status==='READY_FOR_INSPECTION');
    const blocked=plan.items.filter((item)=>item.status==='BLOCKED');
    const results:ImportedDomResultItem[]=blocked.map(item=>blockedItem(item));
    if(ready.length===0){
      importedDomDiagnosticIndex.clearCandidateSources();
      return {ok:true,status:'UNKNOWN' as const,reason:'NO_ELIGIBLE_SCRIPT',
        targetMatchedCount:0,truncatedScripts:plan.truncatedScripts,
        items:results,...unverified};
    }
    const owned=readOwnedBrowser();
    if(!owned){
      importedDomDiagnosticIndex.clearCandidateSources();
      // Even without a running owned browser, preserve each script's static
      // eligibility result. Eligible items remain NOT_OBSERVED, never verified.
      const perScriptBlocks=plan.items.map(item=>
        item.status==='READY_FOR_INSPECTION'
          ?blockedItem(item,'BROWSER_NOT_RUNNING'):blockedItem(item));
      return {ok:false,code:'BROWSER_NOT_RUNNING',
        items:perScriptBlocks,truncatedScripts:plan.truncatedScripts,...unverified};
    }
    const win=mainWindow;
    if(!win||win.isDestroyed()){
      importedDomDiagnosticIndex.clearCandidateSources();
      return {ok:false,code:'NO_WINDOW',
        items:plan.items.map(item=>blockedItem(item,'NO_WINDOW')),
        truncatedScripts:plan.truncatedScripts,...unverified};
    }
    const lease=diagnosticGate.reserve();
    if(lease===null)return {ok:false,code:'OBSERVATION_BUSY',
      items:plan.items.map(item=>blockedItem(item,'OBSERVATION_BUSY')),
      truncatedScripts:plan.truncatedScripts,...unverified};
    // A rejected or busy diagnostic must not cancel an unrelated native AI
    // discovery. Supersede it only after this operation owns the gate.
    nativeAiDiscoveryController?.abort();
    // Only an accepted diagnostic lease supersedes prior reviewed export grants.
    // Invalid, no-browser and busy requests must not revoke a separately
    // reviewed, still-valid main-owned one-use manual export capability.
    importedDomCandidateExportStore.clearOwner(win);
    importedDomProgress={phase:'AWAITING_CONSENT',processed:0,total:ready.length,
      currentIndex:0,attempts:0};
    const controller=new AbortController();
    const epoch=scenarioObserveEpoch;
    scenarioObserveController=controller;
    scenarioObserveInProgress=true;
    let deadlineExpired=false;
    let deadline:NodeJS.Timeout|undefined;
    let observationReceiptDelivered=false;
    let observationCoordinator:ReadOnlyBatchCoordinator|null=null;
    let candidatePreviewCount=0;
    const revoked=()=>controller.signal.aborted||epoch!==scenarioObserveEpoch||
      win!==mainWindow||win.isDestroyed()||readOwnedBrowser()!==owned;
    try{
      const selectorCount=ready.reduce((sum,item)=>sum+
        (item.status==='READY_FOR_INSPECTION'?item.selectorSites.length:0),0);
      const consent=await dialog.showMessageBox(win,{
        type:'question',buttons:['允许批量只读 DOM 观测','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'允许在受控 Chrome 执行批量只读 DOM 计数，并在严格符合条件时生成最多 16 项仅内存候选预览？',
        detail:plan.targetUrl+'\n将检查 '+ready.length+' 份脚本中的最多 '+
          selectorCount+' 个 AST 字面选择器，批次最长 120 秒。每个脚本最多尝试 2 次，仅对临时 CDP 通信失败重试 1 次；其他失败、取消、权限拒绝及目标不匹配不会重试。不会执行脚本、收集页面内容、修改文件或检查 Tampermonkey / GM / 业务结果。'+
          '\n候选源码只在主进程内存短暂保留，整个批次最多 16 MiB，观测结束或窗口关闭后清除。符合条件的候选可由你另行发起原生文件选择、独立目录选择及最终保存确认，创建备份和人工候选；本次观察本身不会写入或导出任何文件。'+
          '\n结果只代表限定 DOM 计数或一条待审阅字面选择器差异；登录状态和真实业务断言仍需另行配置与验证。'
      });
      if(consent.response!==0||revoked()){
        const code=controller.signal.aborted||revoked()?'CANCELLED':'NOT_AUTHORIZED';
        return {ok:false,code,items:plan.items.map(item=>blockedItem(item,code)),
          truncatedScripts:plan.truncatedScripts,...unverified};
      }
      // Consent time is not batch execution time. Start the fixed 120-second
      // stop budget only after explicit native authorization, before the
      // first controlled Chrome operation. Rejection leaves no running timer.
      deadline=setTimeout(()=>{
        deadlineExpired=true;
        controller.abort();
      },120000);
      if(importedDomProgress)importedDomProgress={...importedDomProgress,phase:'OPENING_TARGET'};
      const opened=await openApprovedTarget(owned,plan.targetUrl,true,controller.signal);
      if(revoked())return {ok:false,code:'CANCELLED',
        items:plan.items.map(item=>blockedItem(item,'CANCELLED')),
        truncatedScripts:plan.truncatedScripts,...unverified};
      if(!opened.ok)return {ok:false,code:opened.code,
        items:plan.items.map(item=>blockedItem(item,opened.code)),
        truncatedScripts:plan.truncatedScripts,...unverified};
      if(importedDomProgress)importedDomProgress={...importedDomProgress,phase:'OBSERVING'};
      const observations:Array<Awaited<ReturnType<typeof observeApprovedDomSeries>>|undefined>=
        Array.from({length:ready.length});
      const observationCodes:Array<string|undefined>=Array.from({length:ready.length});
      let coordinator!:ReadOnlyBatchCoordinator;
      const finishCurrent=()=>{
        if(importedDomProgress&&!controller.signal.aborted)
          importedDomProgress={...importedDomProgress,
            processed:Math.min(ready.length,importedDomProgress.processed+1)};
      };
      coordinator=new ReadOnlyBatchCoordinator({
        count:ready.length,concurrency:1,maxAttempts:2,timeoutMs:120000
      },async(index,signal)=>{
        const item=ready[index];
        if(!item||signal.aborted||revoked()){
          observationCodes[index]='CANCELLED';
          coordinator.cancel();
          return 'PERMANENT_FAILURE';
        }
        const attempt=coordinator.snapshot().jobs[index]?.attempts??0;
        if(importedDomProgress)
          importedDomProgress={...importedDomProgress,currentIndex:index+1,attempts:attempt};
        try{
          const observation=await observeApprovedDomSeries(
            owned,opened,plan.targetUrl!,true,
            item.selectorSites.map(site=>site.selector),3,250,signal);
          if(signal.aborted||revoked()){
            observationCodes[index]='CANCELLED';
            coordinator.cancel();
            return 'PERMANENT_FAILURE';
          }
          if(observation.ok){
            observations[index]=observation;
            observationCodes[index]=undefined;
            finishCurrent();
            return 'DONE';
          }
          observationCodes[index]=observation.code;
          const retryable=observation.code==='CDP_FAILED';
          if(!retryable||attempt>=2)finishCurrent();
          return retryable?'RETRYABLE_FAILURE':'PERMANENT_FAILURE';
        }catch{
          observationCodes[index]='OBSERVATION_FAILED';
          finishCurrent();
          return 'PERMANENT_FAILURE';
        }
      });
      observationCoordinator=coordinator;
      const cancelCoordinator=()=>coordinator.cancel();
      controller.signal.addEventListener('abort',cancelCoordinator,{once:true});
      let batchSnapshot:ReturnType<ReadOnlyBatchCoordinator['snapshot']>;
      try{batchSnapshot=await coordinator.run();}
      finally{controller.signal.removeEventListener('abort',cancelCoordinator);}
      for(let index=0;index<ready.length;index++){
        const item=ready[index];
        const job=batchSnapshot.jobs[index];
        const observation=observations[index];
        if(job.state!=='SUCCEEDED'||!observation){
          const code=job.state==='CANCELLED'
            ?(deadlineExpired?'TIME_BUDGET_EXHAUSTED':'CANCELLED')
            :observationCodes[index]??(job.state==='FAILED'?'TIME_BUDGET_EXHAUSTED':'OBSERVATION_FAILED');
          results.push(blockedItem(item,code,job.attempts));
          continue;
        }
        try{
          const scenario={
            id:'auto_dom_'+item.ordinal,
            scriptSha256:item.scriptSha256,
            targetUrl:plan.targetUrl,
            userApproved:true,
            requiresLogin:false,
            loginReady:false,
            steps:[],
            assertions:item.selectorSites.map(site=>({
              kind:'selector-present' as const,selector:site.selector
            }))
          };
          const triage=summarizeReadOnlyScenarioDomSeries(scenario,observation,true);
          if(triage.status!=='LIMITED_DOM_SIGNAL_ONLY'||triage.code!=='NONE'){
            results.push(blockedItem(item,triage.code||'OBSERVATION_BLOCKED',job.attempts));
            continue;
          }
          let candidateFields:Pick<ImportedDomResultItem,
            'candidateStatus'|'candidateReason'|'candidateOriginalSha256'|
            'candidateExportId'|'candidateSha256'|'candidateBefore'|'candidateAfter'>={
              candidateStatus:'NOT_PROPOSED',candidateReason:'PREVIEW_NOT_ATTEMPTED'
            };
          if(candidatePreviewCount<16){
            const source=importedDomDiagnosticIndex.readUtf8CandidateSource(
              item.scriptSha256,item.filename);
            if(source===null){
              candidateFields={candidateStatus:'NOT_PROPOSED',candidateReason:'SOURCE_UNAVAILABLE'};
            }else{
              // Only source-backed proposals spend the bounded evaluation
              // budget. Missing/expired sources must not starve later scripts.
              candidatePreviewCount++;
              try{
                const proposal=proposeImportedDomCandidate({source,
                expectedSourceSha256:item.scriptSha256,targetUrl:plan.targetUrl,
                observation,nativeConsent:true});
              if(proposal.status==='CANDIDATE_ONLY'&&
                 proposal.change.before.length<=1024&&proposal.change.after.length<=1024){
                const candidateExportId=item.filename
                  ?importedDomCandidateExportStore.put(win,Object.freeze({
                    filename:item.filename,context:proposal.manualExportContext
                  }),performance.now()+5*60*1000)??undefined
                  :undefined;
                candidateFields={candidateStatus:'CANDIDATE_ONLY',
                  ...(candidateExportId?{candidateExportId}:{}),
                  candidateOriginalSha256:proposal.originalSha256,
                  candidateSha256:proposal.candidateSha256,
                  candidateBefore:proposal.change.before,candidateAfter:proposal.change.after};
              }else candidateFields={candidateStatus:'NOT_PROPOSED',
                candidateReason:proposal.status==='BLOCKED'?proposal.reason:'SUMMARY_LIMIT_EXCEEDED'};
              }catch{
                // The read-only DOM observation has already completed. A
                // candidate preview failure must not erase that evidence or
                // block later scripts in this batch.
                candidateFields={candidateStatus:'NOT_PROPOSED',candidateReason:'PREVIEW_FAILED'};
              }
            }
          }else candidateFields={candidateStatus:'NOT_PROPOSED',
            candidateReason:'BATCH_PREVIEW_LIMIT'};
          results.push({ordinal:item.ordinal,
            filename:item.filename??('脚本 '+(item.ordinal+1)),
            status:'UNKNOWN' as const,domStatus:'LIMITED_DOM_SIGNAL_ONLY' as const,
            attempts:job.attempts,checkedSelectorCount:triage.checkedAssertions,
            triageStatus:triage.triage.status,
            faultCategory:triage.triage.category,
            evidenceCount:triage.triage.evidenceIds.length,
            reason:'BUSINESS_AND_MANAGER_ACCEPTANCE_REQUIRED' as const,
            ...candidateFields,
            automaticPatchAllowed:false as const,tampermonkeyVerified:false as const,
            businessVerified:false as const});
        }catch{
          results.push(blockedItem(item,'OBSERVATION_FAILED',job.attempts));
        }
      }
      if(revoked()&&results.length<plan.items.length){
        for(const item of plan.items){
          if(results.some(row=>row.ordinal===item.ordinal))continue;
          results.push(blockedItem(item,deadlineExpired?'TIME_BUDGET_EXHAUSTED':'CANCELLED'));
        }
      }
      results.sort((a,b)=>a.ordinal-b.ordinal);
      if(revoked()){
        const cancelledItems=results.map(item=>item.candidateStatus==='CANDIDATE_ONLY'
          ?{...item,candidateStatus:'NOT_PROPOSED' as const,
             candidateReason:'BATCH_CANCELLED',candidateExportId:undefined}
          :item);
        return {ok:false,code:deadlineExpired?'TIME_BUDGET_EXHAUSTED':'CANCELLED',
          items:cancelledItems,truncatedScripts:plan.truncatedScripts,...unverified};
      }
      // Keep window and owned-browser identity explicit at the success boundary.
      // A changed owner must never receive a successful batch or export grants.
      if(revoked()||win!==mainWindow||win.isDestroyed()||readOwnedBrowser()!==owned){
        const cancelledItems=results.map(item=>item.candidateStatus==='CANDIDATE_ONLY'
          ?{...item,candidateStatus:'NOT_PROPOSED' as const,
             candidateReason:'BATCH_CANCELLED',candidateExportId:undefined}
          :item);
        return {ok:false,code:deadlineExpired?'TIME_BUDGET_EXHAUSTED':'CANCELLED',
          items:cancelledItems,truncatedScripts:plan.truncatedScripts,...unverified};
      }
      observationReceiptDelivered=true;
      return {ok:true,status:'UNKNOWN' as const,
        reason:'DOM_SIGNAL_DOES_NOT_VERIFY_SCRIPT_OR_BUSINESS',
        targetMatchedCount:ready.length,truncatedScripts:plan.truncatedScripts,
        items:results,...unverified};
    }catch{
      const code=deadlineExpired?'TIME_BUDGET_EXHAUSTED':'OBSERVATION_FAILED';
      return {ok:false,code,items:plan.items.map(item=>blockedItem(item,code)),
        truncatedScripts:plan.truncatedScripts,...unverified};
    }finally{
      clearTimeout(deadline);
      importedDomProgress=null;
      importedDomDiagnosticIndex.clearCandidateSources();
      if(!observationReceiptDelivered)importedDomCandidateExportStore.clearOwner(win);
      if(scenarioObserveController===controller)scenarioObserveController=null;
      // Cancellation/timeout can settle the coordinator before an in-flight
      // CDP observer settles. The existing exclusive lease must outlive every
      // such read-only operation so the next diagnostic cannot overlap it.
      // Keep the lease held indefinitely if a broken observer never retires;
      // reopening the application is safer than overlapping CDP operations.
      if(observationCoordinator){
        void observationCoordinator.whenWorkersRetired().then(
          ()=>{scenarioObserveInProgress=false;diagnosticGate.release(lease);},
          ()=>{/* Unknown retirement cannot authorize a new diagnostic or import. */}
        );
      }else{
        scenarioObserveInProgress=false;
        diagnosticGate.release(lease);
      }
    }
  });

  // Fresh native consent, verified owned Chrome process and a scenario ID from
  // this window are all required. The renderer cannot supply navigation URL,
  // CSS selector, browser endpoint, script source or approval for this action.
  ipcMain.handle('scenario:inspect',async(event,id:unknown)=>{
    authorizeSender(event);
    nativeAiReviewEvidence.revoke(id);
    nativeAiDiscoveryController?.abort();
    // Native/dropped import owns the same main-window source and preview
    // state. Never begin an observing session before that import retires.
    if(scenarioObserveInProgress||gmActionInProgress||gmStartInProgress||
       nativeImportController||droppedImportController)
      return {ok:false,code:'OBSERVATION_BUSY',...unverified};
    const selected=scenarioSession.resolveReadOnlyDom(id);
    if(!selected.ok)return {ok:false,code:selected.code,...unverified};
    const owned=readOwnedBrowser();
    if(!owned)return {ok:false,code:'BROWSER_NOT_RUNNING',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    const lease=diagnosticGate.reserve();
    if(lease===null)return {ok:false,code:'OBSERVATION_BUSY',...unverified};
    const controller=new AbortController();
    const epoch=scenarioObserveEpoch;
    scenarioObserveController=controller;
    scenarioObserveInProgress=true;
    try{
      const consent=await dialog.showMessageBox(win,{
        type:'question',buttons:['允许只读打开并检查','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'允许访问已登记测试场景的网页并读取限定 DOM？',
        detail:'只在本程序启动的独立 Chrome 打开一个标签页：\\n'+
          selected.targetUrl+
          '\\n最多采集 3 次只读选择器计数（可选旧选择器与替代选择器同时观察），并在同一已核验标签页观察 1.2 秒页面 JavaScript 异常次数；不读取异常文本、堆栈、源码或页面内容，不执行用户脚本或修改文件。'+
          '\\n经授权完成的有限结果将仅在本机程序数据目录保存最多 32 条脱敏时间线（时间和有限状态）；不保存页面、脚本、路径或异常正文。重新启动后历史不会成为当前健康认证。'+
          '\\nCDP 结果不验证 Tampermonkey、GM API 或真实业务。'
      });
      if(consent.response!==0||controller.signal.aborted||
         epoch!==scenarioObserveEpoch||win!==mainWindow||win.isDestroyed()||
         readOwnedBrowser()!==owned)
        return {ok:false,code:'NOT_AUTHORIZED',...unverified};
      const opened=await openApprovedTarget(owned,selected.targetUrl,true,controller.signal);
      if(controller.signal.aborted||epoch!==scenarioObserveEpoch||
         win!==mainWindow||readOwnedBrowser()!==owned)
        return {ok:false,code:'CANCELLED',...unverified};
      if(!opened.ok)return {ok:false,code:opened.code,...unverified};
      const result=await inspectApprovedScenarioDomSeries(
        owned,opened,selected.scenario,true,3,250,controller.signal);
      if(controller.signal.aborted||epoch!==scenarioObserveEpoch||
         win!==mainWindow||readOwnedBrowser()!==owned)
        return {ok:false,code:'CANCELLED',...unverified};
      if(result.status!=='LIMITED_DOM_SIGNAL_ONLY'||result.code!=='NONE')
        return {ok:false,code:result.code,...unverified};
      // A passive PAGE exception sample is not userscript or GM evidence.
      // Reuse the owned tab and native consent, never collect exception text.
      const page=await inspectApprovedPageExceptions(
        owned,opened,selected.targetUrl,true,1200,controller.signal);
      if(controller.signal.aborted||epoch!==scenarioObserveEpoch||
         win!==mainWindow||win.isDestroyed()||readOwnedBrowser()!==owned)
        return {ok:false,code:'CANCELLED',...unverified};
      // Invalid identity, navigation or failed sampling invalidates the whole
      // combined result; earlier DOM counts must not imply a successful visit.
      if(page.status==='BLOCKED')
        return {ok:false,code:page.code,...unverified};
      // Record ONLY sanitized read-only observations. This cannot attest
      // Tampermonkey, user-script execution, business health, or repair.
      // History errors must not turn an otherwise valid DOM receipt into a
      // claim that the inspected web page or script failed.
      let sessionHealthStatus:'ELEMENT_FOUND_ONLY'|'INDETERMINATE'|'UNAVAILABLE'='UNAVAILABLE';
      let sessionHealthEventCount=0;
      let localArchiveStatus:'SAVED_UNVERIFIED'|'UNAVAILABLE'='UNAVAILABLE';
      try {
        const snapshot=recordLimitedScenarioInspection(limitedScenarioHistory,{
          scriptHash:limitedScenarioHistoryKey(
            selected.scenario.scriptSha256,selected.scenario.id),
          checkedAssertions:result.checkedAssertions,
          triageStatus:result.triage.status,
          pageRuntimeStatus:page.status,
          pageExceptionCount:page.observedCount
        });
        sessionHealthStatus=snapshot.status==='ELEMENT_FOUND_ONLY'?
          'ELEMENT_FOUND_ONLY':'INDETERMINATE';
        sessionHealthEventCount=snapshot.history.length;
        const saved=await saveLimitedHealthArchive(app.getPath('userData'),snapshot);
        if(saved.status==='ARCHIVE_SAVED_UNVERIFIED')
          localArchiveStatus='SAVED_UNVERIFIED';
      } catch { /* capacity/disk failure: history not certified as saved */ }
      if(controller.signal.aborted||epoch!==scenarioObserveEpoch||
         win!==mainWindow||win.isDestroyed()||readOwnedBrowser()!==owned)
        return {ok:false,code:'CANCELLED',...unverified};
      // AI metadata is HMAC-blinded with a per-window secret. This receipt
      // exists only after a real owned-browser, consented read-only observation.
      const aiCode=result.triage.status==='SINGLE_CAUSE_SIGNAL_ONLY'&&
        result.triage.category==='SELECTOR_ASSERTION'&&
        result.triage.evidenceIds.length===1&&
        result.triage.evidenceIds[0]==='scenario_assertion_1'
          ?'SELECTOR_ASSERTION' as const:'UNKNOWN' as const;
      nativeAiReviewEvidence.record(selected.scenario.id,selected.scenario.scriptSha256,
        selected.scenario.assertions[0].selector,aiCode);
      return {ok:true,status:'LIMITED_DOM_SIGNAL_ONLY',
        sessionHealthStatus,sessionHealthEventCount,localArchiveStatus,
        checkedAssertions:result.checkedAssertions,
        triageStatus:result.triage.status,
        faultCategory:result.triage.category,
        evidenceCount:result.triage.evidenceIds.length,
        // These two observations remain review hints, not Tampermonkey/GM
        // attestation or permission to apply a patch.
        selectorComparisonStatus:selected.scenario.assertions.length!==2?
          'NOT_REQUESTED' as const:
          result.triage.status==='SINGLE_CAUSE_SIGNAL_ONLY'&&
          result.triage.category==='SELECTOR_ASSERTION'&&
          result.triage.evidenceIds.length===1&&
          result.triage.evidenceIds[0]==='scenario_assertion_1'?
            'OLD_SELECTOR_MISSING_ALTERNATIVE_PRESENT' as const:
          result.triage.status==='NO_FAULT_SIGNAL'?
            'NO_SELECTOR_MISSING_IN_WINDOW' as const:
            'INCONCLUSIVE_OR_OTHER_SIGNAL' as const,
        pageRuntimeStatus:page.status,
        pageExceptionCount:page.observedCount,
        ...unverified};
    }catch{
      return {ok:false,code:'OBSERVATION_FAILED',...unverified};
    }finally{
      if(scenarioObserveController===controller)scenarioObserveController=null;
      scenarioObserveInProgress=false;
      diagnosticGate.release(lease);
    }
  });
  // TASK-009/012/017: independently consented manual candidate export.
  // Renderer supplies ONLY a staged scenario ID. A privileged native import
  // remembers the on-disk file path; re-import verifies that same source just
  // before any stage/export write. Never use drag-and-drop bytes for this.
  ipcMain.handle('scenario:export-manual',async(event,id:unknown)=>{
    authorizeSender(event);
    if(manualExportInProgress||scenarioObserveInProgress||
       nativeImportController||droppedImportController||
       nativeSelectionInProgress||gmActionInProgress||gmStartInProgress)
      return {ok:false,code:'EXPORT_BUSY',...unverified};
    const selected=scenarioSession.resolveReadOnlyDom(id);
    if(!selected.ok)return {ok:false,code:selected.code,...unverified};
    if(selected.scenario.assertions.length!==2)
      return {ok:false,code:'TWO_SELECTORS_REQUIRED',...unverified};
    const sourcePath=nativeImportedPaths.get(selected.scenario.scriptSha256);
    if(!sourcePath)return {ok:false,code:'NO_NATIVE_SOURCE',...unverified};
    const owned=readOwnedBrowser();
    if(!owned)return {ok:false,code:'BROWSER_NOT_RUNNING',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    const lease=diagnosticGate.reserve();
    if(lease===null)return {ok:false,code:'EXPORT_BUSY',...unverified};
    const controller=new AbortController();
    const epoch=scenarioObserveEpoch;
    scenarioObserveController=controller;
    scenarioObserveInProgress=true;
    manualExportInProgress=true;
    nativeSelectionInProgress=true;
    const revoked=()=>controller.signal.aborted||epoch!==scenarioObserveEpoch||
      win!==mainWindow||win.isDestroyed()||readOwnedBrowser()!==owned;
    try{
      const consent=await dialog.showMessageBox(win,{
        type:'question',buttons:['允许只读检查后准备人工导出','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'确认对已登记场景执行只读双选择器复核？',
        detail:'访问独立 Chrome 内的 '+selected.targetUrl+
          '\n采集三次只读 DOM 计数，旧选择器必须持续缺失、替代选择器持续存在。'+
          '\n只用此前原生选择的本地脚本；稍后另行选择备份及导出文件夹并确认保存。'+
          '\n不会安装/更新 Tampermonkey、改写原始脚本或证明业务修复。'
      });
      if(consent.response!==0||revoked())
        return {ok:false,code:'NOT_AUTHORIZED',...unverified};
      const opened=await openApprovedTarget(owned,selected.targetUrl,true,controller.signal);
      if(revoked())return {ok:false,code:'SESSION_REVOKED',...unverified};
      if(!opened.ok)return {ok:false,code:opened.code,...unverified};
      const selectors=selected.scenario.assertions.map(a=>a.selector);
      const evidence=await observeApprovedDomSeries(owned,opened,
        selected.targetUrl,true,selectors,3,250,controller.signal);
      if(revoked())return {ok:false,code:'SESSION_REVOKED',...unverified};
      const triage=summarizeReadOnlyScenarioDomSeries(selected.scenario,evidence,true);
      if(triage.status!=='LIMITED_DOM_SIGNAL_ONLY'||triage.code!=='NONE'||
         triage.triage.status!=='SINGLE_CAUSE_SIGNAL_ONLY'||
         triage.triage.category!=='SELECTOR_ASSERTION'||
         triage.triage.evidenceIds.length!==1||
         triage.triage.evidenceIds[0]!=='scenario_assertion_1')
        return {ok:false,code:'DOM_EVIDENCE_NOT_SUFFICIENT',...unverified};
      const backup=await dialog.showOpenDialog(win,{
        title:'选择备份文件夹（只存新备份，不覆盖任何已有文件）',
        defaultPath:getInitialDialogPath('backup'),
        properties:['openDirectory']
      });
      if(revoked())return {ok:false,code:'SESSION_REVOKED',...unverified};
      if(backup.canceled||backup.filePaths.length!==1)
        return {ok:false,code:'CANCELLED',...unverified};
      saveRememberedPath('backup',backup.filePaths[0]);
      const destination=await dialog.showOpenDialog(win,{
        title:'选择独立的人工候选及原始恢复版本导出文件夹（不得与备份相同）',
        defaultPath:getInitialDialogPath('export'),
        properties:['openDirectory']
      });
      if(revoked())return {ok:false,code:'SESSION_REVOKED',...unverified};
      if(destination.canceled||destination.filePaths.length!==1)
        return {ok:false,code:'CANCELLED',...unverified};
      saveRememberedPath('export',destination.filePaths[0]);
      // The source file may have changed while the user was inspecting the
      // page or choosing directories. Re-read it from the originally approved
      // native source path and compare to the staged scenario's exact digest.
      const current=await importApprovedPaths([sourcePath],controller.signal);
      if(revoked())return {ok:false,code:'SESSION_REVOKED',...unverified};
      if(current.errors.length!==0||current.scripts.length!==1||
         current.scripts[0].sha256!==selected.scenario.scriptSha256)
        return {ok:false,code:'SOURCE_CHANGED_OR_UNREADABLE',...unverified};
      const approved=await dialog.showMessageBox(win,{
        type:'question',buttons:['创建备份、候选及原始恢复版本','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'确认写入备份、人工候选及独立的原始恢复文件？',
        detail:'实际源文件（最近一次原生选择）：'+sourcePath+
          '\n脚本：'+current.scripts[0].filename+
          '\n备份文件夹：'+backup.filePaths[0]+
          '\n候选文件夹：'+destination.filePaths[0]+
          '\n导出目录将生成修复候选和保留原字节的人工恢复脚本，均不会自动安装。' +
           '\n不会覆盖原始脚本或安装/更新浏览器扩展。'+
          '\n新文件一旦开始创建，不能用取消观察来撤销；请自行检查导出版本。'+
          '\n只读 DOM 信号不是 Tampermonkey/GM/业务验证。'
      });
      if(approved.response!==0||revoked())
        return {ok:false,code:'NOT_AUTHORIZED',...unverified};
      // No await between final consent and marking the non-cancellable write.
      manualExportCommitInProgress=true;
      const result=await exportReviewedImportedSelectorOnly(
        current.scripts[0],selected.scenario,evidence,{
          backupDirectory:backup.filePaths[0],
          exportDirectory:destination.filePaths[0],
          userApproved:true
        });
      if(result.status!=='MANUAL_EXPORT_READY_RUNTIME_UNVERIFIED')
        return {ok:false,code:result.reason,...unverified};
      // This is a limited local file receipt, not script or manager authority.
      return {ok:true,status:result.status,
        backupFileName:result.backupFileName,
        candidateFileName:result.candidateFileName,
        exportFileName:result.exportFileName,
        recoveryExportFileName:result.recoveryExportFileName,
        checkpointFileName:result.checkpointFileName,
        candidateSha256:result.candidateSha256,
        candidateByteLength:result.candidateByteLength,
        ...unverified};
    }catch{
      return {ok:false,code:'EXPORT_FAILED',...unverified};
    }finally{
      if(scenarioObserveController===controller)scenarioObserveController=null;
      scenarioObserveInProgress=false;
      manualExportCommitInProgress=false;
      manualExportInProgress=false;
      nativeSelectionInProgress=false;
      diagnosticGate.release(lease);
    }
  });
  // A renderer-held capability is only an opaque handle. The original source
  // and both destination directories must be freshly chosen by native dialogs;
  // a final native confirmation is required before any file staging begins.
  ipcMain.handle('scenario:export-imported-candidate',async(event,id:unknown,...args:unknown[])=>{
    authorizeSender(event);
    if(args.length!==0)return {ok:false,code:'INVALID_REQUEST',...unverified};
    if(nativeAiDiscoveryBusy||manualExportInProgress||scenarioObserveInProgress||nativeImportController||
       droppedImportController||nativeSelectionInProgress||gmActionInProgress||gmStartInProgress)
      return {ok:false,code:'EXPORT_BUSY',...unverified};
    const win=mainWindow;
    if(!win||win.isDestroyed())return {ok:false,code:'NO_WINDOW',...unverified};
    const capability=importedDomCandidateExportStore.reserve(win,id);
    if(!capability)return {ok:false,code:'CANDIDATE_UNAVAILABLE',...unverified};
    const lease=diagnosticGate.reserve();
    if(lease===null){
      importedDomCandidateExportStore.release(win,id);
      return {ok:false,code:'EXPORT_BUSY',...unverified};
    }
    const controller=new AbortController();
    const exportFrameEpoch=mainFrameNavigationEpoch;
    const exportSenderFrame=event.senderFrame;
    const abortOnWindowClose=()=>controller.abort();
    win.once('closed',abortOnWindowClose);
    let consumed=false;
    const invalidated=()=>controller.signal.aborted||win!==mainWindow||win.isDestroyed()||
      mainFrameNavigationEpoch!==exportFrameEpoch||
      event.senderFrame!==exportSenderFrame||win.webContents.mainFrame!==exportSenderFrame;
    manualExportInProgress=true;
    nativeSelectionInProgress=true;
    try{
      const source=await dialog.showOpenDialog(win,{
        title:'重新选择候选预览中的同一份 .user.js 原始脚本',
        defaultPath:getInitialDialogPath('scripts'),
        properties:['openFile'],
        filters:[{name:'Userscripts (*.user.js)',extensions:['js']}]
      });
      if(invalidated())return {ok:false,code:'WINDOW_CLOSED',...unverified};
      if(source.canceled||source.filePaths.length!==1)
        return {ok:false,code:'CANCELLED',...unverified};
      const sourcePath=source.filePaths[0];
      // Fail closed before any destination picker: the user must reselect
      // the exact imported filename and original bytes of this candidate.
      const initial=await importApprovedPaths([sourcePath],controller.signal);
      if(invalidated())return {ok:false,code:'WINDOW_CLOSED',...unverified};
      if(initial.errors.length!==0||initial.scripts.length!==1||
         initial.scripts[0].filename!==capability.filename||
         initial.scripts[0].sha256!==capability.context.originalSha256)
        return {ok:false,code:'SOURCE_IDENTITY_MISMATCH',...unverified};
      if(!importedDomCandidateExportStore.isReserved(win,id))
        return {ok:false,code:'CANDIDATE_EXPIRED',...unverified};

      const backup=await dialog.showOpenDialog(win,{
        title:'选择独立备份文件夹（只新建文件，不覆盖已有文件）',
        defaultPath:getInitialDialogPath('backup'),
        properties:['openDirectory']
      });
      if(invalidated())return {ok:false,code:'WINDOW_CLOSED',...unverified};
      if(backup.canceled||backup.filePaths.length!==1)
        return {ok:false,code:'CANCELLED',...unverified};
      if(!importedDomCandidateExportStore.isReserved(win,id))
        return {ok:false,code:'CANDIDATE_EXPIRED',...unverified};

      const destination=await dialog.showOpenDialog(win,{
        title:'选择候选及原始恢复版本的独立导出文件夹',
        defaultPath:getInitialDialogPath('export'),
        properties:['openDirectory']
      });
      if(invalidated())return {ok:false,code:'WINDOW_CLOSED',...unverified};
      if(destination.canceled||destination.filePaths.length!==1)
        return {ok:false,code:'CANCELLED',...unverified};
      if(!importedDomCandidateExportStore.isReserved(win,id))
        return {ok:false,code:'CANDIDATE_EXPIRED',...unverified};

      // Read the newly selected source after directory selection, so the hash
      // shown in the final confirmation describes the latest native snapshot.
      const current=await importApprovedPaths([sourcePath],controller.signal);
      if(invalidated())return {ok:false,code:'WINDOW_CLOSED',...unverified};
      if(current.errors.length!==0||current.scripts.length!==1||
         current.scripts[0].filename!==capability.filename||
         current.scripts[0].sha256!==capability.context.originalSha256)
        return {ok:false,code:'SOURCE_IDENTITY_MISMATCH',...unverified};
      if(!importedDomCandidateExportStore.isReserved(win,id))
        return {ok:false,code:'CANDIDATE_EXPIRED',...unverified};

      const approved=await dialog.showMessageBox(win,{
        type:'question',buttons:['创建独立备份、候选及原始恢复版本','取消'],
        defaultId:1,cancelId:1,noLink:true,
        message:'确认把这份候选另存为新文件？',
        detail:'原始脚本：'+sourcePath+'\n文件名：'+current.scripts[0].filename+
          '\n候选观测目标：'+capability.context.scenario.targetUrl+
          '\n原始 SHA-256：'+current.scripts[0].sha256+
          '\n候选 SHA-256：'+capability.context.candidateSha256+
          '\n候选选择器差异：'+
            capability.context.scenario.assertions[0].selector+' → '+
            capability.context.scenario.assertions[1].selector+
          '\n备份文件夹：'+backup.filePaths[0]+
          '\n候选与原始恢复文件夹：'+destination.filePaths[0]+
          '\n会创建独立的备份、候选、原始恢复脚本及检查点，不会覆盖或修改源文件，也不会安装或执行候选。'+
          '\n候选只经过静态规则和只读 DOM 证据复核；Tampermonkey、GM、登录状态与业务结果仍未验证。'
      });
      if(invalidated())return {ok:false,code:'WINDOW_CLOSED',...unverified};
      if(approved.response!==0)return {ok:false,code:'CANCELLED',...unverified};

      // Expiry is rechecked here, after the dialogs. Consume exactly once and
      // do not await between final confirmation, consume, and file staging.
      const reviewed=importedDomCandidateExportStore.consume(win,id);
      if(!reviewed)return {ok:false,code:'CANDIDATE_EXPIRED',...unverified};
      consumed=true;
      manualExportCommitInProgress=true;
      saveRememberedPath('backup',backup.filePaths[0]);
      saveRememberedPath('export',destination.filePaths[0]);
      const result=await exportReviewedImportedCandidateOnly(
        current.scripts[0],reviewed.context,{
          backupDirectory:backup.filePaths[0],
          exportDirectory:destination.filePaths[0],
          userApproved:true
        });
      if(result.status!=='MANUAL_EXPORT_READY_RUNTIME_UNVERIFIED')
        return {ok:false,code:result.reason,candidateConsumed:true,...unverified,
          automaticRollbackAllowed:false,managerInstalled:false};
      return {ok:true,status:result.status,
        backupFileName:result.backupFileName,
        candidateFileName:result.candidateFileName,
        exportFileName:result.exportFileName,
        recoveryExportFileName:result.recoveryExportFileName,
        checkpointFileName:result.checkpointFileName,
        sourceSha256:result.sourceSha256,
        candidateSha256:result.candidateSha256,
        candidateByteLength:result.candidateByteLength,
        automaticRollbackAllowed:false,
        managerInstalled:false,
        ...unverified};
    }catch{
      return {ok:false,code:'EXPORT_FAILED',candidateConsumed:consumed,...unverified,
        automaticRollbackAllowed:false,managerInstalled:false};
    }finally{
      if(!consumed)importedDomCandidateExportStore.release(win,id);
      win.removeListener('closed',abortOnWindowClose);
      manualExportCommitInProgress=false;
      manualExportInProgress=false;
      nativeSelectionInProgress=false;
      diagnosticGate.release(lease);
    }
  });
  ipcMain.handle('scenario:cancel',event=>{
    authorizeSender(event);
    if(!scenarioObserveInProgress)
      return {ok:false,code:'NO_ACTIVE_OBSERVATION',...unverified};
    if(manualExportCommitInProgress)
      return {ok:false,code:'EXPORT_WRITE_ALREADY_STARTED',...unverified};
    cancelScenarioObservation();
    return {ok:true,status:'OBSERVATION_CANCEL_REQUESTED',...unverified};
  });
}

async function createMainWindow(): Promise<void> {
  const useWindowsTitleBar = process.platform === 'win32';
  const win = new BrowserWindow({
    title: 'Userscript Auto Healer',
    backgroundColor: '#111b3a',
    ...(useWindowsTitleBar ? {
      titleBarStyle: 'hidden' as const,
      titleBarOverlay: { color: '#19274d', symbolColor: '#eff5ff', height: 48 }
    } : {}),
    width: 900,
    height: 620,
    minWidth: 650,
    minHeight: 420,
    show: false,
    webPreferences: {
      ...DESKTOP_WEB_PREFERENCES,
      preload: join(__dirname, '..', 'preload', 'index.js')
    }
  });
  if (useWindowsTitleBar) win.removeMenu();
  mainWindow = win;
  win.webContents.on('render-process-gone',()=>{
    // The destroyed renderer must not retain an authorized DOM observation.
    cancelScenarioObservation();
    importedDomCandidateExportStore.clearOwner(win);
    importedDomDiagnosticIndex.clearCandidateSources();
    nativeImportController?.abort();
    abortDroppedImportForWindow(win);
  });
  win.webContents.on('did-start-navigation',(_event,_url,isInPlace,isMainFrame)=>{
    if(isMainFrame&&!isInPlace){
      // A new document needs fresh native consent; abort the old DOM lease.
      cancelScenarioObservation();
      importedDomCandidateExportStore.clearOwner(win);
      importedDomDiagnosticIndex.clearCandidateSources();
      nativeImportController?.abort();
      abortDroppedImportForWindow(win);
    }
  });
  win.webContents.on('did-finish-load',()=>{
    const pending=pendingDroppedImportRecovery;
    if(pending?.owner===win){
      pending.frameEpoch=mainFrameNavigationEpoch;
      pending.ready=true;
    }
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event) => event.preventDefault());
  win.webContents.on('will-attach-webview', (event) => event.preventDefault());
  win.on('closed', () => {
    if (mainWindow === win) {
      nativeAiDiscoveryController?.abort();
      nativeAiReviewEvidence.clear();
      nativeImportController?.abort();
      discardDroppedImportForWindow(win);
      importedDomDiagnosticIndex.clearCandidateSources();
      importedDomCandidateExportStore.clearOwner(win);
      stopAllBrowserSessions();
      selectedChrome=null;selectedProfile=null;
      mainWindow=null;
      scenarioSession=new DesktopScenarioSession();
      importedDomDiagnosticIndex=new ImportedDomDiagnosticIndex();
      limitedScenarioHistory=new LimitedHealthRegistry();
      nativeImportedPaths.clear();
    }
  });
  await win.loadFile(uiFile);
  if (process.argv.includes('--uahtest-shell-only')) {
    if (useWindowsTitleBar) {
      const titleBarReady = await win.webContents.executeJavaScript(
        `(() => {
          const overlay = navigator.windowControlsOverlay;
          if (!overlay?.visible) return false;
          const area = overlay.getTitlebarAreaRect();
          const bar = document.querySelector('.appbar');
          const title = bar?.querySelector('h1');
          if (!bar || !title || area.width >= innerWidth || area.height <= 0) return false;
          const bounds = title.getBoundingClientRect();
          return bounds.left >= area.left && bounds.right <= area.right
            && bar.getBoundingClientRect().bottom >= area.bottom
            && getComputedStyle(bar).getPropertyValue('app-region') === 'drag'
            && getComputedStyle(bar).backgroundColor === 'rgb(25, 39, 77)';
        })()`
      );
      if (win.menuBarVisible || titleBarReady !== true)
        throw new Error('WINDOW_TITLE_BAR_SMOKE_FAILED');
    }
    // TASK-017/TEST-002/026: exercise the real tab controls while preserving
    // the exact file URL used to verify every IPC sender.
    const navResult = await win.webContents.executeJavaScript(
      "(async()=>{const original=location.href;" +
      "const nav=document.querySelector('nav[aria-label=\\\"工作区导航\\\"]');" +
      "const ids=['import-workspace','browser-workspace','scenario-workspace','diagnosis-workspace','candidate-workspace','restore-workspace','ai-workspace'];" +
      "const tabs=Array.from(nav?.querySelectorAll('button[role=\\\"tab\\\"][data-workspace-target]')||[]);" +
      "if(tabs.length!==7||tabs.some((tab,i)=>tab.id!=='tab-'+ids[i]||tab.getAttribute('aria-controls')!==ids[i]))return {ok:false,stage:'structure'};" +
      "const panels=ids.map(id=>document.getElementById(id));" +
      "if(panels.some((panel,i)=>!panel||panel.getAttribute('role')!=='tabpanel'||panel.getAttribute('aria-labelledby')!==tabs[i].id))return {ok:false,stage:'panels'};" +
      "const assertOnly=(i)=>tabs.every((tab,j)=>tab.getAttribute('aria-selected')===String(j===i)&&tab.tabIndex===(j===i?0:-1))&&panels.every((panel,j)=>panel.hidden===(j!==i));" +
      "if(!assertOnly(0))return {ok:false,stage:'initial'};" +
      "for(let i=0;i<tabs.length;i++){tabs[i].click();if(!assertOnly(i)||document.activeElement!==tabs[i]||location.href!==original)return {ok:false,stage:'click'};const status=await window.healer.getStatus();if(status.shell!=='development-skeleton')return {ok:false,stage:'ipc'};}" +
      "if(nav.getAttribute('aria-orientation')!=='vertical')return {ok:false,stage:'desktop-orientation'};" +
      "tabs[0].focus();tabs[0].dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true}));" +
      "if(!assertOnly(1)||document.activeElement!==tabs[1])return {ok:false,stage:'vertical-next'};" +
      "tabs[1].dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true,cancelable:true}));" +
      "if(!assertOnly(0))return {ok:false,stage:'home'};" +
      "tabs[0].dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true,cancelable:true}));" +
      "if(!assertOnly(6))return {ok:false,stage:'end'};" +
      "const before=window.innerWidth;Object.defineProperty(window,'innerWidth',{configurable:true,value:700});window.dispatchEvent(new Event('resize'));" +
      "if(nav.getAttribute('aria-orientation')!=='horizontal')return {ok:false,stage:'narrow-orientation'};" +
      "tabs[0].dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}));" +
      "if(!assertOnly(1)||document.activeElement!==tabs[1])return {ok:false,stage:'horizontal-next'};" +
      "Object.defineProperty(window,'innerWidth',{configurable:true,value:before});window.dispatchEvent(new Event('resize'));" +
      "const context=document.getElementById('scenario-context'),inspect=document.getElementById('scenario-inspect-id'),scenarioStatus=document.getElementById('scenario-status');" +
      "if(!context||!inspect||!scenarioStatus)return {ok:false,stage:'shared-elements'};" +
      "for(const i of [3,4,6]){tabs[i].click();const slot=panels[i].querySelector('[data-scenario-context-slot]');if(!slot||context.parentElement!==slot||!panels[i].contains(context)||document.querySelectorAll('#scenario-context').length!==1)return {ok:false,stage:'shared-context'};if(!panels[i].contains(inspect)||(i!==6&&!panels[i].contains(scenarioStatus)))return {ok:false,stage:'shared-status'};}" +
      "tabs[2].click();if(!panels[2].contains(scenarioStatus)||!panels[2].contains(document.getElementById('scenario-register')))return {ok:false,stage:'scenario-form'};if(inspect.value!=='')return {ok:false,stage:'shared-select'};" +
      "const skip=document.getElementById('skip-workspaces');skip.click();" +
      "if(document.activeElement!==panels[2]||skip.getAttribute('aria-controls')!==panels[2].id||location.href!==original)return {ok:false,stage:'skip-panel'};" +
      "return {ok:true};})()"
    );
    if(navResult?.ok!==true)throw new Error('WORKSPACE_NAV_IPC_SMOKE_FAILED');
    // Fixture files live solely inside the disposable Windows Actions runner.
    const fixtureDir = mkdtempSync(join(tmpdir(), 'uah-task002-e2e-'));
    const disposableProfile=join(fixtureDir,'isolated-profile');
    mkdirSync(disposableProfile);
    writeFileSync(join(fixtureDir,'chrome.exe'),'NOT_A_CHROME_BINARY');
    const nativeImportFixtureBytes='// ==UserScript==\\n// smoke\\n';
    writeFileSync(join(fixtureDir, 'approved.user.js'),nativeImportFixtureBytes);
    const reselectedSourceDir=mkdtempSync(join(tmpdir(),'uah-task009-source-reselect-'));
    const reselectedSource=join(reselectedSourceDir,'approved.user.js');
    writeFileSync(reselectedSource,nativeImportFixtureBytes);
    let nativeFilePickerPath=join(fixtureDir,'approved.user.js');
    const nativeDialog = dialog.showOpenDialog;
    const nativeConsent = dialog.showMessageBox;
    Object.defineProperty(dialog, 'showOpenDialog', {
      configurable: true, writable: true,
      value: async (_window: unknown, options: {properties?: string[];title?:string}) => {
        // Keep the first native picker pending while a second IPC tries to open.
        // This is a real Electron IPC concurrency regression, not static text matching.
        if(options.title?.startsWith('选择独立 Chrome') ||
           options.title?.startsWith('选择已有的独立调试') ||
           options.title?.startsWith('选择 .user.js 文件') ||
           options.title?.startsWith('选择脚本文件夹'))
          await new Promise(resolve=>setTimeout(resolve,60));
        return ({
        canceled: false,
        filePaths: options.title?.startsWith('选择独立 Chrome')
          ? [join(fixtureDir,'chrome.exe')]
          : options.title?.startsWith('选择已有的独立调试')
            ? [disposableProfile]
            : options.title?.startsWith('选择 .user.js 文件')
              ? [nativeFilePickerPath]
              : options.properties?.includes('openDirectory')
                ? [fixtureDir] : [join(fixtureDir, 'approved.user.js')]
        });
      }
    });
    // Deny browser startup at a trusted OS dialog: Electron smoke must never
    // launch a real browser or re-use an existing Chrome/Profile.
    Object.defineProperty(dialog,'showMessageBox',{
      configurable:true,writable:true,
      value:async()=>({response:1,checkboxChecked:false})
    });
    // The test is run inside a real Electron renderer. A static source assertion
    // cannot prove that the sandbox preload or frame-checked IPC actually work.
    const probe = await win.webContents.executeJavaScript(
      "(async () => { const a = window.healer; " +
      "if (!a || typeof window.require !== 'undefined') return {ok:false}; " +
      "const s = await a.getStatus(); const noManualRestore=await a.restoreManualOriginal(); const noInventory=await a.inspectRestoreInventory(); const bad = await a.validateConfig({}); " +
      "const blockedAutoDomInput=await a.diagnoseImportedBatch({targetUrl:'https://example.test/app',selector:'#unsafe',scriptSha256:'a'.repeat(64)}); " +
       "const noDroppedCancel=typeof a.cancelDroppedImport==='function' ? await a.cancelDroppedImport() : {code:'NOT_IMPLEMENTED'}; " +
       "const dropFuture=a.importDropped('cancel-preview.user.js',new Uint8Array([47,47,32,99,97,110,99,101,108])); " +
       "const activeDroppedCancel=await a.cancelDroppedImport(); const abortedDrop=await dropFuture; " +
      "const d = await a.importDropped('smoke.user.js', new Uint8Array([47,47,32,111,107])); " +
      "const scenarioInput={id:'smoke_scenario',scriptSha256:d.script.sha256,targetUrl:'https://example.test/app',selector:'#submit',userApproved:true,requiresLogin:false,loginReady:false}; " +
      "const foreignScenario=await a.registerScenario({...scenarioInput,id:'foreign',scriptSha256:'b'.repeat(64)}); " +
      "const stagedScenario=await a.registerScenario(scenarioInput); " +
      "const dualScenario=await a.registerScenario({...scenarioInput,id:'smoke_dual',selector:'#obsolete',replacementSelector:'#current'}); " +
      "const badDualScenario=await a.registerScenario({...scenarioInput,id:'smoke_bad_dual',replacementSelector:'#submit'}); " +
      "const noScenarioInspect=await a.inspectScenario('smoke_scenario'); " +
      "const noHistory=await a.readScenarioHistory('smoke_scenario'); " +
      "const invalidHistory=await a.readScenarioHistory('foreign'); " +
      "const noNativeExport=await a.exportManualScenario('smoke_dual'); " +
      "const singleSelectorExport=await a.exportManualScenario('smoke_scenario'); " +
      "const noScenarioCancel=await a.cancelScenarioInspection(); " +
      "const invalidScenarioInspect=await a.inspectScenario('unauthorized'); " +
      "const noConfig=await a.startBrowser(9223); const noBrowser=await a.inspectTampermonkey(); const noStore=await a.openTampermonkeyStore(); " +
      "const noStop=await a.stopBrowser(); " +
      "const noGmStart=await a.startGmProbe(); const invalidRunAt=await a.startGmProbe('document-end;unsafe'); " +
      "const noGmStatus=await a.gmProbeStatus(); const noGmReport=await a.saveGmReport(); " +
      "const noGmVisit=await a.visitGmFixture('broken'); const noGmObserve=await a.observeGmFixture('fixed'); " +
       "const badMode=await a.visitGmFixture('invalid'); const noGmStop=await a.stopGmProbe(); " +
      "const newProfileWithoutChrome=await a.createProfile(); " +
      "const selectedExe=await a.chooseChrome(); const selectedProfile=await a.chooseProfile(); " +
      "const race=await Promise.all([a.chooseChrome(),a.chooseProfile()]); " +
      "const raceSerialized=race.filter(x=>x.ok===true).length===1 && " +
      "race.filter(x=>x.code==='BROWSER_BUSY').length===1; " +
      "const declinedProfile=await a.createProfile(); const blockedLaunch=await a.startBrowser(9223); " +
      "const pendingBrowserPicker=a.chooseProfile(); " +
       "await new Promise(resolve=>setTimeout(resolve,10)); " +
       "const blockedImportDuringBrowserPicker=await a.chooseFiles(); " +
       "const blockedDropDuringBrowserPicker=await a.importDropped('no-peek.user.js',new Uint8Array([47,47])); " +
       "const browserPickerFinished=await pendingBrowserPicker; " +
       "const noNativeCancel=await a.cancelNativeImport(); " +
      "const idleNativeProgress=await a.getNativeImportProgress(); " +
      "const pendingNativeFiles=a.chooseFiles(); " +
      "await new Promise(resolve=>setTimeout(resolve,10)); " +
      "const pickingProgress=await a.getNativeImportProgress(); " +
      "const rejectedOverlap=await a.chooseFolder(); " +
       "const blockedBrowserDuringNativePicker=await a.chooseProfile(); " +
       "const blockedLaunchDuringNativePicker=await a.startBrowser(9223); " +
       "const blockedDroppedOverlap=await a.importDropped('parallel.user.js',new Uint8Array([47,47,32,105,112,99])); " +
      "const requestedNativeCancel=await a.cancelNativeImport(); " +
      "const cancelledNativeFiles=await pendingNativeFiles; " +
      "const settledProgress=await a.getNativeImportProgress(); " +
      "const pendingNativeFolder=a.chooseFolder(); " +
      "await new Promise(resolve=>setTimeout(resolve,10)); " +
      "const requestedFolderCancel=await a.cancelNativeImport(); " +
      "const cancelledNativeFolder=await pendingNativeFolder; " +
      "const nativeFiles=await a.chooseFiles(); const folderFiles=await a.chooseFolder(); " +
      // Wait for the main-owned recovery receipt AND enabled picker controls.
      // Seeing a rendered row alone can precede the recovery acknowledgement.
      "const waitForImportReady=async()=>{const until=Date.now()+6000; " +
      "while(Date.now()<until){ " +
      "const recovery=await a.recoverDroppedImportBatch().catch(()=>({code:'RECOVERY_STATUS_UNAVAILABLE'})); " +
      "const idle=document.getElementById('cancel-import')?.disabled===true && " +
      "document.getElementById('choose-files')?.disabled===false && " +
      "document.getElementById('choose-folder')?.disabled===false && " +
      "document.getElementById('select-files')?.disabled===false; " +
      "if(idle&&recovery.code==='NO_PENDING_RECOVERY')return true; " +
      "await new Promise(resolve=>setTimeout(resolve,40));}return false;}; " +
      "const area=document.getElementById('drop-area'); const transfer=new DataTransfer(); " +
      "transfer.items.add(new File(['// test'], 'drop-smoke.user.js')); " +
      "transfer.items.add(new File(['// test'], 'drop-smoke.user.js')); " +
      "transfer.items.add(new File(['// test'], 'drop-renamed.user.js')); " +
      "transfer.items.add(new File(['// edited'], 'drop-smoke.user.js')); " +
      "transfer.items.add(new File(['// other'], 'drop-other.user.js')); " +
      "area.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:transfer})); " +
      "const rendered=await new Promise(resolve=>{ const start=Date.now(); const tick=()=>{ " +
      "const list=Array.from(document.querySelectorAll('#import-list li')).map(x=>x.textContent); " +
      "const yes=list.filter(x=>x.startsWith('drop-smoke.user.js:')).length===2 && " +
      "list.filter(x=>x.startsWith('drop-other.user.js:')).length===1 && " +
      "list.filter(x=>x.startsWith('drop-renamed.user.js:')).length===0 && " +
      "list.some(x=>x.includes('忽略重复脚本')); " +
      "if(yes)resolve(true); else if(Date.now()-start>3000)resolve(false); else setTimeout(tick,40); }; tick(); }); " +
      // A rendered row may precede native finish/recovery acknowledgement.
      // Deliver the next drag only after the first accepted batch is idle.
      "const firstDropIdle=await waitForImportReady(); " +
      "if(!firstDropIdle)throw Error('SHELL_SMOKE_IMPORT_NOT_IDLE'); " +
      "const badDrop=new DataTransfer();badDrop.items.add(new File(['ignored'],'bad-drop.txt')); " +
      "area.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:badDrop})); " +
      "const badDropReported=await new Promise(resolve=>{const start=Date.now();const tick=()=>{ " +
      "const lines=Array.from(document.querySelectorAll('#import-list li')).map(x=>x.textContent); " +
      "if(lines.some(x=>x.startsWith('bad-drop.txt: NOT_USER_SCRIPT')))resolve(true); " +
      "else if(Date.now()-start>3000)resolve(false);else setTimeout(tick,40);};tick();}); " +
      "const badDropIdle=await waitForImportReady(); " +
      "if(!badDropIdle)throw Error('SHELL_SMOKE_IMPORT_NOT_IDLE'); " +
      "const oldEntry=Object.getOwnPropertyDescriptor(DataTransferItem.prototype,'webkitGetAsEntry'); " +
      "let releaseScan=null;Object.defineProperty(DataTransferItem.prototype,'webkitGetAsEntry',{ " +
      "configurable:true,writable:true,value:function(){const file=this.getAsFile(); " +
      "if(file&&file.name==='scan-fixture.user.js')return {isFile:false,isDirectory:true,name:'scan-root', " +
      "createReader:()=>({readEntries:cb=>{releaseScan=()=>cb([]);}})}; " +
      "return oldEntry.value.call(this);}}); " +
      "const slowDrop=new DataTransfer();slowDrop.items.add(new File(['// fixture'],'scan-fixture.user.js')); " +
      "area.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:slowDrop})); " +
      "const scanCancelReady=!!releaseScan&&!document.getElementById('cancel-import').disabled; " +
      "if(scanCancelReady)document.getElementById('cancel-import').click(); " +
      "const pendingCallbackBeforeCancel=!!releaseScan; " +
      "const scanCancelled=await new Promise(resolve=>{const start=Date.now();const tick=()=>{ " +
      "const lines=Array.from(document.querySelectorAll('#import-list li')).map(x=>x.textContent); " +
      "if(lines.some(x=>x.includes('已取消拖放目录扫描')) && document.getElementById('cancel-import').disabled)resolve(true); " +
      "else if(Date.now()-start>3000)resolve(false);else setTimeout(tick,40);};tick();}); " +
      "if(releaseScan)releaseScan(); " +
      "const scanIdle=await waitForImportReady(); " +
      "if(!scanIdle)throw Error('SHELL_SMOKE_IMPORT_NOT_IDLE'); " +
      "Object.defineProperty(DataTransferItem.prototype,'webkitGetAsEntry',oldEntry); " +
      "const input=document.getElementById('select-files'); " +
      "const sample=new DataTransfer(); sample.items.add(new File(['bad'],'invalid.txt')); " +
      "sample.items.add(new File(['// accepted'],'accepted-batch.user.js')); " +
      "Object.defineProperty(input,'files',{configurable:true,value:sample.files}); " +
      "input.dispatchEvent(new Event('change',{bubbles:true})); " +
      "const isolated=await new Promise(resolve=>{const start=Date.now();const tick=()=>{ " +
      "const lines=Array.from(document.querySelectorAll('#import-list li')).map(x=>x.textContent); " +
      "if(lines.some(x=>x.startsWith('invalid.txt:')) && " +
      "lines.some(x=>x.startsWith('accepted-batch.user.js:')))resolve(true); " +
      "else if(Date.now()-start>3000)resolve(false);else setTimeout(tick,40);};tick();}); " +
      "const batchIdle=await waitForImportReady(); " +
      "if(!batchIdle)throw Error('SHELL_SMOKE_IMPORT_NOT_IDLE'); " +
      "const next=new DataTransfer(); next.items.add(new File(['// first'],'cancel-first.user.js')); " +
      "let releaseFirstRead; const firstReadGate=new Promise(resolve=>{releaseFirstRead=resolve;}); " +
      "let signalFirstReadStarted; const firstReadStarted=new Promise(resolve=>{signalFirstReadStarted=resolve;}); " +
      "next.items.add(new File(['// second'],'cancel-second.user.js')); " +
      "Object.defineProperty(input,'files',{configurable:true,value:next.files}); " +
      "const originalFileArrayBuffer=File.prototype.arrayBuffer; " +
      "File.prototype.arrayBuffer=function(){if(this.name!=='cancel-first.user.js')return originalFileArrayBuffer.call(this); " +
      "File.prototype.arrayBuffer=originalFileArrayBuffer; signalFirstReadStarted(); " +
      "return firstReadGate.then(()=>originalFileArrayBuffer.call(this));}; " +
      "input.dispatchEvent(new Event('change',{bubbles:true})); " +
      "const canCancel=!document.getElementById('cancel-import').disabled; " +
      "const firstReadDidStart=await new Promise(resolve=>{const timer=setTimeout(()=>resolve(false),3000);firstReadStarted.then(()=>{clearTimeout(timer);resolve(true);});}); " +
      "if(!firstReadDidStart)File.prototype.arrayBuffer=originalFileArrayBuffer; " +
      "document.getElementById('cancel-import').click(); " +
      "releaseFirstRead(); " +
      "const cancelled=await new Promise(resolve=>{const start=Date.now();const tick=()=>{ " +
      "const lines=Array.from(document.querySelectorAll('#import-list li')).map(x=>x.textContent); " +
      "if(lines.some(x=>x.includes('用户取消导入：其余 2 份文件未加入批次。')) && " +
      "document.getElementById('cancel-import').disabled)resolve(true); " +
      "else if(Date.now()-start>3000)resolve(false);else setTimeout(tick,40);};tick();}); " +
      // The canceled-row log is emitted before the finish IPC and recovery
      // acknowledgement settle. Do not race the final summary assertion with
      // that pending native completion; verify the same genuine idle contract
      // used for the earlier dropped-file fixture batches.
      "const cancelImportIdle=await waitForImportReady(); " +
      "if(!cancelImportIdle)throw Error('SHELL_SMOKE_CANCEL_IMPORT_NOT_IDLE'); " +
      "const uiScenarioSelect=document.getElementById('scenario-script'); " +
      "const uiScenarioImported=uiScenarioSelect.options.length>=2 && !uiScenarioSelect.disabled; " +
      "document.getElementById('scenario-id').value='smoke_ui_scenario'; " +
      "document.getElementById('scenario-url').value='https://example.test/smoke'; " +
      "document.getElementById('scenario-selector').value='#submit'; " +
      "document.getElementById('scenario-replacement').value='#candidate'; " +
      "document.getElementById('scenario-approve').checked=true; " +
      // Programmatic property assignment alone does not fire a real user's
      // checkbox change event. Exercise the consent-gated renderer path.
      "document.getElementById('scenario-approve').dispatchEvent(new Event('change',{bubbles:true})); " +
      "const uiScenarioButton=document.getElementById('scenario-register'); " +
      "const uiScenarioButtonEnabled=!uiScenarioButton.disabled; uiScenarioButton.click(); " +
      "const uiScenarioStaged=await new Promise(resolve=>{const start=Date.now(); const tick=()=>{ " +
      "const lines=Array.from(document.querySelectorAll('#scenario-list li')).map(x=>x.textContent); " +
      "if(lines.some(x=>x.includes('smoke_ui_scenario') && x.includes('READY_TO_TEST') && x.includes('未执行')))resolve(true); " +
      "else if(Date.now()-start>3000)resolve(false); else setTimeout(tick,40); }; tick(); }); " +
      "const uiConsentConsumed=document.getElementById('scenario-approve').checked===false && uiScenarioButton.disabled; " +
      "const registeredInspect=document.getElementById('scenario-inspect-id');const selectedScenario=registeredInspect.value;" +
      "const workTabs=Array.from(document.querySelectorAll('.workspace-tabs [role=\\\"tab\\\"]'));" +
      "const contextNode=document.getElementById('scenario-context');" +
      "for(const index of [3,4,6]){workTabs[index].click();const slot=document.getElementById(['import-workspace','browser-workspace','scenario-workspace','diagnosis-workspace','candidate-workspace','restore-workspace','ai-workspace'][index]).querySelector('[data-scenario-context-slot]');if(!slot||contextNode.parentElement!==slot||registeredInspect.value!==selectedScenario)return false;}" +
      "const scenarioSelectionMoved=true; " +
      "document.getElementById('scenario-approve').checked=true; " +
      "document.getElementById('scenario-approve').dispatchEvent(new Event('change',{bubbles:true})); " +
      "const uiUnknownButtonReady=await new Promise(resolve=>{const start=Date.now();const tick=()=>{ " +
      "if(!uiScenarioButton.disabled)resolve(true);else if(Date.now()-start>3000)resolve(false); " +
      "else setTimeout(tick,40);};tick();}); " +
      "document.getElementById('scenario-id').value='smoke_login_unknown'; " +
      "document.getElementById('scenario-needs-login').checked=true; " +
      "if(uiUnknownButtonReady)uiScenarioButton.click(); " +
      "const uiUnknownConsentConsumed=document.getElementById('scenario-approve').checked===false; " +
      "const uiUnknownNotOffered=await new Promise(resolve=>{const start=Date.now();const tick=()=>{ " +
      "const lines=Array.from(document.querySelectorAll('#scenario-list li')).map(x=>x.textContent); " +
      "const listed=lines.some(x=>x.includes('smoke_login_unknown') && x.includes('UNKNOWN')); " +
      "const options=Array.from(document.getElementById('scenario-inspect-id').options); " +
      "if(listed)resolve(!options.some(x=>x.value==='smoke_login_unknown')); " +
      "else if(Date.now()-start>3000)resolve(false);else setTimeout(tick,40);};tick();}); " +
      "const historyButton=document.getElementById('scenario-history'); " +
      "const uiHistoryAvailable=!historyButton.disabled; historyButton.click(); " +
      "const uiHistoryShown=await new Promise(resolve=>{const start=Date.now();const tick=()=>{ " +
      "const summary=document.getElementById('scenario-history-summary').textContent; " +
      "if(summary.includes('尚未观察') && summary.includes('不证明脚本'))resolve(true); " +
      "else if(Date.now()-start>3000)resolve(false);else setTimeout(tick,40);};tick();}); " +
      "return {ok:s.shell === 'development-skeleton' && s.automaticRepairAvailable === false && " +
      "s.aiEnabled === false && s.automaticApplyEnabled === false && bad.ok === false && " +
      "bad.code === 'INVALID_SHAPE' && noConfig.code === 'CONFIG_NOT_SELECTED' && " +
      "noBrowser.code === 'BROWSER_NOT_RUNNING' && noStore.code === 'BROWSER_NOT_RUNNING' && noStore.tampermonkeyVerified === false && noStore.automaticPatchAllowed === false && noStop.code === 'BROWSER_NOT_RUNNING' && " +
      "noGmStart.code === 'BROWSER_NOT_RUNNING' && invalidRunAt.code === 'INVALID_OPTIONS' && " +
      "noGmStatus.code === 'NO_ACTIVE_FIXTURE' && noGmReport.code === 'NO_ACTIVE_FIXTURE' && noGmVisit.code === 'NO_ACTIVE_FIXTURE' && " +
       "noGmObserve.code === 'NO_ACTIVE_FIXTURE' && badMode.code === 'INVALID_MODE' && " +
       "noGmStop.ok === false && " +
      "newProfileWithoutChrome.code === 'CONFIG_NOT_SELECTED' && " +
      "selectedExe.ok === true && selectedProfile.ok === true && raceSerialized && " +
      "declinedProfile.code === 'NOT_AUTHORIZED' && " +
      "blockedLaunch.code === 'NOT_AUTHORIZED' && blockedLaunch.tampermonkeyVerified === false && " +
      "d.ok === true && d.script.analysis.automaticPatchAllowed === false && " +
       "noDroppedCancel.code === 'NO_ACTIVE_DROPPED_IMPORT' && activeDroppedCancel.ok === true && " +
       "abortedDrop.ok === true && abortedDrop.script.analysis.status === 'SKIPPED_CANCELLED' && " +
       "abortedDrop.script.analysis.automaticPatchAllowed === false && foreignScenario.code === 'SCRIPT_NOT_IMPORTED' && " +
      "stagedScenario.status === 'STAGED_RUNTIME_UNVERIFIED' && stagedScenario.automaticPatchAllowed === false && " +
      "stagedScenario.tampermonkeyVerified === false && dualScenario.readOnlyDomEligible === true && " +
      "dualScenario.automaticPatchAllowed === false && badDualScenario.code === 'INVALID_REQUEST' && " +
      "noScenarioInspect.code === 'BROWSER_NOT_RUNNING' && " +
      "noHistory.ok === true && noHistory.currentStatus === 'UNTESTED' && noHistory.events.length === 0 && " +
      "noHistory.automaticPatchAllowed === false && invalidHistory.code === 'SCENARIO_NOT_FOUND' && " +
      "noNativeExport.code === 'NO_NATIVE_SOURCE' && singleSelectorExport.code === 'TWO_SELECTORS_REQUIRED' && " +
      "noScenarioCancel.code === 'NO_ACTIVE_OBSERVATION' && invalidScenarioInspect.code === 'SCENARIO_NOT_FOUND' && " +
      "uiScenarioImported && uiScenarioButtonEnabled && uiScenarioStaged && uiHistoryAvailable && uiHistoryShown && " +
      "uiConsentConsumed && scenarioSelectionMoved && uiUnknownConsentConsumed && uiUnknownButtonReady && uiUnknownNotOffered && " +
      "document.getElementById('scenario-inspect-id').value === 'smoke_ui_scenario' && " +
      "document.getElementById('scenario-inspect').disabled && document.getElementById('scenario-cancel').disabled && " +
      "document.getElementById('scenario-export-manual').disabled && " +
      "noManualRestore.ok === false && noManualRestore.code === 'CANCELLED' && noInventory.ok === false && noInventory.code === 'CANCELLED' && " +
      "rendered === true && badDropReported && scanCancelReady && pendingCallbackBeforeCancel && scanCancelled && isolated && canCancel && cancelled && " +
      "document.getElementById('import-summary').textContent.includes('成功 4') && " +
      "document.getElementById('import-summary').textContent.includes('失败 2') && " +
      "document.getElementById('import-summary').textContent.includes('未处理 2') && " +
      "document.getElementById('import-summary').textContent.includes('重复 2') && " +
      "document.getElementById('cancel-import').disabled === true && " +
      "blockedAutoDomInput.ok === false && blockedAutoDomInput.code === 'INVALID_TARGET_URL' && " +
      "noNativeCancel.code === 'NO_ACTIVE_IMPORT' && idleNativeProgress.active === false && " +
      "pickingProgress.active === true && pickingProgress.phase === 'PICKING' && " +
      "pickingProgress.processed === 0 && pickingProgress.total === 0 && " +
      "Object.keys(pickingProgress).every(k=>['active','phase','processed','total','accepted','duplicates','failed'].includes(k)) && " +
      "settledProgress.active === false && rejectedOverlap.errors[0].code === 'IMPORT_BUSY' && " +
       "blockedImportDuringBrowserPicker.errors[0].code === 'IMPORT_BUSY' && " +
       "blockedDropDuringBrowserPicker.code === 'IMPORT_BUSY' && " +
       "browserPickerFinished.ok === true && " +
       "blockedBrowserDuringNativePicker.code === 'BROWSER_BUSY' && " +
       "blockedLaunchDuringNativePicker.code === 'BROWSER_BUSY' && " +
       "blockedDroppedOverlap.code === 'IMPORT_BUSY' && requestedNativeCancel.ok && " +
      "cancelledNativeFiles.canceled && cancelledNativeFiles.scripts.length === 0 && " +
      "requestedFolderCancel.ok && cancelledNativeFolder.canceled && " +
      "cancelledNativeFolder.scripts.length === 0 && " +
      "nativeFiles.scripts.length === 1 && folderFiles.scripts.length === 1 && " +
      "nativeFiles.scripts[0].filename === 'approved.user.js' && d.script.filename === 'smoke.user.js' && " +
      "a.security.sandboxed === true && " +
      "a.security.isolated === true, droppedCancelReadStarted:firstReadDidStart, " +
      "droppedCancelAcknowledged:cancelled, " +
      "droppedCancelSummaryCorrect:['成功 4','失败 2','未处理 2','重复 2'].every(label=>document.getElementById('import-summary').textContent.includes(label)), " +
      "keys:Object.keys(a).sort(),nativeHash:nativeFiles.scripts[0]?.sha256}; })()",
      true
    ) as { ok?: boolean; keys?: string[]; nativeHash?:string;
      droppedCancelReadStarted?:boolean;droppedCancelAcknowledged?:boolean;
      droppedCancelSummaryCorrect?:boolean };
    // TASK-009/012/017: a later, independently native-picked byte-identical
    // .user.js must become the exact local source for subsequent manual export.
    // Earlier hash-only path affinity silently retained the OLD pathname.
    if(!probe?.nativeHash||!nativeImportedPaths.has(probe.nativeHash))
      throw new Error('NATIVE_SOURCE_INITIAL_BINDING_UNAVAILABLE');
    nativeFilePickerPath=reselectedSource;
    const reselected=await win.webContents.executeJavaScript(
      'window.healer.chooseFiles()') as {scripts:{sha256:string}[]};
    if(reselected.scripts.length!==1||reselected.scripts[0].sha256!==probe.nativeHash||
       nativeImportedPaths.get(probe.nativeHash)!==reselectedSource)
      throw new Error('NATIVE_RESELECTED_SOURCE_NOT_ACTIVE');
    // TASK-011 / TEST-020/021/026: true desktop renderer -> preload ->
    // native OS pickers -> TWO simulated explicit consents -> safe native
    // restore on disposable Windows fixture paths. This test must never use
    // actual user Chrome, scripts or Home folders.
    const manualSource=join(fixtureDir,'manual-smoke.user.js');
    const manualBackupDirectory=join(fixtureDir,'manual-backups');
    mkdirSync(manualBackupDirectory);
    const oldBytes=Buffer.from('// ==UserScript==\n// @name Smoke Original\n// ==/UserScript==\n');
    const editedBytes=Buffer.from('// ==UserScript==\n// @name Smoke Edited\n// ==/UserScript==\n');
    writeFileSync(manualSource,oldBytes);
    const independentBackup=await createVerifiedBackupOnly({
      sourcePath:manualSource,backupDirectory:manualBackupDirectory,
      expectedSha256:createHash('sha256').update(oldBytes).digest('hex'),
      userApproved:true
    });
    if(independentBackup.status!=='BACKUP_ONLY')
      throw new Error('MANUAL_RESTORE_FIXTURE_BACKUP_FAILED');
    const manualBackup=join(manualBackupDirectory,independentBackup.backupFileName);
    let nativePickedIntentPath:string|undefined;
    writeFileSync(manualSource,editedBytes);
    Object.defineProperty(dialog,'showOpenDialog',{
      configurable:true,writable:true,
      value:async(_window:unknown,options:{title?:string})=>{
        if(options.title?.startsWith('手动恢复：选择要被替换'))
          return {canceled:false,filePaths:[manualSource]};
        if(options.title?.startsWith('手动恢复：选择本应用生成'))
          return {canceled:false,filePaths:[manualBackup]};
        if(options.title?.startsWith('只读核对：选择目前的'))
          return {canceled:false,filePaths:[manualSource]};
        if(options.title?.startsWith('只读核对：选择先前生成的'))
          return {canceled:!nativePickedIntentPath,
            filePaths:nativePickedIntentPath?[nativePickedIntentPath]:[]};
        return {canceled:true,filePaths:[]};
      }
    });
    Object.defineProperty(dialog,'showMessageBox',{
      configurable:true,writable:true,
      value:async(_window:unknown,options:{message?:string})=>({
        response:options.message?.startsWith('手动恢复原始脚本')||
          options.message?.startsWith('最终确认：')||
          options.message?.startsWith('只读核对已有的恢复意图')?0:1,
        checkboxChecked:false
      })
    });
    const uiManualRestored=await win.webContents.executeJavaScript(
      "(async()=>{const button=document.getElementById('restore-manual-original');"+
      "const notice=document.getElementById('restore-manual-result');"+
      "if(!button||!notice||button.disabled)return false;button.click();"+
      "return await new Promise(resolve=>{const start=Date.now();"+
      "const tick=()=>{if(notice.textContent.includes('本机原字节手动恢复成功'))"+
      "return resolve(!button.disabled);"+
      "if(notice.textContent.includes('手动恢复未完成')||Date.now()-start>6000)"+
      "return resolve(false);setTimeout(tick,30);};tick();});})()",
      true
    ) as boolean;
    if(!uiManualRestored||!readFileSync(manualSource).equals(oldBytes))
      throw new Error('MANUAL_RESTORE_REAL_ELECTRON_UI_FAILED');
    const generated=await win.webContents.executeJavaScript(
      "document.getElementById('restore-manual-result').textContent",
      true
    ) as string;
    const nameMatch=/被替换版本已单独保留为：([^；]+)；恢复意图记录：([^。]+)。/.exec(generated);
    if(!nameMatch||!readFileSync(join(manualBackupDirectory,nameMatch[1])).equals(editedBytes))
      throw new Error('MANUAL_RESTORE_DISPLACED_COPY_MISSING');
    const intent=JSON.parse(readFileSync(join(manualBackupDirectory,nameMatch[2]),'utf8')) as {
      state?:string;automaticPatchAllowed?:boolean;automaticRollbackAllowed?:boolean
    };
    if(intent.state!=='RESTORE_INTENT_UNVERIFIED'||
       intent.automaticPatchAllowed!==false||intent.automaticRollbackAllowed!==false)
      throw new Error('MANUAL_RESTORE_INTENT_NOT_SAFE');
    const repeat=await win.webContents.executeJavaScript(
      'window.healer.restoreManualOriginal()',true
    ) as {ok?:boolean;code?:string};
    if(repeat.ok!==false||repeat.code!=='SOURCE_UNCHANGED'||
       !readFileSync(manualSource).equals(oldBytes))
      throw new Error('MANUAL_RESTORE_REPEAT_MUST_FAIL_CLOSED');
    nativePickedIntentPath=join(manualBackupDirectory,nameMatch[2]);
    const beforeInspectionSource=readFileSync(manualSource);
    const beforeInspectionJournal=readFileSync(nativePickedIntentPath);
    const beforeInspectionInventory=readdirSync(manualBackupDirectory).sort();
    const wrongArgs=await win.webContents.executeJavaScript(
      "window.healer.inspectRestoreIntent('not-allowed')",true
    ) as {ok?:boolean;code?:string;status?:string;sourceState?:string};
    // The no-argument preload bridge intentionally drops unexpected
    // JavaScript arguments. Verify they never become native path authority.
    if(wrongArgs.ok!==true||wrongArgs.status!=='RESTORE_INTENT_OBSERVED_READ_ONLY'||
       wrongArgs.sourceState!=='ORIGINAL_PRESENT')
      throw new Error('RESTORE_INSPECTION_BRIDGE_ARGUMENT_ISOLATION_FAILED');
    const inspectedByRenderer=await win.webContents.executeJavaScript(
      "(async()=>{const button=document.getElementById('restore-inspect-intent');"+
      "const notice=document.getElementById('restore-inspect-result');"+
      "if(!button||!notice||button.disabled)return false;button.click();"+
      "return await new Promise(resolve=>{const start=Date.now();"+
      "const tick=()=>{if(notice.textContent.includes('只读核对：当前本地文件的原版字节与恢复意图一致'))"+
      "return resolve(!button.disabled);"+
      "if(notice.textContent.includes('只读核对未完成')||Date.now()-start>6000)"+
      "return resolve(false);setTimeout(tick,30);};tick();});})()",
      true
    ) as boolean;
    const directInspection=await win.webContents.executeJavaScript(
      'window.healer.inspectRestoreIntent()',true
    ) as {ok?:boolean;status?:string;sourceState?:string;sourcePath?:string;originalSha256?:string};
    if(!inspectedByRenderer||directInspection.ok!==true||
       directInspection.status!=='RESTORE_INTENT_OBSERVED_READ_ONLY'||
       directInspection.sourceState!=='ORIGINAL_PRESENT'||
       'sourcePath' in directInspection||'originalSha256' in directInspection||
       !readFileSync(manualSource).equals(beforeInspectionSource)||
       !readFileSync(nativePickedIntentPath).equals(beforeInspectionJournal)||
       JSON.stringify(readdirSync(manualBackupDirectory).sort())!==
         JSON.stringify(beforeInspectionInventory))
      throw new Error('RESTORE_INSPECTION_READONLY_ELECTRON_UI_FAILED');

    Object.defineProperty(dialog, 'showOpenDialog', {configurable: true, writable: true, value: nativeDialog});
    Object.defineProperty(dialog, 'showMessageBox', {configurable: true, writable: true, value: nativeConsent});
    const droppedCheckpointSmokeState=await win.webContents.executeJavaScript(
      "(async()=>{const zone=document.getElementById('drop-area');"+
      "const idle=()=>document.getElementById('cancel-import')?.disabled===true&&"+
      "document.getElementById('choose-files')?.disabled===false&&"+
      "document.getElementById('choose-folder')?.disabled===false&&"+
      "document.getElementById('select-files')?.disabled===false&&"+
      "!document.getElementById('import-summary')?.textContent.includes('正在导入');"+
      "const readyAt=Date.now();while(Date.now()-readyAt<3000&&!idle())"+
      "await new Promise(resolve=>setTimeout(resolve,30));"+
      "if(!idle())return 'UI_BUSY_BEFORE_DROP';"+
      "if(!zone||typeof DataTransfer!=='function')return 'DROP_API_UNAVAILABLE';"+
      "const transfer=new DataTransfer();"+
      "transfer.items.add(new File(['// ==UserScript==\\n// @name checkpoint smoke\\n// ==/UserScript==\\ndocument.querySelector(\\\"#checkpoint-smoke\\\");\\n'],"+
      "'checkpoint-smoke.user.js',{type:'text/plain'}));"+
      "const nonce=Date.now().toString(36)+Math.random().toString(36).slice(2);"+
      "const fileName='checkpoint-smoke-'+nonce+'.user.js';"+
      "const source=(await transfer.files[0].text())+'\\n// '+nonce;"+
      "transfer.items.clear();"+
      "transfer.items.add(new File([source],fileName,{type:'text/plain'}));"+
      "const priorCount=document.querySelectorAll('#import-list li').length;"+
      "zone.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:transfer}));"+
      "let fileRow=-1,checkpointRow=-1;const start=Date.now();"+
      "while(Date.now()-start<10000){"+
      "const lines=Array.from(document.querySelectorAll('#import-list li')).slice(priorCount).map(row=>row.textContent||'');"+
      "fileRow=lines.findIndex(text=>text.startsWith(fileName+': '));"+
      "checkpointRow=lines.findIndex(text=>text.includes('只读 AST 批处理检查点已保存'));"+
      "if(fileRow>=0&&checkpointRow>fileRow&&idle())return 'CHECKPOINT_SAVED';"+
      "await new Promise(resolve=>setTimeout(resolve,30));}"+
      "if(fileRow<0)return 'DROPPED_FILE_NOT_REPORTED';"+
      "if(checkpointRow<=fileRow)return 'CHECKPOINT_NOT_REPORTED';"+
      "if(!idle())return 'UI_BUSY_AFTER_DROP';return 'INCOMPLETE_RESULT';})()",
      true
    ) as string;
    if(droppedCheckpointSmokeState!=='CHECKPOINT_SAVED')
      throw new Error('SHELL_SMOKE_DROPPED_BATCH_'+droppedCheckpointSmokeState);
    rmSync(fixtureDir, {recursive: true, force: true});
    rmSync(reselectedSourceDir, {recursive: true, force: true});
    if(probe?.droppedCancelReadStarted!==true)
      throw new Error('SHELL_SMOKE_DROPPED_FIRST_READ_NOT_STARTED');
    if(probe?.droppedCancelAcknowledged!==true)
      throw new Error('SHELL_SMOKE_DROPPED_CANCEL_FAILED');
    if(probe?.droppedCancelSummaryCorrect!==true)
      throw new Error('SHELL_SMOKE_DROPPED_CANCEL_SUMMARY_FAILED');
    if(!probe?.ok)throw new Error('SHELL_SMOKE_BEHAVIORAL_PROBE_FAILED');
    if (probe.keys?.join(',') !==
        'acknowledgeDroppedImportRecovery,addDroppedImportBatch,beginDroppedImportBatch,cancelDroppedImport,cancelNativeImport,cancelScenarioInspection,chooseChrome,chooseFiles,chooseFolder,chooseProfile,connectExistingChrome,createProfile,diagnoseImportedBatch,disconnectExistingChrome,discoverNativeAiModels,exportImportedDomCandidate,exportManualScenario,finishDroppedImportBatch,getImportedDomProgress,getNativeImportProgress,getStatus,gmProbeStatus,importDropped,inspectRestoreIntent,inspectRestoreInventory,inspectScenario,inspectTampermonkey,observeGmFixture,openTampermonkeyStore,readScenarioHistory,recoverDroppedImportBatch,registerScenario,requestNativeAiReview,restoreManualOriginal,saveGmReport,security,startBrowser,startGmProbe,stopBrowser,stopGmProbe,validateConfig,visitGmFixture') {
      throw new Error('SHELL_SMOKE_PRELOAD_KEY_INVENTORY_FAILED');
    }
    // TASK-007/TEST-017: a stopped GM fixture must immediately restore the
    // renderer controls. Only renderer state is staged; the real preload IPC
    // reports no active fixture and never touches a user browser or script.
    const gmStopControls=await win.webContents.executeJavaScript(
      "(async()=>{browserConnected=true;gmProbeActive=true;browserControls();"+
      "const stop=document.getElementById('gm-probe-stop');"+
      "const start=document.getElementById('gm-probe-start');"+
      "const runAt=document.getElementById('gm-run-at');"+
      "const visit=document.getElementById('gm-probe-visit-broken');"+
      "const observe=document.getElementById('gm-probe-observe-fixed');"+
      "const result=document.getElementById('gm-probe-result');"+
      "const before=!stop.disabled&&start.disabled&&runAt.disabled;stop.click();"+
      "return await new Promise(resolve=>{const started=Date.now();const tick=()=>{"+
      "if(result.textContent.includes('没有活动的本机测试服务')||Date.now()-started>3000){"+
      "const passed=before&&result.textContent.includes('没有活动的本机测试服务')&&"+
      "!start.disabled&&!runAt.disabled&&stop.disabled&&visit.disabled&&observe.disabled;"+
      "browserConnected=false;gmProbeActive=false;browserControls();resolve(passed);"+
      "}else setTimeout(tick,30);};tick();});})()",true
    ) as boolean;
    if(!gmStopControls)throw new Error('GM_PROBE_STOP_CONTROLS_FAILED');
    // TASK-007/TEST-017/026 RED: native stop must be reachable from the
    // renderer during an in-progress GM fixture start, BEFORE gmProbeActive.
    // Stage only disposable main-process AbortController state; no browser,
    // extension or user script is started by this negative-to-positive smoke.
    const pendingGmController=new AbortController();
    gmStartInProgress=true;
    gmStartAbort=pendingGmController;
    let pendingGmStopControls=false;
    try {
      pendingGmStopControls=await win.webContents.executeJavaScript(
        "(async()=>{browserConnected=true;browserBusy=true;gmProbeActive=false;"+
        "if(typeof gmProbeStarting==='undefined'){browserBusy=false;browserConnected=false;"+
        "browserControls();return false;}"+
        "gmProbeStarting=true;browserControls();"+
        "const stop=document.getElementById('gm-probe-stop');"+
        "const result=document.getElementById('gm-probe-result');"+
        "const allowed=!stop.disabled;if(allowed)stop.click();"+
        "return await new Promise(resolve=>{const began=Date.now();const tick=()=>{"+
        "if(result.textContent.includes('本机测试服务已请求关闭')||Date.now()-began>3000){"+
        "const passed=allowed&&result.textContent.includes('本机测试服务已请求关闭');"+
        "gmProbeStarting=false;browserBusy=false;browserConnected=false;"+
        "browserControls();resolve(passed&&stop.disabled);"+
        "}else setTimeout(tick,30);};tick();});})()",true
      ) as boolean;
    } finally {
      gmStartInProgress=false;
      gmStartAbort=null;
    }
    if(!pendingGmStopControls||!pendingGmController.signal.aborted)
      throw new Error('GM_PROBE_PENDING_START_STOP_FAILED');


    // TASK-017 / TEST-022: after native NO_ACTIVE_FIXTURE, renderer actions
    // must revoke stale controls/links rather than presenting a live session.
    // This uses the genuine sandbox preload IPC; no Chrome or manager is started.
    const staleFixtureControls=await win.webContents.executeJavaScript(
      "(async()=>{const ids=['gm-probe-save-report','gm-probe-visit-broken','gm-probe-observe-fixed'];"+
      "const links=document.getElementById('gm-probe-links');"+
      "const visit=document.getElementById('gm-probe-visit-broken');"+
      "const stop=document.getElementById('gm-probe-stop');"+
      "let passed=true;try{for(const id of ids){"+
      "browserConnected=true;gmProbeActive=true;browserControls();links.textContent='STALE_TEST_LINK';"+
      "const button=document.getElementById(id);"+
      "if(!button||button.disabled){passed=false;break;}button.click();"+
      "const settled=await new Promise(resolve=>{const since=Date.now();"+
      "const poll=()=>{if(!browserBusy||Date.now()-since>3000)resolve(!browserBusy);"+
      "else setTimeout(poll,20);};setTimeout(poll,20);});"+
      "if(!settled||gmProbeActive||links.textContent!==''||!visit.disabled||!stop.disabled){"+
      "passed=false;break;}}return passed;"+
      "}finally{browserConnected=false;gmProbeActive=false;links.textContent='';browserControls();}})()",
      true
    ) as boolean;
    if(!staleFixtureControls)
      throw new Error('GM_PROBE_STALE_FIXTURE_CONTROLS_FAILED');

    // TEST-022/026: real sandbox renderer-preload IPC cancellation policy.
    const uiCancelReady=await win.webContents.executeJavaScript(
      "(() => {const el=document.getElementById('scenario-cancel');"+
      "manualExportBusy=true;browserControls();const active=!el.disabled;"+
      "manualExportBusy=false;browserControls();return active&&el.disabled;})()"
    ) as boolean;
    scenarioObserveController=new AbortController();
    scenarioObserveInProgress=true;
    manualExportInProgress=true;
    const beforeCommit=await win.webContents.executeJavaScript(
      'window.healer.cancelScenarioInspection()') as {ok:boolean;status?:string};
    const preCommitAborted=scenarioObserveController.signal.aborted;
    scenarioObserveController=new AbortController();
    manualExportCommitInProgress=true;
    const duringCommit=await win.webContents.executeJavaScript(
      'window.healer.cancelScenarioInspection()') as {ok:boolean;code?:string};
    const commitUnaffected=!scenarioObserveController.signal.aborted;
    manualExportCommitInProgress=false;
    scenarioObserveInProgress=false;
    manualExportInProgress=false;
    scenarioObserveController=null;
    if(!uiCancelReady||beforeCommit.ok!==true||
       beforeCommit.status!=='OBSERVATION_CANCEL_REQUESTED'||
       !preCommitAborted||duringCommit.ok!==false||
       duringCommit.code!=='EXPORT_WRITE_ALREADY_STARTED'||!commitUnaffected)
      throw new Error('MANUAL_EXPORT_CANCEL_GATE_FAILED');
    // TASK-013/TEST-022: exercise abandoned-batch cleanup only after the
    // existing renderer smoke has completed, so the reload cannot disturb
    // its in-flight UI assertions or event listeners.
    const abandonedDroppedBatch=await win.webContents.executeJavaScript(
      "(async()=>{const a=window.healer;const started=await a.beginDroppedImportBatch();"+
      "if(!started.ok||typeof started.batchId!=='string')return false;"+
      "const recoveryNonce=Date.now().toString(36)+Math.random().toString(36).slice(2);"+
      "const bytes=new TextEncoder().encode('// ==UserScript==\\n// @name abandoned '+recoveryNonce+'\\n// ==/UserScript==\\n// '+recoveryNonce+'\\n');"+
      "const appended=await a.addDroppedImportBatch(started.batchId,'abandoned.user.js',bytes);"+
      "return appended.ok===true;})()"
    ) as boolean;
    if(!abandonedDroppedBatch)throw new Error('DROPPED_BATCH_RELOAD_SETUP_FAILED');
    await win.webContents.loadFile(uiFile);
    const recoveredDroppedBatch=await win.webContents.executeJavaScript(
      "(async()=>{const a=window.healer;const start=Date.now();let started=null;"+
      "while(Date.now()-start<10000){"+
      "const lines=Array.from(document.querySelectorAll('#import-list li')).map(row=>row.textContent||'');"+
      "if(lines.some(text=>text.startsWith('abandoned.user.js:'))&&"+
      "lines.some(text=>text.includes('只读 AST 批处理检查点已保存'))){"+
      "const attempt=await a.beginDroppedImportBatch();"+
      "if(attempt.ok&&typeof attempt.batchId==='string'){started=attempt;break;}"+
      "if(attempt.code!=='IMPORT_RECOVERY_PENDING')return false;}"+
      "await new Promise(resolve=>setTimeout(resolve,30));}"+
      "if(!started)return false;"+
      "const finished=await a.finishDroppedImportBatch(started.batchId);"+
      "if(!finished.ok||typeof finished.recoveryId!=='string')return false;"+
      "const acknowledged=await a.acknowledgeDroppedImportRecovery(finished.recoveryId);"+
      "return acknowledged.ok===true;})()"
    ) as boolean;
    if(!recoveredDroppedBatch)throw new Error('DROPPED_BATCH_RELOAD_RECOVERY_OR_ACK_FAILED');
    const receipt = process.env.UAH_SMOKE_RECEIPT;
    if (!receipt) throw new Error('SHELL_SMOKE_RECEIPT_NOT_CONFIGURED');
    writeFileSync(receipt, JSON.stringify({
      shell: 'development-skeleton',
      preloadIpcVerified: true,
      rendererSandboxVerified: true,
      automaticRepairAvailable: false,
      // For isolated packaging smoke only: verify actual Electron userData
      // identity, portability and uninstall retention. Not exposed over IPC.
      userDataDirectory: app.getPath('userData')
    }), { encoding: 'utf-8', flag: 'wx' });
    app.exit(0);
    return;
  }
  if (!win.isDestroyed()) win.show();
}

app.whenReady().then(async () => {
  loadRememberedPaths();
  // Shell has no need for permissions. Explicit denial prevents accidental privilege creep.
  session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  registerSafeIpc();
  await createMainWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) void createMainWindow();
  });
}).catch(error => {
  // Only the disposable GitHub Windows smoke fixture may emit this narrow,
  // allowlisted error identifier; never print paths, URLs, script bytes or
  // arbitrary exception text to CI logs. Production behavior is unchanged.
  if(process.argv.includes('--uahtest-shell-only')&&
     process.env.GITHUB_ACTIONS==='true'){
    const message=error instanceof Error?error.message:'';
    const code=/^[A-Z][A-Z0-9_]{4,90}$/.test(message)?message:'UNKNOWN';
    const receipt=process.env.UAH_SMOKE_RECEIPT;
    try{if(receipt)writeFileSync(receipt+'.failure',code,{encoding:'utf8',flag:'wx'});}
    catch{/* Diagnostics must not mask the actual smoke failure. */}
    app.exit(1);
    return;
  }
  process.exitCode = 1;
  app.quit();
});

app.on('before-quit',()=>{
  nativeRestoreController?.abort();
  nativeAiDiscoveryController?.abort();
  nativeImportController?.abort();
  pendingDroppedImportRecovery?.controller.abort();
  pendingDroppedImportRecovery=null;
  droppedImportBatchSession?.batch.finish();
  droppedImportBatchSession=null;
  droppedImportController?.abort();
  droppedImportController=null;
  stopAllBrowserSessions();
});
app.on('window-all-closed', () => {
  stopAllBrowserSessions();
  if (process.platform !== 'darwin') app.quit();
});
