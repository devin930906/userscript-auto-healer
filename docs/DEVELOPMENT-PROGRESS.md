# 开发进度

- 文档名称：开发进度
- 文档编号：DOC-16
- 文档职责：汇总当前阶段、完成度、证据、受阻任务和续接顺序。
- 当前版本：1.4
- 状态：已确认
- 最后更新日期：2026-12-08
- 适用范围：工程准备、21 项 Stable 产品必要任务及独立工程治理阻断 GOV-001。
- 权威资料来源：[任务登记](ISSUES-REGISTRY.md)、[开发计划](DEVELOPMENT-PLAN.md)、[测试质量计划](TEST-QUALITY-PLAN.md)、[Stable 验收](STABLE-ACCEPTANCE.md)及对应 GitHub 对象。
- 关联文档：[准备交接](PREPARATION-HANDOVER.md)、[追溯矩阵](REQUIREMENTS-TRACEABILITY.md)、[GitHub 开放 Issues](https://github.com/devin930906/userscript-auto-healer/issues?q=is%3Aissue+is%3Aopen)

## 正式正文

### 项目身份与进度基线

Userscript Auto Healer。目标仓库为 `devin930906/userscript-auto-healer`。本表核对以已合并的准备成果为基线。续接时读实时默认分支、全部开放 PR、Issues 与精确 SHA 的检查结果。

### 当前版本与开发阶段

`package.json` 版本为 `1.1.3`，GitHub 最新正式发行 [v1.1.3](https://github.com/devin930906/userscript-auto-healer/releases/tag/v1.1.3) 来自早期提交。下一次 Stable 版本号尚未锁定。当前基线的产品实现和真实验收按各自任务持续维护。

### 前期准备完成度

按 [准备交接](PREPARATION-HANDOVER.md) 的 24 项固定审查计算。合并前 **23 / 24（95.83%）**。准备 PR 通过检查、合并并在默认分支回读成果后，审查项 24 转为通过，准备完成度为 **24 / 24（100.00%）**。该项状态以 PR 和回读收据为准。

### 正式开发任务完成度

**5 / 21（23.81%）**。只有已经整合并满足各自正式任务完成条件的五项任务计入完成。PR #984、#985、#986 均为未合并的局部成果，不计入已完成任务。真实环境验收仍按相应 TEST、MAN 与 GATE 记录。

### 正式开发剩余百分比

**16 / 21（76.19%）**。此比例采用必要产品任务数量口径。独立治理任务 GOV-001 不进入 21 项产品任务分母。可选扩展不进入分母；基线变化须记录旧值、新值、原因和对应任务。

### 自动化验证完成度

**0 / 28（0.00%）**。分母为 TEST-001 至 TEST-028 的 28 个必要验收编号。当前虽有多个 PR 分支 Windows 候选和生产 Smoke 成功，但尚未建立对最终冻结 Stable 候选逐项有效的自动化完整验收收据，因此不计入此完成度。同一测试编号的多个命令合并为一项。

### 人工验收完成度

**0 / 8（0.00%）**。分母为 [最终人工验收](FINAL-MANUAL-ACCEPTANCE.md) 的 8 项必要人工验收。正式集中验收尚未开始，完成后仅纳入对最终候选实际通过且附签署或证据的项目。

### Stable 发布验收完成度

**0 / 11（0.00%）**。现行门禁为 GATE-001 至 GATE-011，下一次 Stable 尚无满足完整条件的候选 SHA 和签署。旧发布、PoC 和阶段候选仍保留其原有验证范围。

### 全部任务数量统计

| 已完成 | 正在处理 | 待执行 | 待验证 | 受阻 | 合计 |
| --- | --- | --- | --- | --- | --- |
| 5 | 2 | 0 | 0 | 14 | 21 |

后续状态使用待执行、进行中、待审查、待合并、待验证、已完成、受阻、失败、已取消、待人工验收。百分比按对应类别已通过数 ÷ 适用项数 × 100%，保留两位小数。分母未建立时写「尚未建立基线」。正式开发剩余百分比为 100% 减开发完成度。

### 已完成任务

| 内部任务编号 | GitHub Issue 编号 | 任务名称 | 状态 | 关联 PR | 提交 SHA | 验收状态 | 最后更新时间 | 证据位置 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TASK-001 | 无 | 安全桌面骨架 | 已完成 | [#1](https://github.com/devin930906/userscript-auto-healer/pull/1) | `083de9db209d00b52183794687f0bb97d04e1e8d` | 骨架安全回归和 Electron smoke 通过 | 2026-11-30 | [Windows 验证](https://github.com/devin930906/userscript-auto-healer/actions/runs/39101063472) |
| TASK-002 | 无 | 脚本导入与路径安全 | 已完成 | [#2](https://github.com/devin930906/userscript-auto-healer/pull/2) | `0a8b8ff1033fc99a01cc0c24978c092a016e7c7a` | 导入、原始字节、路径及程序化桌面操作通过 | 2026-11-30 | [Windows 验证](https://github.com/devin930906/userscript-auto-healer/actions/runs/39103414900) |
| TASK-003 | 无 | 元数据与 AST 定位器 | 已完成 | [#3](https://github.com/devin930906/userscript-auto-healer/pull/3) | `cc15da038ecf01c4c03001e7165b7698eecab4d5` | 只读静态分析阶段通过 | 2026-11-30 | [Windows 验证](https://github.com/devin930906/userscript-auto-healer/actions/runs/39104178253) |
| TASK-004 | 无 | 网站与验证场景登记 | 已完成 | [#4](https://github.com/devin930906/userscript-auto-healer/pull/4) | `dc088797220f9a3d7efa5b1d89dede6ff0ae657c` | 场景登记与校验契约通过 | 2026-11-30 | [Windows 验证](https://github.com/devin930906/userscript-auto-healer/actions/runs/39104629620) |
| TASK-006 | 无 | DOM 与 SPA 动态观测 | 已完成 | [#7](https://github.com/devin930906/userscript-auto-healer/pull/7) | `ee360dbdd936b92cc44609e7680d551fe364289d` | 只读观测阶段通过 | 2026-11-30 | [Windows 验证](https://github.com/devin930906/userscript-auto-healer/actions/runs/39110563542) |

### 正在处理的任务

以下两项已有完整 PR 实现分支并处于待审查状态，但均未合并；PR Head 检查成功不等于任务完成。GOV-001 是独立治理阻断，不计入 21 项产品任务。

| 内部任务编号 | GitHub Issue 编号 | 任务名称 | 状态 | 关联 PR | 提交 SHA | 验收状态 | 最后更新时间 | 证据位置 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TASK-007 | [#486](https://github.com/devin930906/userscript-auto-healer/issues/486) | Tampermonkey 产品级验收 | 待审查 | [#985](https://github.com/devin930906/userscript-auto-healer/pull/985) | `2444a0a63374721f31e23dce68c103b24286ae66` | 27 项检查成功、2 项可选诊断跳过；真实商店来源、GM 与业务正反例及 MANUAL-001/002 未完成 | 2026-12-08 | [PR 检查](https://github.com/devin930906/userscript-auto-healer/actions/runs/46866876768) |
| TASK-019 | [#609](https://github.com/devin930906/userscript-auto-healer/issues/609) | 最终 Windows EXE 生产打包自检 | 待审查 | [#986](https://github.com/devin930906/userscript-auto-healer/pull/986) | `093064ccfc6a97fcf4df991e859fab42d24fa52c` | 精确 Head 生产双包构建与 Smoke 通过；真实前版升级及 MANUAL-004/005/008 未完成 | 2026-12-08 | [生产构建](https://github.com/devin930906/userscript-auto-healer/actions/runs/47981846222) |

### 尚未开始的任务

当前没有独立的未开始必要产品任务。未完成任务已按真实依赖归入正在处理或受阻状态；独立治理阻断 GOV-001 不计入 21 项产品任务。

### 受阻与失败任务

| 内部任务编号 | GitHub Issue 编号 | 任务名称 | 状态 | 关联 PR | 提交 SHA | 验收状态 | 最后更新时间 | 证据位置 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TASK-005 | [#510](https://github.com/devin930906/userscript-auto-healer/issues/510) | Chrome/CDP 启动故障诊断 | 受阻 | [#984](https://github.com/devin930906/userscript-auto-healer/pull/984)（Draft） | `6b577783e336661d45ff9312bd2e95e4d84ce3c5` | 云端完整候选 1,349 通过、0 失败、3 跳过；原始间歇性故障仍未复现，诊断 PR 不构成根因修复 | 2026-12-08 | [候选回归](https://github.com/devin930906/userscript-auto-healer/actions/runs/47987007935) |
| TASK-008 | [#980](https://github.com/devin930906/userscript-auto-healer/issues/980) | 故障分类与日志 | 受阻 | 见任务明细 | 尚无最终验收 SHA | 产品故障分类与集成仍未完成；前次 Windows 失败实际为 TEST-010/012/026，最新完整候选运行通过；TEST-013 未被该次失败触发 | 2026-12-08 | [任务明细](DEVELOPMENT-PLAN.md) |
| TASK-009 | [#487](https://github.com/devin930906/userscript-auto-healer/issues/487) | 诊断至保守候选 | 受阻 | 见 Issue | 尚无最终验收 SHA | 需 TASK-008 的产品诊断证据 | 2026-11-30 | [任务登记](ISSUES-REGISTRY.md) |
| TASK-010 | [#488](https://github.com/devin930906/userscript-auto-healer/issues/488) | 自动验收门控 | 受阻 | 见 Issue | 尚无最终验收 SHA | 需真实管理器及受控候选 | 2026-11-30 | [任务登记](ISSUES-REGISTRY.md) |
| TASK-011 | [#489](https://github.com/devin930906/userscript-auto-healer/issues/489) | 原件保护与恢复 | 受阻 | 见 Issue | 尚无最终验收 SHA | 需通过 TASK-010 的可信门控 | 2026-11-30 | [任务登记](ISSUES-REGISTRY.md) |
| TASK-012 | [#603](https://github.com/devin930906/userscript-auto-healer/issues/603) | 导出与管理器版本状态 | 受阻 | 见 Issue | 尚无最终验收 SHA | 需完成 TASK-007、TASK-011 | 2026-11-30 | [任务登记](ISSUES-REGISTRY.md) |
| TASK-013 | [#857](https://github.com/devin930906/userscript-auto-healer/issues/857) | 批量处理与恢复 | 受阻 | [#978](https://github.com/devin930906/userscript-auto-healer/pull/978) | `e7b4482efc976a818700896ad5b9d4978922d58a` | [PR #960](https://github.com/devin930906/userscript-auto-healer/pull/960) 整合只读导入调度与 AST 检查点；相关动态、真实管理器、授权修复及完整恢复仍须验收，依赖 TASK-008..012 | 2026-11-30 | [阶段验证](https://github.com/devin930906/userscript-auto-healer/actions/runs/46119733874) |
| TASK-014 | [#604](https://github.com/devin930906/userscript-auto-healer/issues/604) | 可选 AI 网关 | 受阻 | [#893](https://github.com/devin930906/userscript-auto-healer/pull/893) | 见对应 PR | 需 TASK-009、TASK-013 | 2026-11-30 | [任务登记](ISSUES-REGISTRY.md) |
| TASK-015 | [#605](https://github.com/devin930906/userscript-auto-healer/issues/605) | 健康监控和历史 | 受阻 | 见 Issue | 尚无最终验收 SHA | 需 TASK-010、TASK-013 | 2026-11-30 | [任务登记](ISSUES-REGISTRY.md) |
| TASK-016 | [#606](https://github.com/devin930906/userscript-auto-healer/issues/606) | 多脚本兼容及恢复 | 受阻 | 见 Issue | 尚无最终验收 SHA | 需已验收修复、验证和监控证据 | 2026-11-30 | [任务登记](ISSUES-REGISTRY.md) |
| TASK-017 | [#607](https://github.com/devin930906/userscript-auto-healer/issues/607) | Windows 完整用户旅程 | 受阻 | [#101](https://github.com/devin930906/userscript-auto-healer/pull/101)、[#102](https://github.com/devin930906/userscript-auto-healer/pull/102) | 见对应 PR | 需 TASK-013..016 | 2026-11-30 | [任务登记](ISSUES-REGISTRY.md) |
| TASK-018 | [#608](https://github.com/devin930906/userscript-auto-healer/issues/608) | 安全审计与端到端回归 | 受阻 | [#837](https://github.com/devin930906/userscript-auto-healer/pull/837) | 见对应 PR | 需 TASK-017 和完整产品验收输入 | 2026-11-30 | [任务登记](ISSUES-REGISTRY.md) |

| TASK-020 | [#610](https://github.com/devin930906/userscript-auto-healer/issues/610) | 最终真实便携 ZIP | 受阻 | [#839](https://github.com/devin930906/userscript-auto-healer/pull/839) | 见对应 PR | 需 TASK-018 与冻结候选人工直启、迁移及保留数据验证 | 2026-11-30 | [Stable 验收](STABLE-ACCEPTANCE.md) |
| TASK-021 | [#610](https://github.com/devin930906/userscript-auto-healer/issues/610) | Stable 双产物正式验收 | 受阻 | 见 Issue | 尚无最终验收 SHA | 需 TASK-019/020、全部 GATE、发布授权和回读 | 2026-11-30 | [Stable 验收](STABLE-ACCEPTANCE.md) |

### 当前分支及未合并 PR

默认分支 `main` 当前 SHA 为 `f667c36951a82716f3ffc857d1271c676df21ba0`，本轮没有任何产品 PR 合并。当前未合并产品 PR：[#984](https://github.com/devin930906/userscript-auto-healer/pull/984)（TASK-005，Draft，Head `6b577783e336661d45ff9312bd2e95e4d84ce3c5`）、[#985](https://github.com/devin930906/userscript-auto-healer/pull/985)（TASK-007，Ready for review，Head `2444a0a63374721f31e23dce68c103b24286ae66`）、[#986](https://github.com/devin930906/userscript-auto-healer/pull/986)（TASK-019，Ready for review，Head `093064ccfc6a97fcf4df991e859fab42d24fa52c`）。PR #985 的正常 Squash 合并被 Ruleset 拒绝，原因及恢复条件登记在 GOV-001 / Issue #987。 另有 [#988](https://github.com/devin930906/userscript-auto-healer/pull/988) 为 GOV-001 的 docs-only 进度与追溯同步 PR，不包含产品代码。

### 已知风险与待决策事项

TASK-005 原始 Chrome/CDP 间歇性故障仍未在云端复现；PR #984 仅增加诊断辅助。TASK-007 的 Chrome 来源提示仍不构成商店真实性证明，真实 Tampermonkey/GM/业务正反例未验收。TASK-019 的生产双包 Smoke 已在临时 Runner 成功，但真实前版升级、用户数据保留及干净 VM 未验收。PR #986 的临时候选 Artifact 名称含 STABLE 且文件名未包含架构，正式发布前必须修正命名。GOV-001 / [Issue #987](https://github.com/devin930906/userscript-auto-healer/issues/987) 是独立 P0 治理阻断：PR Head 检查成功，但 Squash 合并候选缺少同名 Required Status Check；此外近期治理工作流运行出现 startup_failure 且无 job/log，原因尚无法确认；不得绕过或降低 Ruleset。风险及恢复记载见 [安全与风险](SECURITY-RISK.md) 和 [最终人工验收](FINAL-MANUAL-ACCEPTANCE.md)。

### 下一项开发任务

**立即下一项：GOV-001 / [#987](https://github.com/devin930906/userscript-auto-healer/issues/987)**。先取得仓库管理员对安全合并队列/Required Check 上下文修复的授权并解决治理阻断；不得降低规则或伪造状态。解除后按正常 PR 流程整合 #985、#986。产品任务下一优先级仍为 TASK-005 / [#510](https://github.com/devin930906/userscript-auto-healer/issues/510)：在获准的云端环境继续寻找可重复的原始故障证据；不得要求用户本地运行脚本替代本轮云端开发。

### 最近验证与完成证据

- PR #984 当前 Head `6b577783e336661d45ff9312bd2e95e4d84ce3c5` 的完整 Windows 候选运行 [47987007935](https://github.com/devin930906/userscript-auto-healer/actions/runs/47987007935) 成功：1,349 通过、0 失败、3 条件跳过；复验通过 TEST-010/012/026。候选 Artifact [16135424236](https://github.com/devin930906/userscript-auto-healer/actions/runs/47987007935/artifacts/16135424236)，总大小 278,139,857 bytes，SHA-256 `73618b724afd724d130c87059e3c168d6859dfd1ad2d760f72a05081b1829d39`，有效期至 2026-12-11。前次失败运行 [46871378212](https://github.com/devin930906/userscript-auto-healer/actions/runs/46871378212) 的原始日志指向 TEST-010/012/026，最新运行未复现；不误记为 TEST-013。
- 两轮 Chrome 启动诊断 [47982145791](https://github.com/devin930906/userscript-auto-healer/actions/runs/47982145791)、[47983898744](https://github.com/devin930906/userscript-auto-healer/actions/runs/47983898744) 均成功，但原始用户环境故障仍未复现。
- PR #985 的 Tampermonkey 矩阵与相关检查在 PR Head 上成功；来源提示仍为 Chrome 自报，`storeProvenanceVerified=false`，真实业务与人工验收未完成。
- PR #984 当前 Head `6b577783e336661d45ff9312bd2e95e4d84ce3c5` 的完整 Windows 候选运行 [47987007935](https://github.com/devin930906/userscript-auto-healer/actions/runs/47987007935) 成功：1,349 通过、0 失败、3 条件跳过；候选 Artifact [16135424236](https://github.com/devin930906/userscript-auto-healer/actions/runs/47987007935/artifacts/16135424236)，总大小 278,139,857 bytes，SHA-256 `73618b724afd724d130c87059e3c168d6859dfd1ad2d760f72a05081b1829d39`，有效期至 2026-12-11。此结果只覆盖 PR 候选和 Windows 自动化，不复现 TASK-005 原始用户环境故障，也不计入冻结 Stable 验收。
- PR #986 精确 Head `093064ccfc6a97fcf4df991e859fab42d24fa52c` 的生产构建 [47981846222](https://github.com/devin930906/userscript-auto-healer/actions/runs/47981846222) 成功；候选 Artifact [16133775514](https://github.com/devin930906/userscript-auto-healer/actions/runs/47981846222/artifacts/16133775514)，总大小 274,487,629 bytes。Setup SHA-256 `851e11826157025e385029ede67d7e06809ce50e5fd211edb116c19d5c82c630`；Portable SHA-256 `ae3477c7896b09c7f8cf800bdef564c8ef089501d764714b9c0acda30490e8fa`。工作流显式 `publish_release=false`，正式 Release 步骤跳过。
- PR #985 正常 Squash 合并触发 Ruleset Rule Suite 5646132229 失败：检查存在于 PR Head，但缺失于合并候选 SHA `4824f2329fc52c133126538591cceb49f9cf6c27`。其后 PR #984/#985/#986/#988 的治理工作流运行 47987005363、47984400945、47982485717、47985177958、47984485698、47982497217、47986753549、47987171854 均以 startup_failure 结束且无 job 记录；具体原因无法确认。PR #988 的前一 Head `8924b356b2d55cbe689b695a789e0a6e853fbe0d` 的 Documentation Integrity 运行 47987178235 通过，但本次更新后的新提交仍须重新验证。main 仍为 `f667c36951a82716f3ffc857d1271c676df21ba0`，未合并、未绕过。
- 正式任务的证据与适用范围见 [Issues 登记](ISSUES-REGISTRY.md)、[测试质量计划](TEST-QUALITY-PLAN.md) 及对应实际 PR 和 Actions。

### 完整进度变更记录

| 日期 | 事件 | 基线及影响 |
| --- | --- | --- |
| 2026-11-30 | 核对工程基线与进度 | 21 项必要任务中有 5 项满足各自工程交付范围；按正式证据保留进度与待验证状态。 |
| 2026-12-08 | 云端续接、PR 核查与生产候选验证 | 产品完成度仍为 5/21；PR #984/#985/#986 未合并；PR #984 Head 更新至 6b577，最新候选运行 47987007935 为 1,349 通过、0 失败、3 跳过；PR #988 的文档检查在更新前 Head 通过。GOV-001 / #987 仍阻断 Required Status Check 合并候选上下文；候选与生产 Smoke 不计入冻结 Stable 的自动化/人工/门禁完成度。 |

## 未决事项

按照准备交接核对 PR，按本页及任务登记更新每次正式开发的开始、实现、验证、审查、合并及验收状态。GOV-001 的 Ruleset/合并队列设置须取得管理员授权；任何临时 Artifact 均不得标记为正式 Release。

## 变更记录

2026-12-08 更新云端 PR、候选构建、失败复验、治理阻断及 21 项 Stable 产品任务计数；保留原有 18 个固定分区。2026-12-08 续更：将 TASK-005 的当前 PR Head、候选运行与 Artifact 证据同步至最新真实 SHA，并记录 PR #988 文档检查与治理工作流状态。
