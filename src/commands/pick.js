const chalk = require('chalk');
const { isGitRepo, cherryPick } = require('../utils/git');

async function pickCommand(branch, options) {
  if (!isGitRepo()) {
    console.log(chalk.red('❌ Error: Not in a git repository'));
    process.exit(1);
  }

  const commitHash = options.from;
  if (!commitHash) {
    console.log(chalk.red('❌ Error: --from <commit> is required'));
    process.exit(1);
  }

  console.log(chalk.blue(`\n🍒 Cherry-picking ${commitHash} from ${branch}...\n`));

  try {
    const result = cherryPick(commitHash);
    console.log(chalk.green(`✅ Successfully cherry-picked: ${commitHash}`));
  } catch (error) {
    console.log(chalk.red(`❌ Cherry-pick failed:`));
    console.log(chalk.yellow(error.message));
    console.log(chalk.gray('\n💡 To abort: gitpick undo'));
    process.exit(1);
  }
}

module.exports = { pickCommand };