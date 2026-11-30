# 数据与接口设计

- 文档名称：数据与接口设计
- 文档编号：DOC-07
- 文档职责：规定应用内数据对象、配置、调用接口、文件事务及其安全边界。
- 当前版本：2.0
- 状态：已确认
- 最后更新日期：2026-11-30
- 适用范围：桌面应用、用户授权的浏览器场景、文件访问及可选 AI 服务。
- 权威资料来源：[系统架构](SYSTEM-ARCHITECTURE.md)、[正式需求规格](REQUIREMENTS-SPECIFICATION.md)、[实际类型与校验](../src)、[主进程与预加载接口](../app)
- 关联文档：[架构决策](adr/README.md)、[安全与风险](SECURITY-RISK.md)、[测试计划](TEST-QUALITY-PLAN.md)、[需求追溯](REQUIREMENTS-TRACEABILITY.md)

## 正式正文

### 契约适用规则

下列字段以对应公开 TypeScript 类型和主进程校验为准。本文标记「可选」的字段按类型声明处理。只读摘要类型和实际持久化格式分开说明。每项接口均须由主进程重验输入，不能将 IPC 输入当作授权凭证。

存储在内存的对象只有各自单次任务、会话或声明的历史有效期。没有下述正式 schema 的永久数据库字段不得通过摘要里的设想推断存在。

### 关键数据对象

#### 导入脚本 `ImportedScript`

实际类型来源 `src/import/import-service.ts`。原字节是应用读取的输入基准，并保持不可变。

| 字段 | 类型 | 必填 | 缺省 | 校验、唯一性及完整性 |
| --- | --- | --- | --- | --- |
| `filename` | `string` | 是 | 无 | 受 Windows 文件名、安全名称和长度校验，不能用于授予路径权限 |
| `bytes` | `Uint8Array` | 是 | 无 | 原始文件字节；导入过程不改写或运行 |
| `byteLength` | `number` | 是 | 无 | 与原始字节长度一致并受单文件大小上限约束 |
| `sha256` | 十六进制散列 `string` | 是 | 无 | 标识该批原字节，后续阶段须重新核对 |
| `textEncoding` | 支持的编码联合类型 | 是 | 无 | 仅 UTF-8、BOM UTF-16 和显式 GB18030 |
| `sourcePath` | 绝对路径 `string` | 否 | 无 | 原生路径来源可选；返回此值不授予其他文件访问权限 |

`ImportFailure` 只含安全显示的 `filename` 和 `ImportFailureCode`。禁止把原始异常、文件内容或本机路径写入通用日志。

#### 导入结果 `ImportOutcome`

| 字段 | 类型 | 必填 | 缺省 | 校验、唯一性及完整性 |
| --- | --- | --- | --- | --- |
| `scripts` | `ImportedScript[]` | 是 | 无 | 保留成功读取项目顺序及字节散列 |
| `errors` | `ImportFailure[]` | 是 | 无 | 每项失败独立记录安全错误码 |
| `duplicates` | `number` | 是 | 无 | 非负计数，与去重结果相符 |
| `canceled` | `boolean` | 否 | 无 | 有值时表达取消，不抹除已成功读取项目 |
| `unprocessed` | `number` | 否 | 无 | 原生文件选择取消后尚未开始的项目数量 |

#### 用户场景 `ScenarioInput` 与登记结果

`ScenarioInput` 位于 `src/scenarios/scenario-registry.ts`。`scriptSha256` 绑定导入脚本身份，`id` 在 registry 中唯一。

| 字段 | 类型 | 必填 | 缺省 | 校验、关系及完整性 |
| --- | --- | --- | --- | --- |
| `id` | `string` | 是 | 无 | 场景登记时拒绝无效格式和重复 ID |
| `scriptSha256` | SHA-256 `string` | 是 | 无 | 必须指向对应导入脚本实际散列 |
| `targetUrl` | HTTP(S) URL `string` | 否 | 无 | 缺失时不开始目标页面观察 |
| `userApproved` | `boolean` | 是 | 无 | 只代表该次目标测试授权 |
| `requiresLogin` | `boolean` | 是 | 无 | 明示是否需要用户完成登录前置 |
| `loginReady` | `boolean` | 否 | 无 | 调用方声明，不代表身份或业务通过证据 |
| `steps` | `ScenarioStep[]` | 是 | 无 | 仅接受已定义的 click 或 wait-for 步骤；只读入口会拒绝执行动作的步骤 |
| `assertions` | `ScenarioAssertion[]` | 是 | 无 | 仅接受已定义的选择器或文本断言，动作前需核实业务授权 |

`RegisteredScenario` 由 `input`、元数据 `hints`、`ScenarioState` 和 `ScenarioIssue[]` 组成。`READY_TO_TEST` 只说明登记预检完成，不证明浏览器访问、GM 调用或业务结果。

