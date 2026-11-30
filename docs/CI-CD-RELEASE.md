# CI/CD 与 Release 交付方案

- 文档名称：CI/CD 与 Release 交付方案
- 文档编号：DOC-14
- 文档职责：记录仓库的实际 Actions、Windows EXE/ZIP 候选构建、本地检查入口和正式 Release 放行边界。
- 当前版本：1.0
- 状态：待审查
- 最后更新日期：2026-11-30
- 适用范围：当前主干中已存在的检查工作流、Windows 候选构建与后续正式 Stable 发布。
- 权威资料来源：[仓库工作流](../.github/workflows/)、[候选打包脚本](../scripts/windows-package-candidate.ps1)、[生产打包脚本](../scripts/windows-package-production.ps1)、[测试质量计划](TEST-QUALITY-PLAN.md)、[Stable 验收](STABLE-ACCEPTANCE.md)。
- 关联文档：[工程治理](ENGINEERING-GOVERNANCE.md)、[需求追踪矩阵](REQUIREMENTS-TRACEABILITY.md)、[最终人工验收](FINAL-MANUAL-ACCEPTANCE.md)、[进度记录](DEVELOPMENT-PROGRESS.md)、[交接](PREPARATION-HANDOVER.md)。

## 正式正文

### 当前基线和证据原则

本次检查基线为 main@f292818ac78f8c8d61491c920ca9e5db30acdce5。每次开发或发布前仍须重新核对远端默认分支、精确提交、PR、工作树及当前 workflow。检查结果只证明同一 SHA 上日志记录的步骤，不能推断未运行的 job、真实用户环境或 Stable 门禁已通过。

现有主要应用和 Windows 打包工作流使用 Node.js 22 与 Windows 2025 runner。版本与依赖以 package.json 和 package-lock.json 为准。EXE 与 ZIP 必须从同一批准的源码提交构建。候选 Artifact 仅供测试，不是 GitHub Release。

### 工作流职责

| 工作流 | 实际职责 | 证据边界 |
|---|---|---|
| [Documentation Integrity](../.github/workflows/docs-check.yml) | Ubuntu 24.04、Python 3。对指定文档、README、AGENTS 和验证器的 push/PR 或手动运行，执行文档验证器、负例自测及 REQ/TEST/TASK/GATE 编号检查。 | 文档检查通过不证明产品功能、真实浏览器或安装包验收通过。 |
| [Application Skeleton Checks](../.github/workflows/app-check.yml) | Windows 2025、Node.js 22。锁定依赖安装、类型检查、npm 测试、Electron sandbox/preload/IPC 检查。部分 Chrome/AST 诊断由手动输入选择运行。 | skipped/cancelled 的诊断不是通过。结果仅对日志中的 SHA、job 和覆盖用例有效。 |
| [Windows Candidate EXE and ZIP (NOT STABLE)](../.github/workflows/windows-candidate-packages.yml) | Windows 2025。运行依赖安装、类型检查、便携重定位及校验负例、npm 测试，再运行候选打包脚本并上传 Actions Artifact。 | Artifact 是有时效的开发候选，不是 Release，也不代表真实 Tampermonkey 用户业务或 Stable 验收。 |
| [Stable Release Windows Packages](../.github/workflows/release.yml) | Windows 2025、Node.js 22、生产构建与校验。由版本标签 push 或手动 workflow_dispatch 进入，创建/更新正式 Release 受工作流条件和发布授权约束。 | 工作流触发器不等于用户发布授权。发布前必须满足 Stable 门禁及本轮权限要求。 |
| [Issue coordination / stale round fence](../.github/workflows/governance-issue-merge-fence.yml) | 现行 main 规则集要求的 PR 检查上下文，按 workflow 对 PR 基准和集成范围执行检查。 | 单项 required check 通过只满足该规则，不替代需求、完整回归或 Stable GATE。 |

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

运行前核实当前脚本内容、npm run build 已完成、Electron Windows runtime 与 Inno Setup 6 ISCC.exe 可用，候选输出和 userData 处于可丢弃的隔离位置。候选构建不会生成 Stable Release。生产打包脚本只在正式发布条件满足后通过指定工作流执行。

### 新版持续开发模式的验证交接

| 指令 | 主执行位置 | 验证要求 |
|---|---|---|
| 新版（8）全云端 | GitHub 仓库、PR、Actions | 记录实际 PR head SHA、required check 及每个适用 job 状态。真实用户环境测试单独列为待验收。 |
| 新版（13）全本地 | 完整本地检出、Windows/Node 工具链 | 保存本地命令、环境、结果及 SHA。集成前重查远端差异、PR head/base 和适用 GitHub 检查。 |

更换执行环境不改变同一需求、TASK、Issue、TEST、风险和 GATE 的验收标准。云端无法执行的真实用户环境项须标记为待人工验收或受阻。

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

## 未决事项

- Windows、Chrome、Tampermonkey 和 GM API 最终支持矩阵须通过真实环境验收确认。
- 正式签名证书、签名策略及应用许可证按发行时可核实资料确认。
- 每个新提交的文档及代码需其自身 PR 检查。本文件中的 workflow 配置不是运行成功证据。

## 变更记录

- 2026-11-30：新建 DOC-14，建立 Actions、候选/生产包边界及新版（8）/（13）的验证交接规则。
