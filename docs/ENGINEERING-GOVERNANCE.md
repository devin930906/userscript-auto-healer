# 工程治理与协作规则

- 文档名称：工程治理与协作规则
- 文档编号：DOC-13
- 文档职责：维护本项目开发、分支、Issue、PR、代码审查、验证、文档和远端写入规则。
- 当前版本：1.0
- 状态：待审查
- 最后更新日期：2026-11-30
- 适用范围：GitHub 仓库 devin930906/userscript-auto-healer 的云端和本地持续开发。
- 权威资料来源：本次核对的 GitHub main、适用于 main 的 Ruleset、仓库默认分支 workflow、项目现行 AGENTS.md 及 docs/19-stable-v7-migration.md。
- 关联文档：[AGENTS.md](../AGENTS.md)、[文档索引](INDEX.md)、[工程计划](DEVELOPMENT-PLAN.md)、[任务追溯](REQUIREMENTS-TRACEABILITY.md)、[项目开发计划](09-development-plan.md)、[需求追踪矩阵](10-traceability.md)、[当前准入审查](11-readiness.md)、[开发交接](12-handoff.md)、[新版指令迁移记录](19-stable-v7-migration.md)、[插件与 Skills 指南](PLUGIN-SKILLS-GUIDE.md)。

## 正式正文

### 1. 权威资料与规则适用顺序

- 本文与根目录 [AGENTS.md](../AGENTS.md) 一同规定仓库级工程协作。功能、架构、测试、风险、发布与任务范围由各自的正式文档及其关联编号确定。本地或云端开发方式不改变已经批准的 REQ、NFR、ADR、RISK、TEST、GATE 和 TASK。
- 开发启动时先读取目标分支的最新 `README.md`、`AGENTS.md` 和 [文档索引](INDEX.md)，并按索引顺序读取适用的正式核心文档和相关 ADR。任务选择、追踪、当前进度及交接以 [DEVELOPMENT-PLAN.md](DEVELOPMENT-PLAN.md)、[REQUIREMENTS-TRACEABILITY.md](REQUIREMENTS-TRACEABILITY.md)、[ISSUES-REGISTRY.md](ISSUES-REGISTRY.md)、[DEVELOPMENT-PROGRESS.md](DEVELOPMENT-PROGRESS.md)、[PREPARATION-HANDOVER.md](PREPARATION-HANDOVER.md) 为主要入口。
- 原有 `docs/09-development-plan.md`、`docs/10-traceability.md`、`docs/11-readiness.md`、`docs/12-handoff.md` 和 `docs/14-stable-work-register.md` 保留既有详细计划、历史审查和交接证据。阅读索引列出的适用历史依据时按时间与 SHA 核验，不将这些旧文件当作新版核心资料的主要入口。
- 需要云端插件分工时读取 [PLUGIN-SKILLS-GUIDE.md](PLUGIN-SKILLS-GUIDE.md)。纯本地（13）按该独立指令提供的工具路由执行。两种环境仍使用本仓库相同的需求、任务和验收依据。
- 通过 `TASK-NNN` 标识内部开发任务，通过 GitHub `#N` 标识 Issue。开始前核对二者与 REQ/NFR、TEST/GATE、当前 PR、提交及适用检查之间的实际映射。不得按标题推测等价关系。
- 日期、状态、SHA、Issue/PR、检查结果、分支及发布内容均以实时仓库对象为准。历史交接、Actions 记录和迁移说明只证明其对应时间与范围。

### 2. 仓库与任务范围

- 目标仓库是 `devin930906/userscript-auto-healer`，当前远端默认分支为 `main`。每次会话重新核对 `origin`、默认分支、基准 SHA、工作树状态和远端差异。
- 继续开发前读取全部开放 PR 和相关 Issue，检查开放 PR 的 head/base SHA、文件差异、审查线程、检查状态，以及同任务已有分支和未整合提交。每个正式开发 Issue 对应一个主要实现 PR，在该 PR 中完成任务实现、测试、必要文档和进度更新；优先复用已有有效工作 PR，避免为同一 Issue 拆建重复的主实现 PR。
- Issue 是范围、依赖和验收的追踪入口，不是独占工作锁。同一 Issue 的授权贡献者可在同一个主要实现 PR 所属工作线上推进经核实互不冲突的子范围；提交前检查共享文件、接口、依赖及其他开放 PR。不得另建独占认领、签名持有、轮次释放或 `HANDOFF_BLOCKED` 门槛。发生冲突时暂停对应写入并先比较远端状态。
- 已经存在的同一 Issue 历史阶段 PR 和 sub-PR 保留，继续用于说明分阶段成果和完整时间线；不得删除、改写或错误归并其历史证据。这个历史记录不构成新版下每项新开发任务继续拆分主实现 PR 的惯例。必要时对历史未完成任务先核实哪个 PR 是可复用的当前工作入口。
- 历史 `work/issue-*`、`coord/issue-*`、`docs/16` 至 `docs/18`、旧治理 Issues、脚本和工作流保留为可追溯资料。它们不单独决定当前开发准入或产品验收。迁移依据见 [新版指令迁移记录](19-stable-v7-migration.md)。
- 不因准备文档迁移重建已存在的产品代码、Issue、PR、历史编号或需求。不得把局部 PR 合并、单项测试通过或候选包生成记录为整体任务或 Stable 完成。

