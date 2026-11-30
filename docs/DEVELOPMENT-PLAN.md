# 开发计划

- 文档名称：开发计划
- 文档编号：DOC-11
- 文档职责：维护 21 项正式任务、依赖关系、交付目标和阶段验收
- 当前版本：1.0
- 状态：待审查
- 最后更新日期：2026-11-30
- 适用范围：持续开发、跨会话续接、TASK 到 Issue/PR/TEST 的映射
- 权威资料来源：[既有正式开发计划](09-development-plan.md)、[追溯矩阵](10-traceability.md)、[任务交接与实际证据](12-handoff.md)、[Stable 工作登记](14-stable-work-register.md)
- 关联文档：[范围路线图](SCOPE-ROADMAP.md)、[需求规格](REQUIREMENTS-SPECIFICATION.md)、[测试计划](TEST-QUALITY-PLAN.md)、[Issues 登记](ISSUES-REGISTRY.md)、[进度](DEVELOPMENT-PROGRESS.md)、[准入审查](11-readiness.md)

## 正式正文

### 任务治理

- `TASK-001..021` 为项目内部任务编号，GitHub Issue 和 PR 编号由 GitHub 单独分配，不得混用。
- 本文件保留既有任务名称和依赖。摘要供规划阅读，完整范围、预期文件、执行步骤和完成条件仍以 [09-development-plan.md](09-development-plan.md) 为逐项契约。
- 任务实际状态以最近一次审查的 GitHub Issue、PR、目标分支、提交 SHA、Actions 及对应 TEST 为准。下表不替代实时状态更新。
- 当前正式 Issue 映射、依赖和 PR 以 [Issues 登记](ISSUES-REGISTRY.md) 与 [实际 GitHub](https://github.com/devin930906/userscript-auto-healer) 复核；不得只按旧快照认领或跳过任务。

### 正式任务目录

| TASK | 任务名称 | 关联需求 | 前置条件 | 主要验收 |
|---|---|---|---|---|
| TASK-001 | 建立已确定技术骨架与安全入口 | REQ-001、026 | POC/ADR-001 条件具备 | Electron 进程隔离、安全入口、TEST-026 |
| TASK-002 | 脚本导入与路径安全 | REQ-001..003 | TASK-001 | 文件字节、路径、格式和隔离测试 |
| TASK-003 | 元数据与 AST 定位器 | REQ-004、011 | TASK-002 | 静态来源与动态未知项测试 |
| TASK-004 | 网站与验证场景登记 | REQ-005 | TASK-003 | 前置和断言契约、TEST-005 |
| TASK-005 | Chrome/Profile/CDP 安全启动 | REQ-006..009 | TASK-001、POC-01 | 错实例/默认 Profile/端口安全拒绝 |
| TASK-006 | DOM/SPA 动态观测 | REQ-010、012 | TASK-005 | 可见性盲区和动态时序 |
| TASK-007 | 真实 Tampermonkey 管理器适配 | REQ-017、018 | TASK-004..006、真实安全授权路径 | 实际管理器、脚本及 GM 证据 |
| TASK-008 | 故障根因与日志中心 | REQ-013 | TASK-003、006、007 | 根因分类和脱敏 |
| TASK-009 | 本地多级修复 | REQ-014、019 | TASK-008 | 最小候选、未知拒绝扩权 |
| TASK-010 | 自动验收与门控 | REQ-018、021 | TASK-007、009 | 真实证据门控和 UNKNOWN 拦截 |
| TASK-011 | 备份、原子写入、版本和回滚 | REQ-020、021 | TASK-002、010 | 中断、并发和恢复核验 |
| TASK-012 | 导出及管理器内版本状态 | REQ-023 | TASK-007、011 | 导出文件与管理器状态区分 |
| TASK-013 | 批处理、取消、限次重试 | REQ-022 | TASK-008..012 | 独立状态、取消与中断续接 |
| TASK-014 | AI 连接、模型发现与成本限制 | REQ-015、016 | TASK-009、013 | 同意、隐私、费用和失败处理 |
| TASK-015 | 健康监控与历史 | REQ-024 | TASK-010、013 | 经授权复检和有效性判断 |
| TASK-016 | 共享兼容层与依赖回归 | REQ-025 | TASK-009、010、015 | 多脚本回归和安全回退 |
| TASK-017 | 完整 UI 与批量用户旅程 | REQ-001..025 | TASK-013..016 | 主流程、异常和批量交互 |
| TASK-018 | 安全审计与端到端回归 | REQ-001..026 | TASK-017 | 安全、真实管理器与产品 E2E |
| TASK-019 | Windows EXE 安装版 | REQ-027 | TASK-018、POC-03 | 干净环境安装、升级和卸载 |
| TASK-020 | 真实 ZIP 便携发行 | REQ-028 | TASK-018、ZIP 工具可用性 | 真 ZIP 完整性和直接运行 |
| TASK-021 | 稳定版最终集成发布验收 | REQ-001..028 | TASK-019、020 | 所有适用 GATE、双包与人工验收 |

### 依赖与选择下一任务

按 `09-development-plan.md` 完整依赖图判断可执行性。恢复已有工作时先确认当前 `main`、相关 Issue、所有开放 PR 的 head/base、涉及文件、提交和精确 SHA 检查。无可续接工作时，选择依赖已满足、范围明确且无冲突的未完成任务。TASK 完成证据失效时重新打开相关工作或标记重新验证，不通过百分比或历史描述强行闭合。

同一 GitHub Issue 可跨会话续接。新正式任务以独立分支和一个主要实现 PR 整合实现、测试和进度。历史阶段 PR 保留其追溯关系。合并前核实真实保护规则和 Required Checks，按 [工程治理](ENGINEERING-GOVERNANCE.md) 执行。

### 开发和交接循环

1. 读取仓库与 GitHub 当前状态及核心文档，检查现有修改、未合并 PR 和重复工作。
2. 核对 TASK/Issue 范围、依赖、受影响需求/风险/接口和用户授权。
3. 按所选的新版全云端或全本地指令读取该模式专用指南与工具边界。
4. 记录工作开始状态，执行有证据的最小实现或验收工作。
5. 运行与变更相符的测试、审查和 CI，修复本轮变更导致的问题后重跑。
6. 持久化任务、测试、提交/PR、阻断、剩余验收和下一步；从服务器重新读取实际写入结果。

## 未决事项

- 一旦正式范围、任务依赖或验收状态变化，同步更新 [Issues 登记](ISSUES-REGISTRY.md)、[开发进度](DEVELOPMENT-PROGRESS.md) 和 [需求追溯](REQUIREMENTS-TRACEABILITY.md)。

## 变更记录

| 日期 | 版本 | 变更 |
|---|---|---|
| 2026-11-30 | 1.0 | 建立 21 项 TASK 目录与依赖执行入口，保留原计划为详细契约 |
