import { Command } from 'commander';
import { api, requireAuth } from '../api.js';

export function registerBalanceCommand(program: Command) {
  program
    .command('balance')
    .description('Check account balance')
    .action(async () => {
      requireAuth();
      const data = await api<{ balance_cents: number; balance_usd: string }>(
        '/v1/account/balance'
      );
      console.log(`Balance: $${data.balance_usd}`);
    });
}
