# Stable 验收与发布放行

- 文档名称：Stable 验收与发布放行
- 文档编号：DOC-19
- 文档职责：维护 GATE 门禁、证据条件、非阻断风险和正式 Release 实际结果。
- 当前版本：1.1
- 状态：已确认
- 最后更新日期：2026-11-30
- 适用范围：项目下一次正式 Stable 候选、Windows EXE/ZIP 交付与 GitHub Release。
- 权威资料来源：[需求规格](REQUIREMENTS-SPECIFICATION.md)、[测试计划](TEST-QUALITY-PLAN.md)、[开发计划](DEVELOPMENT-PLAN.md)、实时 GitHub 对象。
- 关联文档：[CI/CD 与 Release](CI-CD-RELEASE.md)、[最终人工验收](FINAL-MANUAL-ACCEPTANCE.md)、[需求追踪矩阵](REQUIREMENTS-TRACEABILITY.md)、[进度记录](DEVELOPMENT-PROGRESS.md)、[风险](SECURITY-RISK.md)、[交接](PREPARATION-HANDOVER.md)。

## 正式正文

### 门禁规则与初始状态

每次候选均以精确源码 SHA、实际支持矩阵、适用 Actions、必要人工验收及实际 Release 文件为准。关闭 Issue、PR 合并、单个 workflow 通过、历史版本曾发布或候选可下载，均不能单独替代 Stable 门禁。

本次文件检查基线为 main@f292818ac78f8c8d61491c920ca9e5db30acdce5。下一目标 Stable 候选 SHA、版本、EXE、ZIP、SHA256SUMS.txt 和 run ID 均未提供。以下状态针对本次未指定候选，统一记为“未完成，待候选复验”。历史正式 Release 按原版本保留。

### 正式 Stable 必要门禁