#### 浏览器配置 `BrowserConfig`

来自 `src/security/browser-config.ts`。

| 字段 | 类型 | 必填 | 缺省 | 校验、关系及完整性 |
| --- | --- | --- | --- | --- |
| `executablePath` | Windows 绝对路径 `string` | 是 | 无 | 形状须为 Chrome 执行文件；实际存在及签名另行检查 |
| `userDataDir` | Windows 绝对路径 `string` | 是 | 无 | 不可为日常使用的默认 Profile、根目录或应用二进制目录 |
| `remoteDebuggingPort` | `number` | 是 | 由配置生成方提供 | 整数 1024–65535；启动前另查端口占用和实例归属 |
| `bindAddress` | 字面类型 `127.0.0.1` | 是 | 无 | 只允许本机回环地址 |

`validateBrowserConfig` 返回 `verifiedOnDisk:false`，表明其只完成结构预检。磁盘文件、进程身份和用户授权还需各自核实。

#### CDP 目标与浏览器会话

| 对象 | 输入与字段 | 校验及状态 |
| --- | --- | --- |
| 浏览器版本 envelope | `ok`、`status`、`browser`、`websocketUrl`、`path`、`owned` | 成功的结构检查仍是 `STRUCTURE_ONLY`、`owned:false`；只接受预期 Chrome 版本格式、回环 WebSocket 和受限调试路径 |
| 目标 envelope | `ok`、`status`、`targetId`、`websocketUrl`、`owned` | 成功只为 `TARGET_STRUCTURE_ONLY`、`owned:false`；目标 URL 必须唯一匹配 |
| 自管会话收据 | 主进程跟踪的子进程、PID、Profile、端口与 CDP 验证结果 | 进程、监听归属、实际目录及目标全部核验后创建对应会话 |
| 已运行实例会话 | 用户授权的实例、回环端口与客户端连接释放状态 | 只记录应用持有的连接句柄；断开不关闭用户浏览器 |

结构 envelope 不能冒充已验证会话。进程归属、用户授权与页面业务证据属于不同来源。

#### 故障分类与观察结果

| 对象 | 固定字段或类型 | 校验及完整性 |
| --- | --- | --- |
| `FaultSignal` | `id:string`、`code:FaultSignalCode` | ID 由 1–64 个安全字符组成且不重复；不得含 URL、异常原文、DOM 或路径 |
| `FaultTriage` | `status`、`category`、`evidenceIds`、自动修复/管理器通过/业务恢复标记 | 标记均为字面 `false`；多类、矛盾或不足证据返回未知分类 |
| `ScenarioDomTriage` | `status`、`code`、`checkedAssertions`、`triage` 和三个 false 权限标记 | `LIMITED_DOM_SIGNAL_ONLY` 是有限 DOM 线索，不是管理器或业务通过 |
| 观察盲区 | `blindSpots` 中的代码 | iframe、跨源 frame、closed Shadow DOM 等范围受限情况随本次观察记录 |

诊断历史仅记录经过检查的有限类别和有效性。不得在本摘要之外追加可识别网页或用户脚本内容的持久字段。

#### 修复候选与审阅收据

| 对象 | 字段 | 校验及关系 |
| --- | --- | --- |
| 字面 patch 请求 | `source`、`expectedSourceSha256`、`callOffset`、`method`、`originalSelector`、`replacementSelector`、`faultEvidenceId` | 必须是支持的字面调用、限制范围内选择器、匹配源散列和有效证据 ID |
| 候选结果 | 候选状态、原文/候选散列、证据 ID、候选字节和局部差异 | 候选源码只允许本地审阅，不记入一般日志或外发服务 |
| 安全标记 | 自动 patch、管理器验证及业务恢复均为 false | 离线候选不携带执行或写入授权 |

候选必须保持原源散列与证据关联。散列标识字节，不认证来源或授权。

#### 备份、候选暂存与事务

| 对象 | 受校验的字段 | 一致性及失败处理 |
| --- | --- | --- |
| 备份结果 | 状态、`backupFileName`、`sha256`、`byteLength`、自动 patch 标记 | 备份字节须与执行前核验的源一致并绑定源路径身份；`BACKUP_ONLY` 只说明备份步骤完成 |
| 候选暂存结果 | 状态、备份/候选名称、原/候选 SHA-256、候选字节长度 | `CANDIDATE_STAGED_RUNTIME_UNVERIFIED` 表示隔离暂存已核查，不代表业务验收或原件已被改写 |
| 文件身份 | device/inode、字节数、修改与变更时间、内容散列 | 写入前重新核对源身份；目录对象另按其稳定身份规则处理 |
| 写入授权 | 用户动作、业务验收收据、源与备份收据及主进程事务请求 | 各项独立重验，渲染层布尔值不能替代 |
| 恢复 intent | schema、交易 ID、操作阶段、源/候选/备份散列与受限条目名称 | 作为非信任本机文件重校验；锁、schema 或身份不符时拒绝恢复 |

