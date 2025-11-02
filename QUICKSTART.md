# Quick Start Guide

Get SolRemit running in 5 minutes.

## Prerequisites

```bash
# Install Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"

# Install Anchor
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest

# Install Node.js 18+
node --version
```

## Installation

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/solremit-dapp.git
cd solremit-dapp

# Configure Solana
solana config set --url devnet
solana airdrop 2

# Build program
anchor build

# Deploy to devnet
anchor deploy --provider.cluster devnet

# Copy IDL to frontend
cp target/idl/remit_program.json app/src/idl/remit_program.json

# Install frontend dependencies
cd app
npm install

# Start dev server
npm run dev
```

Open http://localhost:3000 in your browser.

## First Steps

1. **Connect Phantom Wallet**
   - Install Phantom extension
   - Switch to Devnet
   - Connect to app

2. **Get Test USDC**
   ```bash
   # Create and mint test tokens
   spl-token create-token --decimals 6
   spl-token create-account <TOKEN_MINT>
   spl-token mint <TOKEN_MINT> 1000000000
   ```

3. **Send Your First Remittance**
   - Enter amount (e.g., 100 USDC)
   - Enter receiver wallet address
   - Click "Deposit Funds"

4. **Release Payment**
   - Enter remittance ID
   - Click "Fetch"
   - Click "Release Payment"

## Testing with Two Wallets

1. Open browser in incognito mode
2. Connect different Phantom wallet
3. Use as receiver
4. Test full flow end-to-end

## Troubleshooting

**"Insufficient funds"**
```bash
solana airdrop 2
```

**"Invalid IDL"**
```bash
anchor build
cp target/idl/remit_program.json app/src/idl/
```

**"Wallet not connected"**
- Ensure Phantom is installed
- Switch to Devnet
- Refresh page

## Next Steps

- Read [README.md](README.md) for detailed docs
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for production setup
- Explore code in `programs/` and `app/`

## Need Help?

- GitHub Issues: [Your Repo]
- Discord: [Your Server]
- Docs: See README.md

