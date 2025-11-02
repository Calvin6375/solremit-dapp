# SolRemit – Cross-Border Remittance DApp on Solana

> A decentralized remittance DApp enabling secure fund transfers via USDC-SPL tokens, demonstrating wallet integration, fee management, and on-chain settlement using Rust + Anchor + React.

## 🎯 Overview

SolRemit is a proof-of-concept cross-border remittance platform built on Solana blockchain. It enables users to deposit USDC tokens into an escrow account and release them to recipients after verification—similar to Kotani Pay's cross-border on-chain rails.

### Key Features

- **Decentralized Escrow**: On-chain fund custody with program-controlled release
- **Fee Management**: Automatic transaction fee deduction and collection
- **Multi-Wallet Support**: Phantom wallet integration for seamless UX
- **Transaction History**: Real-time view of all remittance operations
- **Event Logging**: On-chain event emission for tracking and audit

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    User Interface (React)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐   │
│  │ DepositForm  │  │ ReleaseForm  │  │TransactionHist. │   │
│  └──────┬───────┘  └──────┬───────┘  └────────┬────────┘   │
└─────────┼──────────────────┼───────────────────┼────────────┘
          │                  │                   │
          ▼                  ▼                   ▼
┌─────────────────────────────────────────────────────────────┐
│              Solana Web3.js + Wallet Adapter                │
│              (@solana/web3.js, @coral-xyz/anchor)           │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│          Solana Blockchain (Devnet/Mainnet)                 │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │         SolRemit Program (Rust + Anchor)           │    │
│  │                                                      │    │
│  │  ├─ initialize(fee_bps)                             │    │
│  │  ├─ deposit(amount, receiver, remit_id)             │    │
│  │  ├─ release()                                       │    │
│  │  └─ cancel()                                        │    │
│  │                                                      │    │
│  │  Accounts:                                          │    │
│  │  ├─ RemitState (authority, fee_account, fee_bps)   │    │
│  │  └─ Remittance (sender, receiver, amount, status)  │    │
│  │                                                      │    │
│  │  PDAs:                                              │    │
│  │  ├─ state (derived from seed "state")               │    │
│  │  ├─ escrow (derived from seed "escrow")             │    │
│  │  └─ remittance (derived from remit_id)              │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌──────────────────┐  ┌──────────────────┐                │
│  │   USDC Token     │  │  Fee Account     │                │
│  │   Escrow PDA     │  │  (Authority)     │                │
│  └──────────────────┘  └──────────────────┘                │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Technology Stack

### Smart Contract
- **Rust**: Core programming language
- **Anchor Framework**: v0.29.0
- **Solana Program Library (SPL)**: Token operations

### Frontend
- **React**: v18.2.0
- **Vite**: Build tool
- **TypeScript**: Type safety
- **TailwindCSS**: Styling
- **Solana Web3.js**: Blockchain interaction
- **Phantom Wallet**: Cryptocurrency wallet

### Network
- **Solana Devnet**: Development and testing
- **RPC**: Helius/QuickNode/Solana Labs

---

## 📁 Project Structure

```
solremit-dapp/
├── programs/
│   └── remit_program/
│       ├── src/
│       │   └── lib.rs              # Main program logic
│       └── Cargo.toml              # Rust dependencies
├── app/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.tsx          # Main layout
│   │   │   ├── DepositForm.tsx     # Deposit interface
│   │   │   ├── ReleaseForm.tsx     # Release interface
│   │   │   └── TransactionHistory.tsx
│   │   ├── idl/
│   │   │   └── remit_program.json  # Program IDL
│   │   ├── App.tsx                 # Wallet provider setup
│   │   ├── main.tsx                # Entry point
│   │   └── index.css               # Tailwind imports
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── Anchor.toml                     # Anchor configuration
├── Cargo.toml                      # Workspace manifest
├── .gitignore
├── .env.example                    # Environment template
└── README.md                       # This file
```

---

## 🔧 Smart Contract Functions

### 1. `initialize(ctx, fee_bps: u16)`
Initializes the SolRemit program and sets up the global state.

**Accounts:**
- `state`: Program-owned state account (PDA)
- `fee_account`: Authority's fee collection account
- `authority`: Program authority signer

**What it does:**
- Creates the `RemitState` account
- Sets the fee rate in basis points (bps)
- Records authority and fee account addresses

