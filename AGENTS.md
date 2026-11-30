# 开发代理约束

## 现行准备标准与开发入口

- 新版（5）准备以 [工程索引](docs/INDEX.md) 和 [准备交接](docs/PREPARATION-HANDOVER.md) 为入口。开始开发前完整读取索引列明的核心文档和当前任务相关 ADR。新版（8）云端开发先读取并执行 [插件与 Skills 指南](docs/PLUGIN-SKILLS-GUIDE.md) 的适用工作路由。纯本地开发按其指令核实本地工具及验证环境，并沿用同一仓库的需求、任务及验收资料。
- [开发进度](docs/DEVELOPMENT-PROGRESS.md) 是仓库内唯一正式开发进度汇总入口。以 [开发计划](docs/DEVELOPMENT-PLAN.md) 和 [Issues 登记](docs/ISSUES-REGISTRY.md) 选择可执行任务，先核对最新默认分支、实际 Issue/PR、差异、必要依赖和对应 SHA 的检查。以 [需求规格](docs/REQUIREMENTS-SPECIFICATION.md)、[追溯矩阵](docs/REQUIREMENTS-TRACEABILITY.md) 和 [Stable 验收](docs/STABLE-ACCEPTANCE.md) 保持原有编号和验收边界。
- 准备阶段交付工程依据、任务规格、治理和交接。正式开发另行启动，并按当前证据和依赖选择工作范围。已有合并记录的阶段从现状继续。
- 每项正式 Issue 使用独立工作分支及一个主要实现 PR，记录实现、验证、受影响文档及进度。同一 Issue 的历史阶段 PR 继续追溯，续接前核对是否已有可复用的工作 PR 及重叠范围。按 [工程治理](docs/ENGINEERING-GOVERNANCE.md) 执行受保护的 PR，并在写入后核对 GitHub 状态和精确 head。

## GitHub 文件读取与实体化授权边界（2026-11-22 现行补充）

- **获取仓库正文**：先用已授权的 GitHub 插件直接读取指定仓库、引用及路径上的文件文本、PR 差异或 Actions 日志；只有插件缺少必要功能、证据不完整或明确失败时，才评估 GitHub MCP 的等效结构化/文本操作。读取前核对 `owner/repo`、分支及必要的提交或 blob SHA；已取得完整有效内容时不重复下载。
- **文本读取不等于文件实体化**：实体化是将独立附件或文件引用变成当前环境可访问的文件，不是阅读 GitHub Markdown/源码所必需的步骤。只为检视、审查、搜索、对照或计划而需要文字时，采用直接文本返回，不创建附件、不额外导出、不主动触发实体化。
- **必须实际取得文件时**：先核验 GitHub 插件有无适用、合法且已授权的获取能力；插件能够读取文本不代表拥有平台附件实体化授权。不得构造不存在的工具接口、跳过平台确认，或将“已读取”误记为“已下载/已实体化”。
- **GitHub MCP 补充路径**：插件确实不能满足必要操作时，优先使用 MCP 可直接返回的有效文本或结构化数据；已知会触发额外人工确认的附件实体化不得作为默认路径。平台未批准且无合法替代时仅将受影响步骤标记“受阻”，记录目标、权限原因与恢复条件；不要重复发起同一授权，也不要更换工具绕过拒绝。
- **写入与验证独立**：文件写入前重新读取最新基准及目标 blob，按 GitHub 保护规则在独立分支和 PR 内执行最小变更；写入后核验 Git 提交、文件内容、PR 差异和适用 CI。不同会话允许继续相同 Issue，但不得依赖认领锁或覆盖其他会话改动；技能阅读、源码审查、CI 通过、Windows 实际验证与用户验收不得混记。
- **交接事实的时点**：每轮以实时 GitHub `main`、开放 PR/Issue 和对应 SHA 检查为准，在 [开发进度](docs/DEVELOPMENT-PROGRESS.md) 保存汇总。历史记录见文档归档。续接时先核对远端共享文件差异。


## 项目权威资料顺序
以用户本次明确批准的目标、[工程索引](docs/INDEX.md) 登记的核心文档和相关 ADR 为现行工程依据。新版核心文档保存实施契约，归档索引提供原始证据入口。Issue、PR、提交及检查以 GitHub 实际状态为准，汇总回写至 [开发进度](docs/DEVELOPMENT-PROGRESS.md)。

