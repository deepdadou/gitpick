const { execSync } = require('child_process');

/**
 * Execute git command and return output
 */
function execGit(command, options = {}) {
  try {
    const output = execSync(command, {
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
      ...options
    });
    return output.trim();
  } catch (error) {
    throw new Error(`Git command failed: ${error.stderr || error.message}`);
  }
}

/**
 * Check if we're in a git repository
 */
function isGitRepo() {
  try {
    execGit('git rev-parse --git-dir');
    return true;
  } catch {
    return false;
  }
}

/**
 * Get current branch name
 */
function getCurrentBranch() {
  return execGit('git branch --show-current');
}

/**
 * Get commits from a branch
 */
function getCommits(branch, maxCount = 20) {
  const output = execGit(
    `git log ${branch} --not $(git merge-base ${branch} $(git rev-parse --abbrev-ref HEAD)) --format="%H|%s|%an|%ad" -n ${maxCount}`,
    { cwd: process.cwd() }
  );
  
  if (!output) return [];
  
  return output.split('\n').map(line => {
    const [hash, subject, author, date] = line.split('|');
    return {
      hash: hash.substring(0, 8),
      fullHash: hash,
      subject,
      author,
      date
    };
  });
}

/**
 * Cherry-pick a commit
 */
function cherryPick(commitHash) {
  return execGit(`git cherry-pick ${commitHash}`);
}

/**
 * Undo cherry-pick (abort or reset)
 */
function undoCherryPick(hard = false) {
  const status = execGit('git status --porcelain');
  
  if (status.includes('cherry-pick')) {
    return execGit('git cherry-pick --abort');
  } else {
    if (hard) {
      return execGit('git reset --hard HEAD~1');
    } else {
      return execGit('git reset --soft HEAD~1');
    }
  }
}

/**
 * Get git cherry-pick history from reflog
 */
function getCherryPickHistory(limit = 20) {
  try {
    const output = execGit(`git reflog --format="%H|%s|%gd" -n ${limit}`);
    if (!output) return [];
    
    return output.split('\n')
      .filter(line => line.includes('cherry-pick'))
      .map(line => {
        const [hash, message, ref] = line.split('|');
        return {
          hash: hash.substring(0, 8),
          fullHash: hash,
          message: message.replace('cherry-pick:', '').trim(),
          ref
        };
      });
  } catch {
    return [];
  }
}

module.exports = {
  execGit,
  isGitRepo,
  getCurrentBranch,
  getCommits,
  cherryPick,
  undoCherryPick,
  getCherryPickHistory
};