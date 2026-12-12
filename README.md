# Loom · DSH 会话复核插件

**只让 AI 改标题，它却顺手把集合时间从 10 点改成了 11 点。** Loom 会在 DeepSeek Harness 的回复下方标出这类越界改动，并在右侧栏提供前后两版原文对照。

[下载 0.7.1 Beta 安装包](https://github.com/t4ngk1ng-droid/dsh-loom/releases/download/v0.7.2/dsh-loom-0.7.2.tgz) · [版本说明与校验文件](https://github.com/t4ngk1ng-droid/dsh-loom/releases/tag/v0.7.2) · [完整使用指南](https://github.com/t4ngk1ng-droid/dsh-loom/blob/v0.7.2/docs/GUIDE.md) · [反馈问题](https://github.com/t4ngk1ng-droid/dsh-loom/issues)

*Loom is a review and revision assistant for DeepSeek Harness. It compares drafts, flags unintended changes to protected text, and can delegate replies to a separate model session for review. The UI and checking rules focus on Chinese.*

![用户只要求修改标题，Loom 对照两版正文并指出集合时间也变了](https://raw.githubusercontent.com/t4ngk1ng-droid/dsh-loom/v0.7.2/docs/only-title.png)

*截图使用虚构对话与模拟用量，展示 DSH 组件中的越界提醒与原文对照。*

## 安装与快速试用

已在 Windows 的 DSH 桌面版 `0.2.1-rc.2` 中完成测试（其他版本与平台尚未逐一验证）。插件随 DSH 运行，无需单独启动服务。

### 1. 安装插件（二选一）

- **Web profile（推荐）**：终端运行 `dsh plugin --profile web add @t4ngk1ng/dsh-loom`，随后重启 DSH。
- **桌面版**：打开「插件管理 → 添加插件 → 安装第三方插件」，在「包名或地址」填入 `@t4ngk1ng/dsh-loom`（或下载上方 `.tgz` 后填入本地完整路径），按提示启用，必要时重启 DSH。

### 2. 试用复核

1. **零消耗体验本地核对**：发送 `/loom demo` 查看本地核对示例（此命令不调用模型）。
2. **按需开启协作复核**：在主会话输入框旁打开「自主协作」，或发送 `/loom on`。
3. **只保留程序核对**：如果不想触发 Loom 子任务，发送 `/loom limit 0` 即可关闭委派（正常聊天仍会调用主模型）。

> **用量与隐私提醒**  
> 开启协作后，子任务会通过 DSH 已配置的模型服务处理本轮要求、相关材料与候选稿，可能增加耗时和费用。默认每条请求最多委派 7 次，但次数上限无法限制总金额。建议先用虚构材料试用，避免发送无权分享的内容。

## 上手试试这三句话

| 发给 DSH 的话 | Loom 会做什么 |
| --- | --- |
| “标题短一点，正文别改。” | **改稿范围核对**：存在可识别标题与上一版文字时，比对正文并标出第一处越界变化。 |
| “数字别动，只改语气。” | **数字与量词核对**：核对数字、顺序，以及部分单位、对象和范围（例如把“每场 30 人”改成“每天 30 人”）。 |
| “写一条能直接发的校车通知，只给正文，不超过 18 字。” | **格式与正文检查**：检查整条回复的长度、明显空位与额外说明；有明确分界时提供可直接复制的连续原文预览。 |

![校车通知多出写作说明，用户可以预览并复制通知原文](https://raw.githubusercontent.com/t4ngk1ng-droid/dsh-loom/v0.7.2/docs/body-preview.png)

## 复核如何工作

- **独立子会话，按需分工**：主 Agent 按需委派子任务；子任务在独立的 DSH 文本会话中逐个运行，不能调用工具。注意：使用同一模型仍可能重复同类错误。
- **争议核验，结果分离**：出现异议时，Loom 会先尝试核对引用，再请另一个子会话检查争议；条件允许时比对原稿与修订稿。程序核对与模型意见分开展示。
- **原稿对照，人工把关**：原稿随时可供对照，正文预览仅摘取已有文字。Loom 不会替你发送或签收；复制前请自行核对日期、金额与事实，出现「未验证」提示时说明检查并不完整。
- **随会话保存**：签收状态、部分争议摘要与协作设置会随 DSH 会话保存，关闭插件不会删除会话历史。

### 常用命令

| 命令 | 用途 |
| --- | --- |
| `/loom demo` | 查看本地核对示例（不调用模型） |
| `/loom on` / `/loom off` | 开启或关闭当前会话的协作 |
| `/loom limit 2` | 限制每条请求最多委派 2 次（设为 `0` 则仅保留程序核对） |
| `/loom status` | 查看本轮协作状态 |
| `/loom original` | 查看可用的送审原稿 |
| `/loom stats` | 查看最近几轮的核对与用量记录 |
| `/loom help` | 查看完整命令帮助 |

## Beta 边界与反馈

- **适用范围**：目前主要面向中文纯文本改稿、通知撰写与简单数量核对。
- **已知局限**：长文、附件、复杂推导、指代变化与部分单位变化仍可能漏检或误报。未出现提醒不代表全文无误；目前也尚未证实开启协作能稳定提高质量或节省费用。
- **问题反馈**：欢迎在 [Issues](https://github.com/t4ngk1ng-droid/dsh-loom/issues) 提交脱敏示例，请附带 DSH 与 Loom 版本、所用模型、开关状态、最短复现步骤及预期结果。请勿附带密钥、完整私人对话或账号信息。
- **第三方声明**：部分中文单位名称来自 Microsoft Recognizers-Text，出处和对应许可见 [第三方声明](https://github.com/t4ngk1ng-droid/dsh-loom/blob/v0.7.2/THIRD-PARTY-NOTICES.txt)。

## 许可证与收录

Apache License 2.0，全文见 [LICENSE](LICENSE)。

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。
