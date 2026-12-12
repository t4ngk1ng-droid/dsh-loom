# Loom · DSH 会话复核插件

**只让 AI 改标题，它却把集合时间从 10 点改成了 11 点。** Loom 在 DeepSeek Harness 的回复下方标出这类变化，右侧栏可以直接对照前后两版。

[下载 0.7.1 Beta 安装包](https://github.com/t4ngk1ng-droid/dsh-loom/releases/download/v0.7.1/dsh-loom-0.7.1.tgz) · [版本说明与校验文件](https://github.com/t4ngk1ng-droid/dsh-loom/releases/tag/v0.7.1) · [完整使用指南](https://github.com/t4ngk1ng-droid/dsh-loom/blob/v0.7.1/docs/GUIDE.md) · [反馈问题](https://github.com/t4ngk1ng-droid/dsh-loom/issues)

Loom is a review and revision assistant for DeepSeek Harness. It compares drafts, flags changes to protected text and can ask a separate model session to review a reply. The interface and language rules focus on Chinese.

![用户只要求修改标题，Loom 对照两版正文并指出集合时间也变了](https://raw.githubusercontent.com/t4ngk1ng-droid/dsh-loom/v0.7.1/docs/only-title.png)

*截图使用虚构对话和模拟用量，展示 DSH 组件中的提醒与原文对照。*

## 安装与试用

已在 Windows 上使用 DSH 桌面版 `0.2.1-rc.2` 的组件测试。其他版本和平台尚未逐一验证。无需单独启动服务。

1. **Web profile（推荐）**：终端运行 `dsh plugin --profile web add @t4ngk1ng/dsh-loom`，然后重启 DSH。
2. **桌面版**：在 DSH 中打开「插件管理 → 添加插件 → 安装第三方插件」，在「包名或地址」填入 `@t4ngk1ng/dsh-loom`；也可以下载上方的 `.tgz` 填入本地完整路径。按提示启用，必要时重启 DSH。
3. 发送 `/loom demo` 先看本地核对示例。此命令不调用模型。
4. 在主会话的输入框旁打开「自主协作」，或输入 `/loom on`。只想用程序核对时，输入 `/loom limit 0` 禁用 Loom 子任务。正常聊天仍会调用主模型。

> **用量提醒**　开启协作后，子任务会通过 DSH 已配置的模型服务处理本轮要求、相关材料和候选稿，可能增加用时和费用。默认每条请求最多委派 7 次。次数上限无法限制总金额。请先用虚构材料试用，避免发送无权分享的内容。

## 可以试试这三句话

| 发给 DSH 的话 | Loom 会做什么 |
| --- | --- |
| “标题短一点，正文别改。” | 有可识别的标题和上一版文字时，比较正文并指出第一处变化。 |
| “数字别动，只改语气。” | 核对数字、顺序，以及部分单位、对象和范围。比如从每场 30 人改成每天 30 人。 |
| “写一条能直接发的校车通知，只给正文，不超过 18 字。” | 对整条回复检查长度、明显空位和额外说明。有明确分界时提供连续原文预览。 |

![校车通知多出写作说明，用户可以预览并复制通知原文](https://raw.githubusercontent.com/t4ngk1ng-droid/dsh-loom/v0.7.1/docs/body-preview.png)

## 复核怎么工作

- 主 Agent 可以按需分工。子任务在独立的 DSH 文本会话中运行，一次一个，不能调用工具。同一模型仍可能重复同一种错误。
- 有异议时，Loom 会尝试核对引用，再请另一个子会话检查争议。条件允许时可以比较原稿和修订稿。程序核对与模型意见分开展示。
- 原稿可供对照。预览只摘取已有文字，复制前请检查日期、金额和事实。Loom 不会替你发送或签收。检查不完整时请留意「未验证」提示。
- 签收、部分争议摘要与协作设置会随 DSH 会话保存。关闭插件不会删除会话历史。

| 命令 | 用途 |
| --- | --- |
| `/loom status` | 查看本轮协作状态 |
| `/loom limit 2` | 每条请求最多委派两次 |
| `/loom original` | 查看可用的送审原稿 |
| `/loom stats` | 查看最近几轮的核对和用量记录 |
| `/loom off` | 关闭当前会话的协作 |
| `/loom help` | 查看命令帮助 |

## Beta 的边界

目前主要面向中文纯文本改稿、通知和简单数量核对。长文、附件、复杂推导、指代和单位变化仍可能漏检或误报。没有出现提醒也不能证明全文正确。尚未证实开启协作能稳定提高质量或节省费用。

欢迎在 [Issues](https://github.com/t4ngk1ng-droid/dsh-loom/issues) 提交脱敏示例。请附 DSH 和 Loom 版本、模型、开关状态、最短复现步骤及预期结果。请勿附带密钥、完整私人对话或账号信息。

部分中文单位名称来自 Microsoft Recognizers-Text。出处和对应许可见 [第三方声明](https://github.com/t4ngk1ng-droid/dsh-loom/blob/v0.7.1/THIRD-PARTY-NOTICES.txt)。

## 许可证与收录

Apache License 2.0，全文见 [LICENSE](LICENSE)。

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。
