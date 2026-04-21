const chalk = require('chalk');
const inquirer = require('inquirer');
const { isGitRepo, getCommits, cherryPick, getCurrentBranch } = require('../utils/git');

async function batchCommand(branch, options) {
  if (!isGitRepo()) {
    console.log(chalk.red('❌ Error: Not in a git repository'));
    process.exit(1);
  }

  const maxCount = parseInt(options.max) || 30;

  try {
    console.log(chalk.blue(`\n📡 Fetching commits from ${branch}...\n`));
    const commits = getCommits(branch, maxCount);

    if (commits.length === 0) {
      console.log(chalk.yellow(`📭 No commits to select from.`));
      return;
    }

    const choices = commits.map(c => ({
      name: `${chalk.green(c.hash)}  ${c.subject}  (${c.author})`,
      value: c.fullHash,
      short: c.hash
    }));

    const { selected } = await inquirer.prompt([
      {
        type: 'checkbox',
        name: 'selected',
        message: 'Select commits to cherry-pick:',
        choices: choices,
        pageSize: 15
      }
    ]);

    if (!selected || selected.length === 0) {
      console.log(chalk.yellow('\n⚠️  No commits selected. Exiting.'));
      return;
    }

    console.log(chalk.blue(`\n🎯 Selected ${selected.length} commits to cherry-pick\n`));

    let successCount = 0;
    let failCount = 0;

    for (const hash of selected) {
      try {
        console.log(chalk.gray(`  → Cherry-picking ${hash.substring(0, 8)}...`));
        cherryPick(hash);
        successCount++;
      } catch (e) {
        failCount++;
        console.log(chalk.red(`  ✗ Failed: ${hash.substring(0, 8)}`));
        
        const { action } = await inquirer.prompt([
          {
            type: 'list',
            name: 'action',
            message: chalk.yellow(`Conflict on ${hash.substring(0, 8)}. How to proceed?`),
            choices: [
              { name: 'Continue (skip this commit)', value: 'skip' },
              { name: 'Abort all', value: 'abort' }
            ]
          }
        ]);

        if (action === 'abort') {
          const { undo } = require('../utils/git');
          undo.undoCherryPick();
          console.log(chalk.yellow('🛑 Aborted. Partial changes may exist.'));
          process.exit(1);
        }
      }
    }

    console.log(chalk.green(`\n✅ Done! ${successCount} succeeded, ${failCount} failed\n`));

  } catch (error) {
    console.log(chalk.red(`❌ Error: ${error.message}`));
    process.exit(1);
  }
}

module.exports = { batchCommand };