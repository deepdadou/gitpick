#!/usr/bin/env node

const { program } = require('commander');
const chalk = require('chalk');
const { listCommand } = require('../src/commands/list');
const { pickCommand } = require('../src/commands/pick');
const { batchCommand } = require('../src/commands/batch');
const { undoCommand } = require('../src/commands/undo');
const { logCommand } = require('../src/commands/log');

program
  .name('gitpick')
  .description('Git Cherry-Pick Assistant - simplify your cherry-pick workflow')
  .version('1.0.0');

program
  .command('list <branch>')
  .description('List commits on a branch')
  .option('-n, --max <number>', 'Max number of commits to show', '20')
  .action(listCommand);

program
  .command('pick <branch>')
  .description('Cherry-pick a specific commit')
  .requiredOption('-f, --from <commit>', 'Commit hash to cherry-pick')
  .action(pickCommand);

program
  .command('batch <branch>')
  .description('Interactively select and cherry-pick multiple commits')
  .option('-n, --max <number>', 'Max commits to show', '30')
  .action(batchCommand);

program
  .command('undo')
  .description('Undo the last cherry-pick operation')
  .option('--hard', 'Perform hard reset instead of soft reset')
  .action(undoCommand);

program
  .command('log')
  .description('Show cherry-pick history')
  .option('--limit <number>', 'Number of entries to show', '20')
  .action(logCommand);

program.parse();