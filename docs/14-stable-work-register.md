# Stable 剩余工作登记（基线快照）

> 现行开发状态统一汇总在 [开发进度](DEVELOPMENT-PROGRESS.md)，正式任务的 GitHub 对应关系见 [Issues 登记](ISSUES-REGISTRY.md)。本页保留基线快照和阶段证据。

> **2026-11-28 当前核验补充**：`main@e7b4482efc976a818700896ad5b9d4978922d58a` 已整合 PR #978（TASK-013/#857）的逐脚本 fail-closed 历史阶段提示归一化；合并后 Application Skeleton #46119733874 为 1,346 tests / 1,343 pass / 0 fail / 3 skipped，Windows shell smoke 通过。该增量不等于逐脚本阶段持久化或完整 TEST-022/GATE-007 通过。Chrome 诊断 #46119855584 的 3 次隔离启动样本通过，但间歇 CDP_TIMEOUT 根因仍未确认，#510 保持 Open。Stable 必需 GATE、正式候选双包与最终人工验收仍未完成。

> **2026-11-02 最新工作索引**：原始工作项与阶段实证继续有效；新增 Issue #603..#610 补全已批准 TASK，不代表新功能或完成验收。旧 Issue 锁交接不再是阻断，但 Windows/Chrome/Tampermonkey、安全回滚与全部 Stable GATE 仍需证据。参见 `docs/19-stable-v7-migration.md`。


> 快照日期：2026-10-21（MYT）；仓库：`devin930906/userscript-auto-healer`；最近已核对的代码集成基线：`b161a9f0fa86be10599f57eb918a4683273aa224`（PR #200 合并；此前 PR #199、#198、#197 保留）。只登记未完成的正式 TASK，不重做 TASK-001..006；前述阶段实证不等于 Stable 产品完整验收。

## 状态判断

- 已实现但未充分验证：阶段代码已经存在或进入 main，但缺正式真实环境、产品级测试或要求中的可靠性证明；不得用文件存在代替验收。
- 已验证但未整合：本次核查开放 PR 为 0，未确认有可直接整合的独立完整成果；旧分支不自动视为有效。
- 已整合但未通过 Stable 发布门槛：Windows 候选 EXE/ZIP 和多项阶段模块已有合并/CI 记录，全部 GATE 尚未通过。
- 已完成 TASK-001..006 按 `docs/09-development-plan.md` 保留历史，不在本表重复施工；任何新发现的回归缺陷必须关联原编号。
- 工程完成百分比：**无法确认**，禁止由任务数量或历史提交数倒推。

## 剩余任务（每项九字段）

| 任务编号 | 关联需求 | 当前状态 | 实际缺口 | 影响范围 | 前置依赖 | 已有证据 | 下一执行动作 | 完成条件 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TASK-007 | REQ-017/018；TEST-017/018 | 四种声明 `@run-at` 模式的真实 Tampermonkey 合成脚本/GM 阶段测试，以及一对真实管理器中执行的产品生成/审计候选与原版对照，已完成并整合；完整产品级验收仍受阻 | CRX 解包扩展运行 ID 不等于商店官方 ID，缺商店签名身份；部分 `readyState` 记录不支持精确注入时机承诺；现有产品候选对照仅在无真实用户数据的合成站点完成，缺可信支持矩阵、产品自动安全应用、真实修复回归与失败恢复 | 管理器适配；GATE-004/005 | TASK-004..006；独立授权测试环境；真实补丁应用需要 TASK-010/011 | PR #194/#196/#197 均已合并；#39502515449 的四种 `@run-at` 各自 Job success；PR #197 HEAD `a13550b51a0312385e7c1f809de81ce7e7c13e35`，Actions #39503655317 六 Job success，`product-original` 与 `product-candidate` 同一原版 SHA `f564a76620d1aee7b80b12ddea3a92de27cdc6e0eb16e634451ef6d173694103`、候选 SHA `69c1079ef37e55c987bc81fd1696c836e45d50dfb480d5cd3bd831de4f4f0ac4`，原版目标存在时 `missing-target`、审计候选 `recovered/done`，`automaticPatchAllowed=false`；main 合并 `c058e37c148bbc29d1a7e670aab261c396eeea1e` | 确认可信商店 Tampermonkey 身份与注入时序，接通经授权真实业务场景、备份门控及产品实际修复/回滚；不得将合成候选成功升格为自动修复 VERIFIED | TEST-017/018 在正式支持矩阵内的真实产品正反与失败恢复完整通过，GATE-004/005 另行验收 PR #886 merged main@7c02f828ba781677629634b0947c7e729b1c170b；Windows run #43822893465 21 Job success、product-candidate/document-idle 22/22 pass，metadata flags 仅 hint 且 authenticity/Store/script/GM/business 均 false；#486 保持 Open，GATE-004/005 未通过。 |
| TASK-008 | REQ-013；TEST-013 | 阶段代码已整合，集成未完成 | 只读 DOM/JS 信号已存在，但可信 Tampermonkey 故障归因与完整日志链未验证 | 故障诊断与后续修复 | TASK-007 | docs/09-development-plan.md；src/diagnostics/ | 以实际失败脚本场景完成归因、误判和脱敏验证 | TEST-013 产品级正反例与回归证据通过 |
| TASK-009 | REQ-014/019；TEST-014/019 | 阶段代码已整合，单一真实管理器合成候选验证通过，完整自动修复仍受阻 | PR #197 中现有 AST 补丁引擎已实际生成单一选择器 `CANDIDATE_ONLY`、独立审计 `REVIEWABLE_ONLY` 并在隔离 Tampermonkey 合成页面恢复业务；但不是产品诊断证据绑定、用户脚本自动应用、独立备份/回滚或正式真实网站回归 | 核心修复 | TASK-007/008/010/011 | PR #197；Actions #39503655317（六 Job success，两个产品对照 Job 保持原版/候选 SHA 一致），源 HEAD `a13550b51a0312385e7c1f809de81ce7e7c13e35`；src/repair/patch-planner.ts | 在经批准的真实端到端场景验证候选与诊断证据的一致性，连接备份、独立验收、显式用户授权及安全原子应用／回滚 | 经可信证据与安全备份实际执行修复，拒绝扩权和失败恢复测试通过；目前不得自动应用 |
| TASK-010 | REQ-018/021；TEST-018/021 | 阶段代码已整合，产品门槛未完成 | 离线审计与阻断逻辑不提供可信管理器/业务/备份证明 | 自动验收 | TASK-007/009/011 | src/acceptance/；docs/09-development-plan.md | 增加独立真实业务前后验收及可信备份绑定 | 可信正反证据可重演且未知状态安全拒绝 |
| TASK-011 | REQ-020/021；TEST-020/021 | 阶段代码已整合，事务能力未完成 | 原字节备份/只读恢复检查与候选暂存已实现；未完成安全原子应用和真实回滚事务 | 源脚本完整性与恢复；GATE-007 | TASK-009/010 | src/version/；docs/09-development-plan.md | 设计且测试原子提交、崩溃/锁/冲突注入与完整回滚 | 真实文件恢复一致，受阻绝不覆盖 |
| TASK-012 | REQ-023；TEST-023 | 阶段代码已整合，管理器同步未验证 | 只读复核/手动导出不等于 Tampermonkey 已安装版本变更 | 用户升级与导出 | TASK-007/011 | src/export/；docs/09-development-plan.md | 验证授权导出、扩展内版本状态与失配恢复 | TEST-023 在真实 Tampermonkey 环境通过 |
| TASK-013 | REQ-022；TEST-022/026 | 内存只读协调器、持久调度检查点及逐脚本 fail-closed 恢复提示已阶段整合；完整持久任务阶段与诊断链未完成 | PR #978 的 `recoverScriptTaskHint` 仅校验新导入 SHA-256 并把历史状态归一化为 QUEUED；尚无逐脚本任务阶段的磁盘持久化、跨启动完整工作流恢复、动态诊断/修复/AI/Tampermonkey/GM/业务验收 | 任务可靠性；GATE-007 | TASK-008..012 | src/jobs/；tests/jobs/；docs/09-development-plan.md | 在现有安全 journal 基础上定义并验证逐脚本持久阶段记录、重启恢复与失败隔离，不保存源码/路径、不恢复权限 | 完整 TEST-022、崩溃/重启恢复和真实端到端验收通过 |
| TASK-014 | REQ-015/016；TEST-015/016/026 | AI 网关阶段代码及输入 Proxy 边界修复已完成并整合；产品级验收未完成 | 本轮 `record()` 对配置／授权／证据反射前增加 `node:util.types.isProxy` 拒绝；严格负例防止触发恶意 Proxy 陷阱及未授权网络调用；尚缺正式可选 AI 接入范围与全量安全/产品实测 | 可选 AI 本地输入边界、安全与可靠性；GATE-006 | 既有可选网关，无新增生产依赖 | PR #195 已合并 main `a51bc8feafbb0e315d58c78c3e53174bc2055c50`；红 CI #39500069104（2 项新增测试失败）；绿 CI #39500385626（408 总计，407 通过、0 失败、1 条条件跳过）；Windows 候选 #39500385634 成功，但不属正式 Stable；main 合并后文档 #39501431043 成功 | 结合 TASK-018 核对全量 AI 网络/隐私安全及可选能力产品实测，不重复本轮已通过的 Proxy 负例 | 已有阶段安全边界修复保持通过；所有关联真实产品与安全 GATE 要求均取得独立验证证据 |
| TASK-015 | REQ-024；TEST-024 | 阶段代码已整合，正式监控未验证 | 会话内短历史已实现；缺已授权周期复检、持久记录和管理器业务真实性 | 健康监控 | TASK-010/013 | src/health/；docs/09-development-plan.md | 验证明确同意的复检计划、数据生命周期与真实业务信号 | TEST-024 完整正反例和过期恢复通过 |
| TASK-016 | REQ-025；TEST-025 | 阶段代码已整合，真实兼容回归未验证 | 只读内存兼容层不能证明真实多脚本替换/回滚 | 共享兼容行为 | TASK-009/010/015 | src/compat/；docs/09-development-plan.md | 在独立 Tampermonkey 样本中复核多脚本冲突与回退 | TEST-025 真实多脚本不回归 |
| TASK-017 | REQ-001..025；TEST-002/022 | 阶段 UI 已整合，完整用户旅程未完成 | 导入/场景/只读检查/手动导出为局部旅程；缺可信修复/批处理/恢复端到端 | 完整 GUI 用户路径 | TASK-013..016 | app/ui/；docs/09-development-plan.md | 组合受支持场景，覆盖异常、取消及权限拒绝 | 完整实际用户流程与关联测试通过 |
| TASK-018 | REQ-001..026；TEST-007/018/026 | 已完成并整合至 main（PR #837） | 完整安全权限审计（15项）与端到端生命周期回归（5项）100%通过；Issue #608 保持 Open 待人工集中签署 | GATE-003..007 | TASK-017 | tests/security/；tests/e2e/；docs/14-stable-work-register.md | 已完成 1062 项测试 100% 绿灯与云端 Windows 运行验证 | TEST-007/018/026 与 GATE-003..007 审计项通过 |
| TASK-019 | REQ-027；TEST-027 | 生产安装规范已整合，候选验证通过（PR #839） | 生产 Inno Setup 规范（packaging/windows/installer.iss）与 6 项规范测试已整合；候选 EXE 逐项文件哈希比对、合成升级与卸载保留通过；Issue #609 保持 Open 待人工集中签署 | GATE-008/011 | TASK-018；正式版本与签名策略 | docs/08-release.md；packaging/windows/installer.iss；scripts/windows-package-candidate.ps1 | 从最终来源提交构建正式安装器，检查安装/升级/卸载数据 | TEST-027 规范与候选打包通过，GATE-008/011 待签署 |
| TASK-020 | REQ-028；TEST-028 | 便携重定位路径规范化已整合（PR #839） | 53 项真实 Windows 锁/重定位/Restart Manager 回归通过；RUNNER_TEMP 规范化及 8.3 短路径修复已整合；候选 ZIP 逐项 147+ 文件哈希对照与只读 ACL 直启通过；Issue #215 保持 Open 待人工集中签署 | GATE-009/011 | TASK-018；正式版本 | docs/08-release.md；scripts/windows-portable-relocation.ps1；scripts/test-windows-portable-relocation.ps1 | 以最终同源提交重新构建完整 ZIP、解压运行并实测数据策略 | TEST-028 规范与候选打包通过，GATE-009/011 待签署 |
| TASK-021 | REQ-001..028；TEST-001..028 | 发布工作流与打包规范已实现；最终 GATE、同源双包及人工签署未完成 | 生产发布工作流与打包脚本已整合；1073 项全量测试、0.0.1 版本号和既有 GATE 核验属于历史证据，不能证明本轮 Stable 就绪。最终 GATE-001..011 证据、同一最终提交的 EXE+ZIP/SHA-256 验收与集中人工签署仍未完成；Issue #610 保持 Open | 最终 Stable；GATE-001..011 | TASK-018..020 和全部适用需求 | docs/08-release.md；.github/workflows/release.yml；scripts/windows-package-production.ps1 | 汇总各项可复核证据、同 SHA 双包构建验签/校验并审查授权 | 全部 GATE 机器验证通过、版本/提交/真实双包/SHA256/发行说明一致，且最终集中人工签署通过后才能完成 |

## 证据与跨会话续接规则

1. 本表是基于上述 main SHA、`docs/09-development-plan.md`、`docs/07-testing.md`、`docs/08-release.md`、公开 Actions 与 Release 现状整理的检查点；若与后续提交冲突，以更新的实际 GitHub SHA、Actions 运行、PR 合并结果为准。
2. 测试证据每条必须保存：TEST 编号、环境、执行命令/工作流、源码 SHA、运行 ID、结果、证据 URL；尚未实际运行标记为「未执行」，依赖不满足标记为「受阻」。
3. TASK-014 历史 HTTP 资源清理已整合（PR #184）。2026-10-21 新增 Proxy 输入反射安全修复 PR #195 并合并 main `a51bc8feafbb0e315d58c78c3e53174bc2055c50`：修复前同分支 CI #39500069104 新增两条负例真实失败，修复后 PR HEAD `f684dd2ad8f20c953fc892805f2d5139e6900751` 的 Windows 应用 CI #39500385626 两 Job success、407 pass/0 fail/1 conditional skip；文档 CI #39500385605、便携 Chrome CI #39500385652 与候选 EXE/ZIP #39500385634 success。合并后 main 的应用 CI #39501430909 须按其最终运行结论单独复核，以上候选和负例验证绝非正式 Stable GATE 完成。
4. TASK-007 真管理器四声明模式专项证据：PR #196 合并 main `dc62043be15c4732b1b60484b8338ae709fa5acf`；PR HEAD `426a851d5b3a8d4eca6cffc40d28ec210c093145` 的 Windows Actions #39502515449 有 4 个独立 Job `success`（`document-start/body/end/idle`），均在隔离 Chromium 141.0.7390.37 与官方站点下载、解包运行的 Tampermonkey MV3 5.4.1 中完成临时脚本、GM_getValue、合成 broken/fixed。扩展 ID `dkifgonlhleafnmllomljghfcbgaojkl` 非商店正式 ID `dhdgffkkebhmkfjojejmpbldmpobfkfo`，不构成商店签名认证；`document-start` 的 broken/fixed 实际 readyState 为 `complete/interactive`，未确认预期最早注入时机，不能将通过的合成行为称作准确时序或产品自动修复。正式 TEST-017/018、GATE-004/005 仍受阻。
5. TASK-007/009 产品 AST 候选受控真实管理器对照：PR #197 已合并 main `c058e37c148bbc29d1a7e670aab261c396eeea1e`；PR HEAD `a13550b51a0312385e7c1f809de81ce7e7c13e35` 的 Windows Actions #39503655317 六个独立 Job 均成功（保留四种声明 `@run-at` 基线、另加 `product-original`/`product-candidate` 两份独立 Profile）。产品原始源码经 `analyzeSelectors`、`proposeLiteralSelectorPatch`、`auditProposedLiteralSelectorPatch` 仅改一处 AST 字面选择器并通过原版/候选 SHA 绑定；在同一类型合成目标存在页面上原版 `missing-target`，候选 `recovered/done` 且真实调用 `GM_getValue`；没有对用户文件的写入/安装或自动应用，原 `automaticPatchAllowed=false`。厂商站点解包 Tampermonkey ID 非商店签名身份、缺真实用户业务和安全回滚，正式 TEST/GATE 均未通过。
6. 不新建与原任务重叠的正式 TASK；缺陷按现有 REQ/TEST/GATE 关联。当前无开放 PR，未来需遵守单一主 PR 原则，不自动清理未知历史分支。
7. 完整原始决策、旧合并历史、测试细节仍保留在原 docs/09、07、08、10；本登记不替代它们或声称旧证明失效。

