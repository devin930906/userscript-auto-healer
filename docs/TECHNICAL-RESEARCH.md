# 技术调研与可行性

- 文档名称：技术调研
- 文档编号：DOC-05
- 文档职责：汇总技术路线、候选比较、官方依据与已知 PoC 边界
- 当前版本：1.1
- 状态：已确认
- 最后更新日期：2026-11-30
- 适用范围：项目技术路线和开发/发行可行性判断
- 权威资料来源：[完整历史调研](archive/03-feasibility.md)、[准入实测收据](archive/13-predevelopment-admission.md)、[架构决策索引](adr/README.md)、[实际依赖清单](../package.json)
- 关联文档：[架构](SYSTEM-ARCHITECTURE.md)、[数据与接口设计](DATA-INTERFACE-DESIGN.md)、[安全风险](SECURITY-RISK.md)、[测试计划](TEST-QUALITY-PLAN.md)、[发行门槛](STABLE-ACCEPTANCE.md)

## 正式正文

### 技术选型结论

| 领域 | 当前工程基线 | 已知限制 |
|---|---|---|
| 桌面应用 | Electron + TypeScript/Node，见 ADR-001 | 是可调整的首期安全骨架方向，不表示所有 Stable 行为已经实现 |
| 浏览器连接 | 用户选择的 Chrome + 专用或获授权 Profile + 仅回环 CDP | 进程存活、端口可连或 DOM 可读均不能单独证明目标实例和用户脚本业务有效 |
| 脚本分析 | Acorn AST 与静态元数据解析，动态表达式标记为需运行时核验 | 静态 PoC 不代表覆盖任意混淆、动态调用或恶意输入 |
| 管理器 | Tampermonkey 为首选正式验收目标，见 ADR-005 | Violentmonkey 只能作为辅助技术证据，不能替代 Tampermonkey GATE |
| AI | 用户主动启用后可连接自定义服务，建议内容始终不可信 | 端点、模型发现、成本、授权和实际任务集成需要独立验收 |
| Windows 发行 | EXE 安装版 + 原生 ZIP 便携版，见 ADR-003/004 | 工具链或候选包成功不等于最终产品安装、便携和 Stable 验收 |

当前仓库 `package.json` 声明 Node.js `>=22`，并锁定 Electron 44.9.1、TypeScript 5.9.3、Acorn 8.14.0 等直接依赖。版本升级或许可证状态变化时必须检查锁文件、官方发布信息和实际 Actions，不以本段作为未来版本保证。

### 候选比较

既有调研比较了 Electron + TypeScript/Node、.NET 桌面界面加 JS 分析器、Python 桌面界面。Electron/TypeScript 的选取依据是桌面壳、JavaScript AST、CDP 和 Windows 打包可共用技术栈；.NET 会增加跨语言边界；Python 仍需解决 JS 分析器与可重复 Windows 打包组合。已接受的详细决策和可逆条件记录在 ADR-001。架构改变须以需求和兼容证据复核并形成 ADR，不能因某个工具熟悉或单次 CI 失败直接替换主路线。

### 技术事实与资料来源

以下官方资料用于解释设计约束。正式开发遇到版本相关结论时须重新核对其当前内容，并保留查询日期和受影响版本。

