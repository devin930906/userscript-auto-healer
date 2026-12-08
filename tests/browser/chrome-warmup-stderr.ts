export type ChromeWarmupStderrCategory=
  'GPU'|'PROFILE'|'SANDBOX'|'SINGLETON'|'OTHER';
export type ChromeWarmupStderrSource=
  'GPU_INIT'|'GPU_PROCESS'|'PROFILE'|'SANDBOX'|'SINGLETON'|'OTHER';

export interface ChromeWarmupStderrSummary {
  readonly warning:boolean;
  readonly error:boolean;
  readonly fatal:boolean;
  readonly warningCategories:ReadonlyArray<ChromeWarmupStderrCategory>;
  readonly errorCategories:ReadonlyArray<ChromeWarmupStderrCategory>;
  readonly fatalCategories:ReadonlyArray<ChromeWarmupStderrCategory>;
  readonly warningSources:ReadonlyArray<ChromeWarmupStderrSource>;
  readonly errorSources:ReadonlyArray<ChromeWarmupStderrSource>;
  readonly fatalSources:ReadonlyArray<ChromeWarmupStderrSource>;
}

/** A GPU-disabled Profile warmup is a local diagnostic variable only. */
export function shouldDisableGpuForLocalProfileWarmup(
  platform:string,localOptIn:string|undefined,requested:string|undefined,
  githubActions:string|undefined
):boolean{
  return platform==='win32'&&localOptIn==='true'&&requested==='true'&&
    githubActions!=='true';
}

/**
 * Permit the real owned-CDP fixture locally only with explicit opt-ins and a
 * caller-provided temporary root. The test separately canonicalizes the root.
 */
export function shouldRunLocalOwnedChromeBootstrapDiagnostic(
  platform:string,githubActions:string|undefined,localOptIn:string|undefined,
  bootLogOptIn:string|undefined,runnerTemp:string|undefined
):boolean{
  return platform==='win32'&&githubActions!=='true'&&localOptIn==='true'&&
    bootLogOptIn==='true'&&typeof runnerTemp==='string'&&runnerTemp.length>0;
}

/**
 * Reduce disposable test-owned Chrome stderr to fixed severity and category
 * labels. Raw chunks are processed in bounded windows and never returned or
 * written to disk; a partial line is retained only until the next chunk.
 */
export function createBoundedChromeWarmupStderrObserver():{
  observe(chunk:Buffer|string):void;
  finish():void;
  summary:()=>ChromeWarmupStderrSummary;
} {
  let tail='';
  let warning=false,error=false,fatal=false;
  const warningCategories=new Set<ChromeWarmupStderrCategory>();
  const errorCategories=new Set<ChromeWarmupStderrCategory>();
  const fatalCategories=new Set<ChromeWarmupStderrCategory>();
  const warningSources=new Set<ChromeWarmupStderrSource>();
  const errorSources=new Set<ChromeWarmupStderrSource>();
  const fatalSources=new Set<ChromeWarmupStderrSource>();
  const classify=(line:string):void=>{
    const prefix=/^\[\d+:\d+:(?:\d{4}\/\d{6}(?:\.\d+)?:)?(WARNING|ERROR|FATAL)(?::([a-z0-9_]+\.cc)\(\d{1,6}\))?\]/i.exec(line);
    const severity=prefix?.[1]?.toUpperCase();
    if(!severity)return;
    const targets=severity==='WARNING'?warningCategories:
      severity==='ERROR'?errorCategories:fatalCategories;
    const targetSources=severity==='WARNING'?warningSources:
      severity==='ERROR'?errorSources:fatalSources;
    if(severity==='WARNING')warning=true;
    else if(severity==='ERROR')error=true;
    else fatal=true;
    const lower=line.toLowerCase();
    let matchedCategory=false;
    if(lower.includes('gpu')){targets.add('GPU');matchedCategory=true;}
    if(lower.includes('sandbox')){targets.add('SANDBOX');matchedCategory=true;}
    if(lower.includes('singleton')){targets.add('SINGLETON');matchedCategory=true;}
    if(lower.includes('profile')||lower.includes('user_data_dir')){
      targets.add('PROFILE');
      matchedCategory=true;
    }
    if(!matchedCategory)targets.add('OTHER');
    // Keep only a fixed source class extracted from the Chromium log prefix;
    // never retain the C++ filename, line number, path or message body.
    const sourceName=prefix?.[2]?.toLowerCase();
    if(sourceName){
      if(sourceName==='gpu_init.cc')targetSources.add('GPU_INIT');
      else if(sourceName.startsWith('gpu_'))targetSources.add('GPU_PROCESS');
      else if(sourceName.startsWith('sandbox_'))targetSources.add('SANDBOX');
      else if(sourceName.includes('singleton'))targetSources.add('SINGLETON');
      else if(sourceName.includes('profile'))targetSources.add('PROFILE');
      else targetSources.add('OTHER');
    }
  };
  const consume=(text:string):void=>{
    const lines=text.split(/\r?\n/);
    tail=lines.pop()?.slice(-512)??'';
    for(const line of lines)classify(line);
  };
  return {
    observe(chunk:Buffer|string):void{
      const bounded=Buffer.isBuffer(chunk)
        ?chunk.subarray(Math.max(0,chunk.byteLength-4096))
        :Buffer.from(chunk.slice(-4096));
      consume(tail+bounded.toString('utf8'));
    },
    finish():void{
      if(tail)classify(tail);
      tail='';
    },
    summary():ChromeWarmupStderrSummary{
      const order:ReadonlyArray<ChromeWarmupStderrCategory>=
        ['GPU','PROFILE','SANDBOX','SINGLETON','OTHER'];
      const sourceOrder:ReadonlyArray<ChromeWarmupStderrSource>=
        ['GPU_INIT','GPU_PROCESS','PROFILE','SANDBOX','SINGLETON','OTHER'];
      return {
        warning,error,fatal,
        warningCategories:order.filter(category=>warningCategories.has(category)),
        errorCategories:order.filter(category=>errorCategories.has(category)),
        fatalCategories:order.filter(category=>fatalCategories.has(category)),
        warningSources:sourceOrder.filter(source=>warningSources.has(source)),
        errorSources:sourceOrder.filter(source=>errorSources.has(source)),
        fatalSources:sourceOrder.filter(source=>fatalSources.has(source))
      };
    }
  };
}
