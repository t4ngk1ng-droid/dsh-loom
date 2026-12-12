# Changelog

## 0.7.2

- 包名迁移到 `@t4ngk1ng/dsh-loom`。npm 上没有 scope 的 `dsh-loom` 已被另一个项目占用，无法发布。
- **修复 client bundle 注册 id 与 patch 条目 name**：改成 scope 包名后这两处仍是 `dsh-loom`，宿主会拒绝加载设置面板。
- 采用 **Apache-2.0**，补上此前缺失的 `LICENSE` 文件。
- README 重写：以「只让 AI 改标题，它却把集合时间改成了 11 点」开场，拆开两种互斥的安装路径，给每节补上扫读锚点。
- 检索关键词覆盖 `multi-agent`、`writing-assistant`、`proofreading`、`text-diff` 等实际搜索词。
- README 增加 DSH Plugin 目录（dsh-plugin.org）的收录授权声明。

## 0.7.1 Beta

首个公开 Beta。

- **改稿范围核对**：要求只改标题时，比对正文并指出第一处越界变化。
- **数字与量词核对**：核对数字、顺序，以及部分单位、对象和范围。
- **正文交付检查**：检查整条回复的长度、明显空位与额外说明，有明确分界时可预览并复制原文。
- **按需独立复核**：主 Agent 可委派子任务；子任务在独立的 DSH 文本会话中逐个运行，不能调用工具。
- **争议核验**：出现异议时先核对引用，再请另一个子会话检查争议；程序核对与模型意见分开展示。
- **原稿对照与协作详情**：可查看争议、送审范围和模型用量。
- **命令**：`/loom demo`、`/loom on`、`/loom off`、`/loom limit N`、`/loom status`、`/loom original`、`/loom stats`、`/loom help`。

测试基线：Windows 上的 DSH 桌面组件 `0.2.1-rc.2`。主要面向中文纯文本改稿与通知撰写。

## 更早

0.7.1 之前的版本没有保留公开记录。
