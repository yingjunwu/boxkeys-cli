import { Command } from 'commander';
import { loadConfig, getApiBase } from '../config.js';

export function registerTopupCommand(program: Command) {
  program
    .command('topup <amount>')
    .description('Add funds (opens Stripe checkout in browser)')
    .action(async (amount: string) => {
      const config = loadConfig();
      if (!config.token) {
        console.error('Not logged in. Run `boxkeys login` first.');
        process.exit(1);
      }

      const dollars = parseFloat(amount);
      if (isNaN(dollars) || dollars <= 0) {
        console.error('Amount must be a positive number (in USD).');
        process.exit(1);
      }

      const base = getApiBase(config);
      const url = `${base}/v1/billing/checkout?amount=${Math.round(dollars * 100)}&token=${config.token}`;

      const open = (await import('open')).default;
      await open(url);
      console.log('Opening Stripe checkout in your browser...');
    });
}
