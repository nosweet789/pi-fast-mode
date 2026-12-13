# Pi Fast Mode

English · [简体中文](README.zh-CN.md)

Adds a `/fast` toggle to Pi for OpenAI GPT models on the `openai` and `openai-codex` providers. Fast mode is off in new sessions, is saved per session, and takes effect on the next model request. Enabling it may increase costs or use more of your plan allowance.

## Install

Clone the repository into Pi's extensions directory. No GitHub sign-in is required.

**Windows (PowerShell)**

```powershell
git clone https://github.com/nosweet789/pi-fast-mode.git "$HOME\.pi\agent\extensions\fast-mode"
```

**macOS / Linux**

```bash
git clone https://github.com/nosweet789/pi-fast-mode.git ~/.pi/agent/extensions/fast-mode
```

If Pi is already running, run `/reload`. Then run `/fast status` to confirm the extension is loaded.

## Usage

| Command | Action |
| --- | --- |
| `/fast` | Toggle Fast mode |
| `/fast on` / `/fast off` | Turn Fast mode on or off |
| `/fast status` | Show the current session's setting |

To update, run `git pull --ff-only` from the extension directory, then run `/reload` in Pi.