### 3. 分支、提交与拉取请求

- 读取最新规则后，在独立工作分支内实施变更。目标 SHA 变化、目标文件 blob 变化或 PR 检查结果过期时，先重新读取和审查差异，再以受保护的普通更新流程推进。不得强推、重置、改写未知历史、覆盖其他会话成果或直接绕过 PR。
- 需要合入 `main` 的变更通过 PR 承载。PR 应说明实际范围、适用的 `TASK` 和 Issue（若有）、受影响的需求与测试编号、基准/目标 SHA、执行环境和实际验证结果、未完成的验收。未完成整个 Issue 时使用 `Refs #N`；只有整个 Issue 验收条件满足时才使用自动关闭语句。
- 本次对 main 生效的仓库 Ruleset `26307718` 要求 PR、解决审查线程和严格满足 Required Status Check `Issue coordination / stale round fence`。已查询到的该规则集要求批准数为 0。不得擅自增加或减少仓库审查规则，不得把“零个必需批准”解释为可以忽略审查线程和状态检查。
- 本次查询还返回 `non_fast_forward` 规则，禁止对受该规则保护的引用执行非快进更新。
- 规则集允许的合并方式以 GitHub 实时设置为准。本次查询结果允许 merge、squash、rebase。新提交、更新基分支或 Ruleset 变化后都要针对最新 PR head 重新核对相应必需检查。
- 所有 GitHub 写入仅由具备目标操作权限的单一工具执行。写入前重新读取目标对象和旧 SHA；写入后读取服务器端文件、分支、PR 或 Issue 状态确认实际结果。超时或结果不确定时先查询状态，禁止盲目重试。

### 4. Required Check 与 Issue 协调门禁

- 仓库仍要求状态名 `Issue coordination / stale round fence`。该检查使用默认分支可信版本脚本评估目标 PR 的集成安全条件，包括 PR 头部、基准及开放 PR 文件冲突。保留旧状态名是规则集兼容要求，不表示持续启用 Issue 所有权锁。
- 该 workflow 由 `pull_request_target` 触发。其权限、可信基准 checkout 和不得运行 PR 提交中的检查脚本之规则具有安全意义。更改此 workflow 或 `issue-merge-fence.py` 时，应按影响范围审查权限、基准可信性、输入来源及负例测试，不可为通过门禁而移除保护。
- 检查为等待中、取消、跳过、无结果或失败时，不得记录为通过。失败应读取对应 Job 日志，修复根因后在新的准确 head 上复验。
- 每次会话须遵循最新 Actions 工作流和规则集。不得因过去的绿色记录推断当前提交已通过。

### 5. 代码、安全与数据边界

- 修改范围由所选 TASK、Issue（如有）、关联需求和现有代码架构共同限定。先检查实现、测试、接口与安全边界，以最小变更解决当前验收项，保留不相关的工作区和他人提交。
- 维护 Electron main、preload 与 renderer 的信任边界；以结构化 IPC、输入校验、调用授权、资源归属、超时和取消控制维持现有安全规则。油猴脚本和网页输入均视为不可信数据。不得把不可信脚本放入高权限应用进程执行。
- 用户 Chrome、Tampermonkey、GM API、脚本内容、Cookie、登录数据及本机环境仅在具体任务获授权且适用工具可用时接触。授权读取不代表可写入、安装、卸载、执行、修改权限或覆盖用户数据。
- 不在仓库、命令输出、日志、Issue、PR、Actions artifact 或提交信息中保存令牌、密码、密钥及其他秘密。不得改全局 Git 凭据、Credential Manager、TLS 校验、账户设置或仓库保护以绕过失败。
- 有实质安全影响的依赖、权限、数据格式、用户工作流或架构改变，应记录依据及适用 ADR，并同步更新受影响追踪资料。未经确认不扩大产品范围。

