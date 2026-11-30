# 技术调研与可行性

- 文档名称：技术调研
- 文档编号：DOC-05
- 文档职责：汇总技术路线、候选比较、官方依据与已知 PoC 边界
- 当前版本：1.0
- 状态：待审查
- 最后更新日期：2026-11-30
- 适用范围：项目技术路线和开发/发行可行性判断
- 权威资料来源：[既有技术调研及 PoC 记录](03-feasibility.md)、[架构决策索引](adr/README.md)、[实际依赖清单](../package.json)
- 关联文档：[架构](SYSTEM-ARCHITECTURE.md)、[数据与接口设计](DATA-INTERFACE-DESIGN.md)、[安全风险](SECURITY-RISK.md)、[测试计划](TEST-QUALITY-PLAN.md)、[发行门槛](08-release.md)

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

完整资料清单、调研日期和历史结果保存在 `docs/03-feasibility.md`。动态外部文档须在未来变更前重查。

### 可行性证据分级

- 既有 Windows 托管 PoC 已分别验证限定 Chrome/CDP、Violentmonkey 测试环境、GM API、人工准备的 broken/fixed 合成场景、Acorn 静态解析、临时安装器和原生 ZIP 工具链。
- 2026-10-18 用户连接的真实 Tampermonkey 5.5.1 执行过一次性获授权脚本、`GM_getValue` 与人工 broken/fixed 对照。详情在 [`docs/evidence/2026-10-18-tampermonkey-live-browser-qa.md`](evidence/2026-10-18-tampermonkey-live-browser-qa.md)。
- 这些仅是记录中所列的 PoC 环境和场景。均不能证明产品自动修复、所有 Chrome/Profile 组合、真实用户损坏脚本或 Stable 验收通过。
- 发布和功能状态以当前 SHA 的真实测试/运行证据为准；不得从旧 run 或已发布 `v1.1.3` 推断下一次 Stable 已验收。

### 许可证与供应链

直接依赖版本见 `package.json` 与锁文件。相关依赖的实际许可证、构建 Runner、Actions 来源、权限、许可证扫描和产物来源须按 [测试计划](TEST-QUALITY-PLAN.md) 与 [发布规范](08-release.md) 核实。既有 RAR/WinRAR 记录仅为历史研究，当前便携发行决策是 ZIP。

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
