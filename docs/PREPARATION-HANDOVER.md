# 新版（5）工程准备交接

- 文档名称：新版（5）工程准备交接
- 文档编号：DOC-20
- 文档职责：记录准备迁移、24 项审查、正式任务入口及阶段转换。
- 当前版本：1.1
- 状态：已确认
- 最后更新日期：2026-11-30
- 适用范围：既有 Userscript Auto Healer 仓库的新版（5）增量准备。
- 权威资料来源：新版（5）用户指令、现有工程资料、GitHub 默认分支及真实仓库对象。
- 关联文档：[工程索引](INDEX.md)、[开发进度](DEVELOPMENT-PROGRESS.md)、[任务登记](ISSUES-REGISTRY.md)

## 正式正文

### 项目名称

Userscript Auto Healer。

### GitHub 仓库地址

[devin930906/userscript-auto-healer](https://github.com/devin930906/userscript-auto-healer)。连接器核实项目为公开、未归档，具备读取、推送及维护权限。实际变更由适用规则和操作授权控制。

### 实际默认分支

`main`。核对 [GitHub 默认分支](https://github.com/devin930906/userscript-auto-healer/tree/main) 的最新状态。

### 准备工作分支

`docs/preparation-standard-v5-20261130`。

### 工程基线提交 SHA

本次审查输入为 [f292818ac78f8c8d61491c920ca9e5db30acdce5](https://github.com/devin930906/userscript-auto-healer/commit/f292818ac78f8c8d61491c920ca9e5db30acdce5)。准备变更 head 与合并后工程基线通过对应 PR 的实际提交字段读取，避免用文件内的固定值替代变动的 head。

### 准备工作 PR

[准备 PR #981](https://github.com/devin930906/userscript-auto-healer/pull/981)。以 GitHub 上的 head、base、检查和合并事件核实实际准备基线。

### 项目目标与范围基线

保留 Windows 本地脚本管理、受控浏览器诊断、审慎修复与回滚、批量工作流及 EXE 安装、真实便携 ZIP 的原有目标。范围及排除事项见 [产品定义](PROJECT-DEFINITION.md) 和 [范围路线图](SCOPE-ROADMAP.md)。

### 正式需求版本

[需求规格](REQUIREMENTS-SPECIFICATION.md) 版本 1.1。新版（5）的项目输入与 [仓库原始需求](archive/original-product-requirements.txt) 在统一换行后全文相同。保留 REQ-001..028、NFR-001..012 及已经确认的澄清。

### 已确认技术路线

Electron、TypeScript、Acorn，Windows 上受控使用 Chrome/CDP 和首选管理器 Tampermonkey。现行工程与 PoC 范围见 [技术调研](TECHNICAL-RESEARCH.md)、[CI/CD 与发布](CI-CD-RELEASE.md)。

### 已确认系统架构

保留 Electron 主进程、受限 preload、隔离 renderer，以及脚本、证据、备份和验收模块边界。见 [系统架构](SYSTEM-ARCHITECTURE.md)、[数据与接口](DATA-INTERFACE-DESIGN.md) 和 [现有 ADR](adr/README.md)。

### 工程文档读取顺序

先读 [AGENTS.md](../AGENTS.md)、[README.md](../README.md) 和本页，再按 [工程索引](INDEX.md) 读取核心文档、任务相关 ADR 及专项依据，刷新 [开发进度](DEVELOPMENT-PROGRESS.md) 和远端 GitHub 对象。

### 插件与 Skills 指南位置

[PLUGIN-SKILLS-GUIDE.md](PLUGIN-SKILLS-GUIDE.md) 为新版（5）建立的云端路由和新版（8）云端开发入口。开始调用前，核对本轮实际提供的工具、Skills、权限及对应验证条件。

### Issues 登记位置

[ISSUES-REGISTRY.md](ISSUES-REGISTRY.md) 记录正式编号、依赖和真实 GitHub Issues。验收映射见 [追溯矩阵](REQUIREMENTS-TRACEABILITY.md)。不得根据编号推断实际 Issue 已创建或完成。

### 实际必要任务数量

**21 项**，迁移回读确认 **15 条正式开放 Issue**。普通产品任务、归在同一 Issue 的验收工作及历史阶段均按原有 TASK 编号保持追踪。见 [开发进度](DEVELOPMENT-PROGRESS.md) 和 [登记表](ISSUES-REGISTRY.md)。

### 当前开发进度

[DEVELOPMENT-PROGRESS.md](DEVELOPMENT-PROGRESS.md) 是仓库内唯一正式开发进度汇总。实时状态和完成度查该页及其精确证据。

### 已完成准备事项

锁定既有仓库、原始需求、技术与架构决定和持久编号。建立新版固定工程入口、云端插件路由、任务和进度汇总、真实验收及 Stable 门禁。既有仓库文件和产品代码保留，历史资料在索引中明确登记。

### 尚未完成准备事项

按下表及准备 PR 的实际状态识别尚未通过的准备项。下一阶段真实产品实施、Windows 双包人工验收及下一次 Stable 发布另行执行并验证。

### 阻断问题与剩余风险

Windows Chrome 间歇性 CDP 启动、真实 Tampermonkey Profile 与受授权断言仍约束相关任务。无法在当前环境取得足够证据时，保留结果和恢复条件，按依赖推进可独立工作。详情见 [安全与风险](SECURITY-RISK.md)、[验收清单](FINAL-MANUAL-ACCEPTANCE.md) 和正式 Issues。

### 首个可执行开发任务

**TASK-005 / [GitHub Issue #510](https://github.com/devin930906/userscript-auto-healer/issues/510)**。首步是基于最新主干、正常归属的隔离实例和已知对照样本，对现有问题执行诊断与受控复证。历史 TASK-001 的安全入口已整合。完整后续依赖见 [开发计划](DEVELOPMENT-PLAN.md)。

### 下一阶段进入条件

准备 PR 的有效成果已在默认分支复读。完成适用的准备阶段核验。开始具体任务前，复核授权、首个任务依赖、同范围 PR、真实执行环境及可重放的验证依据。采用新版（8）时，按指南验证云端插件和 GitHub Actions 路径。阶段业务需求、产品风险和人工验证不随执行方式改变。

### 准备阶段审查结果

下列项目仅用于准备阶段审查。历史运行证据和受控 PoC 用于验证设计具有执行依据，实际发布验证在 [Stable 验收](STABLE-ACCEPTANCE.md) 记录。

| 项 | 固定审查 | 依据及修复记录 | 状态 |
| --- | --- | --- | --- |
| 01 | 仓库身份、权限及既有状态 | 核实 owner、repo、默认分支、最新 SHA、写权限和生效的 PR 规则 | 通过 |
| 02 | 用户全部独立需求 | 新旧模板输入及仓库原始需求全文相同，完整保留并链接 | 通过 |
| 03 | 需求确认与决策边界 | 现行约束、确认决定和外部授权条件登记在需求规格与风险文件 | 通过 |
| 04 | 范围、版本目标及排除项 | 范围路线图列明既有阶段、双产物、后续版本及排除项 | 通过 |
| 05 | 核心功能可执行规格 | 需求规格保存 28 项功能及行为、验收来源 | 通过 |
| 06 | 必要非功能验收 | 保留 12 项 NFR 和验证映射 | 通过 |
| 07 | 技术选型依据 | 既有方案、ADR、实际代码、锁定依赖及 PoC 证据可查 | 通过 |
| 08 | 关键技术不确定性 | 已有 PoC 与实机延后项均按实际输入标注，依赖仍有效 | 通过 |
| 09 | 系统架构需求覆盖 | 架构和追溯矩阵按既有模块与需求核对 | 通过 |
| 10 | 模块职责及依赖冲突 | 模块权属、Electron/IPC、数据及任务依赖均有工程依据 | 通过 |
| 11 | 数据结构与接口 | 既有代码与 [数据接口设计](DATA-INTERFACE-DESIGN.md) 记录契约及失败行为 | 通过 |
| 12 | 用户操作与异常流程 | 交互入口、批量状态、权限、失败处理和人工验证分层登记 | 通过 |
| 13 | 安全、隐私、兼容及风险 | 现有风险编号及恢复、授权、数据与环境边界纳入工程入口 | 通过 |
| 14 | 测试覆盖关键需求及风险 | 保留 28 条 TEST 与测试流程、证据级别和实机条件 | 通过 |
| 15 | GitHub 云端条件及 Actions | 核实活跃仓库、工作流定义和既有 Runner 成功证据，记录隔离条件 | 通过 |
| 16 | GitHub 双工具分工 | 通过 GitHub 插件读取项目权限和仓库对象，通过 GitHub MCP 复核规则、PR、Issues 与 Release | 通过 |
| 17 | 指定插件及已发现 Skills | 插件指南按已核实能力建立路由及备用机制，云端会话能力需实际复核 | 通过 |
| 18 | 核心文档完整一致 | 补建 20 个核心文件、ADR 索引和入口链接，执行文档检查 | 通过 |
| 19 | 必要任务规格 | 已回读 15 条正式开放 Issue 的标准标题及 26 字段，14 条迁移 Issue 原文留在正文末尾 | 通过 |
| 20 | GitHub Issues 与依赖图 | 已核对 21 个原编号、实际远端条目及无循环依赖。新增 [#980](https://github.com/devin930906/userscript-auto-healer/issues/980) 承接 TASK-008 剩余范围，保留已关闭的历史故障 | 通过 |
| 21 | 进度计算及基线 | 建立固定 18 分区、任务状态、分子、分母、有时效证据及更新规则 | 通过 |
| 22 | EXE 与真 ZIP 交付可行 | 原有候选构建、工具链和既有发布证明路径可行，正式验收绑定新候选 | 通过 |
| 23 | 集中人工和 Stable 门禁 | 建立正式清单，保留全部 11 门禁与实机条件 | 通过 |
| 24 | 持久化、交接及首任务 | 首任务已定位。准备 PR 检查通过并合并，默认分支回读确认取得全部成果后登记通过 | 合并前受阻，符合该证据后通过 |

### 最终准备状态

准备变更在 PR 审查期间为部分完成。该 PR 通过全部适用检查、合并进默认分支且实际回读确认成果后，当前一轮的准备状态为「已完成」。产品实现与下一次 Stable 的状态见各自验收文件。

### 文档整理与历史来源

需求、风险、测试、TASK 和门禁的逐项契约已迁入新版体系。旧文件的对应入口、整理前主干及历史实施计划见 [归档索引](archive/README.md)。开发进度与任务映射继续以新版核心文件及有效 GitHub 对象为准。

## 未决事项

实际许可、分支保护、开发执行环境及发布证据随时间变化，续接时重新核实。准备未过项见上表。

## 变更记录

2026-11-30 建立新版（5）交接、固定 22 字段和 24 项审查，从既有产品及工程证据增量迁移。
