#!/usr/bin/env node

import { Command } from 'commander';
import { registerLoginCommands } from './commands/login.js';
import { registerKeysCommands } from './commands/keys.js';
import { registerBalanceCommand } from './commands/balance.js';
import { registerUsageCommand } from './commands/usage.js';
import { registerTopupCommand } from './commands/topup.js';

const program = new Command();

program
  .name('boxkeys')
  .description('CLI for BoxKeys API gateway')
  .version('0.1.0');

registerLoginCommands(program);
registerKeysCommands(program);
registerBalanceCommand(program);
registerUsageCommand(program);
registerTopupCommand(program);

program.parse();
