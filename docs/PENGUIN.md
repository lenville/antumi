# PenguinHarness

Antumi 通过 PenguinHarness 的本机 Agent API（AMSP）接入它里面的 Agent：Antumi 带一个桥（`packages/core/src/agents/penguin/penguin-bridge.ts`，打包为 `penguin-bridge.mjs`），一侧对 Antumi 说 ACP，一侧调本机 PenguinHarness 服务的 HTTP 接口和 SSE 流，所以通用 ACP driver 照常运行它。支持的：聊天、继续同一会话（跨进程）、命令审批（`always-ask` 模式）、停止。

## 运行要求

- 本机装有并运行着 PenguinHarness（官网 <https://penguin.ooo>），`penguin` 命令在 PATH 上。
- 目标 Agent 的 **API** 标签页已打开「Enable API access」；审批模式按它的设置来：`always-ask` 时每个工具调用都会等 Antumi 询问，`read-only` 只自动放行只读工具，`allow-all` 全部放行，`deny-all` 全部拒绝。
- Agent API 的 **Workspace** 必须设为 Antumi 打开这个会话时的工作目录（项目或 worktree 的目录）。AMSP 的 run 请求不能指定工作区，工作区由 API 标签页决定、整个会话固定；两者不一致时桥会在启动时和首轮的 `session_meta` 上直接报错，而不是在别的目录里运行。所以它只适合在一个固定目录里聊天：任务看板和 worktree 开发委派各在自己的 worktree 里运行，工作区对不上就无法启动（上游需求见 [penguin-harness#2314](https://github.com/Prism-Shadow/penguin-harness/issues/2314)）。
- API key 来自环境变量 `PENGUIN_AGENT_KEY`（Agent → API 标签页 → Keys → New key，只显示一次）。Agent 打开了「Allow keyless access」时可不设。
- 可选：`PENGUIN_AGENT_API_ID` 指定用哪个 Agent（`<projectId>/<agentId>` 或只有 `<agentId>`；不设时取第一个已开启 API 访问的 Agent）；`PENGUIN_AGENT_API_URL` 覆盖 Base URL（默认取该 Agent 的 API 状态里的 `baseUrl`；本机地址必须用 `localhost`，`127.0.0.1` 会被 401 拒绝）。
- 这个配置由 Antumi 的 core 进程继承：Windows 设为用户环境变量，macOS 用 `launchctl setenv PENGUIN_AGENT_KEY <key>`（从程序坞启动时读不到 `~/.zshrc`），然后重启 Antumi。

## 权限与边界

| Antumi / PenguinHarness 名称 | 行为 |
| --- | --- |
| 默认（`ask`） | 按该 Agent 的 API 标签页上的审批模式运行 |

Antumi 只提供一种权限模式：PenguinHarness 的审批模式是 Agent API 的配置，不能按会话切换。Agent API 的审批只接受 allow / deny，所以审批卡片只提供「允许一次」和「拒绝」。`always-ask` 下挂起的工具调用通过 AMSP 的 approvals 资源长轮询，antumi 用标准的 ACP 权限请求问用户，答案写回同一个资源。其他会话设置（模型、思考级别、工作目录）也是该 Agent 的 API 配置，Antumi 不提供模型目录，也不为它做模型服务商路由。

- 不加载 Antumi 的技能库和 MCP 服务器，也不向 Antumi 提供自己的 MCP 工具；不支持多账号、外部历史导入、额度查询。Agent 自己的 `AGENTS.md`、Skills、MCP 和模型照常生效，保留自己的记忆。
- 会话 id 的对应关系记在会话目录（`sessions/<会话>/penguin/sessions.json`）：Agent 进程空闲停止后继续对话，新进程用 `session/load` 继续同一个 AMSP 会话。找不到映射时，Antumi 走交接新建会话。
- 事件流没有以 `[DONE]` 结束、或最后一个 `task_begin` 没有对应的 `task_end` 时，该轮报告错误而不是当作正常结束（结果未知，服务端可能出错）。
- 停止时如果还没拿到 AMSP 的 `session_id`（首轮的 `session_meta` 未到），桥断开这次运行连接来中止运行。
- 助手消息里的思维链（`partial_thinking`）作为思考块显示；上下文占用取最近一次请求的 `request.total`，窗口取 `session_meta.model_context_window`。
- 图片输入：Antumi 的消息图片作为 run 的 `input` 里的 `image_url` data URL 传给模型（单张受 API 的 20 MB inline 上限）；模型是否看得见取决于该 Agent 的模型配置。

## 参考与验证

- [PenguinHarness Agent API](https://penguin.ooo/docs/agent-api)
- [AMSP 协议](https://penguin.ooo/docs/amsp)
- 本机安装里的协议文档：`dist/docs-bundle/guides/amsp.md`、`amsp-records.md`

`packages/core/src/agents/penguin/penguin-bridge.test.ts` 用一个模拟的 AMSP 端点覆盖：一轮对话（session_meta、思维链、文本、工具调用与输出、用量）、继续会话（`session_id`）、审批（长轮询 → ACP 权限请求 → 写回 decision）、通过会话目录在另一个桥进程里 `session/load` 继续、没有 `[DONE]` 与未闭合任务的报错、首轮 `session_meta` 前取消时断开连接、工作区不一致时拒绝、图片输入（`image_url` data URL）。`packages/protocol/src/node/command-launch.test.ts` 覆盖 Windows 上 `penguin.cmd` 垫片的解析。没有用真实 PenguinHarness 账号或网络。
