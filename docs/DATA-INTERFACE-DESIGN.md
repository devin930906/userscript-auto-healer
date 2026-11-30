# 数据与接口设计

- 文档名称：数据与接口设计
- 文档编号：DOC-07
- 文档职责：定义脚本、场景、浏览器、诊断、候选、文件事务与历史数据契约
- 当前版本：1.1
- 状态：已确认
- 最后更新日期：2026-11-30
- 适用范围：桌面应用进程间、文件系统、Chrome/CDP 与可选 AI 服务交互
- 权威资料来源：[数据与接口原契约](SYSTEM-ARCHITECTURE.md)、[需求规格](REQUIREMENTS-SPECIFICATION.md)、[现有类型与实现](../src)、[现有桌面边界](../app)
- 关联文档：[架构](SYSTEM-ARCHITECTURE.md)、[用户体验](USER-EXPERIENCE.md)、[安全与风险](SECURITY-RISK.md)、[测试计划](TEST-QUALITY-PLAN.md)

## 正式正文

### 数据对象与身份

| 数据对象 | 身份与核心内容 | 生命周期和保护要求 |
|---|---|---|
| 导入脚本 | 授权文件来源、原字节/内容哈希、元数据结果 | 导入只读；逐项保留错误；哈希用于标识，不代表可信 |
| 场景 | 用户登记的目标 URL、前置条件、交互说明及断言 | 与已导入脚本身份关联；未确认前不得自动访问任意网页 |
| 浏览器会话 | 可执行文件/版本、Profile、进程归属、监听端点和页面目标 | 只含必要元信息；不得记录 Cookie、凭据或完整个人 Profile 数据 |
| 诊断证据 | 静态位置、DOM 可见性、管理器/GM/业务结果、时间及错误类别 | 带证据级别、时间和有效性；历史证据不可自动代替当前验证 |
| 修复候选 | 候选字节、源身份、差异、原因与风险 | 默认不写原文件；未知候选保持待审查 |
| 文件事务 | 源与备份身份、哈希、暂存状态、用户授权与恢复结果 | 先核验再操作；失败时保留原件或回到可验证状态 |
| 批次/单项任务 | 批次身份、单项状态、取消/重试/结果引用 | 单项独立失败；重试有限、可追踪且不重复写入 |
| AI 请求/响应 | 经用户选择的协议和目标 URL、白名单脱敏内容、建议 | 默认禁用外发；凭据不进日志；响应视作不可信候选 |

字段的实际 TypeScript 类型、配置默认值与迁移规则应与现有源码同步审查，不能只凭本摘要新增 IPC 或持久化格式。

### 进程与调用边界

- Renderer 通过经过审核的 Preload API 使用类型化 IPC，不获得任意文件路径、任意进程、任意网络或 Node 权限。
- Main 校验请求者、资源归属、参数大小和状态转换；耗时或可取消操作要使用受限的取消与超时机制。
- 文件系统接口只允许用户授权、经过路径规范化和身份复核的目标。防止符号链接、路径穿越、重名冲突、锁竞争和不完整写入。
- Chrome/CDP 仅绑定 `127.0.0.1`。端口当前默认值在 REQ-008 与架构契约中为 9896，仍可配置合法空闲本机端口；旧 9223 是历史示例，不得当作当前默认值。
- 用户授权 AI 服务时，界面披露实际协议、最终 POST URL、传输字段、限额/超时和取消行为；不得把密钥写入普通日志或错误信息。

### 接口约束

现有模块接口使用带类型结果与错误信息的契约。具体现有 `Result<T, Error>`、错误码、IPC 白名单、AbortSignal、timeout、幂等 operation ID 和参数字段以 `docs/SYSTEM-ARCHITECTURE.md` 与代码为准。接口变更须更新适用代码类型、测试、需求映射和文档。

任何新持久化字段须记录类型、必填性、默认值、校验、版本、数据来源、敏感级别、保留期限与恢复策略。当前没有依据要求新增远程数据库或任意网站数据采集。

### 一致性与故障处理

