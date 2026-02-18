import { Command } from 'commander';
import { api, requireAuth } from '../api.js';

interface UsageRecord {
  id: string;
  provider_id: string;
  endpoint_path: string;
  method: string;
  status_code: number;
  units_consumed: number;
  cost_cents: number;
  duration_ms: number;
  created_at: string;
}

export function registerUsageCommand(program: Command) {
  program
    .command('usage')
    .description('View recent usage')
    .option('--limit <n>', 'Number of records', '20')
    .action(async (opts: { limit: string }) => {
      requireAuth();
      const limit = parseInt(opts.limit, 10);
      const data = await api<{ usage: UsageRecord[] }>(
        `/v1/account/usage?limit=${limit}`
      );

      if (data.usage.length === 0) {
        console.log('No usage records found.');
        return;
      }

      console.log('');
      for (const r of data.usage) {
        const cost = (r.cost_cents / 100).toFixed(4);
        console.log(
          `  ${r.created_at}  ${r.method} ${r.endpoint_path}  ${r.status_code}  $${cost}  ${r.duration_ms}ms`
        );
      }
      console.log('');
    });
}
