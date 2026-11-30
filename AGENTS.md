# 开发代理约束

## 现行准备标准与开发入口

- 新版（5）准备以 [工程索引](docs/INDEX.md) 和 [准备交接](docs/PREPARATION-HANDOVER.md) 为入口。开始开发前完整读取索引列明的核心文档和当前任务相关 ADR。新版（8）云端开发先读取并执行 [插件与 Skills 指南](docs/PLUGIN-SKILLS-GUIDE.md) 的适用工作路由。纯本地开发按其指令核实本地工具及验证环境，并沿用同一仓库的需求、任务及验收资料。
- [开发进度](docs/DEVELOPMENT-PROGRESS.md) 是仓库内唯一正式开发进度汇总入口。以 [开发计划](docs/DEVELOPMENT-PLAN.md) 和 [Issues 登记](docs/ISSUES-REGISTRY.md) 选择可执行任务，先核对最新默认分支、实际 Issue/PR、差异、必要依赖和对应 SHA 的检查。以 [需求规格](docs/REQUIREMENTS-SPECIFICATION.md)、[追溯矩阵](docs/REQUIREMENTS-TRACEABILITY.md) 和 [Stable 验收](docs/STABLE-ACCEPTANCE.md) 保持原有编号和验收边界。
- 准备阶段交付工程依据、任务规格、治理和交接。正式开发另行启动，并按当前证据和依赖选择工作范围。已有合并记录的阶段从现状继续。
- 每项正式 Issue 使用独立工作分支及一个主要实现 PR，记录实现、验证、受影响文档及进度。同一 Issue 的历史阶段 PR 继续追溯，续接前核对是否已有可复用的工作 PR 及重叠范围。按 [工程治理](docs/ENGINEERING-GOVERNANCE.md) 执行受保护的 PR，并在写入后核对 GitHub 状态和精确 head。以下旧指令和认领记录供审计，现行规则以本节和当前 GitHub 保护为准。

## GitHub 文件读取与实体化授权边界（2026-11-22 现行补充）

- **获取仓库正文**：先用已授权的 GitHub 插件直接读取指定仓库、引用及路径上的文件文本、PR 差异或 Actions 日志；只有插件缺少必要功能、证据不完整或明确失败时，才评估 GitHub MCP 的等效结构化/文本操作。读取前核对 `owner/repo`、分支及必要的提交或 blob SHA；已取得完整有效内容时不重复下载。
- **文本读取不等于文件实体化**：实体化是将独立附件或文件引用变成当前环境可访问的文件，不是阅读 GitHub Markdown/源码所必需的步骤。只为检视、审查、搜索、对照或计划而需要文字时，采用直接文本返回，不创建附件、不额外导出、不主动触发实体化。
- **必须实际取得文件时**：先核验 GitHub 插件有无适用、合法且已授权的获取能力；插件能够读取文本不代表拥有平台附件实体化授权。不得构造不存在的工具接口、跳过平台确认，或将“已读取”误记为“已下载/已实体化”。
- **GitHub MCP 补充路径**：插件确实不能满足必要操作时，优先使用 MCP 可直接返回的有效文本或结构化数据；已知会触发额外人工确认的附件实体化不得作为默认路径。平台未批准且无合法替代时仅将受影响步骤标记“受阻”，记录目标、权限原因与恢复条件；不要重复发起同一授权，也不要更换工具绕过拒绝。
- **写入与验证独立**：文件写入前重新读取最新基准及目标 blob，按 GitHub 保护规则在独立分支和 PR 内执行最小变更；写入后核验 Git 提交、文件内容、PR 差异和适用 CI。不同会话允许继续相同 Issue，但不得依赖认领锁或覆盖其他会话改动；技能阅读、源码审查、CI 通过、Windows 实际验证与用户验收不得混记。
- **交接事实的时点**：每轮以实时 GitHub `main`、开放 PR/Issue 和对应 SHA 检查为准，在 [开发进度](docs/DEVELOPMENT-PROGRESS.md) 保存汇总。编号文档留存历史证据。续接时先核对远端共享文件差异。


