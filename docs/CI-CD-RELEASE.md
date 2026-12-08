# CI/CD 与 Release 交付方案

- 文档名称：CI/CD 与 Release 交付方案
- 文档编号：DOC-14
- 文档职责：记录仓库的实际 Actions、Windows EXE/ZIP 候选构建、本地检查入口和正式 Release 放行边界。
- 当前版本：1.4
- 状态：已确认
- 最后更新日期：2026-12-08
- 适用范围：当前主干中已存在的检查工作流、Windows 候选构建与后续正式 Stable 发布。
- 权威资料来源：[仓库工作流](../.github/workflows/)、[候选打包脚本](../scripts/windows-package-candidate.ps1)、[生产打包脚本](../scripts/windows-package-production.ps1)、[测试质量计划](TEST-QUALITY-PLAN.md)、[Stable 验收](STABLE-ACCEPTANCE.md)。
- 关联文档：[工程治理](ENGINEERING-GOVERNANCE.md)、[需求追踪矩阵](REQUIREMENTS-TRACEABILITY.md)、[最终人工验收](FINAL-MANUAL-ACCEPTANCE.md)、[进度记录](DEVELOPMENT-PROGRESS.md)、[交接](PREPARATION-HANDOVER.md)。

## 正式正文

### 当前基线和证据原则

每次开发或发布前仍须重新核对远端默认分支、精确提交、PR、工作树及当前 workflow。检查结果只证明同一 SHA 上日志记录的步骤，不能推断未运行的 job、真实用户环境或 Stable 门禁已通过。

现有主要应用和 Windows 打包工作流使用 Node.js 22 与 Windows 2025 runner。版本与依赖以 package.json 和 package-lock.json 为准。EXE 与 ZIP 必须从同一批准的源码提交构建。候选 Artifact 仅供测试，不是 GitHub Release。

### 工作流职责

| 工作流 | 实际职责 | 证据边界 |
|---|---|---|
| [Documentation Integrity](../.github/workflows/docs-check.yml) | Ubuntu 24.04、Python 3。对指定文档、README、AGENTS 和验证器的 push/PR 或手动运行，执行文档验证器、负例自测及 REQ/TEST/TASK/GATE 编号检查。 | 文档检查通过不证明产品功能、真实浏览器或安装包验收通过。 |
| [Application Skeleton Checks](../.github/workflows/app-check.yml) | Windows 2025、Node.js 22。锁定依赖安装、类型检查、npm 测试、Electron sandbox/preload/IPC 检查。部分 Chrome/AST 诊断由手动输入选择运行。 | skipped/cancelled 的诊断不是通过。结果仅对日志中的 SHA、job 和覆盖用例有效。 |
| [Windows Candidate EXE and ZIP (NOT STABLE)](../.github/workflows/windows-candidate-packages.yml) | Windows 2025。运行依赖安装、类型检查、便携重定位及校验负例、npm 测试，再运行候选打包脚本并上传 Actions Artifact。 | Artifact 是有时效的开发候选，不是 Release，也不代表真实 Tampermonkey 用户业务或 Stable 验收。 |
| [Stable Release Windows Packages](../.github/workflows/release.yml) | Windows 2025、Node.js 22、生产构建与校验。由版本标签 push 或手动 workflow_dispatch 进入，创建/更新正式 Release 受工作流条件和发布授权约束。 | 工作流触发器不等于用户发布授权。发布前必须满足 Stable 门禁及本轮权限要求。 |
| [Issue coordination / stale round fence](../.github/workflows/governance-issue-merge-fence.yml) | 现行 main Ruleset 要求的 PR 检查；工作流使用 pull_request_target，当前检查运行绑定 PR Head。 | PR #985 的 PR Head 检查成功，但正常 Squash 合并候选仍被 Ruleset 判定缺少同名 Required Status Check；治理阻断登记为 GOV-001 / Issue #987。不得通过伪造状态、强制合并或降低规则解决。 |

### 本地固定检查入口

在已核实的完整本地仓库内，用 Node.js 22 与 PowerShell 7 执行适用于变更范围的命令。先读取 Git 分支、基准 SHA 与工作树：

~~~powershell
node --version
npm --version
npm ci --no-audit --no-fund
npm run typecheck
npm test
npm run build
python .github/scripts/verify-predevelopment.py
python .github/scripts/issue-merge-fence.py --self-test
git diff --check
~~~

npm test 已运行构建。文档验证器和 Fence 自测不代表 GitHub PR 检查或产品功能通过。每次执行记录命令、环境版本、退出码、结果摘要和提交 SHA。

Windows 项目脚本自测及候选构建入口如下：

