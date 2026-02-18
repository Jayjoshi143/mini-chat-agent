# ⚡ Mini Chat App — TaskRunner

A lightweight agentic system that uses a **Plan-then-Execute** architecture with MCP-inspired tools and the OpenAI API. Type a high-level goal into the terminal and the agent breaks it down, executes each step, and returns a coherent final answer.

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
OPENAI_API_KEY=your_key_here
```

### 3. Run the app

```bash
npm run dev
```

---

## 💬 Usage

Once running, type any high-level goal and press Enter:

```
> Your goal: Calculate 42 * 99 and save the result to result.txt
> Your goal: Transform "mini agent app" to uppercase and count its characters
> Your goal: Write a motivational message to motivation.txt, then read it back
```

### CLI Commands

| Command | Description |
|---|---|
| `/help` | Show available commands and example goals |
| `/tools` | List of all the tools available |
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

5. **Error recovery** — If a tool fails, add a retry/fallback step in the planner rather than continuing with a broken intermediate result.

---
