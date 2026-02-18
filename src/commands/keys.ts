import { Command } from 'commander';
import { api, requireAuth } from '../api.js';

interface Key {
  id: string;
  key_prefix: string;
  name: string;
  is_active: number;
  last_used_at: string | null;
  created_at: string;
}

export function registerKeysCommands(program: Command) {
  const keys = program.command('keys').description('Manage API keys');

  keys
    .command('list')
    .description('List all API keys')
    .action(async () => {
      requireAuth();
      const data = await api<{ keys: Key[] }>('/v1/auth/keys');

      if (data.keys.length === 0) {
        console.log('No API keys found.');
        return;
      }

      console.log('');
      for (const k of data.keys) {
        const status = k.is_active ? 'active' : 'revoked';
        const used = k.last_used_at ? `last used ${k.last_used_at}` : 'never used';
        console.log(`  ${k.key_prefix}...  ${k.name}  [${status}]  ${used}  (${k.id})`);
      }
      console.log('');
    });

  keys
    .command('create')
    .description('Create a new API key')
    .option('--name <name>', 'Key name', 'Default')
    .action(async (opts: { name: string }) => {
      requireAuth();
      const data = await api<{ api_key: string; key_id: string }>('/v1/auth/keys', {
        method: 'POST',
        body: JSON.stringify({ name: opts.name }),
      });

      console.log('');
      console.log(`  Key:  ${data.api_key}`);
      console.log(`  ID:   ${data.key_id}`);
      console.log('');
      console.log('  Save this key — it will not be shown again.');
      console.log('');
    });

  keys
    .command('revoke <id>')
    .description('Revoke an API key')
    .action(async (id: string) => {
      requireAuth();
      await api(`/v1/auth/keys/${id}`, { method: 'DELETE' });
      console.log(`Key ${id} revoked.`);
    });
}
