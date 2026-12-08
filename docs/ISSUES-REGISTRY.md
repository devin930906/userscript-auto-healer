# 正式 GitHub Issues 登记

- 文档名称：正式 GitHub Issues 登记
- 文档编号：DOC-12
- 文档职责：登记工程任务、GitHub Issue、依赖、PR 和完成证据。
- 当前版本：1.2
- 状态：已确认
- 最后更新日期：2026-12-08
- 适用范围：当前 Stable 基线的 TASK-001 至 TASK-021、关联历史故障及独立工程治理任务 GOV-001。
- 权威资料来源：[既有任务明细](DEVELOPMENT-PLAN.md)、[GitHub Issues](https://github.com/devin930906/userscript-auto-healer/issues)、[GitHub PR](https://github.com/devin930906/userscript-auto-healer/pulls)
- 关联文档：[开发计划](DEVELOPMENT-PLAN.md)、[开发进度](DEVELOPMENT-PROGRESS.md)、[需求追溯](REQUIREMENTS-TRACEABILITY.md)

## 正式正文

此表中的依赖为现有工程任务的完整依赖。GitHub 的原生 Issue 依赖只记录其中可直接映射的部分。实时核对 Issue 状态、里程碑、依赖及同范围分支后再开始。PR 一栏列明当前有效实现 PR 与必要历史整合记录；PR 尚未合并或人工验收未完成时，不得据此关闭 Issue。任务完成须满足对应验收及完成证据要求。

| 内部任务编号 | GitHub Issue 编号 | Issue 地址 | 标题 | 任务类别 | 优先级 | 开发阶段 | 需求编号 | 前置任务 | 状态 | 关联 PR | 完成证据 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TASK-001 | 无 | 不适用 | 安全桌面骨架 | 基础工程 | P1 必要核心 | M1 | REQ-001、REQ-026 | POC-01/02、ADR-001 | 已完成 | [#1](https://github.com/devin930906/userscript-auto-healer/pull/1) | [安全入口整合](https://github.com/devin930906/userscript-auto-healer/commit/083de9db209d00b52183794687f0bb97d04e1e8d) |
| TASK-002 | 无 | 不适用 | 脚本导入与路径安全 | 功能开发 | P1 必要核心 | M1 | REQ-001..003 | TASK-001 | 已完成 | [#2](https://github.com/devin930906/userscript-auto-healer/pull/2) | [只读导入整合](https://github.com/devin930906/userscript-auto-healer/commit/0a8b8ff1033fc99a01cc0c24978c092a016e7c7a) |
| TASK-003 | 无 | 不适用 | 元数据与 AST 定位器 | 功能开发 | P1 必要核心 | M1 | REQ-004、REQ-011 | TASK-002 | 已完成 | [#3](https://github.com/devin930906/userscript-auto-healer/pull/3) | [静态分析整合](https://github.com/devin930906/userscript-auto-healer/commit/cc15da038ecf01c4c03001e7165b7698eecab4d5) |
| TASK-004 | 无 | 不适用 | 网站与验证场景登记 | 功能开发 | P1 必要核心 | M1 | REQ-005 | TASK-003 | 已完成 | [#4](https://github.com/devin930906/userscript-auto-healer/pull/4) | [场景契约整合](https://github.com/devin930906/userscript-auto-healer/commit/dc088797220f9a3d7efa5b1d89dede6ff0ae657c) |
| TASK-005 | #510 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/510) | [TASK-005] 诊断应用自管 Chrome 间歇性 CDP 启动失败 | 缺陷修复 | P0 阻断 | M2 | REQ-006..009 | TASK-001、POC-01 | 受阻 | [#984](https://github.com/devin930906/userscript-auto-healer/pull/984)（Draft） | [完整候选回归](https://github.com/devin930906/userscript-auto-healer/actions/runs/47983756539) 1,349 通过、0 失败、3 跳过；原始间歇性故障仍未复现，诊断 PR 不构成根因修复 |
| TASK-006 | 无 | 不适用 | DOM 与 SPA 动态观测 | 功能开发 | P1 必要核心 | M2 | REQ-010、REQ-012 | TASK-005 的安全启动基础 | 已完成 | [#7](https://github.com/devin930906/userscript-auto-healer/pull/7) | [只读观测整合](https://github.com/devin930906/userscript-auto-healer/commit/ee360dbdd936b92cc44609e7680d551fe364289d) |
| TASK-007 | #486 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/486) | [TASK-007] 完成 Tampermonkey 产品级验收 | 核心功能 | P1 必要核心 | M2 | REQ-017/018 | TASK-004..006、POC-02T 或已验证授权路径 | 待审查 | [#985](https://github.com/devin930906/userscript-auto-healer/pull/985)（Ready for review） | PR Head 检查 27 项成功、2 项可选诊断跳过；Chrome 来源仍为自报，真实 Profile、GM 与业务正反例未验收 |
| TASK-008 | #980 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/980) | [TASK-008] 完成产品故障分类与脱敏日志整合 | 核心功能 | P1 必要核心 | M2 | REQ-013 | TASK-003、TASK-006、TASK-007 | 受阻 | 见既有任务明细 | 产品故障分类与集成仍待完成；前次 Windows 失败实际为 TEST-010/012/026，最新完整候选运行通过；不得误记为 TEST-013 失败 |
| TASK-009 | #487 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/487) | [TASK-009] 连接真实诊断、授权与保守修复候选 | 核心功能 | P1 必要核心 | M3 | REQ-014/019 | TASK-008 | 受阻 | 见既有任务明细 | TEST-014/019 完整联动未验收 |
| TASK-010 | #488 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/488) | [TASK-010] 完成可信业务断言与自动验收门控 | 安全与测试 | P1 必要核心 | M3 | REQ-018/021 | TASK-007、TASK-009 | 受阻 | 见既有任务明细 | TEST-018/021 真实环境未验收 |
| TASK-011 | #489 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/489) | [TASK-011] 完成可恢复的原子脚本事务与回滚 | 核心功能 | P1 必要核心 | M3 | REQ-020/021 | TASK-002、TASK-010 | 受阻 | 见既有任务明细 | TEST-020/021 完整应用和恢复未验收 |
| TASK-012 | #603 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/603) | [TASK-012] 完成脚本导出与管理器内版本状态 | 核心功能 | P2 必要完善 | M3 | REQ-023 | TASK-007、TASK-011 | 受阻 | 见既有任务明细 | 真实管理器的 TEST-023 未验收 |
| TASK-013 | #857 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/857) | [TASK-013] 完成批量脚本诊断、验收与恢复编排 | 核心功能 | P1 必要核心 | M3 | REQ-022 | TASK-008..012 | 受阻 | [#978](https://github.com/devin930906/userscript-auto-healer/pull/978)，[交接 #979](https://github.com/devin930906/userscript-auto-healer/pull/979) | [合并后回归](https://github.com/devin930906/userscript-auto-healer/actions/runs/46119733874)，完整 TEST-022/GATE-007 未验收 |
| TASK-014 | #604 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/604) | [TASK-014] 完成可选 AI 网关、授权与成本保护 | 数据接口 | P2 必要完善 | M3 | REQ-015/016 | TASK-009、TASK-013 | 受阻 | [#883](https://github.com/devin930906/userscript-auto-healer/pull/883)、[#893](https://github.com/devin930906/userscript-auto-healer/pull/893) | TEST-015/016 完整链路未验收 |
| TASK-015 | #605 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/605) | [TASK-015] 完成授权健康监控与持久证据历史 | 核心功能 | P2 必要完善 | M3 | REQ-024 | TASK-010、TASK-013 | 受阻 | 见既有任务明细 | TEST-024 完整历史与监控未验收 |
| TASK-016 | #606 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/606) | [TASK-016] 验证多脚本共享兼容层及回滚 | 兼容性 | P2 必要完善 | M3 | REQ-025 | TASK-009、TASK-010、TASK-015 | 受阻 | 见既有任务明细 | TEST-025 真实多脚本回归未验收 |
| TASK-017 | #607 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/607) | [TASK-017] 完成 Windows 界面和端到端用户旅程 | 用户交互 | P1 必要核心 | M4 | REQ-001..025 | TASK-013..016 | 受阻 | [#101](https://github.com/devin930906/userscript-auto-healer/pull/101)、[#102](https://github.com/devin930906/userscript-auto-healer/pull/102) | 真实 Windows GUI 与 TEST-002/022 未验收 |
| TASK-018 | #608 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/608) | [TASK-018] 完成安全审计与可信产品端到端回归 | 安全与测试 | P1 必要核心 | M4 | REQ-001..026 | TASK-017 | 受阻 | [#837](https://github.com/devin930906/userscript-auto-healer/pull/837) | 历史自动化通过，当前 TEST-007/018/026 完整验收待完成 |
| TASK-019 | #609 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/609) | [TASK-019] 验证最终 Windows EXE 安装、升级及数据保留 | 安装打包 | P1 必要核心 | M4 | REQ-027 | TASK-018、POC-03 | 待审查 | [#986](https://github.com/devin930906/userscript-auto-healer/pull/986)（Ready for review） | [精确 Head 生产构建](https://github.com/devin930906/userscript-auto-healer/actions/runs/47981846222) 双包 Smoke 成功；真实前版升级及 MANUAL-004/005/008 未验收 |
| TASK-020 | #610 | [共用最终验收 Issue](https://github.com/devin930906/userscript-auto-healer/issues/610) | 验证真实 Windows 便携 ZIP | 交付与验证 | P1 必要核心 | M4 | REQ-028 | TASK-018、ZIP 工具验证 | 受阻 | [#839](https://github.com/devin930906/userscript-auto-healer/pull/839) | 历史候选有机器验证，最终 TEST-028 未验收 |
| TASK-021 | #610 | [Issue](https://github.com/devin930906/userscript-auto-healer/issues/610) | [TASK-021] 整合全部 Stable 门禁并验收 Windows EXE 与便携 ZIP | 发布验收 | P1 必要核心 | M5 | REQ-001..028 | TASK-019、TASK-020 | 受阻 | 见既有任务明细 | GATE-001..011、最终集中人工验收及正式发布收据待完成 |

## 独立工程治理阻断（不计入 Stable 产品任务数）

| 内部编号 | GitHub Issue | 任务名称 | 类别 | 优先级 | 状态 | 当前证据 |
| --- | --- | --- | --- | --- | --- | --- |
| GOV-001 | [#987](https://github.com/devin930906/userscript-auto-healer/issues/987) | 修复 Squash 合并候选的 Required Status Check 上下文缺失 | 工程治理 / CI-CD | P0 阻断 | 受阻 | PR #985 Head 检查成功，但 Ruleset Rule Suite 5646132229 对 Squash 候选 `4824f2329fc52c133126538591cceb49f9cf6c27` 报告必需检查 expected；main 未改变。 |

GOV-001 是独立仓库治理阻断，不计入 TASK-001 至 TASK-021 的 Stable 产品任务分母。解决前不得强制合并、伪造状态或降低 Ruleset。

TASK-001..004 和 TASK-006 的原有交付使用合并 PR 和对应验证登记，历史没有建立独立 Issues。当前有 15 条正式开放产品 Issue，另有 1 条 GOV-001 治理 Issue，共 16 条开放 Issue。TASK-008 的 [#980](https://github.com/devin930906/userscript-auto-healer/issues/980) 追踪未完成的产品整合。TASK-020 的剩余工作与 #610 的最终便携 ZIP 验收重合，继续使用现有入口。历史缺陷 [#215](https://github.com/devin930906/userscript-auto-healer/issues/215)、[#440](https://github.com/devin930906/userscript-auto-healer/issues/440)、[#480](https://github.com/devin930906/userscript-auto-healer/issues/480) 及已关闭的 Chrome++ 接入 [#856](https://github.com/devin930906/userscript-auto-healer/issues/856) 继续保留其原有记录。

## 未决事项

主干后续变更后重新读取 Issues、主要 PR 及完成证据。当前首要治理阻断为 GOV-001 / #987；解除后继续 TASK-005 / #510、TASK-007 / #486、TASK-019 / #609 及其依赖。完整产品、真实环境及发布依赖见 [开发进度](DEVELOPMENT-PROGRESS.md)。

## 变更记录

2026-12-08 更新 PR #984/#985/#986 的真实状态、云端验证证据，并登记独立治理阻断 GOV-001 / #987；保留 21 项 Stable 产品任务基线。