1. 对源文件、备份、候选和导出内容分别保存身份信息，写入前再次读取源并比对。
2. 对互斥和并发操作使用现有文件事务/锁契约，验证竞争时不得覆盖外部修改。
3. 写入中断时保留原始字节与操作日志，使恢复可识别已完成、未完成和未知步骤。
4. 批次状态和每份脚本状态独立。取消之后不得报告该项成功，已完成单项不得被其他项结果覆盖。
5. 重启后的历史和健康状态需按有效性规则标记，过期或缺少当前证据时返回未知。

### 状态管理

Task: QUEUED→PREFLIGHT→OBSERVING→DIAGNOSED→CANDIDATE→VALIDATING→VERIFIED / DETECTED_ONLY / FAILED / UNKNOWN / BLOCKED；验证成功后才可 STAGED→SAVED / EXPORTED。另有 CANCEL_REQUESTED→CANCELLED 和 RETRYABLE_FAILED。Health: UNTESTED / ELEMENT_FOUND_ONLY / RECOVERED_VERIFIED / BROKEN_VERIFIED / INDETERMINATE。每次记录 taskId、scriptHash、browserVersion、managerVersion、scenarioId、证据、时间、错误码；跨进程重启先校验操作日志防重复写入。

### 接口契约

所有服务使用 Result<T,Error> 类型并携带 error.code / retryable / safeMessage / evidenceRef，外部调用带 AbortSignal、超时策略及幂等 operationId。BrowserConfig: executablePath、userDataDir、remoteDebuggingPort(默认 9896)、bindAddress(127.0.0.1)；拒绝非本机调试监听。BrowserIdentity: 自有进程标识、真实二进制/数据目录、/json/version、页面目标、关联会话；未能绑定归属拒绝执行。ManagerReadiness: manager/version/enabled/scriptStored/scriptEnabled/permissions/userScriptsConsent/userScriptsApiAvailable/loaderRegistered/siteAccessGranted/matchEffective/runAtObserved/actualInjectionEvidence/gmAssertions/preconditions。**扩展 Worker 已注册、扩展存储内脚本 enabled=1、browser.userScripts.getScripts() 有 loader 记录均只是必要条件，不可代替目标网页的实际执行与业务断言。**Patch: fromHash、diff、allowedScope、riskFlags、verificationRefs。TestEvidence: scriptHash、真实扩展/浏览器版本、目标 URL、场景/动作/断言、时间、结果，证据不足不可 VERIFIED。VersionRecord: beforeHash/afterHash/backupPath/operationId/rollbackResult。

### 数据设计

初版拟采用仅本地存储：脚本源文件和备份原字节独立保存，元数据/任务事件/状态可选 JSON+append-only journal 或 SQLite（由写入 PoC 决定），实体 Script / Scenario / Task / Evidence / Patch / Backup / HealthEvent / CredentialReference；不把密钥或登录 cookie 复制到通用存储；变更 schema 应具备版本/迁移/回退。

### 配置设计

chrome.executablePath(需用户指定)；chrome.userDataDir(授权的非默认目录)；chrome.port=9896；chrome.bindAddress=127.0.0.1；repair.mode=local-first；repair.autoApply=false；ai.enabled=false；ai.baseUrl、ai.apiKeyReference、ai.model（用户自定义）；ai.maxRequests（需设置）；privacy.allowedOutboundFields=[]。所有路径规范化、检查目录占用和 symlink，敏感密钥受保护保存，配置迁移失败保留旧版本。

## 未决事项

- 当前代码所有 IPC 与持久化字段的完整架构清单需结合最终新版文档索引逐项复核。
- 数据留存期限、用户可清除项目与诊断历史的最终交互需依据现行实现和需求确认。
- 真实 Tampermonkey 运行状态可用字段及跨版本稳定性仍须按兼容矩阵验证。

## 变更记录

| 日期 | 版本 | 变更 |
|---|---|---|
| 2026-11-30 | 1.0 | 建立数据和接口入口，保留既有源码契约为具体字段权威 |