| 门禁编号 | 类别 | 验收条件与范围 | REQ/NFR | 任务及 Issue | 必须的当前候选证据 | 当前目标状态 | 执行方式 | 发布影响 |
| --- | --- |---|---|---|---|---| --- | --- |
| GATE-001 | 功能完整性 | 声明支持范围内的必需产品行为已集成并可按用户路径使用。 | REQ-001..028 | TASK-001..021；最终汇总 [#610](https://github.com/devin930906/userscript-auto-healer/issues/610) | 每项需求对应的实际实现、同 SHA 测试和适用人工结果。 | 未完成，待候选逐项复验。 | 对应测试、代码/提交、人工复核 | 阻断 |
| GATE-002 | 需求符合性 | 正常、异常和禁止行为均符合正式需求。 | REQ-001..028 | TASK-001..021；[#610](https://github.com/devin930906/userscript-auto-healer/issues/610) | 逐行核对需求追溯矩阵、任务、测试、人工验收和证据。 | 未完成，待审查与候选证据。 | 需求追踪逐行复核 | 阻断 |
| GATE-003 | 自动化测试 | 必要自动化测试和 required checks 在正式发布 SHA 通过。 | REQ-001..028；NFR-001..012 | 全部适用任务；[#610](https://github.com/devin930906/userscript-auto-healer/issues/610) | workflow run、精确 SHA、job、测试数及跳过原因。 | 未完成，尚无本轮完整结果。 | 测试执行报告、CI 结论 | 阻断 |
| GATE-004 | 真实环境验证 | 在 Chrome 和真实 Tampermonkey 环境验证扩展授权、GM API、脚本及业务断言。 | REQ-006..012、017、018、023 | TASK-005/#510、TASK-007/[#486](https://github.com/devin930906/userscript-auto-healer/issues/486)、TASK-012/#603、TASK-021/#610 | MANUAL-001/002 和真实环境证据。DOM smoke 和合成 fixture 仅证明其实际覆盖范围。 | 未完成，产品业务闭环证据待提交。 | 有证据的 Windows 实机/VM 检查 | 阻断 |
| GATE-005 | 兼容性 | 声明支持矩阵中的 Chrome、Tampermonkey、权限、GM API 和注入时序通过验证。 | REQ-006..010、017、018；NFR-006 | TASK-005/#510、TASK-007/#486、TASK-018/[#608](https://github.com/devin930906/userscript-auto-healer/issues/608) | 支持版本矩阵、真实样例、自动化与人工执行证据。 | 未完成，矩阵和实机复验待完成。 | 跨版本真实测试 | 阻断 |
| GATE-006 | 安全性 | Profile/进程边界、脚本隔离、AI 隐私、补丁范围、审批和失败关闭满足要求。 | REQ-007、015、019..021、026；NFR-001..004、010 | TASK-001、007、009..011、014、018；[#486](https://github.com/devin930906/userscript-auto-healer/issues/486)、[#487](https://github.com/devin930906/userscript-auto-healer/issues/487)、[#488](https://github.com/devin930906/userscript-auto-healer/issues/488)、[#489](https://github.com/devin930906/userscript-auto-healer/issues/489)、[#604](https://github.com/devin930906/userscript-auto-healer/issues/604)、[#608](https://github.com/devin930906/userscript-auto-healer/issues/608) | 本次 SHA 安全测试、权限与网络负例。未知状态不得授权未批准写入或外发。 | 未完成，须复验完整风险集。 | 负例、供应链、隐私与权限测试 | 阻断 |
| GATE-007 | 可靠性 | 批处理、取消、有限重试、持久恢复、备份、回滚、字节完整性和失败隔离通过。 | REQ-020..025；NFR-004、005、009 | TASK-011/#489、TASK-012/#603、TASK-013/[#857](https://github.com/devin930906/userscript-auto-healer/issues/857)、TASK-014..016/#604..606 | 中断、并发、文件冲突、恢复、重新同意、内容散列和 MANUAL-003 证据。 | 未完成，#857 完整链路待验。 | 注入与恢复审计 | 阻断 |
| GATE-008 | 安装部署 | 真实 EXE 安装、启动、真实旧版本升级、卸载和数据保留策略通过。 | REQ-027；NFR-012 | TASK-019/[#609](https://github.com/devin930906/userscript-auto-healer/issues/609)、TASK-021/#610 | MANUAL-004、EXE 散列、系统/前版本、升级数据和卸载记录。 | 未完成，当前候选资料缺失。 | 真实安装与卸载记录 | 阻断 |
| GATE-009 | 便携运行 | 正式 ZIP 结构完整、安全解压、移动、直接启动和数据路径符合说明。 | REQ-028；NFR-004、011 | TASK-020（历史 #215）、TASK-021/#610 | Release ZIP SHA、MANUAL-005、清单、不同路径和只读目录证据。 | 未完成，新 Release 文件未验证。 | ZIP 文件头/清单/解压哈希/干净 VM 运行 | 阻断 |
| GATE-010 | 文档完整性 | 用户、开发、测试、风险、安装和发布文档与产品及门禁一致。 | REQ-001..028；NFR-008 | 全部适用任务；[#610](https://github.com/devin930906/userscript-auto-healer/issues/610) | 同 SHA 文档工作流、链接/编号验证和独立审阅。 | 未完成，本轮文件须先审查和验证。 | 交叉追踪与独立审阅 | 阻断 |
| GATE-011 | 发行产物完整性 | 同一源码提交的 EXE/ZIP、版本、tag、清单和实际下载一致。 | REQ-027、028；NFR-011、012 | TASK-019/#609、TASK-020（历史 #215）、TASK-021/#610 | 发布前核对构建 run、文件 SHA、SHA256SUMS.txt 和 MANUAL-004/005/008。发布后核对 tag、Release 下载文件及散列，完成门禁收据。 | 未完成，没有本轮正式候选和 Release 证据。 | Release 附件重新下载验证 | 阻断 |

### 风险与状态变更

本次没有已批准的门禁豁免或非阻断风险接受事项。未知的支持环境、签名、许可、测试跳过、SHA 不匹配和产物来源偏离应登记风险、影响、责任 Issue 和复核条件。无证据不代表不适用。

| 日期 | 候选版本与源码 SHA | 通过门禁 | 待验门禁 | 人工验收 | Release/tag/资产散列 | 结论 |
|---|---|---|---|---|---|---|
| 2026-11-30 | 无候选；检查基线 main@f292818ac78f8c8d61491c920ca9e5db30acdce5 | 无本轮 Stable 候选通过证据 | GATE-001..011 | 未执行 | 本轮未建立 Release | 发布受阻/待候选验证。 |

### 正式放行条件

1. 实时核对默认分支、发布 tag、源码 SHA、PR 和 Issue。
2. 必要任务完成，适用 PR 已审查和合并，并核对合并后检查。
3. 审查 GATE-001..010 和 GATE-011 的发布前构件条件。必须通过全部适用条件，并为确实不适用的条件记录理由。
4. 全部适用 MANUAL 项目完成且留有真实证据。
5. 核对同一批准 SHA 构建的 EXE、ZIP、散列、签名、许可和发行说明。取得正式发布授权后使用通过验收的产物建立 Release。
6. 发布后复读 Release、tag 和公开下载文件。只有实际下载与已签署候选一致时，才为 GATE-011 记录通过并更新正式发布状态及 Issue 证据。

## 未决事项

- 下一 Stable 候选版本、源码 SHA、Windows 系统和 Tampermonkey 支持矩阵未确定。
- MANUAL-002 的真实业务断言仍待对应任务确定。
- 当前候选 Actions、双包、Release 和人工结果均未提供。

## 变更记录

- 2026-11-30：新建 DOC-19，登记 GATE-001..011 及下一候选的初始待验状态。