独立备份、候选暂存及原生恢复代码有各自的验证范围。完整产品闭环以当前任务、测试和发布门禁证据为准。

#### 批次与检查点

`ReadOnlyBatchSnapshot` 来源 `src/jobs/batch-coordinator.ts`。

| 字段 | 类型 | 校验及一致性 |
| --- | --- | --- |
| `schema` | `uah-readonly-batch-v2` | 只接收当前精确 schema，未知版本拒绝恢复 |
| `phase` | `SCHEDULING_ONLY_UNVERIFIED` | 不代表脚本执行、修复或业务恢复 |
| `maxAttempts`、`concurrency`、`timeoutMs` | 整数 | 受 coordinator 上限限制；恢复不得无验证改变 deadline |
| `batchFingerprint` | SHA-256 字符串或 null | 对有序脚本散列建立不认证 commitment，不使用路径或文件名 |
| `jobs` | `BatchJobSnapshot[]` | `ordinal` 唯一；状态仅允许 QUEUED、RUNNING、SUCCEEDED、FAILED、CANCELLED |
| 权限标记 | 自动 patch、rollback、manager 与 business 都为字面 false | 输入重载时不允许提升权限 |

持久 checkpoint 的 schema 由 journal 实现严格校验。写入使用所属锁、身份复核和独立暂存；损坏、散列不符或并发变更时拒绝恢复。

### IPC 与外部接口

#### Electron IPC

渲染层只能调用 `app/preload/index.ts` 公开的固定方法。主进程核对 sender、原生选择器结果、参数对象与当前事务状态。

| 接口组 | 固定操作 | 主要输入 | 输出与失败规则 |
| --- | --- | --- | --- |
| 应用与配置 | `getStatus`、`validateConfig` | 无，或严格形状配置对象 | 状态摘要或拒绝码；配置验证不启动进程 |
| 原生 AI | `discoverNativeAiModels`、`requestNativeAiReview(id)` | renderer 不提供路径、密钥和 provider payload；主进程使用短期证据 ID | 原生选择配置文件、服务授权及准确目标披露；返回有界结果或失败码 |
| 文件导入 | files/folder picker、drop、batch begin/add/finish/recover/acknowledge、取消及进度 | 固定 batch ID、文件名和有界字节；路径由原生选择器提供 | 逐项结果和安全错误码，不向 renderer 暴露授权读取目录集合 |
| 场景和诊断 | register/inspect/history、DOM diagnostic、progress、cancel | 已校验场景或用户选择目标 URL | 登记状态或限定只读观察；证据不足返回 UNKNOWN |
| 候选导出 | imported candidate / manual scenario export | 短期场景或候选 ID | 由原生对话框选择目标位置，返回保存结果 |
| 浏览器与管理器 | 选择或创建 Chrome/Profile、start/connect/disconnect/stop、GM probe | renderer 不提供 PID、CDP 地址、扩展权限或运行证明 | 主进程重验实例、同意和操作约束 |
| 手动恢复 | inventory/intent inspection、manual original restore | renderer 不提供路径、字节、哈希、用户同意或恢复选项 | 原生选择和系统确认；来源或备份无效即拒绝 |

接口定义按实际预加载方法及 `app/main/index.ts` handler 核验。新增 IPC 必须记录授权来源、字段校验、错误、取消/超时并增加对应测试。

#### Chrome DevTools Protocol

- HTTP(S) 目标需对应经授权实例中的指定本机端口和唯一页面。
- 浏览器 WebSocket 仅接受 `ws://127.0.0.1:<port>/devtools/browser/<id>` 的受限结构，拒绝其他 host、凭据、查询和片段。
- 自管进程归属通过进程和监听信息核对。已运行实例连接保持不同生命周期。
- 终止动作需要应用持有的自管进程收据；断开外部实例只释放本应用连接。

### 可选 AI 配置与服务契约

#### 配置来源与授权

主进程经用户触发的原生文件选择器读取配置。文件大小上限为 4096 UTF-8 字节，要求普通文件且拒绝符号链接。打开前后核对 device/inode/大小/时间戳，防止路径竞争。凭据不回传 renderer，不由此流程持续保存。

