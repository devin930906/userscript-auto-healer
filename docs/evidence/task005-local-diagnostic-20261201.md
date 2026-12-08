# TASK-005 本机诊断收据（2026-12-01）

## 项目与基线

- 仓库：`devin930906/userscript-auto-healer`
- 目标 Issue：[#510 / TASK-005](https://github.com/devin930906/userscript-auto-healer/issues/510)，远端仍为 Open。
- 本机工作树分支：`codex/task005-local-stable-20261201`
- 工作树基线：`f667c36951a82716f3ffc857d1271c676df21ba0`，对应本次核实的 GitHub `main`。
- 本机阶段提交：`cdeb221d543b6e4d4d6a80bf28070b01fddeae6d`。仅存在于本机任务分支，尚未推送。
- 本机环境：Windows、PowerShell 7.6.9、Node.js 26.12.1、npm 11.20.0。Chrome 安装程序 Authenticode 状态为 `Valid`。

## 本轮实施

- 将 `launchApprovedIsolatedChrome` 的显式 headless 诊断扩展到一个受限本机路径。只有设置本机专用 opt-in，且选定 Profile 是规范化临时根目录下的真实目录时才允许启动；最终启动前会再次验证 Profile 路径。
- 保留 GitHub Actions 手动诊断路径、Chrome 签名核查、用户批准、CDP 所有权及 WebSocket 身份检查、原 20 秒启动期限和失败关闭行为。不会因本机诊断而放宽生产启动行为。
- 增加 `scripts/Invoke-Task005LocalDiagnostic.ps1`，它通过 `$PSScriptRoot` 定位仓库、运行本机 build 和冷／预热 Profile 对照、恢复本进程环境变量，并只清理自己在系统临时目录下建立的目录。
- 当前分支改动包括 `src/browser/owned-chrome.ts`、`tests/browser/owned-chrome.test.ts`、`docs/TEST-QUALITY-PLAN.md`、本收据、`docs/DEVELOPMENT-PROGRESS.md` 和上述本机诊断脚本。

## 本机验证

- `npm ci --ignore-scripts --cache .npm-cache --no-audit --no-fund`：成功，安装 17 个锁定依赖；缓存指定到工作树内，没有更改全局 npm 配置。
- `npm run build`：通过。
- TASK-005 定向回归：56 通过、0 失败、4 个真实浏览器场景按授权条件跳过。
- 全量 `npm test`：1,347 项，1,334 通过、1 失败、12 跳过。唯一失败为 TEST-003 创建 symlink 时 Windows 返回 `EPERM`；其他相关测试记录了本机 symlink 权限不可用。未修改系统权限或 Developer Mode。
- 新增本机诊断边界测试：验证临时根目录内的明确 opt-in 可启动 headless 测试实例，目录外的 Profile 在 spawn 前被拒绝。
- `scripts/Invoke-Task005LocalDiagnostic.ps1`：使用 PowerShell 7.6.9 解析，0 个语法错误；文件已核对 UTF-8 BOM。为避免重复启动同一失败的本机 Chrome 预热样本，本轮未执行此包装脚本本身；等价 Node 测试调用已实际运行。

## 实际 Chrome 对照结果

- 本机 opt-in 与规范化 `RUNNER_TEMP` 检查通过后，诊断启动了测试独占 Profile 的无 CDP 预初始化阶段。
- 预初始化 Chrome 进程退出码为 `2147483651`，未达到测试要求的正常退出。对照在 Profile 预热步骤终止，尚未运行冷 Profile 和预热后 Profile 的 CDP 启动比较。
- 这是本次本机诊断环境的预热失败，不等于 Issue #510 记录的间歇性 `CDP_TIMEOUT`，也没有建立两者的因果关系。没有依据调整 Chrome 启动参数、重试策略或超时。
- 该轮只使用新建临时 Profile，测试的进程清理钩子执行后由外层命令移除临时根目录；没有访问或修改日常 Chrome Profile、扩展或用户脚本。

### 追加本机环境对照（2026-12-01）

- 命令：`pwsh -NoLogo -NoProfile -File .\scripts\Invoke-Task005LocalDiagnostic.ps1 -DisableGpuForProfileWarmup`，工作目录为独立 TASK-005 工作树。
- `npm run build` 通过。隔离 Profile 预热仍以退出码 `2147483651` 失败（测试约 25.5 秒），因此没有进入冷 Profile 与预热 Profile 的 CDP 两臂比较。
- 该次设置只作用于测试用、无 CDP 的预热 Chrome 命令，摘要确认 `GPU=DISABLED`；退出结果未改变。经限类别收集的 stderr 摘要为 `warning=false`、`error=true`、`fatal=true`，错误类别 `GPU/PROFILE/SANDBOX/OTHER`，致命类别 `GPU`。原始 stderr 未写入磁盘或输出到日志。
- GPU 禁用不是产品启动参数修复，也没有证明当前失败与原始 `CDP_TIMEOUT` 同因。未改变生产启动标记、授权条件、Profile 所有权、PID/端点/WebSocket 核查、重试或超时。
- 当前 Codex 命令身份为 `desktop-gmi4mrs\CodexSandboxOnline`；Windows OS CIM 查询返回 `Access denied`。只读 Application 事件查询未取得可用记录，无法从本地事件日志确认 Chrome 的故障模块。
- 诊断代码独立审查修复了两项边界：超时路径刷新受限 stderr 尾片段后再输出类别摘要；GPU 变量在 `GITHUB_ACTIONS=true` 时被拒绝。随后独立复审无剩余发现。

### 读取历史失败/成功样本与真实本机 CDP 启动（2026-12-01）

- 只读读取 GitHub Actions 原始日志：失败 run [#40942588922](https://github.com/devin930906/userscript-auto-healer/actions/runs/40942588922) 的 TEST-006/008/009 第 108 项以 `CDP_TIMEOUT` 失败；阶段计数为 `FETCH_REFUSED=76`、`FETCH_TIMEOUT=1`、`CHILD_RUNNING_NO_CDP=1`，固定端口标记为 `state=1 endpointMarker=0`。这是原始间歇性失败的记录，不能由本机其它错误替代。
- 后续 Windows 成功对照 [#46119855584](https://github.com/devin930906/userscript-auto-healer/actions/runs/46119855584) 的三次自管 Chrome 样本都通过；启动 stderr marker 在约 T0..1s 被观察到，`CDP_VERSION_PARSED` 落于 t1，固定端口仍为 `endpointMarker=0`。这与历史失败跨日期、SHA 和负载，成功控制不证明旧失败已修复。
- 本机真实诊断命令：`pwsh -NoLogo -NoProfile -File .\scripts\Invoke-Task005LocalDiagnostic.ps1 -OwnedChromeBootstrap`，从工作树外的目录调用。脚本只在本机双重 opt-in 下运行现有 TEST-006/008/009，Profile 始终由测试创建在规范化 `RUNNER_TEMP`；TAP 显示跳过时包装脚本将以非零状态退出。
- 本机多次使用新建临时 Profile 和签名 Chrome 运行：部分样本到达 `CDP_VERSION_PARSED`、PID 证明和 WebSocket 证明，随后 `Target.createTarget` WebSocket 阶段失败；另一些在已解析版本及 PID 证明后，浏览器 WebSocket 连接打开并已发送 `Browser.getVersion`，接着以 `CDP_WS_SOCKET_ERROR` 失败。不同本机样本出现不同的启动后错误阶段，均未复现原始 `CDP_TIMEOUT`。
- stderr 只输出固定类别：一例为 `fatal=true`、`fatalCategories=[GPU]`、`errorCategories=[GPU,PROFILE,SANDBOX,OTHER]`；受限来源前缀未识别来源类别。原始 stderr、端点、PID、路径和 CDP 回复均未保存或输出。
- 最新诊断实现提交 `873e3fb`，本机分支仍基于 `main@f667c36951a82716f3ffc857d1271c676df21ba0`。`npm run build` 通过；七项定向测试通过；PowerShell 7 的互斥参数/环境恢复探针通过；独立审查无剩余发现。没有改变 Chrome 启动参数、20 秒期限、PID/HTTP/WebSocket 所有权检查或测试强度。

### 同一代码在获准本机执行身份下的复验（2026-12-01）

- 复验基线为 `8d2486c310e0dd366842c1041afcb73b1a1ba809`。环境为 Windows 10 Pro x64（19045）、PowerShell 7.6.9、Node.js 26.12.1、npm 11.20.0。使用已有签名 Chrome 和新建临时 Profile。
- `pwsh -NoLogo -NoProfile -File .\scripts\Invoke-Task005LocalDiagnostic.ps1 -OwnedChromeBootstrap` 退出码 0，1 项通过、0 失败、0 跳过。观察到启动标记，CDP 版本在 `t2` 解析，固定端口标记为 `state=1 endpointMarker=0`。
- `pwsh -NoLogo -NoProfile -File .\scripts\Invoke-Task005LocalDiagnostic.ps1` 退出码 0，1 项通过、0 失败、0 跳过。无 CDP 预热 Chrome 退出码 0。冷 Profile 与预热 Profile 均得到 `OWNED_CDP_BROWSER_VERIFIED`，并验证 PID 与浏览器 WebSocket 身份。

| Profile | CDP 版本解析时间桶 | `FETCH_REFUSED` 次数 | PID 归属 | 浏览器 WebSocket 身份 |
| --- | --- | --- | --- | --- |
| 冷启动 | `t3` | 10 | 通过 | 通过 |
| 预初始化后启动 | `t1` | 3 | 通过 | 通过 |

- 两组均使用测试独占的临时 Profile。这组对照只记录当前本机执行条件下的成功样本。历史 `CDP_TIMEOUT` 未复现，其因果根因和修复仍待同类失败证据。

## 远端与当前状态

> 本节是记录撰写时的状态快照（本机阶段提交 `873e3fb`），不代表当前远端状态。该记录随后已纳入 PR #984；当前远端状态以进度文档和 PR 实时页面为准。

- 记录当时：TASK-005/#510 仍 Open；Issue 已有本机进度评论 #7304961436；当时未创建 PR、推送或合并。
- 记录当时：本机代码、测试入口和进度文档处于独立本地工作分支；诊断提交 `e17737d`、`873e3fb` 尚未推送、未建 PR、未合并。
- TASK-005 尚未复现原始间歇性故障、确认根因或完成修复验证；Stable 自动化完成度、人工验收和 Stable GATE 均未因此改变。

## 下一执行点

- 原始 `CDP_TIMEOUT` 仍无因果根因。沙盒样本的 WebSocket 或标签创建错误已按原来的失败阶段保留，获准的本机账号已通过隔离启动和冷／预热对照。沙盒 CIM 查询失败的记录适用于当时的执行身份。
- 只有取得与原始 TASK-005 现象相符的可复现证据后，才进入生产启动修复。若当前本机证据边界不变，转向不依赖 TASK-005 的已授权必要 Issue；TASK-007 仍需真实授权的 Tampermonkey Profile、脚本及业务断言输入。
