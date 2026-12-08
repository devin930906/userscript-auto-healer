# 开发进度

- 文档名称：开发进度
- 文档编号：DOC-16
- 文档职责：汇总当前阶段、完成度、证据、受阻任务和续接顺序。
- 当前版本：1.3
- 状态：已确认
- 最后更新日期：2026-12-08
- 适用范围：工程准备及下一次 Stable 必要任务。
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

**5 / 21（23.81%）**。已满足各自明确的工程任务交付范围并有合并、适用范围验证的五项任务列于下方。完整真实环境验收仍应按相应 TEST、MAN 与 GATE 记录。部分实现、历史候选、旧 Release、Issue 状态及 PR 数量各自保留证据。

### 正式开发剩余百分比

**16 / 21（76.19%）**。此比例采用必要任务数量口径。可选扩展不进入分母。基线变化须记录旧值、新值、原因和对应任务，完成证据因回归失效时按实际情况回退。

### 自动化验证完成度

**0 / 28（0.00%）**，剩余 **28 / 28（100.00%）**。分母为 TEST-001 至 TEST-028 的 28 个必要验收编号，当前尚未建立对冻结候选逐项有效的自动化完整验收收据。本阶段按 [测试质量计划](TEST-QUALITY-PLAN.md) 维护每项适用自动验证；同一测试编号的多个命令合并为一项。主干及任务分支的测试证据列于「最近验证与完成证据」。

### 人工验收完成度

**0 / 8（0.00%）**，剩余 **8 / 8（100.00%）**。分母为 [最终人工验收](FINAL-MANUAL-ACCEPTANCE.md) 的 8 项必要人工验收。正式集中验收尚未开始，完成后仅纳入对最终候选实际通过且附签署或证据的项目。

### Stable 发布验收完成度

**0 / 11（0.00%）**，剩余 **11 / 11（100.00%）**。现行门禁为 GATE-001 至 GATE-011，下一次 Stable 尚无满足完整条件的候选 SHA 和签署。旧发布、PoC 和阶段候选仍保留其原有验证范围。

### 全部任务数量统计

| 已完成 | 正在处理 | 待执行 | 待验证 | 受阻 | 合计 |
| --- | --- | --- | --- | --- | --- |
| 5 | 0 | 0 | 0 | 16 | 21 |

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

TASK-005/#510 的原始故障尚未在本机复现。TASK-007/#486 已在获准的真实 Chrome/Tampermonkey 会话取得一项用户脚本删除业务的正例，并继续核对产品管理器诊断、GM 与正反业务证据。完整准入和阻断条件见下表。TASK-013 的上一阶段在 PR #978 已整合，剩余工作按下表及依赖继续登记。准备工作不计入产品 TASK 数。

| 内部任务编号 | GitHub Issue 编号 | 任务名称 | 状态 | 关联 PR | 提交 SHA | 验收状态 | 最后更新时间 | 证据位置 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 无 | 无 | 当前无可执行任务 | — | — | — | — | — | — |

### 尚未开始的任务

这里的未开始指下一增量工作尚未开工。历史实现与验证继续追踪。

| 内部任务编号 | GitHub Issue 编号 | 任务名称 | 状态 | 关联 PR | 提交 SHA | 验收状态 | 最后更新时间 | 证据位置 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 无 | 无 | 暂无可启动任务；依赖项均记录在受阻表 | — | — | — | — | — | — |

### 受阻与失败任务

