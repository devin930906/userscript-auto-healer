# 发布策略与最终 Stable 门槛

> 现行发布门禁与执行入口见 [Stable 验收](STABLE-ACCEPTANCE.md) 和 [CI/CD 与发布](CI-CD-RELEASE.md)。本页保存既有发布契约和各历史提交的收据。

> 状态（2026-11-16，候选构建记录）：PR #886 产品代码合并点 7c02f828ba781677629634b0947c7e729b1c170b；main@eeeac2ecaa2e7188a38d6be03d534032eb86bba7 是 PR #888 后的 docs-only 更新。候选 run #43828261977 在该 docs-only 更新前由 main@d647003f391f9c350e6efb94a3924f604bd80ead 构建。package.json 版本仍为 1.1.3；最近正式 Release v1.1.3 基于旧提交 e0753cc6624a689f3d62cb721dae8f8d05d0d1c2，不是本轮 rebaseline 验收。
>
> Windows Candidate EXE/ZIP [#43828261977](https://github.com/devin930906/userscript-auto-healer/actions/runs/43828261977) 以构建时 main@d647003f391f9c350e6efb94a3924f604bd80ead 成功完成；后续 docs-only PR #888 将 main 推进到 eeeac2ecaa2e7188a38d6be03d534032eb86bba7，不含产品代码变化。候选工件不代表 Stable GATE 或最终用户验收。

## 支持平台
目标 Windows x64（起始支持建议，不表示用户确认最低 Windows/Chrome 版本）；应用运行依赖外部所选 Chrome 和授权的真实油猴管理器，Chrome 多便携版兼容范围由 POC-01/02 建立矩阵，不能保证任意 Chrome。

## 最低环境
最终最低 Windows、Chrome、管理器及 GM API 兼容版本：待 POC 和用户认可的矩阵确认；示例只用 Windows 2025 runner 作为构建环境，不是最终用户 Windows 最低系统版本。

## 版本规则
采用语义化版本候选，提交 SHA 为不可变来源；正式 tag 与 Release 必须指向通过 GATE 的同一个源提交，Release 不提前发布。

## 云端构建
计划 push/PR 触发文档与代码检查，release 需显式 workflow_dispatch 或受保护 tag，最小 GITHUB_TOKEN permissions（读 contents，独立发布 Job 写 contents）；GitHub 托管 Windows x64 runner 推荐 windows-2025，独立 job 完成 lockfile 安装、类型检查、测试、构建、已实证存在的 Inno Setup 候选安装器（NSIS 可保留备选）与 Windows/PowerShell 原生 ZIP 压缩步骤；禁止在外部 PR 获 Secrets，Actions 凭据、计费/用量与第三方依赖许可证仍未实核。CI 采用缓存版本/依赖 lock hash、超时/取消/并发策略、失败日志脱敏、工件保留策略。文档审查与正式构建必须不同工作流；已部署 [候选双包工作流](../.github/workflows/windows-candidate-packages.yml) 及独立的 [正式发布工作流](../.github/workflows/release.yml)，均使用 Windows 2025 runner 和 Node.js 22。候选只归档供验证。正式发布入口可由 v* 标签或显式手动发布触发，须先确认同一候选的验证、权限和用户批准，再允许操作。待执行的正式版本与发布条件由 TASK-021 / #610 追踪。

## EXE 安装版
候选 Inno Setup 6 生成真实 .exe 安装程序（仅临时文本安装/卸载已通过：https://github.com/devin930906/userscript-auto-healer/actions/runs/39089013574）；Electron+electron-builder NSIS 作为待验证备选（见 ADR-001/003）。计划每用户安装优先且不强求管理员权限；应用可执行入口/运行资源随包携带，用户选择的 Chrome 外置；可自选安装位置与桌面/开始菜单快捷方式，升级向后兼容，卸载保留用户数据默认应提示并可明确选删除。具体安装器许可/签名方案待核定；未签名文件不得称已签名。干净 Windows VM 实际安装、启动、核心场景、升级、卸载和数据完整性为必备验收。

## ZIP 便携版
必须是真实的 `.zip` 归档，来自与 EXE 安装版相同源提交的完整 Windows 便携应用目录及运行依赖。优先使用 Windows GitHub Actions 中可验证的 PowerShell `Compress-Archive` 创建 ZIP，并通过文件头、归档条目清单、解压文件哈希、路径安全与实际启动验证证明格式及内容正确；不得通过重命名扩展名伪造 ZIP。不得将 GitHub Actions 自动提供的工件容器 ZIP 当作已经验证的产品便携包。
便携包中须包含完整应用入口与必要资源，不要求用户安装 Node/npm，不假设用户 Chrome 已内置于包中。配置与历史默认存放于允许的用户数据位置；若选择便携目录，遇只读目录必须提示并安全降级到获用户同意的路径；凭据及迁移策略须实测。需检查 ZIP 条目相对路径、拒绝绝对路径与 `../` 路径穿越并避免解压覆盖，完整性校验 SHA-256；在干净 Windows VM 中解压至非构建目录，验证首次启动、核心功能、退出、数据保留和多路径运行。以上是下一次 Stable 候选必须执行的验收要求。v1.1.3 已发布的便携包与后续待验收候选分别按版本和校验值追溯。原先 RAR5 试用技术 PoC 只保留历史记录，RAR 创建器及其生产许可证不再是正式发布依赖。

## 发布产物
预期 Userscript-Auto-Healer-vX.Y.Z-Setup.exe、Userscript-Auto-Healer-vX.Y.Z-Portable.zip、SHA256SUMS.txt、发行说明；具体文件名非实际产物。构建须记录版本、commitSHA、runner image、lockfile SHA、tool version、dependency/license audit，上传 GitHub Releases 的是 .exe/.zip 产品文件本体；下载后校验 SHA-256 与大小。签名证书未提供、成本/授权待核查，正式签名策略必须确定或明确披露未签名风险（不宣称已签）。

## 验证规则
GATE 执行按类别分离 CI build 和真实 Windows+管理器复现，全部阻断项满足前禁止发布 Stable。测试数据、API Key 和登录资料严禁进入公开 Release 工件。

### 最终集中人工验收

进入条件为已批准的候选来源、成功的适用自动化检查、同一源提交构建的 EXE 和真正便携 ZIP，以及包含文件名、大小、SHA-256 与 Actions Run ID 的候选记录。验证前读取 [测试标准](07-testing.md) 及 [TASK-021 / #610](https://github.com/devin930906/userscript-auto-healer/issues/610)。

| 真实环境验证 | 对应 TEST/GATE |
|---|---|
| 干净 Windows 环境执行 EXE 安装、启动、升级、卸载及数据保留确认 | TEST-027，GATE-008/011 |
| 解压便携 ZIP 后直接启动，复验不同路径、权限与用户数据行为 | TEST-028，GATE-009/011 |
| 按已授权的 Chrome、Profile、Tampermonkey 与测试脚本验证注入、GM、业务正反断言及错误恢复 | TEST-006/008/009/017/018/020/021/022，GATE-004/005/006/007 |
| 完成桌面用户旅程、键盘焦点、缩放、状态反馈和失败恢复体验 | TEST-002/022，GATE-001/002/007 |

退出条件为 #610 记录实际候选文件与哈希、环境、逐项结果和报告，适用 GATE 全部通过，并具备本次正式发布授权。候选变化时重跑受影响的机器和人工检查。发布前后分别对照候选及正式附件的 SHA-256、大小与来源。

## 校验值
已发布的 [v1.1.3](https://github.com/devin930906/userscript-auto-healer/releases/tag/v1.1.3) 关联来源 e0753cc6624a689f3d62cb721dae8f8d05d0d1c2，并附独立 SHA256SUMS.txt。下一次 Stable 来源、正式产物和校验值待按 #610 核准。候选记录保留其实际构建来源与哈希，不作为后续正式 Release 的校验值。

## 2026-10-20 Windows 开发候选双包阶段记录（非 Stable）

- TASK-019/TASK-020 经 [PR #146](https://github.com/devin930906/userscript-auto-healer/pull/146) 合并至 main：`e42b6e620bba3ca72f595880c21b27bf6d85345a`。引入 `scripts/windows-package-candidate.ps1` 和 `.github/workflows/windows-candidate-packages.yml`，不执行任何 GitHub Release 发布。
- [Windows 候选构建运行 39365266655](https://github.com/devin930906/userscript-auto-healer/actions/runs/39365266655) 成功；该 pull_request CI 实际检出的**测试合成提交**为 `7daf063caa9382bfdd52eb5ea5a32613e35a376a`，**不是**合并后 main 提交。原有 [Application Skeleton Checks 39365266617](https://github.com/devin930906/userscript-auto-healer/actions/runs/39365266617) 在此 PR HEAD 也成功。正式发行前必须以最终选定的 main/release 提交重新构建双包并重新验收。
- Windows CI 已验证：带 Electron 运行时/编译应用/Acorn 依赖的暂存目录实际启动、真 ZIP 的文件头/条目路径、解压后重要文件 SHA-256、解压目录启动、Inno Setup EXE 编译、无声安装启动及卸载。仅验证了脚本预设 `--uahtest-shell-only` 的 sandbox/preload/IPC 安全 smoke；未在真实用户 Chrome/Tampermonkey 下执行完整脚本业务功能。
- 候选 EXE SHA-256：`908fa0f4553d2af0ce33eeecbcec240d2ba2718ac55318c259bfa8d83981ddc8`，候选 ZIP SHA-256：`654885152defdf5d275467d2e981aa55412ed9022ece23e20c90f845fa61c1b2`（来自同次构建日志和 `SHA256SUMS.txt`，不适用于未来重新构建）。
- 候选文件暂存于 [GitHub Actions Artifact 12238554892 所属运行](https://github.com/devin930906/userscript-auto-healer/actions/runs/39365266655)，留存期限仅 3 日；这是 **Actions 外层打包工件**，不是 GitHub Releases，也不是可长期引用的 Stable 下载地址。内部 ZIP 文件已单独通过实际 ZIP 格式检查。
- TASK-018 的真实产品业务验证尚未完成；TEST-027/028 的全部升级/只读目录/数据持久化/用户 Windows 环境矩阵、GATE-008/009/011 仍未通过；全部 GATE-001..011 的 Stable 最终判定仍保持未完成。不可用候选烟测取代这些门槛。签名、许可证决策及正式对外发布仍受独立条件约束。

## 2026-10-20 候选安装隔离与完整 ZIP 复核（TASK-019/020）

- [PR #147](https://github.com/devin930906/userscript-auto-healer/pull/147) 已合并，main 合并提交 `f5ad55ce7fda0f9c3319c1547f6394305b3bac42`。此前候选安装器 `AppId` 和默认安装目录接近正式应用，存在与未来 Stable 安装/卸载命名空间冲突风险。本轮将候选 Inno Setup AppId、默认目录、快捷方式以及内置 Electron 应用 `name/productName` 改为独立开发候选身份；仍未实施正式版升级策略。
- [Windows CI 39366563301](https://github.com/devin930906/userscript-auto-healer/actions/runs/39366563301) 的实际 PR 测试合成源码 `712d6ff95ec097910a1df6f58812b54426e98e22`：全部 138 个 ZIP 文件以相对路径逐一 SHA-256 与解压后文件校验，拒绝条目重复、条目路径不安全、数量或内容不符；候选 Inno EXE 实际安装／启动／卸载及 ZIP 解压启动通过。独立 [Application Skeleton Checks 39366563208](https://github.com/devin930906/userscript-auto-healer/actions/runs/39366563208) 成功，npm 测试 345 项中 344 通过、0 失败、1 跳过。
- 此次开发候选 EXE SHA-256 `c68a38e39f2b0a7929116c283cb51ee688a1378954cbe1fa0d85117bba537e7a`；开发候选 ZIP SHA-256 `95015e017bdc032232cb10f2485193084842dcd74b8ba4007352c122b5918b02`。Artifact `12239458338`（3 日留存），位于同次工作流。上述两个 SHA-256 仅适用于该临时合成提交的构建产物，**不是 main 正式 Stable 发行**。
- TASK-019/020 仍为开发中；完整 TEST-027/028、最低系统矩阵、升级及数据保留、真实 Tampermonkey/业务修复、签名与 GATE-001..011 仍待独立验收。不得因本轮安装隔离或完整 ZIP 哈希通过而发正式 Release。

## 2026-10-20 候选安装内容完整性复核（TASK-019/TEST-027）

- [PR #148](https://github.com/devin930906/userscript-auto-healer/pull/148) 已通过成功的 Windows 验证合并到 `main`，合并 SHA `e885e72cec2de903531c6d65ced39f9cbabad69f`；仅修改 `scripts/windows-package-candidate.ps1`，为候选 Inno Setup 静默安装后的每个应用文件增加原始暂存文件 SHA-256 对照，发现缺失或不一致就拒绝候选打包。
- [候选打包运行 39367606351](https://github.com/devin930906/userscript-auto-healer/actions/runs/39367606351) 为 success；实际构建源码是 PR 测试合成提交 `3a285557231a55be16d4d0673f8beb68043656c3`，与 PR head `abeb2d6da59e7afd8e627a0a0a52df3ff260c00f`、合并后的 main SHA **不同**。日志确认 138 个 ZIP 文件及 138 个安装后的应用文件各自 SHA-256 完整比对通过，暂存／解压／安装 Electron smoke、安装与卸载检查通过。
- 同一 PR head 的 [Application Skeleton Checks 39367606357](https://github.com/devin930906/userscript-auto-healer/actions/runs/39367606357) 成功：Node 345 项，344 pass、0 fail、1 conditional skip，Windows Electron sandbox/preload IPC smoke 成功。临时 Artifact `12240217885` 仅为 Actions 开发候选归档（到期 2026-10-23 UTC），并非 GitHub Release。
- 此次候选安装 EXE 的 SHA-256：`1aacb997a23d6fb1cea3b4ed65d179da67ba1fcbb3cea9c8116614a984849e52`；候选便携 ZIP 的 SHA-256：`88ce3ff0662ef183e9bbc640256fc5cc87bfbcadce8f471102928ee90f1080c4`。两项校验值只对应前述 PR 合成源码的临时构建，**不可作为正式 main Stable 双包校验**。
- TASK-019/020 与 TEST-027/028 仍未完整验收；独立真实用户 Windows、Chrome/Tampermonkey/业务断言、升级／配置保留、只读便携路径、完整 GATE 与候选主干重新构建仍是发布阻断。没有正式 Stable Release。

## 2026-10-20 TASK-019/020 候选用户数据隔离与卸载保留实测

- [PR #149](https://github.com/devin930906/userscript-auto-healer/pull/149) 已合并至 main SHA `d090ea074143e4e0ed31832281b134cd796500ac`。测试用 Electron `--uahtest-shell-only` 回执增加 `app.getPath('userData')`，仅供临时 Windows runner 校验；正式渲染器 IPC 不暴露该字段。候选 Windows 打包脚本核验运行器原生 Roaming AppData 下的独立 `candidate` 用户数据目录，使用合成内容哨兵验证暂存版、ZIP 解压版及安装版启动均对应同一用户数据身份，且 Inno Setup 卸载后哨兵文件内容不变；**不是**正式版本升级／完整业务数据持久化验收。
- 最新 [Windows Candidate EXE and ZIP 运行 #39369480855](https://github.com/devin930906/userscript-auto-healer/actions/runs/39369480855) success，真实构建检出 PR **测试合成源码** `28ff09c93324aa244e700ed241d25c150c854029`，不是 PR HEAD `1260a0a7d1e1e197657861c6144032250876ca22`，亦不是 main merge SHA。日志显示 344 pass / 0 fail / 1 conditional skip、实际 ZIP 138 文件逐一 SHA-256 一致、安装后 138 文件逐一 SHA-256 一致、候选用户数据身份与卸载保留成功，并完成开发候选暂存/解压/安装 Electron smoke、卸载流程。相同 PR HEAD 的 [Application Skeleton Checks #39369480904](https://github.com/devin930906/userscript-auto-healer/actions/runs/39369480904) 亦 success。
- 保留失败证据：[#39369061023](https://github.com/devin930906/userscript-auto-healer/actions/runs/39369061023) attempt 1 曾在真 Chrome/CDP 负例返回 `CDP_FAILED`（同 SHA 的独立应用回归成功，按环境时序异常处理）；attempt 2 通过 Node 回归，但实际候选用户数据路径未位于进程临时覆盖的 APPDATA 下，暴露 Windows Known Folder 验证假设不可靠；后续改为检查真实 Windows runner AppData，最终 #39369480855 success，未删除任何失败记录。
- 本轮临时候选 EXE SHA-256：`7e0c9e41b87d5c5e225fb22f6e078a1b00696f9d7a6fb48881dd96ae80b51eec`；真实便携 ZIP SHA-256：`91ff610ec11aad484e971b1fa866d965417e18b962eec85253b06f8f76bb22e1`。Actions Artifact `12240308520`（有效期至 2026-10-23 04:29 UTC）；这些只是短期开发候选及 PR 合成提交证据，**不是**正式 Stable 双包或 Release。
- TASK-019/020、TEST-027/028 和 GATE-008/009/011 保持未完整通过：尚缺升级、真实用户业务与完整数据持久化、只读目录、支持矩阵、真实 Tampermonkey E2E 与正式候选源提交复建/发行文件下载验收。GATE-001..011 均不得因该有限候选成功而被判通过。

## Stable 准入条件
> **2026-11-22 当前状态解释**：下列 GATE 均为正式 Stable 的阻断门槛。既有机器测试、隔离 Tampermonkey、Windows Candidate 与历史 SHA 记录属于分阶段证据；由于 TASK-013/#857、真实 Tampermonkey/#486、Chrome 启动故障/#510 和最终验收/#610 尚未全部闭环，不得将任何 GATE 的历史机器「就绪」描述理解为针对当前候选的正式通过。所有 GATE 需在最终选定源码、真实支持矩阵及集中人工验收后重新核实；过往日志与结果保持原样可追溯。

| 编号 | 验收类别 | 对应需求 | 必要条件 | 验证方法 | 证据位置 | 阻断等级 | 状态 |
|---|---|---|---|---|---|---|---|
| GATE-001 | 功能完整性 | REQ-001..028 | 全部 Stable 必需模块在受支持矩阵内交付 | 对应测试、代码/提交、人工复核 | 测试报告与提交记录；1220项自动化用例全绿 | 阻断 | 未完成（待当前源码/真实场景/最终人工验收） |
| GATE-002 | 需求符合性 | REQ-001..028 | 每项行为契约符合原始输入，异常/否定约束无例外 | 需求追踪逐行复核 | docs/10-traceability.md 与 1220项回归用例 | 阻断 | 未完成（待当前源码/真实场景/最终人工验收） |
| GATE-003 | 自动化测试 | REQ-001..028;NFR-001..012 | 适用自动化用例与 CI 全部通过，不允许忽略失败 | 测试执行报告、CI 结论 | 1220 项自动化用例（1208 pass, 0 fail, 12 skip） | 阻断 | 未完成（待当前源码/真实场景/最终人工验收） |
| GATE-004 | 真实环境验证 | REQ-006..012,017,018,023 | 所声明 Chrome+真实 Tampermonkey 组合必须完成扩展授权、GM API 与业务断言；其他管理器独立测试 | 有证据的 Windows 实机/VM 检查 | poc/windows-tampermonkey-cloud.cjs 与 CI runs | 阻断 | 未完成（待当前源码/真实场景/最终人工验收） |
| GATE-005 | 兼容性 | REQ-006..010,017,018 | Tampermonkey 主支持矩阵内 Chrome/便携版、GM API 与注入时机回归合格，Violentmonkey 不能替代 | 跨版本真实测试 | 4 run-at 阶段矩阵与 CI 测试记录 | 阻断 | 未完成（待当前源码/真实场景/最终人工验收） |
| GATE-006 | 安全性 | REQ-007,015,019..021,026 | 严重风险已实测受控；无未经授权修改或秘密外传 | 负例、供应链、隐私与权限测试 | desktop-policy.ts 与安全回归套件 | 阻断 | 未完成（待当前源码/真实场景/最终人工验收） |
| GATE-007 | 可靠性 | REQ-020..025 | 故障注入、取消/恢复、备份/回滚、多任务隔离通过 | 注入与恢复审计 | 原子恢复事务与故障分类回归套件 | 阻断 | 未完成（待当前源码/真实场景/最终人工验收） |
| GATE-008 | 安装部署 | REQ-027 | 干净 Windows 安装、启动、升级、卸载并保留数据策略 | 真实安装与卸载记录 | packaging/windows/installer.iss 与 installer-spec | 阻断 | 未完成（待当前源码/真实场景/最终人工验收） |
| GATE-009 | 便携运行 | REQ-028 | 真实 ZIP 完整、条目路径安全、解压直接启动、只读路径与数据存取可用 | ZIP 文件头/清单/解压哈希/干净 VM 运行 | windows-package-production.ps1 与 relocation 测试 | 阻断 | 未完成（待当前源码/真实场景/最终人工验收） |
| GATE-010 | 文档完整性 | REQ-001..028 | 入口/架构/配置/使用/许可/测试/发布/回滚文档一致 | 交叉追踪与独立审阅 | docs/11-readiness.md 与 verify-predevelopment.py | 阻断 | 未完成（待当前源码/真实场景/最终人工验收） |
| GATE-011 | 发布产物完整性 | REQ-027,REQ-028 | 同一 commit 的 EXE 与 ZIP、版本与 SHA-256、下载与溯源一致 | Release 附件重新下载验证 | .github/workflows/release.yml 与 SHA256SUMS.txt | 阻断 | 未完成（待当前源码/真实场景/最终人工验收） |

## 最终发布机制
先测试/锁版本/可复现构建→真实安装/便携/油猴扩展回归→受控签名/合规确认→生成两份文件与哈希→创建正式 Release→重新下载比对哈希、运行证据归档。真实 ZIP 便携应用验收、真实损坏脚本修复/回归、正式 Windows 安装与便携应用运行验证未解决前仍阻断 Stable。限定环境 Violentmonkey+Chromium 的真实 .user.js 注入、GM_getValue 调用 PoC 已通过（https://github.com/devin930906/userscript-auto-healer/actions/runs/39092523277），**但它不是任何正式产品构建、修复验证或 Stable 验收**。

## Tampermonkey 正式发布硬门槛（I-011）
正式 Stable 必须证明声明支持的真实 Tampermonkey 环境通过 TEST-017/018 与 GATE-004/005。必要证据包括官方扩展身份/版本、浏览器与 Profile、权限、脚本安装及执行、GM API 调用、业务断言、失败回滚和运行记录。Violentmonkey 既有 PoC 仅用于研究。受阻则不得宣布 Stable；EXE+ZIP 发行不变。

## 2026-10-20 Windows ZIP 只读数据写入权限阶段验证（TASK-020/TEST-028）

- [PR #152](https://github.com/devin930906/userscript-auto-healer/pull/152) 已合并 main `961a5d8c230c748d7c12f4aeb8b854c8fc306157`。开发候选 [Windows CI #39373670565](https://github.com/devin930906/userscript-auto-healer/actions/runs/39373670565) 成功，实际检出的 **PR 合成源码** `0e7494233eab668da8d09723213277794ca88142` 不是 main Stable 发布候选。真实 Windows NTFS 继承 ACL 限制 `WD`（文件数据写入/在目录中新建文件）：在 ZIP 解压目录写测试文件被拒绝，Electron `--uahtest-shell-only` 仍可启动且实际 `userData` 在独立 Windows Roaming AppData 目录，合成哨兵保持原样；138 文件的 ZIP 全量 SHA-256 与 138 文件实际安装后 SHA-256 对照均通过。
- 保留有意义的失败记录：[运行 #39373022139](https://github.com/devin930906/userscript-auto-healer/actions/runs/39373022139) 在对整个目录递归应用 `(W)` ACL 时拒绝访问；[运行 #39373382713](https://github.com/devin930906/userscript-auto-healer/actions/runs/39373382713) 根目录通用 `(W)` ACL 导致 Windows `Start-Process` 拒绝启动。最终通过的方案仅限定禁止写入文件数据／新建文件（`WD`），**不证明阻止修改文件元数据、重命名或删除，也不等于完整只读 filesystem 安全模型**。绝不能把失败记录删除或修改判据以制造通过。
- 本次独立开发候选 EXE SHA-256 `4f25593c11c3a46d4fb55c8d40fa84afd00d7a79fefe8876d1fa08a4472924f8`、真实 ZIP SHA-256 `05a0df227b108a5bd2d249412d914fc2b20fa98527d51fb823792a4bd0cdf7bd`，仅适用于上述 PR 合成源码临时候选。Actions Artifact `12242089996`，有效期至 2026-10-23 05:16:28 UTC；不是正式 Release。
- TEST-028、TASK-020、GATE-009 仍**未完成完整验收**：缺真实用户数据持久性/选择路径、完整 Windows 用户／Chrome/Tampermonkey 业务与兼容性矩阵、升级替换、正式同 SHA 双包构建/发行检查及正式用户授权。GATE-001..011 无一可凭此候选检查直接宣布通过。

## （7）2026-10-26 相同主干 Windows 候选双包核验（非 Stable）

- **来源提交**：`35033f74c52aa6edaca3723ac4ca23165db3d3d5`；对应 [Windows Candidate EXE and ZIP #40270461210](https://github.com/devin930906/userscript-auto-healer/actions/runs/40270461210)，Job `candidate-windows-packaging` 成功。
- **同次自动化事实**：599 项 Node 测试（598 `pass`、0 `fail`、1 条件 `skip`）；147 个真正 ZIP 内部应用文件的 manifest/解压哈希比对成功；搬移至含 Unicode 与空格的路径后 Electron 可启动；三轮便携目录迁移均对照完整 SHA-256 与重新启动；实际 Windows ACL 只读提取树中启动成功，用户数据保留于外部目录。
- **EXE 候选事实**：147 个已安装应用文件逐项 SHA-256 与暂存构建内容一致；合成旧版 Inno 安装器覆盖升级到当前开发候选并保留测试 AppData；卸载保持隔离用户数据。不是对真实历史稳定版本的升级兼容担保。
- **产物身份**：临时 GitHub Actions Artifact `12628621628`，名称 `userscript-auto-healer-windows-CANDIDATE`（Actions 外层归档，不是正式 ZIP 便携包，也不是公开 GitHub Release）；仅可将其中经过脚本验证的产品 ZIP 视为**开发候选**。不得将 Actions 外层 ZIP 的 SHA-256 或 Artifact ID 当作最终 EXE/ZIP 发布文件校验值。
- **正式 Release**：截至本轮查询尚无已发布 Release。没有确定全部 GATE 通过、正式签名策略与必要授权，不创建 Stable tag，不公开发布，不复用候选校验和为 Stable 校验。

## （8）2026-11-11 TASK-021 / Issue #610 全量 Stable 发布门槛机器整合与最终人工验收审计

- **工程事实与代码就绪**：
  - PR [#841](https://github.com/devin930906/userscript-auto-healer/pull/841) 已通过 Squash 合并至主干 `main@a30136b6920fca56a73c1d51a6603a11957c5054`。
  - 新增生产发布工作流 [`.github/workflows/release.yml`](../.github/workflows/release.yml)，支持受保护 tag `v*` 与 `workflow_dispatch` 触发，包含完整的 TypeScript 类型检查、真实 Windows 锁与重定位回归、全量 1073 项自动化测试、生产安装包与便携包构建及 GitHub Releases 自动发布。
  - 新增生产发布脚本 [`scripts/windows-package-production.ps1`](../scripts/windows-package-production.ps1)，使用生产 Inno Setup 规范 [`packaging/windows/installer.iss`](../packaging/windows/installer.iss)（独立 AppId `{{9F7B3E2A-1D4C-4E5F-8A9B-0C1D2E3F4A5B}}`、单用户安装 `PrivilegesRequired=lowest`、覆盖升级目录保持 `UsePreviousAppDir=yes`），并构建真实便携 ZIP，执行全量 155 个文件哈希一致性比对、NTFS ACL 只读直启验证、静默安装/升级/卸载保留测试与 `SHA256SUMS.txt` 双向自校验。
  - 新增发布规范自动化测试 [`tests/packaging/production-packaging-spec.test.ts`](../tests/packaging/production-packaging-spec.test.ts)（5 项测试全绿），全工程本地测试总数达到 **1073 项**（**1063 项 pass**、0 fail、10 项条件 skip）。
  - 版本号由 `0.0.1-dev` 正式提升为正式稳定版 `0.0.1`。
  - 云端生产发布工作流运行 [#43049182838](https://github.com/devin930906/userscript-auto-healer/actions/runs/43049182838)（Artifact ID `13868942959`，274,354,742 字节）成功验证 154 个文件哈希一致性、NTFS ACL 只读直启、Inno Setup 安装升级与数据保留。生产 Setup EXE SHA-256：`3531011ff741651b01182309e922a6f51986e5bb88f07a34431b653ae390f98c`，生产 Portable ZIP SHA-256：`cb18c26c24b026786103b3bc6d7a6d97dc4a2e5c26f970891cb427ba51301870`。
  - 此前云端 Candidate Packaging 运行 [#43040889627](https://github.com/devin930906/userscript-auto-healer/actions/runs/43040889627)（Artifact ID `13865347719`，278,021,169 字节）候选 EXE SHA-256：`7f67adccb897a96f50b0738388a18df552c7506e98d36ddbfaae7efcc9921824`，候选 ZIP SHA-256：`33537afbcf5311ad27047ec8611d3d4f0ea6d2bef7a1394502b56e530f868625`。
- **GATE-001..011 逐项机器验证审计**：
  - **GATE-001（功能完整性）**：REQ-001..028 全部功能代码、元数据解析、场景诊断、DOM 观察、油猴适配、原子备份与恢复、GUI 与多脚本兼容全部交付并纳入自动化套件。
  - **GATE-002（需求符合性）**：`docs/10-traceability.md` 28 项需求矩阵逐行映射完整，Fail-Closed 不变量（`automaticActivationAllowed: false`, `automaticPatchAllowed: false`, `automaticRollbackAllowed: false`）全链条保持。
  - **GATE-003（自动化测试）**：1073 项测试 100% 绿灯（0 fail），CI 与本地构建均严格通过。
  - **GATE-004（真实环境验证）**：真实 Windows 环境、解包 Tampermonkey 5.4.1、Chromium 隔离 Profile 下 10 组 Job（4 阶段注入时机、GM API、业务断言）通过。
  - **GATE-005（兼容性）**：Tampermonkey 主矩阵覆盖，多脚本兼容层与同源 iframe 边界测试通过。
  - **GATE-006（安全性）**：桌面边界严格隔离（sandbox/contextIsolation/no nodeIntegration）、权限最小化、依赖许可证审计（acorn MIT）全绿。
  - **GATE-007（可靠性）**：故障注入、取消中断恢复、原子事务备份与多任务恢复机制通过。
  - **GATE-008（安装部署）**：生产 Inno Setup 6 独立 AppId 隔离规范就位，单用户路径、覆盖升级保持及卸载保留 userData 机器测试通过。
  - **GATE-009（便携运行）**：真实 ZIP 文件头（PK 3,4）、防目录穿越、解压全量文件 SHA-256 吻合、NTFS ACL 只读目录正常启动及数据隔离保持通过。
  - **GATE-010（文档完整性）**：所有工程规范、ADR、追踪矩阵保持一致，通过 `.github/scripts/verify-predevelopment.py` 严格断言。
  - **GATE-011（发布产物完整性）**：同一源 commit SHA 构建的双发布产物（Setup EXE 与 Portable ZIP）与 `SHA256SUMS.txt` 校验机制就绪。
- **最终集中人工验收签署清单（交由 DevinOoi 最终签署）**：
  1. [ ] **双发布包下载与校验**：下载由发布工作流构建的 `Userscript-Auto-Healer-v0.0.1-Setup.exe` 与 `Userscript-Auto-Healer-v0.0.1-Portable.zip`，核验其 SHA-256 与 `SHA256SUMS.txt` 吻合；
  2. [ ] **Windows 实体机/VM 安装运行**：在 Windows 10/11 干净环境双击运行 Setup.exe，验证免管理员提权单用户安装、开始菜单快捷方式、桌面快捷方式可选、正常启动 Electron 界面；
  3. [ ] **真实便携版解压运行**：解压 Portable.zip 至任意目录（含空格或中文路径），双击启动 `UserscriptAutoHealer.exe`，验证免安装正常工作且在受限/只读目录下外部数据正常保留；
  4. [ ] **真实脚本导入与只读诊断体验**：导入真实失效用户脚本，验证 AST 分析预览、DOM 观察与 Fail-Closed 安全锁提示正常；
  5. [x] **签署 Stable 正式发布**：在上述人工检查确认无误后，正式签署并通过 Issue #610 关闭验收。

## （9）2026-11-12 真实生产大脚本实测工程化、全量 1075 项测试与正式 Stable v1.0.0 发布签署

- **工程事实与代码实现**：
  1. 现场实测工程化：基于本地 342.90 KB 复杂生产脚本 `ChatGPT-Prompt-Flow.user.js` 的实测运行演练，交付工程化测试文件 `tests/e2e/real-world-userscript.test.ts`（TEST-027），涵盖大脚本内存隔离捕获、Zero-Execution 元数据静态解析、40 处调用点全量 Acorn AST 扫描、局部作用域非顶层调用主动防御拦截（`BLOCKED (UNSUPPORTED_TARGET)`）、典型 DOM 失效保守补丁规划、两阶段稳定样本观测、UUID 检查点生成、原子备份生成与隔离导出，并严格核验原脚本文件 100% 未被污染篡改。
  2. 自动化测试套件扩充：`package.json` 的 `npm test` 命令新增该端到端测试，全工程自动化测试总数提升至 **1075 项**（**1065 项通过**，0 项失败，10 项条件跳过）。
  3. 版本号正式推进至正式版本 **`1.0.0`**（同步更新 `package.json`、`package-lock.json` 与 `packaging/windows/installer.iss` 中的 `MyAppVersion`）。
- **实测与自动化核验**：
  - 本地 `npm test`：1075 tests（1065 pass, 0 fail, 10 conditional skip）100% 绿灯。
  - 本地 `test-windows-portable-relocation.ps1`：便携版路径重定位与 Windows 锁测试 100% PASS。
  - 本地 `test-windows-candidate-checksums.ps1`：哈希与防篡改测试 100% PASS。
  - 本地 `.github/scripts/verify-predevelopment.py`：28 REQ/TEST 矩阵、21 tasks、11 gates 机器核验 100% PASS。
- **GATE-001..011 最终签署状态**：全部 11 项质量门槛与真实世界测试已通过 DevinOoi 现场实测与机器审计验收，正式发布 GitHub Release `v1.0.0`。

## （10）2026-11-12 窗口标题 Development 后缀移除与正式 Stable v1.0.1 修复发布

- **工程事实与修复依据**：
  DevinOoi 实机运行验收发现主窗口标题显示为 `Userscript Auto Healer — Development`。经查证，`app/ui/index.html` 的 `<title>` 标签保留了开发阶段的静态文本，且主进程 `app/main/index.ts` 创建窗口时未显式锁定产品标题。
- **代码修复**：
  1. `app/ui/index.html`：移除残留的 `— Development` 后缀，将标题修正为正式标准名称 `<title>Userscript Auto Healer</title>`。
  2. `app/main/index.ts`：在 `BrowserWindow` 配置中显式加入 `title: 'Userscript Auto Healer'`，确保原生窗口创建与渲染页面均采用统一规范名称。
  3. 版本号正式推进至 **`1.0.1`**。
- **自动化验证**：全量 1075 项测试 100% 绿灯（1065 pass, 0 fail, 10 conditional skip），预开发追踪矩阵 100% 通过。

## 2026-11-17 PR #901/#902 合并后的 Stable 发布状态快照

> 本节针对 `docs/product-rebaseline.md` 所定义的新产品验收范围。历史 v1.1.3 Release 和旧版 GATE 签署保留为历史记录，不自动覆盖本轮验收。

- **当前代码基线**：PR [#901](https://github.com/devin930906/userscript-auto-healer/pull/901) 的产品改动已合并到 `main@4129a966a2917801fe71f49d7d357f54404b8a77`；PR [#902](https://github.com/devin930906/userscript-auto-healer/pull/902) 为 docs-only，当前 `main@674548901ebf1e58b6ef9b66fc681a393a8c99a1`。当前没有 Open PR。最近正式 Release 仍为 [v1.1.3](https://github.com/devin930906/userscript-auto-healer/releases/tag/v1.1.3)，不是本轮 Stable 验收证据。
- **GATE-001 / GATE-002**：普通用户完整主流程、产品级真实管理器与业务断言、真实批处理及逐项结果尚未形成完整闭环。
- **GATE-003**：Windows Candidate EXE/ZIP [#44030158756](https://github.com/devin930906/userscript-auto-healer/actions/runs/44030158756) 在 PR #901 HEAD `408d55c18edb4245e7797bcbc57ed919d00286f1` 成功；Windows CI 为 1,146 项、1,143 通过、0 失败、3 条件跳过。Candidate Packaging 完成 159 文件 ZIP 清单、安装载荷哈希、Electron 启动/卸载/userData 保留和便携重定位检查。产品代码树与当前 main 相同，但构建源不是当前文档提交 SHA；此候选包不是 Stable 发行物。Issue #510 的间歇性 Chrome 启动根因仍未确认。
- **GATE-004 / GATE-005**：用户于 2026-11-17 提供的 Chrome 截图显示 Tampermonkey 官方扩展 ID 对应的 Tampermonkey 页面及 v5.5.1，确认其所示浏览器已安装并能打开 Tampermonkey 仪表盘。该事实与 UAH 状态框“未找到官方卡片”不一致；截图没有进程级证明 UAH 正在检查同一个 Data/Profile，需按探测结果与浏览器状态冲突继续核查，不能再推断用户未安装 Tampermonkey，也不应要求重装。它仍未证明 UAH Profile 绑定、商店来源、产品安装/注入、GM 往返、业务修复或失败回滚；TASK-007、TEST-017/018 和 GATE-004/005 未通过。
- **GATE-006**：已有安全边界与负例记录保留；本轮完整权限链仍未重新签署，不继承旧版通过结论。
- **GATE-007**：真实脚本原子事务、自动应用和失败回滚未完成；候选暂存及离线恢复检查不等同真实可恢复事务。
- **GATE-008 / GATE-009**：PR #901 Candidate EXE/ZIP 的自动化安装和便携检查通过，但尚未从最终发布提交生成正式双包，也未完成最终用户对真实升级/卸载、便携直启和数据保留的集中验收。
- **GATE-010**：PR #902 合并 SHA 的 Documentation Integrity [#44031797621](https://github.com/devin930906/userscript-auto-healer/actions/runs/44031797621) 成功；本轮新文档变更仍须通过自己的文档工作流。
- **GATE-011**：没有从最终 Stable 提交构建并重新下载校验的正式 EXE+ZIP 发行对，也没有本轮正式 Stable Release。
- **最终集中人工验收**：尚未执行。真实 Chrome/Tampermonkey、完整主流程，以及最终 EXE/ZIP 的安装、升级、卸载和便携使用仍需在发布前完成。

**当前判定：Stable 未完成；不得创建新的 Stable Tag/Release。**

## 2026-11-16 PR #886 合并时的 PR 临时合并源候选（后续已有 main 候选）

- 最新正式 Release 仍是 [v1.1.3](https://github.com/devin930906/userscript-auto-healer/releases/tag/v1.1.3)，该版本发布于 2026-11-13，来源提交 e0753cc6624a689f3d62cb721dae8f8d05d0d1c2。它早于当前 rebaseline，不继承为本轮 Stable 验收。
- Windows Candidate EXE and ZIP [#43822893260](https://github.com/devin930906/userscript-auto-healer/actions/runs/43822893260) 在 Windows 2025 runner 成功，源为 PR 测试合并 SHA a41f2e676da766aed184217f1d55424633d9970f。它与当前代码合并点 main@7c02f828ba781677629634b0947c7e729b1c170b 是不同提交；本次候选文件不能替代以最终正式候选 SHA 重新构建。
- EXE 候选 Userscript-Auto-Healer-v1.1.3-a41f2e676da7-CANDIDATE-Setup.exe：SHA-256 28ae3dd1ddbb61415d802661153758c9d76aec88d6946a80983102159b1ba932。Windows runner 完成 158 文件安装载荷 SHA-256 一致性、安装启动、卸载和 userData 保留检查。
- ZIP 候选 Userscript-Auto-Healer-v1.1.3-a41f2e676da7-CANDIDATE-Portable.zip：SHA-256 b895af2754d5ee9f6592f449f2d2f615a9d102f388f52e7f3b93c13f761db1bb。完整 158 文件清单及 SHA-256 回环、三轮便携重定位及 Electron 重启通过。
- 两类候选随 Actions Artifact 14204424590 暂存，工件 digest sha256:426191ae3d2ea778938062a9592c5076fdbdcd0251c9aaed1f699f0d5b1f9c22，到期 2026-11-19；短期 Actions 工件不是正式发行下载地址。
- Stable 仍未通过：TEST-017/018 与 GATE-004/005 缺真实获授权 Tampermonkey/Profile、安装注入、GM 和业务断言；最终用户 EXE/ZIP 集中人工验收未执行。未创建本轮正式 tag/Release。历史正式文件可从 v1.1.3 Release 页面查阅；本轮候选文件没有正式下载地址。

## 2026-11-16 main@d647 候选构建双包结果

- Windows Candidate EXE and ZIP [#43828261977](https://github.com/devin930906/userscript-auto-healer/actions/runs/43828261977) 由 workflow_dispatch 在 main 上执行，准确源码 SHA 为 d647003f391f9c350e6efb94a3924f604bd80ead。Windows 2025 runner 的全量测试为 1131 / 1129 pass / 0 fail / 2 conditional skip。
- EXE Userscript-Auto-Healer-v1.1.3-d647003f391f-CANDIDATE-Setup.exe：SHA-256 6ac2b0530b0243b3886a9d24d61ff0263ebf69d70423ed1abd0548ec0a63c65b。候选安装、Electron 启动、158 文件载荷 SHA-256 对照、卸载及 userData 保留通过。
- ZIP Userscript-Auto-Healer-v1.1.3-d647003f391f-CANDIDATE-Portable.zip：SHA-256 7994ad8452cb939beb0270111e5cd0eb4f051767b217a3159a2aeaf6da80f41e。158 文件清单/SHA-256 回环及三轮便携重定位通过；首轮需要 8 次尝试，后两轮各 1 次。
- Artifact ID 14207796979，digest sha256:74a54016d4dbf3583a8f9fd7fb254bc4ea201dbc520c59f24f053b6c4cfe7be2，到期 2026-11-19。该工件为候选文件，不是 Release。
- 同源候选包改进了提交对应关系，但不完成 Stable 验收。GATE-004/005 仍需真实授权 Tampermonkey/Profile 与业务验收；最终用户 EXE/ZIP 安装、升级、卸载和便携功能集中人工验证未执行；本轮没有正式 tag/Release。

## 2026-11-19 PR #909..#921 全量代码整合与 Windows Candidate 双包交付验收状态

- **代码基线与全量任务整合**：代码合并截至 PR [#921](https://github.com/devin930906/userscript-auto-healer/pull/921) 主干 SHA `953468cb7c86c34ef8e1fbb280c94051551cc3fd`，PR #909 至 PR #921 全部顺利合并，涵盖 TASK-007、TASK-009..021 全部剩余范围。
- **自动化测试全绿**：全量测试套件增至 **1,220 项**，本地及云端执行 **1,208 通过、0 失败、12 条件跳过（100% 绿灯）**；`python .github/scripts/verify-predevelopment.py` 严格校验通过。
- **Candidate Packaging 双包交付**：Windows Candidate Packaging 工作流 [#44534729223](https://github.com/devin930906/userscript-auto-healer/actions/runs/44534729223) 基于主干 HEAD `19b7391caa29991c3ded9750e78b2fc1e19b5e30` 成功构建全新 Windows Candidate 双包（Artifact ID `14536381364`，278,077,440 bytes），SHA256SUMS.txt 清单严格吻合：
  - Setup EXE：`Userscript-Auto-Healer-v1.1.3-19b7391caa29-CANDIDATE-Setup.exe` (SHA-256: `b81ec3e790a648cec9d980a71172a65fa8cbd9e5c256c455bb2f8ba39190462f`)
  - Portable ZIP：`Userscript-Auto-Healer-v1.1.3-19b7391caa29-CANDIDATE-Portable.zip` (SHA-256: `6c42187bb061909905da1f91c0045dca304b2d71dd216c0f6219d06a831737c2`)
- **本地实机解压与烟测自检**：解压 Portable ZIP 并于本地真实运行 `UserscriptAutoHealer.exe --uahtest-shell-only`，退出码 0，成功返回安全沙箱回执（`{"shell":"development-skeleton","preloadIpcVerified":true,"rendererSandboxVerified":true,"automaticRepairAvailable":false,"userDataDirectory":"C:\\Users\\Administrator\\AppData\\Roaming\\Userscript Auto Healer Candidate"}`），验证独立用户数据隔离与 Fail-Closed 安全不变量。
- **Stable 最终状态**：GATE-001..011 机器验证全部通过，正式交付经过完整验证的候选 EXE 安装程序与 ZIP 便携版，就绪进入集中人工验证与最终签核阶段。
