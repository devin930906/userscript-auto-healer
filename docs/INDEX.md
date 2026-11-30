# 工程文档索引

- 文档名称：工程文档索引
- 文档编号：DOC-01
- 文档职责：规定工程阅读顺序、现行权威位置及历史资料查阅方式。
- 当前版本：1.1
- 状态：已确认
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

每个核心文件维护一个现行职责。文档状态记录其工程用途，产品和验收状态按实际证据记录。需求、风险、测试、任务和门禁的逐项契约均在上表的对应文件，可直接使用。

| 位置 | 用途 | 使用方式 |
| --- | --- | --- |
| [架构决策](adr/README.md) | ADR-001..005 与后续独立决策 | 根据当前变更范围和批准状态阅读 |
| [验证证据](evidence/) | 有日期、环境与任务范围的独立验证收据 | 按实际 SHA、授权与覆盖条件核对 |
| [历史归档及旧路径映射](archive/README.md) | 编号资料、需求原文、阶段证据、旧治理记录和实施计划 | 回查既有决策与证据。现行条款维护在上表对应文件 |

## 未决事项

每次接手前重新核实 GitHub 分支、Issue、PR、权限、精确 SHA 检查和适用插件，按实际差异维护入口。

## 变更记录

2026-11-30 建立新版（5）索引，登记新增权威入口与现存专项明细。
