# Deployment Guide

## Prerequisites

### 1. Install Required Tools

#### Solana CLI
```bash
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"
export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"
solana --version
```

#### Anchor Framework
```bash
# Install using cargo
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force

# Use latest version
avm install latest
avm use latest

# Verify
anchor --version
```

#### Node.js & Yarn
```bash
# Install Node.js 18+
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18

# Install Yarn
npm install -g yarn
```

---

## Local Development Setup

### Step 1: Configure Solana CLI

```bash
# Set cluster to devnet
solana config set --url devnet

# Generate new keypair (if needed)
solana-keygen new --outfile ~/.config/solana/id.json

# Get SOL for fees
solana airdrop 2

# Verify balance
solana balance
```

### Step 2: Build the Program

```bash
# Navigate to project root
cd solremit-dapp

# Build
anchor build

# This will:
# - Compile the Rust program
# - Generate IDL file at target/idl/remit_program.json
# - Create a deployable .so file
```

### Step 3: Deploy to Devnet

```bash
# Deploy the program
anchor deploy --provider.cluster devnet

# Note the program ID from output:
# Program Id: XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# Copy the IDL to frontend
cp target/idl/remit_program.json app/src/idl/remit_program.json
```

### Step 4: Initialize the Program

```bash
# Run initialization script
node scripts/init-program.js

# Or manually:
anchor run init-program
```

### Step 5: Start Frontend

```bash
cd app

# Install dependencies
npm install

# Copy environment variables
cp ../.env.example .env.local

# Start dev server
npm run dev
```

---

## Mainnet Deployment

### ⚠️ Important Notes

- **Never deploy untested code to mainnet**
- **Ensure thorough security audit**
- **Use proper access controls**
- **Test all functions on devnet first**

### Step 1: Prepare Mainnet Wallet

```bash
# Switch to mainnet
solana config set --url mainnet-beta

# Create separate mainnet keypair
solana-keygen new --outfile ~/.config/solana/mainnet-id.json

# Fund with SOL (minimum ~3 SOL for rent)
solana transfer ~/.config/solana/mainnet-id.json 3
```

### Step 2: Update Configuration

```bash
# Update Anchor.toml
[programs.mainnet-beta]
remit_program = "YOUR_NEW_PROGRAM_ID"

[provider]
cluster = "Mainnet"
```

### Step 3: Build for Production

```bash
# Build optimized version
anchor build --release

# Verify binary size
ls -lh target/deploy/remit_program.so
```

### Step 4: Deploy

```bash
# Deploy to mainnet
anchor deploy --provider.cluster mainnet-beta --provider.wallet ~/.config/solana/mainnet-id.json

# Wait for confirmation
# Note transaction signature
```

### Step 5: Verify Deployment

```bash
# Get program account info
solana program show <PROGRAM_ID>

# Fetch IDL from chain
anchor idl parse --filepath target/idl/remit_program.json --program-id <PROGRAM_ID>

# Verify on Solscan
https://solscan.io/account/<PROGRAM_ID>
```

---

## Getting USDC on Devnet

### Method 1: Mint Test Tokens

```bash
# Create token (devnet USDC)
spl-token create-token --decimals 6

# Create token account
spl-token create-account <TOKEN_MINT>

# Mint 1000 USDC
spl-token mint <TOKEN_MINT> 1000000000

# Check balance
spl-token accounts
```

### Method 2: Use Circle USDC Faucet

```bash
# Visit Circle's devnet faucet
# https://developers.circle.com/stablecoins/docs/usdc-on-testnet

# Request test USDC
# Note: Mainnet USDC mint: EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v
```

### Method 3: Exchange on Jupiter

```bash
# Use Jupiter aggregator on devnet
# Swap devnet SOL for devnet USDC
https://jup.ag/swap
```

---

## Troubleshooting

### Build Errors

**Error: "anchor-lang not found"**
```bash
anchor clean
anchor build
```

**Error: "Program ID mismatch"**
```bash
# Update declare_id! in lib.rs
# Update PROGRAM_ID in Anchor.toml
# Rebuild and redeploy
```

### Deploy Errors

**Error: "Insufficient funds"**
```bash
solana airdrop 2
solana balance
```

**Error: "Account already exists"**
```bash
# Close existing account or use different key
# Or update program ID
```

### Frontend Errors

**Error: "Invalid IDL"**
```bash
# Regenerate IDL
anchor build
cp target/idl/remit_program.json app/src/idl/
```

**Error: "Wallet not connected"**
```bash
# Ensure Phantom is installed
# Connect to devnet
# Approve transactions
```

---

## Program Verification

### Verify on Solana Explorer

```
https://explorer.solana.com/address/<PROGRAM_ID>?cluster=devnet
```

### Verify with Anchor

```bash
# Verify program ownership
solana program show <PROGRAM_ID>

# Should show:
# - Authority: YOUR_KEYPAIR
# - Program Address: <PROGRAM_ID>
# - Program Data Address: <DATA_ADDRESS>
```

---

## Security Checklist

- [ ] Code reviewed by team
- [ ] Security audit completed
- [ ] All tests passing
- [ ] Devnet testing successful
- [ ] Fee parameters reviewed
- [ ] Access controls verified
- [ ] Emergency procedures documented
- [ ] Backups configured
- [ ] Monitoring set up

---

## Environment Variables

Create `.env.local` in the `app` directory:

```env
VITE_SOLANA_NETWORK=devnet
VITE_PROGRAM_ID=BXvHRKJpWK2vFTjCeRqoY2CqUDyP86hLr5zJBt1qKJkY
VITE_RPC_URL=https://api.devnet.solana.com
```

For production:

```env
VITE_SOLANA_NETWORK=mainnet-beta
VITE_PROGRAM_ID=<YOUR_MAINNET_PROGRAM_ID>
VITE_RPC_URL=https://api.mainnet-beta.solana.com
```

---

## Continuous Deployment

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy SolRemit

on:
  push:
    branches: [main]

jobs:
  deploy-devnet:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Solana
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install Anchor
        run: |
          cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
          avm install latest
          avm use latest
      
      - name: Build
        run: anchor build
      
      - name: Deploy
        run: anchor deploy --provider.cluster devnet
        env:
          ANCHOR_WALLET: ${{ secrets.ANCHOR_WALLET }}
```

---

## Support

For issues or questions:
- GitHub Issues: [Your Repo]
- Discord: [Your Server]
- Documentation: See README.md

