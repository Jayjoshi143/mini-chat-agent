# ⚡ Mini Chat App — TaskRunner

A lightweight agentic system that uses a **Plan-then-Execute** architecture with MCP-inspired tools and the OpenAI API. Type a high-level goal into the terminal and the agent breaks it down, executes each step, and returns a coherent final answer.

---

## 🏗️ Architecture

```
User Goal
    │
    ▼
┌──────────┐      JSON plan      ┌─────────────┐
│ Planner  │ ─────────────────►  │  AgentState │
│ (OpenAI) │                     │  (in-memory)│
└──────────┘                     └──────┬──────┘
                                        │ steps[]
                                        ▼
                               ┌────────────────┐
                               │  Tool Registry  │
                               │  (MCP layer)    │
                               │  • file_read    │
                               │  • file_write   │
                               │  • math_calc    │
                               │  • text_trans   │
                               └────────┬────────┘
                                        │ results
                                        ▼
                               ┌────────────────┐
                               │  Synthesizer   │
                               │  (OpenAI)      │
                               └────────┬───────┘
                                        │
                                        ▼
                               ✨ Final Output
```

### Why Plan-then-Execute?

This architecture was chosen because:

| Concern | Benefit |
|---|---|
| **Separation of concerns** | Planning logic is fully isolated from execution logic. Each tool is a pure function. |
| **Predictability** | The plan is generated once, making the agent loop deterministic and easy to trace/debug. |
| **Extensibility** | New tools register themselves in the `ToolRegistry` and are automatically exposed to the planner prompt. |
| **Simplicity** | Avoids the overhead of full ReAct (Reason+Act) loops with dynamic re-planning, while remaining powerful for multi-step tasks. |

---

## 📁 Project Structure

```
mini-chat-app/
├── src/
│   ├── agent/
│   │   ├── planner.ts        # Goal → structured plan via OpenAI
│   │   └── taskRunner.ts     # Core agent loop (plan → execute → synthesize)
│   ├── tools/
│   │   ├── registry.ts       # Central MCP tool registry
│   │   ├── fileSystemTool.ts # MCP tool: read/write local files
│   │   ├── mathTool.ts       # MCP tool: safe math expression evaluator
│   │   └── textTool.ts       # MCP tool: text transformations
│   ├── types/
│   │   └── index.ts          # All TypeScript interfaces & types
│   ├── utils/
│   │   └── logger.ts         # Colored console logger (chalk)
│   └── cli.ts                # Terminal chat entry point
├── tests/
│   └── taskRunner.test.ts    # Jest tests for tools & registry
├── workspace/                # Created automatically — agent reads/writes here
├── .env.example
├── .eslintrc.json
├── .prettierrc
├── jest.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Open `.env` and fill in your key:

```env
OPENAI_API_KEY=sk-...your-key-here...
OPENAI_MODEL=gpt-4o-mini   # or gpt-4o for better reasoning
DEBUG=false                 # set to true for verbose tool logs
```

### 3. Run the app

```bash
npm start
# or
npm run dev
```

---

## 💬 Usage

Once running, type any high-level goal and press Enter:

```
> Your goal: Calculate 42 * 99 and save the result to result.txt
> Your goal: Transform "hello world" to uppercase and count its characters
> Your goal: Write a motivational message to motivation.txt, then read it back
```

### CLI Commands

| Command | Description |
|---|---|
| `/help` | Show available commands and example goals |
| `/clear` | Clear the terminal screen |
| `/exit` | Exit the application |

---

## 🔧 MCP Tools

| Tool | Description |
|---|---|
| `file_read` | Reads a file from the `./workspace/` directory |
| `file_write` | Writes a file to the `./workspace/` directory |
| `math_calculate` | Evaluates math expressions: `+`, `-`, `*`, `/`, `**`, `()` |
| `text_transform` | Transforms text: `uppercase`, `lowercase`, `title_case`, `reverse`, `word_count`, `char_count` |

All files are sandboxed to the `./workspace/` directory created automatically on first use.

---

## 🧪 Tests

```bash
npm test
```

Tests cover all four MCP tools (success cases, error cases) and the tool registry.

---

## 🔍 Linting & Formatting

```bash
npm run lint       # ESLint with TypeScript rules
npm run format     # Prettier
```

---

## 📝 What I Would Do Differently With More Time

1. **Dynamic re-planning (full ReAct loop)** — After each step, ask the LLM to decide whether to continue, retry, or change course, rather than executing a fixed upfront plan.

2. **More MCP tools** — Add a web fetch/search tool, a JSON transform tool, or a template rendering tool.

3. **Conversation history** — Keep a multi-turn conversation context so the user can refine goals across turns.

4. **Streaming output** — Use OpenAI's streaming API to show the agent's reasoning in real time as it is generated.

5. **Proper MCP protocol** — Integrate the actual [Model Context Protocol SDK](https://github.com/modelcontextprotocol/typescript-sdk) for standardized tool definitions and transport.

6. **Persistent state** — Persist `AgentState` to disk so long-running tasks survive restarts.

7. **Error recovery** — If a tool fails, add a retry/fallback step in the planner rather than continuing with a broken intermediate result.

---

## 📄 License

MIT