| 内部任务编号 | GitHub Issue 编号 | 任务名称 | 状态 | 关联 PR | 提交 SHA | 验收状态 | 最后更新时间 | 证据位置 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TASK-005 | [#510](https://github.com/devin930906/userscript-auto-healer/issues/510) | Chrome/CDP 启动故障诊断 | 受阻 | 草稿 [#984](https://github.com/devin930906/userscript-auto-healer/pull/984)；历史 [#6](https://github.com/devin930906/userscript-auto-healer/pull/6) | 分支 `codex/task005-local-stable-20261201`，基于 `main@f667c36951a82716f3ffc857d1271c676df21ba0`。本机复验基线 `8d2486c310e0dd366842c1041afcb73b1a1ba809` | 自管 Chrome 启动与冷／预热 Profile 对照通过；2026-12-08 云端 Windows 2025 单次启动样本通过，历史 `CDP_TIMEOUT` 仍未复现，仍需同类可复现失败或等价因果证据 | 2026-12-08 | [本机诊断收据](evidence/task005-local-diagnostic-20261201.md)、[云端启动日志 #47985480876](https://github.com/devin930906/userscript-auto-healer/actions/runs/47985480876)、[同 Runner 全套对照 #47986198805](https://github.com/devin930906/userscript-auto-healer/actions/runs/47986198805) |
| TASK-007 | [#486](https://github.com/devin930906/userscript-auto-healer/issues/486) | Tampermonkey 产品验收 | 受阻 | 历史交接 [#979](https://github.com/devin930906/userscript-auto-healer/pull/979) | 本机验证代码基线 `1de15c7690161171a18aa232be778f5483ebabd8` | 已取得一个获准的真实用户脚本删除业务正例，并验证当前 Chrome 扩展身份和站点权限。完整验收仍须绑定获准专用 Profile、产品诊断与 GM 收据、同一授权场景的业务正反断言及支持矩阵 | 2026-12-01 | [Issue #486](https://github.com/devin930906/userscript-auto-healer/issues/486)、[MANUAL-001/002](FINAL-MANUAL-ACCEPTANCE.md) |
| TASK-008 | [#980](https://github.com/devin930906/userscript-auto-healer/issues/980) | 故障分类与日志 | 受阻 | 见任务明细 | 尚无最终验收 SHA | 需 TASK-007 真实管理器诊断源 | 2026-11-30 | [任务明细](DEVELOPMENT-PLAN.md) |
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
| TASK-019 | [#609](https://github.com/devin930906/userscript-auto-healer/issues/609) | 最终 Windows EXE | 受阻 | [#839](https://github.com/devin930906/userscript-auto-healer/pull/839) | 见对应 PR | 需 TASK-018 与冻结候选人工安装、升级和卸载 | 2026-11-30 | [Stable 验收](STABLE-ACCEPTANCE.md) |
| TASK-020 | [#610](https://github.com/devin930906/userscript-auto-healer/issues/610) | 最终真实便携 ZIP | 受阻 | [#839](https://github.com/devin930906/userscript-auto-healer/pull/839) | 见对应 PR | 需 TASK-018 与冻结候选人工直启、迁移及保留数据验证 | 2026-11-30 | [Stable 验收](STABLE-ACCEPTANCE.md) |
| TASK-021 | [#610](https://github.com/devin930906/userscript-auto-healer/issues/610) | Stable 双产物正式验收 | 受阻 | 见 Issue | 尚无最终验收 SHA | 需 TASK-019/020、全部 GATE、发布授权和回读 | 2026-11-30 | [Stable 验收](STABLE-ACCEPTANCE.md) |

### 当前分支及未合并 PR

默认分支 `main` 当前为 `f667c36951a82716f3ffc857d1271c676df21ba0`。当前开放产品 PR 共 3 个：PR [#984](https://github.com/devin930906/userscript-auto-healer/pull/984) 为 TASK-005 草稿，分支 `codex/task005-local-stable-20261201`，Issue #510 仍因原始间歇性 `CDP_TIMEOUT` 未复现而开放；PR [#985](https://github.com/devin930906/userscript-auto-healer/pull/985) 为 TASK-007 正式审查中，head `2444a0a63374721f31e23dce68c103b24286ae66`；PR [#986](https://github.com/devin930906/userscript-auto-healer/pull/986) 为 TASK-019/020 打包隔离改动，head `093064ccfc6a97fcf4df991e859fab42d24fa52c`。#985、#986 均尚未合并，Squash 候选的 Required Status Check 缺失由 GOV-001 / [#987](https://github.com/devin930906/userscript-auto-healer/issues/987) 追踪。准备 PR #981 的历史状态保留于原始记录。

### 已知风险与待决策事项

Chrome 间歇性故障根因、实际 Tampermonkey Profile、授权脚本/场景、真实业务断言、用户 Windows 双包签署及发布版本仍需按任务核对。另有独立治理阻断 GOV-001 / [#987](https://github.com/devin930906/userscript-auto-healer/issues/987)：仓库为个人账户拥有的公开仓库，当前不具备 GitHub Merge Queue 资格；在仓库所有者决定是否迁移至符合资格的 Organization 前，不修改 Ruleset、不降低保护、不增加检查写权限。该治理任务不计入 21 项产品任务分母。风险及恢复记载见 [安全与风险](SECURITY-RISK.md) 和 [最终人工验收](FINAL-MANUAL-ACCEPTANCE.md)。

### 下一项开发任务

**当前首要阻断：GOV-001 / [#987](https://github.com/devin930906/userscript-auto-healer/issues/987)**。现有 Ruleset `26307718` 要求严格的 `Issue coordination / stale round fence` 检查；PR #985/#986 的 PR Head 检查成功，但 Squash 合并候选 SHA 没有对应检查。仓库 owner type 为 `User` 且 visibility 为 `public`，当前不符合 GitHub Merge Queue 的资格。未获仓库所有者明确决定前，不迁移仓库、不改 Ruleset、不增加 `checks:write` / `statuses:write`，因此 #985/#986 暂不能安全整合。

TASK-005 / [#510](https://github.com/devin930906/userscript-auto-healer/issues/510) 仍为 P0 产品阻断：run #47985480876 和 #47986198805 均在 Windows 2025 成功，但没有复现历史 `CDP_TIMEOUT` 或建立根因；不得修改生产启动逻辑或关闭 Issue。TASK-007 / [#486](https://github.com/devin930906/userscript-auto-healer/issues/486) 的真实 Tampermonkey Profile、GM 与业务正反证据仍未完成。GOV-001 解阻后，先按原有审查与合并规则整合 #985/#986，再依 [开发计划](DEVELOPMENT-PLAN.md) 解锁下游任务。

### 最近验证与完成证据

- 2026-12-08 TASK-005 Windows 2025 云端诊断：[run #47985480876（run 527）](https://github.com/devin930906/userscript-auto-healer/actions/runs/47985480876) 在 `codex/task005-local-stable-20261201` 的 `bee69dacf9591b491a2574e199a7f7659f900bb5` 完成，72 项测试中 71 通过、0 失败、1 跳过。签名 Chrome 启动日志标记在 `T0_1S` 观察到，CDP 版本在 `t1` 解析，固定端口观察为 `state=1 endpointMarker=0`。这是一次成功样本，不是原始间歇性 `CDP_TIMEOUT` 的复现或根因证据；TASK-005 继续受阻，未修改生产启动逻辑。 同一 Runner 的完整套件前后对照另见 [run #47986198805（run 529）](https://github.com/devin930906/userscript-auto-healer/actions/runs/47986198805)：前置隔离套件 71 通过/0 失败/1 跳过；完整注册套件 1,350 通过/0 失败/2 跳过（共 1,352）；后置隔离套件 71 通过/0 失败/1 跳过，三个阶段退出码均为 0。三次样本均观察到 T0_1S 启动标记，CDP 版本分别在 t1、t0、t0 解析。完整负载前后仍未复现历史 `CDP_TIMEOUT`，不构成根因或修复证据。

- [PR #978 合并后 Windows Application Checks](https://github.com/devin930906/userscript-auto-healer/actions/runs/46119733874) 的产品基线为 `e7b4482efc976a818700896ad5b9d4978922d58a`，共 1,346 项，1,343 通过、0 失败、3 条件跳过，Windows Shell Smoke 通过。其后审查输入仅含 PR #979 的文档差异。
- [Chrome 启动诊断](https://github.com/devin930906/userscript-auto-healer/actions/runs/46119855584) 在相同基线上记录受控样本通过，间歇性失败根因仍待重现。
- 2026-12-01 本机基线 `f667c36951a82716f3ffc857d1271c676df21ba0`：`npm run build` 通过；TASK-005 定向回归 56 通过、0 失败、4 个真实浏览器场景依授权条件跳过。完整 `npm test` 为 1,347 项、1,334 通过、1 失败、12 跳过；唯一失败 TEST-003 symlink 创建被 Windows 返回 `EPERM`。
- 2026-12-01 TASK-005 本机隔离对照入口通过单测并以官方签名 Chrome 和新建临时 Profile 启动；无 CDP 预初始化进程退出码为 `2147483651`，测试未进入冷／预热 CDP 对照。这不是原始 CDP_TIMEOUT，尚无根因结论。详细记录见[本机诊断收据](evidence/task005-local-diagnostic-20261201.md)。
- 2026-12-01 TASK-005 增加脱敏 stderr 类别摘要，并验证显式本机 opt-in 的 GPU 禁用变量；该变量未改变 Chrome 预热退出码。构建与三项诊断门控/摘要单测通过；独立代码审查无剩余发现。仍未获得根因证据。
- 只读历史日志确认：run #40942588922 的 TEST-006/008/009 以 `CDP_TIMEOUT` 失败，阶段为 `FETCH_REFUSED=76`、`FETCH_TIMEOUT=1`、`CHILD_RUNNING_NO_CDP=1`；run #46119855584 的三个受控 Windows 样本在约 t1 解析 CDP 版本。不同 SHA/负载的成功样本没有定位原失败根因。
- 本机真实隔离 TEST-006/008/009 入口执行后可解析 CDP 版本并通过 PID 证明；多次运行分别在 Browser WebSocket 证明或 Target.createTarget 标签创建阶段失败。失败 stderr 摘要为固定类别，未保留原始内容；原始 `CDP_TIMEOUT` 未复现。最新诊断提交 `873e3fb`；build、七项定向测试、PowerShell 7 环境恢复探针和独立复审通过。
- 2026-12-01 在代码/测试基线 `c7b407c` 执行 `npm run build` 通过；本机运行九项 Tampermonkey 管理器/日志/CI 矩阵检查，共 172 个测试：169 通过、0 失败、3 跳过。跳过项均为仅限专用 Windows Actions 执行的真实 Chrome/CRX 场景；该结果验证本机自动化阶段，不证明真实用户 Tampermonkey、脚本或业务通过。
- 已将 TASK-005 本机分支推送至 GitHub，并建立草稿 PR #984（`Refs #510`，不自动关闭 Issue）。推送和 PR 自动触发的检查由 GitHub 按工作流规则运行；本地没有手动派发或重跑 Actions。PR 的最新 head/check 状态以 GitHub 实时页为准。
- 2026-12-01 在本机 Windows 10 Pro x64（19045）、Node.js 26.12.1、npm 11.20.0、PowerShell 7.6.9，使用基线 `8d2486c310e0dd366842c1041afcb73b1a1ba809` 复核权限差异。最小文件符号链接探针在沙盒返回 `EPERM`，在本机获准执行账号创建和回读成功。后者运行 `npm test`（含构建），1,352 项共 1,340 通过、0 失败、12 条件跳过。原 TEST-003 文件符号链接断言通过。未更改系统权限。
- 同一基线执行 `scripts/test-windows-portable-relocation.ps1` 和 `scripts/test-windows-candidate-checksums.ps1`，两项本机自测均以退出码 0 结束。覆盖本机 CIM 查询、进程退出、文件锁与搬移，以及候选校验清单正反例。下一次 Stable 的实际 EXE、ZIP 及其运行验收仍依 TASK-019/020 的前置依赖和冻结候选执行。
- 同一基线在获准的本机账号运行 `Invoke-Task005LocalDiagnostic.ps1` 的自管启动及冷／预热两种模式，各 1 通过、0 失败、0 跳过。冷 Profile 的 CDP 版本在 `t3` 解析，预热 Profile 在 `t1` 解析，两组通过 PID 与 WebSocket 身份验证。当前收据保留历史间歇性 `CDP_TIMEOUT` 为未复现。详见[本机诊断收据](evidence/task005-local-diagnostic-20261201.md)。
- 2026-12-01 在本机 Windows 10 Pro x64 使用 `package-lock.json` 锁定的 Electron 44.9.1。归档 SHA-256 与 Electron 依赖附带的清单一致。`npm run build` 通过，实际运行 `--uahtest-shell-only` 后退出码 0，回执确认 preload IPC、渲染沙盒、自动修复关闭和临时 userData 归属。此证据适用于源码基线 `1de15c7690161171a18aa232be778f5483ebabd8` 的本机桌面启动。
- 同一代码基线的 Tampermonkey 适配、安装预检和 GM 探针定向回归 78 通过、0 失败、2 条件跳过。独立的 Chrome Browser MCP 实测确认真实 Chrome 158.0.8127.89、Tampermonkey 5.5.1（MV3）及目标站点权限；获准脚本执行一次真实删除业务，唯一测试对象删除请求返回 HTTP 200，回查返回 HTTP 404。临时对话和标签已清理，既有草稿恢复后经刷新核对。该外部浏览器正例尚不构成桌面产品的完整 TEST-017/018 收据。
- 在同一源码基线复用 `poc/windows-tampermonkey-cloud.cjs` 执行本机独立临时 Profile 对照。CRX3 校验器 5 项通过。Chromium 141.0.7390.37 实际加载了开发者签名与运行时 ID 一致的 Tampermonkey 5.5.1。`document-idle` 的 `native-gm`、`product-original`、`product-candidate` 均在临时 userscript 的安装确认未出现处失败。原件和候选两个用例已取得产品导入、只读检查及手工导出的阶段收据，后续 GM、注入和业务断言未执行。没有将本机扩展分发验证记作 Chrome Web Store 安装证明。
- 2026-12-01 以 Chromium 141 与 145 分别复核同一签名 Tampermonkey 5.5.1 临时脚本安装。两版本均未出现安装确认页。141 记录到 HTTP 200 后触发下载，管理页在 15 秒内始终无可见控件。145 也未识别到管理控件，根因及产品注入、GM 和业务验收仍待验证。详见 [Issue #486](https://github.com/devin930906/userscript-auto-healer/issues/486)。
- 2026-12-01 以编译基线 e0ed4d05300abba39117d8996dd063eae2dda558 和实际 Electron 载荷，用经过发行者数字签名校验的便携 Inno Setup 6.7.3 编译生产安装模板。同期诊断 ZIP 的 160 个文件均通过逐文件 SHA-256 比对。编译产物、散列和验收缺口见 [Issue #609](https://github.com/devin930906/userscript-auto-healer/issues/609)。冻结候选及正式运行验收仍待执行。
- 2026-12-01 在同一 Windows、Chromium 141.0.7390.37 与 CI 签名包上完成隔离路径交叉对照。仅改用短 ASCII Profile 已恢复 Tampermonkey 5.4.1 的安装确认和原生 GM 合成夹具，仅缩短扩展路径仍失败。5.4.1 与 5.5.1 在短路径隔离环境各通过原生 GM、原件和候选三个用例，候选恢复及手工装回原件均有回执。精确基线 34d8dac08a2cf26c26f1d2bde1abf42cd165e430 的 [Windows 矩阵](https://github.com/devin930906/userscript-auto-healer/actions/runs/46678433152) 20 项实际通过。真实业务和完整支持矩阵仍待验，详见 [Issue #486](https://github.com/devin930906/userscript-auto-healer/issues/486)。
- 2026-12-02 TASK-007 在应用自管 Chrome 的只读预检中展示 Chrome 报告的 Tampermonkey 安装来源。Windows 本机全量回归 1335 通过、0 失败、12 条件跳过；隔离 Chromium 141.0.7390.37 与 Tampermonkey 5.4.1 实测返回未打包来源。正式商店来源、注入、GM 与业务验证仍独立判定。实现和验证见 [PR #985](https://github.com/devin930906/userscript-auto-healer/pull/985) 及 [Issue #486](https://github.com/devin930906/userscript-auto-healer/issues/486)。
- 2026-12-02 TASK-007 缩短新建独立 Chrome Profile 的随机目录名。Chromium 141 / Tampermonkey 5.5.1 在同一父目录的 185 字符旧路径缺少管理器确认，163 字符新路径完成确认与合成 GM 回读。Windows 本机全量 1336 通过、0 失败、12 跳过。代码提交 `2444a0a63374721f31e23dce68c103b24286ae66` 已同步至 [草稿 PR #985](https://github.com/devin930906/userscript-auto-healer/pull/985)，[Issue #486](https://github.com/devin930906/userscript-auto-healer/issues/486) 仍开放，真实业务和 MANUAL-002 仍待。
- 2026-12-02 TASK-019/020 正式 Windows 打包自检改用本轮专属 Electron 用户数据与缓存目录。安装烟测遇到现有生产安装登记时停止，并清理本轮安装。Windows 实跑已通过 EXE 全新安装、启动及卸载，ZIP 演练通过重定位、NTFS 只读目录启动，EXE 和 ZIP 各完成 160 项载荷校验。实现见 [PR #986](https://github.com/devin930906/userscript-auto-healer/pull/986) 和 [Issue #609](https://github.com/devin930906/userscript-auto-healer/issues/609)。冻结候选升级、人工验收与发布门禁仍待。
- 2026-12-02 TASK-019/020/021 将三项草稿的精确提交组合为本机候选 `6f35eee83041580943e8e00d3ac09fef08364ac9`。22 个差异文件逐项一致，全量 1344 通过、0 失败、12 跳过；同源 EXE/ZIP 完成 Windows 打包自检、各 160 项文件核验，公开 v1.1.2 至该 1.1.3 候选原位升级、启动、卸载和测试数据保留通过。证据见 [Issue #609](https://github.com/devin930906/userscript-auto-healer/issues/609) 和 [Issue #610](https://github.com/devin930906/userscript-auto-healer/issues/610)。候选仍待正式整合、冻结、人工验收与发布。
- 2026-12-02 TASK-013/017 在联合候选 `6f35eee83041580943e8e00d3ac09fef08364ac9` 的普通 Windows 便携窗口，实际验证两份合成脚本逐项静态结果、重启后匹配同批只读调度、720 项取消并原批次重试、键盘工作区导航；770 份源文件 SHA-256 前后一致。仅为 MANUAL-003/006 的部分实测，完整备份、回滚、候选导出和真实业务仍待。见 [Issue #857](https://github.com/devin930906/userscript-auto-healer/issues/857)、[Issue #607](https://github.com/devin930906/userscript-auto-healer/issues/607)。
- 正式任务的证据与适用范围见 [Issues 登记](ISSUES-REGISTRY.md)、[测试质量计划](TEST-QUALITY-PLAN.md) 及对应实际 PR 和 Actions。

### 完整进度变更记录

| 日期 | 事件 | 基线及影响 |
| --- | --- | --- |
| 2026-11-30 | 核对工程基线与进度 | 21 项必要任务中有 5 项满足各自工程交付范围；按正式证据保留进度与待验证状态。 |
| 2026-12-08 | TASK-005 云端 Windows 启动诊断 | 在 PR #984 head `bee69dacf9591b491a2574e199a7f7659f900bb5` 完成 run #47985480876：71 通过、0 失败、1 跳过；成功观察 Chrome 启动标记和 CDP 版本解析。原始 `CDP_TIMEOUT` 未复现，TASK-005 不关闭、不计完成。 |
| 2026-12-08 | TASK-005 同 Runner 全套负载前后对照 | 在 `eb72c46dc2e6f34bb54603dbe358af6226fd3b4e` 完成 run #47986198805：前后隔离套件均 71 通过/0 失败/1 跳过；中间完整注册套件 1,350 通过/0 失败/2 跳过；三个阶段退出码均为 0。Chrome 启动与 CDP 版本解析在全套负载前后均成功，未复现原始 `CDP_TIMEOUT`，不认定根因已解决。 |
| 2026-12-01 | TASK-005 本机续接 | 增加本机临时 Profile 和真实 CDP 诊断入口；读取历史失败/成功样本并记录不同的本机启动后错误阶段。构建、七项定向测试、PowerShell 7 环境恢复探针和独立审查通过；原始 CDP_TIMEOUT 根因仍未定位，Issue #510 继续开放。 |
| 2026-12-01 | Stable 本地续接与 GitHub 同步 | TASK-007 本机管理器测试累计 169 通过、0 失败、3 个 Actions 专用真实 Chrome 场景跳过。TASK-005 原始故障未重现，TASK-007 缺真实授权 Profile、脚本及业务断言输入，两项仍受阻。已同步 TASK-005 分支并建立草稿 PR #984；Issue #510 保持 Open，Stable 未合并或发布。 |
| 2026-12-01 | 本机 Windows 验证复跑 | 在基线 `8d2486c3` 实测 TEST-003、全量 npm 测试、两项打包自测及两种 Chrome 隔离诊断。TASK-005 原始间歇性错误仍无复现，下一次 Stable 维持未放行。 |
| 2026-12-01 | 本机 Electron 桌面及真实油猴阶段验证 | 在基线 `1de15c7` 完成真实 Windows Electron 渲染和预加载 IPC 自测、管理器定向回归及用户脚本的真实删除业务正例。TEST-017/018 完整验收继续追踪于 TASK-007。 |

## 未决事项

按照准备交接核对 PR，按本页及任务登记更新每次正式开发的开始、实现、验证、审查、合并及验收状态。

## 变更记录

2026-11-30 核对固定 18 个分区及必要任务计数口径。

- 2026-12-03 本轮收尾。完成便携包只读恢复实测，记录候选导出后的管理器验证缺口及 TEST-013 的实际 CI 失败。下次先读取 [本地 Stable 开发交接](evidence/2026-12-03-local-stable-handoff.md)，按实时 SHA 续接。
