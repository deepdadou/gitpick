const chalk = require('chalk');
const { isGitRepo, undoCherryPick } = require('../utils/git');

async function undoCommand(options) {
  if (!isGitRepo()) {
    console.log(chalk.red('❌ Error: Not in a git repository'));
    process.exit(1);
  }

  const hard = options.hard || false;

  try {
    console.log(chalk.orange('\n⏪ Undoing cherry-pick...\n'));

    const result = undoCherryPick(hard);
    
    console.log(chalk.green('✅ Cherry-pick undone successfully!'));
    if (hard) {
      console.log(chalk.gray('   (hard reset - changes discarded)'));
    } else {
      console.log(chalk.gray('   (soft reset - staged, ready to re-pick)'));
    }
  } catch (error) {
    console.log(chalk.red(`❌ Error: ${error.message}`));
    process.exit(1);
  }
}

module.exports = { undoCommand };