| 主题 | 官方资料 | 对项目的约束 |
|---|---|---|
| Chrome 远程调试 | [Chrome 远程调试端口变更](https://developer.chrome.com/blog/remote-debugging-port) | 默认用户数据目录与调试行为有版本限制，必须使用受控 Profile 并核实所有权 |
| CDP | [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/) | `/json/version`、目标列表及握手证据需要联合核对 |
| Userscript | [Tampermonkey 官方文档](https://www.tampermonkey.net/documentation.php) | `@match`、`@grant`、`@run-at`、依赖和 GM API 会影响运行证据 |
| Chrome 用户脚本 | [Chrome userScripts API](https://developer.chrome.com/docs/extensions/reference/api/userScripts) | 浏览器用户脚本权限不能代表 Tampermonkey 全部行为 |
| Chrome 扩展测试 | [Playwright Chrome Extensions](https://playwright.dev/docs/chrome-extensions) | 测试 Chromium 能力不等于任意正式 Chrome 或真实用户扩展 Profile |
| Windows 安装器 | [electron-builder NSIS 文档](https://www.electron.build/v26/docs/nsis/) | 安装目标与便携目标分别验证，不能用配置推断真实产物已验收 |

完整历史资料清单及原查询日期见 [技术调研归档](archive/03-feasibility.md)。动态外部文档须在未来变更前重查。

### 可行性证据分级

- 既有 Windows 托管 PoC 已分别验证限定 Chrome/CDP、Violentmonkey 测试环境、GM API、人工准备的 broken/fixed 合成场景、Acorn 静态解析、临时安装器和原生 ZIP 工具链。
- POC-02T-LIVE 留有受限样例的管理器运行与行为断言证据。归档保留 [原验证收据](evidence/2026-10-18-tampermonkey-live-browser-qa.md)。
- 这些仅是记录中所列的 PoC 环境和场景。均不能证明产品自动修复、所有 Chrome/Profile 组合、真实用户损坏脚本或 Stable 验收通过。
- 发布和功能状态以当前 SHA 的真实测试/运行证据为准；不得从旧 run 或已发布 `v1.1.3` 推断下一次 Stable 已验收。

### 许可证与供应链

直接依赖版本见 `package.json` 与锁文件。相关依赖的实际许可证、构建 Runner、Actions 来源、权限、许可证扫描和产物来源须按 [测试计划](TEST-QUALITY-PLAN.md) 与 [发布规范](STABLE-ACCEPTANCE.md) 核实。既有 RAR/WinRAR 记录仅为历史研究，当前便携发行决策是 ZIP。

### 证据级别及已实测边界

| 编号 | 验证目标 | 真实结论 | 证据与约束 |
|---|---|---|---|
| POC-01A | Windows 2025 托管 Chrome 155/CDP/独立 Profile | 已通过受限方案 | https://github.com/devin930906/userscript-auto-healer/actions/runs/39082627685；非实际 Windows 10/11 用户设备 |
| POC-01B | 独立解压的 Chrome for Testing 154/CDP 实例归属/错误 Profile | 已通过受限方案 | https://github.com/devin930906/userscript-auto-healer/actions/runs/39088772310；不等于所有第三方便携版 |
| POC-02D | 真 Violentmonkey 2.49.0 的 .user.js 注入与 GM_getValue 实际调用 | **通过** | https://github.com/devin930906/userscript-auto-healer/actions/runs/39092523277；Playwright bundled Chromium、独立测试 Profile、标准 HTTPS |
| POC-04A | 真 Violentmonkey 中两个**人工准备**的已知选择器状态 | **故障与修正后两项通过** | https://github.com/devin930906/userscript-auto-healer/actions/runs/39093275851；broken 与 fixed 各独立 Windows Job；**不是自动修复引擎** |
| POC-04B | 真 Acorn AST：字面 selector 与动态表达式区分、源码行列/所属函数 | **通过静态解析 PoC** | https://github.com/devin930906/userscript-auto-healer/actions/runs/39093951314；三处字面、三处未知；未生成修复补丁、未执行输入脚本 |
| POC-03A | Inno Setup 6 临时 Windows 安装器生成、安装、卸载 | 已通过工具链 PoC | https://github.com/devin930906/userscript-auto-healer/actions/runs/39089013574；不是正式应用安装包 |
| POC-03B | 官方试用 WinRAR 真 RAR5 创建、校验、解压 | 已通过限期评估 | https://github.com/devin930906/userscript-auto-healer/actions/runs/39089224242；长期生产使用许可证**未落实** |
| POC-03C | Windows 原生 ZIP 创建/解压/哈希往返 | **已通过工具链 PoC** | https://github.com/devin930906/userscript-auto-healer/actions/runs/39095747797；不等于正式应用便携 ZIP 或 GATE 通过 |

### POC-04A 人工故障/修正场景：可复用基准

脚本管理器：真实 Violentmonkey MV3 v2.49.0；浏览器：Playwright 隔离 Chromium，Windows 2025；安装源：临时 loopback .user.js 文件；目标网页：`https://example.com/` 标准 HTTPS；独立 Chrome Profile 中用户级扩展权限开启。Playwright 只在自己的测试页预先插入 `#poc-new-anchor`，不修改远端网站，也不包含用户真实账号或私人油猴脚本。

| 样本 | 脚本中的定位器 | 运行时业务断言 | 预期 |
|---|---|---|---|
| `broken` | `#poc-obsolete-anchor`（页面不存在） | `userscriptFixture=executed`、GM_getValue 默认值读取成功，`selectorOutcome=missing-target` 且无目标动作 | **脚本本身执行成功，业务明确失败** |
| `fixed` | `#poc-new-anchor`（页面实际存在） | 脚本/GM 同样成功，`selectorOutcome=recovered`、目标节点 `data-fixture-clicked=yes` | **业务恢复** |

测试源：`poc/windows-manager-extension.cjs`；Windows 工作流：`.github/workflows/windows-manager-extension-poc.yml`，固定 `scenario: [broken, fixed]` 两个独立测试任务。缺少目标业务断言、扩展用户脚本运行或 GM API 成功时该任务必须失败。脚本差异是**事先人工设定**，不得写作“产品能够诊断、自动修复或回滚”。该项目还需要开发中的 REQ/TEST、真实损坏脚本样本及登录等前置条件才能验证真正自动修复。

### 受支持范围：已验证、拟验证、不可承诺三层

| 维度 | 实证通过的实验室组合 | 正式产品目标（仍待矩阵测试） | 不得现在宣称支持 |
|---|---|---|---|
| Windows | Windows 2025 GitHub 托管运行器 | Windows 10/11 x64，依据实际设备与可执行包测试确认最低版本 | 任何未经测试的 Windows 版本、所有硬件 |
| 浏览器/CDP | 托管 Chrome 和独立 Chrome for Testing 对应的 CDP 结果见上表 | 用户选择的 Google Chrome 或受支持便携版本，使用仅回环 CDP，执行实例与 Profile 身份核验 | 只接受实际核验的实例和组合 |
| 油猴管理器 | POC-02D/04A 覆盖隔离测试；POC-02T-LIVE 的范围见原验证收据 | Tampermonkey 是 Stable 首要测试目标。TASK-005/007/018 负责正式支持矩阵 | 独立云端 Tampermonkey CI 和产品自动恢复仍待正式验证 |
| 脚本网站 | 标准 HTTPS `example.com` 的无账户合成场景 | 用户授权实际目标 URL、SPA、异步 DOM、业务断言 | 任意网站、无权访问/登录受控页面；不以“元素找到”当业务成功 |
| Windows 双包 | Inno 临时 EXE 与 Windows POC-03C 真 ZIP 压缩/解压/哈希工具链分别通过；历史 RAR5 仅为已替代选型 | 稳定版正式 Inno Setup EXE + 原生工具真实 ZIP；同源提交、双包独立验收 | 不得声称正式 EXE/ZIP、干净 Windows 直启、升级/卸载和安全已完成 |

## 未决事项

- 正式支持 Chrome/便携 Chrome 的最低版本和组合。
- Tampermonkey 不同 GM、注入模式及独立云端测试矩阵。
- 当前直接/传递依赖许可证审计及正式签名路线。
- 用户环境中的 Windows 最低版本、干净机器安装、ZIP 移动和只读路径验收。
- 官方资料将来变化时需重新核查，不将此文的历史日期视作实时验证。

## 变更记录

| 日期 | 版本 | 变更 |
|---|---|---|
| 2026-11-30 | 1.0 | 汇总既有选型与 PoC，明确证据层级并链接官方原始资料 |
