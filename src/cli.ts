import * as readline from 'readline';
import * as dotenv from 'dotenv';
import OpenAI from 'openai';
import chalk from 'chalk';
import { runTask } from './agent/taskRunner';
import { logger } from './utils/logger';
import { getAllTools } from './tools/registry';

dotenv.config();

const validateEnv = (): void => {
  if (!process.env['OPENAI_API_KEY']) {
    console.error(chalk.bold.red('❌  OPENAI_API_KEY is not set in your .env file.'));
    console.error(chalk.yellow('   Copy .env.example to .env and fill in your key.'));
    process.exit(1);
  }
};

const TOOL_ICONS: Record<string, string> = {
  file_read:      '📂',
  file_write:     '💾',
  math_calculate: '🔢',
  text_transform: '✏️ ',
};

const printTools = (): void => {
  const tools = getAllTools();
  console.log(chalk.bold.yellow('\n🔧 Available MCP Tools:'));
  tools.forEach((tool) => {
    const icon = TOOL_ICONS[tool.name] ?? '🔧';
    const params = tool.parameters
      .filter((p) => p.required)
      .map((p) => chalk.dim(`${p.name}`))
      .join(', ');
    console.log(
      `  ${icon} ${chalk.bold.white(tool.name)}${params ? chalk.dim(` (${params})`) : ''}`
    );
    console.log(`     ${chalk.gray(tool.description)}`);
  });
  console.log('');
};

const printWelcome = (): void => {
  console.clear();
  console.log(chalk.bold.cyan('╔════════════════════════════════════════════╗'));
  console.log(chalk.bold.cyan('║          ⚡  Mini Chat App — TaskRunner     ║'));
  console.log(chalk.bold.cyan('╚════════════════════════════════════════════╝'));
  console.log(
    chalk.gray('Type a high-level goal and the agent will break it down and execute it.')
  );
  console.log(chalk.gray('Available commands: /help  /tools  /clear  /exit\n'));
};

const printHelp = (): void => {
  console.log(chalk.cyan('\nAvailable commands:'));
  console.log(chalk.white('  /help   — Show this help message'));
  console.log(chalk.white('  /clear  — Clear the screen'));
  console.log(chalk.white('  /exit   — Exit the application'));
  console.log(chalk.gray('\nExample goals to try:'));
  console.log(chalk.white('  • "Calculate 42 * 99 and save the result to result.txt"'));
  console.log(
    chalk.white('  • "Transform \'mini chat app\' to uppercase and count its characters"')
  );
  console.log(chalk.white('  • "Write a short poem about TypeScript to poem.txt"'));
  console.log('');
};

const handleCommand = (input: string): boolean => {
  switch (input.trim()) {
    case '/help':
      printHelp();
      return true;
    case '/tools':
      printTools();
      return true;
    case '/clear':
      console.clear();
      printWelcome();
      return true;
    case '/exit':
      console.log(chalk.cyan('\nGoodbye! 👋\n'));
      process.exit(0);
      break;
    default:
      return false;
  }
};

const createReadlineInterface = (): readline.Interface =>
  readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

const prompt = (rl: readline.Interface): Promise<string> =>
  new Promise((resolve) => {
    rl.question(chalk.bold.cyan('\n> Please Enter your Task: '), (answer) => {
      resolve(answer.trim());
    });
  });

const main = async (): Promise<void> => {
  validateEnv();
  printWelcome();

  const client = new OpenAI({ apiKey: process.env['OPENAI_API_KEY'] });
  const rl = createReadlineInterface();

  // Graceful shutdown on Ctrl+C
  rl.on('SIGINT', () => {
    console.log(chalk.cyan('\n\nGoodbye! 👋\n'));
    process.exit(0);
  });

  const running = true;
  while (running) {
    const input = await prompt(rl);

    if (!input) continue;

    if (handleCommand(input)) continue;

    try {
      await runTask(client, input);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      logger.error(`Agent encountered an error: ${message}`);

      if (message.includes('API key') || message.includes('authentication')) {
        console.log(chalk.yellow('  Check your OPENAI_API_KEY in the .env file.'));
      }
    }

    logger.separator();
  }
};

main().catch((err) => {
  console.error(chalk.bold.red('Fatal error:'), err);
  process.exit(1);
});
