# Getting Started with SolRemit

Welcome! This guide will help you get SolRemit running in no time.

## What is SolRemit?

SolRemit is a decentralized remittance platform that allows users to send USDC tokens across borders using Solana blockchain. Think of it like Western Union, but fully decentralized and powered by smart contracts.

## Architecture at a Glance

```
┌──────────────┐
│   Sender     │
│  (Frontend)  │
└──────┬───────┘
       │ Deposits USDC
       ▼
┌──────────────────────┐
│   Smart Contract     │
│   (Escrow Account)   │
└──────┬───────────────┘
       │ Releases to receiver
       ▼
┌──────────────┐
│   Receiver   │
│  (Frontend)  │
└──────────────┘
```

## Quick Setup

### 1. Install Prerequisites

**Windows:**
```powershell
# Install Solana CLI
wsl --install
# Then in WSL:
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"
```

**Mac/Linux:**
```bash
# Install Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"

# Install Anchor
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest

# Install Node.js 18+ (use nvm)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
```

### 2. Clone and Setup

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/solremit-dapp.git
cd solremit-dapp

# Configure Solana
solana config set --url devnet
solana-keygen new  # Create wallet (if needed)
solana airdrop 2   # Get test SOL
```

### 3. Build and Deploy

```bash
# Build the smart contract
anchor build

# Deploy to devnet
anchor deploy --provider.cluster devnet

# Copy IDL to frontend
cp target/idl/remit_program.json app/src/idl/remit_program.json
```

### 4. Run Frontend

```bash
# Install frontend dependencies
cd app
npm install

# Start development server
npm run dev
```

Open http://localhost:3000 in your browser.

## First Transaction

### Step 1: Get Test USDC

```bash
# Create a test USDC token
spl-token create-token --decimals 6

# Note the token mint address, then:
spl-token create-account <TOKEN_MINT>
spl-token mint <TOKEN_MINT> 1000000000  # Mint 1000 USDC
```

### Step 2: Initialize Program (One-time)

```bash
# Run initialization script
cd ..
node scripts/init-program.js
```

### Step 3: Send Remittance

1. **Open the app** in browser
2. **Connect Phantom** wallet
3. **Enter amount** (e.g., 100 USDC)
4. **Enter receiver** wallet address
5. **Click** "Deposit Funds"
6. **Approve** in Phantom
7. **Wait** for confirmation

### Step 4: Release Payment

1. **Open the app** in incognito mode (or on another device)
2. **Connect receiver** wallet
3. **Enter remittance ID** from deposit event
4. **Click** "Fetch"
5. **Click** "Release Payment"
6. **Approve** in Phantom
7. **Confirm** receipt

## Understanding the Flow

### Deposit Flow
```
Sender → Deposit Form → Wallet Sign → Smart Contract → Escrow Account
                                                   ↓
                                         Fee Account (25 bps)
```

### Release Flow
```
Receiver → Release Form → Wallet Sign → Smart Contract → Receiver Account
```

### Cancel Flow
```
Sender → Cancel Request → Wallet Sign → Smart Contract → Sender Account (refund)
```

## Key Concepts

### Program Derived Addresses (PDAs)
- **State PDA**: Stores program configuration
- **Escrow PDA**: Holds USDC until release
- **Remittance PDA**: Unique per transaction

### Fee Structure
- Default: 25 basis points (0.25%)
- Example: $100 remittance = $0.25 fee
- Collected automatically

### Status Types
- **Deposited**: Funds locked in escrow
- **Released**: Funds sent to receiver
- **Cancelled**: Funds refunded to sender

## Common Commands

```bash
# Build program
anchor build

# Deploy to devnet
anchor deploy --provider.cluster devnet

# Run frontend
cd app && npm run dev

# Check SOL balance
solana balance

# Check token balance
spl-token accounts

# View program
solana program show <PROGRAM_ID>
```

## Troubleshooting

### "Insufficient funds"
```bash
solana airdrop 2
```

### "Invalid IDL"
```bash
anchor build
cp target/idl/remit_program.json app/src/idl/
```

### "Wallet not connected"
- Install Phantom extension
- Switch to Devnet in Phantom
- Refresh browser

### "Transaction failed"
- Check you have enough SOL for fees
- Verify token account exists
- Check transaction logs on Solscan

## Next Steps

### Learn More
- Read [README.md](README.md) for detailed docs
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for production setup
- Review [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) to understand codebase

### Customize
- Modify fee rate in `initialize()`
- Add new instructions
- Change UI theme
- Add features

### Deploy
- Test thoroughly on devnet
- Get security audit
- Deploy to mainnet
- Monitor transactions

## Resources

**Solana:**
- [Solana Docs](https://docs.solana.com/)
- [Anchor Docs](https://www.anchor-lang.com/)
- [Solana Cookbook](https://solanacookbook.com/)

**Web3:**
- [Solana Web3.js](https://solana-labs.github.io/solana-web3.js/)
- [Wallet Adapter](https://github.com/solana-labs/wallet-adapter)

**Tools:**
- [Solscan](https://solscan.io/) - Block explorer
- [Phantom](https://phantom.app/) - Wallet
- [Jupiter](https://jup.ag/) - DEX aggregator

## Support

Need help?
- Open a GitHub issue
- Check documentation
- Join Discord community
- Read code comments

## Contributing

Want to contribute?
- Read [CONTRIBUTING.md](CONTRIBUTING.md)
- Pick an issue
- Submit PR
- Get code reviewed

---

**Happy Building! 🚀**

