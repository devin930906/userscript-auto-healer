# 技术调研与可行性

- 文档名称：技术调研
- 文档编号：DOC-05
- 文档职责：汇总技术路线、候选比较、官方依据与已知 PoC 边界
- 当前版本：1.2
- 状态：已确认
- 最后更新日期：2026-11-30
- 适用范围：项目技术路线和开发/发行可行性判断
- 权威资料来源：[架构决策索引](adr/README.md)、[实际依赖清单](../package.json)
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

### 技术选型详细记录

| 技术名称 | 适用目的 | 候选路线 | 需求匹配程度 | 官方资料来源 | 实际版本 | 兼容条件 | 维护状态 | 许可证 | 开发复杂度 | 运行成本 | 构建能力 | 测试能力 | 安全风险 | 升级成本 | 替代方案 | 排除原因 | 最终选型结论 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Electron、TypeScript 与 Node.js | Windows 桌面交互、IPC 与模块集成 | Electron；.NET 桌面；Python 桌面 | 浏览器控制、AST 及 Windows 发行可结合（REQ-001..028） | [Electron](https://www.electronjs.org/docs/latest/)；[TypeScript](https://www.typescriptlang.org/docs/)；[依赖清单](../package.json) | Electron 44.9.1；TypeScript 5.9.3；Node.js >=22 | Windows x64；隔离进程与预载接口 | 依赖锁定；升级前复核上游公告 | Electron MIT；TypeScript Apache-2.0；最终以锁文件和依赖审计为准 | 需要处理 IPC、进程和资源生命周期 | Runner、桌面资源与分发成本待实际测量 | 现有 Windows 构建与打包入口 | 类型检查、单元、Windows Electron smoke | 不可信脚本与跨进程调用 | 按锁文件、兼容和安全回归评估 | .NET 或 Python，经新 ADR 验证 | 增加 JS 分析与桌面工具链组合复杂度 | 采用 ADR-001 |
| Acorn | 保守识别 JS 解析树和定位器 | Acorn；其他 ESTree 解析器；正则 | 字面 AST 覆盖 REQ-004、013 的静态部分 | [Acorn](https://github.com/acornjs/acorn)；[静态 PoC](https://github.com/devin930906/userscript-auto-healer/actions/runs/39093951314) | 8.14.0 | 用脚本语法选项解析；动态表达式保留未知 | 依赖锁定；跨语法升级需回归 | MIT，见锁文件 | 分析过程受资源上限；不运行输入脚本 | 本地 CPU/内存，具体基线待测 | Node.js/npm 锁定构建 | 测试字面、动态与无效语法 | 超大、恶意或混淆输入 | 锁定版本与解析结果复验 | 其他 ESTree 解析器 | 正则无法可靠区分语法结构 | 采用 Acorn |
| Chrome／CDP | 获授权观测页面并确认浏览器实例 | 受控自管实例；按归属核验的连接；静态观测 | REQ-006..012；管理器验收需另补 | [Chrome 调试约束](https://developer.chrome.com/blog/remote-debugging-port)；[CDP](https://chromedevtools.github.io/devtools-protocol/) | PoC 验证范围见下表；正式最低版本待验收 | 回环、非默认专用目录、实例身份确认 | 每个支持组合须复核官方行为 | 浏览器使用条款按授权版本核实 | 实例、导航、事件和拒绝路径都须验证 | 本机浏览器或 Runner；待测资源成本 | 支持 Windows 受控诊断入口 | CDP 身份、隔离路径与 Windows 复归 | 错连、未授权目录及页面数据外发 | 浏览器更新后重跑对应测试 | 仅静态报告或受控观察 | 静态分析不能验证业务 | 采用授权的 Chrome/CDP |
| Tampermonkey | 验证真实扩展、注入、GM 和业务 | Tampermonkey；其他管理器独立实测；纯 CDP 诊断 | REQ-017、018、023；GATE-004/005 | [Tampermonkey 文档](https://www.tampermonkey.net/documentation.php) | 正式支持矩阵待建；实际测试版本见已批准的证据 | 合法获得、权限核验、确认注入模式和业务输入 | 随 Chrome 与管理器版本更新复核 | 扩展授权及分发条件需核对；本项目不打包扩展 | 跨管理器、注入时序和业务信号 | 隔离 Runner 或获授权设备；资源待测 | 同源应用构建；扩展通过授权流程取得 | 云端夹具与真实业务分开记录 | 越权执行、误判、隐私暴露 | 按扩展模式和实际权限逐组合验证 | 其他管理器经独立证据作为附加支持 | DOM 或替代管理器无法证明首选管理器行为 | 采用 ADR-005 |
| Inno Setup 与 Windows ZIP | 生成同源安装 EXE 与便携 ZIP | Inno Setup；NSIS；其他经许可的 ZIP 工具 | REQ-027/028、GATE-008/009/011 | [Inno Setup](https://jrsoftware.org/isinfo.php)；[生产脚本](../scripts/windows-package-production.ps1) | Inno Setup 6；实际版本见构建记录 | 干净 Windows、外部路径、运行与数据边界 | 依赖当前 Windows Runner 与验证脚本 | 安装工具及第三方条款发布前核实 | 双包及升级路径分别维护 | Runner、签名和验收成本未确定 | 已存在候选与正式构建入口 | 头部、内容、校验、安装升级与解压直启 | 覆盖、路径穿越、配置泄露 | 更换工具需重新验证合规和发行兼容 | 独立验证后可用其他安装器和真实 ZIP 工具 | 单安装包不满足便携需要 | 适用 ADR-003/004 |
| AI 网关 | 辅助已批准的诊断和可审查候选 | 本地规则；兼容 Chat Completions 与 Responses 的可选自定义服务 | REQ-014..016 及 NFR-010 | [数据与接口](DATA-INTERFACE-DESIGN.md)；用户服务的正式 API 资料由当前配置核实 | 端点与模型由授权用户指定 | 默认关闭；明确同意、白名单、超时及预算 | 合同依端点实测；不声明未核实服务 | 依实际服务及依赖授权核实 | 需严密处理请求、失败、取消与响应不可信 | 由用户端点决定；超预算应停止 | 应用构建不依赖在线服务 | 合同测试、失败负例与经授权的真实服务 | 密钥、日志、外发与提示注入 | 服务或 API 更新后验证合同 | 本地规则 | 强制云端服务违反本地优先 | 保持本地优先及受控可选 AI |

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

技术变更前按上表复查适用官方资料并记录查询日期。

### 可行性证据分级

- 既有 Windows 托管 PoC 已分别验证限定 Chrome/CDP、Violentmonkey 测试环境、GM API、人工准备的 broken/fixed 合成场景、Acorn 静态解析、临时安装器和原生 ZIP 工具链。
- POC-02T-LIVE 留有受限样例的管理器运行与行为断言证据。范围见 [验证收据](evidence/2026-10-18-tampermonkey-live-browser-qa.md)。
- 这些仅是记录中所列的 PoC 环境和场景。均不能证明产品自动修复、所有 Chrome/Profile 组合、真实用户损坏脚本或 Stable 验收通过。
- 发布和功能状态以当前 SHA 的真实测试/运行证据为准；不得从旧 run 或已发布 `v1.1.3` 推断下一次 Stable 已验收。

### 许可证与供应链

直接依赖版本见 `package.json` 与锁文件。相关依赖的实际许可证、构建 Runner、Actions 来源、权限、许可证扫描和产物来源须按 [测试计划](TEST-QUALITY-PLAN.md) 与 [发布规范](STABLE-ACCEPTANCE.md) 核实。便携发行格式、内容校验与运行条件见 ADR-004。

### 证据级别及已实测边界

| 验证编号 | 关联需求 | 待验证问题 | 验证假设 | 运行环境 | 依赖条件 | 验证步骤 | 通过标准 | 实际结果 | 证据位置 | 失败原因 | 技术结论 | 后续影响 | 清理状态 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| POC-01A | REQ-006..011 | 托管 Windows 能否进行回环 CDP | 授权独立 Profile 可识别实例 | Windows 托管 Runner／Chrome | 有界 CDP 及脚本 | 启动并核对握手、目标与简单页面读取 | 预期实例与页面可核对 | 通过（限定托管组合） | [运行记录](https://github.com/devin930906/userscript-auto-healer/actions/runs/39082627685) | 不适用（该组合通过） | 托管 CDP 路线可行 | TASK-005 验证实机与支持组合 | 隔离 Runner 会话；本机不适用 |
| POC-01B | REQ-006..010 | 独立解压的浏览器与数据目录能否正确识别 | 正确目录和实例通过，错误目录拒绝 | Windows Runner／Chrome for Testing | 独立浏览器与 Profile | 核对运行身份，检查不匹配条件 | 合法目标可用、错误条件可区分 | 通过（限定解压组合） | [运行记录](https://github.com/devin930906/userscript-auto-healer/actions/runs/39088772310) | 不适用（该组合通过） | 支持路线可复测，与其他便携组合分别验收 | TASK-005/018 补支持矩阵 | 隔离 Runner 会话；本机不适用 |
| POC-02D | REQ-017、018 | 能否以替代管理器调用实际 GM | 真实扩展可在授权 HTTPS 夹具中运行 | Windows 隔离 Chromium／Violentmonkey | 真实扩展与隔离场景 | 装载并触发脚本，在页面业务断言 GM 结果 | 脚本执行且 GM 返回符合预期 | 通过（替代管理器夹具） | [运行记录](https://github.com/devin930906/userscript-auto-healer/actions/runs/39092523277) | 目标管理器与该夹具不同 | 辅助技术证据 | 正式管理器由 TASK-007 独立验收 | 隔离 Runner 会话；本机不适用 |
| POC-02T | REQ-017、018 | 真实 Tampermonkey 能否在隔离云端运行 | 来源验证后的真实扩展可执行合成业务断言 | Windows Runner／隔离测试浏览器 | 授权来源校验、受控脚本和站点 | 取得已核验来源，按实际注入模式运行 GM 与夹具断言 | 同一运行的来源和适用矩阵均有真实作业证据 | 部分通过（隔离夹具和多种注入时机） | [矩阵运行](https://github.com/devin930906/userscript-auto-healer/actions/runs/45982880215) | 真实失效脚本和用户业务输入不在夹具内 | 真实管理器云端有限可用 | 正式业务、商店安装流程与实际兼容矩阵须另证 | 隔离 Runner 配置；本机不适用 |
| POC-02T-LIVE | REQ-017、018 | 获授权场景能否确认真实管理器行为 | 以最小许可取得实际运行和业务断言 | 获授权的限定实机环境 | 临时测试脚本和目标授权 | 按收据验证脚本执行、GM 和断言，清理临时内容 | 业务结果与权限、清理逐项有记录 | 通过（限定样例） | [受限验证收据](evidence/2026-10-18-tampermonkey-live-browser-qa.md) | 适用范围限于收据 | 可以获得对应真实证据 | 不能推断产品自动修复与正式验收 | 收据记录临时样例已清理 |
| POC-04A | REQ-012、013、018 | 能否观测已知选择器失败和业务恢复 | 人工设置的两套夹具有可区分结果 | Windows Runner／隔离管理器 | 已知故障及修正夹具 | 分别运行两组断言并核对 GM 结果 | 业务失败和恢复与预期一致 | 通过（人工设置夹具） | [运行记录](https://github.com/devin930906/userscript-auto-healer/actions/runs/39093275851) | 不适用（夹具结果符合预期） | 人工故障和成功行为可做对照 | 只证明各自夹具，非自动修复验收 | 隔离 Runner 会话；本机不适用 |
| POC-04B | REQ-004、013 | 能否区分静态与动态选择器 | Acorn 可稳定解析可确定节点 | Node.js Runner／Acorn | 受控 JavaScript 语法样本 | 解析 AST，定位字面与动态表达式 | 准确定位字面并保留动态未知 | 通过（静态样本） | [运行记录](https://github.com/devin930906/userscript-auto-healer/actions/runs/39093951314) | 未覆盖其他语法及任意脚本 | 静态诊断可作为受限输入 | 配合运行时观察和故障分类 | 仅执行分析器；无扩展写入 |
| POC-03A | REQ-027 | Windows 安装器工具链能否完成基本流程 | 临时样例可编译安装并卸载 | Windows 托管 Runner／Inno Setup | 临时文件与可用安装器编译器 | 编译、静默安装并卸载临时样例 | 安装和卸载步骤有成功证据 | 通过（临时工具链） | [运行记录](https://github.com/devin930906/userscript-auto-healer/actions/runs/39089013574) | 正式产品与升级场景另测 | 安装器路线可用 | TASK-019 实施产品与真实升级验收 | 临时样例执行卸载 |
| POC-03C | REQ-028 | ZIP 是否能真实解压及维持文件身份 | 原生 ZIP 支持校验与往返 | Windows 托管 Runner | 临时归档与来源清单 | 归档、读取、解压并对比散列 | 正确文件头、内容与散列一致 | 通过（工具链） | [运行记录](https://github.com/devin930906/userscript-auto-healer/actions/runs/39095747797) | 不覆盖正式便携直启 | 真实 ZIP 工具链可用 | TASK-020 验收便携产品 | 隔离临时文件；本机不适用 |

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
| Windows 双包 | Inno 临时 EXE 与 Windows POC-03C 真 ZIP 压缩/解压/哈希工具链分别通过 | 稳定版正式 Inno Setup EXE + 原生工具真实 ZIP；同源提交、双包独立验收 | 不得声称正式 EXE/ZIP、干净 Windows 直启、升级/卸载和安全已完成 |

## 未决事项

- 正式支持 Chrome/便携 Chrome 的最低版本和组合。
- Tampermonkey 不同 GM、注入模式及独立云端测试矩阵。
- 当前直接、传递依赖与发行授权审计及正式签名路线。仓库未发布独立项目许可证，发行条件须核实。
- 用户环境中的 Windows 最低版本、干净机器安装、ZIP 移动和只读路径验收。
- 官方资料将来变化时需重新核查，不将此文的历史日期视作实时验证。

## 变更记录

| 日期 | 版本 | 变更 |
|---|---|---|
| 2026-11-30 | 1.0 | 汇总既有选型与 PoC，明确证据层级并链接官方原始资料 |