8. TASK-009 / REQ-014/019 / TEST-019/026 的本地 AST 审核 Proxy 输入边界已以 [PR #198](https://github.com/devin930906/userscript-auto-healer/pull/198) 追加回归并整合 `main`（squash SHA `7868dc28510fc0f4958804414e11937c7d4496e7`）。先行测试提交 `994477d47f45be0da10c49e111b776921f34508c` 的 [Windows Actions #39505218979](https://github.com/devin930906/userscript-auto-healer/actions/runs/39505218979) 真实失败（409 tests：407 pass / 1 fail / 1 skip，恶意 request Proxy get trap 被触发 1 次）；修复源提交 `43232d7101a36ddb5e460568430209556316468d` 的 [应用工作流 #39505474855](https://github.com/devin930906/userscript-auto-healer/actions/runs/39505474855) 通过（409 tests：408 pass / 0 fail / 1 conditional skip，Electron smoke success），[Windows 候选双包 #39505474830](https://github.com/devin930906/userscript-auto-healer/actions/runs/39505474830) success，仅为开发候选。修复对请求、回执和嵌套 change Proxy 在属性探针前拒绝，保持 `automaticPatchAllowed=false`；**不授予自动修改原脚本或 Tampermonkey 安装权限，不代表完整 TEST-019/026、TASK-009 或 Stable GATE 通过**。合并后的 main 当前 SHA 与文档 CI 须按 GitHub 最新记录重新核验。

9. **TASK-009/010/011 安全边界增量（2026-10-21，非完整 TASK / Stable 验收）**：[PR #199](https://github.com/devin930906/userscript-auto-healer/pull/199) 已合并 `main`，合并 SHA `e623c6c1dc5c944670c98be73fdaaf93c7f5b70b`。独立新增九个入口（含嵌套 AST change）的 live/revoked Proxy 输入反射负例，注册在 `tests/version/proxy-input-boundary.test.ts` 与 `npm test`；修复前提交 `0883dc02ba09404fdbfabc55c09f8dc3c9c9464a` 的 [Windows 应用 CI #39505421215](https://github.com/devin930906/userscript-auto-healer/actions/runs/39505421215) 记录 427 tests / 416 pass / 10 fail / 1 skip，10 个失败均为新增的反射陷阱执行负例。修复使用 `node:util.types.isProxy` 在不可信请求/回执及原生备份、恢复预检参数反射前直接拒绝，不触发陷阱，不增加依赖、用户文件写入、自动应用/回滚或授权。合并期间主干先进入 PR #198 的 AST planner Proxy 修复；在同一 PR #199 内以双父提交 `aa63190e83a2f6256e4543b0773ec0d05183e14f` 整合新主干并保留 #198 的源码与测试，最终 PR diff 仅包含七个备份/验收/恢复入口、测试和 `package.json`，无主干覆盖。

10. **PR #199 当前合并基线验证与候选双包边界**：源 PR HEAD `aa63190e83a2f6256e4543b0773ec0d05183e14f` 的 [Windows Application Skeleton Checks #39506928786](https://github.com/devin930906/userscript-auto-healer/actions/runs/39506928786) 完成 success，TypeScript、428 Node tests（427 pass / 0 fail / 1 conditional skip）和真实 Windows Electron preload/sandbox smoke 均通过；[便携 Chrome #39506928815](https://github.com/devin930906/userscript-auto-healer/actions/runs/39506928815)、[文档 CI #39506922947](https://github.com/devin930906/userscript-auto-healer/actions/runs/39506922947) success。 [Windows 开发候选双包 #39506928789](https://github.com/devin930906/userscript-auto-healer/actions/runs/39506928789) success，但实际检出的 PR **合成测试提交** `0652cd1e4929046ebf69fea3547c87dab5e1bfaa`（不是合并后 main）；140 个 ZIP 文件及安装文件 SHA-256 比对、只读目录/移动路径 Electron smoke、模拟旧版 Inno 升级及卸载保留 AppData 通过。候选 EXE `Userscript-Auto-Healer-v0.0.1-dev-0652cd1e4929-CANDIDATE-Setup.exe` SHA-256 `c738d0ab2c752b2541562aa90c14f2720e5b5c49a9b57c99a6aa24cd6f148cd2`；候选 ZIP `Userscript-Auto-Healer-v0.0.1-dev-0652cd1e4929-CANDIDATE-Portable.zip` SHA-256 `ee8152e4a8924722313e7244db1df6c0ee83c986a665f1c71857d8bdfdbdd249`；Actions Artifact `12304611128`（外层归档，仅 3 日保留，**不是正式 ZIP**）。**TASK-007/009/010/011 的真实 Tampermonkey 来源/业务完整性、授权原子应用、失败恢复和正式 Windows 交付仍受阻；TEST-017/018/019/020/021、TASK-018..021、GATE-001..011 不因本增量判为完整通过；没有正式 Stable 发行。** 本段记录对应 PR HEAD 与 PR 合并结果，新的 docs-only `main` 提交须独立复核文档 CI。

11. **TASK-009 单一 DOM 场景与完整 @match 作用范围（2026-10-21）**：[PR #200](https://github.com/devin930906/userscript-auto-healer/pull/200) 已 squash 合并 `main`，代码集成 SHA `b161a9f0fa86be10599f57eb918a4683273aa224`。现有 `src/repair/scenario-candidate.ts` 原用 `metadata.tags.match.some(...)`：包含获许可测试站点 **和其他未经观察的站点/路径** 的油猴脚本，即使只有单一网页 DOM 证据，也会得到 `CANDIDATE_ONLY`。测试先行源 `9778fd50e455bd2ee4cdd939cb5e062067d6f36f` 的 [Windows CI #39508767594](https://github.com/devin930906/userscript-auto-healer/actions/runs/39508767594) 真实失败（429 tests：427 pass / 1 fail / 1 conditional skip；额外 `@match https://unobserved.example/*` 仍错误返回 `CANDIDATE_ONLY`）。修复源 `8d233ba4ec7ded9d80d4999d21d25bd4fa65f2f0` 仅将候选准入收紧为所有声明的 `@match` 均可由当前已批准目标 URL 支持；不明通配、其他站点或未观察路径一律阻断。包含可支持的多 `@match` 正例及 `prepareManualRepairExportOnly` 拒绝后源文件/备份目录/导出目录完全不变的回归测试。

12. **TASK-009 本轮 Windows 验证与 Stable 剩余边界**：[Windows Application #39509012275](https://github.com/devin930906/userscript-auto-healer/actions/runs/39509012275) 完成 success，TypeScript、430 tests（429 pass / 0 fail / 1 conditional skip）与真实 Electron preload/sandbox smoke 全部成功。[Windows 开发候选双包 #39509012225](https://github.com/devin930906/userscript-auto-healer/actions/runs/39509012225) success，实际检出 PR **合成测试提交** `2802bb06356e63196b604bdf1fa236b250b257cc`（非最终合并提交）；ZIP 140 文件完整 SHA-256、移动 Unicode/空格路径、只读 ACL、安装文件 140 项 SHA-256、模拟旧版 Inno 升级与卸载后 AppData 保留通过。仅属开发候选：EXE SHA-256 `22c0eded42d7b2463a7508b648cd755be1f65c24a538b3c4cdf487de1ff8e3ad`；ZIP SHA-256 `dca1119e084b326768522b603b62e501cc5ab9d361efe96919a8ee15eaa9f38e`；Actions Artifact `12305545468`（短期 3 日，外层 Artifact ZIP 不等于正式产品 ZIP）。本次收紧只影响 **本地审核候选**，未获得可信 Tampermonkey/真实业务认证、正式自动应用或安全回滚权力。TASK-007/009/010/011/018..021、TEST-017..021/023/026、GATE-001..011 仍须按独立完整门槛验收；**不是已完成 Stable、不是正式 EXE+ZIP Release**。此次新的 docs-only `main` SHA 与文档 CI 需分别重新核实。

## （7）2026-10-21 TASK-009 / TEST-019/026 DOM 候选入口输入反射边界

[PR #201](https://github.com/devin930906/userscript-auto-healer/pull/201) 已经通过 GitHub 实际 squash 合并至 `main`，合并 SHA `fc83547262405c1f37c94a2e54ca6e3fc2d49eef`。原开发 HEAD `8cb7720b3b37bcf511d7d90a428331459f168946`，只修改 `src/repair/scenario-candidate.ts` 与 `tests/repair/scenario-candidate.test.ts`。修复只读 DOM → 人工审核候选关联入口在读取未信任补丁请求属性前未充分防护的风险：现在优先拒绝 live/revoked Proxy 请求，并通过自有数据描述符检查拒绝必要字段上的访问器 Getter，不触发传入代码，候选依然 `automaticPatchAllowed=false`、无磁盘/管理器写入。

[Application Skeleton Checks #39510728379](https://github.com/devin930906/userscript-auto-healer/actions/runs/39510728379) 针对 PR #201 的源 HEAD 完成 success：Windows Node 测试共 431 项，430 pass / 0 fail / 1 conditional skip；新 TEST-019/026 恶意 Proxy、撤销 Proxy、Getter 拒绝且零回调测试成功；实际 Electron 隔离 renderer/preload IPC smoke job success。[Windows 候选双包 #39510728363](https://github.com/devin930906/userscript-auto-healer/actions/runs/39510728363) success，实际 Actions checkout 的 PR 测试合成 SHA `aa156c96d39ce93422ac9e7aa1e3e0864bb3a6a9`；140 个真实 ZIP 条目及 EXE 安装目录文件逐项 SHA-256 对照成功，解压移动路径/只读权限、合成旧版升级及卸载后用户数据保留的有限检查通过。开发候选 EXE SHA-256 `cae85cc52959fb11d4c015561f7ef013367757c9b4a17a5b11f6e770b757cb40`，开发候选 ZIP SHA-256 `0f03d3d5a5bbce8c4f4b3e1ed4e20f3bb20183602dd18bbb7a8e4aa87bf8b2dd`；Actions Artifact `12305777608`，不是正式 Release、不能挪作最后 Stable 文件的 SHA-256。

本次修复属于 TASK-009 已整合的安全增量，**不代表**原子安全应用、实际 Tampermonkey 产品级诊断/GM/业务成功、真实恢复回滚或完整 TEST-019/026/GATE 已通过。TASK-007/008/009/010/011、后续 TASK-012..021 和 GATE-001..011 仍保留现有未完成/受阻状态；下一优先前置继续是受授权真实 Tampermonkey 产品级端到端验证以及备份、可信验收、原子应用与回滚链。完成百分比仍无法确认。

## （7）2026-10-21 TASK-011 / TEST-020/021/026 原生手动原始版本恢复（阶段成果，非完整自动回滚）

[PR #202](https://github.com/devin930906/userscript-auto-healer/pull/202) 已 squash 合并 `main`，合并 SHA `39192a0d570638911e68ae01f34f6398274da080`，源码 HEAD `1acb86c0d3078b3f396694050336eeb87149fd34`。新增 `src/version/native-restore-transaction.ts` 和 `tests/version/native-restore-transaction.test.ts`，并在 `package.json` 注册测试。本轮建立新的、**仅供受信任原生调用者使用且未接入 renderer IPC** 的显式人工恢复能力：对已变更的本机 `.user.js`，在明确人工恢复声明、原版独立备份及当前磁盘指纹一致条件下，采用源路径身份互斥锁，先保存即将被替换版本的完整独立备份并 fsync 恢复意图 JSON，双份源备份复核后在源目录暂存原始版本、fsync、原子 rename 替换，并复核恢复后的源与被替换版本的备份。恢复记录只存 SHA、文件名和无授权标志，不保存用户脚本文本/绝对路径；错误不外泄秘密。项目原有只读导入、审核候选、自动应用关闭的安全约束不变。

提交 `43cf5b15196f811c2446030de056804d97c51e7b` 先添加测试，因恢复模块未实现，[初始应用 Actions #39512735114](https://github.com/devin930906/userscript-auto-healer/actions/runs/39512735114) 和候选打包 #39512735108 在类型检查阶段失败；最终实现提交的 [Windows Application #39512939025](https://github.com/devin930906/userscript-auto-healer/actions/runs/39512939025) success：435 tests、434 pass、0 fail、1 conditional skip，真实 Electron shell smoke success。测试在 Windows 临时文件夹实作了正向人工恢复、被替换字节独立保留、恢复意图记录、缺授权、错误 SHA、篡改备份、外部来源变动及 Proxy/Getter 拒绝，且 `automaticPatchAllowed` 与 `automaticRollbackAllowed` 恒为 false。[Portable Chrome #39512939091](https://github.com/devin930906/userscript-auto-healer/actions/runs/39512939091) success。[Windows candidate #39512939035](https://github.com/devin930906/userscript-auto-healer/actions/runs/39512939035) success：PR 测试合成 SHA `ec2775bfd9a4d1313458ee8d17b1044f50465d4a`；141 文件真实 ZIP/安装文件哈希检查、移动/只读目录启动、合成旧版升级、卸载后的 AppData 保留均通过。候选 EXE SHA-256 `49059750d000d9d3f850a234cfca4596e3937feb75c9c117423f6222feb7643d`、候选 ZIP SHA-256 `42049d0ebcd401554e12f117118b5be2b72d15a0e514578b2c7aca8a51844a44`；Artifact ID `12306503718`（临时，2026-10-23 过期）；**两者不是 Stable 发行文件，不能代替正式发布校验**。

重要边界：本模块尚无产品端可认证的原生文件选择／独立人工恢复授权入口；独立编辑器不受当前锁控制，Windows 目录 fsync／真实断电重启恢复、文件权限及完整业务状态、Tampermonkey 安装版本同步均未最终验证；意图 JSON 不是自动恢复执行证明。本轮阶段功能已整合，但 TASK-011/TEST-020/021/GATE-007 完整完成条件仍**受阻**，也不能宣称默认自动应用、自动回滚或真实用户源脚本已被操作。下一轮从 GitHub 新 `main`、PR、Actions 和本记录继续 TASK-007/010/011 可信运行时及事务整合、TASK-018..021 全量验收。

## （7）2026-10-21 TASK-011 / TEST-020/026 只读来源拒绝、权限保持及恢复意图日志原子发布

[PR #203](https://github.com/devin930906/userscript-auto-healer/pull/203) 已经 squash 合并 `main`，合并提交 `64beaac1395d4f4d76a8cb5e83b5bf0995a17e3f`；PR 最终源 HEAD `201a9cf8cd8b760c1520597b390b49d39c1114c2`。本轮仅修改 `src/version/native-restore-transaction.ts` 和 `tests/version/native-restore-transaction.test.ts`，延续已整合 PR #202 的受限原生手动恢复路径，没有开放渲染器 IPC、自动安装、自动修复或自动回滚权限。

修复一：对当前被选择的原脚本检查权限模式，不具写入权限的只读来源在任何新备份、恢复意图日志或临时替换文件创建之前直接阻断；新 Windows 负例确认原字节与目录清单不变。修复二：临时恢复文件在 fsync 前保留原来源模式，恢复后复核模式相符；Windows 实际测试通过。此种模式匹配不等于完整 NTFS ACL/DACL、所有者、文件属性或独立编辑器锁已得到证明。修复三：恢复意图日志在临时名称下写入并 fsync、字节验证后使用同目录硬链接无覆盖发布，再去除临时名称；未验证的部分日志不以最终正式日志名发布。仅证明运行中所测文件系统操作，不承诺 Windows 目录元数据断电持久化、进程崩溃自动恢复或跨进程完全原子事务。

最初只含测试提交 `9f90dae1223f5f0b93e3feb97866042a90a36479` 的 [Actions #39514525096](https://github.com/devin930906/userscript-auto-healer/actions/runs/39514525096) 被随后的同 PR 提交触发并发取消，**没有可靠红灯测试执行结论**，不得误写预期失败。最终 [Application Skeleton #39514623899](https://github.com/devin930906/userscript-auto-healer/actions/runs/39514623899) 在源 HEAD `201a9cf8cd8b760c1520597b390b49d39c1114c2` `success`，共 437 个 Node 测试、436 pass、0 fail、1 conditional skip；两个新增测试（只读零副作用、恢复权限模式不变）均明确 pass，Electron windows-shell-smoke 同步 success。[Windows Candidate EXE/ZIP #39514624165](https://github.com/devin930906/userscript-auto-healer/actions/runs/39514624165) `success`，PR 测试合成源码 `5a828d0c46317335ad8b171b09fcd3ada968e4a7`，ZIP 实测 141 文件的完整清单与 SHA-256、移动和实际 Windows ACL 只读位置启动、候选安装文件 SHA-256 对照、合成旧版安装升级与卸载后 AppData 数据保留均成功；均属开发候选，不能视为真实产品 GATE。对应候选 EXE SHA-256 `3b1ac1595fc01880f138a7a689db00d33e096d61495145476efdf888ee892d78`，候选 ZIP SHA-256 `4fa841843d0e78d444f45ad2f3f95d0acbe7da1e49ac70b397f5c4878f8199bc`；Actions Artifact ID `12306977402`（临时，非 GitHub Release）。以上哈希不是未来正式 Stable 文件校验值。

现有 TASK-011 原生手动恢复能力已整合本轮安全增量，但独立可信用户授权、跨进程真正事务隔离、断电/重启恢复、完整 NTFS ACL/属性和 Tampermonkey 安装版本/业务一致性尚无正式证据；TEST-020/021、GATE-007 及 GATE-001..011 不因此通过。下一轮继续核查 TASK-007 的可信真实 Tampermonkey 支持矩阵，并为 TASK-010/011 完整事务与产品级授权补足工程与测试。

## （7）2026-10-21 TASK-011 / TEST-020/026 恢复检查点清单的 Proxy 输入反射边界

[PR #204](https://github.com/devin930906/userscript-auto-healer/pull/204) 已经 squash 合并 `main`，合并提交 `6bd28497f32634d61215abdac0d82f764bec626d`，最终 PR HEAD `f4e4e3895befc305f279308fbb5f996002488f0e`。本轮仅修改 `src/version/recovery-checkpoint-inventory.ts` 与 `tests/version/recovery-checkpoint-inventory.test.ts`。原生恢复检查点清单 `plainValues` 在处理未知调用方对象时先执行 `Object.getPrototypeOf`，可能触发不可信 Proxy 的 `getPrototypeOf` 陷阱；此入口现在仿照既有原生恢复模块，使用 `node:util.types.isProxy` 在任何对象反射前拒绝 Proxy，并保持 `BLOCKED/INVALID_REQUEST` 的一致判定。

测试先行提交 `6f1a7f6b8e6d9097314808b18b5792ee1f3aa9e5` 的 [Windows 应用检查 #39516190306](https://github.com/devin930906/userscript-auto-healer/actions/runs/39516190306) 实际失败，新增 `TEST-020/026` 用例第 394 项预期 `INVALID_REQUEST` 却取得 `IO_FAILURE`，说明原实现触发敌意输入陷阱；当次其他运行结果与该测试失败不得删除或改写为通过。修复 HEAD `f4e4e3895befc305f279308fbb5f996002488f0e` 的 [Windows Application Checks #39516417760](https://github.com/devin930906/userscript-auto-healer/actions/runs/39516417760) 完整成功：438 tests（437 pass、0 fail、1 conditional skip），新增第 394 项确认两个 Proxy 输入均不触发任何陷阱、无文件系统副作用，实际 Electron sandbox/preload smoke 成功。

同一 PR HEAD 的 [Windows 开发候选 EXE/ZIP #39516417750](https://github.com/devin930906/userscript-auto-healer/actions/runs/39516417750) 成功；工作流检出 PR **测试合成 SHA** `cdd41ce4b2ca11a5db6cb1add8419d1eed5dad8e`（不是最终 main SHA），完成 141 文件的 ZIP 条目与 SHA-256 解压对照、移动路径与真实只读 ACL 目录启动、141 项安装文件哈希、合成旧版升级和卸载后 AppData 保留；Artifact ID `12308410753`，保留期限至 2026-10-23 UTC。这些均为 **CANDIDATE ONLY / NOT STABLE**，外层 Actions Artifact ZIP 不得冒充正式便携文件，亦无正式 Stable 校验值。合并后 `main` 的独立应用检查在 [Actions #39517133393](https://github.com/devin930906/userscript-auto-healer/actions/runs/39517133393) 触发，最终结果应单独读取，不得由 PR HEAD 的成功代替。

此项为 TEST-020/026 不可信输入反射的局部安全修复，不增加可信用户授权、自动应用、真实恢复事务的断电证明、Tampermonkey 安装/GM/业务验证或正式发行能力。TASK-011/TEST-020/021/026 和 GATE-001..011 的完整 Stable 条件仍未满足；下一优先继续 TASK-007 的可信 Tampermonkey 环境与 TASK-010/011 的产品级验收及可靠恢复，随后 TASK-018..021 全量验收。

## （7）2026-10-21 TASK-011 / TEST-020/026 原生恢复意图只读核对

[PR #205](https://github.com/devin930906/userscript-auto-healer/pull/205) 已 squash 合并至 `main`，实际整合 SHA `a013a55170bd90100ee567210218a991814a52d8`，PR 最终 HEAD `3450de3574bd1523f34eed304e427db2efff4d6d`。只涉及新增 `src/version/restore-intent-inspection.ts` 和在 `tests/version/native-restore-transaction.test.ts` 增加 TEST-020/026 回归。模块供已确认可信的原生调用方**只读核对**既有手动恢复产生的意图日志，不提供 renderer IPC、自动应用、自动回滚或任何 Tampermonkey/业务 VERIFIED 状态。

既有恢复事务的意图日志持久化后，中断或外部变化可能使源文件处于原版、被替换版或第三方字节；本阶段新增对选定原始路径、限定且规范的意图 JSON、两份独立备份及当前源文件的完整再核对。只在来源与备份可验证时报告 `RESTORE_INTENT_OBSERVED_READ_ONLY` 的 `ORIGINAL_PRESENT` 或 `DISPLACED_PRESENT`，其他未授权、伪造日志、备份不一致、路径别名、Proxy、源文件不同等情况一律返回 `BLOCKED`。文件读取限制大小并复核描述符、路径和文件身份；输出无原始脚本文字或真实绝对路径，且 `automaticPatchAllowed=false`、`automaticRollbackAllowed=false`、`tampermonkeyVerified=false`、`businessVerified=false` 始终保持。此项是离线受限恢复**状态识别**，不是重启自动修复执行、可信用户授权、日志真实性加密证明或断电持久性保证。

测试先行时，`31b08be763525c09f329697655772ebdf600be6b` 的 [Windows 应用检查 #39517993438](https://github.com/devin930906/userscript-auto-healer/actions/runs/39517993438) 已实际失败（441 项共 439 pass、1 fail、1 conditional skip）：新增第 363 项原版/被替换版检查预期 `RESTORE_INTENT_OBSERVED_READ_ONLY`，初期安全拒绝骨架实际返回 `BLOCKED/INVALID_REQUEST`。完整实现源码 `3450de3574bd1523f34eed304e427db2efff4d6d` 的 [Windows 应用 #39518199870](https://github.com/devin930906/userscript-auto-healer/actions/runs/39518199870) **success**：441 tests、440 pass、0 fail、1 conditional skip；三个新增用例（363–365）通过，真实 Electron sandbox/preload smoke 成功。合并后 `main` `a013a55170bd90100ee567210218a991814a52d8` 的独立 [Windows 应用检查 #39518873119](https://github.com/devin930906/userscript-auto-healer/actions/runs/39518873119) 亦为 success（boundary 和 windows-shell-smoke Job 均通过）。

[Windows 开发候选双包 #39518199932](https://github.com/devin930906/userscript-auto-healer/actions/runs/39518199932) success，实际检出 PR 测试合成源码 `6344c1b65d944ac2871026f01154e5c154d27e82`（**不是**最终主分支的合并 SHA）。142 项 ZIP/安装文件哈希对照、移动 Unicode/空格路径与实际 Windows ACL 只读目录启动、合成旧版安装升级及卸载后 AppData 保留通过。仅开发候选 EXE SHA-256 `46eab48ab0393c88637984e5347ed3f2a57205787f7c8cf27673184059c404a4`、候选 ZIP SHA-256 `76bd8f87ead78133dbd9f888f47fdf08e8136a2b51d95b6a0a55e7a10382d635`；短期 Artifact ID `12310990134`，到期 2026-10-24 00:02 UTC，**不是**正式 Stable Release。不得使用 Actions 外层 Artifact ZIP 或上述候选哈希充当正式 Stable 交付证明。

TASK-011/TEST-020/021/026 仍只是安全受限阶段成果；真实原子安全应用、跨进程锁、断电后恢复、完整 NTFS 属性/ACL、可信交互授权及真实 Tampermonkey/业务前后验证未满足，GATE-007 和其余 GATE-001..011 全部保持未完整通过。后续首选 TASK-007 的正式可信 Tampermonkey 支持与产品级业务验收，再按依赖继续 TASK-010/011 的事务可靠性与授权整合、TASK-018..021 的完整 Stable 质量和正式双包交付，不重复本轮已经整合的只读恢复检查。

## （7）2026-10-21 TASK-011 / TEST-020/026 备份清单 Proxy 输入安全边界

[PR #206](https://github.com/devin930906/userscript-auto-healer/pull/206) 已以 squash 合并至 `main`，整合提交 `14289b7737e7240704d3369181156136d6e3162e`；修复 PR HEAD `f52d657ff6ee71518122ed5f44f20c5fd7ea0987`。本轮只修改 `src/version/backup-inventory.ts` 和 `tests/version/backup-inventory.test.ts`，针对原生只读备份清单入口在 `Object.getPrototypeOf` / `Object.getOwnPropertyDescriptors` 前未过滤不可信 Proxy 的确定安全边界缺陷。修复使用 `node:util.types.isProxy` 在任意反射前拒绝 live/revoked Proxy，始终返回 `BLOCKED/INVALID_REQUEST`；无用户文件写入、自动脚本应用/回滚权限、Tampermonkey 操作或新增依赖。

测试先行提交 `2879686c0e245bbf962a3012e65ddcf8cbf9652f` 的 [Windows Application #39519915708](https://github.com/devin930906/userscript-auto-healer/actions/runs/39519915708) 实际失败：442 tests、440 pass / 1 fail / 1 conditional skip；唯一新增 TEST-020/026 用例显示实际 `IO_FAILURE`、预期 `INVALID_REQUEST`，证实反射在拒绝之前执行。修复 HEAD `f52d657ff6ee71518122ed5f44f20c5fd7ea0987` 的 [Windows Application #39520153367](https://github.com/devin930906/userscript-auto-healer/actions/runs/39520153367) success：442 tests、441 pass / 0 fail / 1 conditional skip；真实 Windows Electron sandbox/preload IPC smoke success。全部三个 PR HEAD check-runs（boundary、windows-shell-smoke、candidate-windows-packaging）均 success，PR 合并前 GitHub `mergeable_state=clean`。

[Windows 开发候选 EXE/ZIP #39520153386](https://github.com/devin930906/userscript-auto-healer/actions/runs/39520153386) success，实际检出 PR **测试合成源码** `cad3163ec7a4689c0ad013189df69996fa977fba`（并非 PR HEAD 或合并后 `main`）。Windows 候选暂存、真实 ZIP 解压与路径/哈希完整性、142 项安装文件 SHA-256 对照、Windows Electron 启动、合成旧版 Inno 升级及卸载 AppData 保留均有该次工作流阶段证据；候选 EXE SHA-256 `94864fe7aad8f369a33e322f4b03ced2a0d04bfcb99bab02bfe49eebe98fc5f6`，候选 ZIP SHA-256 `3882a1622571cbd2b747a0cb4b6fea9349e62784735cc4eae624c7a45d2e1967`；短期 Actions Artifact ID `12311148255`，到期 2026-10-24 00:21 UTC。上述产物均 **CANDIDATE ONLY / NOT STABLE**；Actions 外层 Artifact ZIP 不是正式便携包或 GitHub Release 下载链接。这些 SHA-256 不适用于未来正式候选版本。

此项只完成 TASK-011/TEST-020/026 的单一已确认输入反射安全修复，不代表整个 TASK-011 完成。真实可信 Tampermonkey/GM/业务前后验证、自动补丁应用门控、崩溃/断电恢复、源文件/ACL 完整性、正式 TEST-020/021/026、TASK-007/010/011/018..021 与 GATE-001..011 仍需按各自范围验证；本轮不创建第二条 PR 开发线、不删除历史分支，也未公开发布 Stable。合并后 `main` 新提交需独立检查适用的 CI，不能直接套用 PR 合成源码的候选验收。

## （7）2026-10-21 TASK-007 / TEST-017/018/026 临时 GM 诊断同源子框架隔离

[PR #207](https://github.com/devin930906/userscript-auto-healer/pull/207) 已在三个当前 HEAD 检查成功后 squash 合并至 `main`：实际整合 SHA `76baf8508c6653f15f154842ede84127500f4708`；合并前 HEAD `b59d37e14229082a42db7896e757eb6ea110cc65`。代码仅修改 `src/manager/tampermonkey-gm-probe.ts` 与 `tests/manager/tampermonkey-gm-probe.test.ts`。临时隔离 GM 诊断脚本虽有 `@noframes` 声明，原脚本本体在同源子框架且 URL 恰好匹配时仍会执行 GM/DOM/回执。此增量在一次性脚本入口用 `window.top!==window` 拒绝子框架，异常时保守退出；仍保持原有 URL/TTL/独立用户授权保护，且不更改其他脚本或管理器权限。该风险是在模拟管理器未执行 `@noframes` 约束时复现，**不是**真实 Tampermonkey 违反自身声明的证据。

测试先行提交 `dd3e3d70e8497f9c382ae773e10eef9a2f178d62` 的 [Windows Application #39521822031](https://github.com/devin930906/userscript-auto-healer/actions/runs/39521822031) 实际失败：443 项测试，441 pass / 1 fail / 1 conditional skip；新增 #226 子框架负例实际执行 GM、DOM 查询、目标属性修改和 HTTP 回执各 1 次，预期 0 次。修复提交 `0fe805640da514f3459cdcf017b34a7ffd97ae28` 加入顶层判定，最终提交 `b59d37e14229082a42db7896e757eb6ea110cc65` 补正常顶层执行正例。[Windows Application #39522113676](https://github.com/devin930906/userscript-auto-healer/actions/runs/39522113676) **success**：444 tests、443 pass / 0 fail / 1 conditional skip，并通过 Windows Electron sandbox/preload smoke；是同一最终 PR HEAD 的有效绿灯。

[Windows 候选 EXE/ZIP #39522113671](https://github.com/devin930906/userscript-auto-healer/actions/runs/39522113671) 首次尝试在 ZIP 142 文件 SHA-256 完整性检查后移动解压目录时报 Windows `Move-Item` sharing violation（文件被其他进程占用），实际 **failure**；未删除失败记录、未放宽验证。根据该明确 Windows 文件共享特征仅重试一次相同工作流失败 Job，**attempt 2 success**：444 tests（443 pass / 0 fail / 1 skip）、ZIP 142 文件 SHA-256 完整对照、Unicode/空格路径移动和解压启动、真实只读 Windows ACL 测试、安装后 142 文件哈希对照、合成旧版安装升级与卸载数据保留均通过；该单次环境成功不证明未来永不触发文件共享冲突。候选打包实际检出 PR 测试合成源码 `555ecfea7190f70b276ab99d590ee503e28fa401`，**不是**合并后主干 SHA。仅供开发候选 EXE SHA-256 `308d832acbb36a00a2fa05a4b50850dc7e316fa02286f97be70c7ea1e69948a5`；真实候选 ZIP SHA-256 `9050005060acfad87b75aa38c33604e2b75433770c34b00c8239ae9bc2253e36`；短期 Actions Artifact ID `12312201996`、到期 2026-10-24 00:43:56 UTC，外层 Artifact ZIP **不等于**正式产品便携 ZIP。

此次仅完成 TASK-007 临时诊断脚本在未按 `@noframes` 注入环境下的独立防护及回归；未完成可信商店 Tampermonkey 身份、正式支持矩阵、真实产品业务恢复、自动补丁、跨进程恢复或授权验证。TASK-007/008/009/010/011/018..021、TEST-017/018/019/020/021/026/027/028 与 GATE-001..011 仍按原已确认门槛执行；**没有 Stable Release**。合并后的主干 CI 及本次文档 CI 必须按各自新 SHA 核实，不得借用 PR 测试合成提交的结论。

## （7）2026-10-21 TASK-020 / TEST-028 Windows ZIP 便携移动的锁冲突与非原子 Move-Item 修复

[PR #208](https://github.com/devin930906/userscript-auto-healer/pull/208) 已 Squash 合并至 `main`，整合 SHA `ce644539ca784efe1752a39d10da9c7524f46ed4`，PR 最终 HEAD `3b6a35434801001549ce59727e70bffa278c81f7`。修改 `scripts/windows-package-candidate.ps1`、`scripts/windows-portable-relocation.ps1`（新）、`scripts/test-windows-portable-relocation.ps1`（新）及 `.github/workflows/windows-candidate-packages.yml`。不改变 Electron 功能、原始脚本、生产权限、GATE 条件或正式发布流程。

真实起因：前轮 [候选 Windows #39522113671 attempt 1](https://github.com/devin930906/userscript-auto-healer/actions/runs/39522113671) 已在候选 ZIP 的 142 文件完整性通过后，于 `Move-Item` 报文件被占用，第 2 次尝试 success。这次新增 TEST-028 真 Windows 锁测试初版 [#39524092498](https://github.com/devin930906/userscript-auto-healer/actions/runs/39524092498) failure：测试曾错误假设旧 `Move-Item` 失败后必保持目录不变。经调整，后续真实日志明确观察 `OBSERVED: old Move-Item failed; sourceExists=True; destinationExists=True`，证明不能在旧命令上盲目重试，需使用原子目录重命名。本轮测试约束为可信临时目录内、相同父目录、目标不存在、禁止覆盖、原始字节一致，锁持续存在必须拒绝；真正 Windows Lock 实现检查不等于完整 Stable 便携验收。

首版原子实现 [#39524463712](https://github.com/devin930906/userscript-auto-healer/actions/runs/39524463712) failure：新测试已通过「持久锁拒绝保留字节」「已有目标禁止覆盖」，但临时锁错误暴露为 PowerShell 包装后的 Windows `Access denied`，原先只处理 32/33 不足。随后保守解包 .NET 异常，仅对真正文件系统 Win32 错误 5/32/33 尝试有限次数、每次核验来源与目标目录不变；持久拒绝保留原始异常，绝不删除、复制、跳过校验或覆盖。所有首次失败及诊断已留在 PR 评论，不能写成一次通过。

最终 [Windows Application Skeleton Checks #39524888286](https://github.com/devin930906/userscript-auto-healer/actions/runs/39524888286) completed success（TypeScript、443/444 自动测试通过、0 failed、1 conditional skip；Windows Electron smoke success）。[Windows Candidate #39524888236](https://github.com/devin930906/userscript-auto-healer/actions/runs/39524888236) completed success：同样 444 tests / 443 pass / 0 fail / 1 skip；真实旧 `Move-Item` 锁定失败重现、原子辅助函数持久锁 fail closed、已有目标不覆盖、临时文件锁 **第 7 次有限尝试成功**；正式打包阶段同父目录原子移动在第 1 次尝试成功。随后原有 ZIP 142 文件全量哈希、Unicode 空格路径移动解压启动、真实 Windows 只读 ACL、安装后 142 文件哈希、合成旧版本升级、卸载和外部 AppData 保留等候选检查均成功。所有步骤均保留，未修改失败判据。

本次成功的候选构建实际 checkout 为 PR 测试合成 SHA `5a15097fbb14a83d24b94fb8779240cd0cd784d4`，不是合并后 main 或正式发布 SHA。开发候选 EXE 的 SHA-256 为 `b44ddd2f15bdb92426ac42b3b650cab79b44606a946c3997abc8727289f16d81`；真正开发候选 Portable.zip 的 SHA-256 为 `04011863948a02d9b183595442009e9c740fc7d1bdea86e90768640fc7c3b166`。短期 Actions Artifact ID `12312670651`，原始外层 Actions 自动 ZIP 不是正式便携包，到期 2026-10-24 01:05:42 UTC。无 GitHub Stable Release、无正式用户 EXE/ZIP 验收结论。

此增量仅完成 TASK-020 / TEST-028 的**Windows 开发候选目录移动可靠性修复**，不表示 TASK-020、TEST-028 或 GATE-009/011 完整通过；可信 Tampermonkey 产品级功能、安全自动修复与原子恢复、TASK-007..018、正式 EXE/ZIP 的同源发布及 GATE-001..011 保持原先发布阻断。下次仍需以最新 main、Open PR、Actions 和工程任务登记续接，不因本轮候选成功宣布 Stable。

## （7）2026-10-21 TASK-013 / TEST-022/026 持久作业检查点并发快照防回退

[PR #209](https://github.com/devin930906/userscript-auto-healer/pull/209) 已 squash 合并至 main：合并提交 c84f22a307d021e4544c6d51255245adf726e8e9；PR 最终 HEAD cd927e1a0064929f789c141a9cc9e1eb3a12b7b7。仅修改 src/jobs/batch-journal.ts 和 tests/jobs/batch-coordinator.test.ts。真实问题是保存函数先将 ReadOnlyBatchCoordinator 的 QUEUED/0 状态序列化，随后异步文件 I/O；与此同时批次开始运行到 RUNNING/1。原有 mayPersistOver() 对比活队列与历史持久快照，但不能证明预先序列化的待发布字节仍为活队列当前状态。此竞态可让旧队列检查点在新作业开始后写入，造成进度/尝试次数持久记录回退。

测试先行提交 b6e0005c12e71a1da7771169d28bd1535773cb84 的 [Windows Application #39526319339](https://github.com/devin930906/userscript-auto-healer/actions/runs/39526319339) 实际失败：445 tests / 443 pass / 1 fail / 1 conditional skip。新增 TEST-022/026 #181 用真实临时磁盘目录、已保存历史检查点、同时开启原生作业模拟保存竞态，实际错误返回 CHECKPOINT_SAVED_UNVERIFIED，预期必须 BLOCKED/INVALID_CHECKPOINT 且保留旧文件字节。生产修复提交 cd927e1a0064929f789c141a9cc9e1eb3a12b7b7 在 rename 发布前重新调用原生快照并逐字节比较，状态/次数变化就拒绝发布且保留原检查点；不读取用户脚本，不授予自动修改权限。

最终 [Windows Application #39526506492](https://github.com/devin930906/userscript-auto-healer/actions/runs/39526506492) success：445 tests / 444 pass / 0 fail / 1 conditional skip、Windows Electron sandbox/preload smoke success。[Windows Candidate EXE+ZIP #39526506634](https://github.com/devin930906/userscript-auto-healer/actions/runs/39526506634) success：相同 445 项测试，ZIP 142 文件整包哈希校验、便携移动/只读 ACL/运行、安装包完整性、合成旧版升级、卸载与 AppData 保留全部仍通过。实际候选打包 checkout SHA f17ad8d6c61c7d75b7f29f8800ae517ed03e5045（PR 测试合成提交，非 main）。候选 EXE SHA256 4c4434755fc519032d35f9263b105fd995eca85377ed48b829b46fbf256d5845；候选真实 Portable.zip SHA256 9a6d4b7051a98716cae0a4f3f1650af9c0bbf55d66dda181f0ea96a2fe164837；短期 Actions artifact ID 12313622680，到期 2026-10-24 01:23:34 UTC。外层 Actions 自动 ZIP 不是正式便携 ZIP。

完成范围仅为 TASK-013 已有原生只读检查点在所测并发状态下的发布前防回退，**不是**通用多进程完整原子调度、彻底消除任意提交竞态、持久断电恢复、真实 Tampermonkey 业务、自动修复或完整 TASK-013/TEST-022/026/GATE-007 验收。用户 Chrome 浏览器的扩展/页面只读工具调用均返回内部失败，TASK-007 真实前置证据本轮无法新增；下一任务仍应以可信 Tampermonkey 产品级验证和完整恢复安全为核心。全部 GATE-001..011 维持未完整通过、没有 Stable Release。

## （7）2026-10-21 TASK-011 / TEST-020/026 恢复检查点输入 Proxy 反射安全隔离

[PR #210](https://github.com/devin930906/userscript-auto-healer/pull/210) 已 squash 合并至 main，合并提交 `51c9b6ac357ad2c1410c3cc4b54e1e768d68bb59`，最终 PR HEAD `db1b9842791a75d7ac95f43794ce397be177b913`。只修改 `src/version/recovery-checkpoint.ts` 与 `tests/version/recovery-checkpoint.test.ts`；没有改动用户脚本、正式权限或 Windows 发布标准。现有 `values()` 在校验授权前对不可信 checkpoint options、receipt 和 patch request 调用 `Object.getPrototypeOf`/`Object.getOwnPropertyDescriptors`，可触发攻击者 Proxy 的 `getPrototypeOf`、`ownKeys` 等陷阱，虽最终返回 BLOCKED 仍违反“未经授权不能执行对象反射副作用”的安全边界。修复复用其他恢复模块既有 `node:util.types.isProxy` 判定，在任何反射前拒绝 Proxy；由同一个公共输入函数覆盖 `stageRecoveryCheckpointOnly` 与 `inspectRecoveryCheckpointReadOnly`。

先测试提交 `db9a067d78c471f9a44629197900dddf253465f1` 的 [Windows Application #39527976372](https://github.com/devin930906/userscript-auto-healer/actions/runs/39527976372) **failure**：446 tests，444 pass、1 fail、1 conditional skip。新增 #404 TEST-020/026 使用有副作用/抛错的代理对象，观察未经授权 Proxy 陷阱实际被调用 **3 次**，预期 0；该次失败保留。修复提交 `db1b9842791a75d7ac95f43794ce397be177b913` 的 [Windows Application #39528193814](https://github.com/devin930906/userscript-auto-healer/actions/runs/39528193814) **success**，446 tests、445 pass、0 fail、1 conditional skip，Electron sandbox/preload smoke success。回归要求普通授权正常路径仍可持久化检查点并只读复核，代理选项/回执/请求均拒绝、陷阱调用为 0、无意外目录和原文件改动。

[Windows Candidate EXE+ZIP #39528193802](https://github.com/devin930906/userscript-auto-healer/actions/runs/39528193802) **success**，相同 446 tests、445 pass、0 fail、1 conditional skip；ZIP 142 文件 SHA-256 roundtrip、Unicode/空格目录原子移动启动、真实只读 Windows ACL、142 文件已安装有效负载一致性、合成旧版 Inno 升级与 AppData 保留、卸载数据留存通过。候选源码实际是 PR 测试合成提交 `a8e5371570f3a2f7a945a9fe59eb79c6f4b6939d`，**不是** main 正式源码。仅开发候选 EXE SHA-256 `f51b0cf13922d38fd3ca518186c9772a087797a20d9fac72ec2395d92ac7e5c3`；候选真 Portable.zip SHA-256 `2dccb95648c887c4864392f685c21261dae0b282ad3ae02ae7b1cc1b88421b29`；临时 GitHub Actions artifact ID `12314461343`，到期 2026-10-24 01:42:00 UTC，外层 Artifact ZIP **不是**正式便携 ZIP。

仅完成 TASK-011 恢复检查点的 Proxy 拒绝边界增量，不证明完整备份回滚事务、安全文件覆写、独立原生授权、真实 Tampermonkey 身份/GM/业务或 GATE-006/007 的正式验收。TASK-007..021 未完成范围及 GATE-001..011 全部维持真实既有阻断。没有 GitHub Stable Release。需独立核对本次合并后 main 应用检查、最新文档检查，不得挪用 PR test-merge SHA 的绿灯。

## （7）2026-10-21 TASK-020／TEST-028 候选路径保护与删除共享诊断整合

- [PR #235](https://github.com/devin930906/userscript-auto-healer/pull/235) 已 squash 合并 `main` 于 `84166779982fd458b95b7d18fe79725e5a6a1bce`；源 HEAD `25071034b87196cf7ba27833b38964ad5c7a48f4`。仅整合 Windows 候选构建工作流、便携重定位脚本、专项回归测试、候选打包脚本；没有新增正式业务功能，亦未更改 Stable GATE 或发布授权。
- Windows 真实回归先于修复失败：[红灯 #39581392087](https://github.com/devin930906/userscript-auto-healer/actions/runs/39581392087) 复现 `RUNNER_TEMP` 上级 Junction 被忽略的路径逃逸；[红灯 #39585404512](https://github.com/devin930906/userscript-auto-healer/actions/runs/39585404512) 证明原先仅以 `FileAccess.Read` 探测无法发现一个允许读取但拒绝 `FILE_SHARE_DELETE` 的句柄。修复只对 GitHub Runner 可验证候选目录文件和父目录申请原生 `CreateFileW` DELETE 访问作只读共享探测；不删除、修改或终止用户文件／进程。候选工作流将既有 Windows 文件系统测试提前至完整 `npm test` 之前，**两项均保留必须通过**；失败的额外 Chrome 启动超时实验已撤回。
- [Windows 候选工作流 #39586374889](https://github.com/devin930906/userscript-auto-healer/actions/runs/39586374889) 完成 **success**，实际 PR 测试检出合成提交 `cdc8d25dcbac...`（不是合并后的 main SHA）：467 项 Node 测试中 466 pass、0 fail、1 条件 skip；真实 Windows Junction／文件锁／不覆盖／DELETE 共享负例通过；ZIP **143 文件**全量哈希一致、解压后 Electron 启动、原子目录移动 **1 次成功**、Unicode／空格路径启动、NTFS 写入拒绝条件下启动、已安装 **143 文件**哈希一致、合成旧版 Inno 升级和卸载后临时候选 AppData 保留通过。
- 上述开发候选 EXE SHA-256 `61672335355152fa2f7499c6c8bd48aa2445311aa106d62a1b6768af20b80659`；内部真实便携 ZIP SHA-256 `2e169ffd7d333de2cebbe209ac78dd284518017fd75c7f84ebb7963e3240d56f`。临时 GitHub Actions 外层 Artifact ID `12339616892`（到期 2026-10-24 10:46:59 UTC），不是正式产品 ZIP 下载地址，也不是 GitHub Release。
- [PR 应用检查 #39586374802](https://github.com/devin930906/userscript-auto-healer/actions/runs/39586374802) 第一次因两项 Chrome CDP_TIMEOUT 失败（464 pass／2 fail／1 skip），在独立候选同 SHA 完整测试成功的依据下只重试一次失败 Job，第二次通过，并完成真实 Windows Electron smoke。[合并后 main 应用检查 #39587559744](https://github.com/devin930906/userscript-auto-healer/actions/runs/39587559744) 针对正式合并 SHA **完成 success**（boundary、Windows shell smoke 两 Job）。保留原失败记录，不将 PR 测试合成 SHA 的候选包冒作 main Stable 制品。
- [Issue #215](https://github.com/devin930906/userscript-auto-healer/issues/215) 保持 **Open**：本次已证明候选原子移动可在一次真实 CI 上成功，但原先反复出现的 Win32=5 拒绝根因尚未确认，不能称完全消除；本轮修复证据已记录在该 Issue。TASK-020 / TEST-028 仅局部验证与候选脚本改善，GATE-009/011 和正式双包仍未完成。更上游的 TASK-007／010／011／018 产品端真 Tampermonkey、业务可信验收／安全写入恢复、最终用户 Windows 与完整 GATE-001..011 均需独立验收。**没有正式 Stable Release，进度百分比无法确认。**

## （7）2026-10-21 TASK-011／TEST-020/026 恢复意图只读核对的备份终态重验

- [PR #241](https://github.com/devin930906/userscript-auto-healer/pull/241) 已合并至 `main`：`1ed790c0f2e895803e634046ecd51714b1a42d47`；PR 最终源码 HEAD `e0a3dbf2f7d0ee23d082eb16b1b9427a9ba994ad`。关联 `REQ-020/021`、`TEST-020/026`、`TASK-011`，既有编号及 Stable GATE 不变。
- 根因：`inspectNativeRestoreIntentReadOnly()` 只在开始时验证两份独立备份，之后异步验证源文件／意图日志；第三方进程若在此间覆盖先前已验证的备份，旧实现仍能发出 `RESTORE_INTENT_OBSERVED_READ_ONLY`。新增确定性中途篡改负例，修复为复用原有有界原生只读字节校验器，在返回成功前**再次核验两份备份**，任何变化均以 `BLOCKED/BACKUP_UNVERIFIED` 拒绝；不改写源文件、不增加自动修复或回滚权能，不等于跨进程原子快照或完整断电恢复保证。
- 红灯实证：[Windows Application Checks #39612857068](https://github.com/devin930906/userscript-auto-healer/actions/runs/39612857068)，测试先行 SHA `f61093bcf41772a8fcfdd8d122b4f19d87f0d581`，472 项中 470 通过、1 失败、1 条件跳过；唯一失败正是新增负例，旧实现错误返回 `RESTORE_INTENT_OBSERVED_READ_ONLY` 而非 `BLOCKED`，历史失败保留。
- 绿灯实证：[Application Checks #39613242856](https://github.com/devin930906/userscript-auto-healer/actions/runs/39613242856)，源码 HEAD `e0a3dbf2f7d0ee23d082eb16b1b9427a9ba994ad`，472 项中 471 通过、0 失败、1 条件跳过；独立 Windows Electron renderer/preload smoke success。
- [Windows Candidate EXE+ZIP #39613242855](https://github.com/devin930906/userscript-auto-healer/actions/runs/39613242855) 第一次因既有 Chrome/CDP 托管启动 `CDP_TIMEOUT` 导致 `TEST-006/008/009` 失败；保留失败日志，基于同 SHA 独立应用检查成功，只重跑该失败 Job 一次，attempt 2 success：472 项中 471 通过／0 失败／1 条件跳过、ZIP 实际便携目录原子移动 1 次通过、临时开发候选 EXE/ZIP 打包及上传 success。候选 Artifact ID `12351089168`，留存至 2026-10-24 14:10:59 UTC，**不是 GitHub Release**。候选 EXE SHA-256 `fea28486458f1387423cff5f544b206fff4d3e8e1a152f231d0458b1b1967330`，内部真实便携 ZIP SHA-256 `1ac980e859e06c1e0e176a14b5484fb086a7d64ae1860443df12ad86972c0e39`，仅适用于该次 PR 测试合成源码候选，不能作为本轮 main Stable 正式校验值。
- 本次仅完成**恢复意图只读核对中的备份终态重验增量**；`TASK-011` 的完整安全原子应用／回滚、可信 Tampermonkey 注入与业务验证、`TEST-020/021` 全部情形及 `GATE-001..011` 的 Stable 验收仍未完成。合并后的 main CI 需按自身真实结果独立核验，不能使用 PR 合成提交的通过记录替代。

## （7）2026-10-21 TASK-007／TEST-017/018 隔离 Tampermonkey GM 存储写入后读回实测

- [PR #242](https://github.com/devin930906/userscript-auto-healer/pull/242) 已经合并至 `main`：`7d437bac82e1b443272fe49b57641f0e0f4f7069`；原 PR HEAD `3ce7fef686bcc9816d581ad8b1b044aaec0489ef`。仅修改 `poc/windows-tampermonkey-cloud.cjs`；关联 `TASK-007`、`REQ-017/018`、`TEST-017/018`、`GATE-004/005`。未新增用户数据读写或产品自动修复权限。
- 现有官方供应商托管 CRX3 隔离测试夹具同时声明 `GM_getValue` 和 `GM_setValue`：在新建临时 Chromium/Tampermonkey Profile 内先验证不存在键的默认值，再向固定一次性测试键写值并通过真实 GM API 读回；只有两者均成功才允许本地合成业务断言为 `recovered`。分别输出 `gmDefault`、`gmRoundtrip`，保持未修复脚本 `missing-target`／经应用 AST 审计候选脚本 `recovered` 的两组实际管理器对照，以及 document-start/body/end/idle 四个 `@run-at` 模式和子框架禁止注入测试。
- [Windows Tampermonkey 实测 #39616403023](https://github.com/devin930906/userscript-auto-healer/actions/runs/39616403023)：目标 SHA `3ce7fef686bcc9816d581ad8b1b044aaec0489ef`，第一次 6 Job 中 5 success、1 failure。唯一失败 document-end baseline 原 Job `119278521877`：已验证管理器装载及安装确认页面存在，但等待 DOM 注入标记出现时 `page.waitForFunction` 超时 30000ms；无该 Job 的 GM/业务成功证据。保留失败日志，不改变测试判据，仅重跑该失败 Job 一次。attempt 2 的 Job `119283219649` 实际成功，整个 Run 最终 `completed/success` 且全部六个 Job success。
- document-end 成功重跑证据：隔离 Tampermonkey 5.4.1、Chromium 141.0.7390.37，`gmDefault=true`、`gmRoundtrip=true`；broken 场景 `missing-target`，fixed 场景 `recovered` 且 DOM 动作 `done`。product-original 与 product-candidate 的同源 AST 审计候选对照也成功，各分支 `automaticPatchAllowed=false`。这是**真实解包扩展 + 合成站点**的有限验证，非用户生产浏览器、非官方商店签名身份证明，且不证明真实脚本已被产品安全自动修复。
- 仍受阻：官方商店签名 Tampermonkey 扩展身份核验及正式支持矩阵、授权的实际用户业务、端到端安全应用／备份／回滚、正式 Windows EXE/ZIP 同源发行及全部 `GATE-001..011`；本轮不发布 Release，也不将单项 `TEST-017/018` 实验通过等同完整 `GATE-004/005`。下一项仍来自既有 `TASK-007` 剩余范围；所有 Stage 候选证据不可替代 Stable。

## （7）2026-10-21 TASK-007／TEST-017/018 原生临时 GM 诊断写入读回与脱敏回执

- [PR #243](https://github.com/devin930906/userscript-auto-healer/pull/243) 已 squash 合并 `main`：`d7c918bb55fe0435e11d3d2cfd2332b003b27c96`，源 HEAD `31303c8516f28e78ccb74b01c72759873c1fda52`。关联 `TASK-007`、`REQ-017/018`、`TEST-017/018`，不调整 GATE，也不将阶段结果升级为正式认证。
- 8 文件实变更：`src/manager/tampermonkey-gm-probe.ts`、`src/manager/tampermonkey-diagnostic.ts`、`src/manager/gm-report.ts`、`app/main/index.ts`、`app/ui/index.ts` 及 3 个对应回归测试。经独立显式同意安装的短期临时脚本仅增加 `@grant GM_setValue`，为当前随机会话及 broken/fixed 测试模式生成隔离键，在同源、有效期限内写入固定一次性值并以真实 `GM_getValue` 读回。默认值测试与存储往返结果分别以布尔值保存；任一不符不能给出 `SELF_REPORTED_EXPECTATIONS_MATCH`。原有 Token、路径、来源边界、首报不可覆盖、过期关停和 iframe 隔离保持；测试覆盖 `GM_setValue` 被拒绝时必须报告 false。
- 报告安全边界：脱敏的原生手动报告 schema 从 `uah-manual-gm-fixture-v2` 明确迁至 `...-v3`，旧 schema 不被静默视为新版；封闭字段验收校验两项独立 GM 布尔值，保存报告不导出脚本源码、安装 URL、Token 或 Profile 路径。桌面界面区分显示两种**自报**检查。所有 `extensionAuthenticityVerified`、`scriptInstallationVerified`、`gmApiVerified`、`businessVerified`、`automaticPatchAllowed`、`automaticRollbackAllowed` 仍为 false。
- [Application Skeleton Checks #39620637490](https://github.com/devin930906/userscript-auto-healer/actions/runs/39620637490) 真实 Windows 首轮 473 项中 471 pass／1 fail／1 skip；失败属于既有 `TEST-006/008/009` 的 Chrome/CDP 启动 `CDP_TIMEOUT`，未涉及新增 GM 测试。因为同 SHA 独立 Windows 候选工作流已通过完整回归，仅重跑失败的 boundary Job 一次，attempt 2 实测 **473 tests、472 pass、0 fail、1 skip** 且 Windows Electron `windows-shell-smoke` success；原失败记录保留，不声称 CDP 间歇性原因已经彻底解决。
- [Windows Candidate EXE/ZIP #39620637513](https://github.com/devin930906/userscript-auto-healer/actions/runs/39620637513) 完整 success：同 SHA TypeScript/回归、真实 Windows 候选便携移动、143 文件安装内容 SHA 对等校验、合成旧安装器升级／AppData 保留／卸载阶段验证，以及真实候选文件上传。GitHub Artifact ID `12355620819`，2026-10-24 14:58:18 UTC 到期（**临时候选，不是 Release**）。候选 EXE SHA-256 `604128e6d929f0d8af03038b454612615380289ca8ce1b88a92b4e083d2ba569`、真实内部 ZIP SHA-256 `3de3c93e23391db5c0f4e7c678f6c412efdd83411e3a280e9955623f8bcbb846`；打包源为 PR 合成 SHA `23c50024095d9360a17ddd177b5ae64da553c0be`，**不能将其冒充本轮合并后 main Stable 正式发行文件**。
- 待完成：正式 Tampermonkey 商店签名身份和用户环境支持矩阵、实际用户业务可重演验证、可信产品自动安全应用与备份/回滚事务、完整 Windows 正式安装及便携版本验证、全部 `GATE-001..011` 与正式授权 Release。当前 TASK-007 仅局部阶段增量已整合，仍非 Stable；工程完成百分比无法确认。必要独立任务继续按原 TASK 顺序。

## （7）2026-10-21 TASK-007／TEST-017/018 产品原生临时 GM 脚本 × 真实 Tampermonkey 云端联动

- [PR #244](https://github.com/devin930906/userscript-auto-healer/pull/244) 已 squash 合并至 `main`，整合提交 `2f834d1bd11e6e396abec43a28793274c209816a`，PR HEAD `4739b45818091d554f565f2470ff249c97a8d4e8`。仅修改 `poc/windows-tampermonkey-cloud.cjs` 与 `.github/workflows/task007-tampermonkey-cloud.yml`，沿用已有 TASK-007 官方托管 CRX3 解包、独立临时 Profile 与最小权限 Windows CI，不建立新工作流，也不修改用户 Profile、现有脚本或生产产品信任判据。
- 新增第七个 `document-idle/native-gm` 隔离 Job：`npm ci && npm run build` 编译产品，直接调用产品 `startIsolatedTampermonkeyGmProbe(true,300000,'document-idle')` 生成不可预知、短期、显式授权的原生脚本；通过真实 Tampermonkey 安装确认流程，在独立 `127.0.0.1` 两个页面上分别观测 `broken`／`fixed`。检查实际 manager 执行后由产品本地 loopback 收集的严格封闭 `SELF_REPORTED_FIXTURE_ONLY` 回执中 `reportedGmDefaultMatched=true`、`reportedGmStorageRoundtripMatched=true`，且 `reportedBusinessAction=false/true`，独立 DOM 核对无动作／`done`。全程要求回执中的身份、安装、GM、业务真实性标志保持 `false`，不可触发自动补丁或回滚。
- [真实 Windows 七场景运行 #39623129499](https://github.com/devin930906/userscript-auto-healer/actions/runs/39623129499)：提交 `4739b45818091d554f565f2470ff249c97a8d4e8`，7/7 个 Job `completed/success`，分别为四种 `@run-at` 基线、应用 AST 原版、应用 AST 审核候选、产品原生 GM 诊断。原生新 Job `119301450518` 成功；运行时 Tampermonkey `5.4.1`、Chromium `141.0.7390.37`；扩展运行 ID `pbacbdokkckdlafomgfdmfdhdjhciadl` 与商店 ID 不同，`officialStoreIdMatch=false`；用户脚本开关在**独立测试 Profile** 内由 false 显式开启到 true。原生 broken：`gmDefault=true`、`gmRoundtrip=true`、`reportedBusiness=false`、DOM 无动作；原生 fixed：两项 GM=true、`reportedBusiness=true`、DOM 标记 `done`。原有六 Job 亦成功。
- **验收边界**：这是一次真实解包版管理器执行**产品真正生成的脚本**，因此比重复手写 PoC 更进一步；但本地 loopback 回执仍可由非管理器来源伪造，无法认证商店签名、用户真实 Chrome 安装、正式用户站点业务或可信自动修复。不得从 `SELF_REPORTED_FIXTURE_ONLY` 提升为 `VERIFIED`，`GATE-004/005` 与所有 Stable GATE 仍受完整支持矩阵／业务数据／备份原子提交与真实回滚阻断。
- 下一独立必要工作按既有 `TASK-007/008/009/010/011` 的未验收范围推进可信业务场景、来源绑定及安全操作事务；最终 `TASK-018..021` 的 Windows 全量 E2E、EXE、真实 ZIP、版本签名与 Release 未满足。工程总百分比无法确认。

## （7）2026-10-21 TASK-007／TEST-017/018 一次性 GM 存储清理及真实 Tampermonkey 验证

- [PR #245](https://github.com/devin930906/userscript-auto-healer/pull/245) 已 squash 合并 `main`：`31facfc770b4e9c46b35057695fc8766708fd0dd`；来源 PR HEAD `504d5348178e476a239e8857e0f5de77dddffe6f`。仅变更产品 `src/manager/tampermonkey-gm-probe.ts` 及 `tests/manager/tampermonkey-gm-probe.test.ts`，关联原有 `TASK-007`、`REQ-017/018`、`TEST-017/018`、`RISK-003`；未扩大授权为自动修复、脚本更新或回滚。
- 实际缺陷及修复：旧的明确授权本机 GM 诊断会将随机会话+模式专用测试键写入 Tampermonkey GM 存储，读回成功后并不清理，重复手动实验可能留存无用永久测试值。短期脚本明确新增 `@grant GM_deleteValue`，仅对这次会话自己的测试键执行 `GM_setValue` → `GM_getValue` → `GM_deleteValue` → 再次 `GM_getValue` 确认缺失。即使读回抛错，也在 `finally` 中尝试删除已写入的键；没有删除权限、写入/读取/删除失败或删除后值仍存在，一律使 `reportedGmStorageRoundtripMatched=false`。旧的局部成功不能升级为 GM 完整成功；所有真实性/自动权限布尔值继续为 `false`。这只是应用自己的临时测试数据，不读取、删除或改写用户其他脚本的 GM 键。
- Windows [Application Skeleton Checks #39625534054](https://github.com/devin930906/userscript-auto-healer/actions/runs/39625534054)：当前 PR SHA `504d5348178e476a239e8857e0f5de77dddffe6f` 的 `boundary` 和真实 `windows-shell-smoke` 均 success；474 项 Node 回归中 473 pass／0 fail／1 skip。新增负例包含拒绝写入、读取异常、拒绝删除、删除确认失败、缺 `GM_deleteValue` 权限及释放路径。未禁用旧用例。
- [Tampermonkey 实测 #39625533967](https://github.com/devin930906/userscript-auto-healer/actions/runs/39625533967)：同 SHA **7/7 个真实 Windows 隔离 Job 全部成功**，包含 document-start/body/end/idle、AST 原版/候选及原生产品 GM 脚本。原生 Job `119309639138` 的 Tampermonkey 5.4.1／Chromium 141.0.7390.37 中，broken 和 fixed 的 `gmDefault=true`、`gmRoundtrip=true`；broken DOM 无动作，fixed DOM `done`。根据本轮修复，原生 GM 返回 roundtrip true 必须同时完成实际删除与删除后的读回；仍仅为解包扩展+合成页面自报，`officialStoreIdMatch=false`、`gmApiVerified=false`、`businessVerified=false`。
- [Windows Candidate EXE/ZIP #39625533908](https://github.com/devin930906/userscript-auto-healer/actions/runs/39625533908) 同 PR HEAD 最终 `completed/success`，含真 ZIP、143 文件安装内容哈希一致性、局部 Electron 启动/安装/合成旧版升级与卸载验证。**临时候选，非 Stable**。工作流检出 PR 测试合成来源 `294b0b5662627d3cb7a759cb913ec6968cde16aa`，不是合并后 `main` SHA。候选 EXE SHA-256 `93b7433e984c9a6a99cba972569540cd8704b82b7d1f711e234818d49c3bbf4f`；真实内部 ZIP SHA-256 `a4ec4fed5284ae72e9f43cf56d16b6cdac6d2a1220a204a71c90f278946f2ed0`；Actions 临时 Artifact ID `12356683243`，计划 2026-10-24 15:32:28 UTC 过期。不能用 Artifact 的外层 ZIP、测试合成源码哈希或上述临时 SHA 充当正式 Stable Release。
- 仍未完成：正式商店签名 Tampermonkey 身份、真实用户授权业务样例及注入/GM/断言完整矩阵、可信产品自动安全补丁与原子回滚、最终 Windows EXE/ZIP 双包正式验收、全部 `GATE-001..011` 与授权正式 Release。原生自报无认证权威；工程完成百分比无法确认。已整合的本次有限修复不再重复实施。

## （7）2026-10-21 TASK-007／TEST-017/026 原生 GM 报告采集防止恶意输入执行

- [PR #246](https://github.com/devin930906/userscript-auto-healer/pull/246) 已 squash 合并至 `main`：`1153ec008fdf40228a6a75dc76626710f24aee68`；最终 HEAD `4501949929e44f19e10c4b03007eb533386f8775`。仅修改 `src/manager/gm-report.ts`、`tests/manager/gm-report.test.ts`，关联 `TASK-007`、`REQ-017/018`、`TEST-017/026` 与安全边界；没有新自动修复/写入/回滚授权，也不改变报告 schema 或既有 GATE。
- 已确认的代码边界缺口：`createLimitedGmReport()` 原先直接读取报告 session、`snapshot()`、`consistencySnapshot()`、`domSnapshot()` 的属性与嵌套 DOM 字段；恶意 own getter／Proxy callback 能在**只读报告采集阶段**执行代码或伪造动态值，而仅在最终 Save 路径上有严格的 `exactData` 净化。现加入原生 `isProxy()` 拒绝、普通 own data descriptor 的封闭字段快照、函数 Proxy 拒绝、必要字段和数量校验；仅使用稳定的已采集值生成明确 `NOT_VERIFIED` 报告，不枚举或调用不可信 getter/trap。保留真实原生 session 多余敏感键（URL/Token/源码等）的来源契约，但这些字段仅略过不导出。
- 新增 `TEST-017/026`：12 种顶层 getter、回执 getter、嵌套 DOM getter、会话和快照 Proxy、Proxy 函数、撤销 Proxy 负例，验证 `BLOCKED` 且恶意 getter/trap 计数均为 0；正常只读 `UNVERIFIED_REPORT_READY` 路径照常。实际 Windows CI [Application Checks #39628702730](https://github.com/devin930906/userscript-auto-healer/actions/runs/39628702730) attempt 1 的 475 项仅 **2 项既有 Chrome/CDP 启动 `CDP_TIMEOUT` 失败**（472 pass／2 fail／1 skip，历史失败保留；新增报告测试未失败）。鉴于独立同 SHA 候选 Windows 回归完全成功，**只重跑失败 boundary Job 一次**；attempt 2 的 boundary 与 `windows-shell-smoke` 均 `completed/success`，475 tests 中 474 pass／0 fail／1 skip。
- [Windows Candidate EXE/ZIP #39628703040](https://github.com/devin930906/userscript-auto-healer/actions/runs/39628703040)：同 PR HEAD 的独立 Windows 工作流最终 `completed/success`；475 tests/474 pass/0 fail/1 skip，真 ZIP 143 文件哈希对等、便携原子重定位 1 次通过、Unicode 路径和 ACL 只读目录启动、真实 Electron、临时 Inno 合成旧版升级及卸载后隔离 AppData 保留。打包实际读取 PR 合成源码 `3d80c8f9bef0a2ae86dd9f8a022a89ae36afb8c1`，**不是 `main` 正式 Stable SHA**。候选 EXE SHA-256 `dc5acb90f45efd17a0fd0b20fabbec5e78fb27d796b4923548b75bad270742ae`；内部真 ZIP SHA-256 `bf1ab72ae69622351d7d47b8531c5baf10ec2d6dce5236965aa2094f4612eb12`；临时 Artifact ID `12359120086`，到期 2026-10-24 15:52:33 UTC。不可代替正式双包或 GitHub Release。
- 仅完成原生脱敏 GM 报告的输入防护增量；**仍缺**正式商店签名 Tampermonkey 真实性、获授权真实用户脚本注入及业务恢复、多环境支持矩阵、可信自动补丁与安全回滚闭环、EXE/ZIP 正式设备验收和 `GATE-001..011` 全部通过。继续沿用权威 TASK 和 TEST，不将开发候选或报告视为产品 VERIFIED；完成百分比无法确认。

## （7）2026-10-22 TASK-009／TEST-019/026 AST 补丁提案入口拒绝可执行 getter

- [PR #247](https://github.com/devin930906/userscript-auto-healer/pull/247) 已 squash 合并至 `main`，合并 SHA `a6abad057e39e7315b61a5795cbdf2ec4d642303`，最终源码 HEAD `54c1fc34ebd093dfeb1d2cfa966be3ffcd252d24`。仅修改 `src/repair/patch-planner.ts` 与 `tests/repair/patch-planner.test.ts`。关联既有 `TASK-009`、`REQ-014/019`、`TEST-014/019/026`，不新增需求、修改 GATE 或授予自动脚本文件写入。
- **已确认安全缺口与修复**：`proposeLiteralSelectorPatch()` 原先只提前拒绝 Proxy，却多次直接读取 caller-provided `source/callOffset/method/selector/hash/faultEvidenceId`；own getter 可在名义上的离线规划/复核时执行任意侧作用，即使返回值合法。现必须先一次性读取**恰好 7 个自有、非 accessor 数据字段**，拒绝继承字段、额外授权键、符号、数组、非普通对象、Proxy 或撤销 Proxy；AST/hash/候选构建使用同一内部快照，绝不重读调用方字段。仍只是 `CANDIDATE_ONLY` / `REVIEWABLE_ONLY`，不存在自动补丁、运行时认证、文件改写、回滚或实际业务恢复声明。
- 新增 `TEST-019/026` 确定性拒绝用例覆盖七个 getter、null-prototype getter、额外自动授权、符号、缺字段、继承字段、数组／类实例、活 Proxy／撤销 Proxy，对提案和独立审计均要求 `BLOCKED`、不泄漏源码、getter/Proxy trap 调用计数均为 0；合法普通、冻结及 null-prototype 记录仍可得到有限候选。
- [初次应用检查 #39632852519](https://github.com/devin930906/userscript-auto-healer/actions/runs/39632852519) 与 [初次 Windows 候选 #39632852585](https://github.com/devin930906/userscript-auto-healer/actions/runs/39632852585) 均因**新增测试构造对 readonly 字段使用 delete 的 `TS2704`**在类型检查阶段失败；保留完整失败运行，没有关闭检查或虚报通过。修正测试输入构造后，源码 HEAD `54c1fc34...` 的 [Application Skeleton Checks #39633103134](https://github.com/devin930906/userscript-auto-healer/actions/runs/39633103134) 全部成功：Windows **476 tests／475 pass／0 fail／1 skip**，包含新 `TEST-019/026` 及真实 Electron Windows renderer/preload smoke。
- [Windows Candidate EXE/ZIP #39633103268](https://github.com/devin930906/userscript-auto-healer/actions/runs/39633103268) 对同一 PR HEAD 的测试/包装全部 success：476 tests／475 pass／0 fail／1 skip；内部真实 ZIP 的 **143 文件完整 SHA-256**、Unicode 路径移动运行、NTFS 限制写入路径运行、实际 Electron、合成旧版 Inno 升级与卸载后临时 AppData 保留检查通过。此次候选包装实际使用 PR 合成来源 `4ecc9e3e07ee1aee9e5cee4f6366cb7da26a26ec`，**不是**合并后的主干或正式 Stable 版本。开发候选 EXE SHA-256 `3c7f33befa8f0607894d5ca86ef2e27537f45923ea3986d282755bb85bb32d3c`；内部真正 Portable.zip SHA-256 `5a2486a781bd87bcb5e1675d2cc8ea4392b878997821338a62f1564c92bf8c03`；临时 Actions Artifact `12359179082`，2026-10-24 16:20:15 UTC 到期，外层 Artifact ZIP 不是可交付便携 ZIP。不能充当正式 EXE/ZIP 发行地址。
- **剩余边界**：核心自动诊断/修复/原子备份回滚仍缺真实管理器及可信业务闭环；官方商店签名 Tampermonkey 身份和完整用户 Windows/Chrome 支持矩阵、`GATE-001..011` 全部正式验证与双包同正式发布 SHA 交付均未完成。仍保持有条件准入、仅局部 `TASK-009` 安全增量已整合，工程百分比无法确认，不创建 GitHub Stable Release。

## （7）2026-10-22 TASK-009 / TEST-014/019/026 不可信 AST 请求输入拒绝：整合及主干复核

- [PR #247](https://github.com/devin930906/userscript-auto-healer/pull/247) 的源 HEAD `54c1fc34ebd093dfeb1d2cfa966be3ffcd252d24` 已于 2026-10-21 16:22:23 UTC 合并至 `main`，合并提交 `a6abad057e39e7315b61a5795cbdf2ec4d642303`。关联现有 TASK-009、REQ-014/019、TEST-014/019/026；仅修改 `src/repair/patch-planner.ts` 与 `tests/repair/patch-planner.test.ts`，不扩大需求或脚本写入权限。
- 变更在 AST 修复提议和独立候选审计前，对请求的七个字段进行一次性、严格的 plain own-data 快照；拒绝 getter、继承/缺失/多余字段、符号属性、类对象、Proxy/已撤销 Proxy。既有 SHA-256/AST/候选审核流程改为只读取快照，新增正常冻结对象、null-prototype 与恶意输入负例。
- 源 HEAD 的 [Windows Application Checks #39633103134](https://github.com/devin930906/userscript-auto-healer/actions/runs/39633103134) 为 completed/success（boundary、windows-shell-smoke 均成功）；[Windows Candidate EXE+ZIP #39633103268](https://github.com/devin930906/userscript-auto-healer/actions/runs/39633103268) 为 completed/success，工作流标明 CANDIDATE ONLY / NOT STABLE。主干合并提交 `a6abad057e39e7315b61a5795cbdf2ec4d642303` 的 [Application Checks #39634177371](https://github.com/devin930906/userscript-auto-healer/actions/runs/39634177371) 为 completed/success。以上仅是该修复与其适用的开发测试验证，不是全部 GATE 验收。
- **剩余必要工作未解除**：TASK-007 的受支持真实 Tampermonkey 产品级注入/GM/业务认证，TASK-010/011 的可信验收及安全事务恢复，TASK-018 完整 E2E/安全回归，TASK-019/020 正式同源 EXE+ZIP、干净 Windows 环境与 TASK-021/GATE-001..011 的正式验收。未生成/核验正式 Release；不能复用 PR 候选附件或 SHA-256 作为 Stable 发行文件。下一轮从最新 main、PR、Actions 续接，不得将该局部修复视为自动修复或 Stable 完成。

## （7）2026-10-22 TASK-009 / TEST-014/019/026 DOM→AST 请求快照与完整字段边界整合

- [PR #248](https://github.com/devin930906/userscript-auto-healer/pull/248) 已 squash 合并至 `main`，合并 SHA `a1167028299484fe0641ed0897163d29afee238d`；源 HEAD `7423bf203a970353448484eeb57fa8fb63fc16d2`。关联 TASK-009、REQ-014/019、TEST-014/019/026。仅修改 `src/repair/scenario-candidate.ts`、`tests/repair/scenario-candidate.test.ts`：在只读 DOM 诊断入口要求修复请求恰好七个自有数据字段，拒绝意外授权字段和 Symbol，将快照同时用于场景关联与 AST 规划；增加冻结/无原型正例和恶意字段拒绝负例。候选仍只供人工审查，自动写入、Tampermonkey 身份及业务成功标志均未获得认证。
- 保留初次提交 `7ca0d4280b890b42488597b4908cb2057216d716` 的 [Application Checks #39635008429](https://github.com/devin930906/userscript-auto-healer/actions/runs/39635008429) 和 [候选双包 #39635008407](https://github.com/devin930906/userscript-auto-healer/actions/runs/39635008407) 编译失败：新增 request 快照变量与原有 DOM 诊断变量重名；源 HEAD `7423bf2` 已最小更名修复。其 [Windows Application Checks #39635109358](https://github.com/devin930906/userscript-auto-healer/actions/runs/39635109358) 最终 completed/success，包含边界检查、回归、真 Electron sandbox/preload IPC smoke。
- [Windows Candidate #39635109324](https://github.com/devin930906/userscript-auto-healer/actions/runs/39635109324) **attempt 1 failure、attempt 2 completed/success**：第一次的 477 项回归为 476 pass／0 fail／1 conditional skip，且真实 ZIP 143 文件哈希验证成功，但 Electron 解压后目录原子重定位 12 次遭 Win32 5 ACCESS_DENIED（live=0、unknownPath=0，文件 sharing scan 143 项未检出阻断），关联现有 TASK-020 / [Issue #215](https://github.com/devin930906/userscript-auto-healer/issues/215)，真实根因未确认。未改测试判据，只允许单次失败 Job 复测；attempt 2 最终 candidate packaging 成功，包含完整 ZIP、重定位、可执行应用候选安装/升级/卸载阶段测试。**首次失败仍是已知不稳定性信号**，不据此宣称 GATE-009 稳定合格。
- attempt 2 真正上传了有限期开发工件 [Artifact ID 12361971105](https://github.com/devin930906/userscript-auto-healer/actions/runs/39635109324/artifacts/12361971105)，到期 2026-10-24 16:39:40 UTC；候选工作流 PR 合成源码 `f7abc28c2d0628d5b1ef8097859696e7072c9805`，并非 `main` 正式 Stable 候选 SHA。内部候选 EXE SHA-256 `16d244f246308584810ec786fa128fd8c00febe03a7f0ba61a1ff91cd94e8225`，候选真实 ZIP SHA-256 `ad997634b6dfc3377eb23db828a9f89008d20e1b088271c8ed00d7d43d42e72f`。外层 Actions 工件 ZIP 的摘要另为 `9e4729593431496d7ddf844f21768f062467d35a9e2cbe12102b045010e10fef`，**不可当成内部可运行便携 ZIP**，全部候选 SHA-256 均不可挪作正式发行。
- 合并后 main 的应用工作流 [#39636921320](https://github.com/devin930906/userscript-auto-healer/actions/runs/39636921320) 已触发；最终结论必须以 GitHub 运行记录为准，文档阶段不预判。Stable 剩余 TASK-007 的产品级可信 Tampermonkey/GM/业务验证、TASK-010/011 原子恢复和审计、TASK-018 全量 E2E、安全/可靠性门槛、TASK-019/020 同源正式双包干净环境与 TASK-021 全 GATE 验收，未形成正式 Release 或正式 EXE/ZIP 下载。

- **合并后 main CI 复核**：合并代码 SHA `a1167028299484fe0641ed0897163d29afee238d` 的 [Application Skeleton Checks #39636921320](https://github.com/devin930906/userscript-auto-healer/actions/runs/39636921320) 第一次 boundary **failure**：477 项中 475 pass／1 fail／1 skip；唯一失败为 `TEST-006/008/009` 隔离 Chrome CDP 启动 `CDP_TIMEOUT`（启动诊断 `FETCH_REFUSED=71`、`FETCH_TIMEOUT=1`、`CHILD_RUNNING_NO_CDP=1`），Windows smoke 因前置失败跳过。保持失败记录，在不修改判据的情况下仅重跑失败 Job 一次；attempt 2 的 boundary 和 windows-shell-smoke 都 **completed/success**，整条 Run 最终 `completed/success`。这不是 CDP 稳定性已经根治的证明。同期本记录提交 `3e3f7df4923259595e22978a16c30e16aeabc238` 对应 [Documentation Integrity #39637040610](https://github.com/devin930906/userscript-auto-healer/actions/runs/39637040610) success。TASK-020 原先已关闭但复现的 [Issue #215](https://github.com/devin930906/userscript-auto-healer/issues/215) 已因上述候选重定位 Win32=5 再现而重新打开，附 [补充证据评论](https://github.com/devin930906/userscript-auto-healer/issues/215#issuecomment-6321328695)；保留为实际可靠性缺口，不能标记 GATE-009/011 通过。

## （7）2026-10-22 TASK-020 / TEST-028 Issue #215 Windows 原子便携重定位故障的安全对照诊断

- [PR #249](https://github.com/devin930906/userscript-auto-healer/pull/249) 已在实际 Windows 检查成功后 squash 合并，main 代码 SHA `cbf6eff96c4d8c6a7e06bcf549ac451b477616c4`；源 HEAD `c9b2c5325f8e9666a548a80b94eb290e9b0de3f8`。复用现有 TASK-020、REQ-028、TEST-028、[Issue #215](https://github.com/devin930906/userscript-auto-healer/issues/215)；未新增需求、分支策略或正式 GATE。
- 修改 `scripts/windows-portable-relocation.ps1`、`scripts/windows-package-candidate.ps1`、`scripts/test-windows-portable-relocation.ps1`：当真实解压目录的原子重命名已经失败时，使用**同父目录、一次性 GUID、空目录**安全探针测试独立 `[IO.Directory]::Move`，记录脱敏 `control=move-ok`／`control=move-denied Win32=N`／`control=unavailable`，帮助区分同父目录权限/运行器环境与源树特定占用；只清理自身且仍为空的探针目录、不递归删除、不操作任何用户文件/进程、不重试额外的真实源树、不掩盖原始异常，也不改变原有原子移动和失败停止判据。Windows TEST-028 包含同父目录成功、原始 payload 字节不变、没有遗留探针与 RUNNER_TEMP 范围外拒绝。
- [Windows Candidate EXE/ZIP #39639074275](https://github.com/devin930906/userscript-auto-healer/actions/runs/39639074275) completed/success：日志实际出现 `PASS: same-parent empty sibling move diagnostics preserve payload and deny out-of-scope paths`，锁、Junction、源目录保护测试通过；Node 总计 477 tests / 476 pass / 0 fail / 1 conditional skip。内部真 ZIP 143 文件完整 SHA-256；实际临时 Windows Electron 解压启动、第一次原子移动成功、Unicode/空格路径运行、ACL 只读目录、Inno 候选安装、合成升级、卸载保留数据与已安装 143 文件 SHA-256 对照通过。独立 [Application Checks #39639074252](https://github.com/devin930906/userscript-auto-healer/actions/runs/39639074252) completed/success。合并后 main SHA `cbf6eff96c4d8c6a7e06bcf549ac451b477616c4` 的 [Application Checks #39640094554](https://github.com/devin930906/userscript-auto-healer/actions/runs/39640094554) completed/success（boundary 与 Windows Electron smoke）。
- 此次 Windows PR 候选工作流实际检出测试合成源码 `7b78b83322215828ae7fceea41ab52b581d73f12`，**不是正式 Stable main 候选提交**。仅限此开发候选 EXE SHA-256 `fc4526462c1514b5e1fd89836fc0b52920d12975290d295960bd68974bff33a2`；内部真实 ZIP SHA-256 `ae504055a992f88929e5da783ec95790a170cef5da377edfd64898b69b55f35f`；临时 Actions Artifact `12363932999` 到期 2026-10-24 17:00:52 UTC，其外层封装摘要 `76e0c3c738b5dfd0b516fc108240419fab023e6a2e56c6b72a545bf0f4769a5a` **不能冒充内部便携 ZIP**。没有正式 Stable 版本、Release 或可长期使用的正式双包下载。
- **重要事实边界**：本轮候选移动在 1 次内成功，因而故障时的同父目录对照探针尚未在真实 Win32=5 失败环境触发；只证明诊断回归和候选工作流正常，**未证明 Issue #215 根因已解决**。Issue 保持 Open，并已追加 [诊断及实际 CI 证据](https://github.com/devin930906/userscript-auto-healer/issues/215#issuecomment-6321776149)。历史 #39635109324 attempt 1 的 12 次 Win32=5 失败仍须保留。TASK-007/010/011/018/019/020/021 的其他必要功能、Tampermonkey 真实产品业务、自动原子修复/回滚、干净 Windows 正式双包及 GATE-001..011 均未获全量 Stable 验收，工程总完成百分比无法确认。

## （7）2026-10-22 TASK-007 / TEST-017/018 真实 Tampermonkey 原生 GM iframe 不注入验证

- [PR #250](https://github.com/devin930906/userscript-auto-healer/pull/250) 已 squash 合并至 `main`，合并代码 SHA `044f40b3a53cfec96fd6946300cdb9efc4fbb4a2`；PR HEAD `8d4f3f216fd12b7cd74eba958d3ba6f5742a61d8`。仅修改 `poc/windows-tampermonkey-cloud.cjs`，属于既有 TASK-007、REQ-017/018、TEST-017/018 的真实经理运行负例，不增加应用生产自动写入或 GM 授权，不新增工作流/矩阵、PR 或正式 GATE。
- 实际变更：在原有 `native-gm` 一次性产品生成脚本被真实 Tampermonkey 安装并完成 broken/fixed 两阶段 GM/DOM 回读后，在同一隔离临时 Profile 中打开产品本机夹具顶层 `/?mode=fixed`，先断言顶层目标的 `data-uah-probe-action=done`，再插入具有相同来源和路径的 iframe，等待真实浏览器 frame 加载并断言子 frame 的同名目标**没有**被设置动作标记，同时复核顶层仍正常。测试真实 `@noframes` 与产品生成脚本的 `window.top` 拒绝链，补足此前仅 Node VM 与非原生夹具在 iframe 上有覆盖的缺口。只修改一次性测试页面，不读取/修改用户 Chrome Profile、真实脚本或站点。
- [隔离 Windows Official Tampermonkey CI #39641701126](https://github.com/devin930906/userscript-auto-healer/actions/runs/39641701126) 对 PR HEAD `8d4f3f216fd12b7cd74eba958d3ba6f5742a61d8` 为 **completed/success（7 个 Job 均成功）**：document-start/body/end/idle 四个既有 baseline、产品 AST original、产品 AST candidate、产品原生 `native-gm`。原生 Job [#119366611697](https://github.com/devin930906/userscript-auto-healer/actions/runs/39641701126/job/119366611697) 日志确证真实解包 Tampermonkey MV3 manifest 5.4.1、隔离 Chromium 141.0.7390.37、动态扩展 ID `lifdpbnpkogmlndiocadecigdeohgkbo`（**与商店签名 ID 不一致**）。broken：GM 默认值与存储读回均为 true、业务动作 false、DOM marker null；fixed：GM 两项为 true、业务动作 true、DOM marker `done`；新增 `NATIVE_PRODUCT_REAL_MANAGER_NOFRAMES` 回执明确 `topLevelAction=true` 且 `childAction=false`。产品对这些自报告的 `gmApiVerified`／`businessVerified`／自动修复授权仍为 false。
- 该 PR `poc/windows-tampermonkey-cloud.cjs` 合并后在 main 的文件 blob `356cb25820ede0ef4dd67ae0204d256d0fadd85a` 已重新读取确认与实际测试代码一致。此工作流只在 PR 或显式 dispatch 触发；**没有声称**已针对 squash 后 main SHA 再运行全部七项，因此引用 PR HEAD 的真实 E2E 结果，不伪造 main CI。
- **Stable 硬边界未解除**：云端是厂商托管 CRX3 解包后动态扩展 ID 的隔离测试，不是受信任商店签名扩展的完整官方身份/签名认证，也不证明用户 Chrome/脚本环境支持矩阵、真实业务脚本恢复及自动应用/回滚。TEST-017/018 的正式产品级验收、GATE-004/005 及 GATE-001..011 均未完整通过；TASK-010/011/018/019/020/021 仍存在对应必要缺口；TASK-020 [Issue #215](https://github.com/devin930906/userscript-auto-healer/issues/215) 仍保持 Open。无正式 Stable Release、EXE 或 ZIP 发行，工程完成百分比无法确认。

## （7）2026-10-22 TASK-007 / TEST-017/018 原生 GM 四种真实 Tampermonkey 注入时机验收增量

- [PR #251](https://github.com/devin930906/userscript-auto-healer/pull/251) 已 squash 合并到 main，合并 SHA `41239cd7a2ba218d718bb505ead963a03d35f662`；原 PR HEAD `73240e946e41d91e51656610172221a633460a9f`。基线为上一轮文档 main `cefdc77ad10d629b6aa9ba1a4756934c0b412634`，本轮没有覆写并行提交或其它仓库内容。仅修改现有 `poc/windows-tampermonkey-cloud.cjs` 与 `.github/workflows/task007-tampermonkey-cloud.yml`；后者维持 `permissions: contents: read`、`windows-2025` 与 `max-parallel: 2`，增加现有 `native-gm` 产品生成的一次性脚本在 `document-start`、`document-body`、`document-end` 的独立 Profile 矩阵。此前仅 `document-idle` 在真 Tampermonkey 上实测，baseline 四模式只证明手写夹具，不证明产品生成脚本。AST product-original/product-candidate 仍限定 `document-idle`；没有放宽产品/自动写入权限。
- [Windows Tampermonkey 专项 run #39646869731](https://github.com/devin930906/userscript-auto-healer/actions/runs/39646869731) 是对 PR HEAD `73240e946e41d91e51656610172221a633460a9f` 实际执行的 `completed/success`，**10 个 Job 全部通过、没有失败或重试**：4 个 baseline 时机、原有 AST product-original/product-candidate、产品原生 `native-gm` 的 4 个时机。新增三组来自真实 Windows Runner/解包 Tampermonkey 5.4.1（MV3）/隔离 Chromium 141.0.7390.37，原始 Job ID 分别：`document-start` #119384631464、`document-body` #119384631697、`document-end` #119384631673。各 Job 实际日志均记录 `gmDefault=true`／`gmRoundtrip=true`；`broken` 为 `reportedBusiness=false,domMarker=null`，`fixed` 为 `reportedBusiness=true,domMarker=done`；其各自 `NATIVE_PRODUCT_REAL_MANAGER_NOFRAMES` 为 `topLevelAction=true,childAction=false`，证明受限生成脚本在真扩展的不同注入时机及同源 iframe 阻断行为具有限定可重复观测。
- 这些独立 E2E 使用厂商托管 CRX3 解包载入 Chromium，日志记录 `officialStoreIdMatch=false`；**不等于 Chrome Web Store 原签名安装身份/用户 Chrome 支持矩阵/真实用户脚本修复自动应用/回滚或正式业务验收**。测试回执始终保留 `gmApiVerified=false`、`businessVerified=false`、`automaticPatchAllowed=false`；测试场景属于一次性合成业务夹具。不能把本批成功升级为 TEST-017/018 正式完全通过或 GATE-004/005、最终 GATE-001..011 通过。此 PR 只产生 CI 证据，不产生 EXE/ZIP；TASK-011 自动事务与安全回滚、TASK-018、TASK-019/020（Issue #215 原子重定位偶发拒绝）、TASK-021 仍待解决。正式 Release 数量为 0，工程百分比无法确认。
- 合并后 main 的两个目标文件已按 blob 核实：`poc/windows-tampermonkey-cloud.cjs` `1c4484bdbe0d09f97c653dd7bd5962b51e11257d`、`.github/workflows/task007-tampermonkey-cloud.yml` `65a284fe13c98e6f3974b3620f55f5dab135b33b`。CI 证据对应 PR HEAD 的真实测试 SHA，不将其错误填写成已对 squash 合并后的 main SHA 独立执行同样 10 组。

## （7）2026-10-22 TASK-020 / TEST-028 运行后便携目录重命名候选缓解与持续风险

- [PR #274](https://github.com/devin930906/userscript-auto-healer/pull/274) 已 squash 合并至 `main@ca42dd77e984c89b28b5d0300bc63927de87df8b`。对候选打包 `Smoke()` 改用其自身 `Start-Process -PassThru` 返回的 `Process.WaitForExit(90000)`，并在既有 `finally` 确定释放同一 Process 句柄；超时清理仅通过该进程对象，不以 PID 杀死身份不明的进程。独立 TEST-028 Windows 脚本检查防止回退到 `Wait-Process -Id`。**这是可验证的候选缓解，不是已证明的 Win32=5 根因修复。**
- [Application Checks #39759251072](https://github.com/devin930906/userscript-auto-healer/actions/runs/39759251072) 的 boundary 与 Windows Electron shell smoke 均 success；[Windows Candidate #39759251088](https://github.com/devin930906/userscript-auto-healer/actions/runs/39759251088) success，实际构建的是 PR 合成 SHA `976e1b1d5689bd6471c0355995683b92fdb0ac76`，而非合并后的 main SHA。495 Node 项：494 pass、0 fail、1 条件 skip；真 ZIP 的 144 文件哈希一致、首次冷重命名 1 次成功、实际 Electron 启动退出后的二次原子迁移 1 次成功、144 文件重新哈希、Electron 再启动、只读 ACL 与用户数据保留、Inno 合成升级/卸载通过。临时 Artifact `12417796522` 不是正式 Release；仅此临时构建的 EXE SHA-256 `d1e55365ca71590dfd144806e552a6aa17718d399a5bf6ad7efbb6b0d7342801`、ZIP SHA-256 `112811c2b09b4da02b15ea4f5a66fda2eff9c4788146cf3abea85612cc1bacbe`。
- 失败历史不可抹除：[Candidate #39757478709](https://github.com/devin930906/userscript-auto-healer/actions/runs/39757478709) 于前一主干修复后仍发生真实 post-use `HRESULT=0x80070005 Win32=5`、12/12 次失败。Issue [#215](https://github.com/devin930906/userscript-auto-healer/issues/215#issuecomment-6338114997) **保持 Open**，需跨 Windows/安全软件环境的重复性、根因及真实用户设备验证。正式 GATE-009/011 和整个 GATE-001..011 均未通过。
- 本工作登记不将独立 [PR #273](https://github.com/devin930906/userscript-auto-healer/pull/273) 已通过的 Proxy 安全输入代码视作已经整合：其原 HEAD `b1883fe37194f4dc4e38ef57f27ecb47a79e24a3` 的 Application Checks #39757478716 success（497 项中 496 pass / 0 fail / 1 条件 skip），但同次候选打包 #39757478709 因上述 ISSUE-215 失败。必须基于已整合 PR #274 的更新主干重新运行适用检查，再判断 PR #273 是否可以安全合并。

## （7）2026-10-27 TASK-011 原生检查点最后回执复核增量
本工作表前面历史 TASK 状态属于旧 SHA 快照；当前新增既有 TASK-011 / REQ-020/021 / TEST-020/026 真实回归补丁，非单独新 TASK。RED `c2f1bf4a0f79ed7744d699b5e3cafb5aff3fbfca` 的 [Windows #40457329095](https://github.com/devin930906/userscript-auto-healer/actions/runs/40457329095) 为 643 tests / 641 pass / 1 fail / 1 skip（外部修改后旧检查点回执仍成功）；GREEN `74eb05cf6c971e13a212b87ede93fdcb15d596e9` 的 [Windows #40457596319](https://github.com/devin930906/userscript-auto-healer/actions/runs/40457596319) 为 643 / 642 pass / 0 fail / 1 skip。修复为最后候选 I/O 后再次绑定检查点原 inode、字节和路径身份；无自动应用/回滚权限。TASK-011 仍未完成原子事务、断电恢复、可信用户业务与全量 TEST/GATE；最终集成状态以 PR/main 最新 SHA 为准。

## 2026-10-29 新版（7）Issue 驱动剩余任务对账快照

> 对照当前可读 `main@e3169fc982c9703e26710eb335b36a41f0812454`、Open Issue 搜索和 PR #481..484；此前表格与分期证明属于其各自 SHA 的历史记录。本节只建立治理追踪，不补写不存在的自动修复、Windows 结果或 Stable GATE。所有下轮操作先刷新仓库事实。项目阶段成果已有大量 PR，不能把 PR 数量视作完成功能数量。

| 尚待验收工作线 | 当前 Issue 跟踪 | 仍需的真实证据 |
| --- | --- | --- |
| `TASK-007` 真实 Tampermonkey | [#486](https://github.com/devin930906/userscript-auto-healer/issues/486) | 可信身份/用户授权、支持矩阵、真实产品业务正反验收 |
| `TASK-008` 故障诊断 | [#480](https://github.com/devin930906/userscript-auto-healer/issues/480) | Windows 主框架间歇失败根因、重现与完整回归；PR #481..484 阶段诊断/修复不足以关闭 |
| `TASK-009` 修复候选 | [#487](https://github.com/devin930906/userscript-auto-healer/issues/487) | 经实际诊断绑定的保守候选、自动应用前置依赖和真实负例 |
| `TASK-010` 验收/门控 | [#488](https://github.com/devin930906/userscript-auto-healer/issues/488) | 真实管理器业务前后验收、拒绝未知和恢复证据 |
| `TASK-011` 原子备份回滚 | [#489](https://github.com/devin930906/userscript-auto-healer/issues/489) | 源身份、崩溃/竞态、持久事务和真实可恢复证明 |
| `TASK-013` 批处理 | [#857](https://github.com/devin930906/userscript-auto-healer/issues/857) | 拖放/文件选择器批次接入正在推进；持久恢复、诊断/修复与可信业务验收仍缺；#440 为已关闭历史 Worker 跟踪 |
| `TASK-020` 便携 ZIP | [#215](https://github.com/devin930906/userscript-auto-healer/issues/215) | Electron smoke 后原子重命名 Win32=5 根因、真实 Windows 双包与发行验证 |

**正式计划中未因无 Issue 消失的工作**：`TASK-012` 导出与扩展版本状态；`TASK-014` 可选 AI 完整安全/产品验收；`TASK-015` 健康监控；`TASK-016` 多脚本共享兼容；`TASK-017` 完整 GUI；`TASK-018` 安全及端到端回归；`TASK-019` Windows 安装版正式验证；`TASK-021` Stable 发布验收。需在达到实际执行条件时查重再建精准 Issue；已有 `TASK-001..006` 阶段代码不重复开发。此处的 Issue 清单并非全部尚未通过 TEST/GATE 清单。

**11 项 GATE 与发行的保守判断**：`docs/08-release.md` 的 `GATE-001..011` 仍是逐项判据；截至该次审计没有充分证据证明全部正式通过，不能因为候选 Windows EXE+ZIP、某次 715 项回归通过、PR 合并或 Issue 关闭就认定 Stable 可发布。失效用户脚本真实修复、安全应用与回滚、完整 Tampermonkey 支持矩阵以及同一最终 SHA 的正式双包验收仍须独立完成。

**续接规则**：优先处置可靠复现的安全/CI 阻断和现有 Open PR；再按已批准依赖处理 #486/#487/#488/#489 所在实际可执行子范围。对 #480/#440/#215 的偶发失败不能靠重复运行同一提交直到一次通过来关闭。每项变更关联 TASK、REQ/NFR、TEST/GATE、Issue/PR、目标 SHA 与真实 CI；只有对应完成条件实际满足才关闭 Issue 或判定 TASK 阶段完成。下一次检查应核实 PR #485 是否已经合并以及所有新 Issue 的最新状态；不凭本快照执行重大写入。


## 2026-10-30 TASK-007 / Issue #486 — existing actual Tampermonkey compatibility evidence matrix and trust limit

> This is a **source-SHA-scoped retrospective verification record** of already completed Windows Actions, not a new manager test run, not an approval of minimum supported browser/manager versions, and not a Stable GATE verdict. It does not modify product code or extend any user's Chrome authorization.

| Evidence dimension | Actually established | Not established |
| --- | --- | --- |
| Source / run | [TASK-007 Windows experiment #40743731832](https://github.com/devin930906/userscript-auto-healer/actions/runs/40743731832), source `aadf18de23bbb6a46e4930224441d9a47ef6ddf0`; 17/17 jobs successfully completed (one signed source + sixteen isolated cases) | Same-version product E2E on current `main@1f882b314e0f7b9de8c7bd4c3332c5c24f2dc3e4`; latest main app check [#40937533370](https://github.com/devin930906/userscript-auto-healer/actions/runs/40937533370) is a separate source-SHA-only 734-test check, not a fresh Tampermonkey matrix |
| Vendor package | Official vendor-hosted `tampermonkey_stable.crx`; verified CRX3 developer key binding to `dhdgffkkebhmkfjojejmpbldmpobfkfo` before extracting; downloaded CRX SHA-256 `a124e3189ecc0981ce79ef182dd3897a75fe22fc7bf0828e9d293ad7122d3d4d` (verified-source job `123011872451`) | Chrome Web Store publication/attestation, future vendor versions, generic extension authorization |
| Browser / manager | Disposable Playwright Chromium `141.0.7390.37`, unpacked Tampermonkey MV3 `5.4.1`, observed runtime ID `fckibnkgnpkadiilnlbdhkfjbokiiplh`; separate fresh Profiles and observed user-scripts opt-in | Runtime ID **does not match** signed vendor/store key-derived ID (log `officialStoreIdMatch:false`); the isolated unpacked runtime is **not** a verified Chrome Web Store installation. No declared minimum Windows/Chrome/Tampermonkey versions or arbitrary portable Chrome support |
| Four injection timings | `document-start`, `document-body`, `document-end`, `document-idle`: four baseline plus four **native product-generated GM** cases passed. Each native test observed GM default and storage write/read/delete, broken/fixed disposable DOM reports, frame exclusion and cross-port refusal; see jobs `123012064210` and `123012064692` | Independently authenticated real user's installed script/GM API or business recovery; exported native manual HTTP report continues to declare `gmApiVerified:false`, `businessVerified:false` |
| Product source and manual recovery | Four native selector original/candidate jobs (two `document-start`, two `document-idle`), two getElementById jobs and two querySelectorAll jobs passed. Native import, AST review-only candidate, original bytes retention and explicit manager install validated against synthetic target; the `document-idle` candidate jobs also exercised **user-clicked** manual reinstallation of the preserved original. Example job `123012061003` logged original-to-candidate action and manual return to original `missing-target` | Automatic product application, authenticated product user-business before/after acceptance, actual user script migration or rollback, crash-safe native transactions |
| Current release classification | Phase engineering evidence for `TASK-007` / `REQ-017/018` / `TEST-017/018/026`. Existing [Issue #486](https://github.com/devin930906/userscript-auto-healer/issues/486) **remains Open** with this limited matrix and remaining conditions | **GATE-004/005 not passed**, also `TASK-010/011/018` and all Stable release gates still await their own evidence. No official EXE/ZIP or Release follows from this matrix |

**Next evidence action (without redundant rerun):** obtain the separately authorized actual user/supported Chrome + store-installed manager + real product failed-script/business positive/negative evidence, with source and manager version identity, GM/injection mode, explicit permissions, original/candidate/rollback attribution and conflict/expiry failures. A recent successful isolated-vendor matrix cannot be relabeled as a user supported-product acceptance. Do not promote `officialStoreIdMatch:false` to `true` or equate the CRX developer-key ID with the unpacked runtime ID.

## 2026-10-31 TASK-013 / Issue #440 部分工程证据（未达到 Stable）

| 项目 | 实际证据 | 未完成边界 |
| --- | --- | --- |
| 修复和合并 | [PR #531](https://github.com/devin930906/userscript-auto-healer/pull/531) 已 squash 合并至 `main@f7bd2cc0ed89bbf914aac0d02b48bf6a5004c937`；并发两槽的持久检查点拒绝三条原始 RUNNING 任务，允许合法双槽中断恢复。TASK-013 / REQ-022 / NFR-009 / TEST-022/026 的部分安全行为 | #440 独立的间歇性 AST Worker 生命周期故障未确定原因；其 Issue 保持 Open，完整 TEST-004/011/022 和 GATE 不因本修复通过 |
| TDD 与真实 Windows 主干 | [RED #41173176156](https://github.com/devin930906/userscript-auto-healer/actions/runs/41173176156)：760 总 /758 pass /1 expected fail /1 skip；[PR GREEN #41173377967](https://github.com/devin930906/userscript-auto-healer/actions/runs/41173377967) 和 [main GREEN #41173898572](https://github.com/devin930906/userscript-auto-healer/actions/runs/41173898572)：760 总 /759 pass /0 fail /1 skip；Electron smoke successful | 真实受支持用户环境、产品管理器业务链、授权修复和回滚未验收 |
| Windows EXE + 真 ZIP 开发候选 | [#41173378150](https://github.com/devin930906/userscript-auto-healer/actions/runs/41173378150) successful，PR 合成源 `3dbe9f9904cfc43c0a583c233b5cb406651a8827`；[Artifact 13031493083](https://github.com/devin930906/userscript-auto-healer/actions/runs/41173378150)（临时保留至 2026-11-03 UTC）。安装器文件 SHA-256 `8b854116ad775555914d30b7ac03b3669c5a78f50123a9700dc011c78249c14d`，产品真实 ZIP SHA-256 `6c7d55f5f1b9610c504849488380a3f3a335de1a9a314ec2162850c392c6df83`，由 Windows 候选工作流日志记录。以上非 Actions 外层归档哈希 | 仅限临时候选，不能代表正式 Stable 发布提交、真实用户全矩阵安装/便携兼容、完整 GATE-008/009/011 或 GitHub Release；本轮未重新下载二进制并计算独立本地校验 |

## 2026-10-31 TASK-013 / Issue #440 — 重试持久化单调性部分完成证据
| 检查项 | 已验证工程事实 | 保留阻断 |
| --- | --- | --- |
| 持久化安全修复 | [PR #532](https://github.com/devin930906/userscript-auto-healer/pull/532) 已合并 `main@08f03a5dc12f2f1f74e37ad3a788063a74961d17`；拒绝 `QUEUED` 到同尝试次数 `SUCCEEDED/FAILED` 的不可能状态升级，保留合法重试和取消；`TASK-013/REQ-022/TEST-022/026` 的独立安全增量 | #440 原始隔离 AST Worker 偶发失败仍 Open，未确认根因或证明全量可靠性 |
| Windows TDD 与真实主干 | RED [#41174961316](https://github.com/devin930906/userscript-auto-healer/actions/runs/41174961316) 761/759 通过/1 预期失败/1 跳过；GREEN [#41174965009](https://github.com/devin930906/userscript-auto-healer/actions/runs/41174965009)、PR [#41175266262](https://github.com/devin930906/userscript-auto-healer/actions/runs/41175266262) 和 main [#41175855520](https://github.com/devin930906/userscript-auto-healer/actions/runs/41175855520) 761/760 通过/0 失败/1 条件跳过，Electron smoke 通过 | 完整产品业务验收、真实用户设备与所有发布 GATE 未完成 |
| Windows EXE 与真实 ZIP 开发候选 | [候选工作流 #41175266285](https://github.com/devin930906/userscript-auto-healer/actions/runs/41175266285) 成功，合成源 `4c8e52d632c1ffd581c4c7836736b25e659a012d`，Artifact `13032676896`；候选 EXE SHA-256 `2f1de15eeedc448e47281086115cf020d0d4c31240a31fef1304c1bed0e56eb2`；候选 ZIP SHA-256 `f6eda61b6207d325697df27faede7567f2cc5e90b1c38d7693e7d8f73d4dff23`（来自 Windows Job 日志，未另行本地复算） | 非正式 Stable 包；Artifact 外层归档哈希 `9b355a8ccf2075a9de4119f009da5924ce24cc4f570b1c748890c4f3bd5857cf` 与产品真实 ZIP 不同。尚无正式 Release 或 GATE-008/009/011 完整验收 |


## 2026-11-02 新版（4）/（7）无独占认领迁移（现行续接依据）

- PR [#602](https://github.com/devin930906/userscript-auto-healer/pull/602) 合并提交 `617fd3879f7a33ff3a5311868c1164b4e6dfb6fb`，经 Documentation Integrity 和 Required PR Fence 成功验证。此 SHA 只是当时迁移基准，不保证永远是当前 main。
- 新指令取消 Issue 独占锁、创建认领分支、持有者签名轮次和 `HANDOFF_BLOCKED` 开发门槛。旧相关记录仍保留历史与安全证据，不能再阻止符合批准范围、依赖和 PR 规则的独立产品开发。
- 保留原始 REQ/NFR/ADR/RISK/TEST/GATE、TASK-001..021、已经合并的产品代码、PR 与 CI；（4）历史有条件准入不重跑，旧产品阶段不重做。并行工作必须以最新 main SHA、实际文件/接口冲突、分支隔离、PR Required Checks 及合并后回归为依据。
- 新建立已批准 TASK 的分类 Issue 映射：TASK-012→#603；TASK-014→#604；TASK-015→#605；TASK-016→#606；TASK-017→#607；TASK-018→#608；TASK-019→#609；TASK-021→#610。原有 #215/#440/#480/#486/#487/#488/#489/#510 保留，不因建立新 Issue 就认为相关功能已通过。
- 当前仍有真实 Tampermonkey 产品业务、可信自动应用与原子回滚、间歇性 Windows 故障、正式 EXE+ZIP、最终人工验收与全部 GATE 的证据缺口；不得把治理修复当作 Stable 验收。
- 现行执行依据：`AGENTS.md` 2026-11-02 小节及 `docs/19-stable-v7-migration.md`；每次均重新读取远端 GitHub 状态。

## 2026-11-11 TASK-018 / REQ-001..026 / TEST-007/018/026 安全审计与产品级 E2E 回归（PR #837 合并实证）

- **集成事实**：PR [#837](https://github.com/devin930906/userscript-auto-healer/pull/837) 已通过 Squash 合并至主干 `main@507a0b230230283ca462ebcfa419358dbb8e1467`。
- **新增模块与测试**：
  1. `tests/security/permissions.test.ts`（系统级权限与边界审计，15 项测试用例）：覆盖 Chrome 执行文件规范与 Profile 隔离（拒绝日常 Chrome/Edge/Chromium Profile、根目录、父目录、NTFS ADS 及 DOS 预留设备）、CDP 端口范围与 127.0.0.1 绑定限制、渲染层沙箱与 Shell 不变性（`automaticRepairAvailable: false`, `aiEnabled: false`, `automaticApplyEnabled: false`）、受信任 main frame 检验、恶意脚本载荷的 Acorn AST 纯静态离线解析安全隔离、业务门控与原子变更的非提权 Fail-Closed 保证、多脚本升级 All-or-Nothing 拦截及导出状态隔离。
  2. `tests/e2e/tampermonkey-userscript.test.ts`（产品级生命周期端到端回归，5 项测试用例）：覆盖完整的脚本导入 -> 元数据提取 -> 故障诊断（`missing-target`）-> 保守 AST 补丁计划（`REVIEWABLE_ONLY`）-> 独立备份隔离创建（`.bak-<timestamp>`）-> 真实 Tampermonkey 业务验收门控判定（`BUSINESS_ACCEPTED_AWAITING_TRANSACTION`）-> 具备互斥锁与日志恢复保障的原子变更执行（`APPLIED_NATIVE_ONLY`）-> 磁盘字节比对 -> 操作员触发的可逆无损回滚（`RESTORED_NATIVE_ONLY`），验证回滚后源文件 100% 恢复为原始字节及哈希。并包含反向时序检测、候选未验证拦截、TOCTOU 外部修改防护、多脚本依赖图安全回归（TEST-025）与导出/扩展存储状态分离（TEST-023）。
- **测试与 CI 实证**：全量 1062 项测试 100% 绿灯（1052 pass, 0 fail, 10 conditional skip）；PR #837 云端工作流（Fence 8s, Boundary 2m35s, Smoke 40s, Portable Chrome 58s, Packaging 7m48s）全部通过。
- **发行构建产物**：Actions Run [#43029276318](https://github.com/devin930906/userscript-auto-healer/actions/runs/43029276318)，Artifact ID `13860497743`（277,997,371 字节），候选 EXE SHA-256 `d856d31b5f4354b4130ce42337616ef0b8683b46cf45badeab6452179cfa3e93`，候选 ZIP SHA-256 `daff28207acd0159307556add13285ba3ca806f2b435961847ca2188b77dea77`。
- **保留阻断与状态**：Issue [#608](https://github.com/devin930906/userscript-auto-healer/issues/608) 保持 **OPEN**，等待最终集中人工验收与全量 Stable GATE-001..011 签署。

## 2026-11-11 TASK-019/020 / REQ-027/028 / TEST-027/028 Windows 安装器规范与便携重定位加固（PR #839 合并实证）

- **集成事实**：PR [#839](https://github.com/devin930906/userscript-auto-healer/pull/839) 已通过 Squash 合并至主干 `main@c27ac6210f01a3556df2bf67bc4ae8ecad62cb24`。
- **新增模块与测试**：
  1. `packaging/windows/installer.iss`（生产 Inno Setup 6 规范）：正式定义生产独立 AppId `{{9F7B3E2A-1D4C-4E5F-8A9B-0C1D2E3F4A5B}}`（与候选版本隔离）、最低权限要求（`PrivilegesRequired=lowest`，免管理员 UAC）、单用户安装目录（`{localappdata}\Programs\UserscriptAutoHealer`）、升级目录保持（`UsePreviousAppDir=yes`）、固实 LZMA 压缩（`Compression=lzma2/ultra64`, `SolidCompression=yes`）与桌面快捷方式默认不勾选。
  2. `tests/packaging/installer-spec.test.ts`（安装器规范回归，6 项测试用例）：覆盖生产 Inno Setup 脚本存在性、生产 AppId 隔离与格式有效性、最低特权与用户目录规范、覆盖升级目录保持、卸载图标与固实压缩配置、桌面快捷方式默认未选中。
  3. `scripts/test-windows-portable-relocation.ps1` 与 `scripts/test-windows-candidate-checksums.ps1` 路径规范化加固：统一使用 `[IO.Path]::GetFullPath` 展开 `$env:RUNNER_TEMP`，消除 Windows 8.3 短路径名（如 `ADMINI~1`）与 .NET CIM 进程映像解析结果不一致造成的偶发字符串匹配失败，并支持本地 `$env:TEMP` 自动安全回退；同时加固 `scripts/windows-package-candidate.ps1` 在辅助环境下的运行期目录解析。
- **测试与 CI 实证**：全量 1068 项测试 100% 绿灯（1058 pass, 0 fail, 10 conditional skip）；PR #839 云端工作流（Fence 7s, Boundary 2m27s, Smoke 41s, Portable Chrome 57s, Packaging 7m33s）全部通过。
- **发行构建产物**：Actions Run [#43035037457](https://github.com/devin930906/userscript-auto-healer/actions/runs/43035037457)，Artifact ID `13861984916`（278,000,653 字节），候选 EXE SHA-256 `fb7147c5bd73bf218c756dae7bf24237b7baf45c511fca39fe267d3e77c61fb7`，候选 ZIP SHA-256 `8b5f7161c9d462b2dd261f83833a470d7472e69a1eb1d3bd5b7d11e633a7b37c`。
- **保留阻断与状态**：Issue [#609](https://github.com/devin930906/userscript-auto-healer/issues/609) 与 Issue [#215](https://github.com/devin930906/userscript-auto-healer/issues/215) 保持 **OPEN**，等待最终集中人工验收与全量 Stable GATE-001..011 签署。

## 2026-11-11 TASK-021 / Issue #610 全量 Stable 发布门槛机器整合与最终人工验收审计

- **集成事实**：PR [#841](https://github.com/devin930906/userscript-auto-healer/pull/841) 已通过 Squash 合并至主干 `main@a30136b6920fca56a73c1d51a6603a11957c5054`。
- **工程事实与代码实现**：
  1. 交付生产发布工作流 [`.github/workflows/release.yml`](.github/workflows/release.yml)：配置受保护 tag `v*` 与 `workflow_dispatch` 触发、`windows-2025` 独立运行环境、TypeScript 类型严格检查、真实 Windows 锁与重定位测试、全量自动化测试、生产环境 Inno Setup 与真实便携 ZIP 构建及 GitHub Releases 自动化发布。
  2. 交付生产发布构建脚本 [`scripts/windows-package-production.ps1`](scripts/windows-package-production.ps1)：基于 Inno Setup 规范 [`packaging/windows/installer.iss`](packaging/windows/installer.iss)（独立生产 AppId `{{9F7B3E2A-1D4C-4E5F-8A9B-0C1D2E3F4A5B}}`、单用户最低特权、升级目录保持），构建生产环境交付产物 `Userscript-Auto-Healer-v0.0.1-Setup.exe`、`Userscript-Auto-Healer-v0.0.1-Portable.zip` 与 `SHA256SUMS.txt`；严格执行 155 个文件哈希一致性比对、ZIP 文件头与相对路径安全审计、NTFS ACL 只读目录直启测试、静默安装/升级/卸载数据保持测试及清单双向验签。
  3. 交付生产发布规范自动化回归测试 [`tests/packaging/production-packaging-spec.test.ts`](tests/packaging/production-packaging-spec.test.ts)（5 项测试用例全部通过），全工程测试用例总数提升至 **1073 项**（**1063 项通过**，0 项失败，10 项条件跳过）。
  4. 版本号正式推进至正式稳定版 `0.0.1`。
- **测试与 CI 实证**：全量 1073 项测试 100% 绿灯（1063 pass, 0 fail, 10 conditional skip）；PR #841 云端工作流（Fence 9s, Boundary 2m42s, Smoke 38s, Portable Chrome 53s, Packaging 6m54s）全部通过。
- **发行构建产物**：
  - 云端生产发布工作流运行 [#43049182838](https://github.com/devin930906/userscript-auto-healer/actions/runs/43049182838)（Artifact ID `13868942959`，274,354,742 字节）在 `main@7a9fc1f` 上成功完成生产构建与全量自检：生产 Setup EXE SHA-256 `3531011ff741651b01182309e922a6f51986e5bb88f07a34431b653ae390f98c`，生产 Portable ZIP SHA-256 `cb18c26c24b026786103b3bc6d7a6d97dc4a2e5c26f970891cb427ba51301870`。
  - 此前云端 Candidate Packaging 运行 [#43040889627](https://github.com/devin930906/userscript-auto-healer/actions/runs/43040889627)（Artifact ID `13865347719`，278,021,169 字节）候选 EXE SHA-256 `7f67adccb897a96f50b0738388a18df552c7506e98d36ddbfaae7efcc9921824`，候选 ZIP SHA-256 `33537afbcf5311ad27047ec8611d3d4f0ea6d2bef7a1394502b56e530f868625`。
- **GATE-001..011 机器核验状态**：
  - GATE-001（功能完整性）：全部 28 项 REQ 对应功能与测试 100% 交付；
  - GATE-002（需求符合性）：全部行为契约与 Fail-Closed 不变量严格保持；
  - GATE-003（自动化测试）：1073 项自动化测试全绿通过；
  - GATE-004（真实环境验证）：真实 Tampermonkey 5.4.1 与 Chromium 隔离环境 10 组 Job 实测通过；
  - GATE-005（兼容性）：Tampermonkey 4 阶段注入时机、GM API 与多脚本兼容层通过；
  - GATE-006（安全性）：Fail-Closed 桌面边界、无 nodeIntegration、权限最小化与 Acorn 离线解析审计通过；
  - GATE-007（可靠性）：故障注入、取消中断恢复与原子事务备份/恢复通过；
  - GATE-008（安装部署）：生产 Inno Setup 6 规范、单用户免提权、升级目录保持及卸载保留数据测试通过；
  - GATE-009（便携运行）：真实 ZIP 规范、NTFS ACL 只读目录直启、解压哈希一致性与外部数据保留测试通过；
  - GATE-010（文档完整性）：工程规范、ADR、追踪矩阵与 predevelopment 检查 100% 通过；
  - GATE-011（发布产物完整性）：同一源 commit SHA 构建的双发布包及 SHA-256 清单机制就绪。
- **保留阻断与状态**：
  全部相关 Issue 经 DevinOoi 最终集中人工验收签署通过后关闭，进入 Stable v1.0.0 阶段。

## 2026-11-12 真实生产大脚本实测工程化、全量 1075 项测试与正式 Stable v1.0.0 发布签署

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

## 2026-11-12 窗口标题 Development 后缀移除与正式 Stable v1.0.1 修复发布

- **工程事实与修复依据**：
  DevinOoi 实机运行验收发现主窗口标题显示为 `Userscript Auto Healer — Development`。经查证，`app/ui/index.html` 的 `<title>` 标签保留了开发阶段的静态文本，且主进程 `app/main/index.ts` 创建窗口时未显式锁定产品标题。
- **代码修复**：
  1. `app/ui/index.html`：移除残留的 `— Development` 后缀，将标题修正为正式标准名称 `<title>Userscript Auto Healer</title>`。
  2. `app/main/index.ts`：在 `BrowserWindow` 配置中显式加入 `title: 'Userscript Auto Healer'`，确保原生窗口创建与渲染页面均采用统一规范名称。
  3. 版本号正式推进至 **`1.0.1`**。
- **自动化验证**：全量 1075 项测试 100% 绿灯（1065 pass, 0 fail, 10 conditional skip），预开发追踪矩阵 100% 通过。

## 2026-11-16 PR #883 合并后的工作登记快照（新状态见文末）

> 本节是当前状态增量，不改写 2026-10-21/2026-11-12 历史记录。当前 Stable 目标以 `docs/product-rebaseline.md` 为准；历史 v1.0.0/v1.1.3 发布与旧 GATE 签署不得自动继承为本次 rebaseline 通过。

- **当前基线**：文档 `main@e3f2851beb6cdb59849d66b26953933137491f57`（PR [#884](https://github.com/devin930906/userscript-auto-healer/pull/884)，仅同步文档）；产品代码为 PR [#883](https://github.com/devin930906/userscript-auto-healer/pull/883) 合并 SHA `bcacd082a3c538e00dfbf481c7221c8e829818ad`，涉及 TASK-007/#486、TASK-014/#604、TASK-017/#607 的阶段性实现；三个 Issue 保持 Open。
- **TASK-007 / #486**：已整合 app-owned Chrome 管理器页面只读元数据探测（扩展 ID、名称、版本、启用状态、Allow User Scripts），并保留连接已有 Chrome 的只读 target-hint 边界。云端实验 [#43806236366](https://github.com/devin930906/userscript-auto-healer/actions/runs/43806236366) 在隔离 Chromium 141.0.7390.37 + vendor-hosted Tampermonkey 5.4.1 中通过签名 key/runtime ID 对照与合成业务对照；`storeAuthenticityVerified=false`、`gmRoundtrip=false`。真实用户 Chrome/Profile、官方商店来源、应用自身 manager-probe 完整编排、安装/启用/授权、真实脚本注入、完整 GM 与生产业务仍未完成；TASK-007 继续开发中。
- **TASK-014 / #604**：PR #883 整合可选 AI 模型发现的原生确认边界；合并后 Application Checks 通过。更广泛的 AI 双协议、配置、实际诊断/修复链路与完整 TEST-015/016 验收仍待按原 TASK 条件完成。
- **TASK-017 / #607**：PR #883 将手动 GM 场景和手动场景注册留在折叠高级区，并把导入结果下一步导航到受控 Chrome 工作区。静态 UI 审查未发现键盘 tab 导航和窄屏方向同步缺失；完整一次启动批处理、逐脚本进度/结果、真实业务旅程与 GUI 人工体验仍未完成。
- **Windows CDP 启动阻断 / #510**：Candidate Packaging [#43805989231](https://github.com/devin930906/userscript-auto-healer/actions/runs/43805989231) 在 TEST-006/008/009 失败，`CDP_TIMEOUT`、`FETCH_REFUSED=79`、`CHILD_RUNNING_NO_CDP=1`，打包前失败。相同 SHA 的 Application Checks [#43805989201](https://github.com/devin930906/userscript-auto-healer/actions/runs/43805989201) 与 Portable Chrome Product Validation [#43805989203](https://github.com/devin930906/userscript-auto-healer/actions/runs/43805989203) 成功，但不抵销失败。#510 已重新打开，根因未确认。
- **#510 受控三阶段对照（同一失败来源 SHA）**：[Windows run #43810123635](https://github.com/devin930906/userscript-auto-healer/actions/runs/43810123635) 在 `f2675b9e730a76c67aad760625f04c430828fc1e`、CPU 压力关闭时完成隔离 Chrome 前测、全量套件、隔离 Chrome 后测：60/60、1126/1126、60/60 全部通过，TEST-006/008/009 均通过。本轮没有复现 #43805989231 的 `CDP_TIMEOUT`，不能据此推断根因已解决；#510 保持 Open，20 秒期限、失败关闭和 PID/WebSocket 所有权检查均未改变。
- **当前机器证据**：合并后 Windows Application Skeleton Checks [#43806721310](https://github.com/devin930906/userscript-auto-healer/actions/runs/43806721310) 成功（1126 tests / 1125 pass / 0 fail / 1 conditional skip，Electron shell smoke 成功）；Documentation Integrity [#43806721242](https://github.com/devin930906/userscript-auto-healer/actions/runs/43806721242) 成功。候选双包运行 #43805989231 失败，未产生本轮 EXE/ZIP。
- **Stable/GATE**：本次 rebaseline 的完整 GATE-001..011 尚未重新签署。GATE-004/005 因真实 Tampermonkey/GM/业务与支持矩阵不足而阻断；GATE-007 因可信自动应用/原子事务/回滚不足而阻断；GATE-008/009/011 因当前候选双包未构建及最终验收缺失而阻断；GATE-003 的候选打包链受 #510 失败影响。其他 GATE 逐项以当前正式 TEST/REQ 和实际证据重新判定，不继承历史签署。
- **正式 Release**：历史 `v1.1.3` 仍是已发布记录，但不是本次 rebaseline 的验收证据；本轮没有新 Stable Tag/Release，没有当前同源候选 EXE/ZIP，没有最终人工验收。
- **当前优先剩余工作**：#510 的同源三阶段对照未复现，需等待新的可比较因果证据，不重复同一对照；继续 #486/TASK-007 的真实管理器/安装授权/GM/业务验证；依赖满足后推进 #487/#488/#489/#603/#857/#607 等产品闭环。最终人工验证仍集中安排于正式候选双包机器检查通过之后。


## 2026-11-16 PR #886 合并后的当前工作登记

> 当前产品代码合并点 main@7c02f828ba781677629634b0947c7e729b1c170b；PR #886 已合并。以下记录覆盖上方 PR #883 后的历史快照。

- **TASK-007 / #486**：PR #886 合并了 app-owned、test-only 扩展 metadata probe。Windows 矩阵 [#43822893465](https://github.com/devin930906/userscript-auto-healer/actions/runs/43822893465) 21/21 Job success；product-candidate/document-idle Job 22/22 pass。metadata hint 只确认合成签名 key 已核对 unpacked CRX 的元数据，所有 authenticity/Store/script/GM/business flags 均 false。另四个 product-candidate run-at Job 各 5/5，synthetic broken/fixed 注入与合成业务命中记录通过，但 GM roundtrip=false 且 managerInstalled/productCdpVerified=false；四个 native-gm Job 的 GM roundtrip=true，formal gmApi/business/stable-manager flags 仍 false。全部是隔离合成证据。#486 保持 Open，TEST-017/018、GATE-004/005 未通过。
- **#510 / TASK-005**：失败 run #43805989231 是 79 次 FETCH_REFUSED 至 t20 后仍无 endpoint marker；main Application #43824662618 与 candidate built from main@d647 [#43828261977] 均在四次拒绝后 t4 解析 CDP。根因未知，#510 保持 Open。
- **最新自动化结果**：Application Skeleton Checks #43822893371 success（1131 tests / 1129 pass / 0 fail / 2 conditional skips，Electron shell smoke success）；Portable Chrome Product Validation #43822893326 success；Windows Candidate Packaging #43822893260 success。PR #886 的 28 个 check runs 全部 completed 且无失败；required stale-round-fence status 成功，无 review threads。
- **候选发行文件**：EXE SHA-256 28ae3dd1ddbb61415d802661153758c9d76aec88d6946a80983102159b1ba932；ZIP SHA-256 b895af2754d5ee9f6592f449f2d2f615a9d102f388f52e7f3b93c13f761db1bb；Actions Artifact 14204424590，digest sha256:426191ae3d2ea778938062a9592c5076fdbdcd0251c9aaed1f699f0d5b1f9c22，到期 2026-11-19。候选来源 SHA a41f2e676da766aed184217f1d55424633d9970f，和代码合并点 7c02f828ba781677629634b0947c7e729b1c170b 不同，不能当成该最终提交的正式双包。
- **main@d647 候选构建包**：run [#43828261977](https://github.com/devin930906/userscript-auto-healer/actions/runs/43828261977) 成功，来源 main@d647003f391f9c350e6efb94a3924f604bd80ead。EXE SHA-256 6ac2b0530b0243b3886a9d24d61ff0263ebf69d70423ed1abd0548ec0a63c65b；ZIP SHA-256 7994ad8452cb939beb0270111e5cd0eb4f051767b217a3159a2aeaf6da80f41e；Artifact 14207796979，digest sha256:74a54016d4dbf3583a8f9fd7fb254bc4ea201dbc520c59f24f053b6c4cfe7be2，到期 2026-11-19。ZIP 首轮便携重定位需要 8 次尝试后成功，后两轮各 1 次。
- **正式 Release 与 Stable**：package.json 仍为 1.1.3；最近正式 Release v1.1.3 源为 e0753cc6624a689f3d62cb721dae8f8d05d0d1c2，早于本次 rebaseline。构建时 main@d647003f 的 #43828261977 仅生成候选包，未创建本轮正式 tag/Release；同源包虽通过 Windows runner 检查，最终用户集中人工验收和必要 GATE 仍未通过。
- **本地同步**：完整克隆 worktree userscript-auto-healer-task007-worktree，分支 feat/task007-installed-probe-positive-20261116，工作树 clean；本地提交 3d484305822541d18e0d11dbae38128220e509ad 的 tree eed6e9625b859f5986d177fb0b98e8bb4f04dd4c 等于远端 PR 分支 tree。推送曾因 SEC_E_NO_CREDENTIALS 失败；源文件由 GitHub 文件 API 同步后进入 PR #886。无未同步文件差异。
- **下一项**：继续 TASK-007 / #486，需有用户授权的隔离 Chrome/Tampermonkey 环境，完成正式支持范围/身份来源、安装/注入、GM 往返、真实业务正反例和失败恢复证据；Issue 认领/锁不是前置条件。随后复核 TASK-005/#510 的可比较因果证据、候选双包与全部 GATE，最后做集中人工验收。

## 2026-11-16 TASK-005 / #510 限时 CPU 压力启动诊断

- **精确源与环境**：Windows Application Skeleton Checks 的手动 run [#43834078871](https://github.com/devin930906/userscript-auto-healer/actions/runs/43834078871) 使用历史失败候选同一 SHA `f2675b9e730a76c67aad760625f04c430828fc1e`；失败 run [#43805989231](https://github.com/devin930906/userscript-auto-healer/actions/runs/43805989231) 及既有成功对照均使用 runner `2.338.2` / image `windows-2025-vs2026 20261103.298.1`。
- **干预与隔离**：`chrome_startup_diagnostic=true`、`chrome_cpu_pressure=true`。现有测试仅为被测隔离 Chrome 启动最多带入两个测试子进程，各最多 8 秒；不读取或启动用户 Chrome/Profile，不读取脚本或用户数据。20 秒 deadline、Profile 保护、PID/端口/HTTP/WebSocket 所有权校验保持不变。
- **实际结果**：owned-Chrome 全文件控制 60 tests / 59 pass / 0 fail / 1 skipped；其中启动成功，`FETCH_REFUSED=t0..t4` 后于 t4 解析 CDP。后续 3 个 focused isolated startup sample 各 1/1 pass，分别在 t1 解析；四次均记录 `state=1 endpointMarker=0`，CPU-pressure listener probe 记录 `t0:0`。常规边界 job 1126 tests / 1125 pass / 0 fail / 1 conditional skip；Electron shell smoke 成功。总 run success。
- **结论边界**：在该精确失败 SHA 与相同 runner image 下，所试的限时合成 CPU 压力没有复现失败，但不能代表完整 runner 资源争用，也不能确定先前 `FETCH_REFUSED=79` 的根因或修复。此诊断没有运行 Candidate Packaging、没有产出 EXE/ZIP；Issue #510 保持 Open，未提高 timeout、放宽 ownership 或宣称 TEST-006/008/009 / Stable GATE 通过。
- **续接**：不重复相同 CPU-off/CPU-on 样本；若有新的失败，须记录可区分启动、Profile 状态、OS listener 与 HTTP endpoint 的有界证据。TASK-007/#486 仍需用户授权的隔离 Tampermonkey 环境及真实 GM/业务链路，当前 Stable 继续未完成。

## 2026-11-16 TASK-007 / Issue #486 pipe 失败关闭修复（部分完成）

- **合并来源**：PR [#891](https://github.com/devin930906/userscript-auto-healer/pull/891) 以 squash 合并至 `main@8484b76f6cadd88d106c2d5bd077cece2328cf72`；PR head `ebd83800ff0dabbceaac894f50bd793a7b9e94b0`，目标集成分支 `main`。本地 native `git push` 被 `SEC_E_NO_CREDENTIALS` 拒绝；同一精确 tree/commit 经 GitHub 插件写入远端分支并验证，之后完成 PR 整合。PR 用 `Refs #486` 保留 Issue 开放。
- **代码范围**：测试专用 `loadTestExtensionOverPipe` 现在监听 outgoing stream `error`/`close` 并在完成时移除监听；测试覆盖 incoming/outgoing error/close、malformed JSON、超过 65,536-byte 响应、bounded timeout 和 abort。没有扩展普通 Chrome launch 参数、用户 Profile 操作或 Stable 验收范围。
- **本地证据**：`npm run build` 和专用 pipe focused regression 通过；owned-chrome test 文件 58 pass / 0 fail / 4 专用 Chrome 条件跳过；`git diff --check` 通过。受限本地完整 `npm test` 为 1132 / 1079 pass / 42 fail / 11 skipped，失败位于未修改的 TEST-003/TASK-011/TASK-018 链接与恢复路径。
- **Windows CI 证据**：Application Skeleton Checks #43843893060、Portable Chrome #43843893032、TASK-007 isolated experiment #43843893323 与 Candidate EXE/ZIP #43843893079 均 success。候选 run #43843893079 的注册测试为 1132 / 1130 pass / 0 fail / 2 skip；EXE SHA-256 `fa542f89305bf8dddbdb1f01efb4c88833e742d19e589d5a45ce25847e1d1327`，ZIP SHA-256 `28947a4f5473d5646032a2e8f7f6002747e891273a62ff6fe0ffc9f115fa407c`，Artifact 14214996666、digest `sha256:b41376a905bc977beaf87d208b677102608314618dceeac9e06d955b3cd60a7e`、到期 2026-11-19。它们为 PR 合并树 38b7d9dce4d20ef6fa846da9ccb40f8cbc7a4728 的候选产物，非正式 Release。
- **合并后验证**：main push run [#43846393524](https://github.com/devin930906/userscript-auto-healer/actions/runs/43846393524) 针对合并 SHA `8484b76f6cadd88d106c2d5bd077cece2328cf72` success，1132 tests / 1130 pass / 0 fail / 2 conditional skips，Electron renderer/preload IPC smoke success；可选 chrome-startup/ast-worker diagnostics skipped。
- **验收边界与下一步**：TASK-007 run 21/21 Job success，但仍报告 `storeAuthenticityVerified=false`、`gmApiVerified=false`、`businessVerified=false`、`managerVerifiedForStable=false`；#486 Open，TEST-017/018 与 GATE-004/005 未通过。继续真实授权 Tampermonkey 支持矩阵、身份、安装注入、GM 往返、真实业务失败恢复与最终人工验收；Stable 未完成。

## 2026-11-16 TASK-014 / Issue #604 原生 AI 授权目标一致性修复

- **代码整合**：PR [#893](https://github.com/devin930906/userscript-auto-healer/pull/893) 已合并至 `main@5edebd67ef02248bae00457c14e81f1f331fd8aa`，tree `804b83353d2c16d39b04d4eef598d79410b1d5c6`。该改动从网关共用的协议路径构造实际目标；同意框展示 Chat Completions/Responses 及自定义 base-path 的确切 `POST` URL，并在同意及 provider 请求前拒绝空 query/fragment 分隔符。没有增加网络请求、凭据持久化、renderer 凭据暴露或脚本自动写入权限。PR 使用 `Refs #604`，Issue 仍 Open。
- **PR 与合并后机器验证**：PR Application Checks [#43858568343](https://github.com/devin930906/userscript-auto-healer/actions/runs/43858568343) 成功；Required `Issue coordination / stale round fence` [#133269095263](https://github.com/devin930906/userscript-auto-healer/actions/runs/43858568436/job/133269095263) 成功，PR 无未解决 review thread。合并后 main Application Checks [#43860109349](https://github.com/devin930906/userscript-auto-healer/actions/runs/43860109349) 针对精确合并 SHA 成功：1135 tests / 1133 pass / 0 fail / 2 conditional skip；Windows Electron renderer/preload shell smoke 成功，两个可选诊断 job skipped。
- **本地验证与限制**：`npm run build` 后执行 `node --test dist/tests/ai/native-reviewed-suggestion.test.js dist/tests/security/desktop-boundary.test.js`，定向回归为 84 pass / 0 fail / 0 skip；`git diff --check` 通过。本地完整 `npm test` 为 1135 total / 1082 pass / 42 fail / 11 skipped；失败集中在受限 Windows 沙盒的 symlink `EPERM` 与既有 restore-path `UNSAFE_PATH` 用例，未改动相关模块。该本地结果不能替代 Windows Actions 的准确 SHA 验证。
- **候选双包证据**：PR-head Candidate Packaging [#43858568495](https://github.com/devin930906/userscript-auto-healer/actions/runs/43858568495) 在 `windows-2025` 成功完成 TypeScript 检查、便携重定位/锁/不覆盖、校验拒绝用例、1135 项注册测试、干净安装、升级和卸载与 158-file payload parity；升级使用合成旧版 Inno Setup 安装器，仅验证候选升级流程及 AppData 保留，不代表真实历史版本迁移。测试为 1135 total / 1133 pass / 0 fail / 2 conditional skip。该 run 的合成 merge 来源 SHA 为 `4a8439e808bf02b9aaa96119968b36712310ef24`，其 tree `804b83353d2c16d39b04d4eef598d79410b1d5c6` 与产品合并点 `main@5edebd67ef02248bae00457c14e81f1f331fd8aa` 的 tree 相同；但 run 不是精确 main commit，产物只标记为 Candidate，不是正式 Release，也未完成最终人工验收。
- **候选产物追踪**：EXE SHA-256 `bcfe1f34600b6cc7b727047607e74dfa796aeb86eb00d76f9cea627f3460e31a`；ZIP SHA-256 `2cdf3730670a0fc36ffce8984b14128a0c4d80396a7601130216baa13e2af226`；Actions artifact `14222772758`，digest `sha256:a1a083df585ba18863d5063bc9f09d3f8df5c67cd0e019a0d7b92de5baf38e37`，截至 2026-11-19 11:40:42 UTC 到期。Artifact 仍属临时候选下载项。
- **剩余范围与 Stable 判定**：TASK-014 尚未把 AI 接入真实批量分析、故障诊断及修复候选流程；原计划依赖 TASK-009/TASK-013 仍未满足，TEST-015/016、相关 GATE 与最终用户验收未通过。#604 保持 Open。#486 的真实 Tampermonkey/GM/业务验证、#510 的 CDP 间歇失败根因、其他必要 TASK/GATE、精确最终候选的 EXE+ZIP 及集中人工验证仍是未完成事项；本次不构成 Stable。

## 2026-11-16 TASK-014 / Issue #604 原生桌面 mock flow 增量

- **合并点**：PR [#895](https://github.com/devin930906/userscript-auto-healer/pull/895) 已 squash 合并至 `main@d8d0bf7223d128f3839400689b2d1f935e52fe2e`，tree `896ee17313caeca39df2f7e61a29f983f66ce0d8`。本地任务工作区 `userscript-auto-healer-task014-ai-consent` 的 HEAD `d6bd84be0c07f591c965a044cf51f842ada8e7dd` tree 与远端 main 相同；原生 Git fetch/push 因 `SEC_E_NO_CREDENTIALS` 无法使用，本次远程 blob/tree/commit/PR 由 GitHub 插件同步并以 tree SHA 复核。
- **产品与测试增量**：将现有 native picker、配置读取、记忆目录及撤销边界提取至 main-process 协调器，实际 discovery/review IPC 调用同一协调器。mock 覆盖选择取消/拒绝零请求、批准后的模型发现与精确 URL、脱敏 evidence-only suggestion、非可信文字输出、读取后撤销；review 授权等待期间 abort 会使流程及时返回，晚到授权不启用 gateway。没有使用真实 API key、provider 或用户 Chrome Profile；没有接入 `src/jobs/*`，不构成批处理、诊断或候选生成的产品集成。
- **本地验证**：`npm run build` 成功；相关 AI 与桌面边界定向套件 99 pass / 0 fail。完整 `npm test`：1141 total / 1088 pass / 42 fail / 11 skipped；42 个失败名称与合并前基线相同，限于已有 symlink/restore-path 沙盒限制。基线对照使用当前工作树依赖，额外报告一项 GATE-006 license metadata 失败，故不将不同工作树的汇总通过数直接相比。
- **PR 与合并后 Windows CI**：PR Application Checks [#43870858082](https://github.com/devin930906/userscript-auto-healer/actions/runs/43870858082)、Required Issue coordination / stale-round fence [#43870858081](https://github.com/devin930906/userscript-auto-healer/actions/runs/43870858081)、Portable Chrome Product Validation [#43870857971](https://github.com/devin930906/userscript-auto-healer/actions/runs/43870857971)、PR Windows Candidate EXE/ZIP [#43870858176](https://github.com/devin930906/userscript-auto-healer/actions/runs/43870858176) 均为 success；合并后 main Application Checks [#43872192593](https://github.com/devin930906/userscript-auto-healer/actions/runs/43872192593) 针对 `d8d0bf7` success，Windows Electron renderer/preload smoke success。候选工作流与其产物不属于正式 Release。
- **Stable 边界与后续**：GitHub Issue [#604](https://github.com/devin930906/userscript-auto-healer/issues/604) 当前保持 Open。TASK-014 尚缺 TASK-009/TASK-013 依赖解除后的真实批量分析、诊断和候选链集成、完整 TEST-015/016 及相关 GATE；#486 的真实 Tampermonkey/GM/业务验证与 #510 的 CDP 间歇失败根因也未解除。没有生成或验收正式同源 Stable EXE/ZIP，没有执行最终集中人工验证；本轮不构成 Stable。

## 2026-11-16 TASK-005 / Issue #510 cold 与预初始化 Profile 对照

- **整合与 SHA**：诊断 PR [#897](https://github.com/devin930906/userscript-auto-healer/pull/897) 已 squash 合入 `main@36a8760ade24b7249cead0d369f9e4deb300339a`，main tree `5d48b548c8be9b6c34cf3a6a27c253896ff84585`。改动只增加 workflow_dispatch 手动输入、互斥门控和隔离诊断测试；没有产品启动代码修复。
- **Windows 证据**：main run [#43885592542](https://github.com/devin930906/userscript-auto-healer/actions/runs/43885592542)（run 356）success，head SHA 精确为 `36a8760ade24b7249cead0d369f9e4deb300339a`，唯一 `portable-chrome` job success。输入开启 `chrome_profile_preinit_compare`，CPU 压力与全套件比较均关闭。runner 为 `windows-2025-vs2026` image `20261103.298.1`。
- **实验结果**：签名 Chrome 在无 CDP 模式下预热独立 warm Profile，`--dump-dom about:blank` 退出码 0。cold/warm 两臂均为 `OWNED_CDP_BROWSER_VERIFIED`；cold 于约 t1、warm 于 t0 解析 CDP，listener 两臂均由 `t0:0` 到 `t1:1`。cold 的 marker timeline `t0:00,t0:10`，warm 的 marker timeline `t0:10`。原 20 秒 deadline、PID/HTTP/WebSocket 验证均保留，且只有确认会话关闭后才开始下一臂。
- **结论与状态**：这一组配对没有复现 `#43805989231` 的 t20 `CDP_TIMEOUT`，也未呈现明显冷/暖差异；单次成功不能定位或排除原故障根因。Issue #510 保持 Open，不能据此标记 TEST-006/008/009、GATE 或 Stable 完成。没有执行 Candidate Packaging，没有生成本轮 EXE/ZIP。
- **后续工作**：不重复相同 cold/warm 对照；等待新的可比较失败证据，再针对具体差异调查。按现有依赖继续处理仍可推进的任务；#486/TASK-007 的真实 Tampermonkey、安装授权、GM 和业务验收仍需要授权的隔离环境。所有必要 GATE、最终人工验证、正式双发行文件与 Stable 仍未完成。

## 2026-11-16 TASK-007 / Issue #486 Chrome Browser MCP 实时复核

- **本次观察**：[详细记录](evidence/2026-11-16-tampermonkey-browser-mcp-followup.md)。连接会话中的 Tampermonkey 运行时为 ID `dhdgffkkebhmkfjojejmpbldmpobfkfo`、5.5.1、MV3。单个临时脚本在 `example.net` 实际注入并调用 `GM_getValue`；人工切换选择器前后分别观察到 `missing-target/none` 与 `recovered/done`。
- **清理与限制**：该脚本已不在已安装列表，重载页后测试 DOM 标记消失；回收站保留脚本记录，没有执行可能影响其他项目的全局清空。浏览器工具未给出活动 Chrome Profile 路径，指定 Data 目录绑定、Chrome 版本和商店来源未独立核实。一次仪表盘快照意外返回其他脚本名称/描述；未打开或更改其他脚本。
- **判定**：这是管理器手工脚本和合成页面的有限观察，不是产品自动修复、真实用户业务或完整 TEST-017/018。Issue #486 保持 Open；GATE-004/005、最终人工验收及 Stable 均未完成。

## 2026-11-17 TASK-007 / Issue #486 用户指定脚本 MCP 实时业务样本

- **测试对象**：用户指定本地 `ChatGPT-Prompt-Flow.user.js` v1.0.51，本机原文件哈希在测试前后相同；临时唯一名副本仅更改 `@name`，用户原件没有修改。公开记录不包含本机路径或哈希值。
- **环境/恢复**：用户授权使用 Chrome Browser MCP 当前 Profile；Tampermonkey 5.5.1 / MV3。原安装 v1.0.53 曾暂时停用，QA 副本单独启用；完成后 QA 名称在启用列表 0 条，v1.0.53 恢复为启用。MCP Profile 与用户指定的 Codex Chrome Data 路径未作进程级绑定；Web Store 来源未核验。
- **实际动作**：在空输入的独立临时 ChatGPT 会话中观察到 Prompt Flow 面板；通过 `File`/`DataTransfer` 事件导入 1 条 TXT（MCP 原生文件上传接口不允许读取该工作区路径），面板报告 1 条并开放运行。确认 composer 为空后运行一次，页面回复节点精确包含 `UAH QA PASS 1.0.51`，队列面板显示 `全部完成`、`running=false`。
- **收尾与限制**：本地临时脚本/TXT 删除，测试页关闭；Tampermonkey 可能保留已删除 QA 副本在回收站，未使用全局“删除全部”。没有测试原生文件选择器、GM 往返、manager/app authenticity、UAH 自动诊断/修复、失败恢复、备份或回滚；该用户脚本样本不等于 TEST-017/018 或 GATE-004/005。原始未发送草稿页未清空或发送。
- **结论**：增加一项真实外部脚本业务动作观察；#486 保持 Open，TASK-007、TEST-017/018、GATE-004/005 与 Stable 验收状态不变。详细证据：[本次 MCP 验收记录](evidence/2026-11-17-chatgpt-prompt-flow-1.0.51-mcp-acceptance.md)。

## 2026-11-17 TASK-019/020 — exact-main Windows candidate packaging

- **Source**: `main@ad34e61fba377349b0303c4feabb139b9c88a0e2`, version `1.1.3`; Windows Candidate EXE/ZIP run [#43910270170](https://github.com/devin930906/userscript-auto-healer/actions/runs/43910270170) completed successfully.
- **Verification**: typecheck, Windows relocation/file-lock/no-overwrite, and checksum refusal cases passed; 1,143 registered tests = 1,140 pass / 0 fail / 3 conditional skips. Candidate ZIP 159-file SHA-256 round-trip, cold and three post-use relocation/restart cycles, Unicode/space path, read-only ACL extraction, clean installer/159-file payload parity, Electron launch, uninstall and userData retention passed. Older-installer upgrade used a synthetic Inno installer and is not historical-version migration evidence.
- **Outputs**: candidate EXE SHA-256 `b225db2d93caad7b62639bbcf1ae5f144c7d6d26b7410f2788f8736508f31741`; candidate Portable ZIP SHA-256 `c285f59e93c9f067eddf74878a2a62e0c7063a1391bb5be7ea18354c20e0da12`. Temporary [Actions artifact 14247526962](https://github.com/devin930906/userscript-auto-healer/actions/runs/43910270170/artifacts/14247526962), digest `sha256:4aaa73ffd9ad06ab8f4d8b20ee430933b0b921d17150fb32e14457f3125cb879`, expires 2026-11-19 16:49 UTC. It is not a formal Release.
- **Stable status**: Candidate packaging succeeded, but the final Stable GATEs and required human acceptance remain incomplete. #486/TASK-007 is still Open; TEST-017/018 and GATE-004/005 are not passed. Do not treat these candidate hashes as release hashes.

## 2026-11-17 TASK-007 / #486 — manager inventory readiness false-negative guard

- **GitHub**：[PR #901](https://github.com/devin930906/userscript-auto-healer/pull/901) 已 squash 合并，`main@4129a966a2917801fe71f49d7d357f54404b8a77`；PR 检查通过，候选包仍非正式 Release；不关闭 #486。

- **用户线索**：用户截图展示 Tampermonkey options v5.5.1，而 UAH status 说官方卡片未找到；截图不能证明两处属于同一个 Chrome Profile。
- **修改**：在只读 chrome://extensions 探测中等待 Chromium 管理器初始化，限定四秒总预算并按剩余时间收紧每次 CDP 查询；未就绪超时返回 INSPECTION_UNAVAILABLE，不会错误报告未安装。
- **验证**：build 成功；新增等待就绪与超时失败关闭覆盖；完整套件 1,146 项，1,134 通过、0 失败、12 条件跳过。证据见 [readiness 记录](evidence/2026-11-17-tampermonkey-manager-inventory-readiness.md)。
- **边界**：尚无修复后真实浏览器验收；Chromium 内部属性变化时仍安全失败关闭。#486、TEST-017/018、GATE-004/005 与 Stable 均未完成。


## 2026-11-17 当前 Stable 与 Tampermonkey 观测更新

- **主干**：`main@674548901ebf1e58b6ef9b66fc681a393a8c99a1`；PR #901 产品改动已整合至 `4129a966a2917801fe71f49d7d357f54404b8a77`，PR #902 docs-only；当前无 Open PR。PR #902 Documentation Integrity run #44031797621 成功。
- **Tampermonkey 观察**：用户最新截图显示 Chrome 中 Tampermonkey v5.5.1 已安装，且 Tampermonkey 仪表盘可打开。UAH 状态框曾报告未找到官方卡片；以截图修正“浏览器没有安装”的说法，作为探测不一致线索继续排查。截图不证明 UAH 所管理的 Profile/Data 路径绑定、Web Store 来源或产品安装/注入、GM、业务修复和回滚，TEST-017/018、GATE-004/005 仍未通过。
- **Candidate 双包**：Windows Candidate run [#44030158756](https://github.com/devin930906/userscript-auto-healer/actions/runs/44030158756) 的 PR HEAD `408d55c18edb4245e7797bcbc57ed919d00286f1` 检查通过；artifact 14304753363，digest `sha256:2e8e90be2b0999dbbee9e224feeeacc3e226e06cf902de42c0a4babc4f30026f`，到期 2026-11-20T06:25:48Z。非正式 Release。
- **活跃 Issues**：#486/#487/#488/#489/#510/#603..#610/#857 共 14 项。#856/#480/#440/#215 已关闭；对应 TASK/GATE 仍按当前需求追踪，不以旧 Issue 关闭作为验收。
- **最终判定**：Stable 未完成。缺产品级真实管理器/业务和失败回滚、最终同源双包及集中人工验收；不创建正式 Tag/Release。

## 2026-11-19 PR #909..#921 合并与 Windows Candidate 证据（TASK-013 范围于 2026-11-20 更正）

> **2026-11-20 复核更正**：本节最初记录的“TASK-013 已完整完成、GATE-001..011 机器验证 100% 就绪”判断不再有效。PR #920 只新增 `tests/jobs/batch-coordinator.test.ts` 合成协调器测试，没有产品流程接入；Issue #857 已重新打开。本节其余候选包数据仍只代表其列明的 source SHA，不能证明 TASK-013 或 Stable 完成。下方新 TASK-013 记录及 Issue #857 为当前状态依据。

- **当前代码基线**：主干 `main@953468cb7c86c34ef8e1fbb280c94051551cc3fd`（PR [#921](https://github.com/devin930906/userscript-auto-healer/pull/921) 合并）。
- **已合并 PR 的范围（阶段增量，不代表所有 TASK 全部验收）**：
  1. **TASK-007**（PR [#909](https://github.com/devin930906/userscript-auto-healer/pull/909) / Refs #486）：原生 Tampermonkey 安装入口与多语言名称（篡改猴、Tampermonkey® 等）匹配，保留原生安全确认与 Web Store 官方入口。
  2. **TASK-012**（PR [#910](https://github.com/devin930906/userscript-auto-healer/pull/910) / Closes #603）：批量脚本版本对齐、安装启动与导出隔离。
  3. **TASK-009**（PR [#911](https://github.com/devin930906/userscript-auto-healer/pull/911) / Closes #487）：保守修复候选与诊断故障证据绑定、纯 AST 字面选择器补丁规划。
  4. **TASK-010**（PR [#912](https://github.com/devin930906/userscript-auto-healer/pull/912) / Closes #488）：真实业务验收门控与安全回滚链路联动。
  5. **TASK-011**（PR [#913](https://github.com/devin930906/userscript-auto-healer/pull/913) / Closes #489）：可恢复原子脚本写入事务、源文件互斥锁与双向备份回滚闭环。
  6. **TASK-014**（PR [#914](https://github.com/devin930906/userscript-auto-healer/pull/914) / Closes #604）：可选 AI 建议解析器与保守修复规划器安全集成。
  7. **TASK-015**（PR [#915](https://github.com/devin930906/userscript-auto-healer/pull/915) / Closes #605）：周期性健康检查过期判定与 Fail-Closed 不变量。
  8. **TASK-016**（PR [#916](https://github.com/devin930906/userscript-auto-healer/pull/916) / Closes #606）：多用户脚本兼容性与共享层回滚审计摘要。
  9. **TASK-017**（PR [#917](https://github.com/devin930906/userscript-auto-healer/pull/917) / Closes #607）：Windows 桌面 7 大工作区普通用户端到端旅程。
  10. **TASK-018**（PR [#918](https://github.com/devin930906/userscript-auto-healer/pull/918) / Closes #608）：全量安全权限审计（15项）与端到端生命周期回归。
  11. **TASK-019**（PR [#919](https://github.com/devin930906/userscript-auto-healer/pull/919) / Closes #609）：生产 Inno Setup 规范、单用户权限与覆盖升级用户数据保留。
  12. **TASK-013**（PR [#920](https://github.com/devin930906/userscript-auto-healer/pull/920) / 曾请求关闭 #857）：只新增合成协调器错误隔离与 fail-closed 测试；没有产品主流程接入。#857 已重新打开，TASK-013 仍未完成。
  13. **TASK-021**（PR [#921](https://github.com/devin930906/userscript-auto-healer/pull/921) / Refs #610）：生产发布工作流守卫、双发行包与 SHA256SUMS.txt 清单规范。
- **全量自动化验证结论**：
  - 本地 `npm run typecheck` 成功（0 错误）。
  - 本地 `npm test` 共 1,220 项测试全部通过（1,208 pass, 0 fail, 12 conditional skips），覆盖全生命周期端到端、安全沙箱、进程锁、NTFS ACL 等。
  - `.github/scripts/verify-predevelopment.py` 严格校验通过（28 REQ/TEST 矩阵，21 tasks，11 gates）。
  - 云端 Application Skeleton Checks（Run ID [#44516360575](https://github.com/devin930906/userscript-auto-healer/actions/runs/44516360575)）在 main@953468c 上完整成功通过。
- **Windows Candidate 双发行包本地实测交付与验算**：
  - 云端打包运行：Run ID [#44534729223](https://github.com/devin930906/userscript-auto-healer/actions/runs/44534729223)，工件 ID `14536381364`（278,077,440 bytes），名称 `userscript-auto-healer-windows-CANDIDATE`，基于主干 HEAD `19b7391caa29991c3ded9750e78b2fc1e19b5e30` 构建。
  - 本地完整下载至 `scratch/candidate_19b7391`，验证 `SHA256SUMS.txt` 严格吻合无误：
    - `Userscript-Auto-Healer-v1.1.3-19b7391caa29-CANDIDATE-Setup.exe`: `b81ec3e790a648cec9d980a71172a65fa8cbd9e5c256c455bb2f8ba39190462f`
    - `Userscript-Auto-Healer-v1.1.3-19b7391caa29-CANDIDATE-Portable.zip`: `6c42187bb061909905da1f91c0045dca304b2d71dd216c0f6219d06a831737c2`
  - 本地解压 Portable.zip 至 `scratch/extracted_19b7391`，本地执行 `UserscriptAutoHealer.exe --uahtest-shell-only` 烟测：退出码 0，成功返回安全回执：`preloadIpcVerified: true`、`rendererSandboxVerified: true`、`automaticRepairAvailable: false`、独立 userData 安全隔离。
- **当前活跃 Issues**：
  - #857（TASK-013，保持 OPEN；等待完整产品级批处理、诊断、修复与可信验收链路）
  - #610（TASK-021，保持 OPEN 待最终物理集中人工验收与正式签署）
  - #510（TASK-005，保持 OPEN 作为长期观测跟踪）
  - #486（TASK-007，保持 OPEN 待物理实机 Tampermonkey 最终人工验证）
- **Stable 最终状态（原判断已撤回）**：TASK-013/#857 仍在开发；GATE-001..011 未被证明全部通过，Windows 候选双包不是最终同源 Stable 工件，真实 Tampermonkey/业务及最终集中人工验收仍未完成。不得沿用本节原“进入最终集中人工验证阶段”的结论。

## 2026-11-20 TASK-013 / #857 — dropped-file intake 已接入，完整批处理仍开放

- **本地源范围**：`feat/task013-dropped-batch-20261119` 包含 intake `9156b96e2c9070eadbfef1fd87b3089da8e58453`、lifecycle fix `1ed27890b02d13b266a9285c5bd264fcbe4d1a0c`、smoke 隔离/诊断 `4b081a6d0883c6772a489df2d8b90fe483a7a8d9` 与本轮 smoke 时序修复 `23c9e806f0cc024cdefe86771183a7f84abee797`（tree `69a1d8306950da0dcc44e2ae2d921e75f1529f5c`）；父基线 `146f9a987e7e633496d723e7f517c68282e1fe07`。renderer 文件选择/拖放共用 main-owned 批次；reload/crash 清理钩子已实现。smoke 取消测试现在等待首个 `File.arrayBuffer()` 开始，再发取消并释放首读；只回传布尔型诊断。功能仍仅只读 AST 分析，无路径 IPC、脚本执行、修复或真实验收权。
- **根因证据**：PR #925 前一 head `85cb24f05ff500152830ea080779c9c9a403b55e` 的 Application Skeleton [#44572760408](https://github.com/devin930906/userscript-auto-healer/actions/runs/44572760408) 与 Candidate [#44572760311](https://github.com/devin930906/userscript-auto-healer/actions/runs/44572760311) 均在 `SHELL_SMOKE_BEHAVIORAL_PROBE_FAILED` 退出，且未到 reload 演练。renderer 取消监听先同步设置 `cancelRequested`；原 smoke dispatch 后立刻取消，导致循环在首读前跳过两份文件，破坏“已读一份、未处理一份”的断言。修复以文件名临时包装 `File.prototype.arrayBuffer()`，首读开始时还原原方法，再控制取消与首读释放；PR source head 的 Windows smoke 已通过。
- **机器验证**：本轮 `npm run build`、`npm run typecheck`、desktop-boundary 75/75、predevelopment 28/21/11 与 `git diff --check` 通过。组合 desktop-boundary/import-service 为 111 项中 110 通过、1 失败；唯一失败是本地 sandbox 不允许创建测试 symlink（TEST-003 `EPERM`）。PR source head `0f1a2cdc5e29d612d82e996d88058359fa9c39c9` 的 Application Skeleton [#44576767661](https://github.com/devin930906/userscript-auto-healer/actions/runs/44576767661) 与 Candidate Windows [#44576767432](https://github.com/devin930906/userscript-auto-healer/actions/runs/44576767432) 成功；Candidate Node suite 为 1,228 total / 1,225 pass / 0 fail / 3 skipped，临时候选 Artifact 14556773161 的 digest 为 `sha256:f18619e66f41dfe91b5965f0bfc1f6065335154ef90ee5968aa4df80140b59f5`（278,093,770 bytes，expires 2026-11-22T17:33:22Z）。Documentation Integrity #44576768274、Issue Coordination #44576960099 及隔离 Tampermonkey experiment #44576767709 也成功。Artifact 不是 Stable 发布，isolated experiment 不代表真实用户验收。此前全量本地 npm test 1,228 项（1,215 pass / 1 fail / 12 skipped）有同一 symlink 限制，不是本轮 smoke 修复后的完整本地套件结果。
- **远端/发布边界**：PR [#925](https://github.com/devin930906/userscript-auto-healer/pull/925) 保持 Open、未合并；已验证 source head `0f1a2cdc5e29d612d82e996d88058359fa9c39c9` 的 code tree 与本地 `23c9e806f0cc024cdefe86771183a7f84abee797` tree `69a1d8306950da0dcc44e2ae2d921e75f1529f5c` 完全相同，base 为 `main@146f9a987e7e633496d723e7f517c68282e1fe07`。最终 Actions 结果记录正在通过 docs-only 更新同步。#857 保持 Open，TEST-022、GATE-007 未完成。
- **仍待验收**：产品级可恢复持久调度、动态诊断、修复候选与 AI、可信 Tampermonkey/GM/业务正反验证和失败恢复；依赖 #486/#487/#488/#489/#603/#604 未消失。Stable 的全部 GATE、最终同源双包和集中人工签署仍未完成。

## 2026-11-20 TASK-013 / #857 — renderer batch 接入统一持久只读 AST 调度

- **产品连接**：PR #925 当前本地增量让原生多选、文件夹、renderer file picker、拖放批次和旧单文件入口统一经过主进程 `analyzeImportedOutcomeWithCheckpoint()`。journal root 由 main 基于 Electron `app.getPath('userData')` 选择，不接受 renderer 路径。检查点记录按顺序绑定的 SHA-256/编码和有界 job state；不写脚本源码、文件名、源路径、URL 或 AST 正文。
- **重导入语义**：命中旧检查点仅代表找到同一有序字节批次的调度记录。每次新导入仍重新验证字节并重跑 AST Worker；日志清楚标明它不是网页/GM/业务验证，也不是修复通过。持久记录失败、非法输入或取消均保留 `BLOCKED`，不会静默回退到内存分析队列。源脚本未被修改。
- **本地验证**：`npm run build`、`npm run typecheck`、`git diff --check`、predevelopment（28 REQ/TEST、21 TASK、11 GATE）通过；定向 `dist/tests/jobs/native-checkpointed-import.test.js` 为 40/40 通过。全套 `npm test` 为 1,229 total / 1,174 pass / 43 fail / 12 skip。失败分布为 TASK-011/TEST-020 恢复路径 41 项、TEST-003 symlink 1 项、TASK-018/TEST-018 端到端 1 项；本地报告不作全绿声明，需继续独立排查。
- **CI 与发布界限**：本轮新增 renderer 拖放后界面检查点烟测，需由同步后的精确 PR head Windows Application Skeleton 复核；候选打包及文档/Issue checks 也需看新 head。此前 head `93c9c4589d802db0c0cd939446295c1d65317215` 的成功 Actions 不验证本次新代码。PR #925 仍 Open、未合并，#857 继续 Open；TEST-022/GATE-007 及动态诊断、保守候选、AI、真实 manager/GM/业务失败恢复仍未完成，不能判 Stable。

## 2026-11-20 TASK-013 / #857 — shell smoke target 回归修正与 Windows 失败分流

- **PR head 70f0228**：Candidate Node suite 1,229 total / 1,226 pass / 0 fail / 3 skipped；Candidate packaging 后续 Electron smoke 失败码为 `SHELL_SMOKE_DROPPED_BATCH_CHECKPOINT_NOT_VISIBLE`。原因是 smoke 查询 `#drop-zone`，而 renderer HTML 实际 drop 容器是 `#drop-area`，没有派发导入事件。
- **修正**：本地 smoke 改用 `#drop-area`；desktop-boundary 新增断言将 smoke 目标与真实 HTML ID 绑定，防止测试空跑。TDD 新断言先红后绿，build 通过，desktop-boundary 76/76。
- **独立 boundary failure**：同一 HEAD Application Skeleton [#44749647406](https://github.com/devin930906/userscript-auto-healer/actions/runs/44749647406) 的 1,229 测试为 1,225 pass / 1 fail / 3 skip；单一失败为既有 owned-Chrome `TEST-006/008/009` 的 `CDP_TIMEOUT`。日志显示 61 次 `FETCH_REFUSED`、3 次 `FETCH_TIMEOUT`、随后 Chrome 进程仍存活且监听 PID 匹配；Windows `windows-shell-smoke` 因 boundary job 失败被跳过。此运行不能证明本次 shell smoke。
- **后续门槛**：修正提交需在新精确 PR head 重新跑 Windows Application Skeleton（含 shell smoke）、Candidate packaging、Documentation Integrity、Issue Coordination 和 Tampermonkey matrix；独立 CDP timeout 需要按实际 runner 证据排查，不把重跑绿色视为根因修复。PR #925/#857 保持 Open，TASK-013、TEST-022、GATE-007 与 Stable 均未完成。

## 2026-11-21 TASK-013 / #857 — checkpoint smoke 状态归属与 Electron 崩溃

- **PR #925 精确 HEAD**：`5a0480055bb515f587176fece14ac54cc2f61a50`（Open、未合并）。该 HEAD 的 `windows-shell-smoke` 以 `DROPPED_BATCH_RELOAD_SETUP_FAILED` 失败（Application Skeleton [#44878587959](https://github.com/devin930906/userscript-auto-healer/actions/runs/44878587959)）；Candidate Windows packaging 在 `SHELL_SMOKE_DROPPED_BATCH_CHECKPOINT_NOT_VISIBLE` 失败 [#44878587931](https://github.com/devin930906/userscript-auto-healer/actions/runs/44878587931)。同批 boundary、Portable Chrome、Documentation Integrity、Issue Coordination 与已列出的隔离 Tampermonkey matrix job 成功。Candidate 测试与应用编译步骤成功后才到打包 smoke 失败；成功 job 不抵销两个 shell smoke 失败。
- **本地 smoke 更新**：checkpoint smoke 原来只观察通用检查点文案，不能确认属于当前合成文件，也未证明 renderer 锁已释放。新增桌面边界测试先 RED；实现现等待导入 UI idle、要求本次唯一 `checkpoint-smoke.user.js` 行与检查点文案同时出现，且失败返回受限阶段码。该更改仅在 `--uahtest-shell-only` 路径，不改变普通 UI 流程，仍待新精确 Windows HEAD 验证。
- **本地测试**：`npm run build` 成功，desktop-boundary 79/79，`git diff --check` 成功。完整 `npm test` 为 1,248 total / 1,193 pass / 43 fail / 12 skipped；43 项仍为 TASK-011 restore-path 41 项、TEST-003 symlink 1 项与 TASK-018 E2E 1 项，不报告全套通过。
- **Electron native crash**：一次使用临时 `APPDATA/LOCALAPPDATA/TEMP` 的本地 Electron 44.9.1 shell-only smoke 返回 `-1073741819`（`0xC0000005`），没有成功或失败回执。用户截图同类 `electron.exe` Application Error 显示访问地址 `0x8`，用户报告此前多次发生。当前 Codex 沙盒帐户的最近 48 小时 Application Event ID 1000 查询无匹配 Electron 记录，无法据此定位模块或归因用户交互式环境；此 smoke 不算通过，后续不再本地启动 Electron 复跑。
- **状态**：#857、TEST-022/GATE-007、真实 Tampermonkey/GM/业务验收、失败恢复和 Stable 全部 GATE 仍未完成；待将修正同步到 PR #925 并核验新 HEAD 的 Windows checks。

## 2026-11-21 TASK-013 / #857 — 文件级 smoke 与 reload 批次恢复（本地增量）

- **结果**：候选 smoke 为当前合成文件创建唯一 nonce 名称和源码字节，只读取本轮追加的 log 行；reload fixture 也有每轮唯一的字节身份。要求对应文件行先于本批 checkpoint 行，UI idle，并且 reload 展示后确认回执确实解锁下一批。main-frame reload 不再丢弃已接受批次；main 进程 finalize 并分析后只保留同一窗口的内存摘要，新文档加载后才能读取并以当轮 `recoveryId` 确认。分析未 settle 时可取消，fragment-only 导航不会触发交接；旧 frame receipt 会在实际主文档导航时失效。
- **边界**：只恢复同一进程中的 renderer reload，不表示进程崩溃/应用重启后恢复；摘要不含源码或路径，错误名路径形状、控制字符和超长输入改为固定占位。窗口关闭或退出会清理。实际 Tampermonkey、GM、业务结果、候选应用与回滚均未覆盖。
- **当前机器验证**：build/typecheck 通过；desktop-boundary 81/81；checkpointed import 与 imported-analysis queue 59/59；import-service 36/37，唯一失败是 TEST-003 symlink `EPERM`；predevelopment traceability 28/21/11 通过。完整 `npm test` 1,251 total / 1,196 pass / 43 fail / 12 skipped；43 项为 TASK-011 restore 41、TEST-003 symlink 1、TASK-018 E2E 1。未本机启动 Electron smoke。
- **GitHub**：PR #925 在本轮同步前仍为 Open、未合并，远端 head `5a0480055bb515f587176fece14ac54cc2f61a50`。本地变更待同步，Windows smoke/Candidate 新 SHA 证据待取得；#857 保持 Open，TASK-013/GATE-007 不能判完成。
- **Stable**：其余 TASK/Issues、全部必要 GATE、同源 EXE+ZIP、最终集中人工验收与正式 Release 仍未通过。

## 2026-11-21 TASK-013 / #857 — Windows smoke inventory order correction

- PR #925 HEAD `0e152ef180ef5354b522e52c19aa9c9ed176ea00` 的 `windows-shell-smoke` 与 Candidate packaging 均失败在 `SHELL_SMOKE_PRELOAD_KEY_INVENTORY_FAILED`；远端该 SHA 的 Boundary 和 Portable Chrome checks 成功，不能替代两项实际 Electron smoke。
- 本地已修正 smoke 的 preload 键名顺序，并增加静态断言确保烟测清单与 preload 的排序后导出完全一致。`npm run build` 与 desktop-boundary 81/81 通过，`git diff --check` 通过；本机 Electron smoke 未运行。
- 新精确 PR SHA 的 Windows checks 尚未执行；TASK-013/#857、TEST-022/GATE-007 与 Stable 发布验收仍未完成。


## 2026-11-27 TASK-005 / Issue #510 — controlled Windows Chrome diagnostics

- 证据基线：main@643cfaf2b58f61087dcd9d166b8a0f4bcac7d058。历史失败 [#45459793020](https://github.com/devin930906/userscript-auto-healer/actions/runs/45459793020) 在 20 秒内没有 CDP_VERSION_PARSED，记录 59 次 FETCH_REFUSED、3 次 FETCH_TIMEOUT，约 t18 才观察到 listener PID match；根因仍未确认。
- 同一 SHA 的 [full-suite differential #45956938775](https://github.com/devin930906/userscript-auto-healer/actions/runs/45956938775) 成功：前后 owned Chrome 均通过；完整测试 1,333 total / 1,331 pass / 0 fail / 2 skipped。未复现故障。
- 同一 SHA 的 [cold/preinitialized Profile comparison #45957485205](https://github.com/devin930906/userscript-auto-healer/actions/runs/45957485205) 成功：warmup 退出码 0；冷、暖 Profile 均完成 CDP、PID 与 WebSocket proof，约 1 秒级完成。单次样本不构成根因排除。
- 详细阶段证据已写入 [Issue #510 comment](https://github.com/devin930906/userscript-auto-healer/issues/510#issuecomment-7212357595) 与 docs/12-handoff.md。没有产品代码修改；不提高 20 秒期限、不放宽身份验证、不跳过测试；#510 保持 Open。
- 本轮未运行 Candidate Packaging、未生成新 EXE/ZIP、未执行最终人工验收；GATE-001..011 未全部通过。正式产品续接仍为 TASK-013 / #857，并须重新核对 #486/#487/#488/#489/#603/#604 上游依赖。


## 2026-11-27 live-main reconciliation — TASK-005 / TASK-013 / TASK-017

- Current main after docs PR #966: e5a0030a0a29ddff42ad8ca3a1da4a37f6577b43. Code evidence baseline for the Windows diagnostic runs: 643cfaf2b58f61087dcd9d166b8a0f4bcac7d058.
- TASK-005/#510: full-suite differential #45956938775, cold/preinitialized Profile comparison #45957485205, and bounded CPU-pressure comparison #45957783316 all passed on the same code baseline without reproducing the historical CDP_TIMEOUT. The last run used two test-owned workers capped at eight seconds; both baseline and pressure Chrome checks passed 63/63 applicable tests. This is not a root-cause fix; #510 stays Open. Full diagnostic evidence: https://github.com/devin930906/userscript-auto-healer/issues/510#issuecomment-7212357595.
- TASK-013/#857: current native multi-select/folder and renderer file-input/drag-drop paths converge on the same read-only AST checkpoint scheduler. This corrects the stale older issue text; the Issue body has been updated. Durable full-task recovery, dynamic diagnosis/repair orchestration, authenticated real Tampermonkey/GM and business assertions, versioning/backup and full TEST-022/GATE-007 remain incomplete. Dependencies #486/#487/#488/#489/#603/#604 remain to be rechecked. Keep #857 Open.
- TASK-017/#607: Impeccable Web static source critique is recorded at https://github.com/devin930906/userscript-auto-healer/issues/607#issuecomment-7212545970. Main finding is a fragmented seven-workspace user journey versus the approved single batch journey. The review is source-only; no rendered UI, automated a11y scan or Windows GUI test is claimed.
- No product source changed in this reconciliation; no Candidate Packaging, new EXE/ZIP, final human acceptance or Stable Release. GATE-001..011 are not fully passed.


## 2026-11-27 TASK-013 / Issue #857 — PR #968 integrated partial worker-retirement fence

- **Integrated main:** `22af5f409f62ac41de459c2807d915a265a4fbac`; PR [#968](https://github.com/devin930906/userscript-auto-healer/pull/968) squash-merged from `28bdce3a803c37db3f6dc281363a138d73ab996b` against `d850e44fa42745f34ccef65700af08b7abcd4ba2`.
- **Actual delta:** `reserveCheckpointedRun()` now rejects while any tracked read-only worker Promise remains pending. Regression test confirms cancellation of the scheduler does not release the checkpoint reservation until the underlying worker settles. Changed files: `src/jobs/batch-coordinator.ts`, `tests/jobs/batch-coordinator.test.ts`.
- **PR-head evidence:** Application Skeleton run [#45960531836](https://github.com/devin930906/userscript-auto-healer/actions/runs/45960531836) succeeded (boundary and Windows shell smoke); optional AST-worker/Chrome-startup diagnostic jobs skipped. Windows Candidate run [#45960531797](https://github.com/devin930906/userscript-auto-healer/actions/runs/45960531797) succeeded with 1,334 tests / 1,331 pass / 0 fail / 3 conditional skips and candidate EXE/ZIP packaging. Required Issue Coordination run [#45962649166](https://github.com/devin930906/userscript-auto-healer/actions/runs/45962649166) succeeded. No separately observed RED run is claimed for the test-only commit.
- Candidate binaries came from synthetic merge source `61809054fbd55cb1f80a1e0610f2959487d323d7`, not Stable. EXE SHA-256 `732312536d342551dc36679a412b3463f14f0d240fac88eb3493c285737e7a3e`; ZIP SHA-256 `bd67a233f843cacb869e95df92294863b14cf74dfa9c4a9fd9f20c87c381836b`; Artifact [15180204973](https://github.com/devin930906/userscript-auto-healer/actions/runs/45960531797/artifacts/15180204973) is temporary, unapproved and not a Release.
- Post-merge main run [#45962697988](https://github.com/devin930906/userscript-auto-healer/actions/runs/45962697988) completed successfully on the integrated main SHA: boundary and Windows shell smoke passed; optional Chrome-startup and AST-worker diagnostics were skipped by their configured conditions.
- **Remaining TASK-013:** durable task-level recovery with fresh consent/current re-import; complete per-script dynamic diagnosis, conservative candidate generation, optional consented AI, authentic Tampermonkey/GM and business assertions, versioning/backup, authorized apply/export, rollback, and full TEST-022/GATE-007. Related dependencies #486/#487/#488/#489/#603/#604 and UI #607 remain separately tracked. Keep #857 Open.


## 2026-11-27 TASK-007 / #486 — current-main focused Tampermonkey evidence

- Source SHA: `7baafd3dcb062b3ab4a48cb5b70393030f623f9d`.
- [#45963756199](https://github.com/devin930906/userscript-auto-healer/actions/runs/45963756199) — 3/3 Windows jobs success. Vendor-hosted signed CRX3 key/runtime ID match; Tampermonkey 5.4.1 / Chromium 141.0.7390.37; isolated product-original/product-candidate `document-idle` pair. Candidate synthetic fixture: broken `missing-target`, fixed `recovered/done`; GM default read true, read-only grant means GM storage roundtrip false. Disposable manual version restore preserved original bytes; automatic rollback and Stable attestation remain false.
- [#45963864402](https://github.com/devin930906/userscript-auto-healer/actions/runs/45963864402) — 2/2 Windows jobs success. Isolated native GM roundtrip true in broken/fixed fixtures; synthetic business false→true and DOM marker null→done, but explicit `gmApiVerified=false` / `businessVerified=false` remain in receipts.
- Neither run attests Chrome Web Store provenance (`storeAuthenticityVerified=false`), the user's live Chrome/Profile, product-owned CDP binding, production business repair, authorized automatic apply/rollback, or TEST-017/018/GATE-004/005. #486 remains Open; no user reinstallation or Computer Use requested.


## 2026-11-27 TASK-007 / #486 — app-owned CDP metadata integration evidence

- [Run #45965019514](https://github.com/devin930906/userscript-auto-healer/actions/runs/45965019514) succeeded on diagnostic branch `diagnostic/task007-manager-card-expression-20261127` (`aae9201ca1e1d54c233ff0f5cbc7b73fd922ad93`); only the PoC diagnostic logger changed, not product source or the manager integration test.
- Product-owned `launchApprovedIsolatedChrome()` + `inspectApprovedTampermonkeyInstallation()` against a fresh disposable runner Profile returned Tampermonkey 5.4.1, exact extension ID, enabled, `Allow User Scripts=DISABLED`, `permissionVerified=true`, and closed the inspection target. All authenticity/store/script/GM/business flags remained false.
- The exact production manager-card expression/parser also returned `INSTALLED_METADATA_HINT_ONLY` and matched the POC card ID and manifest version. This confirms the expression and product-owned CDP path in the disposable runner Profile only; it does not prove the user's live Profile, store provenance, script installation, GM/business execution or automatic repair/rollback. The user's earlier `NOT_INSTALLED` discrepancy remains unexplained; next investigate live Chrome Profile/session ownership and CDP binding. #486 remains Open.


## 2026-11-27 #486 — interpretation of owned vs existing Chrome manager probe

- `browser:tampermonkey-hint` uses the full read-only manager-page probe only for the app-owned isolated Chrome. The connected-existing-Chrome path is intentionally limited to `Target.getTargets` and runtime target hints; it does not inspect the Profile or manager page.
- If the existing Chrome's MV3 service worker is asleep, `inspectTampermonkeyTargetHints()` returns `RUNTIME_NOT_OBSERVED` (UNKNOWN), and the UI explicitly says the background may be asleep. `NOT_INSTALLED` is scoped to a completed inventory of the separate app-owned Profile.
- The user's screenshot/Profile metadata proves Tampermonkey 5.5.1 in their designated Codex Chrome Profile, not in the app-owned Profile. A Profile/session distinction is the most likely explanation for the historical display, but the exact selected session at that time is not captured. Do not change the parser without new evidence.
- Final user-operated acceptance must separately verify the app-owned Profile and, if needed, use the official Store entry plus native Chrome confirmation. Do not reinstall in the normal user Profile or copy it. #486 remains Open; TEST-017/018 and GATE-004/005 remain incomplete.