## 开发边界
准备阶段执行增量审计、必要工程文档与验证配置、Issues 整理和准入交接。后续获授权进入正式开发时，按 [准备交接](docs/PREPARATION-HANDOVER.md) 和 [开发计划](docs/DEVELOPMENT-PLAN.md) 选择未完成的任务范围。PoC、开发候选、当前 Stable 验收和历史 Release 各按对应证据记录。

## 代码规则
ADR-001 已有条件决定 TASK-001 可使用 Electron+TypeScript 作为首期技术骨架；未来扩大支持范围或更改框架时必须以兼容实证和新 ADR 复审。按失败测试→最小实现→回归/安全测试→代码复审开发。所有安全敏感接口要求结构化输入、资源归属、限时/取消与不泄密错误；脚本源文件修改以最小范围并留版本。

## 任务续接方式
新会话先读取默认分支、相关开发分支、全部开放 PR、Issues、精确 SHA 检查、[开发进度](docs/DEVELOPMENT-PROGRESS.md) 及 [任务登记](docs/ISSUES-REGISTRY.md)。按已确认的依赖、风险及保留的历史结果选择可续接任务。

## Git 流程
复用主集成流，避免每个细小文档变更单独 PR；遵守可确认的仓库分支保护，禁止强推、删除未知文件或未获授权直接合并。每次提交关联 REQ/TASK/TEST 和实际证据，失败如实记录。

## 测试要求
REQ→TEST，Stable→GATE；不得把普通网页 DOM 检测当管理器下业务行为测试，Windows 构建通过也不代表 EXE/ZIP 真实安装便携验收。未运行测试不得声称 pass。

## 云端执行要求
Actions 使用最小 token 权限、锁定第三方依赖、控制外部 PR 权限、避免 Secrets 外泄；云端 runner 与用户真实 Chrome / 已登录扩展分别验证。

## 安全限制
不绕过 Chrome 136+ 默认 Profile 调试保护，不接管或终止外部 Chrome，不将脚本/API Key/DOM 秘密外发，不自动扩大 GM 授权，不执行不可信脚本于高权限应用主进程，无法备份验证时不覆盖原文件。

## 禁止操作
不得将其他格式重命名为 ZIP，不得把 GitHub Actions 外层工件 ZIP 冒充便携产品 ZIP；不得伪造许可证、跑测记录、构建产物、下载链接或已通过的准入结论；不得扩展到无关产品或擅自自动发布。

## 交接更新规则
任何批准的需求、架构及任务变更，依 [工程索引](docs/INDEX.md) 更新对应权威资料，以真实提交和检查结果维护 [开发进度](docs/DEVELOPMENT-PROGRESS.md) 及 [需求追溯](docs/REQUIREMENTS-TRACEABILITY.md)。正式发布须满足 [Stable 验收](docs/STABLE-ACCEPTANCE.md) 的所有适用门禁。

## 首选管理器与真实验收（I-011）
首选及 Stable 必测管理器为 Tampermonkey；Violentmonkey CI 仅是参考技术 PoC，不得替代 Tampermonkey 的 TEST-017/018、TASK-007 与 GATE-004/005。用户 Chrome 上已存在 Tampermonkey 的只读身份/权限预检，不等于真实脚本注入、GM API 或业务断言成功。必须逐层确认合法授权的管理器与版本、脚本安装/执行、GM API 实际调用、业务场景和回滚结果，并保留证据；无法测试就明示受阻，不能把检查标记为 VERIFIED。不得变更用户已安装脚本或扩展权限，除非有明确授权。决策见 ADR-005。

## 正式发行格式决定
2026-10-18 用户明确将原便携 RAR 改为 **ZIP**，以 I-010 与 ADR-004 为现行决策。正式产物为 EXE 安装版 + ZIP 便携版；历史 RAR PoC 可追溯但不属于当前 Stable 发布门槛。REQ-028/TEST-028/TASK-020/GATE-009/011 编号不变。

## 并行续接与历史记录

产品开发按 [现行工程治理](docs/ENGINEERING-GOVERNANCE.md) 续接。各任务独立分支或隔离工作区先确认文件、共享接口、依赖和验收范围，遇冲突先核对实际差异。旧认领协议及特殊恢复例外由 [历史归档](docs/archive/README.md) 追溯。
