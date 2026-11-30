# 工程准备交接

- 文档名称：工程准备交接
- 文档编号：DOC-20
- 文档职责：记录工程基线、24 项审查、正式任务入口及阶段转换。
- 当前版本：1.2
- 状态：已确认
- 最后更新日期：2026-11-30
- 适用范围：Userscript Auto Healer 仓库的工程准备与持续开发准入。
- 权威资料来源：经确认的项目输入、核心工程资料、GitHub 默认分支与实际审查结果。
- 关联文档：[工程索引](INDEX.md)、[开发进度](DEVELOPMENT-PROGRESS.md)、[任务登记](ISSUES-REGISTRY.md)

## 正式正文

### 项目名称

Userscript Auto Healer。

### GitHub 仓库地址

[devin930906/userscript-auto-healer](https://github.com/devin930906/userscript-auto-healer)。连接器核实项目为公开、未归档，具备读取、推送及维护权限。实际变更由适用规则和操作授权控制。

### 实际默认分支

`main`。核对 [GitHub 默认分支](https://github.com/devin930906/userscript-auto-healer/tree/main) 的最新状态。

### 准备工作分支

`docs/consolidate-current-documentation-20261130`，对应已合并准备成果。

### 工程基线提交 SHA

本次核对以 [b32c87f45b0f7d3a09eaac0c565ece090732b40f](https://github.com/devin930906/userscript-auto-healer/commit/b32c87f45b0f7d3a09eaac0c565ece090732b40f) 为入口基线。开始开发时重新读取最新默认分支 SHA。

### 准备工作 PR

[准备 PR #982](https://github.com/devin930906/userscript-auto-healer/pull/982) 已合并。交接时复核实际 head、base、检查、合并提交及随后变更。

### 项目目标与范围基线

保留 Windows 本地脚本管理、受控浏览器诊断、审慎修复与回滚、批量工作流及 EXE 安装、真实便携 ZIP 的原有目标。范围及排除事项见 [产品定义](PROJECT-DEFINITION.md) 和 [范围路线图](SCOPE-ROADMAP.md)。

### 正式需求版本

以 [需求规格](REQUIREMENTS-SPECIFICATION.md) 文档头部版本为准。已确认的项目输入、REQ-001..028、NFR-001..012 及 I-001..011 可从 [项目定义](PROJECT-DEFINITION.md#需求受理与澄清) 追溯。

### 已确认技术路线

Electron、TypeScript、Acorn，Windows 上受控使用 Chrome/CDP 和首选管理器 Tampermonkey。现行工程与 PoC 范围见 [技术调研](TECHNICAL-RESEARCH.md)、[CI/CD 与发布](CI-CD-RELEASE.md)。

### 已确认系统架构

保留 Electron 主进程、受限 preload、隔离 renderer，以及脚本、证据、备份和验收模块边界。见 [系统架构](SYSTEM-ARCHITECTURE.md)、[数据与接口](DATA-INTERFACE-DESIGN.md) 和 [现有 ADR](adr/README.md)。

### 工程文档读取顺序

先读 [AGENTS.md](../AGENTS.md)、[README.md](../README.md) 和本页，再按 [工程索引](INDEX.md) 读取核心文档、任务相关 ADR 及专项依据，刷新 [开发进度](DEVELOPMENT-PROGRESS.md) 和远端 GitHub 对象。

### 插件与 Skills 指南位置

云端用 [插件与 Skills 指南](PLUGIN-SKILLS-GUIDE.md)，在实际会话核对工具、Skills、权限和 Runner。全本地使用开发者提供的本地插件指南及实际本机工具链。插件指南或授权未提供时登记对应会话受阻，按独立任务可执行性继续。

### Issues 登记位置

[ISSUES-REGISTRY.md](ISSUES-REGISTRY.md) 记录正式编号、依赖和真实 GitHub Issues。验收映射见 [追溯矩阵](REQUIREMENTS-TRACEABILITY.md)。不得根据编号推断实际 Issue 已创建或完成。

### 实际必要任务数量

**21 项**。审查时实际回读 **15 条正式开放 Issue**。编号、依赖、关联成果和状态按正式任务条目核实。见 [开发进度](DEVELOPMENT-PROGRESS.md) 和 [登记表](ISSUES-REGISTRY.md)。

### 当前开发进度

[DEVELOPMENT-PROGRESS.md](DEVELOPMENT-PROGRESS.md) 是仓库内唯一正式开发进度汇总。实时状态和完成度查该页及其精确证据。

### 已完成准备事项

锁定目标仓库、确认需求、技术与架构决定和持续使用的编号。已建立工程入口、云端插件路由、任务和进度汇总、分层验收及 Stable 门禁。

### 尚未完成准备事项

按下表及准备 PR 的实际状态识别尚未通过的准备项。下一阶段真实产品实施、Windows 双包人工验收及下一次 Stable 发布另行执行并验证。

### 阻断问题与剩余风险

Windows Chrome 间歇性 CDP 启动、真实 Tampermonkey Profile 与受授权断言仍约束相关任务。无法在当前环境取得足够证据时，保留结果和恢复条件，按依赖推进可独立工作。详情见 [安全与风险](SECURITY-RISK.md)、[验收清单](FINAL-MANUAL-ACCEPTANCE.md) 和正式 Issues。

### 首个可执行开发任务

**TASK-005 / [GitHub Issue #510](https://github.com/devin930906/userscript-auto-healer/issues/510)**。首步是基于最新主干、正常归属的隔离实例和已知对照样本，对现有问题执行诊断与受控复证。历史 TASK-001 的安全入口已整合。完整后续依赖见 [开发计划](DEVELOPMENT-PLAN.md)。

### 下一阶段进入条件

准备 PR 的有效成果已在默认分支复读。完成适用的准备阶段核验。开始具体任务前，复核授权、首个任务依赖、同范围 PR、真实执行环境及可重放的验证依据。云端先核实插件和 GitHub Actions 路径；本地先核实会话提供的本地指南、工具链与本地测试入口。阶段业务需求、产品风险和人工验证不随执行方式改变。

### 准备阶段审查结果

下列项目仅用于准备阶段审查。历史运行证据和受控 PoC 用于验证设计具有执行依据，实际发布验证在 [Stable 验收](STABLE-ACCEPTANCE.md) 记录。

| 项 | 固定审查 | 依据及修复记录 | 状态 |
| --- | --- | --- | --- |
| 01 | 仓库身份、权限及既有状态 | 核实 owner、repo、默认分支、最新 SHA、写权限和生效的 PR 规则 | 通过 |
| 02 | 用户全部独立需求 | 按确认的项目输入，对照项目定义、需求规格和追溯矩阵核对各项独立需求 | 通过 |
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
| 19 | 必要任务规格 | 已回读 15 条正式开放 Issue 的标准标题及 26 个执行字段 | 通过 |
| 20 | GitHub Issues 与依赖图 | 已核对 21 个原编号、实际远端条目及无循环依赖。新增 [#980](https://github.com/devin930906/userscript-auto-healer/issues/980) 承接 TASK-008 剩余范围，已关闭事项按其实际 GitHub 状态核对 | 通过 |
| 21 | 进度计算及基线 | 建立固定 18 分区、任务状态、分子、分母、有时效证据及更新规则 | 通过 |
| 22 | EXE 与真 ZIP 交付可行 | 原有候选构建、工具链和既有发布证明路径可行，正式验收绑定新候选 | 通过 |
| 23 | 集中人工和 Stable 门禁 | 建立正式清单，保留全部 11 门禁与实机条件 | 通过 |
| 24 | 持久化、交接及首任务 | 首任务已定位；准备 PR 检查通过并合并，已复核默认分支上的交接文件 | 通过 |

### 最终准备状态

准备成果已持久化至默认分支。启动任务前按所选开发环境复核相应工具、权限和任务依赖。产品实现、验收和下一次 Stable 由各自证据决定。


#### 准备审查缺陷及处置

| 问题编号 | 问题描述 | 影响范围 | 根因 | 修复内容 | 关联文档 | 关联任务 | 复核方式 | 最终状态 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PREP-001 | 输入描述与现行工程入口混用 | 全仓文档、任务入口与文档检查 | 现行规格与不再适用的资料并存 | 保留正式条款、移除不适用的入口并补齐引用 | [工程索引](INDEX.md)、[需求](REQUIREMENTS-SPECIFICATION.md) | TASK-001..021 的共同准备 | 全树路径、正文及链接检查 | 已修复，复核以对应 CI 为准 |
| PREP-002 | 部分工程规格缺少规定字段 | 实施、风险与测试交接 | 简表不足以表达逐项执行要求 | 完成正常、异常、环境、证据等字段及编号映射 | [需求](REQUIREMENTS-SPECIFICATION.md)、[架构](SYSTEM-ARCHITECTURE.md)、[测试](TEST-QUALITY-PLAN.md) | TASK-001..021 | 按各规格字段、编号与关系检查 | 已修复，产品实际测试按独立证据登记 |
| PREP-003 | 开放任务存在与现行规格并行的补充资料 | 正式任务续接 | 完成迁移后仍有过时的路径和重复要求 | 逐项核对执行字段、活动约束及必要证据链接 | [任务登记](ISSUES-REGISTRY.md)、[开发进度](DEVELOPMENT-PROGRESS.md) | 当前开放任务 | 对照实际 GitHub Issue 和正式文档 | 按 GitHub 当前正文复核 |

## 未决事项

实际许可、分支保护、开发执行环境及发布证据随时间变化，续接时重新核实。准备未过项见上表。

## 变更记录

2026-11-30 核对 22 个交接字段、24 个准备审查项与云端、本地执行入口。
