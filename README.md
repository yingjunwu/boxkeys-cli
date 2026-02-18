# BoxKeys CLI

Command-line interface for [BoxKeys](https://boxkeys.ai) — manage your API keys, balance, and usage.

## Install

```bash
npm install -g boxkeys
```

Or run directly with npx:

```bash
npx boxkeys login
```

## Commands

```
boxkeys login                    # Sign in with email (magic link)
boxkeys whoami                   # Show current user
boxkeys balance                  # Check balance
boxkeys keys list                # List all API keys
boxkeys keys create [--name x]   # Create a new key
boxkeys keys revoke <id>         # Revoke a key
boxkeys usage [--limit 20]       # View recent usage
boxkeys topup <amount>           # Add funds (opens Stripe checkout)
boxkeys logout                   # Sign out
```

## License

MIT
