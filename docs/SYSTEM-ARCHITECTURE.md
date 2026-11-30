# 系统架构

- 文档名称：系统架构
- 文档编号：DOC-06
- 文档职责：记录信任边界、模块职责、核心运行流程和架构约束
- 当前版本：1.1
- 状态：已确认
- 最后更新日期：2026-11-30
- 适用范围：Electron/TypeScript Windows 桌面应用
- 权威资料来源：[ADR 索引](adr/README.md)、[开发约束](../AGENTS.md)
- 关联文档：[需求](REQUIREMENTS-SPECIFICATION.md)、[技术调研](TECHNICAL-RESEARCH.md)、[数据接口设计](DATA-INTERFACE-DESIGN.md)、[安全与风险](SECURITY-RISK.md)、[测试计划](TEST-QUALITY-PLAN.md)

## 正式正文

### 架构原则

1. 桌面主进程承担受控系统访问和授权校验；预加载层仅暴露最小类型化 IPC；渲染层不启用 Node Integration，并使用 context isolation 和 sandbox。具体 CSP、Electron 配置与安全测试以现有代码和 `docs/SYSTEM-ARCHITECTURE.md` 为准。
2. 未信任的脚本源码、DOM 文本和 AI 返回不能被提升为应用主进程代码或可信结论。
3. 浏览器/CDP 访问只针对用户授权的实例和测试场景。不得终止或接管外部 Chrome，连接撤销仅关闭本工具持有的连接。
4. 浏览器可见性、管理器身份、脚本注入、GM API 调用、业务断言及文件落盘分别产出证据。
5. 文件变更需经过候选审查、原件保护、授权应用与回滚校验。

### 逻辑模块

| 模块 | 主要责任 | 明确边界 | 关联需求 |
|---|---|---|---|
| ImportService | 收集脚本原字节、哈希、导入清单和独立错误 | 不执行脚本、不擅改来源文件 | REQ-001..003 |
| MetadataAst | 解析 userscript 元数据和可静态定位调用 | 动态表达式只标记待运行时确认 | REQ-004、011 |
| ScenarioRegistry | 记录目标 URL、前置和用户断言 | 不替用户登录、不自行证明业务成功 | REQ-005 |
| ChromeLauncher/CdpSession | 受控启动或连接、目标和实例身份核验 | 不以进程存活或端口应答代替身份核验 | REQ-006..009 |
| PageObserver | 采集可见 DOM、路由及观察盲区 | 不声称跨域或封闭 Shadow DOM 全可见 | REQ-010、012 |
| ManagerAdapter | 检查真实脚本管理器与运行/GM 证据 | CDP 页面脚本执行不等价于真实管理器证据 | REQ-017、018 |
| DiagnosticService | 分类 JS、DOM、权限、网络和业务断言证据 | 未知根因不强行归为选择器失效 | REQ-013 |
| RepairService | 提供可审查的最小差异候选 | 不直接覆盖源文件 | REQ-014、019 |
| AIGateway | 在明确用户授权后请求脱敏候选 | 无默认外发，响应不可信 | REQ-015、016 |
| AcceptanceGate | 根据管理器、场景与业务证据判定状态 | 缺少必要证据不得返回 VERIFIED | REQ-018、021 |
| VersionStore | 备份、暂存、应用前复核和恢复 | 仅操作已授权且身份核验一致的文件 | REQ-020、021 |
| BatchCoordinator | 任务排队、取消、隔离、限次重试和续接 | 无无限重试或跨脚本故障扩散 | REQ-022 |
| Export/Health/Compatibility | 导出、历史与版本化共享映射 | 不把导出等同安装，不继承过期健康结论 | REQ-023..025 |

目录与当前实现对照见 `docs/SYSTEM-ARCHITECTURE.md`、源码目录和 `docs/REQUIREMENTS-TRACEABILITY.md`。模块描述表达责任边界，不声称每个行为都已实现。

### 核心流程

用户授权选择输入 → 文件/字节安全预检 → 元数据与 AST 分析 → 用户登记场景、前置和断言 → 授权 Chrome/Profile 与 CDP 身份核验 → 页面可见性和 Tampermonkey 状态预检 → 动态证据收集与故障归因 → 产生本地或可选 AI 候选 → 审查差异和权限影响 → 在真实管理器中验证业务断言 → 执行经授权的备份/候选应用/恢复或导出 → 记录逐脚本结果及证据。

缺少真实场景、管理器、GM、断言或可恢复证据时，相关流程必须以 UNKNOWN、DETECTED_ONLY、FAILED 或 BLOCKED 等真实状态结束。诊断成功不自动获得写入权限。

### 关键状态

旧版状态图通过 [架构归档](archive/04-architecture.md) 回查，具体接口和结果字段见 [数据与接口](DATA-INTERFACE-DESIGN.md)。通用任务状态包含排队、前置检查、观察、诊断、候选、验证、已验证、仅发现、失败、未知、受阻、取消和可重试失败。各状态必须由明确事件驱动，状态变更不得覆盖失败证据。管理器健康状态、文件事务状态和发布状态独立记录。

