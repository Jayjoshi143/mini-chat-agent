import chalk from 'chalk';

const isDebug = process.env.DEBUG === 'true';

export const logger = {
  goal: (msg: string): void => {
    console.log(chalk.bold.cyan(`\n🎯 GOAL: ${msg}`));
  },

  plan: (msg: string): void => {
    console.log(chalk.bold.blue(`\n📋 PLAN: ${msg}`));
  },

  step: (stepId: number, msg: string): void => {
    console.log(chalk.yellow(`\n⚡ STEP [${stepId}]: ${msg}`));
  },

  tool: (toolName: string, msg: string): void => {
    if (!isDebug) return;
    console.log(chalk.magenta(`  🔧 TOOL [${toolName}]: ${msg}`));
  },

  result: (msg: string): void => {
    if (!isDebug) return;
    console.log(chalk.green(`  ✅ RESULT: ${msg}`));
  },

  finalOutput: (msg: string): void => {
    console.log(chalk.bold.green(`\n✨ FINAL OUTPUT:\n${chalk.white(msg)}\n`));
  },

  error: (msg: string): void => {
    console.error(chalk.bold.red(`\n❌ ERROR: ${msg}`));
  },

  info: (msg: string): void => {
    console.log(chalk.gray(`ℹ  ${msg}`));
  },

  thinking: (): void => {
    process.stdout.write(chalk.dim('\n🤔 Agent is thinking...\n'));
  },

  separator: (): void => {
    console.log(chalk.gray('─'.repeat(60)));
  },
};
