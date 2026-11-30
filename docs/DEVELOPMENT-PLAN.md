# 开发计划

- 文档名称：开发计划
- 文档编号：DOC-11
- 文档职责：维护 21 项正式任务、依赖关系、交付目标和阶段验收
- 当前版本：1.1
- 状态：已确认
- 最后更新日期：2026-11-30
- 适用范围：持续开发、跨会话续接、TASK 到 Issue/PR/TEST 的映射
- 权威资料来源：[追溯矩阵](REQUIREMENTS-TRACEABILITY.md)、[任务交接与实际证据](PREPARATION-HANDOVER.md)、[Stable 工作登记](DEVELOPMENT-PROGRESS.md)
- 关联文档：[范围路线图](SCOPE-ROADMAP.md)、[需求规格](REQUIREMENTS-SPECIFICATION.md)、[测试计划](TEST-QUALITY-PLAN.md)、[Issues 登记](ISSUES-REGISTRY.md)、[进度](DEVELOPMENT-PROGRESS.md)、[准入审查](PREPARATION-HANDOVER.md)

## 正式正文

### 任务治理

- `TASK-001..021` 为项目内部任务编号，GitHub Issue 和 PR 编号由 GitHub 单独分配，不得混用。
- 本文件保存每项任务的范围、依赖、实施步骤、目标文件、交付和完成条件。实时任务状态统一记录在开发进度。
- 任务实际状态以最近一次审查的 GitHub Issue、PR、目标分支、提交 SHA、Actions 及对应 TEST 为准。下表不替代实时状态更新。
- 当前正式 Issue 映射、依赖和 PR 以 [Issues 登记](ISSUES-REGISTRY.md) 与 [实际 GitHub](https://github.com/devin930906/userscript-auto-healer) 复核；不得只按旧快照认领或跳过任务。

### 正式任务契约

文件栏记录原计划的目标范围。执行时以现有源码和 Issue 核准实际改动。阶段收据、关闭条件及当前状态见 [Issues 登记](ISSUES-REGISTRY.md) 与 [开发进度](DEVELOPMENT-PROGRESS.md)。

| 编号 | 目标 | 关联需求 | 优先级 | 前置依赖 | 实施模块 | 预计文件范围 | 具体执行步骤 | 交付结果 | 测试编号 | 完成条件 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TASK-001 | 建立已确定技术骨架与安全入口 | REQ-001;REQ-026 | 最优先 | POC-01/02 与 ADR-001 可用 | app/main app/preload app/ui | 预计新增：app/main/index.ts；app/preload/index.ts；app/ui/index.tsx；tests/security/desktop-boundary.test.ts | 创建最小进程隔离与配置验证测试；运行类型与安全测试 | 可受控启动的开发壳 | TEST-026 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-002 | 脚本导入与路径安全 | REQ-001..003 | 必须实现 | TASK-001 | src/import tests/import | 预计新增：src/import/import-service.ts；tests/import/import-service.test.ts | 写目录/编码/路径负例再实现批量导入 | 原字节保留与文件清单 | TEST-001..003 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-003 | 元数据与 AST 定位器 | REQ-004;REQ-011 | 必须实现 | TASK-002 | src/analyze tests/analyze | 预计新增：src/analyze/metadata-parser.ts；src/analyze/selector-analyzer.ts；tests/analyze/ast.test.ts | AST 夹具先行，提取匹配/作用域/动态标记 | 静态证据报告 | TEST-004;TEST-011 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-004 | 网站与验证场景登记 | REQ-005 | 必须实现 | TASK-003 | src/scenarios tests/scenarios | 预计新增：src/scenarios/scenario-registry.ts；tests/scenarios/registry.test.ts | 设计登录/操作/断言契约与缺失状态 | 可管理的测试场景 | TEST-005 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-005 | Chrome/Profile/CDP 安全启动 | REQ-006..009 | 必须实现 | TASK-001;POC-01 | src/browser tests/browser | 预计新增：src/browser/chrome-launcher.ts；src/browser/cdp-session.ts；tests/browser/launch.test.ts | 先写默认 Profile/占用/错实例失败测试，再写自管启动与身份核对 | 仅接入授权 Chrome | TEST-006..009 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-006 | DOM/SPA 动态观测 | REQ-010;REQ-012 | 必须实现 | TASK-005 | src/observe tests/observe | 预计新增：src/observe/dom-observer.ts；tests/observe/dynamic.test.ts | 盲区和延迟/SPA 夹具驱动 CDP 观测 | 可见性快照 | TEST-010;TEST-012 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-007 | 真实 Tampermonkey 管理器适配 | REQ-017;REQ-018 | 必须实现 | TASK-004..006;POC-02T 或经验证的安全授权加载路径 | src/manager tests/manager | 预计新增：src/manager/tampermonkey-adapter.ts；tests/manager/tampermonkey-e2e.test.ts | 核验真实 Tampermonkey 身份/版本、注入模式、用户授权、脚本安装执行及 GM 调用；其他管理器单独适配 | 可复核 Tampermonkey 运行证据 | TEST-017;TEST-018 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-008 | 故障根因与日志中心 | REQ-013 | 必须实现 | TASK-003;TASK-006;TASK-007 | src/diagnostics tests/diagnostics | 预计新增：src/diagnostics/fault-classifier.ts；tests/diagnostics/fault-classifier.test.ts | 分类非 DOM、JS 异常与业务断言；日志脱敏 | 结构化故障证据 | TEST-013 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-009 | 本地多级修复 | REQ-014;REQ-019 | 必须实现 | TASK-008 | src/repair tests/repair | 预计新增：src/repair/patch-planner.ts；tests/repair/patch.test.ts | 测试最小选择器修复/拒绝扩权与未知场景 | 可审核补丁候选 | TEST-014;TEST-019 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-010 | 自动验收与门控 | REQ-018;REQ-021 | 必须实现 | TASK-007;TASK-009 | src/acceptance tests/acceptance | 预计新增：src/acceptance/acceptance-gate.ts；tests/acceptance/gate.test.ts | 实现真实证据/业务断言与 UNKNOWN 拦截 | 验收决定和证据链 | TEST-018;TEST-021 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-011 | 备份、原子写入、版本和回滚 | REQ-020;REQ-021 | 必须实现 | TASK-002;TASK-010 | src/version tests/version | 预计新增：src/version/version-store.ts；tests/version/rollback.test.ts | 写崩溃/文件锁/冲突测试，再实现备份事务/回滚 | 可恢复版本库 | TEST-020;TEST-021 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-012 | 导出及管理器内版本状态 | REQ-023 | 必须实现 | TASK-007;TASK-011 | src/export tests/export | 预计新增：src/export/script-exporter.ts；tests/export/export-e2e.test.ts | 明确磁盘产物与扩展内更新区分并真实验证 | 导出与更新记录 | TEST-023 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-013 | 批处理、取消、限次重试 | REQ-022 | 必须实现 | TASK-008..012 | src/jobs tests/jobs | 预计新增：src/jobs/batch-coordinator.ts；tests/jobs/resume.test.ts | 实现脚本独立状态与中断恢复故障注入 | 隔离任务队列 | TEST-022 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-014 | AI 连接、模型发现与成本限制 | REQ-015;REQ-016 | 必须实现 | TASK-009;TASK-013 | src/ai tests/ai | 预计新增：src/ai/model-gateway.ts；tests/ai/gateway.test.ts | 验证自定义服务、两种网关协议、模型发现与手填、授权预算与脱敏负例；已连接服务实际参与诊断与候选，走本机真实业务验收 | AI 候选接入 | TEST-015;TEST-016 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-015 | 健康监控与历史 | REQ-024 | 必须实现 | TASK-010;TASK-013 | src/health tests/health | 预计新增：src/health/health-registry.ts；tests/health/registry.test.ts | 实现按授权复检和按证据判健康 | 时间线监控 | TEST-024 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-016 | 共享兼容层与依赖回归 | REQ-025 | 必须实现 | TASK-009;TASK-010;TASK-015 | src/compat tests/compat | 预计新增：src/compat/compatibility-layer.ts；tests/compat/compat-e2e.test.ts | 实现版本语义/多脚本回归和回退 | 稳定共享层 | TEST-025 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-017 | 完整 UI 与批量用户旅程 | REQ-001..025 | 必须实现 | TASK-013..016 | app/ui tests/e2e | 预计新增：app/ui/task-screen.tsx；tests/e2e/main-flow.test.ts | 先主流程/异常/取消验收，再连接实际模块 | 可用交互入口 | TEST-002;TEST-022 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-018 | 安全审计与端到端回归 | REQ-001..026 | 必须实现 | TASK-017 | tests/security tests/e2e | 预计新增：tests/security/permissions.test.ts；tests/e2e/tampermonkey-userscript.test.ts | 覆盖严重风险、真实 Tampermonkey、授权/注入模式/回滚负例，Violentmonkey 仅辅助 | 安全/回归证据 | TEST-007;TEST-018;TEST-026 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-019 | Windows EXE 安装版 | REQ-027 | 必须实现 | TASK-018;POC-03 | packaging/windows .github/workflows | 预计新增：packaging/windows/installer.iss；.github/workflows/build-windows.yml（预计新增；Inno Setup 候选） | 锁定安装工具/权限/升级测试，Windows 构建验收 | 真实 EXE 安装包 | TEST-027 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-020 | 真实 ZIP 便携发行 | REQ-028 | 必须实现 | TASK-018;ZIP 工具可用性验证 | packaging/portable .github/workflows | 预计新增：packaging/portable/create-zip.ps1；.github/workflows/build-windows.yml | 创建真实 ZIP，校验文件头/路径安全/文件哈希/解压/干净 Windows 直启 | 真实 ZIP 包 | TEST-028 | 测试有实际通过证据 + 代码审查 + 提交记录 |
| TASK-021 | 稳定版最终集成发布验收 | REQ-001..028 | 必须实现 | TASK-019;TASK-020 | docs/release .github/workflows | 预计新增：.github/workflows/release.yml；docs/STABLE-ACCEPTANCE.md | 跑全部适用 GATE；以同一提交出双包与校验值 | 可追溯 Stable Release | TEST-001..028 | 测试有实际通过证据 + 代码审查 + 提交记录 |

### 依赖与选择下一任务

按本文件的逐项依赖判断可执行性。恢复已有工作时先确认当前 `main`、相关 Issue、所有开放 PR 的 head/base、涉及文件、提交和精确 SHA 检查。无可续接工作时，选择依赖已满足、范围明确且无冲突的未完成任务。TASK 完成证据失效时重新打开相关工作或标记重新验证，不通过百分比或历史描述强行闭合。

同一 GitHub Issue 可跨会话续接。新正式任务以独立分支和一个主要实现 PR 整合实现、测试和进度。历史阶段 PR 保留其追溯关系。合并前核实真实保护规则和 Required Checks，按 [工程治理](ENGINEERING-GOVERNANCE.md) 执行。

### 开发和交接循环

1. 读取仓库与 GitHub 当前状态及核心文档，检查现有修改、未合并 PR 和重复工作。
2. 核对 TASK/Issue 范围、依赖、受影响需求/风险/接口和用户授权。
3. 按所选的新版全云端或全本地指令读取该模式专用指南与工具边界。
4. 记录工作开始状态，执行有证据的最小实现或验收工作。
5. 运行与变更相符的测试、审查和 CI，修复本轮变更导致的问题后重跑。
6. 持久化任务、测试、提交/PR、阻断、剩余验收和下一步；从服务器重新读取实际写入结果。

### 里程碑进入与退出条件

- **M0 技术准备**。核对 POC-01/02/03/04 和现行 ADR，取得安全骨架的有限开发依据，外部阻断按范围记录。
- **M1 安全入口、导入与静态分析**。按 TASK-001..004 验证进程隔离、文件边界、元数据、AST 与场景契约。
- **M2 浏览器与运行时诊断**。承接 M1 的安全输入，执行 TASK-005..008 的自管 Chrome、DOM、Tampermonkey 与真实诊断条件。
- **M3 修复闭环**。按逐项依赖执行 TASK-009..016，验证候选、业务门控、恢复、批处理、AI、历史和共享层。
- **M4 集成与双包装**。执行 TASK-017..020 的真实桌面旅程、安全回归，以及 EXE 与 ZIP 独立验收。
- **M5 最终发布**。TASK-021 汇总同 SHA 双包、全部适用门禁和集中人工验收。正式发布须按发布流程取得授权。

## 未决事项

- 一旦正式范围、任务依赖或验收状态变化，同步更新 [Issues 登记](ISSUES-REGISTRY.md)、[开发进度](DEVELOPMENT-PROGRESS.md) 和 [需求追溯](REQUIREMENTS-TRACEABILITY.md)。

## 变更记录

| 日期 | 版本 | 变更 |
|---|---|---|
| 2026-11-30 | 1.0 | 建立 21 项 TASK 目录与依赖执行入口，保留现行任务条件与验收入口 |