---

### 2. `deposit(ctx, amount: u64, receiver: Pubkey, remit_id: u64)`
Deposits USDC tokens into the escrow and creates a remittance record.

**Accounts:**
- `state`: Program state
- `remittance`: New remittance account (PDA)
- `sender`: Sender signer
- `sender_account`: Sender's USDC token account
- `escrow_account`: Program-owned escrow token account (PDA)
- `fee_account`: Fee collection account

**Flow:**
1. Calculate fee: `fee = (amount * fee_bps) / 10,000`
2. Transfer fee to `fee_account`
3. Transfer remaining amount to `escrow_account`
4. Create `Remittance` account with status `Deposited`
5. Emit `RemitDeposited` event

---

### 3. `release(ctx)`
Releases funds from escrow to the receiver.

**Accounts:**
- `state`: Program state
- `remittance`: Remittance account
- `escrow_account`: Escrow token account (PDA)
- `receiver_account`: Receiver's USDC token account

**Flow:**
1. Validate status is `Deposited`
2. Transfer from `escrow_account` to `receiver_account`
3. Update status to `Released`
4. Emit `RemitReleased` event

---

### 4. `cancel(ctx)`
Allows sender to cancel a deposited remittance and reclaim funds.

**Accounts:**
- `state`: Program state
- `remittance`: Remittance account
- `sender`: Sender signer
- `escrow_account`: Escrow token account (PDA)
- `sender_account`: Sender's USDC token account

**Flow:**
1. Validate status is `Deposited` and sender is authorized
2. Transfer from `escrow_account` back to `sender_account`
3. Update status to `Cancelled`
4. Emit `RemitCancelled` event

---

## 🌐 Frontend Integration Guide

### Wallet Connection
The app uses `@solana/wallet-adapter-react` for wallet management.

```typescript
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
```

### Interacting with the Program
```typescript
import { Program, AnchorProvider } from '@coral-xyz/anchor';
import { PublicKey } from '@solana/web3.js';
import idl from './idl/remit_program.json';

const PROGRAM_ID = new PublicKey('BXvHRKJpWK2vFTjCeRqoY2CqUDyP86hLr5zJBt1qKJkY');
const provider = new AnchorProvider(connection, wallet, {});
const program = new Program(idl, PROGRAM_ID, provider);
```

### Depositing Funds
```typescript
const tx = await program.methods
  .deposit(amount, receiverPubkey, remitId)
  .accounts({
    state: statePda,
    remittance: remittancePda,
    sender: wallet.publicKey,
    // ... other accounts
  })
  .rpc();
```

### Releasing Funds
```typescript
const tx = await program.methods
  .release()
  .accounts({
    remittance: remittancePda,
    escrowAccount: escrowPda,
    receiverAccount: receiverTokenAccount,
    // ... other accounts
  })
  .rpc();
```

---

## 🚀 Deployment Instructions

### Prerequisites

```bash
# Install Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"

# Install Anchor
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest

# Verify installations
solana --version
anchor --version
```

### Local Development Setup

1. **Clone and navigate**:
```bash
git clone <your-repo-url>
cd solremit-dapp
```

2. **Generate keypair** (if needed):
```bash
solana-keygen new
```

3. **Configure Solana CLI**:
```bash
solana config set --url devnet
solana airdrop 2  # Get SOL for fees
```

4. **Build the program**:
```bash
anchor build
```

5. **Deploy to Devnet**:
```bash
anchor deploy --provider.cluster devnet
```

6. **Update program ID**:
After deployment, update `programs/remit_program/src/lib.rs` with your program ID and rebuild:
```bash
anchor build
anchor deploy --provider.cluster devnet
```

7. **Generate IDL**:
Copy the IDL from `target/idl/remit_program.json` to `app/src/idl/remit_program.json`.

8. **Start the frontend**:
```bash
cd app
npm install
npm run dev
```

---

## 🎮 Devnet Demo Instructions

