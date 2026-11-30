# 项目范围与开发路线图

- 文档名称：范围与路线图
- 文档编号：DOC-04
- 文档职责：维护批准范围、非目标、版本阶段、TASK 顺序与发布里程碑
- 当前版本：1.1
- 状态：已确认
- 最后更新日期：2026-11-30
- 适用范围：从当前工程基线持续推进至下一次正式 Stable
- 权威资料来源：[范围基线](PROJECT-DEFINITION.md)、[原路线图](DEVELOPMENT-PLAN.md)、[任务追溯](REQUIREMENTS-TRACEABILITY.md)、[迁移记录](PREPARATION-HANDOVER.md)
- 关联文档：[项目定义](PROJECT-DEFINITION.md)、[需求规格](REQUIREMENTS-SPECIFICATION.md)、[开发计划](DEVELOPMENT-PLAN.md)、[发行门槛](STABLE-ACCEPTANCE.md)、[交接](PREPARATION-HANDOVER.md)

## 正式正文

### 版本目标

本路线图承接已有工程和任务，不重置项目，不重编号 `REQ/NFR/ADR/RISK/TEST/GATE/TASK`，不重复实现已整合任务。所有执行方式共用同一范围、依赖图、验收门槛和授权规则。切换全云端、全本地或本地辅助只改变运行环境与证据来源，不改变需求和 Stable 条件。

### 批准范围

- 用户授权的 `.user.js` 导入、元数据/AST 分析、Chrome/CDP 受控访问、动态诊断与脚本管理器证据。
- 最小修复候选、业务验收、备份/恢复、批量任务、导出、健康记录、共享兼容层与可选 AI。
- Windows 桌面流程、完整安全回归、EXE 安装包、真实 ZIP 便携包及集中 Stable 验收。
- 深层兼容、测试资产复用及人工帮助模板按需延伸。额外 AI 供应商专有协议、插件生态、云端同步、跨平台打包作为可选增强，须经过范围变更。
- 具体必须行为以 [REQ-001..028 与 NFR-001..012](REQUIREMENTS-SPECIFICATION.md) 为准。

### 排除范围

- 非 Windows 正式发行、未经测试的浏览器或管理器兼容承诺。
- 未授权读取/修改用户 Profile、扩展、脚本、账号、Cookie 或登录态。
- 绕过网站访问控制、后台上传脚本、默认启用 AI 外发、自动扩大脚本授权。
- 未经正式需求变更批准的新产品功能、无需求依据的任务或另一套任务编号体系。
- 把 PoC、部分实现、候选包或历史 Release 当作新 Stable 验收。

### 开发路线

任务必须按 `docs/DEVELOPMENT-PLAN.md` 的正式依赖执行。下表仅分组，任务名、完整任务契约和阶段状态以 [开发计划](DEVELOPMENT-PLAN.md) 和 [开发进度](DEVELOPMENT-PROGRESS.md) 为准。

| 阶段 | TASK | 交付重点 | 退出条件 |
|---|---|---|---|
| 基础与输入 | TASK-001..004 | Electron 安全骨架、脚本导入、元数据/AST、场景契约 | 有对应测试和提交证据，失败输入有安全终态 |
| 浏览器与诊断 | TASK-005..008 | Chrome/Profile/CDP、DOM/SPA 观测、Tampermonkey 前置、故障归因 | 身份/权限/盲区明示，真实管理器验收按需继续 |
| 修复与恢复 | TASK-009..013 | 修复候选、验收门控、备份事务、导出、批处理恢复 | 业务证据、原件保护、逐脚本状态和恢复条件符合 TEST |
| 可选 AI、健康记录与共享层 | TASK-014..016 | AI、健康历史、共享兼容层 | 明确同意和隐私预算，历史过期和兼容回归有验收 |
| 完整应用验收 | TASK-017..018 | 完整桌面用户旅程、安全审计及产品 E2E | 适用自动化、真实管理器与用户旅程验收齐备 |
| Windows 发行 | TASK-019..021 | EXE、ZIP、全门槛审查与正式 Stable | 双包同源、独立验证、全部 GATE 与集中人工验收通过 |

### 优先级与依赖

正式 TASK 依赖见 `docs/DEVELOPMENT-PLAN.md`，测试/需求映射见 `docs/REQUIREMENTS-TRACEABILITY.md`。依赖未满足的任务不得通过改写历史状态跳过。彼此独立且文件、共享接口和环境无冲突的任务可分别执行，仍须隔离写入并按各自真实证据验收。发现新缺陷先查重并登记在现有 TASK/Issue 或经批准的变更流程。

### 发布里程碑

1. **开发准入**：根据 `docs/PREPARATION-HANDOVER.md` 最新有日期结论及现行子范围进入。历史有条件准入记录继续保留。
2. **实现完成**：TASK 通过对应测试、代码审查和提交追踪，不以 PR 创建或 Issue 关闭单独代表完成。
3. **候选验收**：冻结精确提交，运行适用 Actions、TEST 和安全检查，构建候选 EXE/ZIP 并分别核验。
4. **Stable 验收**：依据 `docs/STABLE-ACCEPTANCE.md`、`docs/STABLE-ACCEPTANCE.md`、最终人工验收及真实 Release 对象判定。

### 执行方式选择

云端与本地开发共用仓库的需求、任务、审批和验收。云端按 [云端插件指南](PLUGIN-SKILLS-GUIDE.md) 和适用 Runner 执行；本地从开发者提供的本地指南确认工具，在本机完成代码、测试和打包。

## 未决事项

- 下一项可执行任务须按当前 GitHub Issues、开放 PR、依赖及精确分支状态重新核实。
- Windows/浏览器/管理器支持矩阵及实际业务样本仍需按任务授权取得。
- 最终候选文件、签署人验收和 Release 计划尚须按正式门禁确认。

## 变更记录

| 日期 | 版本 | 变更 |
|---|---|---|
| 2026-11-30 | 1.0 | 建立新版范围与阶段路线入口，复用原 TASK 顺序与门槛 |
