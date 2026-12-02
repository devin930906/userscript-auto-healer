# 2026-12-03 本地 Stable 开发交接

## 续接入口

下次可继续使用《- （13）【GitHub最终Stable本地开发指令】_填充完毕.txt》。先复核此页、[开发进度](../DEVELOPMENT-PROGRESS.md)、远程 `main`、三个草稿 PR 的实际 head / base，以及精确 head 对应的检查。仓库目标为 `devin930906/userscript-auto-healer`。

| 对象 | 本轮交接基线 | 尚待处理 |
| --- | --- | --- |
| `main` | `f667c36951a82716f3ffc857d1271c676df21ba0` | 「下一 Stable」尚待冻结 |
| [PR #984](https://github.com/devin930906/userscript-auto-healer/pull/984) | 此文件所在共享进度分支。CI 失败证据对应旧 head `5625e5a4207b66660f59a7ee673c52b0c063e33b` | Windows 候选打包工作流在全量测试的 TEST-013 阶段返回 `TARGET_NOT_CONFIRMED`，打包未执行；尚未定位首次主框架确认失败的原因。另见 [TASK-008 #980](https://github.com/devin930906/userscript-auto-healer/issues/980) |
| [PR #985](https://github.com/devin930906/userscript-auto-healer/pull/985) | `2444a0a63374721f31e23dce68c103b24286ae66` | 真实 Chrome Web Store 来源及产品 MANUAL-002 仍需取证 |
| [PR #986](https://github.com/devin930906/userscript-auto-healer/pull/986) | `093064ccfc6a97fcf4df991e859fab42d24fa52c` | 打包隔离修复的文件独立，已取得本机及对应 CI 证据；仍需明确合并授权和仓库审查 |

TEST-013 失败详情见 [GitHub Actions 日志](https://github.com/devin930906/userscript-auto-healer/actions/runs/46871378212/job/143426144160)。该 job 记录 1,348 通过、1 失败、3 跳过。恢复时先区分首次导航/主框架回执、测试夹具站点响应和产品会话归属。不要因其他提交通过或同一工作流名称相同而引用旧 head 的结果。

## 本机候选与本轮追加实测

- 版本 1.1.3，Windows x64 应用载荷，本机联合提交 `6f35eee83041580943e8e00d3ac09fef08364ac9`，tree `22adbe276aa39b808ff3bb03711bb4544077557a`。由 `main f667c36` 和 `#984 bf93b1a / #985 2444a0a / #986 093064c` 组合，后续 #984 提交主要记录进度。双包详见 [#609](https://github.com/devin930906/userscript-auto-healer/issues/609) 和 [#610](https://github.com/devin930906/userscript-auto-healer/issues/610)。
- `Userscript-Auto-Healer-v1.1.3-Setup.exe`，111621138 字节，SHA-256 `82B4026ED1671DFAB2CB17C96D807B0B8E0B09DEE17D9E2C1BF8EC350A9D0169`，Authenticode 未签名。全新安装、启动、从公开 v1.1.2 原位升级、卸载和数据保留通过。
- `Userscript-Auto-Healer-v1.1.3-Portable.zip`，163580261 字节，SHA-256 `586D14025B585B9B706132E7D09177A5300A471B11E4F7992A5EB11C49548435`。160 个文件的散列、便携搬移、NTFS 只读启动通过。两个候选保留于本机，无本轮正式下载地址。
- 桌面普通窗口的 720 项取消、同批重试、检查点匹配、键盘切换及 770 个文件的前后散列证据见 [#857](https://github.com/devin930906/userscript-auto-healer/issues/857) 和 [#607](https://github.com/devin930906/userscript-auto-healer/issues/607)。
- [TASK-011 #489](https://github.com/devin930906/userscript-auto-healer/issues/489)：同一便携包的实际模块对自建合成脚本完成备份、未经批准时拒绝写入、有明确测试批准时恢复原版并保留被替换字节、读回恢复意图。4 个文件在只读模块核对前后散列一致。普通窗口通过原生选择器独立选择合成脚本与实际生成的恢复意图，界面确认原版字节及两份备份一致。完整的用户授权覆盖流程与 MANUAL-003 仍待。
- [TASK-012 #603](https://github.com/devin930906/userscript-auto-healer/issues/603)：合成原件和候选取得 `MANUAL_EXPORT_READY_RUNTIME_UNVERIFIED` 导出收据。独立 Chromium 141 / 已签名 Tampermonkey 5.5.1 进入安装确认页，首次随后超时，隔离复测仍报错。没有取得安装完成、注入或恢复行为的通过收据。勿误标已安装、已回滚或业务恢复。

## 下次继续

按最新远端证据先处理 TEST-013 的失败或取得完整原因。正式 MANUAL-002 需要用户已授权的真实脚本副本、同一业务修复前后条件及产品执行回执。继续保留 Issue 状态、分支保护、发布签署与授权；未经授权不要把三个草稿合并，也不要创建或覆盖已有 Release。冻结候选口径下开发 5/21，自动化 0/28，人工 0/8，发布门禁 0/11。
