const chalk = require('chalk');
const { isGitRepo, getCommits } = require('../utils/git');

async function listCommand(branch, options) {
  if (!isGitRepo()) {
    console.log(chalk.red('❌ Error: Not in a git repository'));
    process.exit(1);
  }

  const maxCount = parseInt(options.max) || 20;
  
  try {
    const commits = getCommits(branch, maxCount);
    
    if (commits.length === 0) {
      console.log(chalk.yellow(`📭 No commits found on branch: ${branch}`));
      return;
    }

    console.log(chalk.bold(`\n📋 Commits on ${branch} (last ${commits.length}):\n`));
    console.log(chalk.gray('─'.repeat(70)));
    
    commits.forEach((commit, index) => {
      const num = chalk.cyan(`${index + 1}`.padStart(2, ' '));
      const hash = chalk.green(commit.hash);
      const msg = commit.subject.length > 40 
        ? commit.subject.substring(0, 40) + '...' 
        : commit.subject;
      
      console.log(`${num}  ${hash}  ${msg}`);
    });
    
    console.log(chalk.gray('─'.repeat(70)));
    console.log(chalk.gray('\n💡 Use: gitpick pick <branch> --from <hash>'));
    
  } catch (error) {
    console.log(chalk.red(`❌ Error: ${error.message}`));
    process.exit(1);
  }
}

module.exports = { listCommand };