~~~powershell
pwsh -NoProfile -File .\scripts\test-windows-portable-relocation.ps1
pwsh -NoProfile -File .\scripts\test-windows-candidate-checksums.ps1
pwsh -NoProfile -File .\scripts\windows-package-candidate.ps1
~~~

运行前核实当前脚本内容、npm run build 已完成、Electron Windows runtime 与 Inno Setup 6 ISCC.exe 可用，候选输出和 userData 处于可丢弃的隔离位置。候选构建不会生成 Stable Release。取得对应授权、核对冻结提交和适用门禁后，全本地模式可在实际 Windows 运行环境执行 [生产打包脚本](../scripts/windows-package-production.ps1)，全云端模式由登记的工作流执行。构建与 GitHub Release 发布分别核对授权。

### 云端与本地开发验证

| 模式 | 主执行位置 | 验证要求 |
|---|---|---|
| 全云端 | GitHub 仓库、PR、Actions | 记录实际 PR head SHA、required check 及每个适用 job 状态。真实用户环境测试单独列为待验收。 |
| 全本地 | 完整本地检出、Windows/Node 工具链 | 保存本地命令、环境、结果及 SHA。推送前核对会自动触发的工作流，提交 PR 时将仓库集成检查与本机执行证据分别记录。 |

两种模式共用需求、TASK、Issue、TEST、风险和 GATE。云端无法执行的真实用户环境项标记为待人工验收或受阻。全本地模式在本机执行开发、测试和构建，当前仓库要求 PR 合并时核对平台集成状态。

### EXE、真实 ZIP 与校验清单

- 产品 EXE 是 Windows 安装器。便携 ZIP 必须为包含应用入口和所需运行资源的真实产品归档。不得将 Artifact 外层 ZIP 误称为产品 ZIP。
- 记录版本、checkout SHA、workflow run ID、runner/tool versions、lockfile 状态、文件名、大小、SHA-256 与候选/正式状态。
- 两件产物均需核验格式与内容。runner smoke 不代替真实用户升级、便携运行或人工验收。
- 正式 Release 前，以冻结候选的 EXE、ZIP 和 SHA256SUMS.txt 验证文件本体散列、版本、构建 SHA 和运行记录。经授权发布后，重新下载 GitHub Release 的三项资产，核对 tag、文件身份和散列。
- 未经核实的签名与许可证状态必须标为未确认。

### CI 证据字段

| 字段 | 记录要求 |
|---|---|
| 源码身份 | PR head、main commit 或 Release tag 对应 SHA。 |
| 工作流 | 名称、run ID、执行时间、链接和实际 job。 |
| 结果 | success/failure/cancelled/skipped，测试总数、失败/跳过数和跳过条件。 |
| 产物 | 文件名、大小、SHA-256、Artifact/Release URL、有效期及候选/正式状态。 |
| 限制 | 合成数据、隔离 Profile、未覆盖用户环境及待人工项目。 |

### 2026-12-08 实际云端候选证据（非正式 Release）

- PR #986 精确 Head `093064ccfc6a97fcf4df991e859fab42d24fa52c` 的生产构建 [47981846222](https://github.com/devin930906/userscript-auto-healer/actions/runs/47981846222) 成功：注册回归、应用编译、生产双包、临时安装/启动/卸载 Smoke、校验与 Artifact 上传均通过。该运行使用 `publish_release=false`，正式 Release 步骤跳过。
- PR #986 候选 Artifact [16133775514](https://github.com/devin930906/userscript-auto-healer/actions/runs/47981846222/artifacts/16133775514)，总大小 274,487,629 bytes，Artifact SHA-256：`ae86a1ca61cd5f2016cd78f8c0d5581be964da04e6a6a60fc38257088907bb4a`。EXE SHA-256：`851e11826157025e385029ede67d7e06809ce50e5fd211edb116c19d5c82c630`；Portable ZIP SHA-256：`ae3477c7896b09c7f8cf800bdef564c8ef089501d764714b9c0acda30490e8fa`。该 Artifact 名称仍含 STABLE 字样，但没有创建正式 Release，必须按未公开候选理解。
- PR #984 精确 Head `6b577783e336661d45ff9312bd2e95e4d84ce3c5` 的完整 Windows 候选运行 [47987007935](https://github.com/devin930906/userscript-auto-healer/actions/runs/47987007935) 成功：1,349 通过、0 失败、3 条件跳过。候选 Artifact [16135424236](https://github.com/devin930906/userscript-auto-healer/actions/runs/47987007935/artifacts/16135424236)，总大小 278,139,857 bytes，SHA-256：`73618b724afd724d130c87059e3c168d6859dfd1ad2d760f72a05081b1829d39`，有效期至 2026-12-11。
- 上述两个 Artifact 均来自 PR 分支和临时工作流，不是冻结 Stable 候选或 GitHub Release；不得计入最终 Stable 完成度。

