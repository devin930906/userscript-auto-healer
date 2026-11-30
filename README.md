# Userscript Auto Healer

> **开发入口（2026-11-30）**：新版（5）准备成果见 [准备交接](docs/PREPARATION-HANDOVER.md)、[工程文档索引](docs/INDEX.md) 与 [开发进度](docs/DEVELOPMENT-PROGRESS.md)。新版（8）全云端开发使用仓库的 [插件与 Skills 指南](docs/PLUGIN-SKILLS-GUIDE.md)。过去的准备与发布记录见 [文档归档](docs/archive/README.md)。

## 项目用途
针对目标网站 DOM、Selector 和页面运行机制变化导致的 `.user.js` 油猴脚本失效，设计 Windows 本地优先、CDP 诊断、保守自动修复与可验证回滚的工具。用户可指定 Chrome/便携版路径、专用调试 Profile、默认 9896 端口（9223 仅为历史启动参数示例），批量导入脚本，必要时启用自定义 AI 服务。

## 核心功能与支持环境
拟支持静态 AST、真实浏览器动态诊断、脚本管理器环境验证、多级修复、差异/备份/回滚、批处理、健康记录、共享兼容层及受控 AI。目标交付 Windows `.exe` 安装程序与真实 `.zip` 便携发行包；**下一次 Stable 的完整功能、真实用户设备、同源双包与签名状态仍须验收**；技术可行性与实测边界见 [技术调研](docs/TECHNICAL-RESEARCH.md)。

## 准备成果与开发入口
从 [AGENTS.md](AGENTS.md) 和 [工程索引](docs/INDEX.md) 开始，按 [开发计划](docs/DEVELOPMENT-PLAN.md) 与 [Issues 登记](docs/ISSUES-REGISTRY.md) 续接。源码开发使用 Node.js 22 或更高版本，运行 `npm ci` 安装锁定依赖、`npm run typecheck` 类型检查、`npm run build` 编译、`npm test` 执行现有回归。Windows 真实浏览器、Electron 及包装验证条件见 [测试质量计划](docs/TEST-QUALITY-PLAN.md) 和 [CI/CD 与发布](docs/CI-CD-RELEASE.md)。

## 运行与发布状态
GitHub 已发布 [v1.1.3](https://github.com/devin930906/userscript-auto-healer/releases/tag/v1.1.3)，附 EXE 安装版、Portable ZIP 及 SHA-256 清单。Windows 可运行下载的安装 EXE，或完整解压便携 ZIP 后从该目录启动应用。使用经授权的脚本、浏览器和 Profile，按应用界面选择脚本并登记获授权的目标场景。后续代码与下一次 Stable 的验收见 [Stable 验收](docs/STABLE-ACCEPTANCE.md)、[发布历史](docs/archive/08-release.md) 与 [Issue #610](https://github.com/devin930906/userscript-auto-healer/issues/610)。

## 手动原版恢复（TASK-011 阶段功能）
桌面界面提供独立的「手动恢复原始脚本」入口。仅在用户主动操作、经过两次原生系统确认并使用与选定脚本完整路径绑定的本工具原版备份时，才会尝试替换本地文件；替换前必须验证源与备份身份，另行备份被替换版本、写恢复意图及复核恢复结果。用户需停止外部编辑并确认正确脚本。该入口不更新 Tampermonkey 已安装脚本，不授权自动修复/自动回滚，也不宣称已恢复网页业务。
本功能在 Windows 临时文件上的原生事务测试，以及模拟系统对话框的 Electron UI 到原生恢复测试，均必须以对应 GitHub Actions 实际运行结论确认；这不替代真实用户环境、断电/外部编辑竞争、GM/业务验证或正式 Stable 的 TEST/GATE。
