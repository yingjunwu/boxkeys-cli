import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { Command } from 'commander';
import { loadConfig, saveConfig, clearConfig, getApiBase } from '../config.js';

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function registerLoginCommands(program: Command) {
  program
    .command('login')
    .description('Sign in with email (magic link)')
    .action(async () => {
      const rl = createInterface({ input: stdin, output: stdout });
      const email = (await rl.question('Email: ')).trim();
      rl.close();

      if (!email) {
        console.error('Email is required.');
        process.exit(1);
      }

      const config = loadConfig();
      const base = getApiBase(config);

      // Request magic link
      const loginRes = await fetch(`${base}/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'cli' }),
      });

      const loginBody = await loginRes.json() as { token?: string; message?: string; error?: string };

      if (!loginRes.ok) {
        console.error(loginBody.error || 'Login failed.');
        process.exit(1);
      }

      const pollToken = loginBody.token;
      if (!pollToken) {
        console.error('Server did not return a polling token.');
        process.exit(1);
      }

      console.log('Check your inbox and click the sign-in link. Waiting...');

      // Poll for verification
      for (let i = 0; i < 100; i++) {
        await sleep(3000);

        const statusRes = await fetch(
          `${base}/v1/auth/verify-status?token=${pollToken}`
        );
        const statusBody = await statusRes.json() as {
          status: string;
          session_token?: string;
          user?: { id: string; email: string; name: string | null };
        };

        if (statusBody.status === 'verified' && statusBody.session_token) {
          saveConfig({
            ...config,
            token: statusBody.session_token,
          });
          console.log(`Logged in as ${statusBody.user?.email ?? email}`);
          return;
        }

        if (statusBody.status === 'expired') {
          console.error('Token expired. Please try again.');
          process.exit(1);
        }

        // status === 'pending' → keep polling
      }

      console.error('Timed out waiting for verification.');
      process.exit(1);
    });

  program
    .command('whoami')
    .description('Show current user')
    .action(async () => {
      const config = loadConfig();
      if (!config.token) {
        console.error('Not logged in. Run `boxkeys login` first.');
        process.exit(1);
      }

      const base = getApiBase(config);
      const res = await fetch(`${base}/v1/auth/me`, {
        headers: { Authorization: `Bearer ${config.token}` },
      });

      if (!res.ok) {
        console.error('Session expired. Run `boxkeys login` again.');
        process.exit(1);
      }

      const body = await res.json() as {
        user: { id: string; email: string; name: string | null; created_at: string };
      };
      console.log(`${body.user.email} (${body.user.id})`);
    });

  program
    .command('logout')
    .description('Sign out')
    .action(() => {
      clearConfig();
      console.log('Logged out.');
    });
}
