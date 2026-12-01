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

## 远端与当前状态

- TASK-005/#510 仍 Open；没有创建 PR、评论、提交或推送。
- 本机代码、测试入口和进度文档处于独立本地工作分支；阶段性诊断入口已提交，但未推送、未建 PR、未合并。
- TASK-005 尚未复现原始间歇性故障、确认根因或完成修复验证；Stable 自动化完成度、人工验收和 Stable GATE 均未因此改变。

## 下一执行点

- 先查清本机受控 Chrome 无 CDP 预热退出的环境原因，再运行冷／预热两臂对照。
- 只有取得与原始 TASK-005 现象相符的可复现证据后，才进入最小根因修复；否则保留诊断结果，继续处理依赖独立且已授权的必要 Issue。
