# 工程文档索引

- 文档名称：工程文档索引
- 文档编号：DOC-01
- 文档职责：规定工程阅读顺序、现行权威位置及历史资料查阅方式。
- 当前版本：1.0
- 状态：待审查
- 最后更新日期：2026-11-30
- 适用范围：devin930906/userscript-auto-healer 的新版（5）准备及后续开发。
- 权威资料来源：新版（5）的固定文档目录、现有仓库资料及实际 GitHub 状态。
- 关联文档：[AGENTS.md](../AGENTS.md)、[README.md](../README.md)、[准备交接](PREPARATION-HANDOVER.md)

## 正式正文

从 [AGENTS.md](../AGENTS.md) 确认授权和执行模式，阅读 [准备交接](PREPARATION-HANDOVER.md) 与 [开发进度](DEVELOPMENT-PROGRESS.md)，核对目标分支、最新提交及 GitHub Issues/PR。按下表顺序阅读核心资料，再沿任务链接阅读适用专项资料与 ADR。开发状态以实际远端对象及对应 SHA 的证据为准。在仓库内，开发进度只汇总于 `DEVELOPMENT-PROGRESS.md`。

| 顺序 | 核心文档 | 权威字段与读取目的 |
| --- | --- | --- |
| 1 | [INDEX.md](INDEX.md) | 目录、文档职责和现行入口 |
| 2 | [PROJECT-DEFINITION.md](PROJECT-DEFINITION.md) | 背景、需求原文入口、用户场景和成功条件 |
| 3 | [REQUIREMENTS-SPECIFICATION.md](REQUIREMENTS-SPECIFICATION.md) | REQ、FR、NFR 与行为、验收定义 |
| 4 | [SCOPE-ROADMAP.md](SCOPE-ROADMAP.md) | 产品范围、阶段、排除项和里程碑 |
| 5 | [TECHNICAL-RESEARCH.md](TECHNICAL-RESEARCH.md) | 技术选型、官方资料和已有 PoC 的证据范围 |
| 6 | [SYSTEM-ARCHITECTURE.md](SYSTEM-ARCHITECTURE.md) | 模块边界、依赖、数据流和架构约束 |
| 7 | [DATA-INTERFACE-DESIGN.md](DATA-INTERFACE-DESIGN.md) | 数据结构、接口约束和持久化边界 |
| 8 | [USER-EXPERIENCE.md](USER-EXPERIENCE.md) | 用户旅程、交互状态和异常信息 |
| 9 | [SECURITY-RISK.md](SECURITY-RISK.md) | 既有安全、隐私、兼容性及风险控制 |
| 10 | [TEST-QUALITY-PLAN.md](TEST-QUALITY-PLAN.md) | TEST、测试条件、自动化命令和质量证据 |
| 11 | [DEVELOPMENT-PLAN.md](DEVELOPMENT-PLAN.md) | TASK 阶段、依赖、实施范围与选择顺序 |
| 12 | [ISSUES-REGISTRY.md](ISSUES-REGISTRY.md) | TASK 与实际 Issue、PR、依赖及完成证据的映射 |
| 13 | [ENGINEERING-GOVERNANCE.md](ENGINEERING-GOVERNANCE.md) | 分支、PR、审查与状态记录规则 |
| 14 | [CI-CD-RELEASE.md](CI-CD-RELEASE.md) | Runner、本地命令、构建及构件交付流程 |
| 15 | [PLUGIN-SKILLS-GUIDE.md](PLUGIN-SKILLS-GUIDE.md) | 云端插件、Skills 工作分配与工具备用机制 |
| 16 | [DEVELOPMENT-PROGRESS.md](DEVELOPMENT-PROGRESS.md) | 当前进度、统计、断点及下个工作起点 |
| 17 | [REQUIREMENTS-TRACEABILITY.md](REQUIREMENTS-TRACEABILITY.md) | 需求至实现、任务、验证和发布证据的追踪 |
| 18 | [FINAL-MANUAL-ACCEPTANCE.md](FINAL-MANUAL-ACCEPTANCE.md) | 集中人工验收清单、输入及通过标准 |
| 19 | [STABLE-ACCEPTANCE.md](STABLE-ACCEPTANCE.md) | 当前 Stable 发布门禁、签署及发行证据 |
| 20 | [PREPARATION-HANDOVER.md](PREPARATION-HANDOVER.md) | 新版（5）准备审查与开发交接 |
| 21 | [adr/README.md](adr/README.md) | 已存在架构决策的索引、状态和适用范围 |

核心文件自身记录版本和维护状态。下表的编号文档保留已经形成的完整明细和历史证据。更新规范或证据时，应更新对应核心文档并同步其明确引用的详细记录，按 SHA 和日期辨别历史结论。

| 专项资料 | 用途及权威事实 | 关联范围与维护条件 |
| --- | --- | --- |
| [原始产品需求](original-product-requirements.txt)、[需求校准](product-rebaseline.md)、[00 需求受理](00-intake.md)、[01 产品](01-product.md)、[02 需求](02-requirements.md) | 保存原文、澄清决定、REQ/NFR 详细规格与历史输入 | REQ/NFR、I-010/I-011。仅随已确认的新依据更新 |
| [03 可行性](03-feasibility.md)、[04 架构](04-architecture.md)、[05 体验](05-experience.md)、[06 安全风险](06-security-risk.md) | 技术对照、模块关系、交互和风险详情 | ADR、RISK。仅随已批准变化与验证证据更新 |
| [07 测试](07-testing.md)、[08 发布](08-release.md)、[真实浏览器验证](evidence/2026-10-18-tampermonkey-live-browser-qa.md) | TEST 和 GATE 定义、历史运行证据、构件与用户环境边界 | TEST/GATE。新增证据须带 SHA、条件和实际结果 |
| [09 开发计划](09-development-plan.md)、[10 追溯](10-traceability.md)、[11 准入](11-readiness.md)、[12 交接](12-handoff.md)、[13 准入实测](13-predevelopment-admission.md)、[14 工作记录](14-stable-work-register.md) | 已批准任务明细、历史关联矩阵、PoC、交接记录及分阶段收据 | TASK、REQ、TEST/GATE。新增证据由对应核心入口引用，既有时间线供追溯 |
| [15 Issue 迁移](15-issue-driven-stable-bridge.md)、[19 旧版开发迁移](19-stable-v7-migration.md) | 旧准备与开发指令迁移、历史任务和 PR 对账 | 工程治理。旧版启动路径按此索引追溯 |
| [16 历史认领](16-cross-session-issue-claims.md)、[17 治理恢复](17-owner-authorized-governance-recovery.md)、[18 轮次协调](18-claim-round-coordination.md)、[18 生产治理](18-production-coordination-gates.md) | 认领、历史恢复和协调工具规则的审计记录 | 历史治理。现行 PR 要求查工程治理、已生效的 GitHub 规则和实时检查 |
| [Chrome++ 实施记录](superpowers/plans/2026-11-13-chrome-plus-plus-support.md) | 已有 Chrome++ 需求拆解、实现和验证计划 | REQ-006..009/TASK-005。只在同一授权范围内引用 |

## 未决事项

每次接手前重新核实 GitHub 分支、Issue、PR、权限、精确 SHA 检查和适用插件，按实际差异维护入口。

## 变更记录

2026-11-30 建立新版（5）索引，登记新增权威入口与现存专项明细。
