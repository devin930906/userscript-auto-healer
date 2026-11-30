# ADR-001 — Windows 桌面应用实现基线

- 决策编号：ADR-001
- 决策标题：Windows 桌面应用实现基线
- 日期：2026-10-18
- 状态：已接受
- 关联需求：REQ-001..028，重点 REQ-006..011、REQ-017/018、REQ-026..028。
- 决策背景：Windows 桌面流程需要本地 JavaScript 解析、授权浏览器诊断及独立交付的安装包和便携包。
- 约束条件：隔离 main、preload 与 renderer；脚本和页面内容属于不可信输入；浏览器 Profile 应受授权与归属控制。
- 候选方案：Electron + TypeScript/Node；.NET 桌面壳加 JS 分析器；Python 桌面壳。
- 技术证据：[依赖清单](../../package.json)、[Windows CDP 可行性](https://github.com/devin930906/userscript-auto-healer/actions/runs/39082627685)、[静态 AST 验证](https://github.com/devin930906/userscript-auto-healer/actions/runs/39093951314) 与 [系统架构](../SYSTEM-ARCHITECTURE.md)。
- 最终决策：采用 Electron + TypeScript/Node，使用 Acorn 做静态分析，浏览器活动通过独立的授权接口。
- 选择原因：同一技术栈可承担 IPC、AST、CDP 与 Windows 产物维护，基本可行性已有真实证据。
- 排除原因：.NET 增加跨语言调用边界；Python 仍需分别选型 JavaScript 分析与 Windows 发行。
- 正面影响：共享类型契约、模块接口与回归测试，Windows 构建路径清晰。
- 负面影响：需关注 Electron 体积、依赖升级、Chromium 安全和 Windows 兼容性。
- 风险控制：最小 preload 接口、进程隔离、输入检查、限时取消及来源验证。
- 验证方法：运行类型检查、Windows smoke 和对应 TEST 后再扩大支持矩阵。
- 替代条件：技术路线无法满足安全、兼容或发行要求时，先取得可复现实证，再评审替代。
- 关联决策：ADR-002、ADR-003、ADR-004、ADR-005。