| 字段 | 类型及当前限制 | 必填与缺省 | 使用目的 |
| --- | --- | --- | --- |
| `baseUrl` | <=512 字符；公网 HTTPS，或本地 `127.0.0.1` HTTP；拒绝 URL 凭据、查询、片段和路径穿越 | 必填 | 构造固定 endpoint；授权界面披露 origin 和完整请求目标 |
| `apiKey` | 1–512 字符，无空白裁切差异或控制字符 | 必填 | 只添加到受限 Bearer header；不进入结果或日志 |
| `manualModel` | `string|null`，受字符集和长度限制 | 必填；null 为未选择 | `/models` 不可用时用户可以填写模型；空选择不发建议请求 |
| `maxRequests` | 整数 1–8 | 必填 | 对本次显式使用会话计数；失败请求也消耗预算 |
| `timeoutMs` | 整数 500–10000 ms | 必填 | 限制 transport 和响应正文读取 |
| `maxOutputTokens` | 整数 32–256 | 必填 | 传入协议对应的输出上限参数 |
| `protocol` | `chat-completions` 或 `responses` | 可选；默认 chat-completions | 决定协议请求与响应解析路径 |

#### Chat Completions 与 Open Responses

| 协议 | 模型发现 | 建议请求 | 严格响应条件 |
| --- | --- | --- | --- |
| Chat Completions | 按 Base URL 请求 `GET /models`；不支持时允许手动输入 | `POST /chat/completions`，发送 `messages`、`stream:false`、`max_tokens` | 只接受一个完整 assistant 文本 choice；拒绝截断、工具路由或额外 choices |
| Open Responses | 按 Base URL 请求 `GET /models`；不支持时允许手动输入 | `POST /responses`，发送 `input`、`instructions`、`stream:false`、`store:false`、`max_output_tokens` | 只接受一个 completed assistant output_text；拒绝工具调用或混合内容 |

两种协议均使用 `redirect:error`、`credentials:omit` 和 `cache:no-store`。模型发现和建议各需对应的原生批准。服务能力需要按每个实际供应商、模型、部署配置核验，兼容请求格式不代表所有服务均可用。

#### AI 外发数据和用户要求

当前 `src/ai/model-gateway.ts` 仅接受三项外发证据：`diagnosticCode`（SELECTOR_ASSERTION 或 UNKNOWN）、`scenarioHash` 与 `selectorHash`。两个散列均须为 64 位小写 SHA-256。请求刻意不含源码、selector 文本、DOM、URL、日志原文或文件路径。响应有 32 KiB 上限，结果状态 `UNTRUSTED_AI_TEXT_ONLY`，不能授予写入权或证明业务通过。

这能提供经用户批准的模型发现和基于有限、脱敏元数据的文字候选。当前载荷不包含实际测试输入、运行时断言上下文或足以诊断具体故障的完整证据，因此不能声称已完成用户要求的 AI 辅助检查、测试、问题诊断与候选建议闭环。若要支持这些用途，必须先明确可外发字段、分类和脱敏规则、用户同意界面、费用/请求上限，再以真实且可授权的数据运行对应测试。不得未经批准将源码、DOM、私人 URL、完整日志或管理器信息加入请求。

### 文件事务与故障恢复

1. 导入散列标识读取时的字节。候选落盘前重新读取源并核对散列及原生文件身份。
2. 备份结果证明的是备份操作，不是候选业务通过。暂存结果标明 Runtime 尚未验证。
3. 文件事务须在业务门控、用户授权和备份身份均通过后执行。外部修改、路径边界改变和锁异常均拒绝覆盖。
4. journal 与恢复 intent 是不信任的本地输入。校验 schema、交易 ID、散列、锁、暂存物和源文件以后才考虑安全恢复。
5. 批次按单项保留状态。取消后已完成项目保持原结果，未完成项目不得显示成功。
6. 通用日志不得保留 API Key、cookie、原始 DOM、网页正文或脚本源码。

### 留存与格式迁移

备份、源脚本和用户设置仅在授权的本地位置管理。历史和健康事件按有效性、隐私和可验证的本地格式处理。新增 schema 时必须登记版本、字段、数据来源、兼容读取、迁移失败回滚、备份恢复及用户清除条件，并在批准任务内验证。

## 未决事项

- 两种 AI 协议已定义格式和边界。真实供应商支持、设置流程与各目标服务的兼容矩阵仍需分别验收。
- 当前 AI payload 是有限哈希/分类元数据，支持范围未包含真实测试、详细故障排查和 source-aware repair。完整辅助流程需要有效任务、授权设计和端到端证据。
- IPC 安全、数据 schema 与错误语义需结合代码测试及相应任务复核。单元测试或 provider endpoint 可访问都不证明实际场景可用。

## 变更记录

| 日期 | 版本 | 变更 |
| --- | --- | --- |
| 2026-11-30 | 2.0 | 明确当前数据和 IPC 合同、AI 协议、事务身份及外发能力边界 |