## 2026-11-05 旧版（4）/（7）界面专项历史记录

- 新提交的新版（4）/（7）相较仓库 2026-11-02 已完成的迁移，增加 **Impeccable Web** 作为适用 UI/UX 设计与体验质量专项。GitHub 插件（远端操作首选）、GitHub MCP（必要补充）、Superpowers（开发和验证流程）、ECC Web（技术专项）原有职责不变；Impeccable Web 只在实际界面任务中参与源码/视觉/交互分析，不独立取得仓库写入或真实 Windows 运行权限。
- 现有 Electron/TypeScript GUI 源码位于 `app/ui/index.html`、`app/ui/index.ts`；涉及主进程/预加载器的改动须维持 `app/main/index.ts`、`app/preload/index.ts` 的权限隔离。优先继承 `docs/05-experience.md` 与已有代码/TEST/GATE，不把缺少 `PRODUCT.md`、`DESIGN.md` 判为必须重建界面的理由。
- 相关正式任务继续采用 `TASK-017` / [Issue #607](https://github.com/devin930906/userscript-auto-healer/issues/607)；必要时关联已有导入、Chrome、备份/恢复及安全 TASK。严禁另建平行 UI 需求/规划/Issues、扩大自动修复权限、仅为美化而把未批准功能加入 Stable。
- 有 GUI 变更时可按需使用 Impeccable Web 的 `critique`、`audit`、`harden`、`clarify`、`layout`、`adapt` 或适用的其他当前技能。必须分清：静态源码分析、实际代码更改、CI 结果、真实 Windows/Electron 交互和最终人工 UI 验收；未执行的项目不能记为通过。
- 本补充仅落实最新版指令中的 UI/UX 协作与资料续接，不撤销以下 2026-11-02 **无 Issue 独占锁**规则，不改变已批准 REQ/NFR/ADR/RISK/TEST/GATE/TASK、分支与 PR/Required Checks、EXE + 真 ZIP 或最终集中人工验证要求。迁移依据见 `docs/19-stable-v7-migration.md`。


## 2026-11-02 旧版（4）/（7）无 Issue 独占锁迁移记录

- 用户已指定新版（4）与新版（7）作为今后的执行规则。历史（4）有条件准入和已有产品代码仍有效，不重建 TASK/REQ/TEST/GATE，不回退已合并功能，也不把历史治理实验证据标记为失败。
- **当前不要求 Issue 独占认领、轮次所有权、签名释放、原子再认领或 `HANDOFF_BLOCKED` 作为产品开发准入条件。** 单个 Issue 可以由多个对话按真实独立工作范围开发；若目标文件、共享接口或依赖发生冲突，必须暂停对应写入并协调差异，不得覆盖竞争提交。
- 开始前重新读取默认分支最新 SHA、Issues、全部开放 PR、变更文件范围及测试。每个变更使用独立分支、PR 与 Required Checks；严格核对头部提交、基准 SHA、目标文件的远端状态及合并后检查；不得强推、抢占旧分支或绕过审查/安全授权。旧 `work/issue-*` 与 `coord/issue-*` 引用全部保留为历史，不是未来开发必须取得的锁。
- `docs/16-cross-session-issue-claims.md`、`docs/17-owner-authorized-governance-recovery.md`、`docs/18-claim-round-coordination.md`、`docs/18-production-coordination-gates.md` 的旧认领协议、治理脚本和工作流属于历史/可选诊断，**不构成新版（7）产品 PR 的先决条件**。旧治理 Issue #565 已关闭，其记录供历史审查。
- 现存 Ruleset #26307718 要求的旧名称检查 `Issue coordination / stale round fence` 在过渡期保留同名 GitHub required context，但其脚本改为**无需认领的 PR 安全核验**：真实 PR 头部、可信基准、文件清单、其他开放 PR 同文件冲突；这是过渡兼容，绝不声称实现了跨对话绝对互斥。另一个 coord 引用非强推 Ruleset #26308886 可暂留以保护历史引用。
- `docs/11-readiness.md` 2026-10-18 的有条件准入是历史记录，不能因旧锁未交接而永久中断今日已获准的独立产品开发；是否达到 Stable 仍只按真实 REQ/TEST/GATE、Windows 双发行和最后集中人工验收判断。


## 项目权威资料顺序
以用户本次明确批准的目标、[工程索引](docs/INDEX.md) 登记的核心文档和相关 ADR 为现行工程依据。编号文档保存已批准的实施细节及历史收据。Issue、PR、提交及检查以 GitHub 实际状态为准，汇总回写至 [开发进度](docs/DEVELOPMENT-PROGRESS.md)。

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

## 旧版（4）→（7）Issue 驱动开发迁移记录（2026-10-29）

- 本仓库已从旧版（4）的有条件准入进入持续（7）开发；新版（4）不要求重新初始化、重新批准已经确认的需求、重启 TASK-001、重新编号历史 TASK，或把已合并 PR 反向变成虚假的新 Issues。迁移基准与事实快照见 `docs/15-issue-driven-stable-bridge.md`。
- `docs/09-development-plan.md` 的 TASK-001..021 是正式工程任务编号；GitHub `#N` 是 Issues/PR 独立编号，二者不可互换。开发前核对 `TASK ↔ REQ/NFR ↔ TEST/GATE ↔ Issue ↔ PR/commit ↔ CI`，与 `docs/10-traceability.md`、`docs/14-stable-work-register.md` 一致；原有工程文档及 ADR 仍为产品、质量和授权权威。
- 优先续接已有 Open PR 和相应 Issue；无可用 PR 时选择依赖已满足的已批准 TASK；必要时先检查重复、创建范围明确且可验收的 Issue。远期/未定事项保留正式计划，不以 Issue 数量代替覆盖程度。Issue 未创建不使已批准 TASK 自动失效；该 TASK 执行前按实际规则建立/关联追踪。
- 2026-11-23 的任务与 Issue 快照见 [历史准入审查](docs/11-readiness.md#2026-11-23-新版4准备标准增量核验)。TASK-013 的任务入口为 #857，历史 #925、#440 及其后工作以实际 PR、Issue 和正式追溯为准。#215、#480 按其历史缺陷范围解释。
- 每个代码 PR 记录 TASK、对应 Issue（如有）、相关 REQ/NFR、TEST/GATE、目标 SHA、真实测试证据、剩余阻断及准确目标分支；无需代码变更的验收工作不强造 PR。仅当整个 Issue 的验收已满足且 GitHub 自动关闭条件适用时，使用 `Fixes #N` / `Closes #N`；否则使用 `Refs #N` 并保留 Open。已合并 PR 不自动等于任务完成、Stage 通过或 Stable 发布。
- 已确认的 Issue #215/#440/#480 均属独立间歇性故障，必须保留失败证据；单次绿色重跑不等于根因修复。开发过程中新增故障先查重复；保留原有安全边界，不提高超时/跳过测试/伪造管理器证据以让 CI 变绿。
- 每次开发会话结束同步核验最新 main SHA、Issues/PR、实际提交与 Checks，并**按影响范围**更新 09/10/12/14 及其权威证据；不重新覆盖历史记录。原有 `docs/11-readiness.md` 与 `docs/13-predevelopment-admission.md` 的准入结论是当时的历史阶段结论，不是最新代码的 Stable 质量认证。
- 本治理迁移仅调整任务关联与交接，不自动授予产品代码开发之外的权限、真实用户 Chrome/Tampermonkey 操作、仓库保护更改、正式 EXE/ZIP Release 或 GATE 通过。后续每次必须检查当前有效工具与仓库权限。

## 历史记录：Issue 独占认领与并行集成（2026-10-31）

> 本节及下方认领、恢复和签名协调记录已由无独占认领迁移取代。现行规则见本文件开头及 [迁移记录](docs/19-stable-v7-migration.md)。

- 当时的正式执行补充规范：`docs/16-cross-session-issue-claims.md`；承接原 `docs/15-issue-driven-stable-bridge.md`，不推翻既有（4）阶段准入、需求、TASK-001..021、历史 PR 或已经完成的代码。此规则须与用户本次批准的新版（7）共同执行。
- 对新的产品 Issue 实施代码前，全面核查当前 Open Issues / PR / 已有分支 / CI / 依赖 / 文件范围；通过服务端**仅创建、已存在必拒绝**的 Git 引用操作申请固定 `work/issue-<N>` 分支，再读取核对归属与 SHA 才能进入编码。单独的标签、Assignee、评论及非原子读后写不提供互斥；若实际工具不能保证仅创建则 **CLAIM_BLOCKED**，不得冒险并行写入。
- 已有的 `feat/`、`fix/`、`diagnostic/` 历史分支需要先核对真实归属，不自动删除、抢占或视作无人开发；冲突时跳过该 Issue 并检查下一个依赖与文件范围均合格的任务。会话失联、久未提交均不是自动释放条件。
- 不同 Issue 不自动构成安全并行：检查源/测试目录、共享 API、工作流、锁文件和 TASK 依赖；每项仅修改自己已确认的范围，各用独立分支，PR 按最新主分支审查并在合并后重新运行适用集成测试。协议不承诺零冲突，也不更改仓库权限、发布条件或用户设备授权。

## 双客户端竞争测试与可复核验证（2026-10-31）

- 本仓库现已对治理测试 Issue #549 做过一次实际双连接并发分支创建：GitHub 插件成功，GitHub MCP 的同名创建被拒绝；已存在分支的插件再次创建也返回 422 且远程 SHA 未改变。详细原始请求状态、局限与后续独立 runner 实验见 `docs/16-cross-session-issue-claims.md`。本次不是两个真实 ChatGPT 对话，不能把结果扩大成未经测试的全平台保证。
- 新增可选择手动运行的 GitHub Actions `governance-issue-claim-race.yml`，仅用于竞争测试 ref，不认领产品 Issues、不更改产品代码、不进入 Release。使用两个独立执行 Job + 最终核验 Job 检查“一位成功、一位明确冲突、再次创建不覆盖”。只有取得实际 workflow run success 才能声称该轮 GitHub runner 测试通过。
- 当前连接实际测过的 create-only 分支接口为 GitHub 插件 `mcp__GitHub__create_branch` 与 GitHub MCP `mcp__Github_MCP__create_branch`；**每次新会话仍须先核验工具语义与权限**。认领失败后只允许重新读取和选择下一可行 Issue，不得从成功读取别人创建的分支推断本会话已经认领。并行执行其他 Issues 时仍必须检查文件和共享契约冲突，禁止将“同 Issue 互斥成功”误解为“所有 Issues 可安全同时开发”。

### 已执行的独立 Runner 原子认领证据（2026-10-31）
- 新版（7）兼容性专用 GitHub Actions [#41211634125](https://github.com/devin930906/userscript-auto-healer/actions/runs/41211634125) 已在 GitHub 独立 `ubuntu-latest` Runner A、B 与核验 Runner 上执行且所有 Job 成功：A HTTP 422，B HTTP 201，请求相差 1640ms；第三 Runner 再次以不同有效 SHA 创建同一引用被 HTTP 422 拒绝，原引用 SHA 不变。原始日志与完整实验条件在 `docs/16-cross-session-issue-claims.md`。
- 这是 GitHub 服务端针对相同 ref 的真实并发竞争证据，不是两个独立 ChatGPT 会话已被启动的证据，也不自动赋予每个 Issue 共享文件的并行修改安全性。**只有自己那次创建返回明确成功并且远程状态核对一致的会话才能声明占有该 Issue**；失败或结果未知时禁止接手现有认领分支。

## 新版（4）/（7）跨轮次释放与续接补充（2026-11-01）

- 旧 `work/issue-N` 同时作为工作分支和固定认领引用，不能仅因 PR 合并、Issue 仍 Open、没有 Open PR 或分支闲置就删除、重置、抢占或宣称已释放。2026-11-01 审计发现八个 Open Issues 的固定分支相对最新 main 都有不同的提交；必须先核查是否有真正未整合的成果及有效执行归属。
- 双客户端创建竞争和独立 Runner 测试验证的是**首次创建的单赢家**，不等于已完成安全释放、轮次身份、重新认领和陈旧写入隔离。缺少后者时，同一 Issue 的跨会话续接必须标记 `HANDOFF_BLOCKED`，不得以添加后缀建立第二个认领分支。
- 轮次收尾分别核验：合法原持有者退出、已合并 PR/commit、剩余验收范围、未整合代码/进行中 PR、认领引用对象及轮次、并发安全释放、GitHub 远程复核。原工作分支保留追踪价值，但已有效释放的历史轮次不应永久占用。
- 新一轮必须重新原子认领，并从最新 main 建立独立实施分支；每次写入/合并前核验当前轮次。创建引用成功与释放引用安全是独立能力。**读取后直接 DELETE Git 引用不是条件删除**，不得作为自动释放。
- 新增测试专用生命周期脚本/Actions 只允许操作 `test/claim-lifecycle-*`，不是产品 Issue 生产协调机制。八个旧认领分支仍须逐项核验与安全交接，不得把文档更新当作 Stable 验收或强互斥已部署。

### Owner-authorized governance #565 deadlock bootstrap (2026-11-01)

- **Exception is limited to governance repair only**, authorized by the repository owner's explicit request to solve the repeated-execution deadlock. See `docs/17-owner-authorized-governance-recovery.md`. The independently created `repair/governance-565-bootstrap-20261101` branch is a *one-off isolated repair lane*, **not** a legitimate transfer/renewal of `work/issue-565` or any product claim.
- In the single-writer repair lane, only the five paths listed in `docs/17-owner-authorized-governance-recovery.md` may change, using a PR into `main` and the read-only `governance-recovery-guard.yml` check. Existing historical claims, implementation branches, TASK/REQ/NFR/TEST/GATE and Stable Release criteria remain unchanged.
- **This exception does not unblock competing product writes.** Before any product development, establish a production-grade owner/round coordinator, authenticated safe release/reacquisition and enforceable stale-writer/merge protection. Individually reconcile eight historical product Issues and preserve all work. A successful bootstrap CI or merge is not proof of these steps.
- If legacy refs move, other PRs compete, the one-time scope expands, or owner permission is uncertain, stop this repair without force push/delete/branch stealing. Repository ruleset checks currently returned no rules; the classic branch-protection read was permission-denied, so do not assume main is unprotected or protected.

### 2026-11-01 V2 owner-signed cross-session product recovery and guarded integration

- Historical `work/issue-215/440/480/486/487/488/489/510` branches are immutable preserved evidence, **not** the new per-round claim. Do not remove, reset, force-update, or infer historical owner exit from PR merges or file equality.
- The approved replacement contract for these eight Issues uses `coord/issue-N` (server non-fast-forward protected by ruleset #26308886) and per-round `impl/issue-N-rR` branches based on the active coordination commit. Owner recovery requires the actual GitHub workflow result, Issue-specific confirmation `RECOVER-N-PRESERVE-HISTORY`, pinned old ref identity, fresh main/PR check and complete changed-file blob reconciliation. Without these, product development remains `HANDOFF_BLOCKED`.
- Acquire with a fresh Ed25519 public key and digest. The current owner keeps the private key outside GitHub and releases by signing the exact current coordinator SHA and round. Never send private key to an Action, PR, comment or Issue. If owner proof is lost, do not fabricate release; require a separately authorized and reviewed recovery path.
- The required trusted-base `Issue coordination / stale round fence` status check protects `main`; the previous one-off bootstrap guard is archival/advisory only, not a recurring requirement. Continue to account for stale-check/merge races and ensure server enforcement before claiming automatic multi-session safety.
- Read `docs/18-production-coordination-gates.md`, `docs/16-cross-session-issue-claims.md`, actual Issue and ref state before product writes. Never pretend successful governance tests or recovery alone completes original TASK, REQ/NFR, TEST/GATE or Stable EXE+ZIP release.