### 依赖与架构决策

- 输入/场景与浏览器/管理器预检先于完整诊断，诊断先于候选，候选先于业务门控和文件事务。
- AI 只作为候选来源，可选功能不能绕过同一验收与备份流程。
- 批处理复用每脚本同一安全闭环并独立记录结果。
- 已有 ADR-001..005 保留有效决策身份；重大技术变化按新的 ADR 追加记录，不覆写历史决策。

### 模块职责

| 模块 | 职责、输入与输出 | 非职责及依赖 | 错误处理/独立测试 |
|---|---|---|---|
| ImportService | import(paths)→原字节/hash、导入错误清单 | 不执行脚本；依赖有权限文件系统 | 二进制/重名/目录越界 |
| MetadataAst | analyze(source)→元数据、AST、源码行列/函数/作用域/fallback、待运行时列表 | 不声称识别全部动态调用 | 动态拼接/混淆/无效 JS |
| ScenarioRegistry | match(meta,userTarget)→场景 URL、前提、断言 | 不登录、不证明业务行为 | 冲突/缺少场景 |
| ChromeLauncher | launch(executable,profile,port)→OwnedProcess/错误 | 不接管非本工具进程；依赖授权 | 136+ 默认目录/端口占用 |
| CdpSession | attach(ownedProcess,expectedTarget)→VerifiedSession | 不假设有端口即归属本实例 | 版本、目标及端点身份失配 |
| PageObserver | capture(session)→可见 DOM/盲区、SPA 路由、时间状态 | 不绕过安全隔离 | iframe、关闭 Shadow Root |
| ManagerAdapter | preflight/profile + runScenario→GM API、安装/匹配/真实运行证明 | 不将原生 evaluate 当管理器运行 | 运行沙箱和注入时机 |
| DiagnosticService | classify(static,dynamic,logs,assertions)→根因与证据 | 不强制转换成 Selector 问题 | 网络/权限/业务失败 |
| RepairService | propose(rootCause)→最小 diff 与风险标志 | 不直接覆盖原文件 | 无可信候选转待确认 |
| AIGateway | propose(consent,redactedData,model)→不可信候选 | 不默认联网、不验证候选 | 限额/超时/模型发现缺失 |
| AcceptanceGate | check(candidate,managerEvidence,assertions)→VERIFIED/DETECTED_ONLY/FAILED/UNKNOWN | 不允许空断言返回 VERIFIED | 缺扩展/缺运行/缺登录/Chrome 138+ 扩展级 Allow User Scripts 未授权 |
| VersionStore | backup、hash、stage、apply、rollback | 只改授权文件，需互斥锁 | 中断恢复、回滚校验 |
| BatchCoordinator | 任务排队、取消、有限重试、恢复与错误隔离 | 不无限并发 | 重复执行幂等性 |
| HealthHistory | 存诊断/修复/监测及证据 | 历史成功不代表现在成功 | 记录校验与隐私脱敏 |
| CompatibilityLayer | 网站/元素语义映射、版本化定位器 | 不自动更新所有依赖脚本 | 全依赖脚本回归、回滚 |

### 依赖关系

REQ-001/004/005→REQ-006/007/008/009/010/012/017→REQ-013/014/018/019/020/021/023；REQ-016→015；REQ-022/024/025 复用核心闭环。模块共用状态和审计，不以大型微服务或远程数据库为默认架构。

### 异常恢复

CDP 断线→撤销该会话验收；脚本 hash 不匹配→冲突停止；备份失败→禁止任何覆盖；文件中断→操作日志恢复/校验；AI 超时→本地结果保持；扩展或登录前置缺失→UNKNOWN；浏览器由本工具自启才允许关闭该进程。

### 已运行 Chrome 连接与自管实例

已有 Chrome 与本工具启动的 Chrome 使用独立身份和生命周期。只有用户选择并授权的自定义 Data、获允许的回环端点和验证通过的关联进程可以进入外连。首阶段外连能力只读，具体授权和可用接口以实现及验收为准。断开仅关闭本应用的会话，保持外部 Chrome 及 Profile。自管流程仍检查独立目录、端口、进程和目标归属。

## 未决事项

- 完整 `REQ`、模块、接口、测试、风险的行级追溯复核仍需由总体迁移审查完成。
- 当前每个模块的实际实现范围及开放 PR 重叠须依实时仓库状态确认。
- 独立 Chrome/Profile 与 Tampermonkey 支持矩阵尚未完整通过真实验证。

## 变更记录

| 日期 | 版本 | 变更 |
|---|---|---|
| 2026-11-30 | 1.0 | 建立架构入口并链接现有模块、状态及 ADR 权威 |