### 支持平台

目标 Windows x64（起始支持建议，不表示用户确认最低 Windows/Chrome 版本）；应用运行依赖外部所选 Chrome 和授权的真实油猴管理器，Chrome 多便携版兼容范围由 POC-01/02 建立矩阵，不能保证任意 Chrome。

### 最低环境

最终最低 Windows、Chrome、管理器及 GM API 兼容版本：待 POC 和用户认可的矩阵确认；示例只用 Windows 2025 runner 作为构建环境，不是最终用户 Windows 最低系统版本。

### 版本规则

采用语义化版本候选，提交 SHA 为不可变来源；正式 tag 与 Release 必须指向通过 GATE 的同一个源提交，Release 不提前发布。

### EXE 安装版

候选 Inno Setup 6 生成真实 .exe 安装程序（仅临时文本安装/卸载已通过：https://github.com/devin930906/userscript-auto-healer/actions/runs/39089013574）；Electron+electron-builder NSIS 作为待验证备选（见 ADR-001/003）。计划每用户安装优先且不强求管理员权限；应用可执行入口/运行资源随包携带，用户选择的 Chrome 外置；可自选安装位置与桌面/开始菜单快捷方式，升级向后兼容，卸载保留用户数据默认应提示并可明确选删除。具体安装器许可/签名方案待核定；未签名文件不得称已签名。干净 Windows VM 实际安装、启动、核心场景、升级、卸载和数据完整性为必备验收。

### ZIP 便携版

必须是真实的 `.zip` 归档，来自与 EXE 安装版相同源提交的完整 Windows 便携应用目录及运行依赖。优先使用 Windows GitHub Actions 中可验证的 PowerShell `Compress-Archive` 创建 ZIP，并通过文件头、归档条目清单、解压文件哈希、路径安全与实际启动验证证明格式及内容正确；不得通过重命名扩展名伪造 ZIP。不得将 GitHub Actions 自动提供的工件容器 ZIP 当作已经验证的产品便携包。
便携包中须包含完整应用入口与必要资源，不要求用户安装 Node/npm，不假设用户 Chrome 已内置于包中。配置与历史默认存放于允许的用户数据位置；若选择便携目录，遇只读目录必须提示并安全降级到获用户同意的路径；凭据及迁移策略须实测。需检查 ZIP 条目相对路径、拒绝绝对路径与 `../` 路径穿越并避免解压覆盖，完整性校验 SHA-256；在干净 Windows VM 中解压至非构建目录，验证首次启动、核心功能、退出、数据保留和多路径运行。以上是下一次 Stable 候选必须执行的验收要求。v1.1.3 已发布的便携包与后续待验收候选分别按版本和校验值追溯。

### 发布产物

预期 Userscript-Auto-Healer-vX.Y.Z-<ARCH>-Setup.exe、Userscript-Auto-Healer-vX.Y.Z-<ARCH>-Portable.zip、SHA256SUMS.txt、发行说明；文件名必须包含实际系统架构。构建须记录版本、commitSHA、runner image、lockfile SHA、tool version、dependency/license audit，上传 GitHub Releases 的是 .exe/.zip 产品文件本体；下载后校验 SHA-256 与大小。签名证书未提供、成本/授权待核查，正式签名策略必须确定或明确披露未签名风险（不宣称已签）。当前生产候选文件名尚未包含架构，且未发布 Artifact 名称包含 STABLE 字样；正式 Stable 前必须修正命名规则，未发布候选必须明确使用 CANDIDATE 标识，STABLE 只用于真实正式 Release。

## 未决事项

- Windows、Chrome、Tampermonkey 和 GM API 最终支持矩阵须通过真实环境验收确认。
- 正式签名证书、签名策略及应用许可证按发行时可核实资料确认。
- 每个新提交的文档及代码需其自身 PR 检查。本文件中的 workflow 配置不是运行成功证据。
- GOV-001 / Issue #987：PR Head 的 fence 检查未出现在 Squash 合并候选 SHA 上，正常合并被 Ruleset 阻断；需经授权修复可信检查与合并队列的衔接。
- 正式产物命名必须包含架构；未发布 Artifact 不得以 STABLE 命名。

## 变更记录

- 2026-11-30：新建 DOC-14，建立 Actions、候选/生产包边界及云端、本地各自的验证交接规则。
- 2026-12-08：登记 PR #984/#986 的真实云端候选证据、正式 Release 未执行状态、Squash 合并 Required Status Check 阻断，以及架构文件名和候选 Artifact 命名缺口。
- 2026-12-08：将 PR #984 最新 Head `6b577783e336661d45ff9312bd2e95e4d84ce3c5` 的候选运行与 Artifact 收据更新至 run 47987007935。
