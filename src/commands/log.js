const chalk = require('chalk');
const { isGitRepo, getCherryPickHistory } = require('../utils/git');

async function logCommand(options) {
  if (!isGitRepo()) {
    console.log(chalk.red('❌ Error: Not in a git repository'));
    process.exit(1);
  }

  const limit = parseInt(options.limit) || 20;

  try {
    const history = getCherryPickHistory(limit);

    if (history.length === 0) {
      console.log(chalk.yellow('\n📭 No cherry-pick history found.\n'));
      return;
    }

    console.log(chalk.bold('\n🍒 Cherry-pick History:\n'));
    console.log(chalk.gray('─'.repeat(70)));

    history.forEach((entry, index) => {
      const num = chalk.cyan(`${index + 1}`.padStart(2, ' '));
      const hash = chalk.green(entry.hash);
      const msg = entry.message || '(no message)';
      
      console.log(`${num}  ${hash}  ${msg}`);
    });

    console.log(chalk.gray('─'.repeat(70)));
    
  } catch (error) {
    console.log(chalk.red(`❌ Error: ${error.message}`));
    process.exit(1);
  }
}

module.exports = { logCommand };