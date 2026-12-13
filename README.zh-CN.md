# Pi Fast Mode

[English](README.md) · 简体中文

为 Pi 里的 OpenAI GPT 模型（`openai` / `openai-codex`）添加 `/fast` 开关。新会话默认关闭，设置按会话保存，从下一次模型请求生效。开启后可能增加费用或额度消耗。

## 安装

把仓库克隆到 Pi 的扩展目录，无需登录 GitHub。

**Windows（PowerShell）**

```powershell
git clone https://github.com/nosweet789/pi-fast-mode.git "$HOME\.pi\agent\extensions\fast-mode"
```

**macOS / Linux**

```bash
git clone https://github.com/nosweet789/pi-fast-mode.git ~/.pi/agent/extensions/fast-mode
```

如果 Pi 已经打开，运行 `/reload`，再用 `/fast status` 确认扩展已加载。

## 使用

| 命令 | 作用 |
| --- | --- |
| `/fast` | 切换 Fast 模式 |
| `/fast on` / `/fast off` | 开启 / 关闭 |
| `/fast status` | 查看当前会话设置 |

更新时在扩展目录中运行 `git pull --ff-only`，然后在 Pi 中运行 `/reload`。
