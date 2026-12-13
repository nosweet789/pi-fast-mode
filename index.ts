import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const FAST_MODE_ENTRY = "fast-mode";

function resolveFastTier({ model, modelRegistry }: ExtensionContext): "fast" | "priority" | undefined {
	if (!model?.id.startsWith("gpt-")) return;
	if (model.provider === "openai-codex") return model.api === "openai-codex-responses" ? "priority" : undefined;
	if (model.provider !== "openai") return;
	if (model.api === "openai-codex-responses") return "priority";
	if (model.api !== "openai-responses" && model.api !== "openai-completions") return;

	if (model.baseUrl?.replace(/\/+$/, "") === "https://api.openai.com/v1") {
		// Check the auth source without resolving or inspecting credentials again.
		const auth = modelRegistry.getProviderAuthStatus(model.provider);
		if (auth.configured && (auth.source === "runtime" || !modelRegistry.isUsingOAuth(model))) return "fast";
	}
	// Keep the existing tier for ChatGPT sign-in and compatible proxies.
	return "priority";
}

function readEnabled(ctx: ExtensionContext): boolean {
	const entry = ctx.sessionManager.getBranch().findLast(
		(entry) => entry.type === "custom" && entry.customType === FAST_MODE_ENTRY,
	);
	const data: unknown = entry?.type === "custom" ? entry.data : undefined;
	return data !== null && typeof data === "object" && "enabled" in data && data.enabled === true;
}

function errorMessage(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}

export default function fastMode(pi: ExtensionAPI) {
	let enabled = false;

	function updateStatus(ctx: ExtensionContext): void {
		if (ctx.hasUI) {
			ctx.ui.setStatus("fast-mode", resolveFastTier(ctx) ? `fast:${enabled ? "on" : "off"}` : undefined);
		}
	}

	function notifyStatus(ctx: ExtensionContext, saved = false): void {
		if (!ctx.hasUI) return;
		const tier = resolveFastTier(ctx);
		const state = enabled
			? `Fast 已开启（${tier ? `service_tier=${tier}，` : ""}可能增加费用或额度消耗）`
			: "Fast 已关闭（省略 service_tier，使用上游默认档位）";
		const effect = tier
			? saved ? "从下一次模型请求生效。" : "作用于当前 OpenAI GPT 模型。"
			: "当前模型不是支持的 OpenAI GPT；切回 GPT 后生效，不影响其他模型。";
		ctx.ui.notify(`本会话：${state}。${effect}`, "info");
	}

	function restoreState(ctx: ExtensionContext): void {
		enabled = readEnabled(ctx);
		updateStatus(ctx);
	}

	pi.on("session_start", (_event, ctx) => restoreState(ctx));
	pi.on("session_tree", (_event, ctx) => restoreState(ctx));
	pi.on("model_select", (_event, ctx) => updateStatus(ctx));

	pi.on("before_provider_request", (event, ctx) => {
		const tier = resolveFastTier(ctx);
		if (!tier) return;
		if (event.payload === null || typeof event.payload !== "object" || Array.isArray(event.payload)) return;

		// Fast off leaves the tier unspecified on every supported API, including
		// removing stale samplingParams, without mutating the original request.
		const payload = { ...event.payload } as Record<string, unknown>;
		if (enabled) payload.service_tier = tier;
		else delete payload.service_tier;
		return payload;
	});

	const actions = [
		{ value: "on", label: "on", description: "开启 Fast（可能增加费用）" },
		{ value: "off", label: "off", description: "关闭 Fast，省略 service_tier" },
		{ value: "status", label: "status", description: "查看当前 Fast 状态" },
		{ value: "toggle", label: "toggle", description: "切换 Fast 开关" },
	];

	pi.registerCommand("fast", {
		description: "切换当前会话的 OpenAI GPT Fast 模式：/fast [on|off|status|toggle]",
		getArgumentCompletions(prefix) {
			const matches = actions.filter((action) => action.value.startsWith(prefix.trim().toLowerCase()));
			return matches.length > 0 ? matches : null;
		},
		async handler(args, ctx) {
			const action = args.trim().toLowerCase();
			if (action === "status") {
				notifyStatus(ctx);
				return;
			}
			if (!["", "on", "off", "toggle"].includes(action)) {
				if (ctx.hasUI) ctx.ui.notify("用法：/fast [on|off|status|toggle]；不带参数直接切换。", "warning");
				return;
			}

			const nextEnabled = action === "on" ? true : action === "off" ? false : !enabled;
			if (nextEnabled !== enabled) {
				try {
					pi.appendEntry(FAST_MODE_ENTRY, { enabled: nextEnabled });
				} catch (error) {
					if (ctx.hasUI) ctx.ui.notify(`无法保存本会话的 Fast 设置，状态未改变：${errorMessage(error)}`, "error");
					return;
				}
				enabled = nextEnabled;
			}
			updateStatus(ctx);
			notifyStatus(ctx, true);
		},
	});
}
