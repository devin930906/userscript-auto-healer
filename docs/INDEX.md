# 工程文档索引

- 文档名称：工程文档索引
- 文档编号：DOC-01
- 文档职责：规定阅读顺序、文档权威关系、适用范围与维护条件。
- 当前版本：1.3
- 状态：已确认
- 最后更新日期：2026-12-01
- 适用范围：devin930906/userscript-auto-healer 的工程准备与持续开发。
- 权威资料来源：项目批准的工程文档结构、正式项目决策与实际 GitHub 状态。
- 关联文档：[AGENTS.md](../AGENTS.md)、[README.md](../README.md)、[准备交接](PREPARATION-HANDOVER.md)

## 正式正文

从 [AGENTS.md](../AGENTS.md) 确认授权和执行模式，阅读 [准备交接](PREPARATION-HANDOVER.md) 与 [开发进度](DEVELOPMENT-PROGRESS.md)，核对目标分支、最新提交及 GitHub Issues/PR。按下表顺序阅读核心资料，再沿任务链接阅读适用专项资料与 ADR。开发状态以实际远端对象及对应 SHA 的证据为准。在仓库内，开发进度只汇总于 `DEVELOPMENT-PROGRESS.md`。

| 顺序 | 核心文档 | 权威字段与读取目的 |
| --- | --- | --- |
| 1 | [INDEX.md](INDEX.md) | 目录、文档职责和现行入口 |
| 2 | [PROJECT-DEFINITION.md](PROJECT-DEFINITION.md) | 背景、已核定的项目需求来源、用户场景和成功条件 |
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
| 20 | [PREPARATION-HANDOVER.md](PREPARATION-HANDOVER.md) | 准备审查与开发交接 |
| 21 | [adr/README.md](adr/README.md) | 已存在架构决策的索引、状态和适用范围 |

上表核心文档当前状态均为「已确认」。各文件头部列明版本、适用范围、依据和关联文档，变更时同步更新本索引。产品和验收状态按实际证据记录。需求、风险、测试、任务和门禁的逐项契约均在上表的对应文件，可直接使用。

### 扩展专项文档

| 文档 | 用途与权威字段 | 关联需求和维护条件 |
| --- | --- | --- |
| [授权管理器运行验证](evidence/2026-10-18-tampermonkey-live-browser-qa.md) | POC-02T-LIVE，限定样例的实际管理器运行、GM 与断言覆盖边界 | REQ-017/018、TEST-017/018。作为限定范围证据，正式支持范围以当前测试和收据为准。 |
| [管理器观察与写入边界](evidence/2026-11-16-tampermonkey-browser-mcp-followup.md) | 只读诊断可见性及缺少验证授权时的停止条件 | REQ-017/018、TEST-017/018。相关只读工具或授权路径改变时复查。 |
| [实际脚本诊断验证](evidence/2026-11-17-chatgpt-prompt-flow-1.0.51-mcp-acceptance.md) | 对应样例的诊断、实机执行与验收范围 | REQ-012/017/018、TASK-007。仅引用与对应场景、版本和权限匹配的观察。 |
| [管理器清单准入](evidence/2026-11-17-tampermonkey-manager-inventory-readiness.md) | 管理器清单、Profile 身份及状态核对 | REQ-007/017、TEST-007/017。管理器版本、Profile 或诊断路径变化时复查。 |
| [TASK-005 本机 Chrome 诊断收据](evidence/task005-local-diagnostic-20261201.md) | 本机隔离 Chrome/CDP 诊断试验、错误边界及未复现根因的记录 | TASK-005/#510。仅作为本机诊断证据；不能替代原始 `CDP_TIMEOUT` 的因果定位。 |

## 未决事项

每次接手前重新核实 GitHub 分支、Issue、PR、权限、精确 SHA 检查和适用插件，按实际差异维护入口。

## 变更记录

2026-11-30 核对核心文档、ADR 与仍适用的专项验证依据。
2026-12-01 登记 TASK-005 本机诊断收据并将详细记录归档至 evidence 目录。