### 1. Setup Phantom Wallet
- Install [Phantom](https://phantom.app/) browser extension
- Create or import a wallet
- Switch network to **Devnet**
- Airdrop SOL: Settings → Developer Options → Airdrop

### 2. Get USDC on Devnet
```bash
# Mint USDC to your wallet (for testing)
spl-token create-token --decimals 6  # Get token mint
spl-token create-account <MINT_ADDRESS>
spl-token mint <MINT_ADDRESS> 1000000000  # Mint 1000 USDC
```

**Note**: For production, use Circle's USDC faucet or swap on Jupiter.

### 3. Initialize the Program (One-time)
Run from Anchor tests or a custom script:
```typescript
await program.methods
  .initialize(new BN(25))  // 25 bps = 0.25%
  .accounts({
    state: statePda,
    feeAccount: authority.publicKey,
    authority: authority.publicKey,
  })
  .rpc();
```

### 4. Test Remittance Flow

**Sender:**
1. Open the app and connect Phantom wallet
2. Enter amount (e.g., 100 USDC)
3. Enter receiver's wallet address
4. Click "Deposit Funds"
5. Approve transaction in Phantom

**Receiver:**
1. Open the app and connect wallet
2. Enter Remittance ID from deposit event
3. Click "Fetch" to view details
4. Click "Release Payment"
5. Approve transaction in Phantom

### 5. View Transaction History
- Click "Fetch Transaction History"
- View all program transactions
- Click links to see details on Solscan

---

## 🔍 Event Logs

The program emits three event types:

### RemitDeposited
```rust
pub struct RemitDeposited {
    pub remit_id: u64,
    pub sender: Pubkey,
    pub receiver: Pubkey,
    pub amount: u64,
    pub fee_amount: u64,
    pub timestamp: i64,
}
```

### RemitReleased
```rust
pub struct RemitReleased {
    pub remit_id: u64,
    pub receiver: Pubkey,
    pub amount: u64,
    pub timestamp: i64,
}
```

### RemitCancelled
```rust
pub struct RemitCancelled {
    pub remit_id: u64,
    pub sender: Pubkey,
    pub amount: u64,
    pub timestamp: i64,
}
```

---

## 🧪 Testing

### Unit Tests
```bash
# Run Anchor tests
anchor test

# Run with specific validator
anchor test --skip-local-validator
```

### Frontend Tests
```bash
cd app
npm run test
```

---

## 📊 Account Structure

### RemitState
```rust
pub struct RemitState {
    pub authority: Pubkey,        // 32 bytes
    pub fee_account: Pubkey,      // 32 bytes
    pub fee_bps: u16,             // 2 bytes
    pub total_remittances: u64,   // 8 bytes
    pub bump: u8,                 // 1 byte
}
```

### Remittance
```rust
pub struct Remittance {
    pub remit_id: u64,            // 8 bytes
    pub sender: Pubkey,           // 32 bytes
    pub receiver: Pubkey,         // 32 bytes
    pub amount: u64,              // 8 bytes
    pub fee_amount: u64,          // 8 bytes
    pub timestamp: i64,           // 8 bytes
    pub released_at: i64,         // 8 bytes
    pub status: RemittanceStatus, // 1 byte
}
```

---

## 🔐 Security Considerations

1. **Access Control**: Only authority can initialize; only sender can cancel
2. **PDA Ownership**: Escrow is program-owned; cannot be drained by users
3. **Status Validation**: Operations only succeed in valid status transitions
4. **Fee Calculation**: Safe math with checked arithmetic
5. **Testnet Only**: This is a demo; add audits before mainnet

---

## 🚀 Future Enhancements

- **KYC Integration**: Add compliance checks before release
- **Multi-Currency Support**: Native SOL, USDT, EURC
- **Time-Locked Escrow**: Auto-release after expiry
- **Dispute Resolution**: Mediator role for contested transactions
- **Fiat Gateway**: On-ramp/off-ramp integration (Moonpay, Ramp)
- **Batch Processing**: Multiple recipients from single deposit
- **Mobile App**: React Native wrapper for iOS/Android
- **Referral System**: Reward programs for network growth
- **Analytics Dashboard**: Transaction metrics and insights
- **Cross-Chain Bridge**: Support Ethereum, Polygon, Avalanche

---

## 📝 License

MIT License - feel free to fork and build upon this project.

---

## 🤝 Contributing

Contributions welcome! Please open an issue or submit a PR.

---

## 📧 Contact

For questions or feedback:
- GitHub Issues: [Your Repo]
- Twitter: [@YourHandle]
- Email: [your@email.com]

---

**Built with ❤️ on Solana**