### 6. 验证、证据与结果判定

- 测试与验收以正式 [测试质量计划](TEST-QUALITY-PLAN.md)、[任务追溯](REQUIREMENTS-TRACEABILITY.md)、仓库既有详细测试规格以及 [Stable 验收](STABLE-ACCEPTANCE.md) 为准。新增或调整的检查必须对应已批准需求、问题或质量风险。
- 对每项报告结果记录实际命令或检查、执行环境、精确提交 SHA、返回状态、必要日志位置和限制。区分静态阅读、类型检查、自动测试、Actions、Windows 实机/真实浏览器、候选包和人工验收。它们各自不能互相替代。
- 修改文档时执行项目文档检查和差异卫生检查。代码变更则依任务范围运行相关的完整构建、测试及安全检查，并对失败结果作根因分析。尚未运行或不可执行的检查须标记未验证及其具体条件。
- 同源 Windows EXE 安装包和原生 ZIP 便携包均按 [发布依据](CI-CD-RELEASE.md) 及 [Stable 验收](STABLE-ACCEPTANCE.md) 独立验证。GitHub Actions 外层 artifact 不等同于产品 ZIP。已生成候选包、历史 Release、绿 CI 或 PR 合并均不等同于下一 Stable 已发布。
- 只在证据满足相应检查项后更新完成状态、完成百分比和 Stable 状态。完整 Stable 发布还须通过全部适用 GATE、最终人工验收和用户授权的发布流程。

### 7. 文档、追踪与进度维护

- 根目录入口、需求规格、工程治理、计划、追踪、测试和发布各自维护职责范围内的权威内容。`docs/INDEX.md` 登记正式文档、阅读顺序及状态。相同事实应有唯一维护位置，关联文件通过链接和稳定编号引用。
- 每项实现变更按实际影响更新需求与测试追踪、任务计划、进度、风险、交接和发行验收资料。保留历史记录，明确旧事实对应的提交、日期和环境。不得用覆盖历史或仅更新汇总文档的方式掩盖回归。
- 进度按 [DEVELOPMENT-PROGRESS.md](DEVELOPMENT-PROGRESS.md) 的固定分区及其计量口径维护，并与实时 Issue、PR、提交及验证证据一致。不能从代码行数、调用次数或未验证估计推算完成比例。
- 对已决策的执行方式、环境限制、工具路由和失败恢复方法记录在相应正式文档。工具功能、权限、技能、依赖或规则发生变化时更新受影响档案，并保留变更日期及原因。

### 8. 失败处理、暂停与恢复

- 工具不可用、网络或权限失败、测试失败及远端状态变化时，保留已有成果并记录错误来源、受影响文件或任务、已尝试的恢复方式和恢复条件。一个步骤受阻时继续其他互不依赖且满足前置条件的工作。
- 操作结果未知时先从权威远端读取确认。不得盲目重复创建分支、Issue、PR、发布或提交。不得通过更换未授权身份或规避自动审批继续受阻写入。
- 需求或验收含义确实无法从正式资料和证据确定且会改变范围、数据安全、关键架构、费用或发布目标时，记录待决策事项并暂停对应变更。其他确定部分继续推进。
- 收尾时给出准确的当前 SHA、文件范围、分支/PR 状态、实际验证、未完成验收和下一项合法入口。不得以对话记忆替代可追溯交接。

## 未决事项

- 本文已按 2026-11-30 查询的远端 Ruleset 和仓库内容建立规则说明。每个后续会话仍须重新读取当前 Ruleset、目标分支和 Actions 状态。状态：待持续复核。
- 个别详细任务和人工验收的执行命令由当前任务正式文档维护。读到目标任务后再核对，不在本文复制第二份易漂移的测试清单。

## 变更记录

| 日期 | 版本 | 变更 | 依据 |
|---|---|---|---|
| 2026-11-30 | 1.0 | 按新版（5）创建固定名称的工程治理文档，记录当前有效 PR/Required Check 规则并承接无 Issue 独占锁迁移。 | 2026-11-30 main 基准、Ruleset 26307718、`AGENTS.md`、`.github/workflows/governance-issue-merge-fence.yml`、`docs/19-stable-v7-migration.md`。 |
